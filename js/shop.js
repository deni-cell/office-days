// Office Days — Zeko's Place (shop), hunger, lunch with the team, decor edit mode, Nona the cat, outfits, smoke breaks.
// Loaded before main.js; everything here is called from main.js at runtime, so main's globals are available.
"use strict";

// ================================================================== catalog
// cat: snack | drink | extra · stock: how many Zeko has per day · fx: what it does when you use it
// Snacks only take the edge off (they never fill you past SNACK_CAP); drinks give a boost, not hydration (water is free).
const SNACKS = [
  { id: "banana",    cat: "snack", icon: "🍌", name: "Banana",        price: 2,  day: 1, stock: 3, fx: { hunger: 6, energy: 4 } },
  { id: "cookie",    cat: "snack", icon: "🍪", name: "Cookie",        price: 3,  day: 1, stock: 3, fx: { hunger: 5, sugar: 25 } },
  { id: "chips",     cat: "snack", icon: "🍟", name: "Chips",         price: 4,  day: 1, stock: 2, fx: { hunger: 8 } },
  { id: "chocolate", cat: "snack", icon: "🍫", name: "Chocolate",     price: 5,  day: 2, stock: 2, fx: { hunger: 5, sugar: 45 } },
  { id: "pretzel",   cat: "snack", icon: "🥨", name: "Pretzel",       price: 4,  day: 2, stock: 2, fx: { hunger: 8, energy: 3 } },
  { id: "croissant", cat: "snack", icon: "🥐", name: "Croissant",     price: 6,  day: 3, stock: 2, fx: { hunger: 10, energy: 6 } },
  { id: "gummies",   cat: "snack", icon: "🍬", name: "Gummy Bears",   price: 5,  day: 4, stock: 2, fx: { hunger: 3, sugar: 70 } },
  { id: "protein",   cat: "snack", icon: "🥜", name: "Protein Bar",   price: 8,  day: 4, stock: 2, fx: { hunger: 10, energy: 12 } },
  { id: "donut",     cat: "snack", icon: "🍩", name: "Donut",         price: 7,  day: 5, stock: 2, fx: { hunger: 8, sugar: 50 } },
  { id: "jug",       cat: "drink", icon: "🫙", name: "Water Jug",     price: 0,  day: 1, stock: 99, note: "<span>Refills an empty</span><span>water machine</span>" },
  { id: "soda",      cat: "drink", icon: "🥤", name: "Soda",          price: 3,  day: 1, stock: 2, fx: { energy: 8, sugar: 20 } },
  { id: "icedtea",   cat: "drink", icon: "🍵", name: "Iced Tea",      price: 4,  day: 2, stock: 2, fx: { energy: 10 } },
  { id: "juice",     cat: "drink", icon: "🧃", name: "Juice",         price: 5,  day: 3, stock: 2, fx: { energy: 6, sugar: 30 } },
  { id: "coconut",   cat: "drink", icon: "🥥", name: "Coconut Water", price: 6,  day: 4, stock: 2, fx: { chill: 120 } },
  { id: "energy",    cat: "drink", icon: "🔋", name: "Energy Drink",  price: 8,  day: 4, stock: 1, fx: { energy: 25 } },
  { id: "bubbletea", cat: "drink", icon: "🧋", name: "Bubble Tea",    price: 8,  day: 5, stock: 2, fx: { energy: 12, sugar: 45 } },
  { id: "smoothie",  cat: "drink", icon: "🍓", name: "Smoothie",      price: 9,  day: 6, stock: 1, fx: { energy: 15, hunger: 6 } },
  { id: "cigs",      cat: "extra", icon: "🚬", name: "Cigarettes",    price: 12, day: 1, stock: 1, note: "<span>Gimi, Edin & Lav smoke</span><span>💰 their tasks pay +25%</span>" },
  { id: "groceries", cat: "extra", icon: "🛒", name: "Groceries",     price: 25, day: 2, stock: 1, note: "<span>4 free snacks</span><span>on the kitchen table</span>" },
];
const SNACK_CAP = 60, CUPS_MAX = 6;
const SMOKERS = ["Gimi", "Edin", "Lav"];                    // snacks never fill you past 60% · cups per water jug
const FOODS = [
  { id: "sandwich", tier: "Free",       icon: "🥪", name: "Sandwiches",    price: 0,   day: 1, hunger: 35, desc: "🍔 +35", short: "A small bite (+35 hunger)" },
  { id: "burgers",  tier: "Cheap",      icon: "🍔", name: "Burgers",       price: 18,  day: 1, hunger: 100, desc: "🍔 Full", short: "Fills you up" },
  { id: "pizza",    tier: "Mid",        icon: "🍕", name: "Pizza",         price: 30,  day: 2, hunger: 100, pay: 0.10, desc: "🍔 Full · 💰 +10%", short: "Fills you up · clients pay +10% today" },
  { id: "wraps",    tier: "Mid",        icon: "🌯", name: "Wraps & Fries", price: 26,  day: 3, hunger: 100, water: 40, desc: "🍔 Full · 💧 +40", short: "Fills you up · some water too" },
  { id: "sushi",    tier: "High class", icon: "🍣", name: "Sushi",         price: 60,  day: 4, hunger: 100, water: 100, pay: 0.20, desc: "🍔💧 Full · 💰 +20%", short: "Food and water full · +20% pay today" },
  { id: "steak",    tier: "High class", icon: "🥩", name: "Steak Dinner",  price: 110, day: 6, hunger: 100, water: 100, pay: 0.30, energy: 0.6, desc: "All full · 💰 +30% · ⚡ lasts longer", short: "Everything full · +30% pay · more energy" },
];
const PETS = [
  { id: "nona",   icon: "🐈", name: "Nona the Cat", price: 300, day: 3, desc: "<span>A cat that roams</span><span>around the office</span>" },
  { id: "treats", icon: "🐟", name: "Cat Treats",   price: 10,  day: 3, desc: "<span>Nona follows you</span><span>for 1 minute</span>", needs: "nona" },
];
const HUNGER_RATE = 22 / 60, DAY_HUNGER = 80;        // per game minute; you start the day a little peckish
const PICKUP = { x: 2305, y: 175 };                   // where the courier waits, just inside the entrance
const SMOKE_SPOTS = { Gimi: { x: 2525, y: 372, label: "on a smoke break 🚬", face: 2 }, Edin: { x: 2615, y: 380, label: "on a smoke break 🚬", face: 1 } };
const STOOLS = [                                      // the six kitchen stools: three behind the table, three in front
  { x: 2155, y: 372, top: true, seat: 0 }, { x: 2293, y: 372, top: true, seat: 1 }, { x: 2422, y: 372, top: true },
  { x: 2153, y: 560, top: false }, { x: 2290, y: 560, top: false }, { x: 2422, y: 560, top: false },
];
const TABLE_MID = { x: 2290, y: 470 };
const SNACK_SPOT = { x: 2092, y: 604 };               // stand here (below the 🍎 on the table) for a kitchen snack
const SURFACES = [[722, 384, 834, 572], [2070, 414, 2506, 534]];   // tables small decor can stand on (rhino table, kitchen table); every free desk top comes from the mask
const SMALL_DECOR = ["plant", "vinyl", "fishtank", "neon", "trophy", "cactus", "bonsai", "lavalamp", "globe", "plush"];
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
  data: null, img: {}, tab: "snacks", outfitWho: null, outfitSel: null, mask: null, spin: 0, cuts: {},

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
  decorDef(id) { return Shop.data.decor.find((d) => d.id === id) || Luxe.def(id) || Office.artDef(id); },
  unlocked() { return (G.save.clientsTotal || 0) >= 1 || !!G.save.shopTour; },

  // ---------------------------------------------------------------- day start / save defaults
  startDay() {
    const sv = G.save;
    sv.bag = sv.bag || {}; sv.decor = sv.decor || []; sv.decorBag = sv.decorBag || {}; sv.outfit = sv.outfit || {};
    sv.ownedOutfits = sv.ownedOutfits || {}; sv.kitchenSnacks = sv.kitchenSnacks || 0;
    G.hunger = typeof sv.hunger === "number" ? sv.hunger : DAY_HUNGER; G.hungerShown = false; G.hungerWarned = false;
    G.courier = null; G.placing = null; G.eating = null; G.sugar = 0; G.wantFood = false; G.treats = 0; G.chill = 0; G.smokeUntil = 0;
    G.today.cups = G.today.cups || [CUPS_MAX, CUPS_MAX - 1];
    G.today.happy = G.today.happy || {}; G.today.stock = G.today.stock || {};
    if (G.today.lunch && !G.today.lunch.ready) G.today.lunch = null;    // an order in flight is lost on reload
    Shop.applyOutfits();
    G.cat = sv.cat ? Shop.newCat() : null;
    if (sv.day > 1 && sv.freshDay !== sv.day) {                         // things that open up today get a "new" mark
      sv.freshDay = sv.day;
      for (const x of SNACKS) if (x.day === sv.day) Fresh.add(`shop:${x.cat === "snack" ? "snacks" : x.cat === "drink" ? "drinks" : "extras"}:${x.id}`);
      for (const x of PETS) if (x.day === sv.day) Fresh.add(`shop:extras:${x.id}`);
      for (const x of Shop.data.decor) if (x.day === sv.day) Fresh.add(`shop:decor:${x.id}`);
    }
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
  waterMult() { return G.chill > 0 ? 0.5 : 1; },

  // ---------------------------------------------------------------- update
  update(dt, running) {
    if (G.eating) Shop.updateEating(dt);
    if (!running) return;
    G.hunger = Math.max(0, G.hunger - dt * MIN_PER_SEC * HUNGER_RATE * Prog.hungerDrain());
    if (G.sugar > 0) G.sugar -= dt;
    if (G.treats > 0) G.treats -= dt;
    if (G.chill > 0) G.chill -= dt;
    const l = G.today.lunch;
    const free = !l && Shop.unlocked() && !G.modal && !G.sitting && !G.eating;
    if (G.hunger <= 50 && !G.today.lunchAsked && free) { G.today.lunchAsked = true; if (!Agency.autoLunch()) Shop.lunchCall(false); }
    else if (G.hunger <= 25 && !G.today.lunchBegged && free) { G.today.lunchBegged = true; G.today.lunchAsked = true; Shop.lunchCall(true); }
    if (G.hunger < 25 && G.hunger > 0.5 && !G.hungerWarned) { G.hungerWarned = true; say("🍔 So hungry… lunch soon?"); }
    if (G.hunger >= 30) { G.hungerWarned = false; G.hungerShown = false; }
    if (G.hunger <= 0.5 && !G.hungerShown) { G.hungerShown = true; Shop.starving(); }
    Shop.updateCourier(dt);
    Shop.updateTeam();
    Shop.updateCat(dt);
  },
  // lunch and smoke-break bookkeeping for teammates
  updateTeam() {
    for (const [n, st] of Object.entries(G.npc)) {
      if (st.state === "back" || st.state === "sit") { st.stool = null; st.eatUntil = 0; st.drank = false; continue; }
      if (st.errand === "pickup" && st.state === "idle") { Shop.pickUpFood(n); continue; }
      if (st.state === "idle" && !st.drank && st.spot && /water/.test(st.spot.label || "")) {   // teammates use the water too
        st.drank = true;
        const i = WATER.reduce((b, w, k) => Math.hypot(w.x - st.x, w.y - st.y) < Math.hypot(WATER[b].x - st.x, WATER[b].y - st.y) ? k : b, 0);
        if (G.today.cups[i] > 0 && Math.random() < 0.7) G.today.cups[i]--;
      }
      if (st.stool != null && st.state === "idle") {
        const l = G.today.lunch, open = Shop.lunchOpen();
        if (!st.eatUntil) {                                     // seated, food in front of them: wait for everyone, then for you
          if (!l || l.eaten) st.eatUntil = G.time + rand(3, 8);
          else if (G.eating) st.eatUntil = G.time + G.eating.dur + rand(2, 6);
          else if (open.ok && open.since != null && G.time - open.since > 90) st.eatUntil = G.time + rand(10, 16);   // you never came: they eat anyway
        } else if (st.errand === "lunch" && G.time >= st.eatUntil && !G.eating) { st.errand = null; st.until = G.time + rand(2, 5); }
      }
    }
  },

  // ---------------------------------------------------------------- dock buttons (bottom-left)
  renderDock() {
    const dock = $("#dock"), lock = !Shop.unlocked(), rdy = G.save && G.save.jobs ? Jobs.ready().length : 0;
    const nb = (win) => { const n = Fresh.count(win + ":"); return n ? `<i class="nbadge">${n}</i>` : ""; };          // red number: new things in there
    dock.innerHTML = `<button class="dock-btn ${lock ? "locked" : ""}" id="btn-shop" title="Zeko's Place"><span>🛒</span><small>Zeko's</small>${lock ? "<i>🔒</i>" : nb("shop")}</button>
      <button class="dock-btn ${lock ? "locked" : ""}" id="btn-food" title="Lunch"><span>🍕</span><small>Food</small>${lock ? "<i>🔒</i>" : ""}</button>
      <button class="dock-btn ${rdy ? "ready" : ""}" id="btn-jobs" title="Contracts and today's quests"><span>📋</span><small>Jobs</small>${rdy ? `<i class="qbadge all">${rdy}</i>` : ""}</button>
      <button class="dock-btn" id="btn-agency" title="Agency upgrades"><span>🏢</span><small>Agency</small>${nb("agency")}</button>
      <button class="dock-btn office" id="btn-office" title="Office: floors, walls, desks and wall art"><span>🏠</span><small>Office</small>${nb("office")}</button>
      <button class="dock-btn road" id="btn-road" title="Agency Road: your levels and rewards"><span>🗺️</span><small>Road</small></button>`;
    const free = () => G.state === "play" && !G.modal && !G.placing && !G.eating;
    const go = (fn) => () => {
      if (!free()) return;
      if (!Shop.unlocked()) { sfx("bad"); return toast("🔒 Finish your first client to unlock Zeko's and lunch."); }
      sfx("pop"); fn();
    };
    $("#btn-shop").onclick = go(() => Shop.open(Fresh.tab("shop")));
    $("#btn-food").onclick = go(() => Shop.foodButton());
    $("#btn-jobs").onclick = () => { if (!free()) return; sfx("pop"); Jobs.open(); };
    $("#btn-agency").onclick = () => { if (!free()) return; sfx("pop"); Agency.open(Fresh.tab("agency")); };
    $("#btn-office").onclick = () => { if (!free()) return; sfx("pop"); Office.open(Fresh.tab("office")); };
    $("#btn-road").onclick = () => { if (!free()) return; sfx("pop"); Prog.openRoad(); };
  },
  // 🪴 every decoration you place makes the office nicer: +1% pay each, up to +20%
  vibe() { return Math.min(20, (G.save.decor || []).length) / 100; },

  // ================================================================ ZEKO'S PLACE
  open(tab) {
    if (tab) Shop.tab = tab;
    clearInterval(Shop.spin);
    const sv = G.save, bagN = Object.values(sv.bag || {}).reduce((a, b) => a + b, 0) + Object.values(sv.decorBag || {}).reduce((a, b) => a + b, 0);
    const tabs = [["snacks", "🍪", "Snacks"], ["drinks", "🥤", "Drinks"], ["extras", "🎁", "Extras"], ["decor", "🪴", "Decor"], ["luxe", "💎", "Luxe"], ["outfits", "👕", "Outfits"], ["bag", "🎒", "Your stuff", bagN || ""]];
    if (!tabs.some((x) => x[0] === Shop.tab)) Shop.tab = "snacks";
    const sub = { snacks: "A quick bite. Lunch is what really fills you up.", drinks: "A boost of energy or speed. Water is free at the machines.", extras: "Little extras for the team and the office.",
      decor: "Every item you place adds +1% pay (up to +20%).", luxe: "One of each. They pay you back while they stand in the office.", outfits: "New looks for the whole team.", bag: "Everything you own." }[Shop.tab];
    UI.win({ icon: "🛒", title: "Zeko's Place", sub, theme: "t-shop", tabs: Fresh.tabs("shop", tabs), tab: Shop.tab, onTab: (k) => Shop.open(k), onClose: () => clearInterval(Shop.spin) });
    Shop.renderTab(UI.body());
  },
  close() { clearInterval(Shop.spin); UI.close(); },
  refresh() { if (G.modal && $(".wnd.t-shop")) { const sc = UI.body().scrollTop; Shop.open(); if (sc) UI.body().scrollTop = sc; } },

  // ⭐ deal of the day: one unlocked item at −30% (the same one all day)
  deal() {
    const sv = G.save, list = [
      ...SNACKS.filter((x) => x.price > 0 && x.cat !== "extra" && sv.day >= x.day).map((x) => ({ key: x.id })),
      ...Shop.data.decor.filter((d) => sv.day >= d.day).map((d) => ({ key: "decor:" + d.id })),
    ];
    return list.length ? list[(sv.day * 7 + 3) % list.length] : null;
  },
  cost(key, price) { const d = Shop.deal(); return Math.round(Prog.cost(price) * (d && d.key === key ? 0.7 : 1)); },
  ribbonFor(key, day) { const d = Shop.deal(); return d && d.key === key ? ["−30% today", "deal"] : G.save.day > 1 && day === G.save.day ? ["NEW", "new"] : ""; },

  // one simple card for everything: picture, name, one line, one button
  card({ pic, img, name, line = "", act = "", locked = false, lockText = "", cls = "", count = 0, ribbon = "", fresh = false }) {
    if (fresh) ribbon = ["NEW", "fresh"];
    return `<div class="c2 ${locked ? "locked" : ""} ${fresh ? "fresh" : ""} ${cls}">${ribbon && !locked ? `<span class="ribbon ${ribbon[1] || ""}">${ribbon[0]}</span>` : ""}
      <div class="c2-pic">${img ? `<img src="${img}">` : pic}${count ? `<b class="cnt">${count}</b>` : ""}</div>
      <div class="c2-name">${name}</div><div class="c2-line">${locked ? lockText : line}</div>
      ${locked ? "" : `<div class="c2-act">${act}</div>`}</div>`;
  },
  pill(t, k = "") { return `<i class="pill ${k}">${t}</i>`; },
  fxText(fx) {                       // plain words, one effect per line
    const p = [];
    if (fx.hunger) p.push(`🍔 +${fx.hunger} hunger`);
    if (fx.energy) p.push(`⚡ +${fx.energy} energy`);
    if (fx.sugar) p.push(`👟 25% faster for ${fx.sugar}s`);
    if (fx.chill) p.push(`💧 Half thirst for ${Math.round(fx.chill / 60)} min`);
    return p.map((x) => `<span>${x}</span>`).join("");
  },
  priceBtn(id, price, day, disabled) {
    if (G.save.day < day) return `<span class="need">🔒 Day ${day}</span>`;
    const c = Shop.cost(id, price), was = Prog.cost(price);
    return `<button class="sbuy" data-buy="${id}" ${G.save.money < c || disabled ? "disabled" : ""}>${c < was ? `<s>${money(was)}</s> ` : ""}${c ? money(c) : "Free"}</button>`;
  },

  renderTab(body) {
    const sv = G.save, t = Shop.tab;
    clearInterval(Shop.spin);
    const grid = (cards) => `<div class="c2-grid">${cards.join("")}</div>`;
    const isNew = (id) => Fresh.has(`shop:${t}:${id}`);
    const open1st = (a, b) => (isNew(b.id) - isNew(a.id)) || ((sv.day < a.day) - (sv.day < b.day));   // new things first, then what you can buy, locked ones last
    const stockCard = (sx) => {
      const left = sx.stock - (G.today.stock[sx.id] || 0), have = sv.bag[sx.id] || 0;
      const act = (left <= 0 ? `<button class="sbuy" disabled>Sold out</button>` : Shop.priceBtn(sx.id, sx.price, sx.day)) +
        (have && sx.fx ? `<button class="suse" data-use="${sx.id}">${sx.cat === "drink" ? "Drink" : "Eat"}</button>` : "");
      return Shop.card({ pic: sx.icon, name: sx.name, line: sx.fx ? Shop.fxText(sx.fx) : sx.note, act, locked: sv.day < sx.day, lockText: `🔒 Day ${sx.day}`, count: have, ribbon: Shop.ribbonFor(sx.id, sx.day), fresh: isNew(sx.id) });
    };
    if (t === "snacks" || t === "drinks") body.innerHTML = grid(SNACKS.filter((x) => x.cat === (t === "snacks" ? "snack" : "drink")).sort(open1st).map(stockCard));
    else if (t === "extras") {
      const pets = PETS.map((pt) => {
        const ownedCat = pt.id === "nona" && sv.cat, have = pt.id === "treats" ? sv.bag.treats || 0 : 0;
        let act = ownedCat ? `<span class="done-tag">✓ She's here</span>` : pt.needs && !sv.cat ? `<span class="need">Needs Nona</span>` : Shop.priceBtn("pet:" + pt.id, pt.price, pt.day);
        if (have) act += `<button class="suse" data-use="treats">Give</button>`;
        return Shop.card({ img: pt.id === "nona" ? Shop.catIcon() : null, pic: pt.icon, name: pt.name, line: pt.desc, act, locked: sv.day < pt.day, lockText: `🔒 Day ${pt.day}`, count: have, cls: ownedCat ? "owned" : "", fresh: isNew(pt.id) });
      });
      body.innerHTML = grid([...SNACKS.filter((x) => x.cat === "extra").map(stockCard), ...pets]);
    } else if (t === "decor") {
      body.innerHTML = (sv.decor.length ? `<div class="hintline"><span>Already placed something?</span><button class="suse" data-edit="1">✋ Move decor</button></div>` : "") +
        grid([...Shop.data.decor].sort(open1st).map((dc) => Shop.card({ img: Shop.img[dc.id].src, name: dc.name, line: `<span>🪴 +1% pay</span><span>${SMALL_DECOR.includes(dc.id) ? "floor, table or desk" : dc.flat ? "a rug" : "on the floor"}</span>`,
          act: (sv.day < dc.day ? "" : Shop.priceBtn("decor:" + dc.id, dc.price, dc.day)) + ((sv.decorBag[dc.id] || 0) ? `<button class="suse" data-place="${dc.id}">Place</button>` : ""),
          locked: sv.day < dc.day && !sv.decorBag[dc.id], lockText: `🔒 Day ${dc.day}`, count: sv.decorBag[dc.id] || 0, ribbon: Shop.ribbonFor("decor:" + dc.id, dc.day), fresh: isNew(dc.id) })));
    } else if (t === "luxe") {
      Luxe.renderTab(body);
    } else if (t === "outfits") {
      Shop.renderOutfits(body);
    } else if (t === "bag") {
      Shop.renderBag(body);
    }
    Fresh.show(body); Fresh.seen(`shop:${t}:`);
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
  // a dressing room: the model on the left, "who" and "which look" on the right
  renderOutfits(body) {
    const sv = G.save, who = Shop.outfitWho || sv.char, list = Shop.data.outfits[who] || [];
    const sel = list.find((o) => o.id === Shop.outfitSel) || list.find((o) => o.id === (sv.outfit[who] || "default")) || list[0];
    Shop.outfitSel = sel.id;
    const st = Shop.outfitState(who, sel), locked = st.k === "day" || st.k === "needall";
    const strip = (o) => {
      const s2 = Shop.outfitState(who, o);
      return s2.k === "wearing" ? `<i class="o3-st on">✓ Wearing</i>` : s2.owned ? `<i class="o3-st own">Owned</i>` : s2.k === "day" ? `<i class="o3-st lock">🔒 Day ${o.day}</i>`
        : s2.k === "needall" ? `<i class="o3-st lock">🔒 Own the rest</i>` : `<i class="o3-st price">${money(Prog.cost(o.price))}</i>`;
    };
    const action = st.k === "wearing" ? `<div class="o3-now">✓ ${who} is wearing this</div>`
      : st.k === "owned" ? `<button class="sbuy big" data-wear="${sel.id}">Wear it</button>`
      : st.k === "day" ? `<div class="o3-why">🔒 Unlocks on day ${sel.day}</div>`
      : st.k === "needall" ? `<div class="o3-why">🔒 Buy ${who}'s other outfits first</div>`
      : `<button class="sbuy big" data-buy="outfit:${who}:${sel.id}" ${sv.money < Prog.cost(sel.price) ? "disabled" : ""}>Buy · ${money(Prog.cost(sel.price))}</button>`;
    body.innerHTML = `<div class="o3">
      <div class="o3-stage ${sel.final ? "final" : ""}"><b class="o3-who">${who}</b>
        <div class="o3-spot"><canvas width="48" height="64" class="o3-model ${locked ? "dim" : ""}"></canvas></div>
        <div class="o3-name">${sel.name}${sel.final ? " 🎩" : ""}</div>
        <div class="o3-act">${action}</div></div>
      <div class="o3-pick">
        <div class="o3-h"><i>1</i>Who are you dressing?</div>
        <div class="o3-faces">${TEAM_ORDER.map((n) => `<button class="o3-face ${n === who ? "on" : ""}" data-who="${n}"><img src="${portraitURL(n)}" alt=""><span>${n}</span></button>`).join("")}</div>
        <div class="o3-h"><i>2</i>Pick a look</div>
        <div class="o3-grid">${list.map((o) => {
          const s2 = Shop.outfitState(who, o), lk = s2.k === "day" || s2.k === "needall";
          return `<button class="o3-tile ${o.id === sel.id ? "sel" : ""} ${lk ? "locked" : ""}" data-sel="${o.id}"><img src="${Shop.outfitPreview(who, o.id)}" alt=""><b>${o.name}</b>${strip(o)}</button>`;
        }).join("")}</div>
      </div></div>`;
    const cvs = body.querySelector(".o3-model"), x = cvs.getContext("2d"), rec = sel.id === "default" ? G.img[who + "@default"] : G.img[`${who}@${sel.id}`];
    let k = 0; const rows = [0, 2, 3, 1];
    const draw = () => { x.clearRect(0, 0, 48, 64); if (rec && rec.walk) x.drawImage(rec.walk, 0, rows[k % 4] * 64, 48, 64, 0, 0, 48, 64); k++; };
    draw(); Shop.spin = setInterval(draw, 900);
    body.querySelectorAll(".o3-face").forEach((b) => b.onclick = () => { sfx("pop"); Shop.outfitWho = b.dataset.who; Shop.outfitSel = null; Shop.renderTab(body); });
    body.querySelectorAll(".o3-tile").forEach((b) => b.onclick = () => { sfx("pop"); Shop.outfitSel = b.dataset.sel; Shop.renderTab(body); });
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
      sec("🍫 Snacks & drinks", snacks.map((s) => tile(s.icon, sv.bag[s.id], s.name, `<button class="suse" data-use="${s.id}">${s.cat === "drink" ? "Drink" : "Eat"}</button>`)), "Nothing in your bag") +
      sec("🎁 Other", [
        ...((sv.bag.jug || 0) ? [tile("🫙", sv.bag.jug, "For a water machine")] : []),
        ...(sv.kitchenSnacks ? [tile("🍎", sv.kitchenSnacks, "In the kitchen")] : []),
        ...((sv.bag.treats || 0) ? [tile("🐟", sv.bag.treats, "Cat treats", `<button class="suse" data-use="treats">Use</button>`)] : []),
      ], "Nothing here");
  },

  buy(key) {
    const sv = G.save;
    const pay = (price) => { price = Shop.cost(key, price); if (sv.money < price) return false; sv.money -= price; sfx("coin"); Prog.ev("buy"); return true; };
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
      else if (s.id === "cigs") Shop.lightUp();
      else {
        sv.bag[s.id] = (sv.bag[s.id] || 0) + 1;
        if (s.id === "jug") toast("🫙 Got a water jug. Swap it into an empty water machine.");
      }
    }
    saveProgress(); updateHUD(); Shop.refresh();
  },
  use(id) {
    const sv = G.save; if (!sv.bag[id]) return;
    if (id === "treats") {
      if (!G.cat) return say("🐟 No cat to give treats to!");
      sv.bag[id]--; G.treats = 60; sfx("ok"); toast("🐟 Nona wants more… she's following you!");
    } else {
      const s = SNACKS.find((x) => x.id === id), fx = s.fx; if (!fx) return;
      sv.bag[id]--; sfx("ok");
      const h0 = G.hunger, e0 = G.energy, bits = [];
      if (fx.hunger) G.hunger = Math.max(G.hunger, Math.min(SNACK_CAP, G.hunger + fx.hunger));   // a snack is not lunch
      if (fx.energy) G.energy = Math.min(100, G.energy + fx.energy);
      if (fx.sugar) G.sugar = fx.sugar;
      if (fx.chill) G.chill = fx.chill;
      if (G.hunger - h0 >= 1) bits.push(`+${Math.round(G.hunger - h0)} 🍔`); else if (fx.hunger && h0 >= SNACK_CAP) bits.push("🍔 needs real food");
      if (G.energy - e0 >= 1) bits.push(`+${Math.round(G.energy - e0)} ⚡`);
      if (fx.sugar) bits.push("👟 speed"); if (fx.chill) bits.push("💧 slower thirst");
      floatText(G.player.x, G.player.y - 210, `${s.icon} ${bits.join("  ")}`);
      if (fx.energy) checkTired();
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
    if (v) Shop.foodMenu(); else Shop.laterHint();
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
    if (l && l.eaten) return say("😋 Already had lunch today");
    if (l) return say(l.ready ? "🍔 Lunch is on the kitchen table!" : "🛵 The food's on its way…");
    if (G.hunger > 50) return say(`🍔 Not hungry yet (${Math.round(G.hunger)}%)`);
    return Shop.foodMenu();
  },
  foodMenu() {
    const sv = G.save, isDeni = sv.char === "Deni";
    const open = FOODS.filter((f) => sv.day >= f.day && sv.money >= Prog.cost(f.price)), best = open[open.length - 1];
    const body = `<div class="food-grid">${FOODS.map((f) => {
      const locked = sv.day < f.day, pick = !locked && best && best.id === f.id;
      return `<div class="fd ${locked ? "locked" : ""} ${pick ? "pick" : ""}">${pick ? `<span class="fd-pick">${isDeni ? "Best today" : "Deni's pick"}</span>` : ""}
        <div class="fd-ic">${f.icon}</div><b class="fd-name">${f.name}</b><small class="fd-line">${locked ? `🔒 Day ${f.day}` : f.short}</small>
        ${locked ? "" : `<div class="fd-act">${Shop.priceBtn("food:" + f.id, f.price, f.day)}</div>`}</div>`;
    }).join("")}</div>`;
    const card = UI.win({ pic: portraitCanvas(G.img.Deni, 64), title: "Lunch", sub: `${isDeni ? "You order" : "Deni orders"} for the whole team. You're ${Math.round(G.hunger)}% full.`, theme: "t-food", fixed: true, body });
    card.querySelectorAll("[data-buy]").forEach((b) => b.onclick = () => Shop.order(b.dataset.buy.slice(5)));
  },
  order(id) {
    const f = FOODS.find((x) => x.id === id), sv = G.save;
    const price = Prog.cost(f.price);
    if (sv.money < price) return;
    sv.money -= price; sfx(price ? "coin" : "ok"); Shop.close();
    G.wantFood = false; G.guide = null;
    G.today.lunch = { id, ready: false, eaten: false };
    G.courier = { state: "coming", wait: rand(8, 14) };
    toast(sv.char === "Deni" ? `🛵 ${f.name} ordered! It'll be here soon.` : `🛵 Deni ordered ${f.name}! It'll be here soon.`);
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
    if (c.state === "in") { c.state = "waiting"; c.dir = 0; sfx("pop"); Shop.sendPicker(); }
    if (c.state === "out") G.courier = null;
  },
  picker() { return G.save.char === "Deni" ? "Edin" : "Deni"; },
  sendPicker() {                       // Deni always grabs the food from the courier (Edin does it when you are Deni)
    const name = Shop.picker(), st = G.npc[name];
    if (!st) return Shop.pickUpFood(null);
    const talk = G.world.npcs[name].talk;
    if (st.state === "sit") { st.x = talk[0]; st.y = talk[1]; }
    if (G.waitingFor === name) G.waitingFor = null;
    const sp = nearestFree(PICKUP.x, PICKUP.y + 64);
    st.stool = null; st.eatUntil = 0; st.errand = "pickup"; st.hurry = true;
    st.spot = { x: sp.x, y: sp.y, label: "grabbing the food 🛵", face: 3 };
    st.path = findPath(st, st.spot); st.state = "walk"; st.dist = 0; st.until = Infinity;
    toast(`🛵 Food's here! ${name} is grabbing it.`);
  },
  pickUpFood(by) {
    const c = G.courier; if (!c || c.state !== "waiting") return;
    c.state = "out"; c.path = findPath(c, DOOR); sfx("ok");
    if (by && G.npc[by]) { const st = G.npc[by]; st.errand = null; st.hurry = false; st.until = G.time + 1; }
    Shop.lunchReady(by);
  },
  stoolTaken(i) {
    const st = STOOLS[i];
    if (st.seat != null && G.clients.some((c) => c.seat === st.seat && !c.leaving && (c.state === "seated" || c.state === "toSeat"))) return true;
    if (Object.values(G.npc).some((n) => n.stool === i)) return true;
    if (G.sitting && G.sitting.where === "stool" && G.sitting.stool === i) return true;
    return !!(G.eating && G.eating.stool === i);
  },
  seatBusy(seat) { const i = STOOLS.findIndex((x) => x.seat === seat); return Object.values(G.npc).some((n) => n.stool === i) || !!(G.eating && G.eating.stool === i); },
  freeStool(seat) {                      // a client wants their seat: whoever is eating there gets up
    const i = STOOLS.findIndex((s) => s.seat === seat);
    for (const [name, n] of Object.entries(G.npc)) if (n.stool === i) {
      n.stool = null; n.errand = null; n.eatUntil = 0;
      if (n.state === "walk") { n.state = "back"; const tk = G.world.npcs[name].talk; n.path = findPath(n, { x: tk[0], y: tk[1] }); }
      else n.until = G.time;
    }
  },
  standSpot(i) { const st = STOOLS[i]; return st.top ? { x: st.x, y: st.y } : (Shop._stand = Shop._stand || {})[i] || (Shop._stand[i] = nearestFree(st.x, 612)); },
  // is everyone who's joining lunch sitting down yet?
  lunchCrew() { const l = G.today.lunch; return ((l && l.crew) || []).filter((n) => G.npc[n] && G.npc[n].stool != null && G.npc[n].errand === "lunch"); },
  lunchOpen() {
    const crew = Shop.lunchCrew(), seated = crew.filter((n) => G.npc[n].state === "idle").length, l = G.today.lunch;
    const ok = seated === crew.length;
    if (l && ok && l.since == null) l.since = G.time;
    return { ok, seated, total: crew.length, since: l && l.since };
  },
  lunchReady(by) {
    const l = G.today.lunch; if (!l || l.ready) return;
    l.ready = true; sfx("done"); toast("🍔 Lunch is on the kitchen table — go grab a seat!");
    const me = G.save.char;
    const free = [3, 4, 5, 2, 0, 1].filter((i) => !Shop.stoolTaken(i));
    const want = Math.floor(rand(2, 6));                        // 2–5 teammates join, never the same lunch twice
    let pool = shuffle(TEAM_ORDER.filter((n) => n !== me && G.npc[n] && G.waitingFor !== n &&
      (G.npc[n].state === "sit" || (G.npc[n].state === "idle" && !G.npc[n].errand))));
    if (by && pool.includes(by)) pool = [by, ...pool.filter((n) => n !== by)];          // whoever carried it in sits down first
    const who = pool.slice(0, Math.max(0, Math.min(want, free.length - 1)));
    const seats = shuffle(free.slice(0, who.length + 1)).slice(0, who.length);
    l.crew = who; l.since = null;
    for (const c of G.clients) if ((c.state === "seated" || c.state === "toSeat") && c.proj.stage >= 0 && !c.leaving) {   // clients at the table get a bite too
      c.coffee = 100; c.fed = true;
      setTimeout(() => toast(`🍕 ${c.name} got a slice too. Their patience is full again!`), 1200);
    }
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
    let i;
    if (G.sitting && G.sitting.where === "stool") { i = G.sitting.stool; G.sitting = null; }      // already at the table
    else {
      const free = STOOLS.map((s, k) => k).filter((k) => !Shop.stoolTaken(k));
      if (!free.length) return say("🪑 No free stool yet…");
      const pref = free.filter((k) => STOOLS[k].seat == null);
      const pool = pref.length ? pref : free;
      i = pool.sort((a, b) => Math.hypot(STOOLS[a].x - p.x, STOOLS[a].y - p.y) - Math.hypot(STOOLS[b].x - p.x, STOOLS[b].y - p.y))[0];
    }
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
    l.eaten = true; Prog.ev("lunch");
    G.hunger = Math.min(100, G.hunger + f.hunger); if (f.water) G.water = Math.min(100, G.water + f.water);
    G.hungerShown = false; G.thirstShown = false;
    sfx("done");
    say(`${f.icon} Delicious!${f.pay ? ` +${Math.round(f.pay * 100)}% pay today` : ""}${f.energy ? " · ⚡ lasts longer" : ""}`);
    saveProgress(); updateHUD();
  },

  // ================================================================ cigarettes: one pack, Gimi & Edin smoke together in the kitchen
  npcMark() { return false; },
  smoking(name) { return SMOKERS.includes(name) && G.smokeUntil > 0 && G.time < G.smokeUntil; },
  lightUp() {
    G.today.smoked = true; G.smokeUntil = G.time + 40;
    for (const n of SMOKERS) G.today.happy[n] = true;
    sfx("ok");
    toast(`🚬 Gimi, Edin & Lav light up${SMOKERS.includes(G.save.char) ? " (you too)" : ""}. Tasks with them pay +25% today.`);
    saveProgress();
  },

  // ================================================================ interactables (added to main's list)
  interactables(list) {
    const sv = G.save, l = G.today.lunch;
    if (G.eating) return;
    if (l && l.ready && !l.eaten) {
      const o = Shop.lunchOpen();
      list.push(o.ok ? { x: TABLE_MID.x, y: TABLE_MID.y, r: 230, prio: 140, kind: "shop:eat", label: `Sit & eat ${Shop.lunchFood().icon}` }
        : { x: TABLE_MID.x, y: TABLE_MID.y, r: 230, prio: 140, kind: "shop:wait", label: `Waiting for the team… ${o.seated}/${o.total} 🍽️` });
    }
    else if (sv.kitchenSnacks > 0) list.push({ x: SNACK_SPOT.x, y: SNACK_SPOT.y, r: 55, kind: "shop:snack", label: `Grab a snack 🍎 (${sv.kitchenSnacks} left)` });
    if (!(l && l.ready && !l.eaten)) STOOLS.forEach((st, i) => {        // sit at the kitchen table whenever you like
      if (st.seat != null || Shop.stoolTaken(i)) return;
      const sp = Shop.standSpot(i);
      list.push({ x: sp.x, y: sp.y, r: 50, kind: "shop:stool", i, label: "Sit at the table 🪑" });
    });
    if (G.cat) list.push({ x: G.cat.x, y: G.cat.y, r: 80, prio: 50, kind: "shop:pet", label: "Pet Nona 🐈" });
  },
  async interact(it) {
    if (it.kind === "shop:pickup") return Shop.pickUpFood();
    if (it.kind === "shop:eat") return Shop.lunchOpen().ok ? Shop.sitAndEat() : say("🍽️ Let's wait for everyone");
    if (it.kind === "shop:wait") return say("🍽️ Let's wait for everyone");
    if (it.kind === "shop:stool") { G.sitting = { where: "stool", stool: it.i }; G.keys = {}; G.guide = null; sfx("ok"); return; }
    if (it.kind === "shop:snack") {
      G.save.kitchenSnacks--; const h0 = G.hunger; G.hunger = Math.max(G.hunger, Math.min(SNACK_CAP, G.hunger + 8)); sfx("ok");
      floatText(G.player.x, G.player.y - 210, G.hunger > h0 ? `🍎 +${Math.round(G.hunger - h0)} 🍔` : "🍎 needs real food"); saveProgress(); return;
    }
    if (it.kind === "shop:pet") { G.cat.hearts = 2; G.cat.state = "sit"; G.cat.until = G.time + 4; G.cat.path = []; sfx("ok"); Prog.ev("pet"); return say(pick(["🐈 Nona purrs 💜", "🐈 Nona headbutts your hand.", "🐈 Mrrrp!", "🐈 Nona slow-blinks at you. That's love."])); }
  },
  // talking to a teammate: lunch orders with Deni, cigarettes for Gimi & Edin. Returns true if it handled the talk.
  async npcTalk(name, hasTask) {
    if (name === "Deni" && G.wantFood && !G.today.lunch) { Shop.foodMenu(); return true; }
    if (Shop.smoking(name) && !hasTask) {
      dialog({ name: name + " 🚬", tag: TEAM[name].role, img: G.img[name], text: pick(["Thanks for the pack, legend.", "Best boss ever. *puff*", "Give me two minutes. This is my thinking time.", "You didn't see anything."]) });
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
    if (Shop.smoking(name)) {
      list.push({ y: st.y, draw: () => { drawShadow(st.x, st.y); drawSprite(G.img[name], st.moving ? [1, 0, 2, 0][Math.floor(st.dist / 30) % 4] : 0, st.dir, st.x, st.y); },
        over: () => { Shop.drawCig(st.x, st.y, st.dir, t, name.length); nameTag(st.x, st.y + 24, `${name} 🚬`, false); } });
      return true;
    }
    return false;
  },
  drawCig(x, y, dir, t, seed) {                 // standing / walking: cigarette in hand + the smoke show
    const { s, ox, oy } = view, side = dir === 1 ? -1 : dir === 2 ? 1 : 0.6;
    const drag = (t * 0.32 + seed * 0.13) % 1 < 0.2;
    const hx = x + side * 30, hy = y - (drag ? 128 : 86);
    Shop.cigStick(hx, hy, side < 0 ? -1 : 1, drag);
    Shop.smokeFx(x + side * 8, y - 132, hx + (side < 0 ? -18 : 18), hy, t, seed);
  },
  drawDeskSmoke(w, t, seed) {                  // at the desk (Gimi & Edin sit with their backs to us): hand up by the head
    const hx = w.sitX + 112, hy = w.sitY + 62 + Math.sin(t * 1.3 + seed) * 6, drag = (t * 0.32 + seed * 0.13) % 1 < 0.2;
    Shop.cigStick(hx, hy - (drag ? 14 : 0), 1, drag);
    Shop.smokeFx(w.sitX + 72, w.sitY + 30, hx + 18, hy - (drag ? 14 : 0), t, seed);
  },
  cigStick(hx, hy, dirX, drag) {
    const { s, ox, oy } = view, x0 = dirX < 0 ? hx - 18 : hx;
    ctx.fillStyle = "#3a2e3f"; ctx.fillRect(ox + (x0 - 1) * s, oy + (hy - 1) * s, 20 * s, 6 * s);
    ctx.fillStyle = "#f4efe8"; ctx.fillRect(ox + x0 * s, oy + hy * s, 18 * s, 4 * s);
    ctx.fillStyle = "#d9a066"; ctx.fillRect(ox + (dirX < 0 ? x0 + 13 : x0) * s, oy + hy * s, 5 * s, 4 * s);
    const tx = dirX < 0 ? x0 - 1 : x0 + 15;
    ctx.fillStyle = drag ? "#ff8a2a" : "#c8502a"; ctx.fillRect(ox + tx * s, oy + hy * s, 4 * s, 4 * s);
    if (drag) { ctx.fillStyle = "rgba(255,140,40,.35)"; ctx.beginPath(); ctx.arc(ox + (tx + 2) * s, oy + (hy + 2) * s, 9 * s, 0, 7); ctx.fill(); }
  },
  puff(x, y, r, a) {                            // a smoke puff with a bit of volume, so it reads on the light floor
    const { s, ox, oy } = view;
    ctx.fillStyle = `rgba(140,140,160,${a * 0.55})`; ctx.beginPath(); ctx.arc(ox + x * s, oy + y * s, r * s, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(248,248,252,${a})`; ctx.beginPath(); ctx.arc(ox + (x - r * 0.18) * s, oy + (y - r * 0.2) * s, r * 0.78 * s, 0, 7); ctx.fill();
  },
  smokeFx(mx, my, tx, ty, t, seed) {           // haze, curling wisps from the tip, and a big exhale with a ring every few seconds
    const { s, ox, oy } = view;
    ctx.save();
    const HX = ox + mx * s, HY = oy + (my - 50) * s, hz = ctx.createRadialGradient(HX, HY, 0, HX, HY, 150 * s);
    hz.addColorStop(0, "rgba(150,150,170,.22)"); hz.addColorStop(1, "rgba(150,150,170,0)");
    ctx.fillStyle = hz; ctx.fillRect(HX - 150 * s, HY - 150 * s, 300 * s, 300 * s);
    for (let k = 0; k < 7; k++) {
      const ph = (t * 0.5 + k / 7 + seed * 0.07) % 1;
      const px = tx + Math.sin(ph * 6 + k) * 12 * (0.3 + ph), py = ty - 4 - ph * 120, r = 4 + ph * 15;
      Shop.puff(px, py, r, 0.75 * (1 - ph));
    }
    const cyc = (t + seed * 0.9) % 3.4;
    if (cyc < 1.8) {
      const e = cyc / 1.8;
      for (let k = 0; k < 8; k++) {
        const ang = -Math.PI / 2 + (k - 3.5) * 0.3, dist = 16 + e * 100 * (0.6 + 0.4 * ((k * 37) % 5) / 5);
        const r = 7 + e * 22;
        Shop.puff(mx + Math.cos(ang) * dist, my + Math.sin(ang) * dist, r, 0.7 * (1 - e));
      }
      const RX = ox + mx * s, RY = oy + (my - 40 - e * 130) * s;
      ctx.strokeStyle = `rgba(120,120,140,${0.55 * (1 - e)})`; ctx.lineWidth = 8 * s;
      ctx.beginPath(); ctx.ellipse(RX, RY, (10 + e * 30) * s, (6 + e * 15) * s, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - e)})`; ctx.lineWidth = 4 * s; ctx.stroke();
    }
    ctx.restore();
  },
  // the player sitting at the table while eating; returns true if it drew the player
  playerDraw(list, t) {
    const ss = G.sitting && G.sitting.where === "stool" ? G.sitting : null;
    if (ss) { Shop.drawSeated(G.save.char, ss.stool, t, 0, list); return true; }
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
      <span class="em-txt">${p.id ? `<b>${Shop.decorDef(p.id).name}</b> — click a green ${Shop.decorDef(p.id).wall ? "wall" : "spot"}` : "Click anything to move it"}</span>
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
  foot(id, x, y) {                    // on a table only the foot of a thing needs room: half its width, a thin strip
    const d = Shop.decorDef(id), fw = d.w * 0.5;
    return [x - fw / 2, y - 12, x + fw / 2, y];
  },
  onSurface(id, x, y) {              // small things stand on tables and on any free bit of a desk
    if (!SMALL_DECOR.includes(id)) return false;
    const r = Shop.foot(id, x, y);
    return SURFACES.some(([a, b, c, d]) => r[0] >= a && r[1] >= b && r[2] <= c && r[3] <= d) || Office.share(r, [3, 4]) >= 0.8;
  },
  spot(id, x, y) { return Shop.onSurface(id, x, y) ? Shop.foot(id, x, y) : Shop.base(id, x, y); },   // the room a thing takes where it stands
  canPlace(id, x, y) {
    const d = Shop.decorDef(id), top = Shop.onSurface(id, x, y), r = top ? Shop.foot(id, x, y) : Shop.base(id, x, y), [x0, y0, x1, y1] = r;
    if (x0 < 0 || y0 < 0 || x1 > MAP_W || y1 > MAP_H) return false;
    const atDoor = (pad) => G.doors.some((dr) => dr.panels.some((p) => x1 > p[0] - pad && x0 < p[2] + pad && y1 > p[1] - pad && y0 < p[3] + pad));
    if (d.wall) { if (!Office.onWall(r) || atDoor(4)) return false; }      // wall art: a painted wall or a glass one, not across a door
    else if (!top) {                                      // on the floor: real floor under (nearly) all of it
      if (Office.share(r, [1]) < (d.flat ? 0.8 : 0.9) || inWC((x0 + x1) / 2, y1) >= 0 || inWC(x0, y0) >= 0 || inWC(x1, y0) >= 0) return false;
      if (atDoor(30)) return false;
    }
    for (const o of G.save.decor) {
      const od = Shop.decorDef(o.id); if (od.flat !== d.flat || !!od.wall !== !!d.wall) continue;
      const [a0, b0, a1, b1] = Shop.spot(o.id, o.x, o.y);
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
  // the green "you can put things here" layer (blue = table and desk tops, for small things), built once per held item type
  maskCanvas(small) {
    if (Shop.maskCv && Shop.maskCv.small === small) return Shop.maskCv.cv;
    const m = Office.ensure(), Q = 4, w = Math.floor(m.W / Q), h = Math.floor(m.H / Q), cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const x = cv.getContext("2d"), img = x.createImageData(w, h), px = img.data;
    for (let gy = 0, k = 0; gy < h; gy++) for (let gx = 0; gx < w; gx++, k += 4) {
      const kd = m.kind[(gy * Q + 2) * m.W + gx * Q + 2];
      if (kd === 1) { px[k] = 120; px[k + 1] = 240; px[k + 2] = 150; px[k + 3] = 255; }
      else if (small && kd >= 3) { px[k] = 110; px[k + 1] = 200; px[k + 2] = 255; px[k + 3] = 255; }
    }
    x.putImageData(img, 0, 0);
    if (small) { x.fillStyle = "rgb(110,200,255)"; for (const [a, b, c, d] of SURFACES) x.fillRect(a / Q, b / Q, (c - a) / Q, (d - b) / Q); }
    Shop.maskCv = { small, cv };
    return cv;
  },
  // decoration logic: a thing on the floor is hidden by whatever stands in front of it (a desk, its screens, a chair, a
  // wall), a rug lies under the furniture, things on a table and wall art are never cut. One small picture per placed item
  cut(o) {
    const d = Shop.decorDef(o.id), im = Shop.img[o.id], m = Office.ensure();
    if (!m || d.wall) return im;
    const key = `${o.id}|${o.x}|${o.y}`, hit = Shop.cuts[key]; if (hit) return hit;
    const w = Math.round(d.w), h = Math.round(d.h), x0 = Math.round(o.x - d.w / 2), y0 = Math.round(o.y - d.h);
    const onTop = Shop.onSurface(o.id, o.x, o.y);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const x = cv.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, w, h);
    if (!onTop) {
      const img = x.getImageData(0, 0, w, h), px = img.data;
      for (let j = 0; j < h; j++) { const my = y0 + j; if (my < 0 || my >= m.H) continue;
        for (let i = 0; i < w; i++) { const mx = x0 + i; if (mx < 0 || mx >= m.W) continue;
          const b = m.base[my * m.W + mx];
          if (d.flat ? b > 0 : b > o.y + 4) px[(j * w + i) * 4 + 3] = 0;
        } }
      x.putImageData(img, 0, 0);
    }
    return Shop.cuts[key] = cv;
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
    ctx.drawImage(Shop.cut(o), ox + (o.x - d.w / 2) * s, oy + (o.y - d.h) * s, d.w * s, d.h * s);
    if (d.luxe) Luxe.sparkle(o, d, performance.now() / 1000);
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
      for (const n of Object.values(G.npc)) if (n.stool != null && n.state === "idle" && n.errand === "lunch" && (!n.eatUntil || G.time < n.eatUntil)) plates.push(n.stool);
      if (G.eating) plates.push(G.eating.stool);
      const crewLeft = Shop.lunchCrew().length > 0 || !l.eaten;
      for (const c of G.clients) if (c.fed && c.state === "seated" && crewLeft) { const i = STOOLS.findIndex((x) => x.seat === c.seat); if (i >= 0) plates.push(i); }
    }
    if ((l && l.ready && !l.eaten) || plates.length || G.save.kitchenSnacks > 0) list.push({ y: T.y + 12, draw: () => {
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const ic = l ? Shop.lunchFood().icon : "";
      if (l && l.ready && !l.eaten && !G.eating) { ctx.font = `${46 * s}px sans-serif`; ctx.fillText(ic, ox + TABLE_MID.x * s, oy + 470 * s); ctx.font = `${32 * s}px sans-serif`; ctx.fillText("🥤", ox + (TABLE_MID.x + 50) * s, oy + 466 * s); }
      ctx.font = `${32 * s}px sans-serif`;
      for (const i of plates) { const st = STOOLS[i]; if (st.top) ctx.fillText(ic, ox + st.x * s, oy + 458 * s); else { ctx.font = `${26 * s}px sans-serif`; ctx.fillText(ic, ox + (st.x + 46) * s, oy + 430 * s); ctx.font = `${32 * s}px sans-serif`; } }
      if (G.save.kitchenSnacks > 0) { ctx.fillStyle = "#000"; ctx.font = `${34 * s}px sans-serif`; ctx.fillText("🍎", ox + SNACK_SPOT.x * s, oy + 508 * s); }
    }, over: () => { if (l && l.ready && !l.eaten && !G.eating && G.state === "play" && Shop.lunchOpen().ok) marker(TABLE_MID.x, 400, "eat", t); } });
    const c = G.courier;
    if (c && c.state !== "coming") list.push({ y: c.y, draw: () => {
      drawShadow(c.x, c.y);
      drawSprite(Shop.img.courier, c.moving ? [1, 0, 2, 0][Math.floor(c.dist / 28) % 4] : 0, c.dir, c.x, c.y);
    }, over: () => {
      if (c.state === "waiting") nameTag(c.x, c.y + 24, "Delivery 🛵", "blue");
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
    if (p.id && Shop.decorDef(p.id).wall) {                          // holding wall art: light up the walls
      ctx.globalAlpha = 0.3 + 0.06 * Math.sin(t * 3); ctx.fillStyle = "rgb(120,240,150)";
      for (const [a, b, c, d] of Office.data.wallRects) ctx.fillRect(ox + a * s, oy + b * s, (c - a) * s, (d - b) * s);
      ctx.globalAlpha = 1;
    } else if (Office.ensure()) {
      ctx.imageSmoothingEnabled = false; ctx.globalAlpha = p.id ? 0.24 + 0.05 * Math.sin(t * 3) : 0.1;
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
      const d = Shop.decorDef(p.id), ok = Shop.canPlace(p.id, p.mouse.x, p.mouse.y), [x0, y0, x1, y1] = Shop.spot(p.id, p.mouse.x, p.mouse.y);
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
