// Office Days — progression: agency level & XP, ranks, perks, the Agency Road, daily quests,
// VIP / boss clients, Golden Hour, end-of-day grade and reward chests.
// Loaded after shop.js and before main.js; everything runs at runtime, so main's globals are available.
"use strict";

// ================================================================== perks (pick 1 of 3 at every level-up)
const PERKS = {
  espresso: { icon: "☕", name: "Double Shot",    desc: "Coffee gives +30 ⚡ instead of +15." },
  nap:      { icon: "🛋️", name: "Power Nap",      desc: "The couch recharges you twice as fast." },
  talker:   { icon: "💬", name: "Smooth Talker",  desc: "Every client pays +15%." },
  tips:     { icon: "🫶", name: "Tip Magnet",     desc: "Coffee tips are 50% bigger." },
  vibes:    { icon: "⏳", name: "Good Vibes",     desc: "Clients lose patience 25% slower." },
  stamina:  { icon: "🔋", name: "Stamina",        desc: "Your energy drains 20% slower." },
  steady:   { icon: "🎯", name: "Steady Hands",   desc: "+20% time in every mini-game." },
  lucky:    { icon: "🍀", name: "Lucky Break",    desc: "10% chance a task is an instant ★★★." },
  camel:    { icon: "🐫", name: "Camel",          desc: "Hydration drains 30% slower." },
  stomach:  { icon: "🍔", name: "Iron Stomach",   desc: "Hunger drains 25% slower." },
  feet:     { icon: "👟", name: "Fast Feet",      desc: "You walk 12% faster." },
  learner:  { icon: "📚", name: "Fast Learner",   desc: "+20% XP from everything." },
  team:     { icon: "🤝", name: "Team Player",    desc: "Helping a teammate gives you +6 ⚡." },
  haggler:  { icon: "🪙", name: "Haggler",        desc: "Everything at Zeko's is 15% cheaper." },
  early:    { icon: "🌅", name: "Early Bird",     desc: "The first client arrives right away and pays +25%." },
  overachiever: { icon: "📋", name: "Overachiever", desc: "One extra daily quest every day." },
  vipmag:   { icon: "🧲", name: "VIP Magnet",     desc: "VIP clients show up twice as often.", min: 3 },
};

// ================================================================== the Agency Road: a reward at every level
// gift: things for the office you get for free at that level (floor / wall / desk styles, wall art). See office.js
const ROAD = [
  null,
  { icon: "🏁", name: "Doors open", desc: "Your first day." },
  { icon: "💵", name: "$60 bonus", desc: "Cash from the bank.", money: 60, gift: [["art", "p_hustle"]] },
  { icon: "👑", name: "VIP clients", desc: "Golden clients pay ×2.", unlock: "vip", gift: [["wall", "navy"]] },
  { icon: "🎁", name: "Daily chest", desc: "A reward chest every evening.", unlock: "chest", gift: [["floor", "oak"]] },
  { icon: "💵", name: "$100 bonus", desc: "More cash from the bank.", money: 100, gift: [["art", "heart"]] },
  { icon: "🏢", name: "Boss clients", desc: "One big brand a day. Pays ×3.", unlock: "boss", gift: [["desk", "white"]] },
  { icon: "💵", name: "$150 bonus", desc: "Business is booming.", money: 150, gift: [["art", "dartboard"]] },
  { icon: "✨", name: "Golden Hour", desc: "Once a day, everyone pays ×2 for a minute.", unlock: "golden", gift: [["floor", "honey"]] },
  { icon: "💠", name: "Better chests", desc: "More rare loot in your chests.", unlock: "chest2", gift: [["art", "n_vibes"]] },
  { icon: "🏆", name: "Agency Trophy", desc: "A free trophy for the office.", decor: "trophy", unlock: "goldname", gift: [["floor", "terrazzo"]] },
  { icon: "🃏", name: "Double pick", desc: "Pick two perks.", extraPick: 1, gift: [["wall", "brick"]] },
  { icon: "🎲", name: "Rerolls", desc: "Reroll your perk choices.", unlock: "reroll", gift: [["art", "tv"]] },
  { icon: "💵", name: "$300 bonus", desc: "The bank loves you.", money: 300, gift: [["art", "star"]] },
  { icon: "📋", name: "Extra quest", desc: "A 4th quest every day.", unlock: "quest4", gift: [["floor", "grass"]] },
  { icon: "💎", name: "Diamond clients", desc: "Rare clients that pay ×4.", unlock: "diamond", gift: [["wall", "royal"]] },
  { icon: "💵", name: "$500 bonus", desc: "Big agency energy.", money: 500, gift: [["art", "logo"]] },
  { icon: "🃏", name: "Double pick", desc: "Pick two perks.", extraPick: 1, gift: [["desk", "gold"]] },
  { icon: "🎁", name: "Two chests", desc: "Two chests every evening.", unlock: "chest3", gift: [["floor", "carpet"]] },
  { icon: "💵", name: "$800 bonus", desc: "Almost legendary.", money: 800, gift: [["floor", "gold"]] },
  { icon: "🐐", name: "Office Legend", desc: "Every client pays +20%.", unlock: "legend", gift: [["wall", "gold"], ["art", "crown"]] },
];
const ROAD_MAX = ROAD.length - 1;
const ROAD_ZONES = [
  { from: 1,  to: 5,  key: "garage",   icon: "🏚️", name: "The Garage",   tag: "Two desks, a kettle and a dream." },
  { from: 6,  to: 10, key: "office",   icon: "🏢", name: "First Office", tag: "Real chairs. Real clients. Real plants." },
  { from: 11, to: 15, key: "downtown", icon: "🌆", name: "Downtown",     tag: "Your logo is on a building now." },
  { from: 16, to: 20, key: "top",      icon: "🌃", name: "The Top",      tag: "Neon lights, big names, bigger cheques." },
];
const zoneOf = (lv) => ROAD_ZONES.find((z) => Math.min(lv, ROAD_MAX) <= z.to);
const LEVEL_PAY = 0.03;                       // every level: +3% pay, forever

// ================================================================== daily quests (always doable on the day they're given)
const QUESTS = [
  { ev: "task3",   n: [2, 3],   text: "Get ★★★ on {n} tasks",            xp: 60, cash: 25 },
  { ev: "deliver", n: [2, 3],   text: "Deliver {n} projects",             xp: 50, cash: 30 },
  { ev: "happy",   n: [1, 2],   text: "Deliver {n} with their ☕ over half", xp: 60, cash: 30 },
  { ev: "topup",   n: [1, 2],   text: "Top up a client's coffee {n}×",    xp: 35, cash: 15 },
  { ev: "help",    n: [2, 3],   text: "Help {n} different teammates",     xp: 50, cash: 20, needs: () => G.save.day >= 2 },
  { ev: "coffee",  n: [2],      text: "Drink {n} coffees",                xp: 30, cash: 10 },
  { ev: "water",   n: [2, 3],   text: "Drink water {n}×",                 xp: 30, cash: 10 },
  { ev: "pong",    n: [1],      text: "Play a game of ping pong",         xp: 40, cash: 15 },
  { ev: "pet",     n: [2],      text: "Pet Nona {n}×",                    xp: 30, cash: 10, needs: () => !!G.cat },
  { ev: "lunch",   n: [1],      text: "Eat lunch with the team",          xp: 40, cash: 15, needs: () => Shop.unlocked() },
  { ev: "earn",    n: [0],      text: "Earn ${n} today",                  xp: 60, cash: 0, max: true },
  { ev: "buy",     n: [1],      text: "Buy something at Zeko's",          xp: 30, cash: 10, needs: () => Shop.unlocked() },
  { ev: "vip",     n: [1],      text: "Deliver to a 👑 VIP",              xp: 80, cash: 40, needs: () => Prog.unlocked("vip") },
  { ev: "wc",      n: [1],      text: "Take a bathroom break",            xp: 25, cash: 5 },
];
const QUEST_ICON = { task3: "⭐", deliver: "📦", happy: "☕", topup: "🫖", help: "🤝", coffee: "☕", water: "💧", pong: "🏓",
  pet: "🐈", lunch: "🍕", earn: "💰", buy: "🛒", vip: "👑", wc: "🚽" };

const Prog = {
  picking: false,
  get queue() { const sv = G.save; return sv ? (sv.lvQueue = sv.lvQueue || []) : []; },      // level-ups waiting to be shown (saved, so closing the game never loses one)

  // ---------------------------------------------------------------- save defaults
  init() {
    const sv = G.save;
    if (typeof sv.level !== "number") {               // older saves: start at level 1 and earn back XP for the clients already done
      sv.level = 1; sv.xp = 0; sv.perks = {}; sv.picks = 0;
      if (sv.clientsTotal) Prog.addXP(sv.clientsTotal * 40, true);
    }
    sv.perks = sv.perks || {}; sv.picks = sv.picks || 0;
  },
  has(id) { return !!(G.save && G.save.perks && G.save.perks[id]); },
  levelOf(key) { return ROAD.findIndex((r) => r && r.unlock === key); },
  unlocked(key) { const L = Prog.levelOf(key); return L > 0 && G.save.level >= L; },
  need(L) { return 250 + 200 * (L - 1); },
  levelPay(L = G.save.level) { return 1 + LEVEL_PAY * (L - 1); },

  // ---------------------------------------------------------------- XP & levels
  addXP(n, quiet) {
    const sv = G.save; if (!sv || n <= 0) return 0;
    const got = Math.round(n * (Prog.has("learner") ? 1.2 : 1) * Boost.mult("xp"));
    sv.xp += got; if (G.today) G.today.xp = (G.today.xp || 0) + got;
    while (sv.xp >= Prog.need(sv.level)) { sv.xp -= Prog.need(sv.level); sv.level++; Prog.queue.push(sv.level); }
    if (!quiet && G.player && G.state === "play") floatText(G.player.x + 40, G.player.y - 250, `+${got} XP`, "#c9a7ff");
    Prog.renderHUD();
    return got;
  },
  // called every frame from main's update (only while you can move around)
  update(dt) {
    const t = G.today; if (!t) return;
    Prog.picking = false;                               // this only runs with no window open, so nothing is being picked
    if (Prog.queue.length && !Prog.picking && !G.busy && !G.eating && !G.placing) { Prog.levelUp(Prog.queue.shift()); return; }
    if (G.save.picks > 0 && !Prog.picking && !G.busy && !G.eating) { Prog.pickPerk(); return; }
    if (Prog.unlocked("golden") && t.goldenAt && !t.goldenDone && G.clock >= t.goldenAt) {   // ✨ Golden Hour
      t.goldenDone = true; G.goldenUntil = G.time + 60; sfx("done");
      toast("✨ <b>Golden Hour!</b> Every delivery pays ×2 for the next minute.");
    }
  },
  golden() { return G.goldenUntil && G.time < G.goldenUntil; },

  // the big moment: new rank, the road reward, +3% pay forever, sometimes a whole new chapter
  levelUp(L) {
    const r = ROAD[L] || { icon: "💵", name: "$200 bonus", desc: "Past the end of the road: cash every level.", money: 200 };
    const sv = G.save, z = zoneOf(L), newZone = L <= ROAD_MAX && z.from === L && L > 1;
    if (r.money) sv.money += r.money;
    if (r.decor) { sv.decorBag[r.decor] = (sv.decorBag[r.decor] || 0) + 1; Fresh.add("office:decor:" + r.decor); }
    Office.unlockAt(L); Agency.unlockAt(L);
    sv.picks += 1 + (r.extraPick || 0); saveProgress(); Shop.renderDock();
    Prog.picking = true; sfx("done");
    const gs = L <= ROAD_MAX ? Office.gifts(L) : []; if (L <= ROAD_MAX) Office.giveLevel(L);
    const giftRows = gs.map(([k, id]) => `<div class="lv-reward gift"><span class="lr-ic"><img src="${Office.pic(k, id)}" alt=""></span><div><b>${Office.def(k, id).name}</b><small>New ${STYLE_WORD[k]}${k === "art" ? " · hang it from Office" : ""}</small></div>${k === "art" ? "" : `<button class="suse" data-use="${k}:${id}">Use now</button>`}</div>`).join("");
    const card = showModal(`<div class="lvlup"><div class="lu-rays"></div><div class="confetti">${Array.from({ length: 40 }, (_, i) =>
        `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.7}s;background:${["#f2a65a", "#7cc6a6", "#f08fb0", "#c9a7ff", "#ffe08a"][i % 5]}"></i>`).join("")}</div>
      <div class="lv-badge"><b>${L}</b></div>
      <h3>Level up!</h3>
      <div class="lu-rank">New rank · <b>${rankOf(L)}</b><i>+3% pay</i></div>
      <div class="lu-list">
        ${newZone ? `<div class="lv-reward chapter"><span class="lr-ic">${z.icon}</span><div><b>New chapter: ${z.name}</b><small>${z.tag}</small></div></div>` : ""}
        ${giftRows}
        <div class="lv-reward"><span class="lr-ic">${r.icon}</span><div><b>${r.name}</b><small>${r.desc}</small></div></div>
      </div>
      <div class="actions" style="justify-content:center"><button class="btn green big">${sv.picks > 0 && Prog.perkChoices().length ? "Continue ▶" : "Nice!"}</button></div></div>`);
    card.querySelectorAll("[data-use]").forEach((u) => u.onclick = () => {     // put the new floor / paint / desks on right away: the office changes behind the card
      const [k, id] = u.dataset.use.split(":"); G.save.style[k] = id; saveProgress(); Office.apply(); sfx("ok"); u.outerHTML = `<span class="done-tag">✓ In use</span>`;
    });
    $("#modal-card").classList.add("glowbox");
    let k = 0; const iv = setInterval(() => { if (++k > 3) clearInterval(iv); sfx(k % 2 ? "coin" : "tick"); }, 140);
    card.querySelector(".actions button").onclick = () => { sfx("pop"); $("#modal-card").classList.remove("glowbox"); closeModal(); Prog.picking = false; };
  },
  perkChoices() { return Object.keys(PERKS).filter((id) => !Prog.has(id) && (!PERKS[id].min || G.save.level >= PERKS[id].min)); },
  pickPerk(rerolled) {
    const sv = G.save, pool = Prog.perkChoices();
    if (!pool.length) { sv.picks = 0; sv.money += 250; toast("🃏 You own every perk! +$250 instead."); saveProgress(); return; }
    Prog.picking = true;
    const three = shuffle(pool).slice(0, 3);
    const canReroll = Prog.unlocked("reroll") && !rerolled && pool.length > 3;
    const card = showModal(`<div class="perkpick"><h3>🃏 Choose a perk</h3><p class="soft">Pick 1 of these 3. It's yours for good.${sv.picks > 1 ? ` (${sv.picks} picks left)` : ""}</p>
      <div class="perks">${three.map((id) => `<button class="perk" data-p="${id}"><span class="pk-ic">${PERKS[id].icon}</span><b>${PERKS[id].name}</b><small>${PERKS[id].desc}</small><em>Choose</em></button>`).join("")}</div>
      ${canReroll ? `<div class="actions" style="justify-content:center"><button class="btn secondary" id="pk-roll">🎲 Reroll</button></div>` : ""}</div>`);
    card.querySelectorAll(".perk").forEach((b) => b.onclick = () => {
      sv.perks[b.dataset.p] = true; sv.picks--; sfx("done"); closeModal(); Prog.picking = false; saveProgress(); Shop.renderDock();
      toast(`${PERKS[b.dataset.p].icon} <b>${PERKS[b.dataset.p].name}</b> unlocked!`);
    });
    const rr = card.querySelector("#pk-roll"); if (rr) rr.onclick = () => { sfx("pop"); closeModal(); Prog.pickPerk(true); };
  },

  // ---------------------------------------------------------------- multipliers used around the game
  coffeeEnergy() { return Prog.has("espresso") ? 30 : 15; },
  napMult() { return Prog.has("nap") ? 2 : 1; },
  energyDrain() { return Prog.has("stamina") ? 0.8 : 1; },
  waterDrain() { return Prog.has("camel") ? 0.7 : 1; },
  hungerDrain() { return Prog.has("stomach") ? 0.75 : 1; },
  speed() { return Prog.has("feet") ? 1.12 : 1; },
  timeMult() { return Prog.has("steady") ? 1.2 : 1; },
  tipMult() { return Prog.has("tips") ? 1.5 : 1; },
  cost(p) { return Prog.has("haggler") ? Math.round(p * 0.85) : p; },
  drainMult(c) { return Agency.drain(c) * (Prog.has("vibes") ? 0.75 : 1) * (c && (c.vip || c.diamond) ? 1.3 : 1) * (c && c.boss ? 0.8 : 1) / Boost.mult("calm"); },
  lucky() { return Prog.has("lucky") && Math.random() < 0.1; },
  payParts(c) {                                   // [label, multiplier] for each bonus on this delivery
    const parts = [];
    if (c.diamond) parts.push(["💎 Diamond ×4", 4]); else if (c.boss) parts.push(["🏢 Boss ×3", 3]); else if (c.vip) parts.push(["👑 VIP ×2", 2]);
    if (c.tier) parts.push([`${TIERS[c.tier].icon} ${TIERS[c.tier].name}`, 1]);
    const lp = Prog.levelPay(); if (lp > 1) parts.push([`🏷️ Rank +${Math.round((lp - 1) * 100)}%`, lp]);
    const vb = Shop.vibe(); if (vb > 0) parts.push([`🪴 Office vibe +${Math.round(vb * 100)}%`, 1 + vb]);
    const tb = Agency.teamBonus(c.proj); if (tb > 1) parts.push([`⬆️ Team +${Math.round((tb - 1) * 100)}%`, tb]);
    const sb = Luxe.setupBonus(c.proj); if (sb > 1) parts.push([`🖥️ Desks +${Math.round((sb - 1) * 100)}%`, sb]);
    const lx = Boost.mult("pay"); if (lx > 1) parts.push([`💎 Luxe +${Math.round((lx - 1) * 100)}%`, lx]);
    if (Prog.golden()) parts.push(["✨ Golden Hour ×2", 2]);
    if (Prog.has("talker")) parts.push(["💬 +15%", 1.15]);
    if (c.early) parts.push(["🌅 +25%", 1.25]);
    if (Prog.unlocked("legend")) parts.push(["🐐 +20%", 1.2]);
    return parts;
  },
  payMult(c) { return Prog.payParts(c).reduce((m, [, x]) => m * x, 1); },

  // ---------------------------------------------------------------- day start: quests, golden hour, early bird
  startDay() {
    const t = G.today;
    t.xp = t.xp || 0; t.helpedSet = t.helpedSet || {}; t.stormed = t.stormed || 0;
    if (t.lvStart == null) { t.lvStart = G.save.level; t.xpStart = G.save.xp; }
    if (!t.quests) t.quests = Prog.makeQuests();
    t.quests = t.quests.filter((q) => q.ev !== "streak");            // streaks are gone; drop the old quest from a saved day
    if (Prog.unlocked("golden") && !t.goldenAt) t.goldenAt = Math.round(rand(11 * 60, 15 * 60));
    G.goldenUntil = 0;
    if (Prog.has("early") && !t.clients && !t.earlyUsed) { t.earlyUsed = true; G.earlyNext = true; G.nextSpawn = DAY_START + 2; }
    Prog.renderHUD();
  },
  // what a normal day pays, so "earn $X" is always reachable
  expectedDay() {
    const sv = G.save, per = (sv.clientsTotal >= 2 ? 62 : 46) * Agency.tier().pay * Prog.levelPay();
    return per * dayGoal(sv.day);
  },
  makeQuests() {
    const sv = G.save, goal = dayGoal(sv.day);
    const count = 3 + (Prog.unlocked("quest4") ? 1 : 0) + (Prog.has("overachiever") ? 1 : 0);
    const pool = shuffle(QUESTS.filter((q) => !q.needs || q.needs()));
    return pool.slice(0, count).map((q) => {
      let n = pick(q.n);
      if (q.ev === "earn") n = Math.max(40, Math.round(Prog.expectedDay() * 0.5 / 10) * 10);        // half of a normal day
      if (q.ev === "deliver") n = Math.min(n, goal);
      if (q.ev === "help") n = Math.min(n, sv.day <= 2 ? 2 : 3);
      if (q.ev === "happy") n = Math.min(n, goal);
      if (q.ev === "vip") G.today.vipOwed = true;                                                     // a VIP is guaranteed to walk in
      return { ev: q.ev, n, have: 0, max: !!q.max, text: q.text.replace("{n}", n), xp: q.xp, cash: q.cash, done: false };
    });
  },
  questReward(q) { return `+${q.xp} XP${q.cash ? ` · ${money(q.cash)}` : ""}`; },
  // something happened: move quests along
  ev(type, amount = 1) {
    const t = G.today; if (!t || !t.quests) return;
    let changed = false;
    for (const q of t.quests) {
      if (q.done || q.ev !== type) continue;
      q.have = q.max ? Math.max(q.have, amount) : q.have + amount; changed = true;
      if (q.have >= q.n) {
        q.done = true; q.have = q.n; q.claimed = false; sfx("done");
        toast(`✅ Goal done: <b>${q.text}</b> · claim it in 📋 Jobs`);
        Shop.renderDock();
      }
    }
    if (changed) { Prog.renderQuests(true); saveProgress(); }
  },
  claimable(q) { return q.done && q.claimed === false; },              // older saves: done meant already paid
  claimQuest(i) {
    const t = G.today, q = t.quests && t.quests[i]; if (!q || !Prog.claimable(q)) return;
    q.claimed = true; G.save.money += q.cash || 0; sfx("coin"); Prog.addXP(q.xp, true);
    toast(`✅ <b>${q.text}</b> · ${Prog.questReward(q)}`);
    if (t.quests.every((x) => x.done && x.claimed !== false) && !t.allQuests) {
      t.allQuests = true; Prog.addXP(100, true);
      setTimeout(() => { sfx("done"); toast("🎉 <b>All of today's goals done!</b> +100 XP bonus"); }, 900);
    }
    updateHUD(); saveProgress(); Shop.renderDock();
  },
  claimLeft() {                         // the day is over: anything you forgot to claim is paid out, never lost
    const t = G.today; if (!t || !t.quests) return;
    t.quests.forEach((q, i) => { if (Prog.claimable(q)) Prog.claimQuest(i); });
  },

  // ---------------------------------------------------------------- hooks from main.js
  // returns what the task gave you, for the result screen
  onTask(st, who, own, auto) {
    const t = G.today, me = G.save.char;
    if (st === 3) Prog.ev("task3");
    const xp = Prog.addXP(st * 10, !auto ? true : false);
    if (who !== me && !auto) {
      if (!t.helpedSet[who]) { t.helpedSet[who] = true; Prog.ev("help"); }
      if (Prog.has("team")) G.energy = Math.min(100, G.energy + 6);
    }
    Prog.renderHUD();
    return { xp };
  },
  onDeliver(c, total, st) {
    const t = G.today;
    Prog.addXP((25 + st * 10) * (c.diamond ? 3 : c.boss ? 2.5 : c.vip ? 2 : 1));
    Prog.ev("deliver"); Prog.ev("earn", t.earned);
    if (c.coffee >= 50) Prog.ev("happy");
    if (c.vip || c.boss || c.diamond) Prog.ev("vip");
  },
  onStorm() { const t = G.today; t.stormed = (t.stormed || 0) + 1; Prog.renderHUD(); },
  // a new client walks in: maybe a VIP, a diamond, or today's boss
  dressClient(c, proj) {
    const t = G.today, last = t.clients + G.projects.length >= dayGoal(G.save.day);   // (proj already counted in G.projects)
    if (G.earlyNext) { G.earlyNext = false; c.early = true; }
    if (Prog.unlocked("boss") && !t.bossDone && last && G.save.day >= 2) {
      t.bossDone = true; c.boss = true; t.vipOwed = false;
      const extra = pick(["post", "spot", "video"]);
      proj.stages.push([{ game: extra, who: assignWho(extra), done: false, score: 0 }]);
      proj.title = "Big launch"; proj.persona = "chill"; proj.base = Math.max(proj.base, BASE_PAY[3]) * 1.4;
      return toast(`🏢 <b>Boss client!</b> ${c.name} from ${proj.brief.business} wants a big launch. Pays ×3.`);
    }
    const r = Math.random(), vipOdds = 0.18 * (Prog.has("vipmag") ? 2 : 1) * Boost.mult("vip");
    if (Prog.unlocked("diamond") && r < 0.05) { c.diamond = true; t.vipOwed = false; return toast(`💎 <b>Diamond client!</b> ${c.name} pays ×4. Don't keep them waiting!`); }
    if (Prog.unlocked("vip") && (r < vipOdds || t.vipOwed)) { c.vip = true; t.vipOwed = false; return toast(`👑 <b>VIP client!</b> ${c.name} pays ×2, but they're impatient.`); }
    return null;
  },
  tag(c) { return c.diamond ? "💎 " : c.boss ? "🏢 " : c.vip ? "👑 " : ""; },

  // ---------------------------------------------------------------- HUD: player card (portrait + level ring), golden hour, quests
  renderHUD() {
    const sv = G.save; if (!sv || !$("#hud-lv")) return;
    const need = Prog.need(sv.level), face = $("#hud-face"), src = G.img[sv.char] ? portraitURL(sv.char) : "";
    $("#hud-lv").textContent = sv.level;
    $("#hud-ring").style.setProperty("--p", Math.min(100, sv.xp / need * 100) + "%");
    if (src && face.getAttribute("src") !== src) face.src = src;
    $("#hud-rank").textContent = rankOf(sv.level);
    $("#hud-xptxt").textContent = `${sv.xp}/${need} XP`;
    const nx = ROAD[sv.level + 1];
    const ng = nx && Office.data ? Office.gifts(sv.level + 1)[0] : null, nh = !nx ? "" : ng ? `Next: <img src="${Office.pic(ng[0], ng[1])}" alt=""> ${Office.def(ng[0], ng[1]).name}` : `Next: ${nx.icon} ${nx.name}`;
    if (Prog.nextHtml !== nh) { Prog.nextHtml = nh; $("#hud-next").innerHTML = nh; }       // the thing you're working towards, always in sight
    const g = $("#hud-golden");
    if (g) { const on = Prog.golden(); g.hidden = !on; if (on) g.textContent = `✨ ${Math.ceil(G.goldenUntil - G.time)}s`; }
    Prog.renderQuests();
  },
  renderQuests(flash) {
    const el = $("#quests"), t = G.today; if (!el || !t || !t.quests) return;
    const left = t.quests.filter((q) => !q.done).length;
    const html = `<div class="q-head"><span>📋 Today's quests</span><b>${t.quests.length - left}/${t.quests.length}</b></div>` + t.quests.map((q) =>
      `<div class="q ${q.done ? "done" : ""}"><span class="q-ic">${q.done ? "✅" : QUEST_ICON[q.ev] || "•"}</span>
        <span class="q-txt">${q.text}<small>${q.done ? "Done!" : "🎁 " + Prog.questReward(q)}</small></span>
        ${q.done ? "" : `<span class="q-n">${q.ev === "earn" ? money(q.have) : q.have}/${q.ev === "earn" ? money(q.n) : q.n}</span>`}</div>`).join("") +
      (left ? `<div class="q-foot">Finish them all: +100 XP</div>` : `<div class="q-foot ok">All done! 🎉</div>`);
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; if (flash) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); } }
    const bd = $("#btn-quests .qbadge");                        // the dock button shows how many are done
    if (bd) { bd.textContent = `${t.quests.length - left}/${t.quests.length}`; bd.classList.toggle("all", !left); }
  },

  // ---------------------------------------------------------------- the road: a full-screen pixel-art map, garages at the bottom, the golden HQ at the top
  load(jobs) {
    jobs.push(fetch("assets/road.json").then((r) => r.json()).then((d) => { Prog.road = d; }));
    jobs.push(loadImg("assets/road.png"));               // warmed up so the map never pops in
  },
  stopPic(lv) { const g = Office.gifts(lv)[0]; return g ? `<span class="gift ${g[0]}"><img src="${Office.pic(g[0], g[1])}" alt=""></span>` : `<span>${ROAD[lv].icon}</span>`; },
  closeRoad() { const el = $("#roadmap"); if (el) el.remove(); G.modal = false; G.keys = {}; UI.onEsc = null; },
  openRoad() {
    if ($("#roadmap") || !Prog.road) return;
    const sv = G.save, L = sv.level, at = Math.min(L, ROAD_MAX), need = Prog.need(L), R = Prog.road;
    const state = (lv) => lv < at ? "done" : lv === at ? "now" : lv === at + 1 ? "next" : "locked";
    const stops = R.stops.map(([x, y], i) => {
      const lv = i + 1, st = state(lv);
      return `<button class="rm-stop ${st}" data-lv="${lv}" style="left:${x * 100}%;top:${y * 100}%">${Prog.stopPic(lv)}<b>${lv}</b>${st === "done" ? "<i>✓</i>" : st === "locked" ? "<i>🔒</i>" : ""}</button>`;
    }).join("");
    const signs = ROAD_ZONES.map((z, i) => {                  // one signpost per chapter, at the edge of the map
      const [x, y] = R.stops[z.from - 1], open = L >= z.from;
      return `<div class="rm-sign ${open ? "" : "ahead"}" style="top:${y * 100}%;${x > 0.5 ? "left:3%" : "right:3%"}"><small>${open ? "CHAPTER " + (i + 1) : "🔒 LEVEL " + z.from}</small><b>${z.icon} ${z.name}</b></div>`;
    }).join("");
    const zone = zoneOf(at);                                   // chapters you haven't reached yet are a little dimmer
    const fogTo = zone.to < ROAD_MAX ? (R.stops[zone.to - 1][1] + R.stops[zone.to][1]) / 2 : 0;
    const trail = R.path.slice(0, R.cuts[at - 1] + 1).map(([x, y]) => `${Math.round(x * R.w)},${Math.round(y * R.h)}`).join(" ");
    const ov = document.createElement("div"); ov.id = "roadmap";
    ov.innerHTML = `
      <div class="rm-scroll"><div class="rm-map" style="aspect-ratio:${R.w}/${R.h}">
        <svg class="rm-trail" viewBox="0 0 ${R.w} ${R.h}" preserveAspectRatio="none"><polyline class="t-glow" points="${trail}"/><polyline class="t-dots" points="${trail}"/></svg>
        <div class="rm-fog" style="height:${fogTo * 100}%"></div>
        ${signs}${stops}
        <div class="rm-tip" hidden></div>
      </div></div>
      <header class="rm-top"><button class="rm-back" title="Back (Esc)">◀ Back</button><h2>Agency Road</h2></header>
      <button class="rm-find" title="Back to where you are">📍</button>`;
    document.body.appendChild(ov); G.modal = true; G.keys = {}; UI.onEsc = () => Prog.closeRoad();
    const map = ov.querySelector(".rm-map"), sc = ov.querySelector(".rm-scroll"), tip = ov.querySelector(".rm-tip");
    const here = map.querySelector(".rm-stop.now");
    if (here) {                                                     // you, standing on your stop
      const me = document.createElement("canvas"); me.width = 48; me.height = 64; me.className = "rm-you";
      const mx = me.getContext("2d"); mx.imageSmoothingEnabled = false; mx.drawImage(G.img[sv.char], 0, 0, 48, 64, 0, 0, 48, 64);
      me.style.left = here.style.left; me.style.top = here.style.top; map.insertBefore(me, tip);
    }
    const show = (lv) => {                                          // a small card right next to the stop: what this level gives you
      const r = ROAD[lv], st = state(lv), [x, y] = R.stops[lv - 1];
      map.querySelectorAll(".rm-stop").forEach((b) => b.classList.toggle("sel", +b.dataset.lv === lv));
      tip.className = `rm-tip ${st} ${x > 0.5 ? "left" : "right"}`; tip.hidden = false; tip.dataset.lv = lv;
      tip.style.left = x * 100 + "%"; tip.style.top = y * 100 + "%";
      const gs = Office.gifts(lv), g = gs[0];                         // the thing first; what else the level brings in one short line
      const more = g ? [...gs.slice(1).map(([k, id]) => Office.def(k, id).name), r.name].join(" · ") : "";
      tip.innerHTML = `<small>Level ${lv}</small>${g ? `<div class="rt-pic"><img src="${Office.pic(g[0], g[1])}" alt=""></div>` : ""}<b>${g ? Office.def(g[0], g[1]).name : r.name}</b><p>${g ? `New ${STYLE_WORD[g[0]]} · + ${more}` : r.desc}</p>
        <em>${st === "done" ? "✓ Yours" : st === "now" ? "✓ Just unlocked" : st === "next" ? `${Math.max(0, need - sv.xp)} XP to go` : `🔒 Reach level ${lv}`}</em>`;
    };
    const center = (smooth) => { const y = R.stops[at - 1][1] * map.offsetHeight + map.offsetTop; sc.scrollTo({ top: y - sc.clientHeight * 0.6, behavior: smooth ? "smooth" : "auto" }); };
    let drag = null, moved = 0;                                     // drag the map like a map
    sc.onpointerdown = (e) => { if (e.button === 0) { drag = { y: e.clientY, top: sc.scrollTop }; moved = 0; } };
    sc.onpointermove = (e) => { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientY - drag.y)); if (moved > 6) { sc.scrollTop = drag.top - (e.clientY - drag.y); sc.classList.add("drag"); } };
    sc.onpointerup = sc.onpointerleave = () => { drag = null; sc.classList.remove("drag"); };
    map.querySelectorAll(".rm-stop").forEach((b) => b.onclick = (e) => {
      e.stopPropagation(); if (moved > 6) return; sfx("pop");
      if (!tip.hidden && +tip.dataset.lv === +b.dataset.lv) { tip.hidden = true; b.classList.remove("sel"); } else show(+b.dataset.lv);
    });
    map.onclick = () => { if (moved > 6) return; tip.hidden = true; map.querySelectorAll(".rm-stop.sel").forEach((b) => b.classList.remove("sel")); };
    const first = Math.min(at + 1, ROAD_MAX);                       // open on the thing you're working towards
    show(first);
    ov.querySelector(".rm-back").onclick = () => { sfx("pop"); Prog.closeRoad(); };
    ov.querySelector(".rm-find").onclick = () => { sfx("pop"); center(true); show(first); };
    center(false); requestAnimationFrame(() => center(false));
  },

  // ---------------------------------------------------------------- end of day: grade, then chests
  grade() {
    const t = G.today, avg = t.tasks ? t.stars / t.tasks : 0, qs = t.quests || [];
    const score = (avg / 3) * 0.45 + (qs.length ? qs.filter((q) => q.done).length / qs.length : 0) * 0.25
      + Math.min(1, t.clients / dayGoal(G.save.day)) * 0.2 + (t.stormed ? 0 : 0.1);
    const g = score >= 0.9 ? "S" : score >= 0.75 ? "A" : score >= 0.55 ? "B" : score >= 0.35 ? "C" : "D";
    return { g, xp: { S: 120, A: 70, B: 35, C: 10, D: 0 }[g], word: { S: "Superb!", A: "Great day", B: "Good day", C: "Okay day", D: "Rough day" }[g] };
  },
  chests() { return Prog.unlocked("chest3") ? 2 : Prog.unlocked("chest") ? 1 : 0; },
  async openChests(n, host) { for (let i = 0; i < n; i++) await Prog.openChest(i, n, host); },
  rollLoot() {
    const better = Prog.unlocked("chest2"), r = Math.random(), sv = G.save, day = sv.day;
    const w = better ? [0.45, 0.33, 0.16] : [0.55, 0.3, 0.12];
    if (r < w[0]) { const m = Math.round(rand(30, 70) * (1 + 0.1 * day)); return { rar: "common", icon: "💵", text: `$${m}`, apply: () => { sv.money += m; } }; }
    if (r < w[0] + w[1]) {
      if (Math.random() < 0.5) return { rar: "rare", icon: "⭐", text: "+120 XP", apply: () => Prog.addXP(120, true) };
      const d = pick(Shop.data.decor);
      return { rar: "rare", icon: `<img src="${Shop.img[d.id].src}">`, text: `Free ${d.name}`, apply: () => { sv.decorBag[d.id] = (sv.decorBag[d.id] || 0) + 1; Fresh.add("office:decor:" + d.id); Shop.renderDock(); } };
    }
    if (r < w[0] + w[1] + w[2]) { const m = Math.round(rand(150, 250) * (1 + 0.05 * day)); return { rar: "epic", icon: "💰", text: `$${m} + 100 XP`, apply: () => { sv.money += m; Prog.addXP(100, true); } }; }
    if (Prog.perkChoices().length) return { rar: "legendary", icon: "🃏", text: "A free perk pick!", apply: () => { sv.picks++; } };
    return { rar: "legendary", icon: "💎", text: "$600", apply: () => { sv.money += 600; } };
  },
  // host: an element to draw the chest into (the day-end screen); without it, a normal popup
  openChest(i, n, host) {
    return new Promise((resolve) => {
      const loot = Prog.rollLoot();
      const html = `<div class="chest"><h3>${n > 1 ? `Daily chest ${i + 1}/${n}` : "Your daily chest"}</h3>
        <button class="chest-box" title="Open">🎁</button><p class="soft">Tap the chest to open it</p></div>`;
      const card = host || showModal(html); if (host) host.innerHTML = html;
      const box = card.querySelector(".chest-box");
      box.onclick = () => {
        box.disabled = true; box.classList.add("shake"); sfx("tick");
        setTimeout(() => {
          loot.apply(); writeSave(); sfx(loot.rar === "legendary" || loot.rar === "epic" ? "done" : "coin");   // between days: don't re-save yesterday
          card.innerHTML = `<div class="chest open r-${loot.rar}"><div class="loot-burst"></div><div class="loot-rar">${loot.rar}</div>
            <div class="loot-ic">${loot.icon}</div><div class="loot-txt">${loot.text}</div>
            <div class="actions" style="justify-content:center"><button class="btn green big">${i + 1 < n ? "Next chest 🎁" : "Nice!"}</button></div></div>`;
          card.querySelector(".actions button").onclick = () => { sfx("pop"); if (!host) closeModal(); resolve(); };
        }, 900);
      };
    });
  },
};
