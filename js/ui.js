// Office Days — shared UI pieces: the window shell every big screen uses (shop, lunch, agency, road, pause),
// rank titles, and the sound switch. Loaded right after data.js; everything runs at runtime.
"use strict";

// ---------------------------------------------------------------- ranks: a new title at every agency level
const RANKS = [
  "", "Newbie", "Hustler", "Go-Getter", "Rising Star", "Local Hero",
  "Small Studio", "Busy Studio", "Known Name", "Hot Shop", "Award Winner",
  "City Player", "Big Deal", "Trendsetter", "Powerhouse", "Industry Icon",
  "Elite Agency", "Global Brand", "Titan", "Living Legend", "Office Legend",
];
const rankOf = (lv) => RANKS[Math.min(lv, RANKS.length - 1)] || RANKS[1];

// ---------------------------------------------------------------- "new!" marks: things you just got or just unlocked
// A key is "window:tab:thing" ("shop:decor:trophy", "office:floor:oak", "agency:services:tier2"). The dock shows a red number
// per window, the window opens on the tab that has the new thing, the card glows, and looking at a tab clears its marks
const Fresh = {
  all() { const sv = G.save; return sv ? (sv.fresh = sv.fresh || {}) : {}; },
  add(key) { Fresh.all()[key] = 1; },
  has(key) { return !!Fresh.all()[key]; },
  keys(pre) { return Object.keys(Fresh.all()).filter((k) => k.startsWith(pre)); },
  count(pre) { return Fresh.keys(pre).length; },
  tab(win) { const k = Fresh.keys(win + ":")[0]; return k ? k.split(":")[1] : null; },      // where to lead you
  ALIAS: { "office:decor:": ["office:luxe:", "office:art:"], "shop:snacks:": ["shop:drinks:"], "shop:groceries:": ["shop:extras:"], "agency:services:": ["agency:clients:"] },     // tabs that were merged into one
  tabs(win, tabs) { return tabs.map((t) => { if (t[3]) return t; const p = `${win}:${t[0]}:`; return [t[0], t[1], t[2], [p, ...(Fresh.ALIAS[p] || [])].reduce((n, q) => n + Fresh.count(q), 0) || ""]; }); },
  seen(pre) {                          // you've looked at it: the marks go (the cards on screen keep their glow until redrawn)
    const all = Fresh.all(), pres = [pre, ...(Fresh.ALIAS[pre] || [])]; let n = 0;
    for (const k of Object.keys(all)) if (pres.some((p) => k.startsWith(p))) { delete all[k]; n++; }
    if (n) { saveProgress(); Shop.renderDock(); }
  },
  show(body) { const el = body.querySelector(".fresh"); if (el && el.scrollIntoView) el.scrollIntoView({ block: "center" }); },
};

const UI = {
  // one window shell for every big screen: icon + title + subtitle, wallet, close, optional tabs, a scrolling body
  win({ icon = "", pic = null, title, sub = "", theme = "", wallet = true, tabs = null, tab = null, body = "", wide = true, fixed = !!tabs, onTab = null, onClose = null, closable = true, extra = "", live = /(^| )t-(shop|office|agency|jobs|food)( |$)/.test(theme) }) {
    const card = showModal(`<div class="wnd ${theme}">
      <header class="win-head"><div class="win-ic">${icon}</div><div class="win-ttl"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>
        ${extra}${wallet ? `<div class="win-wallet"><span>💰</span><b>${money(G.save.money)}</b></div>` : ""}${closable ? `<button class="win-x" title="Close (Esc)">✕</button>` : ""}</header>
      ${tabs ? `<nav class="win-tabs">${tabs.map(([k, ic, l, badge]) => `<button class="wtab ${tab === k ? "on" : ""}" data-t="${k}"><span>${ic}</span>${l}${badge ? `<i class="${typeof badge === "number" ? "nb" : ""}">${badge}</i>` : ""}</button>`).join("")}</nav>` : ""}
      <div class="win-body">${body}</div></div>`);
    G.live = !!live;                    // shops, decor, perks, jobs, lunch: time keeps running while you browse (pause and the road stop it)
    const mc = $("#modal-card"); mc.classList.toggle("wide", !!wide); mc.classList.toggle("fixed", !!fixed); mc.classList.add("winbox");   // fixed: same size on every tab, the body scrolls
    if (pic) { const ic = card.querySelector(".win-ic"); ic.textContent = ""; ic.appendChild(pic); ic.classList.add("pic"); }
    const close = () => { UI.close(); if (onClose) onClose(); };
    const x = card.querySelector(".win-x"); if (x) x.onclick = () => { sfx("pop"); close(); };
    if (onTab) card.querySelectorAll(".wtab").forEach((b) => b.onclick = () => { sfx("pop"); onTab(b.dataset.t); });
    UI.onEsc = closable ? close : null;
    return card;
  },
  close() { UI.onEsc = null; if (window.Shop && Shop.hold) Shop.hold.clear(); closeModal(); const mc = $("#modal-card"); mc.classList.remove("wide", "winbox", "fixed"); },
  body() { return $("#modal-card .win-body"); },
  // small building blocks
  pill(t, k = "") { return `<i class="pill ${k}">${t}</i>`; },
  pips(n, of) { return `<div class="pips">${Array.from({ length: of }, (_, k) => `<i class="${k < n ? "on" : ""}"></i>`).join("")}</div>`; },
  info(txt, extra = "") { return `<div class="tipbar"><span class="tb-i">i</span><span>${txt}</span>${extra}</div>`; },

  // ---------------------------------------------------------------- sound switch (remembered)
  muted: (() => { try { return localStorage.getItem("officeDays.mute") === "1"; } catch (e) { return false; } })(),
  toggleSound() { UI.muted = !UI.muted; try { localStorage.setItem("officeDays.mute", UI.muted ? "1" : "0"); } catch (e) { /* ignore */ } return UI.muted; },
};

// ---------------------------------------------------------------- clicking something inside a window redraws it: keep where you were scrolled
// Every scroll inside a window is remembered (per window, tab and list). After a redraw, a list that jumped back to the top
// goes back to where it was. Closing the window forgets it all, so a fresh window starts at the top.
const Scroll = {
  pos: {}, on: false,
  key(el) {
    const card = document.getElementById("modal-card"); if (!card) return "";
    const h = card.querySelector(".win-ttl h2"), tab = card.querySelector(".wtab.on"), slot = card.querySelector(".wr-slot.on");
    const cls = [...el.classList].filter((c) => !/^(on|sel|fixed|run|done|claim|locked|owned)$/.test(c)).join(".");
    return `${h ? h.textContent : ""}|${tab ? tab.dataset.t : ""}|${slot ? slot.dataset.wslot : ""}|${el.tagName}.${cls}`;
  },
  scrollers(card) { return [...card.querySelectorAll("*")].filter((el) => el.scrollHeight > el.clientHeight + 2); },
  snap(card) { for (const el of Scroll.scrollers(card)) Scroll.pos[Scroll.key(el)] = el.scrollTop; },
  init() {
    const card = document.getElementById("modal-card"); if (!card || Scroll.on) return;
    Scroll.on = true;
    card.addEventListener("scroll", (e) => { if (e.target instanceof Element) Scroll.pos[Scroll.key(e.target)] = e.target.scrollTop; }, true);
    card.addEventListener("pointerdown", () => Scroll.snap(card), true);       // remember right before a click redraws things
    card.addEventListener("keydown", () => Scroll.snap(card), true);
    let clearT = 0;
    new MutationObserver(() => {
      if (!card.firstElementChild) { clearTimeout(clearT); clearT = setTimeout(() => { if (!card.firstElementChild) Scroll.pos = {}; }, 150); return; }
      for (const el of Scroll.scrollers(card)) {                               // straight away, before anything is painted
        const v = Scroll.pos[Scroll.key(el)]; if (v > 0 && el.scrollTop < 2) el.scrollTop = v;
      }
    }).observe(card, { childList: true, subtree: true });
  },
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", Scroll.init); else Scroll.init();
