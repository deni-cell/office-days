// Office Days — the Safe: passive income. Retainer clients pay into it in real time, even while the game is closed,
// until it's full. Collect it, make it bigger (holds more) or sign more retainers (fills faster).
// It's a tab in the Perks window (Perks → Safe). Loaded after jobs.js and before main.js; everything runs at runtime.
"use strict";

// how much the Safe holds, level by level (need = agency level). Late game it holds millions.
const SAFE_CAP = [
  { cap: 1500 },
  { cap: 3000,     cost: 200,      need: 2 },
  { cap: 5000,     cost: 500,      need: 3 },
  { cap: 8000,     cost: 1000,     need: 4 },
  { cap: 13000,    cost: 2000,     need: 5 },
  { cap: 22000,    cost: 4000,     need: 7 },
  { cap: 40000,    cost: 8000,     need: 9 },
  { cap: 90000,    cost: 18000,    need: 11 },
  { cap: 200000,   cost: 40000,    need: 13 },
  { cap: 450000,   cost: 90000,    need: 15 },
  { cap: 1200000,  cost: 220000,   need: 17 },
  { cap: 3000000,  cost: 550000,   need: 19 },
  { cap: 7000000,  cost: 1400000,  need: 20 },
  { cap: 16000000, cost: 3500000,  need: 20 },
  { cap: 40000000, cost: 9000000,  need: 20 },
];
// how fast it prints: dollars per real hour (each level keeps a full tray about 6–10 hours away).
// It pays a lot from the very first day (an hour away is about a whole day of work early on): closing the game should feel like money coming in.
const SAFE_RATE = [
  { rate: 250 },
  { rate: 400,     cost: 250,      need: 2 },
  { rate: 650,     cost: 600,      need: 3 },
  { rate: 1000,    cost: 1200,     need: 4 },
  { rate: 1600,    cost: 2500,     need: 5 },
  { rate: 2600,    cost: 5000,     need: 7 },
  { rate: 4500,    cost: 10000,    need: 9 },
  { rate: 9000,    cost: 22000,    need: 11 },
  { rate: 18000,   cost: 50000,    need: 13 },
  { rate: 40000,   cost: 110000,   need: 15 },
  { rate: 100000,  cost: 260000,   need: 17 },
  { rate: 250000,  cost: 650000,   need: 19 },
  { rate: 600000,  cost: 1600000,  need: 20 },
  { rate: 1400000, cost: 4000000,  need: 20 },
  { rate: 3500000, cost: 10000000, need: 20 },
];
const shortMoney = (n) => n >= 1e6 ? "$" + (Math.round(n / 1e5) / 10).toString().replace(/\.0$/, "") + "M" : n >= 1e4 ? "$" + Math.round(n / 1e3) + "k" : money(n);

// pixel art for the dock button and the cards (same 16×16 format as the other dock icons)
Shop.ICONS.safe = ["................", ".KKKKKKKKKKKKKK.", ".KwwwwwwwwwwwwK.", ".KwKKKKKKKKKKwK.", ".KwKWWWWWWWWKwK.", ".KwKWWWKKWWWKwK.",
  ".KwKWWKYYKWWKwK.", ".KwKWKYOOYKWKwK.", ".KwKWKYOOYKWKwK.", ".KwKWWKYYKWWKwK.", ".KwKWWWKKWWWKwK.", ".KwKWWWWWWWWKwK.",
  ".KwKKKKKKKKKKwK.", ".KwwwwwwwwwwwwK.", ".KKKKKKKKKKKKKK.", "..KK........KK.."];
// the Money Printer: paper in on top, a green light, a bill coming out
Shop.ICONS.printer = ["................", "....KKKKKKKK....", "....KWWWWWWK....", "....KWWWWWWK....", ".KKKKKKKKKKKKKK.", ".KwwwwwwwwwwwwK.",
  ".KwwwwwwwwwwGwK.", ".KwKKKKKKKKKKwK.", ".KwKHHHHHHHHKwK.", ".KKKGGGGGGGGKKK.", "...KGGgYYgGGK...", "...KGGYggYGGK...",
  "...KGGgYYgGGK...", "...KGGGGGGGGK...", "...KKKKKKKKKK...", "................"];
Shop.ICONS.coin = ["..KKKKKK..", ".KYYYYYYK.", "KYLLYYYYOK", "KYLYYKYYOK", "KYYYYKYYOK", "KYYYYKYYOK", "KYYYYYYYOK", "KOYYYYYOOK", ".KOOOOOOK.", "..KKKKKK.."];
Shop.ICONS.coins = ["................", "................", "....KKKKKKKK....", "...KYYYYYYYYK...", "...KOOOOOOOOK...", "....KKKKKKKK....",
  "...KYYYYYYYYK...", "...KOOOOOOOOK...", "....KKKKKKKK....", "...KYYYYYYYYK...", "...KOOOOOOOOK...", "....KKKKKKKK....",
  "...KYYYYYYYYK...", "...KOOOOOOOOK...", "....KKKKKKKK....", "................"];

const Safe = {
  greeted: false, tick: 0, wasFull: false, timer: 0,
  init() { const sv = G.save; sv.safe = sv.safe || { cap: 0, rate: 0, amt: 0, at: Date.now() }; },
  on() { const sv = G.save; return !!(sv && sv.safe && sv.shopTour && Shop.unlocked()); },
  cap() { return SAFE_CAP[G.save.safe.cap].cap; },
  rate() { return SAFE_RATE[G.save.safe.rate].rate * Prog.safeMult(); },
  amount(now = Date.now()) { const s = G.save.safe; return Math.min(Safe.cap(), s.amt + Math.max(0, now - s.at) / 3600000 * Safe.rate()); },
  sync() { const s = G.save.safe, now = Date.now(); s.amt = Safe.amount(now); s.at = now; },
  full() { return Safe.amount() >= Safe.cap() - 0.01; },
  pct() { return G.save && G.save.safe ? Math.min(100, Safe.amount() / Safe.cap() * 100) : 0; },
  fmt(ms) {
    const m = Math.max(1, Math.round(ms / 60000)), h = Math.floor(m / 60);
    return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : h ? `${h}h ${String(m % 60).padStart(2, "0")}m` : `${m} min`;
  },

  // ---------------------------------------------------------------- every frame while you can move (from Jobs.update)
  update() {                           // true when it opened a window
    if (!Safe.on()) return false;
    const now = performance.now();
    if (!Safe.greeted) {                 // wait until the day's intro / any tour is over and things are calm for a moment
      if (now - (Safe.seen || 0) > 200 || G.tourMarks || $("#modal").classList.contains("tour")) Safe.calm = now;
      Safe.seen = now;
      if (now - Safe.calm < 1200) return false;
      Safe.greeted = true; if (Safe.welcome()) return true;
    }
    if (now - Safe.tick < 1000) return false; Safe.tick = now;
    Safe.sync();
    const full = Safe.full();
    if (full && !Safe.wasFull) { sfx("pop"); note("💸 <b>The Money Printer is full!</b> Collect it in 🚀 Perks → Money."); Shop.renderDock(); }
    Safe.wasFull = full;
    return false;
  },
  // you just opened the game: what came in while you were gone. Rays, a bobbing safe, a coin fountain, the number counting up.
  welcome() {
    const s = G.save.safe, a0 = s.amt, away = Date.now() - s.at;
    Safe.sync();
    const got = Math.floor(s.amt - a0), full = Safe.full(); Safe.wasFull = full;
    if (got < 1 || away < 60000) return false;
    const total = Math.floor(s.amt);
    const coins = Array.from({ length: 16 }, (_, i) => {
      const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.7 + (i >> 1) / 7 * 0.9), r = 95 + (i % 3) * 25;     // out to the sides, then they fall
      return `<span style="--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px;animation-delay:${(i * 0.11).toFixed(2)}s">${Shop.icon("coin")}</span>`;
    }).join("");
    const card = showModal(`<div class="sw swb"><div class="sw-rays"></div><div class="sw-in">
        <div class="sw-top">Welcome back!</div><p class="sw-away">You were away for <b>${Safe.fmt(away)}</b></p>
        <div class="sw-safe"><div class="sw-coins">${coins}</div>${Shop.icon("printer")}</div>
        <p class="sw-lead">Your Money Printer made</p>
        <div class="sw-amt">+<b>$0</b></div>
        ${full ? `<p class="sw-full">The tray is full! Make it bigger in Perks → Money to earn more.</p>` : ""}
        <button class="sw-btn">Collect ${money(total)}</button></div></div>`);
    $("#modal-card").classList.add("swel"); $("#modal").classList.add("dim");
    const el = card.querySelector(".sw-amt b"); let k = 0;
    setTimeout(() => { const iv = setInterval(() => { k++; el.textContent = money(Math.round(got * k / 30)); if (k % 4 === 0) sfx("tick"); if (k >= 30) { clearInterval(iv); sfx("coin"); } }, 40); }, 450);
    let active = true;
    const go = () => { if (!active) return; active = false; removeEventListener("keydown", onKey); $("#modal-card").classList.remove("swel"); closeModal(); Safe.collect(); };
    const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
    card.querySelector(".sw-btn").onclick = go;
    setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 700);
    return true;
  },
  collect() {
    Safe.sync(); const s = G.save.safe, n = Math.floor(s.amt); if (n < 1) return;
    s.amt -= n; G.save.money += n; Safe.wasFull = false;
    sfx("coin"); setTimeout(() => sfx("done"), 150); note(`💸 <b>+${money(n)}</b> from the Money Printer`);
    saveProgress(); updateHUD(); Shop.renderDock();
    if ($(".sf-body")) Agency.open("safe");
  },
  up(key) {
    const sv = G.save, s = sv.safe, LV = key === "cap" ? SAFE_CAP : SAFE_RATE, nx = LV[s[key] + 1];
    if (!nx || sv.level < nx.need || sv.money < nx.cost) return;
    Safe.sync();                       // what came in so far counts at the old level
    sv.money -= nx.cost; s[key]++; sfx("coin"); setTimeout(() => sfx("done"), 150);
    note(key === "cap" ? `💸 Bigger tray: it holds <b>${money(nx.cap)}</b> now.` : `💸 Faster printer: <b>${money(nx.rate)}</b> an hour now.`);
    Safe.wasFull = Safe.full(); Prog.ev("buy");
    saveProgress(); updateHUD(); Shop.renderDock(); Agency.open("safe");
  },

  // ---------------------------------------------------------------- Perks → Safe
  open() { Agency.open("safe"); },
  render() {
    const body = $(".sf-body"), sv = G.save, s = sv.safe; if (!body) return;
    const track = (key, LV, art, title, small, txt) => {
      const L = s[key], nx = LV[L + 1];
      const from = Math.max(0, Math.min(L - 1, LV.length - 1 - 5));
      const st = LV.slice(1).map((m, k) => `<li class="${k < L ? "on" : k === L ? "nx" : ""}"><i>${k < L ? "✓" : k + 1}</i>${txt(m)}</li>`).slice(from, from + 5).join("");
      const act = !nx ? `<span class="done-tag">✓ Max level</span>` : sv.level < nx.need ? `<span class="need">🔒 Level ${nx.need}</span>`
        : `<button class="sbuy" data-sf="${key}" ${sv.money < nx.cost ? "disabled" : ""}>${shortMoney(nx.cost)}</button>`;
      return `<div class="mg2 ${L ? "owned" : ""}"><div class="sv-art">${Shop.icon(art)}</div>
        <div class="mg2-txt"><b>${title} <small>${small}</small></b><ol class="mg2-steps">${st}</ol></div>
        <div class="mg2-act"><span class="sf-lv">Level ${L} of ${LV.length - 1}</span>${act}</div></div>`;
    };
    const how = `<div class="sf-how"><b class="sf-how-t">Prints money while you're away</b><div class="sf-steps">
        <div class="sf-step"><span class="sf-si">${Shop.icon("sleep")}</span><b>Close the game</b><small>Sleep, go out, anything</small></div><i class="sf-arr">›</i>
        <div class="sf-step"><span class="sf-si">${Shop.icon("printer")}</span><b>It keeps printing</b><small>+${shortMoney(Safe.rate())} every hour</small></div><i class="sf-arr">›</i>
        <div class="sf-step"><span class="sf-si">${Shop.icon("coins")}</span><b>Come back, collect</b><small>Up to ${shortMoney(Safe.cap())}</small></div></div></div>`;
    // the machine itself: bills flying out, the number ticking up in real time, how full the tray is, one big Collect
    body.innerHTML = `<div class="mp-hero">
        <div class="mp-top"><span class="mp-live"><i></i><b>PRINTING</b></span><span class="mp-rate"></span></div>
        <div class="mp-machine">${Shop.icon("printer")}<div class="mp-bills"><i>$</i><i>$</i><i>$</i></div></div>
        <div class="mp-amt sf-now"></div>
        <div class="sf-bar"><em></em></div>
        <div class="mp-line"><span class="sf-of"></span><span class="sf-line"></span></div>
        <button class="jbtn collect sf-get"></button>
        <small class="mp-note">🌙 Keeps printing while the game is closed</small></div>
      ${track("rate", SAFE_RATE, "printer", "Faster printer", `more money every hour`, (m) => `${shortMoney(m.rate)}/h`)}
      ${track("cap", SAFE_CAP, "coins", "Bigger tray", `holds more while you're away`, (m) => `Holds ${shortMoney(m.cap)}`)}` + how;
    body.querySelector(".sf-get").onclick = () => Safe.collect();
    body.querySelectorAll("[data-sf]").forEach((b) => b.onclick = () => Safe.up(b.dataset.sf));
    Safe.paintHero();
  },
  paintHero() {                        // runs ten times a second while the page is open: you watch the money come in
    const body = $(".sf-body"); if (!body || !body.querySelector(".mp-hero")) return;
    const a = Safe.amount(), cap = Safe.cap(), rate = Safe.rate(), full = a >= cap - 0.01;
    const set = (q, t) => { const el = body.querySelector(q); if (el.textContent !== t) el.textContent = t; };
    set(".sf-now", rate < 7200 && a < 100000 && !full ? "$" + a.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : money(Math.floor(a)));
    set(".mp-rate", `+${shortMoney(Math.round(rate))} / hour`);
    set(".mp-live b", full ? "TRAY FULL" : "PRINTING");
    set(".sf-of", `Holds ${shortMoney(cap)}`);
    set(".sf-line", full ? "Collect to keep printing" : `Full in ${Safe.fmt((cap - a) / rate * 3600000)}`);
    body.querySelector(".sf-bar em").style.width = Math.min(100, a / cap * 100) + "%";
    const g = body.querySelector(".sf-get"); g.disabled = a < 1; g.classList.toggle("full", full); set(".sf-get", `Collect ${money(Math.floor(a))}`);
    body.querySelector(".mp-hero").classList.toggle("full", full);
  },
};

// a moon and Zzz: "while you're away"
Shop.ICONS.sleep = ["....KKKK...WWWW.", "..KKYYK......W..", ".KYYYK......W...", ".KYYK......WWWW.", "KYYYK...........", "KYYK............",
  "KYYK............", "KYYK.......WWW..", "KYYYK.......W...", "KYYYK......WWW..", ".KYYYYK.........", ".KOYYYYKK...KK..",
  "..KOOYYYYKKKYK..", "...KKOOOOOOOK...", ".....KKKKKKK....", "................"];
