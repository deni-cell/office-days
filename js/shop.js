// Office Days — Zeko's Place (shop), hunger, lunch with the team, decor edit mode, Nona the cat, outfits, smoke breaks.
// Loaded before main.js; everything here is called from main.js at runtime, so main's globals are available.
"use strict";

// ================================================================== catalog
// cat: snack | drink | other · stock: how many Zeko has per day · fx: what it does when you use it
const SNACKS = [
  { id: "banana",    cat: "snack", icon: "🍌", name: "Banana",       price: 2,  day: 1, stock: 3, fx: { hunger: 8 } },
  { id: "cookie",    cat: "snack", icon: "🍪", name: "Cookie",       price: 3,  day: 1, stock: 3, fx: { hunger: 10 } },
  { id: "chips",     cat: "snack", icon: "🍟", name: "Chips",        price: 4,  day: 1, stock: 2, fx: { hunger: 15 } },
  { id: "chocolate", cat: "snack", icon: "🍫", name: "Chocolate",    price: 5,  day: 2, stock: 2, fx: { hunger: 10, sugar: 40 } },
  { id: "pretzel",   cat: "snack", icon: "🥨", name: "Pretzel",      price: 4,  day: 2, stock: 2, fx: { hunger: 14 } },
  { id: "croissant", cat: "snack", icon: "🥐", name: "Croissant",    price: 6,  day: 3, stock: 2, fx: { hunger: 22 } },
  { id: "gummies",   cat: "snack", icon: "🍬", name: "Gummy Bears",  price: 5,  day: 4, stock: 2, fx: { hunger: 8, sugar: 70 } },
  { id: "protein",   cat: "snack", icon: "🥜", name: "Protein Bar",  price: 8,  day: 4, stock: 2, fx: { hunger: 30 } },
  { id: "donut",     cat: "snack", icon: "🍩", name: "Donut",        price: 7,  day: 5, stock: 2, fx: { hunger: 20, sugar: 40 } },
  { id: "water",     cat: "drink", icon: "💧", name: "Water",        price: 2,  day: 1, stock: 3, fx: { water: 30 } },
  { id: "soda",      cat: "drink", icon: "🥤", name: "Soda",         price: 3,  day: 1, stock: 2, fx: { water: 22, hunger: 3 } },
  { id: "icedtea",   cat: "drink", icon: "🍵", name: "Iced Tea",     price: 4,  day: 2, stock: 2, fx: { water: 30 } },
  { id: "juice",     cat: "drink", icon: "🧃", name: "Juice",        price: 6,  day: 3, stock: 2, fx: { water: 45, hunger: 6 } },
  { id: "coconut",   cat: "drink", icon: "🥥", name: "Coconut Water", price: 7, day: 4, stock: 2, fx: { water: 60 } },
  { id: "bubbletea", cat: "drink", icon: "🧋", name: "Bubble Tea",   price: 8,  day: 5, stock: 2, fx: { water: 40, hunger: 12 } },
  { id: "smoothie",  cat: "drink", icon: "🍓", name: "Smoothie",     price: 9,  day: 6, stock: 1, fx: { water: 55, hunger: 15 } },
  { id: "cigs",      cat: "other", icon: "🚬", name: "Cigarettes",   price: 12, day: 1, stock: 1, note: "Gimi & Edin" },
  { id: "groceries", cat: "other", icon: "🛒", name: "Groceries",    price: 25, day: 2, stock: 1, note: "+4 kitchen snacks" },
];
const SNACK_CATS = [["snack", "Snacks"], ["drink", "Drinks"], ["other", "Other"]];
const FOODS = [
  { id: "sandwich", tier: "Free",       icon: "🥪", name: "Sandwiches",    price: 0,   day: 1, hunger: 35, desc: "+35 🍔" },
  { id: "burgers",  tier: "Cheap",      icon: "🍔", name: "Burgers",       price: 18,  day: 1, hunger: 100, desc: "Full 🍔" },
  { id: "pizza",    tier: "Mid",        icon: "🍕", name: "Pizza",         price: 30,  day: 2, hunger: 100, pay: 0.10, desc: "Full 🍔 · +10% pay today" },
  { id: "wraps",    tier: "Mid",        icon: "🌯", name: "Wraps & Fries", price: 26,  day: 3, hunger: 100, water: 40, desc: "Full 🍔 · +40 💧" },
  { id: "sushi",    tier: "High class", icon: "🍣", name: "Sushi",         price: 60,  day: 4, hunger: 100, water: 100, pay: 0.20, desc: "Full 🍔💧 · +20% pay today" },
  { id: "steak",    tier: "High class", icon: "🥩", name: "Steak Dinner",  price: 110, day: 6, hunger: 100, water: 100, pay: 0.30, energy: 0.6, desc: "All full · +30% pay · slower ⚡ drain" },
];
const PETS = [
  { id: "nona",   icon: "🐈", name: "Nona the Cat", price: 300, day: 3, desc: "Our grey office cat with blue eyes. She roams wherever she likes." },
  { id: "treats", icon: "🐟", name: "Cat Treats",   price: 10,  day: 3, desc: "Nona follows you around for a minute.", needs: "nona" },
];
const HUNGER_RATE = 22 / 60, DAY_HUNGER = 80;        // per game minute; you start the day a little peckish
const PICKUP = { x: 2305, y: 175 };                   // where the courier waits, just inside the entrance
const SMOKE_SPOTS = { Gimi: { x: 2525, y: 372, label: "on a smoke break 🚬", face: 2 }, Edin: { x: 2615, y: 380, label: "on a smoke break 🚬", face: 1 } };
const STOOLS = [                                      // the six kitchen stools: three behind the table, three in front
  { x: 2155, y: 372, top: true, seat: 0 }, { x: 2293, y: 372, top: true, seat: 1 }, { x: 2422, y: 372, top: true },
  { x: 2153, y: 560, top: false }, { x: 2290, y: 560, top: false }, { x: 2422, y: 560, top: false },
];
const TABLE_MID = { x: 2290, y: 470 };
const SURFACES = [[722, 384, 834, 572], [2070, 414, 2506, 534]];   // tables small decor can stand on (rhino table, kitchen table)
const SMALL_DECOR = ["plant", "vinyl", "fishtank", "neon", "trophy"];
const DENI_STARVING = [                              // 25% and still no lunch: Deni is not okay
  "I just tried to eat my stylus. PLEASE. ORDER. FOOD.",
  "I can see colors that don't exist. That's the hunger talking. Lunch. Now.",
  "I'm not saying I'd eat the rhino on that table… but I'm not NOT saying it.",
  "My stomach is louder than the ping pong table. I'm begging you.",
  "If I faint, tell my Figma files I loved them. Food. Please.",
];
const TEAM_STARVING = [                              // you are Deni and the team is starving
  "DENI. Edin just licked a keyboard. We need food NOW.",
  "Deni, I'm about to eat the office plants. ORDER. LUNCH.",
  "We're starving, Deni. Gimi is staring at the coffee machine like it's a steak.",
  "Food guy, this is an emergency. Nobody has eaten since breakfast. Help us.",
];
const DENI_LINES = [
  "My stomach just filed a formal complaint with HR. Lunch?",
  "I've been staring at the same pixel for ten minutes. I need food.",
  "Bro, I can hear your stomach from my desk. Should I order?",
  "If I don't eat soon I'm legally a gremlin. Food?",
  "Quick poll: who's hungry? (It's me. I'm hungry.)",
];

const Shop = {
  data: null, img: {}, tab: "snacks", outfitWho: null, outfitSel: null, mask: null, spin: 0,

  // ---------------------------------------------------------------- loading
  async load(jobs) {
    Shop.data = await (await fetch("assets/shop/shop.json")).json();
    for (const d of Shop.data.decor) jobs.push(loadImg(`assets/shop/decor/${d.id}.png`).then((i) => Shop.img[d.id] = i));
    jobs.push(loadImg("assets/shop/nona.png").then((i) => Shop.img.cat = i));
    jobs.push(loadImg("assets/shop/courier.png").then((i) => Shop.img.courier = i));
    jobs.push(loadImg("assets/decor.png").then((i) => {
      const c = document.createElement("canvas"); c.width = i.width; c.height = i.height;
      const x = c.getContext("2d"); x.drawImage(i, 0, 0);
      const d = x.getImageData(0, 0, i.width, i.height).data;
      Shop.mask = { w: i.width, h: i.height, a: new Uint8Array(i.width * i.height) };
      for (let k = 0; k < Shop.mask.a.length; k++) Shop.mask.a[k] = d[k * 4] > 127 ? 1 : 0;
    }));
    for (const [name, list] of Object.entries(Shop.data.outfits)) for (const o of list) {
      if (o.id === "default") continue;
      const base = `assets/shop/outfits/${name.toLowerCase()}_${o.id}`, key = `${name}@${o.id}`, rec = G.img[key] = {};
      jobs.push(loadImg(base + ".png").then((i) => rec.walk = i));
      jobs.push(loadImg(base + "_sit.png").then((i) => rec.sit = i));
      jobs.push(loadImg(base + "_couch.png").then((i) => rec.couch = i));
      jobs.push(loadImg(base + "_table.png").then((i) => rec.table = i));
    }
    for (const n of Object.keys(Shop.data.outfits)) jobs.push(loadImg(`assets/shop/table/${n.toLowerCase()}.png`).then((i) => G.img[n + "_table"] = i));
  },
  decorDef(id) { return Shop.data.decor.find((d) => d.id === id); },
  unlocked() { return (G.save.clientsTotal || 0) >= 1 || !!G.save.shopTour; },

  // ---------------------------------------------------------------- day start / save defaults
  startDay() {
    const sv = G.save;
    sv.bag = sv.bag || {}; sv.decor = sv.decor || []; sv.decorBag = sv.decorBag || {}; sv.outfit = sv.outfit || {};
    sv.ownedOutfits = sv.ownedOutfits || {}; sv.kitchenSnacks = sv.kitchenSnacks || 0;
    G.hunger = typeof sv.hunger === "number" ? sv.hunger : DAY_HUNGER; G.hungerShown = false; G.hungerWarned = false;
    G.courier = null; G.placing = null; G.eating = null; G.sugar = 0; G.wantFood = false; G.treats = 0;
    G.today.happy = G.today.happy || {}; G.today.stock = G.today.stock || {};
    if (G.today.lunch && !G.today.lunch.ready) G.today.lunch = null;    // an order in flight is lost on reload
    Shop.applyOutfits();
    G.cat = sv.cat ? Shop.newCat() : null;
    Shop.renderDock();
  },
  save() { G.save.hunger = Math.round(G.hunger); },

  // ---------------------------------------------------------------- multipliers used by main.js
  lunchFood() { const l = G.today.lunch; return l && FOODS.find((f) => f.id === l.id); },
  payMult(p) {
    const l = G.today.lunch;
    let m = 1 + ((l && l.eaten && Shop.lunchFood().pay) || 0);
    if (p.stages.flat().some((t) => G.today.happy[t.who])) m += 0.25;
    return m;
  },
  energyMult() {
    let m = G.hunger <= 0.5 ? 1.5 : 1;
    const l = G.today.lunch;
    if (l && l.eaten && Shop.lunchFood().energy) m *= Shop.lunchFood().energy;
    return m;
  },
  speedMult() { return G.sugar > 0 ? 1.25 : 1; },

  // ---------------------------------------------------------------- update
  update(dt, running) {
    if (G.eating) Shop.updateEating(dt);
    if (!running) return;
    G.hunger = Math.max(0, G.hunger - dt * MIN_PER_SEC * HUNGER_RATE);
    if (G.sugar > 0) G.sugar -= dt;
    if (G.treats > 0) G.treats -= dt;
    const l = G.today.lunch;
    const free = !l && Shop.unlocked() && !G.modal && !G.sitting && !G.eating;
    if (G.hunger <= 50 && !G.today.lunchAsked && free) { G.today.lunchAsked = true; Shop.lunchCall(false); }
    else if (G.hunger <= 25 && !G.today.lunchBegged && free) { G.today.lunchBegged = true; G.today.lunchAsked = true; Shop.lunchCall(true); }
    if (G.hunger < 25 && G.hunger > 0.5 && !G.hungerWarned) { G.hungerWarned = true; toast("🍔 Getting really hungry… grab a snack."); }
    if (G.hunger >= 30) { G.hungerWarned = false; G.hungerShown = false; }
    if (G.hunger <= 0.5 && !G.hungerShown) { G.hungerShown = true; Shop.starving(); }
    Shop.updateCourier(dt);
    Shop.updateTeam();
    Shop.updateCat(dt);
  },
  // lunch and smoke-break bookkeeping for teammates
  updateTeam() {
    for (const [n, st] of Object.entries(G.npc)) {
      if (st.state === "back" || st.state === "sit") { st.stool = null; st.eatUntil = 0; st.smoking = false; continue; }
      if (st.stool != null && st.state === "idle") {
        if (!st.eatUntil) st.eatUntil = G.time + rand(14, 22);
        else if (st.errand === "lunch" && G.time >= st.eatUntil && !(G.eating && G.time < st.eatUntil + 6)) { st.errand = null; st.until = G.time + rand(2, 5); }
      }
    }
  },

  // ---------------------------------------------------------------- dock buttons (bottom-left)
  renderDock() {
    const dock = $("#dock"), lock = !Shop.unlocked();
    dock.innerHTML = `<button class="dock-btn ${lock ? "locked" : ""}" id="btn-shop" title="Zeko's Place"><span>🛒</span><small>Zeko's</small>${lock ? "<i>🔒</i>" : ""}</button>
      <button class="dock-btn ${lock ? "locked" : ""}" id="btn-food" title="Lunch"><span>🍕</span><small>Food</small>${lock ? "<i>🔒</i>" : ""}</button>`;
    const go = (fn) => () => {
      if (G.state !== "play" || G.modal || G.placing || G.eating) return;
      if (!Shop.unlocked()) { sfx("bad"); return toast("🔒 Finish your first client to unlock Zeko's and lunch."); }
      sfx("pop"); fn();
    };
    $("#btn-shop").onclick = go(() => Shop.open());
    $("#btn-food").onclick = go(() => Shop.foodButton());
  },

  // ================================================================ ZEKO'S PLACE
  open(tab) {
    if (tab) Shop.tab = tab;
    clearInterval(Shop.spin);
    const tabs = [["snacks", "🍫 Snacks & Drinks"], ["decor", "🪴 Decor"], ["outfits", "👕 Outfits"], ["pets", "🐈 Pets"], ["bag", "🎒 Your Stuff"]];
    const card = showModal(`<div class="shop"><div class="shop-head"><div><h2>ZEKO'S PLACE</h2><div class="shop-sub">Day ${G.save.day} · new stuff unlocks every day</div></div>
      <div class="shop-money">💰 <b>${money(G.save.money)}</b></div><button class="shop-x" title="Close">✕</button></div>
      <div class="shop-tabs">${tabs.map(([k, l]) => `<button class="stab ${Shop.tab === k ? "on" : ""}" data-t="${k}">${l}</button>`).join("")}</div>
      <div class="shop-body"></div></div>`);
    $("#modal-card").classList.add("wide");
    card.querySelector(".shop-x").onclick = () => Shop.close();
    card.querySelectorAll(".stab").forEach((b) => b.onclick = () => { sfx("pop"); Shop.open(b.dataset.t); });
    Shop.renderTab(card.querySelector(".shop-body"));
  },
  close() { clearInterval(Shop.spin); closeModal(); $("#modal-card").classList.remove("wide"); },
  refresh() { if (G.modal && $(".shop") && !$(".shop.food")) { const sc = $(".shop-body") && $(".shop-body").scrollTop; Shop.open(); if (sc) $(".shop-body").scrollTop = sc; } },

  item({ icon, img, name, desc, foot, locked, owned }) {
    return `<div class="sitem ${locked ? "locked" : ""} ${owned ? "owned" : ""}"><div class="sicon">${img ? `<img src="${img}">` : icon}</div>
      <div class="sname">${name}</div><div class="sdesc">${desc || ""}</div><div class="sfoot">${foot}</div></div>`;
  },
  priceBtn(id, price, day, disabled) {
    if (G.save.day < day) return `<span class="slock">🔒 Day ${day}</span>`;
    const poor = G.save.money < price;
    return `<button class="sbuy" data-buy="${id}" ${poor || disabled ? "disabled" : ""}>${price ? money(price) : "Free"}</button>`;
  },
  fxText(fx) {
    const out = [];
    if (fx.hunger) out.push(`+${fx.hunger} 🍔`);
    if (fx.water) out.push(`+${fx.water} 💧`);
    if (fx.sugar) out.push("👟 rush");
    return out.join(" · ");
  },

  renderTab(body) {
    const sv = G.save, t = Shop.tab;
    clearInterval(Shop.spin);
    if (t === "snacks") {
      body.innerHTML = SNACK_CATS.map(([cat, label]) => `<div class="ssec"><h4>${label}</h4><div class="snk">${SNACKS.filter((s) => s.cat === cat).map((s) => {
        const locked = sv.day < s.day, left = s.stock - (G.today.stock[s.id] || 0), have = sv.bag[s.id] || 0;
        const usable = have && s.fx;
        return `<div class="snack ${locked ? "locked" : ""}"><div class="snk-ic">${s.icon}${have ? `<b class="cnt">${have}</b>` : ""}</div>
          <div class="snk-info"><div class="snk-name">${s.name}</div><div class="snk-fx">${s.fx ? Shop.fxText(s.fx) : s.note}</div>
          ${locked ? "" : `<div class="snk-left ${left ? "" : "out"}">${left ? `${left} left today` : "Sold out today"}</div>`}</div>
          <div class="snk-act">${Shop.priceBtn(s.id, s.price, s.day, left <= 0)}${usable ? `<button class="suse" data-use="${s.id}">Use</button>` : ""}</div></div>`;
      }).join("")}</div></div>`).join("");
    } else if (t === "decor") {
      body.innerHTML = `<div class="sgrid">${Shop.data.decor.map((d) => Shop.item({ img: Shop.img[d.id].src, name: d.name,
        desc: d.flat ? "A rug — goes under everything" : SMALL_DECOR.includes(d.id) ? "Floor or tabletop" : "Place it anywhere on the floor",
        foot: Shop.priceBtn("decor:" + d.id, d.price, d.day) + ((sv.decorBag[d.id] || 0) ? `<button class="suse" data-place="${d.id}">Place · ${sv.decorBag[d.id]}</button>` : ""),
        locked: sv.day < d.day })).join("")}</div>`;
    } else if (t === "pets") {
      body.innerHTML = `<div class="sgrid">${PETS.map((p) => {
        const ownedCat = p.id === "nona" && sv.cat;
        let foot = ownedCat ? `<span class="shave">✓ She's here!</span>` : p.needs && !sv.cat ? `<span class="slock">Needs Nona</span>` : Shop.priceBtn("pet:" + p.id, p.price, p.day);
        if (p.id === "treats" && (sv.bag.treats || 0)) foot += `<button class="suse" data-use="treats">Use · ${sv.bag.treats}</button>`;
        return Shop.item({ img: p.id === "nona" ? Shop.catIcon() : null, icon: p.icon, name: p.name, desc: p.desc, foot, locked: sv.day < p.day, owned: ownedCat });
      }).join("")}</div>`;
    } else if (t === "outfits") {
      Shop.renderOutfits(body);
    } else if (t === "bag") {
      Shop.renderBag(body);
    }
    body.querySelectorAll("[data-buy]").forEach((b) => b.onclick = () => Shop.buy(b.dataset.buy));
    body.querySelectorAll("[data-use]").forEach((b) => b.onclick = () => Shop.use(b.dataset.use));
    body.querySelectorAll("[data-place]").forEach((b) => b.onclick = () => { Shop.close(); Shop.startPlacing(b.dataset.place); });
    body.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => { Shop.close(); Shop.startPlacing(null); });
  },

  // ---------------------------------------------------------------- outfits: list on the left, big preview on the right
  outfitState(who, o) {
    const sv = G.save, list = Shop.data.outfits[who], cur = sv.outfit[who] || "default";
    const owned = o.id === "default" || !!sv.ownedOutfits[`${who}:${o.id}`];
    if (cur === o.id) return { k: "wearing", owned };
    if (owned) return { k: "owned", owned };
    if (sv.day < o.day) return { k: "day", owned };
    if (o.final && !list.every((x) => x.id === "default" || x.final || sv.ownedOutfits[`${who}:${x.id}`])) return { k: "needall", owned };
    return { k: "buy", owned };
  },
  renderOutfits(body) {
    const sv = G.save, who = Shop.outfitWho || sv.char, list = Shop.data.outfits[who] || [];
    const sel = list.find((o) => o.id === Shop.outfitSel) || list.find((o) => o.id === (sv.outfit[who] || "default")) || list[0];
    Shop.outfitSel = sel.id;
    const st = Shop.outfitState(who, sel);
    const action = st.k === "wearing" ? `<div class="op-state">✓ Wearing</div>`
      : st.k === "owned" ? `<button class="sbuy big" data-wear="${sel.id}">Wear it</button>`
      : st.k === "day" ? `<div class="op-lock">🔒 Unlocks on day ${sel.day}</div>`
      : st.k === "needall" ? `<div class="op-lock">🔒 Buy all of ${who}'s outfits first</div>`
      : `<button class="sbuy big" data-buy="outfit:${who}:${sel.id}" ${sv.money < sel.price ? "disabled" : ""}>Buy · ${money(sel.price)}</button>`;
    body.innerHTML = `<div class="outfits">
      <div class="of-left">
        <div class="owho">${TEAM_ORDER.map((n) => `<button class="owb ${n === who ? "on" : ""}" data-who="${n}" title="${n}"><img src="${portraitURL(n)}"><span>${n}</span></button>`).join("")}</div>
        <div class="olist">${list.map((o) => {
          const s2 = Shop.outfitState(who, o), lockd = s2.k === "day" || s2.k === "needall";
          const tag = s2.k === "wearing" ? `<span class="ol-tag on">Wearing</span>` : s2.owned ? `<span class="ol-tag">Owned</span>` : lockd ? `<span class="ol-tag lock">🔒</span>` : `<span class="ol-price">${money(o.price)}</span>`;
          return `<button class="orow ${o.id === sel.id ? "sel" : ""} ${lockd ? "locked" : ""} ${o.final ? "final" : ""}" data-sel="${o.id}">
            <img src="${Shop.outfitPreview(who, o.id, true)}"><span class="ol-txt"><b>${o.name}</b><small>${o.tier || ""}</small></span>${tag}</button>`;
        }).join("")}</div>
      </div>
      <div class="of-right ${sel.final ? "final" : ""}">
        <div class="op-stage"><canvas width="48" height="64" class="op-big ${st.k === "day" || st.k === "needall" ? "dim" : ""}"></canvas></div>
        <div class="op-name">${sel.name}</div><div class="op-tier">${who} · ${sel.tier || ""}</div>
        <div class="op-act">${action}</div>
      </div></div>`;
    // turntable preview
    const cv = body.querySelector(".op-big"), x = cv.getContext("2d"), rec = sel.id === "default" ? G.img[who + "@default"] : G.img[`${who}@${sel.id}`];
    let k = 0; const rows = [0, 2, 3, 1];
    const draw = () => { x.clearRect(0, 0, 48, 64); if (rec && rec.walk) x.drawImage(rec.walk, 0, rows[k % 4] * 64, 48, 64, 0, 0, 48, 64); k++; };
    draw(); Shop.spin = setInterval(draw, 900);
    body.querySelectorAll(".owb").forEach((b) => b.onclick = () => { sfx("pop"); Shop.outfitWho = b.dataset.who; Shop.outfitSel = null; Shop.renderTab(body); });
    body.querySelectorAll(".orow").forEach((b) => b.onclick = () => { sfx("pop"); Shop.outfitSel = b.dataset.sel; Shop.renderTab(body); });
    body.querySelectorAll("[data-wear]").forEach((b) => b.onclick = () => Shop.wear(who, b.dataset.wear));
  },

  // ---------------------------------------------------------------- your stuff: picture tiles, very little text
  renderBag(body) {
    const sv = G.save;
    const tile = (pic, count, label, btn) => `<div class="btile"><div class="bt-pic">${pic}${count != null ? `<b class="cnt">${count}</b>` : ""}</div><div class="bt-label">${label}</div>${btn || ""}</div>`;
    const decor = Object.entries(sv.decorBag).filter(([, n]) => n > 0);
    const snacks = SNACKS.filter((s) => (sv.bag[s.id] || 0) > 0 && s.fx);
    const sec = (title, tiles, empty) => `<div class="ssec"><h4>${title}</h4><div class="btiles">${tiles.length ? tiles.join("") : `<div class="bt-empty">${empty}</div>`}</div></div>`;
    body.innerHTML = sec("🪴 Decor", [
      ...decor.map(([id, n]) => tile(`<img src="${Shop.img[id].src}">`, n, Shop.decorDef(id).name, `<button class="suse" data-place="${id}">Place</button>`)),
      ...(sv.decor.length ? [tile("✋", sv.decor.length, "In the office", `<button class="suse" data-edit="1">Move</button>`)] : []),
    ], "No decor yet") +
      sec("🍫 Snacks & drinks", snacks.map((s) => tile(s.icon, sv.bag[s.id], s.name, `<button class="suse" data-use="${s.id}">Use</button>`)), "Nothing in your bag") +
      sec("🎁 Other", [
        ...((sv.bag.cigs || 0) ? [tile("🚬", sv.bag.cigs, "For Gimi & Edin")] : []),
        ...(sv.kitchenSnacks ? [tile("🍎", sv.kitchenSnacks, "In the kitchen")] : []),
        ...((sv.bag.treats || 0) ? [tile("🐟", sv.bag.treats, "Cat treats", `<button class="suse" data-use="treats">Use</button>`)] : []),
      ], "Nothing here");
  },

  buy(key) {
    const sv = G.save;
    const pay = (price) => { if (sv.money < price) return false; sv.money -= price; sfx("coin"); return true; };
    if (key.startsWith("decor:")) {
      const d = Shop.decorDef(key.slice(6)); if (!pay(d.price)) return;
      sv.decorBag[d.id] = (sv.decorBag[d.id] || 0) + 1; toast(`🪴 ${d.name} bought — place it from Decor or Your Stuff.`);
    } else if (key.startsWith("pet:")) {
      const p = PETS.find((x) => x.id === key.slice(4)); if (!pay(p.price)) return;
      if (p.id === "nona") { sv.cat = true; G.cat = Shop.newCat(); toast("🐈 Nona has joined the office! She'll wander wherever she likes."); }
      else sv.bag[p.id] = (sv.bag[p.id] || 0) + 1;
    } else if (key.startsWith("outfit:")) {
      const [, who, oid] = key.split(":"), o = Shop.data.outfits[who].find((x) => x.id === oid);
      if (Shop.outfitState(who, o).k !== "buy" || !pay(o.price)) return;
      sv.ownedOutfits[`${who}:${oid}`] = true; Shop.wear(who, oid, true); toast(`👕 ${who} is now wearing the ${o.name}!`);
    } else {
      const s = SNACKS.find((x) => x.id === key);
      if ((G.today.stock[s.id] || 0) >= s.stock || !pay(s.price)) return;
      G.today.stock[s.id] = (G.today.stock[s.id] || 0) + 1;
      if (s.id === "groceries") { sv.kitchenSnacks += 4; toast("🛒 Kitchen stocked — grab free snacks at the kitchen table."); }
      else {
        sv.bag[s.id] = (sv.bag[s.id] || 0) + 1;
        if (s.id === "cigs") toast("🚬 Bring the pack to Gimi or Edin — look for the yellow tag.");
      }
    }
    saveProgress(); updateHUD(); Shop.refresh();
  },
  use(id) {
    const sv = G.save; if (!sv.bag[id]) return;
    if (id === "treats") {
      if (!G.cat) return toast("🐟 No cat to give treats to!");
      sv.bag[id]--; G.treats = 60; sfx("ok"); toast("🐟 Nona wants more… she's following you!");
    } else {
      const s = SNACKS.find((x) => x.id === id), fx = s.fx; sv.bag[id]--; sfx("ok");
      if (fx.hunger) G.hunger = Math.min(100, G.hunger + fx.hunger);
      if (fx.water) { G.water = Math.min(100, G.water + fx.water); G.thirstShown = false; }
      if (fx.sugar) G.sugar = fx.sugar;
      toast(`${s.icon} ${s.name}! ${Shop.fxText(fx)}`);
    }
    saveProgress(); updateHUD(); Shop.refresh();
  },

  // ================================================================ outfits
  applyOutfits() {
    for (const n of TEAM_ORDER) {
      if (!G.img[n + "@default"]) G.img[n + "@default"] = { walk: G.img[n], sit: G.img[n + "_sit"], couch: G.img[n + "_couch"], table: G.img[n + "_table"] };
      const oid = (G.save.outfit || {})[n] || "default", rec = G.img[`${n}@${oid}`] || G.img[n + "@default"];
      if (!rec.walk) continue;
      G.img[n] = rec.walk; G.img[n + "_sit"] = rec.sit; G.img[n + "_couch"] = rec.couch; G.img[n + "_table"] = rec.table;
      delete portraitCache[n];
    }
  },
  wear(who, oid, quiet) {
    G.save.outfit[who] = oid; Shop.applyOutfits(); if (!quiet) { sfx("ok"); toast(`👕 ${who} changed outfits.`); }
    saveProgress(); Shop.refresh();
  },
  outfitPreview(who, oid, small) {
    const rec = oid === "default" ? G.img[who + "@default"] : G.img[`${who}@${oid}`];
    const c = document.createElement("canvas"); c.width = 48; c.height = small ? 48 : 64;
    const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
    if (rec && rec.walk) x.drawImage(rec.walk, 0, small ? 14 : 0, 48, small ? 48 : 64, 0, 0, 48, small ? 48 : 64);
    return c.toDataURL();
  },

  // ================================================================ hunger & lunch
  starving() {
    sfx("bad");
    const card = showModal(`<div class="payday tired"><div class="pic"></div><h3>Starving 🍔</h3><p class="quote2">You can't focus on an empty stomach.</p>
      <div class="rest-row"><button class="rest" data-v="shop"><span>🛒</span>Snacks</button><button class="rest" data-v="food"><span>🍕</span>Lunch</button></div></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img[G.save.char], 110));
    card.querySelectorAll(".rest").forEach((b) => b.onclick = () => { closeModal(); if (b.dataset.v === "shop") Shop.open("snacks"); else Shop.foodButton(); });
  },
  // half hungry: Deni (or the team, if you are Deni) asks about lunch. At 25% with no lunch yet they beg.
  async lunchCall(starving) {
    const isDeni = G.save.char === "Deni";
    sfx(starving ? "bad" : "pop");
    if (isDeni) {
      const who = starving ? pick(["Gimi", "Edin", "Lav"]) : "Gimi";
      const v = await dialog({ name: who + (starving ? " 😫" : ""), tag: TEAM[who].role, img: G.img[who],
        text: starving ? pick(TEAM_STARVING) : pick(["Deni… the team is getting hungry. Do your thing 🍕", "Food guy! We need food, food guy.", "Nobody's working until you order lunch. Just saying."]),
        buttons: [{ label: starving ? "Ordering now! 🍕" : "Order lunch 🍕", value: true, cls: "green" }, { label: "Order later", value: false, cls: "secondary" }] });
      if (v) Shop.foodMenu(); else Shop.laterHint();
      return;
    }
    const v = await dialog({ name: "Deni" + (starving ? " 😫" : ""), tag: TEAM.Deni.role, img: G.img.Deni, text: pick(starving ? DENI_STARVING : DENI_LINES),
      buttons: [{ label: starving ? "Okay okay, let's order! 🍕" : "Yes, let's order 🍕", value: true, cls: "green" }, { label: "Order later", value: false, cls: "secondary" }] });
    if (v) Shop.goToDeni(); else Shop.laterHint();
  },
  laterHint() { toast("🍕 No rush — tap <b>Food</b> (bottom-left) whenever you're ready to order."); },
  goToDeni() {
    G.wantFood = true;
    const d = G.npc.Deni, sp = d && d.state !== "sit" ? { x: d.x, y: d.y } : { x: G.world.npcs.Deni.talk[0], y: G.world.npcs.Deni.talk[1] };
    G.guide = { ...sp, label: "Deni" };
    toast("🍕 Walk over to Deni to order.");
  },
  foodButton() {
    const l = G.today.lunch;
    if (l && l.eaten) return toast("😋 You already had lunch today.");
    if (l) return toast(l.ready ? "🍔 Lunch is on the kitchen table — grab a seat!" : G.courier && G.courier.state === "waiting" ? "🛵 The courier is at the front door!" : "🛵 The food's on its way…");
    if (G.hunger > 50) return toast(`🍔 Not hungry yet — lunch opens when your hunger is at half (${Math.round(G.hunger)}% now).`);
    if (G.save.char === "Deni") return Shop.foodMenu();
    dialog({ name: "Lunch time? 🍕", img: G.img.Deni, text: "Only Deni orders food around here. Walk over and ask him!", buttons: [{ label: "Show me where", value: true, cls: "green" }] })
      .then(() => Shop.goToDeni());
  },
  foodMenu() {
    const sv = G.save, isDeni = sv.char === "Deni";
    const card = showModal(`<div class="shop food"><div class="shop-head"><div class="fhead"><div class="pic"></div><div><h2>Lunch</h2>
      <div class="shop-sub">${isDeni ? "What are we feeling today?" : "Deni: “What are you feeling today?”"}</div></div></div>
      <div class="shop-money">💰 <b>${money(sv.money)}</b></div><button class="shop-x">✕</button></div>
      <div class="sgrid">${FOODS.map((f) => Shop.item({ icon: f.icon, name: f.name, desc: `<span class="ftier t-${f.tier.replace(" ", "")}">${f.tier}</span><br>${f.desc}`, foot: Shop.priceBtn("food:" + f.id, f.price, f.day), locked: sv.day < f.day })).join("")}</div></div>`);
    $("#modal-card").classList.add("wide");
    card.querySelector(".pic").appendChild(portraitCanvas(G.img.Deni, 56));
    card.querySelector(".shop-x").onclick = () => Shop.close();
    card.querySelectorAll("[data-buy]").forEach((b) => b.onclick = () => Shop.order(b.dataset.buy.slice(5)));
  },
  order(id) {
    const f = FOODS.find((x) => x.id === id), sv = G.save;
    if (sv.money < f.price) return;
    sv.money -= f.price; sfx(f.price ? "coin" : "ok"); Shop.close();
    G.wantFood = false; G.guide = null;
    G.today.lunch = { id, ready: false, eaten: false };
    G.courier = { state: "coming", wait: rand(8, 14) };
    toast(`🛵 ${f.name} ordered! It'll be here soon.`);
    saveProgress(); updateHUD();
  },
  updateCourier(dt) {
    const c = G.courier; if (!c) return;
    if (c.state === "coming") { c.wait -= dt; if (c.wait <= 0) { c.state = "in"; c.x = DOOR.x; c.y = DOOR.y; c.path = findPath(DOOR, PICKUP); c.dir = 0; c.dist = 0; } return; }
    if (c.path && c.path.length) {
      const t = c.path[0], dx = t.x - c.x, dy = t.y - c.y, d = Math.hypot(dx, dy), sp = 170 * dt;
      if (d <= sp) { c.x = t.x; c.y = t.y; c.path.shift(); } else { c.x += dx / d * sp; c.y += dy / d * sp; c.dist += sp; c.dir = faceDir(c.dir, dx, dy); }
      c.moving = true; return;
    }
    c.moving = false;
    if (c.state === "in") { c.state = "waiting"; c.dir = 0; sfx("pop"); toast("🛵 Your food is here! Grab it from the courier at the front door."); }
    if (c.state === "out") G.courier = null;
  },
  pickUpFood() {
    const c = G.courier; c.state = "out"; c.path = findPath(c, DOOR); sfx("ok");
    Shop.lunchReady();
  },
  stoolTaken(i) {
    const st = STOOLS[i];
    if (st.seat != null && G.clients.some((c) => c.seat === st.seat && !c.leaving && (c.state === "seated" || c.state === "toSeat"))) return true;
    if (Object.values(G.npc).some((n) => n.stool === i)) return true;
    return !!(G.eating && G.eating.stool === i);
  },
  freeStool(seat) {                      // a client wants their seat: whoever is eating there gets up
    const i = STOOLS.findIndex((s) => s.seat === seat);
    for (const [name, n] of Object.entries(G.npc)) if (n.stool === i) {
      n.stool = null; n.errand = null; n.eatUntil = 0;
      if (n.state === "walk") { n.state = "back"; const tk = G.world.npcs[name].talk; n.path = findPath(n, { x: tk[0], y: tk[1] }); }
      else n.until = G.time;
    }
  },
  standSpot(i) { const st = STOOLS[i]; return st.top ? { x: st.x, y: st.y } : nearestFree(st.x, 612); },
  lunchReady() {
    const l = G.today.lunch; if (!l || l.ready) return;
    l.ready = true; sfx("done"); toast("🍔 Lunch is on the kitchen table — go grab a seat!");
    const me = G.save.char;
    const free = [3, 4, 5, 2, 0, 1].filter((i) => !Shop.stoolTaken(i));
    const want = Math.floor(rand(2, 6));                        // 2–5 teammates join, never the same lunch twice
    const who = shuffle(TEAM_ORDER.filter((n) => n !== me && G.npc[n] && G.waitingFor !== n && !G.npc[n].smoking &&
      (G.npc[n].state === "sit" || (G.npc[n].state === "idle" && !G.npc[n].errand)))).slice(0, Math.max(0, Math.min(want, free.length - 1)));
    const seats = shuffle(free.slice(0, who.length + 1)).slice(0, who.length);
    who.forEach((n, k) => {
      const st = G.npc[n], talk = G.world.npcs[n].talk, i = seats[k];
      if (st.state === "sit") { st.x = talk[0]; st.y = talk[1]; }
      const sp = Shop.standSpot(i);
      st.stool = i; st.eatUntil = 0; st.spot = { x: sp.x, y: sp.y, label: "having lunch 🍔", face: STOOLS[i].top ? 0 : 3 };
      st.path = findPath(st, st.spot); st.state = "walk"; st.dist = 0; st.errand = "lunch"; st.until = Infinity;
    });
    saveProgress();
  },
  async sitAndEat() {
    const p = G.player;
    const free = STOOLS.map((s, i) => i).filter((i) => !Shop.stoolTaken(i));
    if (!free.length) return toast("🪑 No free stool right now — give it a sec.");
    const pref = free.filter((i) => STOOLS[i].seat == null);
    const pool = pref.length ? pref : free;
    const i = pool.sort((a, b) => Math.hypot(STOOLS[a].x - p.x, STOOLS[a].y - p.y) - Math.hypot(STOOLS[b].x - p.x, STOOLS[b].y - p.y))[0];
    await fade(380);
    G.eating = { stool: i, t: 0, dur: 5 };
    G.keys = {};
  },
  updateEating(dt) {
    const e = G.eating; e.t += dt;
    if (e.t >= e.dur) {
      const sp = Shop.standSpot(e.stool); G.player.x = sp.x; G.player.y = sp.y; G.player.dir = STOOLS[e.stool].top ? 0 : 3;
      G.eating = null; Shop.eatLunch();
      for (const n of Object.values(G.npc)) if (n.stool != null && n.state === "idle" && n.errand === "lunch") n.eatUntil = Math.min(n.eatUntil || Infinity, G.time + rand(2, 6));
    }
  },
  eatLunch() {
    const l = G.today.lunch, f = Shop.lunchFood();
    l.eaten = true;
    G.hunger = Math.min(100, G.hunger + f.hunger); if (f.water) G.water = Math.min(100, G.water + f.water);
    G.hungerShown = false; G.thirstShown = false;
    sfx("done");
    toast(`${f.icon} Delicious!${f.pay ? ` Clients pay +${Math.round(f.pay * 100)}% for the rest of the day.` : ""}${f.energy ? " Your energy drains slower today." : ""}`);
    saveProgress(); updateHUD();
  },

  // ================================================================ cigarettes: one pack, Gimi & Edin smoke together in the kitchen
  npcMark(name) {
    return (name === "Gimi" || name === "Edin") && name !== G.save.char && (G.save.bag.cigs || 0) > 0 && !G.today.smoked;
  },
  giveCigs() {
    const sv = G.save; sv.bag.cigs--; G.today.smoked = true;
    const went = [];
    for (const name of ["Gimi", "Edin"]) {
      const st = G.npc[name]; if (!st) continue;
      G.today.happy[name] = true;
      const talk = G.world.npcs[name].talk, spot = SMOKE_SPOTS[name];
      if (st.state === "sit") { st.x = talk[0]; st.y = talk[1]; }
      st.stool = null; st.errand = null; st.spot = spot; st.path = findPath(st, spot); st.state = "walk"; st.dist = 0; st.until = Infinity; st.smoke = 22; st.smoking = true;
      went.push(name);
    }
    sfx("ok");
    toast(`🚬 ${went.join(" & ")} ${went.length > 1 ? "are" : "is"} off to the kitchen for a smoke. Tasks with ${went.length > 1 ? "them" : went[0]} pay +25% today.`);
    saveProgress();
  },

  // ================================================================ interactables (added to main's list)
  interactables(list) {
    const sv = G.save, l = G.today.lunch;
    if (G.eating) return;
    if (G.courier && G.courier.state === "waiting") list.push({ x: G.courier.x, y: G.courier.y, r: 120, prio: 40, kind: "shop:pickup", label: "Grab the food 🛵" });
    if (l && l.ready && !l.eaten) list.push({ x: TABLE_MID.x, y: TABLE_MID.y, r: 230, prio: 140, kind: "shop:eat", label: `Sit & eat ${Shop.lunchFood().icon}` });
    else if (sv.kitchenSnacks > 0) list.push({ x: TABLE_MID.x, y: TABLE_MID.y, r: 200, kind: "shop:snack", label: `Grab a snack 🍎 (${sv.kitchenSnacks} left)` });
    if (G.cat) list.push({ x: G.cat.x, y: G.cat.y, r: 80, prio: 50, kind: "shop:pet", label: "Pet Nona 🐈" });
  },
  async interact(it) {
    if (it.kind === "shop:pickup") return Shop.pickUpFood();
    if (it.kind === "shop:eat") return Shop.sitAndEat();
    if (it.kind === "shop:snack") { G.save.kitchenSnacks--; G.hunger = Math.min(100, G.hunger + 20); sfx("ok"); toast("🍎 Snack time. +20 🍔"); saveProgress(); return; }
    if (it.kind === "shop:pet") { G.cat.hearts = 2; G.cat.state = "sit"; G.cat.until = G.time + 4; G.cat.path = []; sfx("ok"); return toast(pick(["🐈 Nona purrs 💜", "🐈 Nona headbutts your hand.", "🐈 Mrrrp!", "🐈 Nona slow-blinks at you. That's love."])); }
  },
  // talking to a teammate: lunch orders with Deni, cigarettes for Gimi & Edin. Returns true if it handled the talk.
  async npcTalk(name, hasTask) {
    if (name === "Deni" && G.wantFood && !G.today.lunch) { Shop.foodMenu(); return true; }
    if (Shop.npcMark(name) && !hasTask) {
      const give = await dialog({ name, tag: TEAM[name].role, img: G.img[name], text: pick(["Is that… a pack for us? You're a legend.", "Bro. You read my mind. Kitchen, now.", "Smoke break? Don't mind if we do."]),
        buttons: [{ label: "Give cigarettes 🚬", value: true, cls: "green" }, { label: "Keep them", value: false, cls: "secondary" }] });
      if (give) Shop.giveCigs();
      return true;
    }
    return false;
  },

  // ================================================================ drawing teammates at the table / smoking (hook from main's render)
  drawSeated(name, i, t, phase, sortList) {
    const st = STOOLS[i], { s, ox, oy } = view, T = G.world.table;
    if (st.top) {
      sortList.push({ y: T.y + 10, draw: () => {
        const bob = (Math.floor(t * 3 + phase) % 2) * 2;
        ctx.drawImage(G.img[name], 0, 0, FW, FH, ox + (st.x - 24 * S) * s, oy + (412 - 49 * S + bob) * s, FW * S * s, FH * S * s);
        ctx.drawImage(G.img.table, ox + T.x * s, oy + T.y * s, G.img.table.width * s, G.img.table.height * s);
      } });
    } else {
      sortList.push({ y: 640, draw: () => {
        const f = Math.floor(t * 3 + phase) % 2, im = G.img[name + "_table"] || G.img[name + "_sit"];
        ctx.drawImage(im, f * FW, 0, FW, FH, ox + (st.x - 24 * S) * s, oy + (st.y - 50 * S) * s, FW * S * s, FH * S * s);
      } });
    }
  },
  drawNpc(list, name, st, t) {
    if (st.stool != null && st.state === "idle") {
      Shop.drawSeated(name, st.stool, t, name.length * 0.37, list);
      const S0 = STOOLS[st.stool];
      list.push({ y: 1e6, draw: () => {}, over: () => { if (Math.hypot(G.player.x - S0.x, G.player.y - S0.y) < 260) nameTag(S0.x, S0.top ? 412 - 49 * S + 8 : S0.y + 50, name, false); } });
      return true;
    }
    if (st.smoking && st.state === "idle") {
      list.push({ y: st.y, draw: () => { drawShadow(st.x, st.y); drawSprite(G.img[name], 0, st.dir, st.x, st.y); Shop.drawCig(st.x, st.y, st.dir, t, name.length); },
        over: () => { if (Math.hypot(G.player.x - st.x, G.player.y - st.y) < 240) nameTag(st.x, st.y + 24, `${name} 🚬`, false); } });
      return true;
    }
    return false;
  },
  drawCig(x, y, dir, t, seed) {
    const { s, ox, oy } = view, side = dir === 1 ? -1 : dir === 2 ? 1 : 0.4;
    const drag = (t * 0.35 + seed * 0.13) % 1 < 0.18;                 // every few seconds: a drag, hand up, tip glows
    const hx = x + side * 30, hy = y - (drag ? 88 : 70);
    ctx.save();
    ctx.fillStyle = "#3a2e3f"; ctx.fillRect(ox + (hx - (side < 0 ? 18 : 0)) * s - 1 * s, oy + (hy - 1) * s, 20 * s, 6 * s);
    ctx.fillStyle = "#f4efe8"; ctx.fillRect(ox + (hx - (side < 0 ? 18 : 0)) * s, oy + hy * s, 18 * s, 4 * s);
    const tipX = hx + (side < 0 ? -18 : 18);
    ctx.fillStyle = drag ? "#ff7a2a" : "#c8502a"; ctx.fillRect(ox + (tipX - (side < 0 ? 0 : 4)) * s, oy + hy * s, 4 * s, 4 * s);
    for (let k = 0; k < 4; k++) {                                     // smoke curling up from the tip
      const ph = (t * 0.45 + k / 4 + seed * 0.07) % 1;
      const px = tipX + Math.sin(ph * 6 + k) * 8 * (0.4 + ph), py = hy - 6 - ph * 70, r = 4 + ph * 11;
      ctx.fillStyle = `rgba(235,235,240,${0.55 * (1 - ph)})`;
      ctx.beginPath(); ctx.arc(ox + px * s, oy + py * s, r * s, 0, 7); ctx.fill();
    }
    ctx.restore();
  },
  // the player sitting at the table while eating; returns true if it drew the player
  playerDraw(list, t) {
    const e = G.eating; if (!e) return false;
    Shop.drawSeated(G.save.char, e.stool, t, 0, list);
    const st = STOOLS[e.stool];
    list.push({ y: 1e6, draw: () => {}, over: () => {
      const { s, ox, oy } = view, X = st.x, Y = st.top ? 412 - 49 * S - 26 : st.y - 50 * S - 26, w = 120, k = Math.min(1, e.t / e.dur);
      ctx.fillStyle = "#3a2e3f"; ctx.beginPath(); ctx.roundRect(ox + (X - w / 2 - 4) * s, oy + (Y - 4) * s, (w + 8) * s, 22 * s, 8 * s); ctx.fill();
      ctx.fillStyle = "#e9dccb"; ctx.fillRect(ox + (X - w / 2) * s, oy + Y * s, w * s, 14 * s);
      ctx.fillStyle = "#7cc6a6"; ctx.fillRect(ox + (X - w / 2) * s, oy + Y * s, w * k * s, 14 * s);
      ctx.font = `${30 * s}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(Shop.lunchFood().icon, ox + (X + w / 2 + 26) * s, oy + (Y + 6 + Math.sin(t * 9) * 3) * s);
      ctx.font = `600 ${18 * s}px 'Pixelify Sans', sans-serif`; ctx.fillStyle = "#fff8ef";
      ctx.fillText("nom", ox + (X - 70 + Math.sin(t * 7) * 4) * s, oy + (Y - 18 - (t * 30) % 20) * s);
    } });
    return true;
  },

  // ================================================================ decor: edit mode
  startPlacing(id) {
    G.placing = { id, mouse: null };
    if (id) G.save.decorBag[id]--;
    G.keys = {}; Shop.maskCv = null;
    document.body.classList.add("editing");
    $("#place-hint").hidden = false; Shop.placeHint();
  },
  placeHint() {
    const p = G.placing, el = $("#place-hint");
    el.innerHTML = `<span class="em-pill">✏️ EDIT MODE</span>
      <span class="em-txt">${p.id ? `Placing <b>${Shop.decorDef(p.id).name}</b> — click a green spot` : "Click any decor to move it"}</span>
      ${p.id ? `<button class="em-btn" data-a="store">📦 Put away</button>` : ""}<button class="em-btn done" data-a="done">✓ Done <kbd>X</kbd></button>`;
    el.querySelectorAll("[data-a]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); if (b.dataset.a === "done") Shop.stopPlacing(); else Shop.storeHeld(); });
  },
  storeHeld() {
    const p = G.placing; if (!p || !p.id) return;
    G.save.decorBag[p.id] = (G.save.decorBag[p.id] || 0) + 1; p.id = null; Shop.placeHint(); sfx("pop"); saveProgress();
  },
  stopPlacing() {
    const p = G.placing; if (!p) return;
    if (p.id) G.save.decorBag[p.id] = (G.save.decorBag[p.id] || 0) + 1;     // still holding something: back to storage
    G.placing = null; $("#place-hint").hidden = true; document.body.classList.remove("editing"); sfx("ok"); saveProgress();
  },
  base(id, x, y) {                    // footprint rectangle, from the bottom-centre point
    const d = Shop.decorDef(id);
    if (d.flat) return [x - d.w / 2, y - d.h, x + d.w / 2, y];
    const bw = d.w * 0.7, bh = Math.min(30, d.h * 0.25);
    return [x - bw / 2, y - bh, x + bw / 2, y];
  },
  onSurface(id, r) {
    if (!SMALL_DECOR.includes(id)) return false;
    return SURFACES.some(([a, b, c, d]) => r[0] >= a && r[1] >= b && r[2] <= c && r[3] <= d);
  },
  maskAt(x, y) { const m = Shop.mask, gx = Math.floor(x / CELL), gy = Math.floor(y / CELL); return m && gx >= 0 && gy >= 0 && gx < m.w && gy < m.h && m.a[gy * m.w + gx] === 1; },
  canPlace(id, x, y) {
    const d = Shop.decorDef(id), r = Shop.base(id, x, y), [x0, y0, x1, y1] = r;
    if (x0 < 0 || y0 < 0 || x1 > MAP_W || y1 > MAP_H) return false;
    if (!Shop.onSurface(id, r)) {
      let bad = 0, total = 0;
      for (let yy = y0; yy <= y1; yy += 8) for (let xx = x0; xx <= x1; xx += 8) { total++; if (!Shop.maskAt(xx, yy) || inWC(xx, yy) >= 0) bad++; }
      if (bad > (d.flat ? total * 0.12 : 0)) return false;
      for (const dr of G.doors) for (const p of dr.panels) if (x1 > p[0] - 30 && x0 < p[2] + 30 && y1 > p[1] - 30 && y0 < p[3] + 30) return false;
    }
    for (const o of G.save.decor) {
      const od = Shop.decorDef(o.id); if (od.flat !== d.flat) continue;
      const [a0, b0, a1, b1] = Shop.base(o.id, o.x, o.y);
      if (x1 > a0 && x0 < a1 && y1 > b0 && y0 < b1) return false;
    }
    return true;
  },
  mouseMap(e) {
    const dpr = window.devicePixelRatio || 1, { s, ox, oy } = view;
    return { x: (e.clientX * dpr - ox) / s, y: (e.clientY * dpr - oy) / s };
  },
  onMove(e) { if (G.placing) G.placing.mouse = Shop.mouseMap(e); },
  onClick(e) {
    const p = G.placing; if (!p || G.modal) return;
    const m = Shop.mouseMap(e);
    if (p.id) {
      if (!Shop.canPlace(p.id, m.x, m.y)) { sfx("bad"); return; }
      G.save.decor.push({ id: p.id, x: Math.round(m.x), y: Math.round(m.y) }); sfx("ok");
      if ((G.save.decorBag[p.id] || 0) > 0) G.save.decorBag[p.id]--; else p.id = null;
      Shop.placeHint(); saveProgress();
    } else {
      const hit = [...G.save.decor].reverse().find((o) => {
        const d = Shop.decorDef(o.id);
        return m.x > o.x - d.w / 2 && m.x < o.x + d.w / 2 && m.y > o.y - d.h && m.y < o.y;
      });
      if (hit) { G.save.decor = G.save.decor.filter((o) => o !== hit); p.id = hit.id; sfx("pop"); Shop.placeHint(); }
    }
  },
  keydown(e) {
    if (!G.placing) return false;
    if (e.key === "x" || e.key === "X") { Shop.stopPlacing(); e.preventDefault(); return true; }
    if (e.key === "Escape") { e.preventDefault(); return true; }      // edit mode ends with X / ✓, not Esc
    return true;                                                       // no walking while decorating
  },
  // the green "you can put things here" layer, built once per held item type
  maskCanvas(small) {
    if (Shop.maskCv && Shop.maskCv.small === small) return Shop.maskCv.cv;
    const m = Shop.mask, cv = document.createElement("canvas"); cv.width = m.w; cv.height = m.h;
    const x = cv.getContext("2d"), img = x.createImageData(m.w, m.h);
    for (let k = 0; k < m.a.length; k++) if (m.a[k]) { img.data[k * 4] = 120; img.data[k * 4 + 1] = 240; img.data[k * 4 + 2] = 150; img.data[k * 4 + 3] = 255; }
    x.putImageData(img, 0, 0);
    if (small) { x.fillStyle = "rgb(140,210,255)"; for (const [a, b, c, d] of SURFACES) x.fillRect(a / CELL, b / CELL, (c - a) / CELL, (d - b) / CELL); }
    Shop.maskCv = { small, cv };
    return cv;
  },

  // ================================================================ Nona the cat
  catIcon() {
    const c = document.createElement("canvas"); c.width = 78; c.height = 60; const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
    if (Shop.img.cat) x.drawImage(Shop.img.cat, 0, 180, 78, 60, 0, 0, 78, 60);
    return c.toDataURL();
  },
  newCat() {
    const p = nearestFree(COUCH.x - 60, COUCH.y + 40);
    return { x: p.x, y: p.y, dir: 0, state: "sit", until: G.time + 3, path: [], dist: 0, hearts: 0 };
  },
  catTarget() {
    const trees = G.save.decor.filter((o) => o.id === "cattree"), rugs = G.save.decor.filter((o) => o.id === "rug");
    const r = Math.random();
    if (trees.length && r < 0.25) { const t = pick(trees); return { ...nearestFree(t.x, t.y + 6), rest: "sit" }; }
    if (rugs.length && r < 0.45) { const t = pick(rugs); return { ...nearestFree(t.x, t.y - 18), rest: "sleep" }; }
    if (r < 0.55) return { ...nearestFree(COUCH.x, COUCH.y), rest: "sleep" };
    for (let k = 0; k < 30; k++) {
      const x = rand(200, 2600), y = rand(330, 1490);
      if (feetFree(x, y) && inWC(x, y) < 0 && !(x > 1648 && x < 1856 && y > 1400)) return { x, y, rest: Math.random() < 0.6 ? "sit" : "sleep" };
    }
    return { x: G.cat.x, y: G.cat.y, rest: "sit" };
  },
  updateCat(dt) {
    const c = G.cat; if (!c) return;
    if (c.hearts > 0) c.hearts -= dt;
    if (G.treats > 0 && (c.state !== "walk" || !c.path.length) && Math.hypot(c.x - G.player.x, c.y - G.player.y) > 70) {
      c.path = findPath(c, nearestFree(G.player.x - 40, G.player.y + 10)); c.state = "walk"; c.rest = "sit";
    }
    if (c.state === "walk") {
      if (c.path.length) {
        const t = c.path[0], dx = t.x - c.x, dy = t.y - c.y, d = Math.hypot(dx, dy), sp = (G.treats > 0 ? 190 : 105) * dt;
        if (d <= sp) { c.x = t.x; c.y = t.y; c.path.shift(); } else { c.x += dx / d * sp; c.y += dy / d * sp; c.dist += sp; c.dir = faceDir(c.dir, dx, dy); }
      } else { c.state = c.rest || "sit"; c.until = G.time + (c.state === "sleep" ? rand(14, 26) : rand(5, 11)); }
    } else if (G.time >= c.until && G.treats <= 0) {
      const tgt = Shop.catTarget(); c.rest = tgt.rest; c.path = findPath(c, tgt); c.state = "walk";
    }
  },

  // ================================================================ drawing (called from main's render)
  drawDecor(o) {
    const { s, ox, oy } = view, d = Shop.decorDef(o.id);
    ctx.drawImage(Shop.img[o.id], ox + (o.x - d.w / 2) * s, oy + (o.y - d.h) * s, d.w * s, d.h * s);
  },
  drawFlat() {                         // rugs, under everybody
    for (const o of G.save.decor) if (Shop.decorDef(o.id).flat) Shop.drawDecor(o);
  },
  addDraw(list, t) {
    const { s, ox, oy } = view;
    for (const o of G.save.decor) if (!Shop.decorDef(o.id).flat) list.push({ y: o.y, draw: () => Shop.drawDecor(o) });
    const T = G.world.table, l = G.today.lunch;
    const plates = [];                                   // food in front of everyone eating
    if (l && l.ready) {
      for (const n of Object.values(G.npc)) if (n.stool != null && n.state === "idle" && n.eatUntil && G.time < n.eatUntil) plates.push(n.stool);
      if (G.eating) plates.push(G.eating.stool);
    }
    if ((l && l.ready && !l.eaten) || plates.length || G.save.kitchenSnacks > 0) list.push({ y: T.y + 12, draw: () => {
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const ic = l ? Shop.lunchFood().icon : "";
      if (l && l.ready && !l.eaten && !G.eating) { ctx.font = `${46 * s}px sans-serif`; ctx.fillText(ic, ox + TABLE_MID.x * s, oy + 470 * s); ctx.font = `${32 * s}px sans-serif`; ctx.fillText("🥤", ox + (TABLE_MID.x + 50) * s, oy + 466 * s); }
      ctx.font = `${32 * s}px sans-serif`;
      for (const i of plates) { const st = STOOLS[i]; if (st.top) ctx.fillText(ic, ox + st.x * s, oy + 458 * s); else { ctx.font = `${26 * s}px sans-serif`; ctx.fillText(ic, ox + (st.x + 46) * s, oy + 430 * s); ctx.font = `${32 * s}px sans-serif`; } }
      if (G.save.kitchenSnacks > 0) { ctx.font = `${34 * s}px sans-serif`; ctx.fillText("🍎", ox + 2110 * s, oy + 470 * s); }
    }, over: () => { if (l && l.ready && !l.eaten && !G.eating && G.state === "play") marker(TABLE_MID.x, 400, "eat", t); } });
    const c = G.courier;
    if (c && c.state !== "coming") list.push({ y: c.y, draw: () => {
      drawShadow(c.x, c.y);
      drawSprite(Shop.img.courier, c.moving ? [1, 0, 2, 0][Math.floor(c.dist / 28) % 4] : 0, c.dir, c.x, c.y);
    }, over: () => {
      if (c.state === "waiting") { marker(c.x, c.y - 61 * S - 6, "food", t); nameTag(c.x, c.y + 24, "Delivery 🛵", "blue"); }
    } });
    const cat = G.cat;
    if (cat) list.push({ y: cat.y, draw: () => {
      const im = Shop.img.cat, cw = Shop.data.cat.cw, ch = Shop.data.cat.ch;
      let col = 0, row = 3, flip = false;
      if (cat.state === "walk" && cat.path.length) { col = Math.floor(cat.dist / 22) % 2; row = cat.dir === 0 ? 1 : cat.dir === 3 ? 2 : 0; flip = cat.dir === 1; }
      else col = cat.state === "sleep" ? 1 : 0;
      ctx.save(); ctx.fillStyle = "rgba(40,30,50,.25)"; ctx.beginPath(); ctx.ellipse(ox + cat.x * s, oy + cat.y * s, 26 * s, 7 * s, 0, 0, 7); ctx.fill();
      const X = ox + (cat.x - cw / 2) * s, Y = oy + (cat.y - ch + 4) * s;
      if (flip) { ctx.translate(X + cw * s, Y); ctx.scale(-1, 1); ctx.drawImage(im, col * cw, row * ch, cw, ch, 0, 0, cw * s, ch * s); }
      else ctx.drawImage(im, col * cw, row * ch, cw, ch, X, Y, cw * s, ch * s);
      ctx.restore();
    }, over: () => {
      if (cat.state === "sleep") { ctx.font = `600 ${18 * s}px 'Pixelify Sans'`; ctx.fillStyle = "#6a6a8a"; ctx.textAlign = "center"; ctx.fillText("z z", ox + (cat.x + 22) * s, oy + (cat.y - 46 + Math.sin(t * 2) * 3) * s); }
      if (cat.hearts > 0) { ctx.font = `${26 * s}px sans-serif`; ctx.textAlign = "center"; ctx.globalAlpha = Math.min(1, cat.hearts); ctx.fillText("💜", ox + cat.x * s, oy + (cat.y - 70 - (2 - cat.hearts) * 30) * s); ctx.globalAlpha = 1; }
    } });
  },
  drawOverlay(t) {                     // edit mode: dim the office, show where things can go, decor on top
    const p = G.placing; if (!p) return;
    const { s, ox, oy } = view;
    ctx.save();
    ctx.fillStyle = "rgba(24,18,34,.42)"; ctx.fillRect(0, 0, cv.width, cv.height);
    if (Shop.mask) {
      ctx.imageSmoothingEnabled = false; ctx.globalAlpha = p.id ? 0.2 + 0.04 * Math.sin(t * 3) : 0.1;
      ctx.drawImage(Shop.maskCanvas(!!(p.id && SMALL_DECOR.includes(p.id))), ox, oy, MAP_W * s, MAP_H * s);
      ctx.globalAlpha = 1;
    }
    for (const o of G.save.decor) if (Shop.decorDef(o.id).flat) Shop.drawDecor(o);
    for (const o of [...G.save.decor].sort((a, b) => a.y - b.y)) if (!Shop.decorDef(o.id).flat) Shop.drawDecor(o);
    if (!p.id) {                       // move mode: outline every item, highlight the one under the cursor
      for (const o of G.save.decor) {
        const d = Shop.decorDef(o.id), m = p.mouse, hov = m && m.x > o.x - d.w / 2 && m.x < o.x + d.w / 2 && m.y > o.y - d.h && m.y < o.y;
        ctx.strokeStyle = hov ? "#ffcf4a" : "rgba(255,255,255,.7)"; ctx.lineWidth = (hov ? 5 : 2) * s; ctx.setLineDash(hov ? [] : [8 * s, 6 * s]);
        ctx.strokeRect(ox + (o.x - d.w / 2) * s, oy + (o.y - d.h) * s, d.w * s, d.h * s); ctx.setLineDash([]);
      }
    } else if (p.mouse) {
      const d = Shop.decorDef(p.id), ok = Shop.canPlace(p.id, p.mouse.x, p.mouse.y), [x0, y0, x1, y1] = Shop.base(p.id, p.mouse.x, p.mouse.y);
      ctx.globalAlpha = 0.85;
      ctx.drawImage(Shop.img[p.id], ox + (p.mouse.x - d.w / 2) * s, oy + (p.mouse.y - d.h) * s, d.w * s, d.h * s);
      ctx.globalAlpha = 1; ctx.fillStyle = ok ? "rgba(90,210,120,.4)" : "rgba(230,70,70,.45)"; ctx.strokeStyle = ok ? "#3fbf6a" : "#e04848"; ctx.lineWidth = 3 * s;
      ctx.fillRect(ox + x0 * s, oy + y0 * s, (x1 - x0) * s, (y1 - y0) * s); ctx.strokeRect(ox + x0 * s, oy + y0 * s, (x1 - x0) * s, (y1 - y0) * s);
    }
    ctx.restore();
  },

  // ================================================================ shop onboarding (after the first client of a new game)
  async tour() {
    if (G.save.shopTour) return;
    G.save.shopTour = true; writeSave(); Shop.renderDock();
    const isDeni = G.save.char === "Deni";
    const steps = [
      { el: null, text: "First client done! 🎉<br>Let me show you where that money goes." },
      { el: "#btn-shop", text: "This is <b>Zeko's Place</b> — snacks, drinks, decor, outfits… even a cat." },
      { el: ".energy.hunger", text: "You'll get <b>hungry</b> 🍔. Snacks from Zeko's help a bit." },
      { el: "#btn-food", text: isDeni ? "When everyone's half hungry, you're our food guy — <b>order lunch</b> here." : "When you're half hungry, <b>Deni</b> orders lunch for everyone. Better food, better day." },
      { el: null, text: "New stuff unlocks every day. Spend wisely! 💸" },
    ];
    const modal = $("#modal");
    modal.classList.add("tour"); G.tourMarks = [];
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      document.querySelectorAll(".tour-target").forEach((e) => e.classList.remove("tour-target"));
      const target = st.el && document.querySelector(st.el);
      if (target) target.classList.add("tour-target");
      const card = showModal(`<div class="tour-card"><div class="pic"></div><div class="tour-txt"><b class="who">${G.save.char === "Lav" ? "Gimi" : "Lav"}</b><p>${st.text}</p></div>
        <div class="tour-nav"><button class="btn secondary" data-v="skip" ${i === steps.length - 1 ? 'style="visibility:hidden"' : ""}>Skip</button>
        <button class="btn green" data-v="next">${i === steps.length - 1 ? "Let's shop!" : "Next ▶"}</button></div></div>`);
      card.querySelector(".pic").appendChild(portraitCanvas(G.img[G.save.char === "Lav" ? "Gimi" : "Lav"], 72));
      if (target) {
        const r = target.getBoundingClientRect(), cw = card.offsetWidth, ch = card.offsetHeight;
        card.style.left = Math.min(innerWidth - cw - 12, r.right + 22) + "px";
        card.style.top = clamp(r.top + r.height / 2 - ch / 2, 12, innerHeight - ch - 12) + "px";
      } else { card.style.left = (innerWidth - card.offsetWidth) / 2 + "px"; card.style.top = (innerHeight - card.offsetHeight) / 2 + "px"; }
      const v = await new Promise((resolve) => {
        let active = true;
        const go = (val) => { if (!active) return; active = false; removeEventListener("keydown", onKey); sfx("pop"); resolve(val); };
        const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); go("next"); } };
        card.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => go(b.dataset.v));
        setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 200);
      });
      if (v === "skip") break;
    }
    document.querySelectorAll(".tour-target").forEach((e) => e.classList.remove("tour-target"));
    G.tourMarks = null; closeModal(); modal.classList.remove("tour"); card0Reset();
  },
};
