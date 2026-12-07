// Office Days — Zeko's Shop (shop), hunger, lunch with the team, decor edit mode, Nona the cat, outfits, smoke breaks.
// Loaded before main.js; everything here is called from main.js at runtime, so main's globals are available.
"use strict";

// ================================================================== catalog
// cat: snack | drink | boost (boosts are sold in Perks → Boosts) · stock: how many per day · fx: what it does when you use it
// Snacks only take the edge off (they never fill you past SNACK_CAP); drinks are speed boosts (focus: more time in tasks).
const SNACKS = [
  // Zeko's (v234): three snacks, small → big, and three drinks, short → long. All there from day 1, no daily limit.
  { id: "banana",    cat: "snack", icon: "🍌", name: "Banana",       price: 2,  day: 1, stock: 99, fx: { hunger: 10 } },
  { id: "croissant", cat: "snack", icon: "🥐", name: "Croissant",    price: 5,  day: 1, stock: 99, fx: { hunger: 20 } },
  { id: "protein",   cat: "snack", icon: "🥜", name: "Protein Bar",  price: 9,  day: 1, stock: 99, fx: { hunger: 30 } },
  { id: "soda",      cat: "drink", icon: "🥤", name: "Soda",         price: 3,  day: 1, stock: 99, fx: { sugar: 30 } },
  { id: "juice",     cat: "drink", icon: "🧃", name: "Juice",        price: 6,  day: 1, stock: 99, fx: { sugar: 60 } },
  { id: "energy",    cat: "drink", icon: "🔋", name: "Energy Drink", price: 10, day: 1, stock: 99, fx: { sugar: 90, focus: 90 } },
  // not sold any more (old: true): only here so the ones still in a bag can be eaten
  { id: "cookie",    old: true, cat: "snack", icon: "🍪", name: "Cookie",        price: 3, day: 1, stock: 0, fx: { hunger: 5, sugar: 25 } },
  { id: "chips",     old: true, cat: "snack", icon: "🍟", name: "Chips",         price: 4, day: 1, stock: 0, fx: { hunger: 8 } },
  { id: "chocolate", old: true, cat: "snack", icon: "🍫", name: "Chocolate",     price: 5, day: 1, stock: 0, fx: { hunger: 5, sugar: 45 } },
  { id: "gummies",   old: true, cat: "snack", icon: "🍬", name: "Gummy Bears",   price: 5, day: 1, stock: 0, fx: { hunger: 3, sugar: 70 } },
  { id: "donut",     old: true, cat: "snack", icon: "🍩", name: "Donut",         price: 7, day: 1, stock: 0, fx: { hunger: 8, sugar: 50 } },
  { id: "icedtea",   old: true, cat: "drink", icon: "🍵", name: "Iced Tea",      price: 4, day: 1, stock: 0, fx: { sugar: 40 } },
  { id: "coconut",   old: true, cat: "drink", icon: "🥥", name: "Coconut Water", price: 6, day: 1, stock: 0, fx: { sugar: 60 } },
  { id: "bubbletea", old: true, cat: "drink", icon: "🧋", name: "Bubble Tea",    price: 8, day: 1, stock: 0, fx: { sugar: 75, hunger: 4 } },
  { id: "smoothie",  old: true, cat: "drink", icon: "🍓", name: "Smoothie",      price: 9, day: 1, stock: 0, fx: { sugar: 60, hunger: 8, focus: 45 } },
  { id: "cigs",      cat: "boost", icon: "🚬", name: "Cigarettes",    price: 15, pct: 0.04, day: 1, stock: 99, note: "<span>💰 +25% pay all day</span><span>Gimi, Edin & Lav</span>" },
  { id: "lucky",     cat: "boost", icon: "🍀", name: "Lucky Clover",  price: 60, pct: 0.05, day: 2, stock: 1, buff: ["vip", 1],    note: "<span>👑 2× more VIPs</span><span>rest of today</span>" },
  { id: "playlist",  cat: "boost", icon: "🎧", name: "Office Playlist", price: 50, pct: 0.03, day: 3, stock: 1, buff: ["speed", 0.25], note: "<span>⚡ Team 25% faster</span><span>rest of today</span>" },
  { id: "course",    cat: "boost", icon: "📚", name: "Online Course", price: 80, pct: 0.03, day: 4, stock: 1, buff: ["xp", 0.5],   note: "<span>⭐ +50% XP</span><span>rest of today</span>" },
  { id: "flyers",    cat: "boost", icon: "📣", name: "Flyers",        price: 70, pct: 0.03, day: 5, stock: 1, buff: ["flow", 0.25], note: "<span>👥 25% more clients</span><span>rest of today</span>" },
];
const SNACK_CAP = 60, CUPS_MAX = 6;
// 🪴 what each piece of decor does while it's in the office (counted once per kind, on top of the +1% pay each)
const DECOR_FX = {
  plant: ["walk", 0.03], cactus: ["walk", 0.02], monstera: ["walk", 0.05], bonsai: ["calm", 0.03], mossrug: ["walk", 0.03],
  lamp: ["walk", 0.02], lavalamp: ["walk", 0.03], beanbag: ["walk", 0.05], armchair: ["walk", 0.05], vinyl: ["walk", 0.04], speaker: ["walk", 0.04], hoop: ["walk", 0.05], arcade: ["walk", 0.06],
  fridge: ["hunger", 0.05], vending: ["hunger", 0.08],
  rug: ["calm", 0.02], roundrug: ["calm", 0.02], pawrug: ["calm", 0.02], plush: ["calm", 0.02], nonarug: ["calm", 0.03], cattree: ["calm", 0.04], duck: ["calm", 0.04], fishtank: ["calm", 0.05], persian: ["calm", 0.05],
  globe: ["xp", 0.03], guitar: ["xp", 0.04], rainbow: ["xp", 0.04], bookshelf: ["xp", 0.05],
  runner: ["walk", 0.02], checker: ["walk", 0.03], surfboard: ["walk", 0.03], bike: ["walk", 0.04],
  razemat: ["flow", 0.03], neon: ["flow", 0.03], nonaxraze: ["flow", 0.05], teamrug: ["flow", 0.05], trophy: ["flow", 0.05],
  // level rewards: every 10th level gives a bonus that keeps growing, level 100 the biggest one in the game
  bronzecup: ["pay", 0.03], silvercup: ["pay", 0.04], goldcup: ["pay", 0.05], crystalball: ["xp", 0.06], rocket: ["flow", 0.05],
  dragonegg: ["pay", 0.08], unicorn: ["xp", 0.10], phoenix: ["pay", 0.10], galaxy: ["xp", 0.12], legend: ["all", 0.25],
};
const SMOKERS = ["Gimi", "Edin", "Lav"];                    // snacks never fill you past 60% · cups per water jug
const FOODS = [                                        // every lunch fills you up. perk: what it adds for the rest of the day · now: what it adds right away
  { id: "burgers",  tier: "Cheap",      icon: "🍔", name: "Burgers",       price: 18,  day: 1, hunger: 100, desc: "🍔 Full", short: "Fills you up" },
  { id: "pizza",    tier: "Mid",        icon: "🍕", name: "Pizza",         price: 30,  day: 2, hunger: 100, pay: 0.10, perk: ["+10% pay"], desc: "🍔 Full · 💰 +10%", short: "Fills you up · clients pay +10% today" },
  { id: "wraps",    tier: "Mid",        icon: "🌯", name: "Wraps & Fries", price: 26,  day: 3, hunger: 100, buff: ["walk", 0.15], perk: ["Walk 15% faster"], desc: "🍔 Full · 👟 +15%", short: "Fills you up · walk faster today" },
  { id: "tacos",    tier: "Mid",        icon: "🌮", name: "Tacos",         price: 40,  day: 3, hunger: 100, buff: ["xp", 0.20], perk: ["+20% XP"], desc: "🍔 Full · ⭐ +20%", short: "Fills you up · +20% XP today" },
  { id: "ramen",    tier: "Mid",        icon: "🍜", name: "Ramen",         price: 48,  day: 4, hunger: 100, pay: 0.15, perk: ["+15% pay"], desc: "🍔 Full · 💰 +15%", short: "Fills you up · clients pay +15% today" },
  { id: "sushi",    tier: "High class", icon: "🍣", name: "Sushi",         price: 60,  day: 4, hunger: 100, pay: 0.20, perk: ["+20% pay"], desc: "🍔 Full · 💰 +20%", short: "Fills you up · +20% pay today" },
  { id: "pasta",    tier: "High class", icon: "🍝", name: "Pasta",         price: 75,  day: 5, hunger: 100, buff: ["calm", 0.25], perk: ["Clients wait longer"], desc: "🍔 Full · ☕ clients wait longer", short: "Fills you up · clients wait longer today" },
  { id: "steak",    tier: "High class", icon: "🥩", name: "Steak Dinner",  price: 110, day: 6, hunger: 100, pay: 0.30, buff: ["walk", 0.25], perk: ["+30% pay", "Walk 25% faster"], desc: "🍔 Full · 💰 +30% · 👟 +25%", short: "Fills you up · +30% pay · walk faster" },
];
const PETS = [
  { id: "nona",   icon: "🐈", name: "Nona the Cat", price: 300, day: 3, desc: "<span>A cat that roams</span><span>around the office</span>" },
  { id: "treats", icon: "🐟", name: "Cat Treats",   price: 10,  day: 3, desc: "<span>Nona follows you</span><span>for 1 minute</span>", needs: "nona" },
];
const HUNGER_RATE = 18 / 60, DAY_HUNGER = 80;        // per game minute; you start the day a little peckish
const PICKUP = { x: 2305, y: 175 };                   // where the courier waits, just inside the entrance
const SMOKE_SPOTS = { Gimi: { x: 2525, y: 372, label: "on a smoke break 🚬", face: 2 }, Edin: { x: 2615, y: 380, label: "on a smoke break 🚬", face: 1 } };
const STOOLS = [                                      // the six kitchen stools: three behind the table, three in front
  { x: 2155, y: 372, top: true }, { x: 2293, y: 372, top: true }, { x: 2422, y: 372, top: true },
  { x: 2153, y: 560, top: false }, { x: 2290, y: 560, top: false }, { x: 2422, y: 560, top: false },
];
const TABLE_MID = { x: 2290, y: 470 };
const SNACK_SPOT = { x: 2092, y: 604 };               // stand here (below the 🍎 on the table) for a kitchen snack
const SURFACES = [[722, 384, 834, 572]];        // tables small decor can stand on (the rhino table); every free desk top comes from the mask
const KITCHEN_TABLE = [2070, 414, 2506, 534];     // lunch goes here: no decor on it
const SMALL_DECOR = ["plant", "vinyl", "fishtank", "neon", "trophy", "cactus", "bonsai", "lavalamp", "globe", "plush",
  "mugs", "succulents", "deskfan", "bookstack", "radio", "typewriter", "penguin"];        // these fit on a desk or table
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
    Shop.data = await (await fetch("assets/shop/shop.json?v=2")).json();
    for (const d of Shop.data.decor) jobs.push(loadImg(`assets/shop/decor/${d.id}.png`).then((i) => Shop.img[d.id] = i));
    jobs.push(loadImg("assets/shop/nona.png?v=3").then((i) => Shop.img.cat = i));
    jobs.push(loadImg("assets/shop/courier.png").then((i) => Shop.img.courier = i));
    jobs.push(loadImg("assets/decor.png?m=2").then((i) => {
      const c = document.createElement("canvas"); c.width = i.width; c.height = i.height;
      const x = c.getContext("2d"); x.drawImage(i, 0, 0);
      const d = x.getImageData(0, 0, i.width, i.height).data;
      Shop.mask = { w: i.width, h: i.height, a: new Uint8Array(i.width * i.height) };
      for (let k = 0; k < Shop.mask.a.length; k++) Shop.mask.a[k] = d[k * 4] > 127 ? 1 : 0;
    }));
    jobs.push(Wardrobe.load());
    for (const n of Object.keys(Shop.data.outfits)) jobs.push(loadImg(`assets/shop/table/${n.toLowerCase()}.png`).then((i) => G.img[n + "_table"] = i));
  },
  decorDef(id) { return Shop.data.decor.find((d) => d.id === id) || Luxe.def(id) || Prog.lvDef(id) || Office.artDef(id); },
  unlocked() { return ((G.save.clientsTotal || 0) >= 1 && !G.tourAt) || !!G.save.shopTour; },      // tourAt: Lav is about to show the buttons, hands off until then

  // ---------------------------------------------------------------- day start / save defaults
  startDay() {
    const sv = G.save;
    sv.bag = sv.bag || {}; sv.decor = sv.decor || []; sv.decorBag = sv.decorBag || {}; sv.outfit = sv.outfit || {};
    sv.ownedOutfits = sv.ownedOutfits || {}; sv.kitchenSnacks = sv.kitchenSnacks || 0;
    sv.decor = sv.decor.filter((o) => {
      const d = Shop.decorDef(o.id); if (!d || d.wall) return true;
      const [x0, y0, x1, y1] = Shop.spot(o.id, o.x, o.y), K = KITCHEN_TABLE;
      if (!(x1 > K[0] && x0 < K[2] && y1 > K[1] && y0 < K[3])) return true;
      sv.decorBag[o.id] = (sv.decorBag[o.id] || 0) + 1; return false;
    });
    G.hunger = typeof sv.hunger === "number" ? sv.hunger : DAY_HUNGER; G.hungerShown = false; G.hungerWarned = false;
    G.courier = null; G.placing = null; G.eating = null; G.sugar = 0; G.wantFood = false; G.treats = 0; G.chill = 0; G.smokeUntil = 0;
    G.today.cups = G.today.cups || [CUPS_MAX, CUPS_MAX - 1];
    G.today.happy = G.today.happy || {}; G.today.stock = G.today.stock || {};
    if (G.today.lunch && !G.today.lunch.ready) G.today.lunch = null;
    if (G.today.lunch && !FOODS.some((f) => f.id === G.today.lunch.id)) G.today.lunch = null;   // the free sandwiches are gone    // an order in flight is lost on reload
    Wardrobe.init(); Shop.applyOutfits();
    G.cat = sv.cat ? Shop.newCat() : null;
    if (!sv.rugs1) {                                                    // the new rugs (v80): marked new once, for saves that already had a day
      sv.rugs1 = true;
      if (sv.day > 1) for (const d of Shop.data.decor) if (/rug|runner|razemat|checker|rainbow|persian|nonaxraze/.test(d.id) && d.id !== "rug" && sv.day >= d.day) Fresh.add("office:decor:" + d.id);
    }
    if (sv.day > 1 && sv.freshDay !== sv.day) {                         // things that open up today get a "new" mark
      sv.freshDay = sv.day;
      for (const x of SNACKS) if (!x.old && x.day === sv.day && !(x.buff && Boost.useless(x.buff[0]))) if (!(onPhone() && x.cat === "grocery")) Fresh.add(x.cat === "boost" ? `agency:boosts:${x.id}` : `shop:${x.cat === "grocery" ? "groceries" : "snacks"}:${x.id}`);
      for (const x of Shop.data.decor) if (x.day === sv.day) Fresh.add(`office:decor:${x.id}`);
    }
    Shop.renderDock();
  },
  save() { G.save.hunger = Math.round(G.hunger); },

  // ---------------------------------------------------------------- multipliers used by main.js
  lunchFood() { const l = G.today.lunch; return l && FOODS.find((f) => f.id === l.id); },
  payMult(p) {
    const l = G.today.lunch;
    let m = 1 + (G.today.lunchPay || ((l && l.eaten && Shop.lunchFood().pay) || 0));
    if (p.stages.flat().some((t) => G.today.happy[t.who])) m += 0.25;
    return m;
  },
  energyMult() {
    let m = G.hunger <= 0.5 ? 1.5 : 1;
    const l = G.today.lunch, le = G.today.lunchEnergy || (l && l.eaten && Shop.lunchFood().energy);
    if (le) m *= le;
    return m;
  },
  speedMult() { return G.sugar > 0 ? 1.25 : 1; },
  waterMult() { return G.chill > 0 ? 0.5 : 1; },

  // ---------------------------------------------------------------- update
  update(dt, running) {
    if (G.eating) Shop.updateEating(dt);
    if (!running) return;
    if (!curseOn("tireless")) G.hunger = Math.max(0, G.hunger - dt * MIN_PER_SEC * HUNGER_RATE * (curseOn("swift") ? 1.6 : 1) * Prog.hungerDrain() * Agency.slow("food") * needPace());
    if (Agency.auto("food") && G.hunger < 30 && !G.eating) { G.hunger = 100; floatText(G.player.x, G.player.y - 200, "Auto-eat"); }      // the last Food upgrade
    if (G.sugar > 0) G.sugar -= dt;
    if (G.focus > 0) G.focus -= dt;
    if (G.treats > 0) G.treats -= dt;
    if (G.chill > 0) G.chill -= dt;
    const l = G.today.lunch;
    if (!l && G.hunger <= 50 && Agency.has("lunch") && !G.save.woltOff && Shop.unlocked() && !G.eating && G.time >= (G.today.woltTry || 0)) {
      G.today.woltTry = G.time + 15;                     // can't afford it yet? try again in a bit
      if (Agency.autoLunch()) G.today.lunchAsked = true;
    }
    const free = !l && Shop.unlocked() && !G.modal && !G.placing && !G.sitting && !G.eating;
    if (G.hunger <= 50 && !G.today.lunchAsked && free) { G.today.lunchAsked = true; if (!Agency.autoLunch()) Shop.lunchCall(false); }
    else if (G.hunger <= 25 && !G.today.lunchBegged && free) { G.today.lunchBegged = true; G.today.lunchAsked = true; Shop.lunchCall(true); }
    if (G.hunger < 25 && G.hunger > 0.5 && !G.hungerWarned) { G.hungerWarned = true; say("🍔 So hungry… lunch soon?"); }
    if (G.hunger >= 30) { G.hungerWarned = false; G.hungerShown = false; }
    if (G.hunger <= 0.5 && !G.hungerShown && !G.modal && !G.placing) { G.hungerShown = true; Shop.starving(); }
    if (G.sitting && G.sitting.where === "stool" && l && l.ready && !l.eaten) Shop.sitAndEat();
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
          else if (open.ok && open.since != null && G.time - open.since > 3) st.eatUntil = G.time + rand(10, 16);   // everyone is here: they dig in (you can still eat yours later)
        } else if (st.errand === "lunch" && G.time >= st.eatUntil && !G.eating) { st.errand = null; st.until = G.time + rand(2, 5); }
      }
    }
  },

  // ---------------------------------------------------------------- dock buttons (stacked on the left): coloured squares with a white
  // pixel icon, no words. The names are in the tooltips.
  ICONS: {
    shop:   ["W...........", "WW..........", ".WWWWWWWWWWW", ".WW.W.W.W.WW", ".WWWWWWWWWWW", "..WW.W.W.WW.", "..WWWWWWWWW.", "..W.........", "..WWWWWWWWW.", "............", "...WW....WW.", "...WW....WW."],
    jobs:   ["....WWWW....", "..WWWSSWWW..", ".WWWWWWWWWW.", ".W........W.", ".W.W..WWW.W.", ".W........W.", ".W.W..WWW.W.", ".W........W.", ".W.W..WW..W.", ".W........W.", ".WWWWWWWWWW.", "............"],
    agency: [                          // a rocket: perks boost your agency
      ".......KK.......", "......KRRK......", ".....KRRRrK.....", "....KWWWWWwK....", "....KWWKKWwK....",
      "....KWKBLKwK....", "....KWKbBKwK....", "....KWWKKWwK....", "....KWWWWWwK....", "...KKWWWWWwKK...",
      "..KRKWWWWWwKRK..", "..KRKwwwwwwKRK..", "..KKKKKKKKKKKK..", ".....KOYYOK.....", "......KYYK......", ".......KK......."],
    office: [                          // a leafy plant in a terracotta pot
      ".......KK.......", "......KHGK......", "..KKK.KHGK.KKK..", ".KHHGKKHGKKGGgK.", ".KHGGGKGgKGGGgK.",
      "..KGGgKGgKgGgK..", "...KKgGGggGgKK..", ".....KKggKK.....", "...KKKKKKKKKK...", "...KPPPPPPTTK...",
      "...KttttttttK...", "....KPTTTTTK....", "....KPTTTTtK....", "....KPTTTTtK....", ".....KTTTtK.....", ".....KKKKKK....."],
    road: [                            // a folded map with a dotted route and a red pin (two layers, the pin on top)
      ["................", "................", "................", "................", "................",
       ".KKKKKKKKKKKKKK.", ".KMMMMmmmmMMMMK.", ".KMDMMmmmmMMMMK.", ".KMMDMmmmmMMMMK.", ".KMMMMDmmmMMMMK.",
       ".KMMMMmDmsssMMK.", ".KMMMMmmmmMMMMK.", ".KMMMMmmmmMMMMK.", ".KmmmmnnnnmmmmK.", ".KKKKKKKKKKKKKK.", "................"],
      ["................", ".........KKKK...", "........KRWWRK..", ".......KRWWRRRK.", ".......KRWKKRrK.",
       ".......KRRKKRrK.", ".......KRRRRrrK.", "........KRRrrK..", ".........KRrK...", "..........KK....",
       "................", "................", "................", "................", "................", "................"]],
    trophy: [                          // the road: a gold cup on a blue stand
      "................", "...KKKKKKKKKK...", ".KKKLYYYYYYOKKK.", "KYKKLYYWYYYOKKYK", "KYKKLYWWWYYOKKYK", ".KYKKLYWYYOKKYK.",
      "..KKKKLYYOKKKK..", "......KYOK......", "......KYOK......", ".....KKYOKK.....", "....KOOOOOOK....", "...KKKKKKKKKK...",
      "...KBBBBBBBBK...", "...KbbbbbbbbK...", "...KKKKKKKKKK...", "................"],
  // menus (tools/… see scratch icons.py): 16×16, same format
    restart: ["........KWKK....", "........KWWWK...", ".....KKKKWWWWKK.", "....KWWWKWWWWWWK", "...KWWWWKWWWWKK.", "..KWWWWKKWWWK...", "..KWWWK.KWKKKK..", ".KWWWK...K.KWWK.", ".KWWWK....KWWWK.", ".KWWWK....KWWWK.", "..KWWWK..KWWWK..", "..KWWWWKKWWWWK..", "...KWWWWWWWWK...", "....KWWWWWWK....", ".....KKKKKK.....", "................"],
    home: [".......K........", "......KRK..KK...", ".....KRRRKKrrK..", "....KRRRRRKrrK..", "...KRRRRRRRrrK..", "..KRRRRRRRRrrK..", ".KRRRRRRRRRRRRK.", "KRRRRRRRRRRRRRRK", "RRRRRRRRRRRRRRRR", "KKKWWWWWWWWWWKKK", "..KWWWbbbbWWWK..", "..KWWWbbbbWWWK..", "..KWWWbbYbWWWK..", "..KWWWbbbbWWWK..", "..KWWWbbbbWWWK..", "...KKKKKKKKKK..."],
    saves: [".KKKKKKKKKKKKK..", "KBBBwwwwwwwwBBK.", "KBBBwwwwwbbwBBBK", "KBBBwwwwwbbwBBBK", "KBBBwwwwwbbwBBBK", "KBBBwwwwwwwwBBBK", "KBBBBBBBBBBBBBBK", "KBBBBBBBBBBBBBBK", "KBBWWWWWWWWWWBBK", "KBBWWWWWWWWWWBBK", "KBBWwwwwwwwwWBBK", "KBBWWWWWWWWWWBBK", "KBBWwwwwwwwwWBBK", "KBBWWWWWWWWWWBBK", "KBBWWWWWWWWWWBBK", ".KKKKKKKKKKKKKK."],
    takeout: ["................", ".....KKKKKK.....", "....KWWKKWWK....", "....KWK..KWK....", "..KKKKKKKKKKKK..", "..KBBBBBBBBBbK..",
      "..KBBBBBBBBBbK..", "..KBWWWWWWWBbK..", "..KBWWKWWKWBbK..", "..KBWWKKKKWBbK..", "..KBWWWWWWWBbK..", "..KBBBBBBBBBbK..",
      "..KbbbbbbbbbbK..", "..KKKKKKKKKKKK..", "................", "................"],
    peek: ["..KKKK......", ".KwwwwK.....", "KwWWwwwK....", "KwWwwwwK....", "KwwwwwwK....", "KwwwwwwK....", ".KwwwwK.....", "..KKKKtK....", "......KtK...", ".......KtK..", "........KtK.", ".........KK."],
    how: [".....KKKKKK.....", "....KWWWWWWK....", "...KWWWWWWWWK...", "..KWWWKKKKWWWK..", "..KWWWK..KWWWK..", "...KKK...KWWWK..", "........KWWWK...", ".......KWWWK....", "......KWWWK.....", "......KWWWK.....", ".......KKK......", "......KWWWK.....", "......KWWWK.....", ".......KKK......", "................", "................"],
    play: ["................", "....K...........", "...KWK..........", "...KWWKK........", "...KWWWWK.......", "...KWWWWWKK.....", "...KWWWWWWWK....", "...KWWWWWWWWKK..", "...KWWWWWWWWWWK.", "...KWWWWWWWWKK..", "...KWWWWWWWK....", "...KWWWWWKK.....", "...KWWWWK.......", "...KWWKK........", "...KWK..........", "....K..........."],
    back: ["................", ".......K........", "......KWK.......", ".....KWWK.......", "....KWWWKKKKKKK.", "...KWWWWWWWWWWWK", "..KWWWWWWWWWWWWK", ".KWWWWWWWWWWWWWK", "KWWWWWWWWWWWWWWK", ".KWWWWWWWWWWWWWK", "..KWWWWWWWWWWWWK", "...KWWWWWWWWWWWK", "....KWWWKKKKKKK.", ".....KWWK.......", "......KWK.......", ".......K........"],
    sound: ["................", "................", "......K.........", ".....KWK....K...", "..KKKWWKK..KBK..", ".KWWWWWKBK..KBK.", ".KWWWWWKKBK.KBK.", ".KWWWWWKKBK.KBK.", ".KWWWWWKKBK.KBK.", ".KWWWWWKKBK.KBK.", ".KWWWWWKBK..KBK.", "..KKKWWKK..KBK..", ".....KWK....K...", "......K.........", "................", "................"],
    mute: ["................", "................", "......K.........", ".....KWK........", "..KKKWWK.K...K..", ".KWWWWWKKRK.KRK.", ".KWWWWWK.KRKRK..", ".KWWWWWK..KRK...", ".KWWWWWK.KRKRK..", ".KWWWWWKKRK.KRK.", ".KWWWWWK.K...K..", "..KKKWWK........", ".....KWK........", "......K.........", "................", "................"],
  },
  PAL: { W: "#fff", S: "rgba(0,0,0,.3)", K: "#2b2230", Y: "#ffd23f", L: "#fff3a6", O: "#d98a12", R: "#ef4a3f", r: "#a8291f", B: "#4d8df0", b: "#2a5bb0",
    G: "#5cc861", g: "#2c8d3f", H: "#b5f58e", P: "#f7a468", T: "#e0713a", t: "#a4461c", M: "#fff4d8", m: "#ecd7a8", n: "#cdb37e", w: "#d4cfe0", D: "#ef4a3f", s: "rgba(43,34,48,.3)" },
  // the picture of a snack / drink / lunch: a phone gets the pixel one, where there is one (a computer keeps its emoji)
  pic(x) { return onPhone() && Shop.ICONS["i_" + x.id] ? Shop.icon("i_" + x.id) : x.icon; },
  icon(k, mid) {
    if (k === "coins" && onPhone()) k = "coin";
    let grid = Shop.ICONS[k];
    if (Array.isArray(grid[0])) {                       // layers: later ones paint over earlier ones
      grid = grid[0].map((row, y) => [...row].map((c, x) => grid.reduce((v, L) => L[y][x] !== "." ? L[y][x] : v, ".")).join(""));
    }
    const n = grid.length; let sh = "", px = "", top = n, bot = -1, lft = n, rgt = -1;
    grid.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === ".") return;
      if (y < top) top = y; if (y > bot) bot = y; if (x < lft) lft = x; if (x > rgt) rgt = x;
      px += `<rect x="${x}" y="${y}" width="1" height="1" fill="${Shop.PAL[c]}"/>`;
      if (c !== "S" && c !== "s") sh += `<rect x="${x}" y="${y + 1}" width="1" height="1"/>`;
    }));
    const x0 = rgt >= 0 ? (lft + rgt + 1 - n) / 2 : 0, y0 = bot >= 0 ? (top + bot + 1 - (n + 1)) / 2 : 0;     // the coloured drawing in the middle (its shadow may hang out a little)
    return `<svg class="dk-ic ${n > 12 ? "big" : ""}" viewBox="${x0} ${y0} ${n} ${n + 1}" shape-rendering="crispEdges" aria-hidden="true"><g fill="rgba(0,0,0,.28)">${sh}</g>${px}</svg>`;
  },
  renderDock() {
    const dock = $("#dock"), lock = !Shop.unlocked(), rdy = Jobs.badge(), wp = !lock && Agency.has("lunch");
    const nb = (win) => {
      if (win === "agency" && Safe.on() && Safe.full()) return `<i class="nbadge">!</i>`;
      const n = !onPhone() ? 0 : win === "agency" ? Agency.alerts() : win === "shop" ? Fresh.count("office:") : 0;      // a phone: Perks you can pay for now, decoration that is new
      return n ? `<i class="nbadge">${n > 9 ? "9+" : n}</i>` : "";
    };      // no red numbers for new things (the NEW tag in the shop says it); only: the Safe is full
    const L = lock ? "locked" : "", li = lock ? "<i>🔒</i>" : "";
    dock.innerHTML = `<button class="dock-btn sq shop ${L}" id="btn-shop" title="Zeko's Shop: food, outfits, your bag">${Shop.icon("shop")}${lock ? li : nb("shop")}</button>
      <button class="dock-btn sq food ${wp && G.save.woltOff ? "off" : ""} ${L}" id="btn-food" title="${wp ? `Lunch · auto-order ${G.save.woltOff ? "off" : "on"}` : "Order lunch"}">${Shop.icon("i_burgers")}${li}</button>
      <button class="dock-btn sq jobs ${rdy && !lock ? "ready" : ""} ${L}" id="btn-jobs" title="Jobs: today's goals and team jobs">${Shop.icon("jobs")}${lock ? li : rdy ? `<i class="nbadge">${rdy}</i>` : ""}</button>
      <button class="dock-btn sq agency ${L}" id="btn-agency" title="Perks: money, team, services, boosts">${Shop.icon("agency")}${lock ? li : nb("agency")}</button>
      <button class="dock-btn sq office ${L}" id="btn-office" title="Decor: decorations, floors, walls, desks">${Shop.icon("office")}${lock ? li : nb("office")}</button>
      <button class="dock-btn sq road ${L}" id="btn-road" title="Your road: past days to replay, levels and rewards">${Shop.icon("trophy")}${lock ? li : Prog.prizeReady() ? `<i class="nbadge">!</i>` : ""}</button>`;
    const free = () => G.state === "play" && !G.modal && !G.placing && !G.eating;
    const go = (fn) => () => {
      if (!free()) return;
      if (!Shop.unlocked()) { sfx("bad"); return toast("🔒 Finish your first client to unlock this."); }
      sfx("pop"); fn();
    };
    $("#btn-shop").onclick = go(() => { Wardrobe.sel = undefined; Wardrobe.who = null; Shop.open(Fresh.tab("shop") || (onPhone() && Fresh.count("office:") ? "decor" : null)); });
    $("#btn-food").onclick = go(() => Shop.foodButton());
    $("#btn-jobs").onclick = go(() => Jobs.open(Jobs.bestTab()));
    $("#btn-agency").onclick = go(() => Agency.open(Safe.on() && Safe.full() ? "safe" : Fresh.tab("agency") || Agency.alertTab()));
    $("#btn-office").onclick = go(() => Office.open(Fresh.tab("office")));
    $("#btn-road").onclick = go(() => Prog.openRoad(Prog.prizeReady() || undefined));
  },
  // 🪴 every decoration you place makes the office nicer: +1% pay each, up to +20%
  vibe() { const sv = G.save, n = (sv.decor || []).length + Object.values(sv.decorBag || {}).reduce((a, b) => a + Math.max(0, b), 0); return Math.min(20, n) / 100; },      // every decoration you own, placed or not

  // ================================================================ ZEKO'S PLACE
  open(tab) {
    const ph = onPhone();              // a phone: no Decor window and no Groceries. Decor, wall art, luxe, floors, walls and desks are one tab here
    if (ph) { if (["decor", "luxe", "art", "floor", "wall", "desk"].includes(tab)) { if (tab !== "decor") Office.fc = tab; tab = "decor"; } }
    else if (tab === "decor" || tab === "luxe") return Office.open(tab);
    if (tab) Shop.tab = tab;
    if ((Shop.tab === "decor" && !ph) || Shop.tab === "luxe" || Shop.tab === "drinks") Shop.tab = "snacks";
    if (Shop.tab === "extras" || Shop.tab === "groceries") Shop.tab = "snacks";      // groceries are gone
    clearInterval(Shop.spin);
    const sv = G.save, bagN = Object.values(sv.bag || {}).reduce((a, b) => a + b, 0) + Object.values(sv.decorBag || {}).reduce((a, b) => a + b, 0);
    const tabs = ph ? [["snacks", Phone.em("i_banana"), "Food"], ["decor", Phone.em("plant"), "Decoration"], ["outfits", Phone.em("shirt"), "Outfits"], ["bag", Phone.em("backpack"), "Bag", bagN || ""]]
      : [["snacks", "🍌", "Food"], ["outfits", "👕", "Outfits"], ["bag", "🎒", "Bag", bagN || ""]];
    if (!tabs.some((x) => x[0] === Shop.tab)) Shop.tab = "snacks";
    Fresh.seen("shop:groceries:");
    if (ph && Shop.tab === "decor" && Shop.shownTab !== "decor") Shop.hold.clear();
    Shop.shownTab = Shop.tab;
    const sub = { snacks: "Snacks fill you up a bit. Drinks make you faster.",
      decor: "Every item you place adds +1% pay (up to +20%).", luxe: "One of each. They pay you back while they stand in the office.", outfits: "Mix and match: put anything on anyone.", bag: "Your things. Use them any time." }[Shop.tab];
    UI.win({ icon: "🛒", title: "Zeko's Shop", sub, theme: "t-shop", tabs: Fresh.tabs("shop", tabs).map((x) => ph && x[0] === "decor" ? [x[0], x[1], x[2], (Shop.tab !== "decor" && Fresh.count("office:")) || ""] : x), tab: Shop.tab, onTab: (k) => Shop.open(k), onClose: () => clearInterval(Shop.spin) });
    Shop.renderTab(UI.body());
  },
  hold: new Set(),                    // just bought: the card stays where it was until you place it, switch tab or close the window
  close() { clearInterval(Shop.spin); UI.close(); },
  refresh() {
    if (!G.modal) return;
    const sc = UI.body() ? UI.body().scrollTop : 0;
    if ($(".wnd.t-shop")) Shop.open(); else if ($(".wnd.t-office")) Office.open(); else if ($(".wnd.t-agency")) Agency.open(); else return;
    if (sc) UI.body().scrollTop = sc;
  },

  // ⭐ deal of the day: one unlocked item at −30% (the same one all day)
  deal() {
    const sv = G.save, list = [
      ...Shop.data.decor.filter((d) => sv.day >= d.day).map((d) => ({ key: "decor:" + d.id })),
    ];
    return list.length ? list[(sv.day * 7 + 3) % list.length] : null;
  },
  // a boost costs a slice of what you earned yesterday (never less than its base price), and it only lasts until closing:
  // the later you buy it, the less it costs (down to a quarter in the last hours). Cigarettes have their own cooldown
  boostPrice(s) {
    if (s.cat !== "boost") return s.price;
    const left = s.id === "cigs" ? 1 : Math.max(0.25, Math.min(1, (DAY_END - (G.clock || DAY_START)) / (DAY_END - DAY_START)));
    const v = (s.pct || 0) * (G.save.lastEarned || 0) * left, step = v > 2000 ? 100 : v > 200 ? 10 : 5;
    return Math.max(Math.round(s.price * left / 5) * 5, Math.round(v / step) * step);
  },
  cigsWait() { const n = (G.today && G.today.cigsNext) || 0; return G.clock < n ? n : 0; },
  coolText() {                         // office time left until the next pack: "1h 52m"
    const m = Math.max(1, Math.ceil(Shop.cigsWait() - G.clock)), h = Math.floor(m / 60);
    return h ? `${h}h ${String(m % 60).padStart(2, "0")}m` : `${m}m`;
  },
  cost(key, price) { const d = Shop.deal(); return Math.round(Prog.cost(price) * (d && d.key === key ? 0.7 : 1)); },
  ribbonFor(key, day) { const d = Shop.deal(); return d && d.key === key ? [onPhone() ? "−30%" : "−30% today", "sale"] : G.save.day > 1 && day === G.save.day ? ["NEW TODAY", "new"] : ""; },

  // one simple card for everything: picture, name, one line, one button
  // a perk badge: icon + number; click it and it spells out what the number means
  badgeTxt(b) { return `<span class="bg-s">${BOOST[b[0]].icon}+${Math.round(b[1] * 100)}%</span><span class="bg-l">${boostText(...b)}</span>`; },
  badge(b) { return b ? `<i class="c2-badge pbadge">${Shop.badgeTxt(b)}</i>` : ""; },
  card({ pic, img, name, line = "", act = "", locked = false, lockText = "", cls = "", count = 0, ribbon = "", fresh = false, peek = "", badge = null, own = 0 }) {
    const ownRb = onPhone() && own ? `<span class="ribbon own">Owned${own > 1 ? ` ×${own}` : ""}</span>` : "";
    if (ownRb) line = "";
    if (badge && onPhone()) { line = `<span class="lx-boost">${boostText(...badge)}</span>${line ? " " + line : ""}`; badge = null; }
    if (fresh && !ownRb) ribbon = [/\bmine\b/.test(cls) ? "YOURS" : "NEW", "fresh"];      // says why it's marked: you just got it, or you can get it now
    return `<div class="c2 ${locked ? "locked" : ""} ${fresh ? "fresh" : ""} ${cls}">${ribbon && !locked ? `<span class="ribbon ${ribbon[1] || ""}${ownRb ? " rt" : ""}">${ribbon[0]}</span>` : ""}${ownRb}
      <div class="c2-pic">${img ? `<img src="${img}">` : pic}${count ? `<b class="cnt">${count}</b>` : ""}${Shop.badge(badge)}</div>
      <div class="c2-name">${name}</div><div class="c2-line">${locked ? lockText : line}</div>
      ${locked ? "" : `<div class="c2-act">${act}${peek}</div>`}</div>`;
  },
  ownedN(id) { const sv = G.save; return (sv.decorBag[id] || 0) + sv.decor.filter((o) => o.id === id).length; },   // in storage + in the office
  ownTag(n) { return `<span class="own-tag">✓ Owned${n > 1 ? ` <b>×${n}</b>` : ""}</span>`; },
  duo(buy, id, bag, word) {            // owned: always [ $price ] [ Place ]. Nothing in storage: $price buys one and places it, Place is greyed
    const b = bag ? buy || "" : (buy || "").replace(/<button([^>]*)>/, `<button$1 data-then="${id}">`);
    const use = `<button class="suse" data-place="${id}" ${bag ? `title="${bag} in storage"` : `disabled title="All placed"`}>${word}${bag > 1 ? ` <i>${bag}</i>` : ""}</button>`;
    return `<div class="duo">${b}${use}</div>`;
  },
  pill(t, k = "") { return `<i class="pill ${k}">${t}</i>`; },
  fxShort(fx) {                      // the Food tab: one short line
    if (fx.hunger && !fx.sugar) return `🍔 +${fx.hunger}`;
    return `👟 ${fx.sugar}s${fx.focus ? " + focus" : ""}`;
  },
  fxText(fx) {                       // never more than two short lines
    const p = [], q = [];
    if (fx.hunger) { p.push(`🍔 +${fx.hunger} hunger`); q.push(`🍔 +${fx.hunger}`); }
    if (fx.energy) { p.push(`⚡ +${fx.energy} energy`); q.push(`⚡ +${fx.energy}`); }
    if (fx.sugar) { p.push(`👟 Faster for ${fx.sugar}s`); q.push(`👟 Faster for ${fx.sugar}s`); }
    if (fx.focus) { p.push(`🎯 More time in tasks`); q.push(`🎯 Focus`); }
    if (fx.chill) { p.push(`💧 Slower thirst`); q.push(`💧 Slower thirst`); }
    const lines = p.length <= 2 ? p : [q.slice(0, -1).join(" "), q[q.length - 1]];
    return lines.map((x) => `<span>${x}</span>`).join("");
  },
  priceBtn(id, price, day, disabled, plain) {       // plain: the button shares its row (Eat / Place next to it), so just the price you pay
    if (G.save.day < day) return `<span class="need">🔒 Day ${day}</span>`;
    const c = Shop.cost(id, price), was = Prog.cost(price);
    return `<button class="sbuy" data-buy="${id}" ${G.save.money < c || disabled ? "disabled" : ""}>${c < was && !plain ? `<s>${money(was)}</s> ` : ""}${c ? money(c) : "Free"}</button>`;
  },

  renderTab(body) {
    const sv = G.save, t = Shop.tab;
    clearInterval(Shop.spin);
    const grid = (cards) => `<div class="c2-grid">${cards.join("")}</div>`;
    const win = t === "decor" || t === "luxe" ? "office" : t === "boosts" ? "agency" : "shop", isNew = (id) => Fresh.has(`${win}:${t}:${id}`);
    const open1st = (a, b) => (sv.day < a.day) - (sv.day < b.day);   // what you can buy first, locked ones last. Nothing moves when you buy it
    const stockCard = (sx) => {
      const left = sx.stock - (G.today.stock[sx.id] || 0), have = sv.bag[sx.id] || 0, wait = sx.id === "cigs" && Shop.cigsWait();
      const act = (sx.id === "jug" && have >= 1 ? `<span class="done-tag">✓ In your bag</span>` : wait ? `<button class="sbuy wait" data-cool="1" disabled>⏳ ${Shop.coolText()}</button>` : left <= 0 ? (sx.buff ? `<span class="done-tag">✓ On today</span>` : `<button class="sbuy" disabled>Sold out</button>`) : Shop.priceBtn(sx.id, Shop.boostPrice(sx), sx.day, false, !!(have && sx.fx))) +
        (have && sx.fx ? `<button class="suse" data-use="${sx.id}">${sx.cat === "drink" ? "Drink" : "Eat"}</button>` : "");
      const why = sv.day < sx.day ? `🔒 Day ${sx.day}` : sx.buff && !(G.today.buff || {})[sx.id] ? Boost.useless(sx.buff[0]) : "";
      return Shop.card({ pic: Shop.pic(sx), name: sx.name, line: sx.fx ? Shop.fxText(sx.fx) : sx.note, act, locked: !!why, lockText: why, count: have, cls: sx.buff && left <= 0 ? "owned" : "", ribbon: Shop.ribbonFor(sx.id, sx.day), fresh: isNew(sx.id) && !why });
    };
    const foodCard = (x) => {
      const have = sv.bag[x.id] || 0, c = Prog.cost(x.price);
      const buy = `<button class="sbuy" data-buy="${x.id}" ${sv.money < c ? "disabled" : ""}>${money(c)}</button>`;
      const act = have ? `<div class="duo">${buy}<button class="suse" data-use="${x.id}">${x.cat === "drink" ? "Drink" : "Eat"}</button></div>` : buy;
      return Shop.card({ pic: Shop.pic(x), name: x.name, line: `<span class="fd-fx">${Shop.fxShort(x.fx)}</span>`, act, count: have, cls: "fd" });
    };
    const shelf = (cat, title, what) => `<section class="fd-sec"><h4>${title}<small>${what}</small></h4>${grid(SNACKS.filter((x) => x.cat === cat && !x.old).map(foodCard))}</section>`;
    if (t === "snacks") body.innerHTML = shelf("snack", "Snacks", "fill you up a bit") + shelf("drink", "Drinks", "walk faster for a while") + `<p class="fd-note">Lunch fills you up all the way. Water is free.</p>`;
    else if (t === "boosts") body.innerHTML = `<div class="hintline"><span>Today only. Each boost lasts until the office closes. Prices follow what you earned yesterday.</span></div>` + grid(SNACKS.filter((x) => x.cat === "boost").sort(open1st).map(stockCard));
    else if (t === "decor" && onPhone() && !Office.filling) return Office.fill(body, "decor", true);      // a phone: the whole Decor list, with its search and filters
    else if (t === "decor") {
      const mine = (dc) => (sv.decorBag[dc.id] || 0) > 0 || sv.decor.some((o) => o.id === dc.id);
      const rank = (dc) => mine(dc) && !Shop.hold.has(dc.id) ? 0 : sv.day < dc.day ? 2 : 1;   // yours first, then what you can buy, locked last
      body.innerHTML =
        grid([...Shop.data.decor].sort((a, b) => rank(a) - rank(b) || (a.price || 0) - (b.price || 0) || a.day - b.day).map((dc) => {
          const own = Shop.ownedN(dc.id), bag = sv.decorBag[dc.id] || 0, buy = sv.day < dc.day ? "" : Shop.priceBtn("decor:" + dc.id, dc.price, dc.day, false, !!own);
          return Shop.card({ img: Shop.img[dc.id].src, name: dc.name, badge: DECOR_FX[dc.id], own, line: own ? Shop.ownTag(own) : "",
            act: own ? Shop.duo(buy, dc.id, bag, "Place") : buy,
            locked: sv.day < dc.day && !own, lockText: `🔒 Day ${dc.day}`, cls: own ? "mine" : "", ribbon: own && !onPhone() ? "" : Shop.ribbonFor("decor:" + dc.id, dc.day), fresh: isNew(dc.id) });
        }));
    } else if (t === "luxe") {
      Luxe.renderTab(body);
    } else if (t === "outfits") {
      Wardrobe.render(body);
    } else if (t === "bag") {
      Shop.renderBag(body);
    }
    if (body.querySelector("[data-cool]")) Shop.spin = setInterval(() => {      // the cooldown ticks down on the button
      const b = body.querySelector("[data-cool]"); if (!b || !b.isConnected) return clearInterval(Shop.spin);
      if (!Shop.cigsWait()) { clearInterval(Shop.spin); Shop.renderTab(body); return; }
      b.textContent = `⏳ ${Shop.coolText()}`;
    }, 500);
    Fresh.show(body); Fresh.seen(`${win}:${t}:`);
    body.querySelectorAll("[data-buy]").forEach((b) => b.onclick = () => {
      const id = b.dataset.then, n0 = id ? (G.save.decorBag[id] || 0) : 0;
      Shop.buy(b.dataset.buy);
      if (id && (G.save.decorBag[id] || 0) > n0) { Shop.close(); Shop.startPlacing(id); }
    });
    body.querySelectorAll("[data-use]").forEach((b) => b.onclick = () => Shop.use(b.dataset.use));
    body.querySelectorAll("[data-place]").forEach((b) => b.onclick = () => { Shop.close(); Shop.startPlacing(b.dataset.place); });
    body.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => { Shop.close(); Shop.startPlacing(null); });
  },

  // ---------------------------------------------------------------- your stuff: picture tiles, very little text
  renderBag(body) {
    const sv = G.save, ph = onPhone();
    const tile = (pic, count, label, btn) => `<div class="btile"><div class="bt-pic">${pic}${count > 1 ? `<b class="cnt">${count}</b>` : ""}</div><div class="bt-label">${label}</div>${btn}</div>`;
    const food = SNACKS.filter((s) => (sv.bag[s.id] || 0) > 0 && s.fx);
    const tiles = [
      ...(Shop.lunchHere() ? [tile(Shop.pic(Shop.lunchFood()), 1, "Lunch", `<button class="suse" data-use="lunch">Eat</button>`)] : []),
      ...food.map((s) => tile(Shop.pic(s), sv.bag[s.id], s.name, `<button class="suse" data-use="${s.id}">${s.cat === "drink" ? "Drink" : "Eat"}</button>`)),
      ...((sv.bag.treats || 0) ? [tile(ph && Shop.ICONS.i_treats ? Shop.icon("i_treats") : "🐟", sv.bag.treats, "Cat treats", `<button class="suse" data-use="treats">Use</button>`)] : []),
      ...Object.entries(sv.decorBag || {}).filter(([id, n]) => n > 0 && Shop.img[id] && Shop.decorDef(id)).map(([id, n]) => tile(`<img src="${Shop.img[id].src}">`, n, Shop.decorDef(id).name, `<button class="suse" data-place="${id}">Place</button>`)),
    ];
    body.innerHTML = tiles.length ? `<div class="btiles">${tiles.join("")}</div>` : `<p class="empty-note bag-empty">Your bag is empty.<br><small>What you buy waits here until you use it.</small></p>`;
  },

  buy(key) {
    const sv = G.save;
    const pay = (price) => { price = Shop.cost(key, price); if (sv.money < price) return false; sv.money -= price; sfx("coin"); Prog.ev("buy"); return true; };
    if (key.startsWith("decor:")) {
      const d = Shop.decorDef(key.slice(6)); if (!pay(d.price)) return;
      if (!Shop.ownedN(d.id)) Shop.hold.add(d.id);
      sv.decorBag[d.id] = (sv.decorBag[d.id] || 0) + 1; note(`🪴 ${d.name} bought — place it from Decor or Your Stuff.`);
    } else if (key.startsWith("pet:")) {
      const p = PETS.find((x) => x.id === key.slice(4)); if (!pay(p.price)) return;
      if (p.id === "nona") { sv.cat = true; G.cat = Shop.newCat(); toast("🐈 Nona has joined the office! She'll wander wherever she likes."); }
      else sv.bag[p.id] = (sv.bag[p.id] || 0) + 1;
    } else if (key.startsWith("outfit:")) {
      const [, who, oid] = key.split(":"), o = Shop.data.outfits[who].find((x) => x.id === oid);
      if (Shop.outfitState(who, o).k !== "buy" || !pay(o.price)) return;
      sv.ownedOutfits[`${who}:${oid}`] = true; Shop.wear(who, oid, true); note(`👕 ${who} is now wearing the ${o.name}!`);
    } else {
      const s = SNACKS.find((x) => x.id === key);
      if ((G.today.stock[s.id] || 0) >= s.stock || (s.id === "cigs" && Shop.cigsWait()) || (s.buff && Boost.useless(s.buff[0])) || (s.id === "jug" && (sv.bag.jug || 0) >= 1) || !pay(Shop.boostPrice(s))) return;
      G.today.stock[s.id] = (G.today.stock[s.id] || 0) + 1;
      if (s.id === "cigs") G.today.cigsNext = G.clock + 120;          // the next pack: 2 office hours later
      if (s.cat === "grocery") Shop.grocery(s);      // (none are sold any more)
      else if (s.id === "cigs") Shop.lightUp();
      else if (s.buff) { (G.today.buff = G.today.buff || {})[s.id] = true; sfx("done"); note(`${s.icon} <b>${s.name}</b>: ${boostText(s.buff[0], s.buff[1])} for the rest of today.`); }
      else {
        sv.bag[s.id] = (sv.bag[s.id] || 0) + 1;
        if (s.id === "jug") toast("🫙 Got a water jug. Swap it into an empty water machine.");
      }
    }
    saveProgress(); updateHUD(); Shop.refresh();
  },
  grocery(s) {                         // groceries go straight into the kitchen (or straight into you)
    const sv = G.save, P = G.player;
    if (s.id === "groceries") { sv.kitchenSnacks += 4; toast("🍎 Fruit bowl on the kitchen table: 4 free snacks."); }
    else if (s.id === "snackbox") { sv.kitchenSnacks += 10; toast("📦 Snack box on the kitchen table: 10 free snacks."); }
    else if (s.id === "ice") { G.chill = 180; floatText(P.x, P.y - 200, "🧊 💧 slower"); toast("🧊 Ice in the water: it drains slower for 3 minutes."); }
    else if (s.id === "beans") pep(120, 60);
    else if (s.id === "milk") { const h0 = G.hunger; G.hunger = Math.max(G.hunger, Math.min(SNACK_CAP, G.hunger + 15)); floatText(P.x, P.y - 200, G.hunger > h0 ? `🥣 +${Math.round(G.hunger - h0)} 🍔` : "🥣 needs real food"); }
    sfx("ok");
  },
  lunchHere() { const l = G.today.lunch; return Agency.has("anywhere") && l && l.ready && !l.eaten && !G.eating; },
  use(id) {
    const sv = G.save;
    if (id === "lunch") { if (Shop.lunchHere()) { closeModal(); Shop.eatHere(); } return; }
    if (!sv.bag[id]) return;
    if (id === "treats") {
      if (!G.cat) return say("🐟 No cat to give treats to!");
      sv.bag[id]--; G.treats = 60; sfx("ok"); toast("🐟 Nona wants more… she's following you!");
    } else {
      const s = SNACKS.find((x) => x.id === id), fx = s.fx; if (!fx) return;
      sv.bag[id]--; sfx("ok");
      const h0 = G.hunger, e0 = G.energy, bits = [];
      if (fx.hunger) G.hunger = Math.max(G.hunger, Math.min(SNACK_CAP, G.hunger + fx.hunger));   // a snack is not lunch
      if (fx.energy) G.energy = Math.min(100, G.energy + fx.energy);
      if (fx.sugar) G.sugar = Math.max(G.sugar || 0, fx.sugar);
      if (fx.focus) G.focus = Math.max(G.focus || 0, fx.focus);
      if (G.hunger - h0 >= 1) bits.push(`+${Math.round(G.hunger - h0)} 🍔`); else if (fx.hunger && h0 >= SNACK_CAP) bits.push("🍔 needs real food");
      if (G.energy - e0 >= 1) bits.push(`+${Math.round(G.energy - e0)} ⚡`);
      if (fx.sugar) bits.push(fx.focus ? "👟 speed + focus" : "👟 speed");
      floatText(G.player.x, G.player.y - 210, `${s.icon} ${bits.join("  ")}`);
    }
    saveProgress(); updateHUD(); Shop.refresh();
  },

  // ================================================================ outfits
  applyOutfits() { return Wardrobe.apply(); },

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
  laterHint() { toast("🍔 No rush. Tap <b>Lunch</b> whenever you're ready to order."); },
  goToDeni() {
    G.wantFood = true;
    const d = G.npc.Deni, sp = d && d.state !== "sit" ? { x: d.x, y: d.y } : { x: G.world.npcs.Deni.talk[0], y: G.world.npcs.Deni.talk[1] };
    G.guide = { ...sp, label: "Deni" };
    toast("🍕 Walk over to Deni to order.");
  },
  foodButton() { return Shop.foodMenu(); },
  woltToggle() {
    const sv = G.save; sv.woltOff = !sv.woltOff; sfx("pop"); saveProgress(); Shop.renderDock();
    toast(sv.woltOff ? "🍔 Auto lunch is <b>off</b>." : "🍔 Auto lunch is <b>on</b>.");
  },
  woltPlus() {                         // Volt Premium owned: the dock button shows what you have, with an on / off switch
    const sv = G.save, on = !sv.woltOff, busy = Shop.busyLunch(), isDeni = sv.char === "Deni";
    const card = UI.win({ icon: "", title: "Auto Lunch", sub: "Lunch orders itself.", theme: "t-food", fixed: false, wide: false,
      body: `<div class="wp-card"><div class="sv-art"><span>⭐</span></div><div class="wp-txt"><b>You have Auto Lunch</b>
          <small>${isDeni ? "You order" : "Deni orders"} the best food for everyone when the team is half hungry. Nothing to pick.</small></div></div>
        <div class="wp-row ${on ? "on" : ""}"><span>Auto-order lunch</span><button class="sv-tog big ${on ? "on" : ""}" data-wolt><i></i>${on ? "On" : "Off"}</button></div>
        ${busy ? `<div class="hintline"><span>${busy}</span></div>` : ""}
        <div class="wp-foot"><button class="btn secondary" data-menu ${busy ? "disabled" : ""}>🍕 Order now</button></div>` });
    card.querySelector("[data-wolt]").onclick = () => { Shop.woltToggle(); Shop.woltPlus(); };
    card.querySelector("[data-menu]").onclick = () => { sfx("pop"); Shop.foodMenu(); };
  },
  busyLunch() { const l = G.today.lunch; return l && !l.eaten ? (l.ready ? "🍔 Lunch is on the kitchen table. Go eat first!" : "🛵 Your food is on its way…") : ""; },
  foodMenu() {
    const sv = G.save, isDeni = sv.char === "Deni";
    const open = FOODS.filter((f) => sv.day >= f.day && sv.money >= Prog.cost(f.price)), best = open[open.length - 1], busy = Shop.busyLunch();
    const ph = onPhone(), act = ph ? Shop.dayPerks() : [];
    const fx = (f) => `<div class="fd-fx">${f.perk ? `<span class="fd-day"><i>ALL DAY</i>${f.perk.map((x) => `<b>${x}</b>`).join("")}</span>` : `<span class="fd-none">Fills you up</span>`}${f.now ? `<span class="fd-now">${f.now}</span>` : ""}</div>`;
    const body = (act.length ? `<div class="fd-active"><i>ON TODAY</i>${act.map((x) => `<b>${x}</b>`).join("")}</div>` : "") + `<div class="food-grid">${FOODS.map((f) => {
      const locked = sv.day < f.day, pick = !locked && best && best.id === f.id;
      return `<div class="fd ${locked ? "locked" : ""} ${pick ? "pick" : ""}">${pick ? `<span class="fd-pick">${isDeni ? "Best today" : "Deni's pick"}</span>` : ""}
        <div class="fd-ic">${Shop.pic(f)}</div><b class="fd-name">${f.name}</b>${ph ? fx(f) + (locked ? `<span class="fd-lock">🔒 Day ${f.day}</span>` : "") : `<small class="fd-line">${locked ? `🔒 Day ${f.day}` : f.short}</small>`}
        ${locked ? "" : `<div class="fd-act">${Shop.priceBtn("food:" + f.id, f.price, f.day, !!busy)}</div>`}</div>`;
    }).join("")}</div>`;
    const wp = Agency.has("lunch"), on = !sv.woltOff;           // Auto Lunch: same menu, the auto-order switch on top
    const card = UI.win({ icon: "", title: "Lunch",
      sub: wp ? (on ? `Auto-orders the best food when the team is half hungry. You're ${Math.round(G.hunger)}% full.` : `Auto-order is off. You're ${Math.round(G.hunger)}% full.`) : `${isDeni ? "You order" : "Deni orders"} for the whole team. You're ${Math.round(G.hunger)}% full.`,
      theme: "t-food", fixed: true,
      extra: wp && !ph ? `<div class="wp-sw"><small>Auto-order</small><button class="sv-tog ${on ? "on" : ""}" data-wolt><i></i>${on ? "On" : "Off"}</button></div>` : "",
      body: (wp && ph ? `<div class="wp-row ${on ? "on" : ""}"><span>Auto-order lunch</span><button class="sv-tog ${on ? "on" : ""}" data-wolt><i></i>${on ? "On" : "Off"}</button></div>` : "") + (busy ? `<div class="hintline"><span>${busy}</span></div>` : "") + body });
    const tg = card.querySelector("[data-wolt]"); if (tg) tg.onclick = () => { Shop.woltToggle(); Shop.foodMenu(); };
    card.querySelectorAll("[data-buy]").forEach((b) => b.onclick = () => Shop.order(b.dataset.buy.slice(5)));
  },
  order(id, auto) {
    const f = FOODS.find((x) => x.id === id), sv = G.save;
    const price = Prog.cost(f.price);
    if (sv.money < price || Shop.busyLunch()) return;
    sv.money -= price; sfx(price ? "coin" : "ok"); if (!auto) Shop.close();
    G.wantFood = false; G.guide = null;
    G.today.lunch = { id, ready: false, eaten: false };
    G.courier = { state: "coming", wait: rand(8, 14) };
    if (!auto) note(sv.char === "Deni" ? `🛵 ${f.name} ordered! It'll be here soon.` : `🛵 Deni ordered ${f.name}! It'll be here soon.`);
    saveProgress(); updateHUD(); Shop.renderDock();
  },
  updateCourier(dt) {
    const c = G.courier; if (!c) return;
    if (c.state === "waiting") {         // whoever was grabbing the food got pulled away (you called them for a task): send them again
      const name = Shop.picker(), st = G.npc[name];
      const onIt = st && st.errand === "pickup" && (st.state === "walk" || st.state === "idle");
      if (st && !onIt && G.waitingFor !== name && st.state !== "back") { c.lost = (c.lost || 0) + dt; if (c.lost > 2) { c.lost = 0; Shop.sendPicker(true); } }
      else c.lost = 0;
    }
    if (c.state === "coming") { c.wait -= dt; if (c.wait <= 0) { c.state = "in"; c.x = DOOR.x; c.y = DOOR.y; c.path = findPath(DOOR, nearestFree(TABLE_MID.x, 640)); c.dir = 0; c.dist = 0; note("🛵 The food's here!"); } return; }
    if (c.path && c.path.length) {
      const t = c.path[0], dx = t.x - c.x, dy = t.y - c.y, d = Math.hypot(dx, dy), sp = 170 * dt;
      if (d <= sp) { c.x = t.x; c.y = t.y; c.path.shift(); } else { c.x += dx / d * sp; c.y += dy / d * sp; c.dist += sp; c.dir = faceDir(c.dir, dx, dy); }
      c.moving = true; return;
    }
    c.moving = false;
    if (c.state === "in") { c.state = "out"; c.dir = 3; c.path = findPath(c, DOOR); Shop.lunchReady(null); return; }      // drops it on the table, off he goes
    if (c.state === "out") G.courier = null;
  },
  picker() {                            // Deni grabs the food (Edin when you are Deni). Locked In: never someone who has a task
    const def = G.save.char === "Deni" ? "Edin" : "Deni";
    if (!Agency.has("lockedin")) return def;
    const free = (n) => G.npc[n] && G.npc[n].state === "sit" && !Shop.hasTask(n);
    return free(def) ? def : TEAM_ORDER.find((n) => n !== G.save.char && free(n)) || null;
  },
  hasTask(n) { return activeTasks().some((x) => x.t.who === n); },
  lockedBusy(n) { return Agency.has("lockedin") && Shop.hasTask(n); },
  joinLunch(n) {                       // Locked In: finished the task, now off to eat (if a stool is free and lunch is still on)
    const l = G.today.lunch, st = G.npc[n]; if (!l || !l.ready || !st || st.state !== "sit") return false;
    if (l.eaten && !Shop.lunchCrew().length) return false;
    const free = [3, 4, 5, 2, 0, 1].filter((i) => !Shop.stoolTaken(i));
    if (free.length < (l.eaten ? 1 : 2)) return false;                   // keep a stool for you
    const i = free[0], talk = G.world.npcs[n].talk, sp = Shop.standSpot(i);
    st.x = talk[0]; st.y = talk[1];
    st.stool = i; st.eatUntil = 0; st.spot = { x: sp.x, y: sp.y, label: "having lunch 🍔", face: STOOLS[i].top ? 0 : 3 };
    st.path = findPath(st, st.spot); st.state = "walk"; st.dist = 0; st.errand = "lunch"; st.until = Infinity;
    (l.crew = l.crew || []).push(n);
    return true;
  },
  sendPicker(again) {                  // Deni always grabs the food from the courier (Edin does it when you are Deni)
    const name = Shop.picker(), st = G.npc[name];
    if (!st) return Shop.pickUpFood(null);
    const talk = G.world.npcs[name].talk;
    if (st.state === "sit") { st.x = talk[0]; st.y = talk[1]; }
    if (G.waitingFor === name) G.waitingFor = null;
    const sp = nearestFree(PICKUP.x, PICKUP.y + 64);
    st.stool = null; st.eatUntil = 0; st.errand = "pickup"; st.hurry = true;
    st.spot = { x: sp.x, y: sp.y, label: "grabbing the food 🛵", face: 3 };
    st.path = findPath(st, st.spot); st.state = "walk"; st.dist = 0; st.until = Infinity;
    if (!again) note(`🛵 Food's here! ${name} is grabbing it.`);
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
    l.ready = true; sfx("done");
    toast(Agency.has("anywhere") ? "🍔 Lunch is here! Eat it right where you are." : "🍔 Lunch is on the kitchen table — go grab a seat!");
    const me = G.save.char;
    const free = [3, 4, 5, 2, 0, 1].filter((i) => !Shop.stoolTaken(i));
    const want = Math.floor(rand(2, 6));                        // 2–5 teammates join, never the same lunch twice
    let pool = shuffle(TEAM_ORDER.filter((n) => n !== me && G.npc[n] && G.waitingFor !== n && !Shop.lockedBusy(n) &&
      (G.npc[n].state === "sit" || (G.npc[n].state === "idle" && !G.npc[n].errand))));
    if (by && pool.includes(by)) pool = [by, ...pool.filter((n) => n !== by)];          // whoever carried it in sits down first
    const who = pool.slice(0, Math.max(0, Math.min(want, free.length - 1)));
    const seats = shuffle(free.slice(0, who.length + 1)).slice(0, who.length);
    l.crew = who; l.since = null;
    l.later = TEAM_ORDER.filter((n) => n !== me && G.npc[n] && Shop.lockedBusy(n)).slice(0, Math.max(0, want - who.length));   // Locked In: they eat once the task is done
    for (const c of G.clients) if (c.sat && c.proj.stage >= 0 && !c.leaving) {   // clients in the meeting room get a bite too
      c.coffee = 100; c.fed = true;
      setTimeout(() => note(`🍕 ${c.name} got a slice too. Their patience is full again!`), 1200);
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
  sitAndWait() {
    const p = G.player, free = STOOLS.map((s, k) => k).filter((k) => !Shop.stoolTaken(k));
    if (!free.length) return say("🪑 No free stool yet…");
    const pref = free.filter((k) => STOOLS[k].seat == null), pool = pref.length ? pref : free;
    const i = pool.sort((a, b) => Math.hypot(STOOLS[a].x - p.x, STOOLS[a].y - p.y) - Math.hypot(STOOLS[b].x - p.x, STOOLS[b].y - p.y))[0];
    G.sitting = { where: "stool", stool: i }; G.keys = {}; G.guide = null; sfx("ok");
  },
  updateEating(dt) {
    const e = G.eating; e.t += dt;
    if (e.t >= e.dur) {
      const sp = Shop.standSpot(e.stool); G.player.x = sp.x; G.player.y = sp.y; G.player.dir = STOOLS[e.stool].top ? 0 : 3;
      G.eating = null; Shop.eatLunch();
      for (const n of Object.values(G.npc)) if (n.stool != null && n.state === "idle" && n.errand === "lunch") n.eatUntil = Math.min(n.eatUntil || Infinity, G.time + rand(2, 6));
    }
  },
  eatHere() {                         // the Eat Anywhere perk: no walking to the table
    const l = G.today.lunch; if (!l || !l.ready || l.eaten || G.eating) return;
    Shop.eatLunch(); G.keys = {};
    for (const n of Object.values(G.npc)) if (n.stool != null && n.state === "idle" && n.errand === "lunch") n.eatUntil = Math.min(n.eatUntil || Infinity, G.time + rand(2, 6));
  },
  dayPerks() {                        // what today's lunch is still doing for you
    const t = G.today || {}, b = t.lunchBuff || {}, out = [];
    if (t.lunchPay) out.push(`+${Math.round(t.lunchPay * 100)}% pay`);
    if (b.xp) out.push(`+${Math.round(b.xp * 100)}% XP`);
    if (t.lunchEnergy || b.tire) out.push("Energy lasts longer");
    if (b.calm) out.push("Clients wait longer");
    return out;
  },
  eatLunch() {
    const l = G.today.lunch, f = Shop.lunchFood();
    l.eaten = true; Prog.ev("lunch");
    G.today.lunchPay = Math.max(G.today.lunchPay || 0, f.pay || 0); if (f.energy) G.today.lunchEnergy = Math.min(G.today.lunchEnergy || 1, f.energy);
    if (f.buff) { const lb = G.today.lunchBuff = G.today.lunchBuff || {}; lb[f.buff[0]] = Math.max(lb[f.buff[0]] || 0, f.buff[1]); }
    G.hunger = Math.min(100, G.hunger + f.hunger); if (f.water) G.water = Math.min(100, G.water + f.water);
    G.hungerShown = false; G.thirstShown = false;
    sfx("done");
    say(`${f.icon} Delicious!${f.perk ? ` All day: ${f.perk.join(" · ")}` : ""}`);
    saveProgress(); updateHUD();
  },

  // ================================================================ cigarettes: one pack, Gimi & Edin smoke together in the kitchen
  npcMark() { return false; },
  smoking(name) { return SMOKERS.includes(name) && G.smokeUntil > 0 && G.time < G.smokeUntil; },
  lightUp() {
    const again = SMOKERS.every((n) => G.today.happy[n]);
    G.today.smoked = true; G.smokeUntil = Math.max(G.smokeUntil, G.time) + 40;
    for (const n of SMOKERS) G.today.happy[n] = true;
    sfx("ok");
    toast(again ? "🚬 Another pack, another smoke break. (The +25% is already on for today.)"
      : `🚬 Gimi, Edin & Lav light up${SMOKERS.includes(G.save.char) ? " (you too)" : ""}. Tasks with them pay +25% today.`);
    saveProgress();
  },

  // ================================================================ interactables (added to main's list)
  interactables(list) {
    const sv = G.save, l = G.today.lunch;
    if (G.eating) return;
    if (l && l.ready && !l.eaten && Agency.has("anywhere") && !G.sitting)        // anything close by still wins: this one is everywhere, but far away
      list.push({ x: G.player.x, y: G.player.y, r: 1, prio: -200, kind: "shop:here", label: `Eat lunch here ${Shop.lunchFood().icon}` });
    if (l && l.ready && !l.eaten) {
      list.push({ x: TABLE_MID.x, y: TABLE_MID.y, r: 230, prio: 140, kind: "shop:eat", label: `Sit & eat ${Shop.lunchFood().icon}` });
    }
    else if (sv.kitchenSnacks > 0) list.push({ x: SNACK_SPOT.x, y: SNACK_SPOT.y, r: 55, kind: "shop:snack", label: `Grab a snack 🍎 (${sv.kitchenSnacks} left)` });
    if (!(l && l.ready && !l.eaten)) STOOLS.forEach((st, i) => {        // sit at the kitchen table whenever you like
      if (st.seat != null || Shop.stoolTaken(i)) return;
      const sp = Shop.standSpot(i);
      list.push({ x: sp.x, y: sp.y, r: 60, kind: "shop:stool", i, label: "Sit at the table 🪑" });
    });
    if (G.cat) list.push({ x: G.cat.x, y: G.cat.y, r: 80, prio: 50, kind: "shop:pet", label: "Pet Nona 🐈" });
    Luxe.playables(list);
  },
  async interact(it) {
    if (it.kind === "shop:pickup") return Shop.pickUpFood();
    if (it.kind === "shop:here") return Shop.eatHere();
    if (it.kind === "shop:luxe") return Luxe.play(it.o);
    if (it.kind === "shop:eat") return Shop.sitAndEat();
    if (it.kind === "shop:wait") { if (G.sitting) return say("🍽️ Waiting for everyone…"); return Shop.sitAndWait(); }
    if (it.kind === "shop:stool") { G.sitting = { where: "stool", stool: it.i }; G.keys = {}; G.guide = null; sfx("ok"); return; }
    if (it.kind === "shop:snack") {
      G.save.kitchenSnacks--; const h0 = G.hunger; G.hunger = Math.max(G.hunger, Math.min(SNACK_CAP, G.hunger + 8)); sfx("ok");
      floatText(G.player.x, G.player.y - 210, G.hunger > h0 ? `🍎 +${Math.round(G.hunger - h0)} 🍔` : "🍎 needs real food"); saveProgress(); return;
    }
    if (it.kind === "shop:pet") { G.cat.hearts = 2; G.cat.state = "sit"; G.cat.until = G.time + 4; G.cat.path = []; sfx("ok"); Prog.ev("pet");
      if (G.time > (G.cat.petAt || 0)) { G.cat.petAt = G.time + 45; pep(20); }
      return say(pick(["🐈 Nona purrs 💜", "🐈 Nona headbutts your hand.", "🐈 Mrrrp!", "🐈 Nona slow-blinks at you. That's love."])); }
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
    if (G.sitting && G.sitting.where === "luxe") { const ls = G.sitting; list.push({ y: ls.o.y + 2, draw: () => Luxe.drawSitter(ls, t) }); return true; }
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
      <span class="em-txt">${p.id ? `<b>${Shop.decorDef(p.id).name}</b> — ${onPhone() ? "drag it to" : "click"} a green ${Shop.decorDef(p.id).wall ? "wall" : "spot"}` : `${onPhone() ? "Drag" : "Click"} anything to move it`}</span>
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
    if (!d.wall && x1 > KITCHEN_TABLE[0] && x0 < KITCHEN_TABLE[2] && y1 > KITCHEN_TABLE[1] && y0 < KITCHEN_TABLE[3]) return false;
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
  hitDecor(m) {                      // the placed thing under this map point (the top one)
    return [...G.save.decor].reverse().find((o) => { const d = Shop.decorDef(o.id); return m.x > o.x - d.w / 2 && m.x < o.x + d.w / 2 && m.y > o.y - d.h && m.y < o.y; });
  },
  lift(hit) { const p = G.placing; G.save.decor = G.save.decor.filter((o) => o !== hit); p.id = hit.id; sfx("pop"); Shop.placeHint(); },      // pick a placed thing up
  dropAt(m) {                        // put the held thing down here (false: it doesn't fit there)
    const p = G.placing;
    if (!Shop.canPlace(p.id, m.x, m.y)) { sfx("bad"); return false; }
    G.save.decor.push({ id: p.id, x: Math.round(m.x), y: Math.round(m.y) }); sfx("ok");
    if ((G.save.decorBag[p.id] || 0) > 0) G.save.decorBag[p.id]--; else p.id = null;
    Shop.placeHint(); saveProgress(); return true;
  },
  onClick(e) {
    const p = G.placing; if (!p || G.modal) return;
    if (onPhone() && performance.now() - (Phone.dropT || 0) < 450) return;       // that was the end of a drag, not a tap
    const m = Shop.mouseMap(e);
    if (p.id) Shop.dropAt(m);
    else { const hit = Shop.hitDecor(m); if (hit) Shop.lift(hit); }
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
  drawLunchGlow(t) {                   // lunch is on the table: the whole table glows so you can't miss it
    const l = G.today.lunch; if (!l || !l.ready || l.eaten || G.eating) return;
    const { s, ox, oy } = view, T = G.world.table, im = G.img.table; if (!im) return;
    const k = 0.5 + 0.5 * Math.sin(t * 4), pad = 10;
    ctx.save();
    ctx.shadowColor = "rgba(255,210,63,.9)"; ctx.shadowBlur = (16 + 14 * k) * s;
    ctx.strokeStyle = `rgba(255,210,63,${0.65 + 0.35 * k})`; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.roundRect(ox + (T.x - pad) * s, oy + (T.y - pad) * s, (im.width + pad * 2) * s, (im.height + pad * 2) * s, 18 * s); ctx.stroke();
    ctx.fillStyle = `rgba(255,220,90,${0.08 + 0.1 * k})`; ctx.fill();
    ctx.restore();
  },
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
    for (const o of G.save.decor) { const d = Shop.decorDef(o.id); if (!d.flat) list.push({ y: o.y, draw: () => Shop.drawDecor(o), over: d.luxe ? () => Luxe.drawInfo(o, d, t) : null }); else if (d.luxe) list.push({ y: -1, draw: () => {}, over: () => Luxe.drawInfo(o, d, t) }); }
    const T = G.world.table, l = G.today.lunch;
    const plates = [];                                   // food in front of everyone eating
    if (l && l.ready) {
      for (const n of Object.values(G.npc)) if (n.stool != null && n.state === "idle" && n.errand === "lunch" && (!n.eatUntil || G.time < n.eatUntil)) plates.push(n.stool);
      if (G.eating) plates.push(G.eating.stool);
      const crewLeft = Shop.lunchCrew().length > 0 || !l.eaten;
      const fed = G.clients.filter((c) => c.fed && c.sat && !c.leaving);
      if (fed.length && crewLeft) list.push({ y: G.world.meeting.table.y + 12, draw: () => {     // clients get theirs at the meeting table
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000"; ctx.font = `${30 * s}px sans-serif`;
        for (const c of fed) ctx.fillText(Shop.lunchFood().icon, ox + c.x * s, oy + (c.y + 34) * s);
      } });
    }
    if ((l && l.ready && !l.eaten) || plates.length || G.save.kitchenSnacks > 0) list.push({ y: T.y + 12, draw: () => {
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const ic = l ? Shop.lunchFood().icon : "";
      if (l && l.ready && !l.eaten && !G.eating) { ctx.font = `${46 * s}px sans-serif`; ctx.fillText(ic, ox + TABLE_MID.x * s, oy + 470 * s); ctx.font = `${32 * s}px sans-serif`; ctx.fillText("🥤", ox + (TABLE_MID.x + 50) * s, oy + 466 * s); }
      ctx.font = `${32 * s}px sans-serif`;
      for (const i of plates) { const st = STOOLS[i]; if (st.top) ctx.fillText(ic, ox + st.x * s, oy + 458 * s); else { ctx.font = `${26 * s}px sans-serif`; ctx.fillText(ic, ox + (st.x + 46) * s, oy + 430 * s); ctx.font = `${32 * s}px sans-serif`; } }
      if (G.save.kitchenSnacks > 0) {                  // a little fruit bowl on the tabletop, one apple per snack left
        const bx = ox + 2100 * s, by = oy + 452 * s, n = Math.min(3, G.save.kitchenSnacks);
        ctx.fillStyle = "rgba(40,30,50,.22)"; ctx.beginPath(); ctx.ellipse(bx, by + 10 * s, 30 * s, 9 * s, 0, 0, 7); ctx.fill();
        ctx.font = `${26 * s}px sans-serif`; ctx.fillStyle = "#000";
        [[-12, 0], [12, 0], [0, -12]].slice(0, n).forEach(([dx, dy]) => ctx.fillText("🍎", bx + dx * s, by + dy * s));
        ctx.fillStyle = "#f4efe4"; ctx.strokeStyle = "#2b2230"; ctx.lineWidth = 2.5 * s;
        ctx.beginPath(); ctx.ellipse(bx, by + 6 * s, 28 * s, 8 * s, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
      }
    }, over: () => { if (l && l.ready && !l.eaten && !G.eating && G.state === "play") marker(TABLE_MID.x, 400, "eat", t); } });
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
    const host = G.save.char === "Lav" ? "Gimi" : "Lav";
    // a phone: short lines, the nav bar from left to right, then what's on top
    const steps = onPhone() ? [
      { el: null, text: "First client done! 🎉<br>That unlocked your <b>buttons</b>. Ten seconds and you know them all." },
      { el: "#btn-shop", text: "<b>Shop</b><br>Snacks, drinks, outfits, and everything to decorate the office." },
      { el: "#btn-food", text: isDeni ? "<b>Lunch</b> 🍔<br>You're our food guy: order lunch for everyone here. A full team earns more." : "<b>Lunch</b> 🍔<br>Lunch for the whole team. A full team earns more." },
      { el: "#btn-agency", text: "<b>Perks</b> 🚀<br>Spend money to make more money: a stronger team, bigger clients, and a <b>Money Printer</b> that pays you while you're away." },
      { el: "#btn-jobs", text: "<b>Jobs</b> 📋<br>Small goals for today. Finish them and open a chest 🎁" },
      { el: "#hud-me", text: "<b>You</b><br>Your money and your level." },
      { el: "#btn-road", text: "<b>Agency Road</b><br>A reward waits at every level. Tap to see what's next." },
      { el: "#hud-need", text: "<b>Your food bar</b> 🍔<br>It drops while you work. Snacks top it up, lunch fills it. Empty means you slow down." },
      { el: "#hud .clock", text: "<b>Today</b> ☀️<br>The day ends at 18:00. More clients, more stars: you can always replay a day later." },
      { el: null, text: "That's all. New things unlock every day.<br>Go make some money! 💸" },
    ] : [
      { el: null, text: onPhone() ? "First client done! 🎉<br>That unlocks the buttons at the bottom. Let me show you what's what." : "First client done! 🎉<br>That unlocks your toolbar on the left. Let me show you what's what." },
      { el: "#btn-shop", text: "This is <b>Zeko's Shop</b>: snacks, drinks, groceries and outfits." },
      { el: "#btn-food", text: isDeni ? "This is <b>Lunch</b>. When everyone's hungry, you're our food guy: <b>order lunch</b> here." : "This is <b>Lunch</b>. <b>Deni</b> orders lunch for everyone from here. Better food, better day." },
      { el: "#btn-jobs", text: "<b>Jobs</b> are small goals for today and this week. Finish them for chests 🎁" },
      { el: "#btn-agency", text: "<b>Perks</b> grow the agency: a faster team, better desks, more clients. Buy once, they work by themselves." },
      { el: "#btn-office", text: "<b>Decor</b> is everything for the office: plants, luxe stuff, wall art, floors and walls." },
      { el: "#btn-road", text: "The <b>Agency Road</b> shows your level. Every level up brings a reward." },
      { el: ".energy.hunger", text: "🍔 <b>Food</b>: snacks from Zeko's help a bit, lunch fills you up." },
      { el: null, text: "New stuff unlocks every day. Spend wisely! 💸" },
    ];
    const modal = $("#modal");
    modal.classList.add("tour"); G.tourMarks = [];
    document.querySelectorAll("#dock .dock-btn").forEach((b) => {                    // all locked: each one opens as Lav gets to it
      b.classList.add("locked"); b.querySelectorAll("i").forEach((x) => x.remove()); b.insertAdjacentHTML("beforeend", '<i class="tlock">🔒</i>');
    });
    const open = (b) => { if (!b.classList.contains("locked")) return; b.classList.remove("locked"); b.querySelector(".tlock")?.remove(); b.classList.add("unlocking"); sfx("coin"); };
    const bits = onPhone() ? [...document.querySelectorAll(Phone.LOCKS)] : [];      // a phone: you, the three bars and the day are locked too, until he gets to them
    bits.forEach((e) => e.classList.add("ob-off"));
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      document.querySelectorAll(".tour-target").forEach((e) => e.classList.remove("tour-target"));
      const target = st.el && document.querySelector(st.el);
      if (target) { target.classList.add("tour-target"); if (target.matches("#dock .dock-btn")) open(target); }
      const group = target ? [target, ...(st.also ? document.querySelectorAll(st.also) : [])] : [];
      if (group.some((e) => e.classList.contains("ob-off"))) sfx("coin");
      group.forEach((e) => { e.classList.add("tour-target"); e.classList.remove("ob-off"); });
      const card = showModal(`<div class="tour-card"><div class="pic"></div><div class="tour-txt"><b class="who">${host}</b><p>${st.text}</p></div>
        <div class="tour-nav"><button class="btn secondary" data-v="skip" ${i === steps.length - 1 ? 'style="visibility:hidden"' : ""}>Skip</button>
        <button class="btn green" data-v="next">${i === steps.length - 1 ? (onPhone() ? "Let's go!" : "Let's shop!") : "Next ▶︎"}</button></div></div>`);
      card.querySelector(".pic").appendChild(portraitCanvas(G.img[host], 72));
      if (onPhone()) Phone.cardAt(card, target ? target.getBoundingClientRect() : null);
      else if (target) {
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
    bits.forEach((e) => e.classList.remove("ob-off"));
    G.tourMarks = null; closeModal(); modal.classList.remove("tour"); card0Reset(); Shop.renderDock();
  },
};

// clicking a perk badge only opens/closes its explanation (never buys or picks the card under it)
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest(".pbadge");
  document.querySelectorAll(".pbadge.open").forEach((x) => { if (x !== b) x.classList.remove("open"); });
  if (!b) return;
  e.preventDefault(); e.stopPropagation(); sfx("pop"); b.classList.toggle("open");
}, true);
