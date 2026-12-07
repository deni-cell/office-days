// Office Days — the wardrobe: shirts, pants, shoes, hats and glasses that go on ANYONE.
// tools/build_wardrobe.py renders every item on every character as an overlay (only the pixels that change; magenta =
// erase). Here those overlays are stacked on each person's everyday sprites. Buy an item once, anyone can wear it.
// Loaded after shop.js; everything runs at runtime.
"use strict";

const WR_SLOTS = [["top", "👕", "Shirt"], ["pants", "👖", "Pants"], ["shoes", "👟", "Shoes"], ["hat", "🧢", "Hat"], ["glasses", "👓", "Glasses"]];
const WR_ORDER = ["pants", "shoes", "top", "glasses", "hat"];      // drawn bottom to top
// the fancy pieces give a bonus while YOU wear them (counted in Boost, luxe.js)
const WR_PERK = {
  "top:leather": ["pay", 0.03], "glasses:elegant": ["pay", 0.03], "top:tux": ["pay", 0.05], "hat:tophat": ["pay", 0.05],
  "glasses:monocle": ["pay", 0.06], "shoes:goldsh": ["safe", 0.15], "top:gold": ["pay", 0.12], "pants:goldp": ["pay", 0.12],
  "glasses:diamond": ["safe", 0.25], "hat:crown": ["vip", 0.5], "top:ice": ["pay", 0.3],
  "pants:icep": ["pay", 0.3], "shoes:icesh": ["safe", 0.35], "hat:icecrown": ["vip", 1],
};

const Wardrobe = {
  data: null, atlas: {}, slot: "top", who: null, sel: undefined, spin: 0,

  async load() { Wardrobe.data = await (await fetch("assets/shop/wardrobe.json?v=3")).json(); },
  icons: {},
  iconSheet(slot) { return Wardrobe.icons[slot] || (Wardrobe.icons[slot] = loadImg(`assets/shop/wardrobe/icons_${slot}.png?v=2`)); },
  items(slot) { return Wardrobe.data.items[slot]; },
  item(slot, id) { return Wardrobe.items(slot).find((x) => x.id === id); },
  look(n) { const sv = G.save; sv.wear = sv.wear || {}; return sv.wear[n] || (sv.wear[n] = {}); },
  owned(slot, id) { const it = Wardrobe.item(slot, id); return !id || !it || !it.price || !!G.save.wardrobe[`${slot}:${id}`]; },
  useless(n, slot, id) { return ((Wardrobe.data.empty[n] || {})[slot] || []).includes(id); },   // looks the same as their own

  // ---------------------------------------------------------------- save: the old one-piece outfits become pieces
  init() {
    const sv = G.save;
    sv.wardrobe = sv.wardrobe || {}; sv.wear = sv.wear || {};
    if (sv.wardrobeV) return;
    sv.wardrobeV = 1;
    const L = Wardrobe.data.legacy;
    for (const k of Object.keys(sv.ownedOutfits || {})) {
      const oid = k.split(":")[1], parts = L[oid]; if (!parts) continue;
      for (const [slot, id] of Object.entries(parts)) sv.wardrobe[`${slot}:${id}`] = true;
    }
    for (const [n, oid] of Object.entries(sv.outfit || {})) if (L[oid]) sv.wear[n] = { ...L[oid] };
  },

  // ---------------------------------------------------------------- overlays: one atlas per person and slot, split into paint + erase
  atlasFor(n, slot) {
    const key = n + "_" + slot;
    return Wardrobe.atlas[key] || (Wardrobe.atlas[key] = loadImg(`assets/shop/wardrobe/${n.toLowerCase()}_${slot}.png?v=3`).then((im) => {
      const w = im.width, h = im.height, mk = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
      const paint = mk(), erase = mk(), px = paint.getContext("2d"), ex = erase.getContext("2d");
      px.drawImage(im, 0, 0);
      const d = px.getImageData(0, 0, w, h), e = ex.createImageData(w, h);
      for (let i = 0; i < d.data.length; i += 4) {
        if (d.data[i + 3] === 255 && d.data[i] === 255 && d.data[i + 1] === 0 && d.data[i + 2] === 255) { d.data[i + 3] = 0; e.data[i + 3] = 255; }
      }
      px.putImageData(d, 0, 0); ex.putImageData(e, 0, 0);
      return { paint, erase };
    }));
  },
  async ready(n, look) { await Promise.all(WR_ORDER.filter((s) => look[s]).map((s) => Wardrobe.atlasFor(n, s))); },
  // the four sheets of a person in a look. Atlases must be loaded (ready()).
  compose(n, look, only) {
    const base = G.img[n + "@default"], parts = { walk: [0, 0, 144, 256], sit: [144, 0, 96, 64], table: [144, 64, 96, 64], couch: [144, 128, 48, 64] };
    const out = {};
    for (const [k, [sx, sy, w, h]] of Object.entries(parts)) {
      if (only && k !== only) continue;
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
      if (base[k]) x.drawImage(base[k], 0, 0, w, h, 0, 0, w, h);
      for (const slot of WR_ORDER) {
        const id = look[slot]; if (!id) continue;
        const i = Wardrobe.items(slot).findIndex((it) => it.id === id), A = Wardrobe.atlas[n + "_" + slot];
        if (i < 0 || !A || !A.paint) continue;
        x.globalCompositeOperation = "destination-out"; x.drawImage(A.erase, sx, sy + i * 256, w, h, 0, 0, w, h);
        x.globalCompositeOperation = "source-over"; x.drawImage(A.paint, sx, sy + i * 256, w, h, 0, 0, w, h);
      }
      out[k] = c;
    }
    return out;
  },
  // put everyone's look on (or just one person's)
  async apply(names) {
    for (const n of names || TEAM_ORDER) {
      if (!G.img[n + "@default"]) G.img[n + "@default"] = { walk: G.img[n], sit: G.img[n + "_sit"], couch: G.img[n + "_couch"], table: G.img[n + "_table"] };
      const look = Wardrobe.look(n);
      await Wardrobe.ready(n, look);
      for (const s of WR_ORDER) if (look[s]) Wardrobe.atlas[n + "_" + s] = await Wardrobe.atlas[n + "_" + s];
      const rec = WR_ORDER.some((s) => look[s]) ? Wardrobe.compose(n, look) : G.img[n + "@default"];
      G.img[n] = rec.walk; G.img[n + "_sit"] = rec.sit; G.img[n + "_couch"] = rec.couch; G.img[n + "_table"] = rec.table;
      delete portraitCache[n];
    }
    if (G.state === "play") updateHUD();
  },
  reset() {                            // back to everyone's own look (menus, a new game): another save's outfits never leak over
    for (const n of TEAM_ORDER) {
      const d = G.img[n + "@default"]; if (!d) continue;
      G.img[n] = d.walk; G.img[n + "_sit"] = d.sit; G.img[n + "_couch"] = d.couch; G.img[n + "_table"] = d.table; delete portraitCache[n];
    }
  },
  async loadAll(n) { for (const [s] of WR_SLOTS) Wardrobe.atlas[n + "_" + s] = await Wardrobe.atlasFor(n, s); },

  // ---------------------------------------------------------------- Zeko's → Outfits: the dressing room
  render(body) {
    const sv = G.save, who = Wardrobe.who || sv.char, slot = Wardrobe.slot, look = Wardrobe.look(who);
    const ph = onPhone();
    Wardrobe.who = who;
    const list = Wardrobe.items(slot).filter((it) => it.id !== "none" || !Wardrobe.useless(who, slot, "none"))
      .map((it, i) => [it, i]).sort((a, b) => (a[0].price || 0) - (b[0].price || 0) || a[1] - b[1]).map((x) => x[0]);   // cheapest first
    const tiles = [{ id: null, name: "Own look", price: 0, day: 1 }, ...list];
    const sel = Wardrobe.sel === undefined ? look[slot] || null : Wardrobe.sel;
    const it = sel ? Wardrobe.item(slot, sel) : null, owned = Wardrobe.owned(slot, sel), dayLock = it && sv.day < it.day;
    const preview = { ...look, [slot]: sel || undefined };
    const tag = (t) => Wardrobe.owned(slot, t.id) ? `<i class="o3-st own">✓ Owned</i>` : sv.day < t.day ? `<i class="o3-st lock">🔒 Day ${t.day}</i>` : `<i class="o3-st price">${bigMoney(Prog.cost(t.price))}</i>`;
    // under the model: what it is, and either "wearing" or how to get it
    const wearing = (sel || null) === (look[slot] || null), c = it ? Prog.cost(it.price) : 0;
    const perk = it && WR_PERK[`${slot}:${it.id}`];
    const offer = `<div class="o3-name">${it ? it.name : "Own look"}</div>${perk && who === sv.char ? `<div class="o3-bonus"><span class="ob-ic">${BOOST[perk[0]].icon}</span><span class="ob-txt"><b>${boostText(...perk).replace(/^\S+\s/, "")}</b></span></div>` : ""}<div class="o3-act">${wearing ? `<div class="o3-wear">✓ Wearing</div>`
      : owned ? `<button class="wr-wearbtn" data-wwear="1">Wear it</button>` : dayLock ? `<div class="o3-why">🔒 Unlocks on day ${it.day}</div>`
      : `<button class="sbuy big" data-wbuy="1" ${sv.money < c ? "disabled" : ""}>${onPhone() ? "Buy" : "Buy & wear"} · ${bigMoney(c)}</button>`}</div>`;
    const pk = (t) => who === sv.char && t.id && WR_PERK[`${slot}:${t.id}`];
    const foot = (t) => (t.id || null) === (look[slot] || null) ? `<i class="wr-on">✓ On</i>` : !t.id ? `<i class="o3-st def">Own</i>` : tag(t);
    // a phone: everyone in one row on top, then a bright fitting room (who's in it on the left, what they'd wear on the right)
    const top = ph
      ? `<div class="of-faces">${TEAM_ORDER.map((n) => `<button class="of-face ${n === who ? "on" : ""}" data-who="${n}"><img src="${portraitURL(n)}" alt="${n}"></button>`).join("")}</div>
      <div class="of-show ${it && it.price >= 10000 ? "final" : ""} ${it && /^(ice|icep|icesh|icecrown|diamond)$/.test(it.id) ? "ice" : ""}"><div class="of-mirror"><canvas width="48" height="64" class="o3-model"></canvas></div>
        <div class="of-info"><small class="of-who">${who} · ${WR_SLOTS.find((x) => x[0] === slot)[2]}</small>${offer}</div></div>`
      : `<div class="o3-stage ${it && it.price >= 10000 ? "final" : ""}">
        <div class="o3-faces">${TEAM_ORDER.map((n) => `<button class="o3-face ${n === who ? "on" : ""}" data-who="${n}" title="${n}"><img src="${portraitURL(n)}" alt="${n}"></button>`).join("")}</div>
        <div class="o3-mid"><div class="o3-spot"><canvas width="48" height="64" class="o3-model"></canvas></div><div class="o3-offer">${offer}</div></div></div>`;
    body.innerHTML = `<div class="o3 wr wr2 ${ph ? "ph3" : ""}">
      ${top}
      <div class="o3-pick">
        <div class="wr-slots">${WR_SLOTS.map(([s, ic, l]) => `<button class="wr-slot ${s === slot ? "on" : ""}" data-wslot="${s}">${ph ? l : `${ic} ${l}`}</button>`).join("")}</div>
        <div class="wr-grid">${tiles.map((t, k) => `<button class="wr-tile ${(t.id || null) === (look[slot] || null) ? "on" : ""} ${(t.id || null) === sel ? "sel" : ""} ${sv.day < t.day && !Wardrobe.owned(slot, t.id) ? "locked" : ""} ${t.id && Wardrobe.owned(slot, t.id) ? "mine" : ""}" data-wsel="${t.id || ""}" title="${t.name}">
          <span class="wr-pic">${!t.id ? `<img class="wr-own" src="${portraitURL(who)}" alt="">` : t.id === "none" ? `<i class="wr-none"></i>` : `<canvas data-k="${k}"></canvas>`}${pk(t) ? `<i class="wr-perk2 pbadge">${Shop.badgeTxt(pk(t))}</i>` : ""}</span>
          ${foot(t)}</button>`).join("")}</div>
      </div></div>`;
    const draw = async () => {
      const [, icons] = await Promise.all([Wardrobe.loadAll(who), Wardrobe.iconSheet(slot)]);
      if (!body.isConnected) return;
      const all = Wardrobe.items(slot), iw = icons.width / all.length, ih = icons.height;
      const isc = Math.min(60 / iw, 40 / ih);                    // every piece of a slot at the same scale
      body.querySelectorAll(".wr-tile canvas").forEach((cv) => {
        const t = tiles[+cv.dataset.k], i = all.indexOf(t);
        cv.width = iw; cv.height = ih; cv.style.width = Math.round(iw * isc) + "px"; cv.style.height = Math.round(ih * isc) + "px";
        const x = cv.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(icons, i * iw, 0, iw, ih, 0, 0, iw, ih);
      });
      const sheet = Wardrobe.compose(who, preview, "walk").walk, cvs = body.querySelector(".o3-model"), x = cvs.getContext("2d");
      // one fixed frame per person, measured on their own clothes: a hat or a big coat never changes the size
      const base = G.img[who + "@default"].walk, bc = document.createElement("canvas"); bc.width = 48; bc.height = 256;
      bc.getContext("2d").drawImage(base, 0, 0, 48, 256, 0, 0, 48, 256);
      const sd = bc.getContext("2d").getImageData(0, 0, 48, 256).data;
      let by1 = -1, lx = 48, rx = -1;
      for (let r = 0; r < 4; r++) for (let yy = 0; yy < 64; yy++) for (let xx = 0; xx < 48; xx++) if (sd[((r * 64 + yy) * 48 + xx) * 4 + 3] > 20) {
        if (yy > by1) by1 = yy; if (xx < lx) lx = xx; if (xx > rx) rx = xx; }
      if (by1 < 0) { by1 = 63; lx = 0; rx = 47; }
      const mid = Math.round((lx + rx) / 2), bx0 = Math.max(0, mid - 21), by0 = 0;     // the whole frame height: hats always fit
      const bw = Math.min(48 - bx0, 42), bh = by1 + 1, cw = bw + (ph ? 4 : 14), ch = bh + (ph ? 4 : 8);
      cvs.width = cw; cvs.height = ch;
      const box = body.querySelector(ph ? ".of-mirror" : ".o3-mid").getBoundingClientRect(), offH = ph ? 0 : body.querySelector(".o3-offer").getBoundingClientRect().height;
      const fit = Math.min((box.width - 8) / cw, (box.height - offH - (ph ? 12 : 24)) / ch);
      const sc = Math.max(2, fit >= 3 ? Math.floor(fit) : Math.floor(fit * 2) / 2);      // as big as the room allows (whole pixels when it can)
      cvs.style.width = cw * sc + "px"; cvs.style.height = ch * sc + "px";
      x.imageSmoothingEnabled = false;
      let k = 0; const rows = [0, 2, 3, 1], cx = cw / 2, pr = cw / 2 - 1;
      const turn = () => {
        x.clearRect(0, 0, cw, ch);
        // a little round pedestal under the feet
        if (ph) { x.fillStyle = "rgba(43,34,48,.22)"; x.beginPath(); x.ellipse(cx, bh + 0.5, bw * 0.36, 2, 0, 0, Math.PI * 2); x.fill(); } else {
        x.fillStyle = "#15111b"; x.beginPath(); x.ellipse(cx, bh + 5, pr, 2.6, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#2e2738"; x.fillRect(cx - pr, bh, pr * 2, 5);
        x.fillStyle = "#544a63"; x.beginPath(); x.ellipse(cx, bh, pr, 2.6, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#6c6080"; x.beginPath(); x.ellipse(cx, bh - 0.4, pr - 2, 1.7, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = "rgba(0,0,0,.45)"; x.beginPath(); x.ellipse(cx, bh, bw * 0.34, 1.3, 0, 0, Math.PI * 2); x.fill(); }   // a shadow right under the feet
        x.drawImage(sheet, bx0, rows[k % 4] * 64 + by0, bw, bh, (cw - bw) / 2, 0, bw, bh); k++;
      };
      clearInterval(Shop.spin); turn(); Shop.spin = setInterval(turn, 900);
    };
    draw();
    body.querySelectorAll("[data-who]").forEach((b) => b.onclick = () => { sfx("pop"); Wardrobe.who = b.dataset.who; Wardrobe.sel = undefined; Wardrobe.render(body); });
    body.querySelectorAll("[data-wslot]").forEach((b) => b.onclick = () => { sfx("pop"); Wardrobe.slot = b.dataset.wslot; Wardrobe.sel = undefined; Wardrobe.render(body); });
    body.querySelectorAll(".wr-tile").forEach((b) => b.onclick = () => {          // a card only tries it on; "Wear it" puts it on
      const id = b.dataset.wsel || null; sfx("pop"); Wardrobe.sel = id; Wardrobe.render(body);
    });
    const ww = body.querySelector("[data-wwear]"); if (ww) ww.onclick = () => { sfx("ok"); Wardrobe.wear(who, slot, sel, body); };
    const wb = body.querySelector("[data-wbuy]"); if (wb) wb.onclick = () => Wardrobe.buy(who, slot, sel, body);
  },
  async wear(who, slot, id, body) {
    const look = Wardrobe.look(who);
    if (id) look[slot] = id; else delete look[slot];
    saveProgress(); await Wardrobe.apply([who]);
    Wardrobe.sel = undefined;
    if (body && body.isConnected) Wardrobe.render(body);
  },
  buy(who, slot, id, body) {
    const sv = G.save, it = Wardrobe.item(slot, id); if (!it || Wardrobe.owned(slot, id) || sv.day < it.day) return;
    const c = Prog.cost(it.price); if (sv.money < c) return;
    sv.money -= c; sv.wardrobe[`${slot}:${id}`] = true; sfx("coin"); Prog.ev("buy"); updateHUD();
    note(`👕 <b>${it.name}</b> is yours. Anyone on the team can wear it now.`);
    const wl = document.querySelector(".win-wallet b"); if (wl) wl.textContent = money(sv.money);
    Wardrobe.wear(who, slot, id, body);
  },
};
