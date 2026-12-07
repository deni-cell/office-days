// Office Days — Agency upgrades: level up teammates (Lv 5 = they work on their own), client tiers,
// services (manager, auto-lunch, water delivery, snack fridge), and the "never get stuck" safety nets.
// Loaded after progress.js and before main.js; everything runs at runtime.
"use strict";

// ---------------------------------------------------------------- teammate levels
const TEAM_LV = [
  null,
  { cost: 0,   text: "Starting level", short: "" },
  { cost: 90,  text: "Their tasks pay +10%", short: "💰 +10% task pay", plain: "their tasks pay +10%" },
  { cost: 200, text: "Their tasks pay +25%", short: "💰 +25% task pay", plain: "their tasks pay +25%" },
  { cost: 360, text: "Their tasks pay +40%", short: "💰 +40% task pay", plain: "their tasks pay +40%", need: 4 },
  { cost: 600, text: "Works alone ⚙️ and their tasks pay +60%", short: "⚙️ works alone · 💰 +60%", plain: "does their tasks alone ⚙️", need: 6 },
];
const TEAM_PAY = [0, 0, 0.10, 0.25, 0.40, 0.60];      // what a teammate's level adds to the pay of their tasks
// (quiet extras from before, still there: Lv 2 = a bit more time in their mini-game, Lv 4 = never worse than ★★)
const AUTO_TIME = 18;                     // seconds a Lv 5 teammate needs for a task on their own (speed levels bring it down)

// ---------------------------------------------------------------- one upgrade per teammate (Perks → Team): every level is a better desk AND a better teammate.
// team = TEAM_LV level (task pay, at 5 they work alone) · desk = SETUPS (luxe.js: more task pay, you see it on their desk) · turbo = how fast they work alone
const CREW = [
  null,
  { team: 1, desk: 0, turbo: 0 },
  { team: 2, desk: 1, turbo: 0, cost: 150 },
  { team: 3, desk: 2, turbo: 0, cost: 450,    need: 2 },
  { team: 4, desk: 3, turbo: 0, cost: 1200,   need: 4 },
  { team: 5, desk: 4, turbo: 0, cost: 3000,   need: 6 },
  { team: 5, desk: 4, turbo: 3, cost: 9000,   need: 8 },
  { team: 5, desk: 5, turbo: 5, cost: 25000,  need: 10 },
  { team: 5, desk: 5, turbo: 7, cost: 70000,  need: 12 },
  { team: 5, desk: 6, turbo: 9, cost: 180000, need: 14 },
  { team: 5, desk: 6, turbo: 10, cost: 450000, need: 16 },
];
const CREW_MAX = CREW.length - 1;
// every level has its own title and colour: grey intern to gold legend
const CREW_RANK = [null, "Intern", "Junior", "Associate", "Mid-level", "Senior", "Lead", "Principal", "Director", "Partner", "Legend"];
const CREW_COL = [null, "#c49a6c", "#4cb860", "#26b0a0", "#3d8ef0", "#5d5ae6", "#9a5be8", "#e05ac4", "#f05a4a", "#f5901e", "#f2c12e"];
const crewPay = (i) => Math.round((TEAM_PAY[CREW[i].team] + SETUPS[CREW[i].desk].pay) * 100);     // % more pay on their tasks at that level

// ---------------------------------------------------------------- client tiers (harder clients, bigger pay)
const TIERS = [
  { name: "Local shops",    icon: "🏪", cost: 0,      need: 1,  pay: 1,   drain: 1,    minSteps: 1, extra: 0,   picky: 0,    desc: "Friendly neighbours with small jobs." },
  { name: "Startups",       icon: "🚀", cost: 250,    need: 3,  pay: 1.6, drain: 1.1,  minSteps: 2, extra: 0,   picky: 0.15, desc: "Bigger budgets, a bit less patience." },
  { name: "Influencers",    icon: "📱", cost: 450,    need: 4,  pay: 2,   drain: 1.15, minSteps: 2, extra: 0.1, picky: 0.25, desc: "Everything has to look perfect." },
  { name: "Big brands",     icon: "🛍️", cost: 650,    need: 6,  pay: 2.4, drain: 1.2,  minSteps: 3, extra: 0.2, picky: 0.35, desc: "Long projects and picky taste." },
  { name: "Corporations",   icon: "🏙️", cost: 1300,   need: 10, pay: 3.4, drain: 1.3,  minSteps: 3, extra: 0.5, picky: 0.45, desc: "Huge projects. They want it yesterday." },
  { name: "Celebrities",    icon: "🌟", cost: 2600,   need: 15, pay: 5,   drain: 1.4,  minSteps: 3, extra: 1,   picky: 0.6,  desc: "The biggest names. The biggest egos." },
  { name: "Tech giants",    icon: "🛰️", cost: 8000,   need: 16, pay: 6.5, drain: 1.45, minSteps: 3, extra: 1,   picky: 0.65, excl: true, desc: "They only work with the best." },
  { name: "Royal families", icon: "👑", cost: 25000,  need: 17, pay: 8,   drain: 1.5,  minSteps: 3, extra: 1,   picky: 0.7,  excl: true, desc: "Invitation only." },
  { name: "Billionaires",   icon: "🛥️", cost: 75000,  need: 18, pay: 10,  drain: 1.55, minSteps: 3, extra: 1,   picky: 0.75, excl: true, desc: "Money is no object. Time is." },
  { name: "The Inner Circle", icon: "💎", cost: 200000, need: 20, pay: 13, drain: 1.6, minSteps: 3, extra: 1,   picky: 0.8,  excl: true, desc: "Nobody knows who they are." },
];

// ---------------------------------------------------------------- services
const MANAGER_LV = [
  null,
  { cost: 200,   need: 2,  text: "Greets new clients" },
  { cost: 550,   need: 4,  text: "Tops up their coffee" },
  { cost: 1000,  need: 6,  text: "Delivers finished projects" },
  { cost: 8000,  need: 11, text: "Brings 15% more clients", k: "flow", v: 0.15 },
  { cost: 40000, need: 15, text: "Every client pays +10%", k: "pay", v: 0.1 },
];
// 👟 sneakers: each level makes you walk faster (stacks with the Fast Feet perk)
const SHOES_LV = [
  null,
  { cost: 100,   need: 1,  sp: 0.10, text: "Comfy sneakers" },
  { cost: 600,   need: 3,  sp: 0.18, text: "Running shoes" },
  { cost: 2500,  need: 5,  sp: 0.25, text: "Pro trainers" },
  { cost: 9000,  need: 8,  sp: 0.32, text: "Air sneakers" },
  { cost: 30000, need: 12, sp: 0.40, text: "Rocket boots" },
];
// one-time buys that run by themselves. k / v: a lasting bonus (see Boost in luxe.js)
const SERVICES = {
  denibag:   { icon: "🫘", name: "Deni's Bean Bag", cost: 50,   need: 1, desc: "Chill on the black bean bag in Deni's room. Recharges ⚡ like the couch." },
  midbag:    { icon: "🫘", name: "Middle Bean Bag", cost: 120,  need: 1, desc: "A comfy bean bag next to the rhino, right in the middle of the office." },
  anywhere:  { icon: "🛍️", name: "Eat Anywhere",    cost: 100,  need: 1, desc: "Eat your lunch wherever you are. No trip to the kitchen table." },
  mat:       { icon: "🧺", name: "Welcome Snacks", hit: ["+10%", "client patience"], pic: "i_snackbox", cost: 80,   need: 1, desc: "A snack bowl on the meeting table. Clients wait 10% longer.", k: "calm", v: 0.10 },
  water:     { icon: "🫙", name: "Water delivery", hit: ["AUTO", "water refills"], pic: "i_jug", cost: 90,   need: 1, desc: "Empty water machines get refilled by themselves." },
  walkie:    { icon: "📻", name: "Walkie-talkie", hit: ["3×", "remote tasks a day"], pic: "s_walkie",  cost: 80,   need: 1, desc: "Radio a teammate from anywhere and do their task on the spot. 3 calls a day." },
  playlist:  { icon: "🎵", name: "Focus Playlist", hit: ["+10%", "XP"], pic: "i_playlist", cost: 120,  need: 1, desc: "Good music in the office. +10% XP from everything.", k: "xp", v: 0.10 },
  deskcafe:  { icon: "☕", name: "Desk Coffee", hit: ["SPEED", "coffee at your desk"], pic: "s_deskcafe",    cost: 140,  need: 2, desc: "A coffee maker on your desk: a speed boost when you're at your desk, 3 cups a day." },
  lunch:     { icon: "🍕", name: "Auto Lunch", hit: ["AUTO", "lunch orders"], pic: "i_pizza",   cost: 150,  need: 2, desc: "Deni orders lunch by himself when everyone's half hungry. Always the best food." },
  coffee:    { icon: "🤖", name: "Coffee Robot", hit: ["AUTO", "coffee delivery"], pic: "s_coffee",   cost: 250,  need: 2, desc: "Rolls over with a coffee for a speed boost, a few times a day." },
  nona:      { icon: "🐈", name: "Nona the Cat", hit: ["SPEED", "when you pet her"], pic: "i_nona",   cost: 300,  need: 2, desc: "She lives in the office. Pet her for a little speed boost." },
  tipjar:    { icon: "🪙", name: "Tip Jar", hit: ["+15%", "tips"], pic: "coins",        cost: 350,  need: 3, desc: "Happy clients leave a tip: +8% on ★★, +15% on ★★★." },
  fridge:    { icon: "🧊", name: "Smart Fridge", hit: ["FREE", "emergency snack"], pic: "i_ice",   cost: 600,  need: 4, desc: "Never starve: a free snack when you're very hungry." },
  overtime:  { icon: "🌙", name: "Overtime", hit: ["+30m", "longer day"], pic: "alarm",       cost: 900,  need: 4, desc: "The office stays open until 18:30. Clients walk in until 18:00." },
  music:     { icon: "🎷", name: "Lounge Music", hit: ["+15%", "client patience"], pic: "s_music",   cost: 1500, need: 6, desc: "Smooth jazz. Clients lose patience 15% slower.", k: "calm", v: 0.15 },
  lockedin:  { icon: "🎧", name: "Locked In", hit: ["ZAP", "teammates teleport"], pic: "j_quick",      cost: 2500, need: 7, desc: "Teammates with a task vanish in a puff of smoke and pop up at their desk, ready for you." },
  billboard: { icon: "📣", name: "Billboard", hit: ["+15%", "more clients"], pic: "s_billboard",      cost: 4000, need: 9, desc: "Your ad on a big screen. 15% more clients.", k: "flow", v: 0.15 },
};
const MANAGER_NAME = "Mona";
// Upgrade tracks: a few steps each, and the last one means you never have to think about it again (auto-eat, auto-drink, auto-rest, unlimited calls).
// svc: that step is one of the one-time services above (old saves keep what they bought). The steps after those are counted in save.trk.
// slow: that bar empties this much slower. auto: the bar fills itself up. calls: walkie-talkie calls a day.
const TRACKS = {
  food:   [{ svc: "anywhere", text: "Eat lunch anywhere" },
           { text: "Hungry 25% slower", cost: 1500,  need: 5,  slow: 0.75 },
           { text: "Hungry 50% slower", cost: 9000,  need: 9,  slow: 0.5 },
           { text: "Auto-eat · never hungry", cost: 45000, need: 13, slow: 0.5, auto: true }],
  water:  [{ svc: "water", text: "Machines refill themselves" },
           { text: "Thirsty 25% slower", cost: 1200,  need: 5,  slow: 0.75 },
           { text: "Thirsty 50% slower", cost: 8000,  need: 9,  slow: 0.5 },
           { text: "Auto-drink · never thirsty", cost: 40000, need: 13, slow: 0.5, auto: true }],
  rest:   [{ svc: "denibag", text: "Deni's bean bag" }, { svc: "midbag", text: "Bean bag by the rhino" },
           { text: "Tired 25% slower", cost: 2000,  need: 6,  slow: 0.75 },
           { text: "Tired 50% slower", cost: 12000, need: 10, slow: 0.5 },
           { text: "Auto-rest · never tired", cost: 60000, need: 14, slow: 0.5, auto: true }],
  lobby:  [{ text: "3 clients at once", cost: 3000, need: 4, max: 3 },
           { text: "Clients come 25% sooner", cost: 10000, need: 8, max: 3, flow: 1.25 },
           { text: "4 clients at once", cost: 25000, need: 12, max: 4, flow: 1.25 },
           { text: "Clients come 50% sooner", cost: 60000, need: 16, max: 4, flow: 1.5 }],
  walkie: [{ svc: "walkie", text: "3 calls a day", calls: 3 },
           { text: "6 calls a day", cost: 900, need: 5, calls: 6 },
           { text: "Unlimited calls", cost: 6000, need: 9, calls: Infinity }],
};

const Agency = {
  tab: "team",

  // ---------------------------------------------------------------- save defaults
  init() {
    const sv = G.save;
    sv.team = sv.team || {}; sv.tiersOwned = sv.tiersOwned || 0; if (typeof sv.tier !== "number") sv.tier = 0;
    sv.services = sv.services || {}; sv.manager = Math.min(sv.manager || 0, MANAGER_LV.length - 1);
    if (sv.cat) sv.services.nona = true;               // Nona used to be bought at Zeko's: she's a perk now
    if (!sv.tierV) {                                   // "Influencers" were slotted in as tier 2: move older saves up one
      sv.tierV = 2;
      if (sv.tiersOwned >= 2) sv.tiersOwned++;
      if (sv.tier >= 2) sv.tier++;
    }
    sv.shoes = Math.min(sv.shoes || 0, SHOES_LV.length - 1);
    if (!sv.shoesV) { sv.shoesV = 1; if ((sv.level || 1) >= SHOES_LV[1].need) Fresh.add("agency:services:shoes"); }
    if ((sv.level || 1) < SHOES_LV[1].need && sv.fresh) delete sv.fresh["agency:services:shoes"];      // nothing to see there yet
    sv.tier = sv.tiersOwned;                            // clients only go up: you always take the best kind you have
    if (sv.managerIdx == null) sv.managerIdx = Math.floor(Math.random() * G.img.clients.length);
  },
  lv(name) { return (G.save.team && G.save.team[name]) || 1; },
  crew(n) {                            // the one level a teammate has (1-10). Older saves: the highest of their old team / desk / speed levels, and they keep everything
    const sv = G.save; sv.crew = sv.crew || {};
    if (!sv.crew[n]) {
      const at = (k, v) => CREW.findIndex((c, i) => i && c[k] >= v), have = { team: Agency.lv(n), desk: Luxe.setup(n), turbo: Luxe.turbo(n) };
      sv.crew[n] = Math.max(1, ...Object.entries(have).map(([k, v]) => (at(k, v) > 0 ? at(k, v) : CREW_MAX)));
      Agency.setCrew(n, sv.crew[n]);
    }
    return sv.crew[n];
  },
  setCrew(n, L) {
    const sv = G.save, c = CREW[L]; sv.team = sv.team || {}; sv.setup = sv.setup || {}; sv.turbo = sv.turbo || {};
    sv.crew[n] = L; sv.team[n] = Math.max(Agency.lv(n), c.team); sv.setup[n] = Math.max(Luxe.setup(n), c.desk); sv.turbo[n] = Math.max(Luxe.turbo(n), c.turbo);
  },
  crewRow(i) {                         // one row of a teammate's card: what that level gives (text), and the detail under the next one (sub)
    const c = CREW[i], p = CREW[i - 1] || c, bits = [], sub = [];
    if (i === 1) return { text: "Helps on your projects", sub: "", cost: 0, need: 1 };
    if (c.team >= 5 && p.team < 5) { bits.push("Works independently"); sub.push("handles their tasks without you"); }
    else if (c.turbo > p.turbo) { bits.push("Works faster"); sub.push(`a task ${TURBO_TIME[p.turbo]}s → ${TURBO_TIME[c.turbo]}s`); }
    if (crewPay(i) > crewPay(i - 1)) { bits.push(`+${crewPay(i)}% money`); if (!sub.length) sub.push("from their tasks"); }
    if (c.desk > p.desk) sub.push(`new desk: ${SETUPS[c.desk].name}`);
    const s = sub.join(" · ");
    return { text: bits.join(" · "), sub: s ? s[0].toUpperCase() + s.slice(1) : "", cost: c.cost, need: c.need || 1 };
  },
  crewNext(i) {                        // what that level adds, in a few words
    const c = CREW[i], p = CREW[i - 1];
    return c.team >= 5 && p.team < 5 ? "Works independently" : crewPay(i) > crewPay(i - 1) ? `+${crewPay(i)}% money from their tasks` : "Works faster";
  },
  // ---------------------------------------------------------------- upgrade tracks
  trkSteps(id) {                       // the steps in the order you get them: the services you already own first
    const st = TRACKS[id], base = st.filter((x) => x.svc);
    return [...base.filter((x) => Agency.has(x.svc)), ...base.filter((x) => !Agency.has(x.svc)), ...st.filter((x) => !x.svc)];
  },
  trk(id) {                            // how many steps of it you own
    if (!G.save) return 0;
    const st = TRACKS[id], base = st.filter((x) => x.svc), own = base.filter((x) => Agency.has(x.svc)).length;
    return own < base.length ? own : own + Math.min((G.save.trk && G.save.trk[id]) || 0, st.length - base.length);
  },
  trkTop(id) { const L = Agency.trk(id); return L ? Agency.trkSteps(id)[L - 1] : null; },
  trkNext(id) { return Agency.trkSteps(id)[Agency.trk(id)] || null; },
  slow(id) { const t = Agency.trkTop(id); return t && t.slow ? t.slow : 1; },
  auto(id) { const t = Agency.trkTop(id); return !!(t && t.auto); },
  radioMax() { const t = Agency.trkTop("walkie"); return t ? t.calls : 0; },
  maxClients() { const t = Agency.trkTop("lobby"); return t ? t.max : 2; },           // the Meeting Room: clients at the table at once
  clientFlow() { const t = Agency.trkTop("lobby"); return (t && t.flow) || 1; },
  has(id) { return !!(G.save.services && G.save.services[id]); },
  shoes() { const L = (G.save && G.save.shoes) || 0; return 1 + (L ? SHOES_LV[L].sp : 0); },
  tier() { return TIERS[G.save.tier || 0]; },

  // ---------------------------------------------------------------- effects used around the game
  timeMult(who) { return Agency.lv(who) >= 2 ? 1.2 : 1; },
  scoreFloor(who, score) { return Agency.lv(who) >= 4 ? Math.max(score, 0.56) : score; },
  teamBonus(p) { const ts = p.stages.flat(); return 1 + ts.reduce((sum, t) => sum + TEAM_PAY[Agency.lv(t.who)], 0) / ts.length; },
  drain(c) { return c && c.tier ? TIERS[c.tier].drain : 1; },
  // a new client: shape their project to the tier you're taking
  shapeProject(tpl, proj, client) {
    const T = Agency.tier(); client.tier = G.save.tier || 0;
    if (!client.tier) return;
    if (Math.random() < T.extra) {
      const g = pick(["post", "spot", "video", "brand"]);
      proj.stages.push([{ game: g, who: assignWho(g), done: false, score: 0 }]);
    }
    if (Math.random() < T.picky) proj.persona = "picky";
    proj.base *= T.pay;
  },
  minSteps() { return Agency.tier().minSteps; },

  // ---------------------------------------------------------------- day start
  startDay() {
    Agency.init();
    G.manager = null; G.robot = null; G.lastInput = performance.now(); G.closing = false;
  },

  // ---------------------------------------------------------------- every frame while you can move
  update(dt) {
    const t = G.today;
    // 😴 away from the keyboard: pause so nothing drains while you're gone
    if (performance.now() - (G.lastInput || 0) > 45000 && !G.busy && !G.eating && !G.placing) { G.lastInput = performance.now(); return pauseMenu(true); }
    // 🌙 closing time: the day ends at 18:00 (18:30 with Overtime), never earlier (you always get the 1-hour and 30-minute warnings)
    if (!G.closing && G.clock >= DAY_END) {
      G.closing = true;
      toast("🌙 Closing time! The office is wrapping up."); setTimeout(() => { if (G.state === "play") endDay("closing"); }, 1500); return;
    }
    // 🫙 water delivery
    if (Agency.has("water")) G.today.cups.forEach((c, i) => { if (c <= 0) { G.today.cups[i] = CUPS_MAX; note("🫙 Water delivery refilled a machine."); } });
    // 🍎 starving and nothing left? the team leaves some fruit
    if (G.hunger <= 10 && !(G.save.kitchenSnacks > 0) && !t.fruitGiven && ((t.lunch && t.lunch.eaten) || G.save.money < 10 || !Shop.unlocked())) {
      t.fruitGiven = true; G.save.kitchenSnacks = 2; note("🍎 Deni left some fruit on the kitchen table for you."); saveProgress();
    }
    // ☕ desk coffee: tired and at (or right next to) your desk? the machine on your desk pours you one, 3 a day
    if (Agency.has("deskcafe") && !(G.sugar > 0) && (t.deskCups || 0) < 3 && !G.busy && !G.eating && !G.modal) {
      const p = G.player, near = (G.sitting && G.sitting.where === "desk") || G.world.npcs[G.save.char].talks.some(([x, y]) => Math.hypot(x - p.x, y - p.y) < 140);
      if (near) {
        t.deskCups = (t.deskCups || 0) + 1; sfx("ok"); pep(40);
        saveProgress();
      }
    }
    // 🤖 coffee robot: a coffee when you're running on empty (a few times a day)
    if (Agency.has("coffee") && !G.robot && !(G.sugar > 0) && G.projects.length && (t.robot || 0) < 4 && G.time >= (t.robotAt || 0)) {
      t.robot = (t.robot || 0) + 1; t.robotAt = G.time + 90; Agency.sendRobot(); note("🤖 The Coffee Robot is bringing you a coffee!");
    }
    Agency.updateRobot(dt);
    // 🎧 locked in: a teammate who gets a task sinks into the floor like a ninja and rises from the shadows at their desk
    if (Agency.has("lockedin")) for (const [n, st] of Object.entries(G.npc)) {
      if (st.ninja) {
        st.ninja.t += dt;
        if (st.ninja.t >= 0.55) {
          const tk = G.world.npcs[n].talk; st.ninja = null; st.x = tk[0]; st.y = tk[1]; st.path = []; st.state = "back"; st.moving = false;
          (G.ninjaIn = G.ninjaIn || {})[n] = performance.now(); sfx("pop");
        }
      } else if ((st.state === "walk" || st.state === "idle" || st.state === "back") && Shop.hasTask(n)) {
        if (st.errand === "lunch" || st.stool != null) {                 // the task comes first: lunch waits
          st.errand = null; st.stool = null; st.eatUntil = 0;
          const l = t.lunch; if (l) { l.crew = (l.crew || []).filter((x) => x !== n); l.later = l.later || []; if (!l.later.includes(n)) l.later.push(n); }
        } else if (st.errand === "pickup") { st.errand = null; setTimeout(() => Shop.sendPicker(true), 700); }
        st.ninja = { t: 0 }; st.path = []; st.moving = false; st.state = "idle"; st.until = Infinity; sfx("step");
      }
    }
    if (Agency.has("lockedin") && t.lunch && t.lunch.ready && t.lunch.later && t.lunch.later.length) {
      t.lunch.later = t.lunch.later.filter((n) => {
        const st = G.npc[n]; if (!st) return false;
        if (Shop.hasTask(n) || st.state !== "sit") return true;           // still working: later
        if (Shop.joinLunch(n)) note(`🍔 ${n} finished up and went to eat.`);
        return false;
      });
    }
    // 🧊 smart fridge: a free snack when you're very hungry
    if (Agency.has("fridge") && G.hunger < 15 && !G.eating && (t.fridge || 0) < 3) {
      t.fridge = (t.fridge || 0) + 1; G.hunger = Math.min(100, G.hunger + 30);
      sfx("ok"); floatText(G.player.x, G.player.y - 200, "🧊 +30", "#fff8ef"); note("🧊 You grabbed a snack from the Smart Fridge.");
    }
    Agency.autoWork(dt);
    Luxe.tick(dt);
    Agency.updateManager(dt);
  },

  // ---------------------------------------------------------------- Lv 5 teammates work on their own
  autoWork(dt) {
    for (const { p, t } of activeTasks()) {
      if (Agency.lv(t.who) < 5) continue;
      const st = G.npc[t.who];
      if (st && st.state !== "sit") continue;                    // on a break: it waits
      t.auto = (t.auto || 0) + dt;
      if (t.auto >= Luxe.autoTime(t.who)) {
        const score = rand(0.62, 1);
        sfx("ok"); note(`⚙️ <b>${t.who === G.save.char ? "You" : t.who}</b> finished: ${GAMES[t.game].task} ${starStr(stars(score))}`);
        finishTask(p, t, t.who, score, false, false, true);
      }
    }
  },
  autoProgress(name) {                                          // 0..1 for the bar above their desk (or null)
    for (const { t } of activeTasks()) if (t.who === name && t.auto) return Math.min(1, t.auto / Luxe.autoTime(name));
    return null;
  },

  // ---------------------------------------------------------------- the manager: walks over and handles clients
  updateManager(dt) {
    const L = G.save.manager; if (!L) return;
    let m = G.manager;
    if (!m) {
      const h = G.world.meeting.home, home = nearestFree(h[0], h[1]);      // she waits in the meeting room
      m = G.manager = { x: home.x, y: home.y, home, dir: 0, dist: 0, path: [], job: null, cool: 0, moving: false };
    }
    if (!m.job && G.time > m.cool) {
      const c = G.clients.find((c) => !c.leaving && !c.mad && (
        (c.state === "waiting" && c.proj.stage < 0) ||
        (L >= 2 && (c.state === "seated" || c.state === "waiting") && c.proj.stage >= 0 && !c.proj.ready && c.coffee < 45) ||
        (L >= 3 && (c.state === "seated" || c.state === "waiting") && c.proj.ready)));
      if (c && (c.proj.stage < 0 || c.proj.ready)) note(`💼 ${MANAGER_NAME} is on her way to ${c.proj.ready ? "deliver to" : "greet"} <b>${c.name}</b>.`);
      if (c) { m.job = c; const sp = c.sat ? nearestFree(c.x + (c.x < 369 ? -66 : 66), c.y - 6) : nearestFree(c.x + (c.x > 2300 ? -70 : 70), c.y + 30); m.path = findPath(m, sp); }
      else if (Math.hypot(m.x - m.home.x, m.y - m.home.y) > 20 && !m.path.length) m.path = findPath(m, m.home);
    }
    if (m.path.length) {
      const tg = m.path[0], dx = tg.x - m.x, dy = tg.y - m.y, d = Math.hypot(dx, dy), sp = 210 * dt;
      if (d <= sp) { m.x = tg.x; m.y = tg.y; m.path.shift(); } else { m.x += dx / d * sp; m.y += dy / d * sp; m.dist += sp; m.dir = faceDir(m.dir, dx, dy); }
      m.moving = true; return;
    }
    m.moving = false;
    const c = m.job; if (!c) return;
    m.job = null; m.cool = G.time + 1.2;
    if (c.leaving || c.mad || !G.clients.includes(c)) return;
    if (c.proj.stage < 0 && c.state === "waiting") { sfx("ok"); seatClient(c); note(`💼 ${MANAGER_NAME} greeted <b>${c.name}</b> for you.`); }
    else if (c.proj.ready && L >= 3) {
      const o = payout(c);
      sfx("coin"); floatText(c.x, c.y - 200, `+${money(o.total)}`, "#9be7b8");
      note(`💼 ${MANAGER_NAME} delivered to <b>${c.name}</b> · +${money(o.total)} ${starStr(o.st)}`);
      finishDeliver(c, o.total, o.st);
    } else if (L >= 2 && c.coffee < 45) { c.coffee = 100; sfx("pop"); floatText(c.x, c.y - 200, "☕", "#fff8ef"); Prog.ev("topup"); }   // counts for the coffee goal too
  },
  // ---------------------------------------------------------------- 🤖 the coffee robot: rolls from the coffee machine to you and back
  sendRobot() {
    const home = nearestFree(COFFEE.x, COFFEE.y + 40);
    G.robot = { x: home.x, y: home.y, home, path: [], state: "go", repath: 0, dist: 0 };
  },
  updateRobot(dt) {
    const r = G.robot; if (!r) return;
    if (r.state === "go" && (r.repath -= dt) <= 0) { r.repath = 0.8; r.path = findPath(r, nearestFree(G.player.x + 60, G.player.y)); }
    if (r.state === "go" && Math.hypot(r.x - G.player.x, r.y - G.player.y) < 95) {
      r.state = "home"; r.path = findPath(r, r.home); G.today.robotAt = G.time + 40;
      sfx("pop"); pep(60);
      note("🤖 Beep boop! Here's your coffee."); return;
    }
    if (r.path.length) {
      const tg = r.path[0], dx = tg.x - r.x, dy = tg.y - r.y, d = Math.hypot(dx, dy), sp = 240 * dt;
      if (d <= sp) { r.x = tg.x; r.y = tg.y; r.path.shift(); } else { r.x += dx / d * sp; r.y += dy / d * sp; r.dist += sp; }
    } else if (r.state === "home") G.robot = null;
  },
  robotImg() {
    if (Agency._rb) return Agency._rb;
    const P = { k: "#2b2230", w: "#eef2f7", g: "#b8c2d0", d: "#7d889a", c: "#3fd6ff", C: "#c9f6ff", r: "#ff4d6d", y: "#ffd23f", m: "#fffaf0", b: "#7a4a2a" };
    const rows = ["......kkkk......", "......krrk......", ".......kk.......", "...kkkkkkkkkk...", "..kwwwwwwwwwwk..", "..kwkkkkkkkkwk..",
      "..kwkcCccCckwk..", "..kwkcccccckwk..", "..kwkkkkkkkkwk..", "..kgwwwwwwwwgk..", "...kkkkkkkkkk...", ".....kddddk.....", "...kkkkkkkkkk...",
      "..kwwwwwwwwwwkkk", ".kgkwwyyyywwkmmk", ".kgkwwyyyywwkbmk", ".kkkwwwwwwwwkmmk", "...kddddddddkkk.", "..kkkkkkkkkkkk..", "..kdk......kdk.."];
    const c = document.createElement("canvas"); c.width = 32; c.height = 40; const x = c.getContext("2d");
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (P[ch]) { x.fillStyle = P[ch]; x.fillRect(i * 2, j * 2, 2, 2); } }));
    return Agency._rb = c;
  },
  // ---------------------------------------------------------------- the ninja effect
  drawSink(n, st) {                    // sinking into a pool of shadow where they stand
    const { s, ox, oy } = view, k = Math.min(1, st.ninja.t / 0.55), e = k * k;
    ctx.fillStyle = `rgba(12,6,20,${0.35 + 0.5 * k})`; ctx.beginPath(); ctx.ellipse(ox + st.x * s, oy + st.y * s, (40 + 30 * k) * s, (12 + 8 * k) * s, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(ox + (st.x - 120) * s, oy + (st.y - 260) * s, 240 * s, 262 * s); ctx.clip();
    ctx.filter = `brightness(${1 - 0.85 * k})`;
    drawSprite(G.img[n], 0, st.dir, st.x, st.y + e * 64 * S);
    ctx.restore();
  },
  ninjaIn(n) {                         // 0..1 while they rise from the shadows at their desk, else null
    const t0 = G.ninjaIn && G.ninjaIn[n]; if (!t0) return null;
    const k = (performance.now() - t0) / 800; if (k >= 1) { delete G.ninjaIn[n]; return null; } return k;
  },
  drawRise(n, w, f, k) {               // a dark silhouette that fades into the real person, with smoke around them
    const { s, ox, oy } = view, X = ox + w.sitX * s, Y = oy + w.sitY * s;
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.filter = "brightness(0)";
    ctx.drawImage(G.img[n + "_sit"], f * FW, 0, FW, FH, X, Y, FW * S * s, FH * S * s); ctx.restore();
    const cx = w.sitX + 72, cy = w.sitY + 120;
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + k * 1.5, r = (30 + 70 * k), sz = (34 - 18 * k) * s;
      ctx.fillStyle = `rgba(20,12,30,${0.55 * (1 - k)})`;
      ctx.beginPath(); ctx.arc(ox + (cx + Math.cos(a) * r) * s, oy + (cy + Math.sin(a) * r * 0.5) * s, sz, 0, 7); ctx.fill();
    }
  },
  drawRobot(list) {
    const r = G.robot; if (!r) return;
    list.push({ y: r.y, draw: () => {
      const { s, ox, oy } = view, im = Agency.robotImg(), bob = Math.sin(r.dist / 14) * 1.5;
      ctx.fillStyle = "rgba(40,30,50,.28)"; ctx.beginPath(); ctx.ellipse(ox + r.x * s, oy + r.y * s, 24 * s, 8 * s, 0, 0, 7); ctx.fill();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(im, ox + (r.x - 16 * S) * s, oy + (r.y - (40 - bob) * S) * s, 32 * S * s, 40 * S * s);
    } });
  },
  mgrOn(c) {                           // Mona is walking over to greet this client or to deliver to them: you don't have to
    const m = G.manager; return !!(c && m && m.job === c && (c.proj.stage < 0 || c.proj.ready));
  },
  drawManager(list, t) {
    Agency.drawRobot(list);
    const m = G.manager; if (!m) return;
    const img = G.img.mona;                      // her own look: copper hair, navy blazer, gold badge
    list.push({ y: m.y, draw: () => { drawShadow(m.x, m.y); drawSprite(img, m.moving ? [1, 0, 2, 0][Math.floor(m.dist / 28) % 4] : 0, m.dir, m.x, m.y); },
      over: () => nameTag(m.x, m.y + 24, Agency.mgrOn(m.job) ? `💼 ${MANAGER_NAME} → ${m.job.name}` : `💼 ${MANAGER_NAME}`, "vip") });
  },

  // ---------------------------------------------------------------- auto-lunch (called by shop.js when hunger hits half)
  autoLunch() {
    const sv = G.save; if (!Agency.has("lunch") || sv.woltOff) return false;
    const open = FOODS.filter((f) => sv.day >= f.day && sv.money >= Prog.cost(f.price)), f = open[open.length - 1];   // always the best on the menu
    if (!f) return false;                              // can't afford anything: ask the player instead
    Shop.order(f.id, true); note(`🍔 <b>Auto lunch</b>: ${sv.char === "Deni" ? "you" : "Deni"} ordered <b>${f.name}</b> for everyone.`);
    return true;
  },

  unlockAt(L) {                        // what this agency level opens up gets a "new" mark on its tab
    if (L < 2) return;
    CREW.forEach((u, i) => { if (u && u.need === L) Fresh.add(`agency:team:lv${i}`); });
    TIERS.forEach((T, i) => { if (T.need === L) Fresh.add(`agency:services:tier${i}`); });
    MANAGER_LV.forEach((m, i) => { if (m && m.need === L) Fresh.add(`agency:services:manager${i}`); });
    for (const [k, v] of Object.entries(SERVICES)) if (v.need === L) Fresh.add(`agency:services:${k}`);
  },
  // ---------------------------------------------------------------- the upgrades screen: one simple idea per tab
  open(tab) {
    const again = !!$(".wnd.t-agency");
    if (tab) Agency.tab = tab;
    if (Agency.tab === "perks") Agency.tab = "team";
    if (Agency.tab === "clients") Agency.tab = "services";          // the clients moved in with the services
    if (Agency.tab === "desks") Agency.tab = "team";                  // desks are part of the team upgrade now
    clearInterval(Agency.timer);
    const sub = { safe: "Money, even while you're away.", team: "Level up your teammates.", services: "Bigger clients and handy helpers.", boosts: "Quick boosts for today only.", perks: "Yours for good. You pick a new one at every level-up." }[Agency.tab];
    UI.win({ icon: "🚀", title: "Perks", sub, theme: "t-agency", tabs: Agency.tabAlerts(Fresh.tabs("agency", [["safe", "💸", "Money", Safe.on() && Safe.full() ? "!" : ""], ["team", "🧑‍💻", "Team"], ["services", "🛎️", "Services"], ["boosts", "⚡", "Boosts"]])), tab: Agency.tab,
      extra: onPhone() ? "" : Prog.perkBtn("ag-perkbtn"), body: `<div class="ag-body"></div>${Prog.perksPop()}`, onTab: (k) => Agency.open(k), onClose: () => clearInterval(Agency.timer) });
    if (Agency.tab === "safe") Agency.timer = setInterval(() => { if (!$(".sf-body")) return clearInterval(Agency.timer); Safe.paintHero(); }, 100);
    Prog.wirePerks($("#modal-card"));
    if (!again || Agency.hotTab !== Agency.tab) { Agency.hot = new Set(); Agency.hotTab = Agency.tab; }
    if (onPhone()) for (const [t, k] of Agency.buyable()) if (t === Agency.tab) Agency.hot.add(k);         // every card you can pay for right now says READY
    Agency.render($(".ag-body"));
    Fresh.show($(".ag-body"));                        // scroll to what's new, it glows with a NEW ribbon
    Fresh.seen(`agency:${Agency.tab}:`);
    if (onPhone()) Agency.seeBuy(Agency.tab);
  },
  // ---------------------------------------------------------------- "you can pay for this now" (a phone): a number on the Perks button and on its tab, until you have looked
  buyable() {                          // everything on the Perks page you could buy right now: [tab, key]
    const sv = G.save, out = [], ok = (c, need) => c != null && sv.level >= (need || 0) && sv.money >= c;
    for (const n of TEAM_ORDER) {
      const nx = CREW[Agency.crew(n) + 1]; if (nx && ok(nx.cost, nx.need || 1)) out.push(["team", "crew:" + n]);
    }
    const mn = MANAGER_LV[(sv.manager || 0) + 1]; if (mn && ok(mn.cost, mn.need)) out.push(["services", "manager"]);
    const tr = TIERS[(sv.tiersOwned || 0) + 1]; if (tr && ok(tr.cost, tr.need)) out.push(["services", "tier"]);
    const sh = SHOES_LV[(sv.shoes || 0) + 1]; if (sh && ok(sh.cost, sh.need)) out.push(["services", "shoes"]);
    for (const id of Object.keys(TRACKS)) { const nx = Agency.trkNext(id), S = nx && nx.svc ? SERVICES[nx.svc] : nx; if (S && ok(S.cost, S.need)) out.push(["services", "trk:" + id]); }
    const big = ["denibag", "midbag", "anywhere", "water", "walkie"];          // steps of the tracks above
    for (const [id, S] of Object.entries(SERVICES)) if (!big.includes(id) && !Agency.has(id) && ok(S.cost, S.need)) out.push(["services", "svc:" + id]);
    if (Safe.on() && sv.safe) { const nx = Safe.next(); if (nx && ok(nx.cost, nx.need)) out.push(["safe", "sf:lv"]); }
    return out;
  },
  alerts(tab) {                        // how many of those you have not seen yet (what you can no longer pay for is forgotten, so it tells you again next time)
    const sv = G.save; if (!sv || !onPhone() || !Shop.unlocked()) return 0;
    return Agency.buyable().filter(([t]) => !tab || t === tab).length;
  },
  alertTab() { const x = onPhone() && G.save ? Agency.buyable()[0] : null; return x ? x[0] : null; },
  seeBuy(tab) { const sv = G.save, seen = sv.buySeen = sv.buySeen || {}; let n = 0; for (const [t, k] of Agency.buyable()) if (t === tab && !seen[k]) { seen[k] = 1; n++; } if (n) Shop.renderDock(); },
  tabAlerts(tabs) { return onPhone() ? tabs.map((t) => t[3] || t[0] === Agency.tab ? t : [t[0], t[1], t[2], ((n) => n > 9 ? "9+" : n || "")(Agency.alerts(t[0]))]) : tabs; },
  // what the red number on Perks was about: a glowing card with a NEW ribbon (same as new decor)
  hot: new Set(), hotTab: null,
  isHot(k) { return Agency.hot.has(k) && Agency.buyable().some((x) => x[1] === k); },
  hotRib(k, fk) { return Agency.isHot(k) ? `<span class="ribbon fresh">READY</span>` : fk ? Agency.rib(fk) : ""; },
  nw(key) { return Fresh.has(`agency:${Agency.tab}:${key}`) ? "fresh" : ""; },
  rib(key) { return Fresh.has(`agency:${Agency.tab}:${key}`) ? `<span class="ribbon fresh">NEW</span>` : ""; },
  btn(key, cost, need) {
    if (G.save.level < need) return `<span class="need">🔒 Level ${need}</span>`;
    return `<button class="sbuy" data-up="${key}" ${G.save.money < cost ? "disabled" : ""}>${bigMoney(cost)}</button>`;
  },
  render(body) {
    const sv = G.save, t = Agency.tab;
    if (t === "safe") {
      if (!Safe.on()) { body.innerHTML = `<p class="empty-note">🔒 Finish your first client to switch on the Money Printer.</p>`; return; }
      Safe.sync(); body.innerHTML = `<div class="sf-body"></div>`; Safe.render(); return;
    }
    if (t === "boosts") {
      const was = Shop.tab; Shop.tab = "boosts"; Shop.renderTab(body); Shop.tab = was;
      const h = onPhone() && body.querySelector(".hintline");
      if (h) h.outerHTML = `<div class="bst-info">${icTile("j_quick", "#f0a01e")}<span><b>What is a boost?</b><small>A power-up for today only. It works until the office closes, then it is gone. The later in the day you buy it, the less it costs.</small></span></div>`;
      return;
    }
    if (t === "team") {
      // one card per teammate, in the colour of their level (grey at 1, gold at 10): who they are, their title, a bar of
      // 10 coloured steps, and side by side what they give now and what the next level changes. One button.
      const card = (n) => {
        const L = Agency.crew(n), c = CREW[L], nx = CREW[L + 1], fk = "lv" + (L + 1), pay = crewPay(L), hot = Agency.isHot("crew:" + n);
        const alone = (q) => q.team >= 5 ? `${TURBO_TIME[q.turbo]}s a task` : "No";
        const row = (k, a, b) => `<span class="k">${k}</span><b class="now">${a}</b>${nx ? `<b class="nx ${b !== a ? "ch" : ""}">${b}</b>` : ""}`;
        const rows = `<span></span><small>Now</small>${nx ? "<small>Next</small>" : ""}` + row("Money", `+${pay}%`, nx ? `+${crewPay(L + 1)}%` : "") + row("Works alone", alone(c), nx ? alone(nx) : "") + row("Desk", SETUPS[c.desk].name, nx ? SETUPS[nx.desk].name : "");
        let foot = `<div class="cw3-done">Fully upgraded</div>`;
        if (nx) {
          const need = nx.need || 1;
          foot = sv.level < need ? `<div class="cw3-lock">Unlocks at level ${need}</div>`
            : `<button class="sbuy cw3-buy" data-up="crew:${n}" ${sv.money < nx.cost ? "disabled" : ""}>${bigMoney(nx.cost)}</button>`;
        }
        const up = Agency.justUp === n ? "up" : "";
        return `<div class="cw3 ${nx ? "" : "max"} ${up} ${hot ? "fresh" : Agency.nw(fk)}" style="--c:${CREW_COL[L]};--cn:${CREW_COL[nx ? L + 1 : L]}">${hot ? `<span class="ribbon fresh">READY</span>` : Agency.rib(fk)}
          <div class="cw3-top"><div class="cw3-face"><img src="${portraitURL(n)}" alt=""><em>${L}</em></div>
            <div class="cw3-id"><b>${n}</b><small>${CREW_RANK[L]}</small></div></div>
          <div class="cw3-bar">${Array.from({ length: CREW_MAX }, (_, k) => `<i class="${k < L ? "on" : k === L ? "nx" : ""}" style="--k:${CREW_COL[k + 1]}"></i>`).join("")}</div>
          <div class="cw3-cmp ${nx ? "" : "one"}">${rows}</div>${foot}</div>`;
      };
      body.innerHTML = `<div class="cw-grid">${TEAM_ORDER.map(card).join("")}</div>`;
      Agency.justUp = null;
    } else if (t === "perks") {
      const owned = Object.keys(sv.perks).filter((id) => sv.perks[id] && PERKS[id]);
      body.innerHTML = owned.length ? `<div class="road-perks">${owned.map((id) => `<div class="rp"><span>${perkIc(id)}</span><b>${PERKS[id].name}</b><small>${PERKS[id].desc}</small></div>`).join("")}</div>`
        : `<p class="empty-note">No perks yet. Level up to pick your first one.</p>`;
    } else {
      const M = sv.manager, mn = MANAGER_LV[M + 1], ML = MANAGER_LV.length - 1;
      const hc = (k, fk) => Agency.isHot(k) ? "fresh" : fk ? Agency.nw(fk) : "";
      const mgrCard = UI.lvCard(`${M ? "owned" : ""} ${hc("manager", "manager" + (M + 1))}`, `<canvas class="mgr" width="32" height="32"></canvas>`, MANAGER_NAME, "your manager", M, ML,
        UI.levels("mgr", MANAGER_LV.slice(1), M, mn ? Agency.btn("manager", mn.cost, mn.need) : ""), Agency.hotRib("manager", "manager" + (M + 1)));
      const card = (id, S) => {
        const on = Agency.has(id);
        let act = on ? `<span class="done-tag">✓ Running</span>` : Agency.btn("svc:" + id, S.cost, S.need);
        if (on && id === "lunch") act = `<button class="sv-tog ${sv.woltOff ? "" : "on"}" data-wolt><i></i>${sv.woltOff ? "Off" : "On"}</button>`;
        if (onPhone() && S.hit)          // a phone: the picture, the name, the one thing it gives you (big), the price. No paragraph.
          return `<div class="sv2 mini ${on ? "owned" : ""} ${hc("svc:" + id, id)}">${Agency.hotRib("svc:" + id, id)}<div class="sv-art">${Shop.ICONS[S.pic] ? Shop.icon(S.pic) : `<span>${S.icon}</span>`}</div><b>${S.name}</b>
            <div class="sv-hit"><em>${S.hit[0]}</em><small>${S.hit[1]}</small></div><div class="sv-act">${on && id !== "lunch" ? `<span class="done-tag">✓ On</span>` : act}</div></div>`;
        return `<div class="sv2 ${on ? "owned" : ""} ${hc("svc:" + id, id)}">${Agency.hotRib("svc:" + id, id)}<div class="sv-art"><span>${S.icon}</span></div><b>${S.name}</b><small>${S.desc}</small><div class="sv-act">${act}</div></div>`;
      };
      const track = (id, cls, art, title, sub) => {       // one of the upgrade tracks, as a card with its steps
        const st = Agency.trkSteps(id), L = Agency.trk(id), nx = st[L];
        const rows = st.map((x) => ({ text: x.text, cost: x.svc ? SERVICES[x.svc].cost : x.cost, need: x.svc ? SERVICES[x.svc].need : x.need }));
        const fk = nx && nx.svc ? nx.svc : "";
        return UI.lvCard(`${cls} ${L ? "owned" : ""} ${hc("trk:" + id, fk)}`, art, title, sub, L, st.length,
          UI.levels("trk:" + id, rows, L, nx ? Agency.btn(nx.svc ? "svc:" + nx.svc : "trk:" + id, rows[L].cost, rows[L].need) : ""), Agency.hotRib("trk:" + id, fk));
      };
      const bags = ["denibag", "midbag"].filter((id) => Agency.has(id));
      const foodCard = track("food", "anyw", Shop.icon("takeout"), "Food", Agency.auto("food") ? "you never get hungry" : "eat anywhere, then never hungry");
      const waterCard = track("water", "anyw", Shop.icon("i_jug"), "Water", Agency.auto("water") ? "you never get thirsty" : "free refills, then never thirsty");
      const restCard = track("rest", "chill", `<img class="bagpic" src="assets/props/${bags.length ? bags[bags.length - 1] : "denibag"}.png?v=2" alt="">`, "Energy", Agency.auto("rest") ? "you never get tired" : "chill spots, then never tired");
      const lobbyCard = track("lobby", "anyw", Shop.icon("people"), "Meeting Room", Agency.trk("lobby") ? `up to ${Agency.maxClients()} clients at once` : "more clients at once");
      const walkieCard = track("walkie", "anyw", Shop.icon("s_walkie"), "Walkie-talkie", "teammates' tasks from anywhere");
      const lockOn = Agency.has("lockedin"), LK = SERVICES.lockedin;
      const lockCard = UI.lvCard(`anyw ${lockOn ? "owned" : ""} ${hc("svc:lockedin", "lockedin")}`, Shop.icon("s_focus"), "Locked In", "never chase a teammate with a task", lockOn ? 1 : 0, 1,
        UI.levels("lockedin", [{ text: "Teammates at their desk", cost: LK.cost, need: LK.need }], lockOn ? 1 : 0, lockOn ? "" : Agency.btn("svc:lockedin", LK.cost, LK.need)), Agency.hotRib("svc:lockedin", "lockedin"));
      const clientsCard = (() => {                           // 🤝 clients: who walks in. One step per kind, and there's no going back
        const lp = Prog.levelPay(), own = sv.tiersOwned, nxI = own + 1, NX = TIERS[nxI], A = TIERS[sv.tier || 0];
        const est = (T) => bigMoney(Math.round(BASE_PAY[Math.max(2, T.minSteps)] * T.pay * lp / 5) * 5);
        const stepsOf = (T) => T.minSteps >= 3 ? (T.extra >= 1 ? "4 steps" : T.extra ? "3–4 steps" : "3 steps") : T.minSteps === 2 ? "2–3 steps" : "1–3 steps";
        const isNew = NX && (Fresh.has(`agency:services:tier${nxI}`) || Fresh.has(`agency:clients:${nxI}`));
        const rows = TIERS.map((T) => ({ text: onPhone() ? `${T.name} · ${est(T)} each` : `${T.name} · about ${est(T)} a project`, sub: `${stepsOf(T)}${T.drain > 1 ? " · less patient" : ""}${T.picky ? " · picky" : ""}`, cost: T.cost, need: T.need }));
        return UI.lvCard(`clients owned ${isNew || Agency.isHot("tier") ? "fresh" : ""}`, `<span>${A.icon}</span>`, "Clients", `${A.name} walk in`, own + 1, TIERS.length,
          UI.levels("tiers", rows, own + 1, NX ? Agency.btn("tier:" + nxI, NX.cost, NX.need) : ""), Agency.isHot("tier") ? Agency.hotRib("tier") : isNew ? `<span class="ribbon fresh">NEW</span>` : "");
      })();
      const SL = sv.shoes || 0, sx = SHOES_LV[SL + 1];                 // 👟 sneakers: every pair is faster than the one before
      const shoesCard = UI.lvCard(`shoes ${SL ? "owned" : ""} ${hc("shoes", "shoes")}`, `<span>👟</span>`, "Sneakers", SL ? `you walk ${Math.round(SHOES_LV[SL].sp * 100)}% faster` : "walk faster", SL, SHOES_LV.length - 1,
        UI.levels("shoes", SHOES_LV.slice(1).map((m) => ({ text: `${m.text} · +${Math.round(m.sp * 100)}%${onPhone() ? "" : " speed"}`, cost: m.cost, need: m.need })), SL, sx ? Agency.btn("shoes", sx.cost, sx.need) : "", { replace: true }), Agency.hotRib("shoes", "shoes"));
      const big = ["denibag", "midbag", "anywhere", "water", "walkie", "lockedin"];      // these have their own card above
      body.innerHTML = `${mgrCard}${clientsCard}${lobbyCard}${foodCard}${walkieCard}${shoesCard}${lockCard}
        <div class="sv2-grid">${Object.entries(SERVICES).filter(([id]) => !big.includes(id)).map(([id, S]) => card(id, S)).join("")}</div>`;
      const cv = body.querySelector(".mgr"), x = cv.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(G.img.mona, 8, 6, 32, 32, 0, 0, 32, 32);
      const row = body.querySelector(".mg2-steps.row1"), act = row && row.querySelector(".act");       // the clients row: the kind you take now, in the middle
      if (act) row.scrollLeft = act.offsetLeft - (row.clientWidth - act.offsetWidth) / 2;
      const tg = body.querySelector("[data-wolt]"); if (tg) tg.onclick = () => { Shop.woltToggle(); Agency.render(body); };
    }
    body.querySelectorAll("[data-up]").forEach((b) => b.onclick = () => Agency.buy(b.dataset.up));
  },
  buy(key) {
    const sv = G.save, pay = (c) => { if (sv.money < c) return false; sv.money -= c; sfx("coin"); return true; };
    const [kind, id] = key.split(":");
    if (kind === "crew") {
      const L = Agency.crew(id), nx = CREW[L + 1]; if (!nx || sv.level < (nx.need || 1) || !pay(nx.cost)) return;
      const say = Agency.crewNext(L + 1); Agency.setCrew(id, L + 1); sfx("done"); Agency.justUp = id;
      note(`⬆️ <b>${id}</b> is now ${CREW_RANK[L + 1]}: ${say.toLowerCase()}${CREW[L + 1].desk > CREW[L].desk ? `, and a new ${SETUPS[CREW[L + 1].desk].name}` : ""}!`);
    } else if (kind === "tier") {
      const i = +id; if (i !== sv.tiersOwned + 1 || !pay(TIERS[i].cost)) return;
      sv.tiersOwned = i; sv.tier = i; sfx("done"); note(`${TIERS[i].icon} <b>${TIERS[i].name}</b> unlocked! They'll start walking in.`);
    } else if (kind === "manager") {
      const nx = MANAGER_LV[sv.manager + 1]; if (!nx || !pay(nx.cost)) return;
      sv.manager++; sfx("done"); note(sv.manager === 1 ? `💼 You hired <b>${MANAGER_NAME}</b>! She'll greet clients for you.` : `💼 ${MANAGER_NAME} levelled up: ${nx.text.toLowerCase()}.`);
    } else if (kind === "shoes") {
      const nx = SHOES_LV[(sv.shoes || 0) + 1]; if (!nx || !pay(nx.cost)) return;
      sv.shoes = (sv.shoes || 0) + 1; sfx("done"); note(`👟 <b>${nx.text}</b> on! You walk ${Math.round(nx.sp * 100)}% faster.`);
    } else if (kind === "trk") {
      const nx = Agency.trkNext(id); if (!nx) return;
      if (nx.svc) return Agency.buy("svc:" + nx.svc);
      if (!pay(nx.cost)) return;
      sv.trk = sv.trk || {}; sv.trk[id] = (sv.trk[id] || 0) + 1; sfx("done"); note(`<b>${nx.text}</b> is on!`);
    } else if (kind === "svc") {
      if (!pay(SERVICES[id].cost)) return;
      sv.services[id] = true; sfx("done"); note(`${SERVICES[id].icon} <b>${SERVICES[id].name}</b> is active!`);
      if (id === "midbag") Bags.block();
      if (id === "lunch") { sv.woltOff = false; Shop.renderDock(); }
      if (id === "nona") { sv.cat = true; G.cat = G.cat || Shop.newCat(); }
      if (id === "overtime") { setDayEnd(); updateHUD(); }
    }
    Prog.ev("buy"); saveProgress(); updateHUD(); Agency.open();
  },
};
