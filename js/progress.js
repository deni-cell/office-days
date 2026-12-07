// Office Days — progression: agency level & XP, ranks, perks, the Agency Road, daily quests,
// VIP / boss clients, Golden Hour, end-of-day grade and reward chests.
// Loaded after shop.js and before main.js; everything runs at runtime, so main's globals are available.
"use strict";

// ================================================================== perks (pick 1 of 3 at every level-up)
// old: true = not offered any more (they were about comfort, not money). If you already own one it still works.
const PERKS = {
  rush:     { icon: "⚡", name: "Rush Fee",       desc: "Deliver while they still have half their coffee: +20% pay." },
  whale:    { icon: "🐋", name: "Whale Hunter",   desc: "VIP, Boss and Diamond clients pay +25%." },
  jackpot:  { icon: "🎰", name: "Jackpot",        desc: "1 in 10 clients pays ×3." },
  cheque:   { icon: "🧾", name: "Bonus Cheque",   desc: "Every evening: +10% of what you earned that day." },
  interest: { icon: "🏦", name: "Interest",       desc: "Every evening: +5% of your money." },
  night:    { icon: "🌙", name: "Night Shift",    desc: "Your Money Printer runs 50% faster." },
  espresso: { icon: "☕", name: "Double Shot",    desc: "Coffee speed boosts last twice as long.", old: true },
  nap:      { icon: "🛋️", name: "Power Nap",      desc: "Retired: there's no resting any more.", old: true },
  talker:   { icon: "💬", name: "Smooth Talker",  desc: "Every client pays +15%." },
  tips:     { icon: "🫶", name: "Tip Magnet",     desc: "Coffee tips are 50% bigger." },
  vibes:    { icon: "⏳", name: "Good Vibes",     desc: "Clients lose patience 25% slower." },
  stamina:  { icon: "🔋", name: "Stamina",        desc: "Retired: there's no energy any more.", old: true },
  steady:   { icon: "🎯", name: "Steady Hands",   desc: "+20% time in every mini-game.", old: true },
  lucky:    { icon: "🍀", name: "Lucky Break",    desc: "10% chance a task is an instant ★★★." },
  camel:    { icon: "🐫", name: "Camel",          desc: "Retired: there's no thirst any more.", old: true },
  stomach:  { icon: "🍔", name: "Iron Stomach",   desc: "Hunger drains 25% slower.", old: true },
  feet:     { icon: "👟", name: "Fast Feet",      desc: "You walk 12% faster." },
  learner:  { icon: "📚", name: "Fast Learner",   desc: "+20% XP from everything." },
  team:     { icon: "🤝", name: "Team Player",    desc: "Helping a teammate gives you a short speed boost.", old: true },
  haggler:  { icon: "🪙", name: "Haggler",        desc: "Everything at Zeko's is 15% cheaper." },
  early:    { icon: "🌅", name: "Early Bird",     desc: "The first client arrives right away and pays +25%." },
  overachiever: { icon: "📋", name: "Overachiever", desc: "One extra daily quest every day." },
  vipmag:   { icon: "🧲", name: "VIP Magnet",     desc: "VIP clients show up twice as often.", min: 3 },
};

// a phone: every perk has a pixel picture on a coloured square (no emoji)
const PERK_PIC = { rush: ["j_quick", "#f0a01e"], whale: ["crown", "#3d7be0"], jackpot: ["slot", "#8a5cf6"], cheque: ["cheque", "#2fb36b"], interest: ["safe", "#2fb36b"], night: ["sleep", "#5b7be0"],
  espresso: ["s_coffee", "#c98a4b"], nap: ["sleep", "#5b7be0"], talker: ["chat", "#3d7be0"], tips: ["coins", "#f0a01e"], vibes: ["alarm", "#e0578f"], stamina: ["battery", "#1fa7a0"], steady: ["s_focus", "#3d7be0"],
  lucky: ["i_lucky", "#8a5cf6"], camel: ["i_jug", "#3d7be0"], stomach: ["i_burgers", "#f0a01e"], feet: ["shoe", "#1fa7a0"], learner: ["i_course", "#8a5cf6"], team: ["people", "#3d7be0"], haggler: ["shop", "#2fb36b"],
  early: ["sun", "#f08a24"], overachiever: ["jobs", "#3d7be0"], vipmag: ["magnet", "#e8a317"] };
const perkIc = (id) => { const p = PERK_PIC[id]; return onPhone() && p && Shop.ICONS[p[0]] ? icTile(p[0], p[1]) : PERKS[id].icon; };
const perkText = (id) => onPhone() ? PERKS[id].desc.replace(/(×\d+|\+?\d+%|\+\d+|1 in 10|twice as often|twice as fast|One extra)/g, "<i>$1</i>") : PERKS[id].desc;     // the number is the point: it gets the colour

// ================================================================== the road: every level from 2 to 100 gives one decoration you can only get there
// (assets/shop/level.json, drawn in code by tools/build_level_decor.py: Prog.load writes its id into ROAD[lv].decor).
// Level 100 is a gold statue of your own character. Some levels also switch on a new feature (unlock).
const ROAD = [null, { icon: "🏁", name: "Doors open", desc: "Your first day." }];
const ROAD_MAX = 100;
const LEVEL_UNLOCKS = {
  3:  { icon: "👑", name: "VIP clients", desc: "Golden clients pay ×2.", unlock: "vip" },
  4:  { icon: "🎁", name: "Daily chest", desc: "A reward chest every evening.", unlock: "chest" },
  6:  { icon: "🏢", name: "Boss clients", desc: "One big brand a day. Pays ×3.", unlock: "boss" },
  8:  { icon: "✨", name: "Golden Hour", desc: "Once a day, everyone pays ×2 for a minute.", unlock: "golden" },
  9:  { icon: "💠", name: "Better chests", desc: "More rare loot in your chests.", unlock: "chest2" },
  11: { icon: "🃏", name: "Double pick", desc: "Pick two perks.", extraPick: 1 },
  12: { icon: "🎲", name: "Rerolls", desc: "Reroll your perk choices.", unlock: "reroll" },
  14: { icon: "📋", name: "Extra quest", desc: "A 4th quest every day.", unlock: "quest4" },
  15: { icon: "💎", name: "Diamond clients", desc: "Rare clients that pay ×4.", unlock: "diamond" },
  17: { icon: "🃏", name: "Double pick", desc: "Pick two perks.", extraPick: 1 },
  18: { icon: "🎁", name: "Two chests", desc: "Two chests every evening.", unlock: "chest3" },
  20: { icon: "🐐", name: "Office Legend", desc: "Every client pays +20%.", unlock: "legend" },
};
for (let L = 2; L <= ROAD_MAX; L++) ROAD[L] = Object.assign({}, LEVEL_UNLOCKS[L] || {});
// a phone: the feature rows get a pixel picture instead of an emoji
const UNLOCK_PIC = { vip: ["crown", "#e8a317"], chest: ["gift", "#e0578f"], boss: ["people", "#3d7be0"], golden: ["sun", "#f08a24"], chest2: ["gem", "#8a5cf6"],
  reroll: ["dice", "#3d7be0"], quest4: ["jobs", "#2fb36b"], diamond: ["gem", "#1fa7a0"], chest3: ["gift", "#e0578f"], legend: ["crown", "#c98a00"] };
const unlockIc = (r) => { const p = UNLOCK_PIC[r.unlock] || (r.extraPick ? ["slot", "#8a5cf6"] : null); return onPhone() && p ? icTile(p[0], p[1]) : r.icon; };
const LEVEL_PAY = 0.03;                       // every level: +3% pay, forever

// ================================================================== daily quests (always doable on the day they're given)
const QUESTS = [
  { ev: "task3",   n: [2, 3],   text: "Get ★★★ on {n} tasks",            xp: 60, cash: 25 },
  { ev: "deliver", n: [2, 3],   text: "Deliver {n} projects",             xp: 50, cash: 30 },
  { ev: "happy",   n: [1, 2],   text: "Deliver {n} with their ☕ over half", xp: 60, cash: 30 },
  { ev: "topup",   n: [1, 2],   text: "Top up a client's coffee {n}×",    xp: 35, cash: 15 },
  { ev: "help",    n: [2, 3],   text: "Help {n} different teammates",     xp: 50, cash: 20, needs: () => G.save.day >= 2 },
  { ev: "coffee",  n: [2],      text: "Drink {n} coffees",                xp: 30, cash: 10, needs: () => true },
  { ev: "water",   n: [2, 3],   text: "Drink water {n}×",                 xp: 30, cash: 10, needs: () => false },          // no thirst any more
  { ev: "pong",    n: [1],      text: "Play a game of ping pong",         xp: 40, cash: 15 },
  { ev: "pet",     n: [2],      text: "Pet Nona {n}×",                    xp: 30, cash: 10, needs: () => !!G.cat },
  { ev: "lunch",   n: [1],      text: "Eat lunch with the team",          xp: 40, cash: 15, needs: () => Shop.unlocked() && !Agency.auto("food") },
  { ev: "earn",    n: [0],      text: "Earn ${n} today",                  xp: 60, cash: 0, max: true },
  { ev: "buy",     n: [1],      text: "Buy something at Zeko's",          xp: 30, cash: 10, needs: () => Shop.unlocked() },
  { ev: "vip",     n: [1],      text: "Deliver to a 👑 VIP",              xp: 80, cash: 40, needs: () => Prog.unlocked("vip") },
  { ev: "wc",      n: [1],      text: "Take a bathroom break",            xp: 25, cash: 5 },
];
const QUEST_ICON = { task3: "⭐", deliver: "📦", happy: "☕", topup: "🫖", help: "🤝", coffee: "☕", water: "💧", pong: "🏓",
  pet: "🐈", lunch: "🍕", earn: "💰", buy: "🛒", vip: "👑", wc: "🚽" };

const Prog = {
  myPerks() { const sv = G.save; sv.perks = sv.perks || {}; return Object.keys(sv.perks).filter((id) => sv.perks[id] && PERKS[id]); },
  perkBtn(k = "") { return `<button class="rm-perkbtn ${k}" title="Your perk cards">${onPhone() ? "" : "🃏 "}My perks <i>${Prog.myPerks().length}</i></button>`; },
  perksPop() {
    const own = Prog.myPerks();
    return `<div class="rm-perks" hidden><div class="rm-perks-box"><div class="rm-perks-h"><b>${onPhone() ? "" : "🃏 "}My perks</b><span>Yours for good. You pick a new one at every level-up.</span><button class="rm-perks-x" title="Close">✕</button></div>
        <div class="road-perks">${own.length ? own.map((id) => `<div class="rp"><span>${perkIc(id)}</span><b>${PERKS[id].name}</b><small>${PERKS[id].desc}</small></div>`).join("") : `<p class="empty-note">No perks yet. Level up to pick your first one.</p>`}</div></div></div>`;
  },
  wirePerks(root) {                    // the My perks pill opens the card list on top; ✕, a click outside or Esc closes it
    const pp = root.querySelector(".rm-perks"), btn = root.querySelector(".rm-perkbtn"); if (!pp || !btn) return;
    let esc = null;
    const shut = () => { sfx("pop"); pp.hidden = true; if (esc !== null) { UI.onEsc = esc; esc = null; } };
    btn.onclick = () => { sfx("pop"); pp.hidden = false; esc = UI.onEsc; UI.onEsc = shut; };
    pp.onclick = (e) => { if (e.target === pp || e.target.closest(".rm-perks-x")) shut(); };
  },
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
  MAX_LEVEL: 100,
  need(L) { return L < 20 ? 250 + 200 * (L - 1) : L < 99 ? 4050 + 20 * (L - 20) : 10000; },     // 1→20 like before, then slow and steady; the last step is the big one
  lvl: {},                             // the level decorations by id: {lv, id, name, w, h}
  lvDef(id) { const d = Prog.lvl[id]; if (d && id === "legend" && Shop.img.legend) { d.w = Shop.img.legend.width; d.h = Shop.img.legend.height; } return d; },
  lvDecor(L) { const r = ROAD[L]; return r && r.decor ? Prog.lvl[r.decor] : null; },
  levelPay(L = G.save.level) { return 1 + LEVEL_PAY * (L - 1); },

  // ---------------------------------------------------------------- XP & levels
  addXP(n, quiet) {
    const sv = G.save; if (!sv || n <= 0) return 0;
    const got = Math.round(n * (Prog.has("learner") ? 1.2 : 1) * Boost.mult("xp"));
    sv.xp += got; if (G.today) G.today.xp = (G.today.xp || 0) + got;
    while (sv.level < Prog.MAX_LEVEL && sv.xp >= Prog.need(sv.level)) { sv.xp -= Prog.need(sv.level); sv.level++; Prog.queue.push(sv.level); }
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
    const r = ROAD[L] || {}, sv = G.save, dc = Prog.lvDecor(L), fx = dc && DECOR_FX[dc.id];
    if (dc) { sv.decorBag[dc.id] = (sv.decorBag[dc.id] || 0) + 1; Fresh.add("office:decor:" + dc.id); }
    const prize = Prog.LV_PRIZE[L]; sv.prizes = sv.prizes || {};
    if (prize && !sv.prizes["lv" + L]) { sv.prizes["lv" + L] = 1; sv.money += prize; }        // the money comes with the medal, no extra step
    Office.unlockAt(L); Agency.unlockAt(L);
    sv.picks += 1 + (r.extraPick || 0); saveProgress(); Shop.renderDock();
    Prog.picking = true; sfx("done");
    const top = L === ROAD_MAX;
    const row = (ic, k, v) => `<li><span class="l4-ic">${ic}</span><span class="l4-k">${k}</span><span class="l4-v">${v}</span></li>`;
    const lines = [
      row(Shop.icon("cheque"), "Pay from every client", "+3%"),
      prize ? row(Shop.icon("coin"), "Money", `+${money(prize)}`) : "",
      dc ? row(`<img src="${Shop.img[dc.id].src}" alt="">`, dc.name, `<button class="l4-place" data-place="${dc.id}">Place</button>`) : "",
      r.name && r.name !== rankOf(L) ? row(unlockIc(r), r.name, "Unlocked") : ""].join("");
    const card = showModal(`<div class="lv4">
      <div class="l4-badge"><small>Level</small><b>${top ? 100 : L}</b></div>
      <h2 class="l4-t">Level up</h2>
      <p class="l4-rank">You are now <b>${rankOf(L)}</b></p>
      <div class="l4-box"><small>Rewards</small><ul>${lines}</ul></div>
      <div class="actions"><button class="btn green d3-btn">Continue</button></div></div>`);
    const done = () => { closeModal(); Prog.picking = false; };
    card.querySelectorAll("[data-place]").forEach((u) => u.onclick = () => { sfx("pop"); done(); Shop.startPlacing(u.dataset.place); });   // put it down right away
    if (prize) setTimeout(() => sfx("coin"), 500);
    card.querySelector(".actions button").onclick = () => { sfx("pop"); done(); };
  },
  perkChoices() { return Object.keys(PERKS).filter((id) => !PERKS[id].old && !Prog.has(id) && (!PERKS[id].min || G.save.level >= PERKS[id].min)); },
  perkScore(id) {                      // how much a perk is worth: money on every client first, then money now and then, then comfort
    if (id === "night") return typeof Safe !== "undefined" && Safe.on() ? 75 : 12;        // only worth it with a Money Printer
    return { talker: 100, jackpot: 95, rush: 90, cheque: 85, learner: 80, interest: 70, whale: 65, vibes: 60, early: 55, vipmag: 50, overachiever: 45, stamina: 40, lucky: 38,
      tips: 30, haggler: 28, feet: 25, camel: 20, stomach: 20, espresso: 18, nap: 15, steady: 15, team: 10 }[id] || 0;
  },
  pickPerk(rerolled) {
    const sv = G.save, pool = Prog.perkChoices();
    if (!pool.length) { sv.picks = 0; sv.money += 250; toast("🃏 You own every perk! +$250 instead."); saveProgress(); return; }
    Prog.picking = true;
    const three = shuffle(pool).slice(0, 3), rec = [...three].sort((a, b) => Prog.perkScore(b) - Prog.perkScore(a))[0];
    const canReroll = Prog.unlocked("reroll") && !rerolled && pool.length > 3;
    const card = showModal(`<div class="perkpick"><h3>${onPhone() ? "" : "🃏 "}Choose a perk</h3><p class="soft">${three.length > 1 ? `Pick 1 of these ${three.length}.` : "One perk left."} It's yours for good.${sv.picks > 1 ? ` (${sv.picks} picks left)` : ""}</p>
      <div class="perks">${three.map((id) => `<button class="perk${id === rec ? " rec" : ""}" data-p="${id}"${onPhone() && PERK_PIC[id] ? ` style="--pc:${PERK_PIC[id][1]}"` : ""}>${id === rec ? `<i class="pk-rec">RECOMMENDED</i>` : ""}<span class="pk-ic">${perkIc(id)}</span><b>${PERKS[id].name}</b><small>${perkText(id)}</small><em>Choose</em></button>`).join("")}</div>
      ${canReroll ? `<div class="actions" style="justify-content:center"><button class="btn secondary" id="pk-roll">${onPhone() ? "" : "🎲 "}Reroll</button></div>` : ""}</div>`);
    card.querySelectorAll(".perk").forEach((b) => b.onclick = () => {
      sv.perks[b.dataset.p] = true; sv.picks--; sfx("done"); closeModal(); Prog.picking = false; saveProgress(); Shop.renderDock();
      note(`${PERKS[b.dataset.p].icon} <b>${PERKS[b.dataset.p].name}</b> unlocked!`);
    });
    const rr = card.querySelector("#pk-roll"); if (rr) rr.onclick = () => { sfx("pop"); closeModal(); Prog.pickPerk(true); };
  },

  // ---------------------------------------------------------------- multipliers used around the game
  coffeeEnergy() { return Prog.has("espresso") ? 30 : 15; },
  napMult() { return Prog.has("nap") ? 2 : 1; },
  energyDrain() { return (Prog.has("stamina") ? 0.8 : 1) / Boost.mult("tire"); },
  waterDrain() { return (Prog.has("camel") ? 0.7 : 1) / Boost.mult("thirst"); },
  hungerDrain() { return (Prog.has("stomach") ? 0.75 : 1) / Boost.mult("hunger"); },
  speed() { return (Prog.has("feet") ? 1.12 : 1) * Agency.shoes(); },
  timeMult() { return Prog.has("steady") ? 1.2 : 1; },
  tipMult() { return Prog.has("tips") ? 1.5 : 1; },
  cost(p) { return Prog.has("haggler") ? Math.round(p * 0.85) : p; },
  safeMult() { return (Prog.has("night") ? 1.5 : 1) * Boost.mult("safe"); },
  // the evening bonuses (Bonus Cheque, Interest): [icon, name, dollars]. Interest never pays more than a good day does.
  evening(earned) {
    const out = [], sv = G.save;
    if (Prog.has("cheque") && earned > 0) out.push(["🧾", "Bonus cheque", Math.round(earned * 0.1)]);
    if (Prog.has("interest") && sv.money > 0) out.push(["🏦", "Interest", Math.round(Math.min(sv.money * 0.05, Math.max(Prog.expectedDay(), earned) * 1.5))]);
    return out.filter((x) => x[2] > 0);
  },
  drainMult(c) { return Agency.drain(c) * (onPhone() ? 0.75 : 1) * (Prog.has("vibes") ? 0.75 : 1) * (c && (c.vip || c.diamond) ? 1.3 : 1) * (c && c.boss ? 0.8 : 1) / Boost.mult("calm"); },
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
    if (Prog.has("whale") && (c.vip || c.boss || c.diamond)) parts.push(["🐋 Whale +25%", 1.25]);
    if (Prog.has("rush") && c.coffee >= 50) parts.push(["⚡ Rush +20%", 1.2]);
    if (Prog.has("jackpot")) { if (c.jackpot == null) c.jackpot = Math.random() < 0.1; if (c.jackpot) parts.push(["🎰 Jackpot ×3", 3]); }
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
    if (!t.quests) t.quests = G.save.replay ? [] : Prog.makeQuests();          // a replayed day has no goals of its own
    t.quests = t.quests.filter((q) => q.ev !== "streak");            // streaks are gone; drop the old quest from a saved day
    if (Prog.unlocked("golden") && !t.goldenAt) t.goldenAt = Math.round(rand(11 * 60, 15 * 60));
    G.goldenUntil = 0;
    if (Prog.has("early") && !t.clients && !t.earlyUsed) { t.earlyUsed = true; G.earlyNext = true; G.nextSpawn = DAY_START + 2; }
    Prog.renderHUD();
  },
  // what a normal day pays, so "earn $X" is always reachable
  expectedDay() {
    const sv = G.save, per = (sv.clientsTotal >= 2 ? 62 : 46) * Agency.tier().pay * Prog.levelPay();
    return per * dayGoal(curDay());
  },
  makeQuests() {
    const sv = G.save, goal = dayGoal(curDay());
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
  qCash(q) { const day = Math.max(Prog.expectedDay(), G.save.lastEarned || 0); return q.cash ? Math.max(q.cash, Math.round(day * q.xp / 1500 / 5) * 5) : 0; },    // money grows with a normal day's pay
  questReward(q) { const c = Prog.qCash(q); return `+${q.xp} XP${c ? ` · ${money(c)}` : ""}`; },
  // something happened: move quests along
  ev(type, amount = 1) {
    const t = G.today; if (!t || !t.quests) return;
    let changed = false;
    for (const q of t.quests) {
      if (q.done || q.ev !== type) continue;
      q.have = q.max ? Math.max(q.have, amount) : q.have + amount; changed = true;
      if (q.have >= q.n) {
        q.done = true; q.have = q.n; q.claimed = false; sfx("done");
        note(`✅ Goal done: <b>${q.text}</b> · claim it in 📋 Jobs`);
        Shop.renderDock();
      }
    }
    if (changed) { Prog.renderQuests(true); saveProgress(); }
  },
  claimable(q) { return q.done && q.claimed === false; },              // older saves: done meant already paid
  claimQuest(i) {
    const t = G.today, q = t.quests && t.quests[i]; if (!q || !Prog.claimable(q)) return;
    q.claimed = true; G.save.money += Prog.qCash(q); sfx("coin"); Prog.addXP(q.xp, true);
    if (t.quests.every((x) => x.done && x.claimed !== false) && !t.allQuests) {
      t.allQuests = true; t.dayChest = false;
      setTimeout(() => { if (G.state !== "play") return; sfx("done"); note("🎉 <b>All of today's goals done!</b> Your daily chest is ready in 📋 Jobs."); }, 700);
    }
    updateHUD(); saveProgress(); Shop.renderDock();
  },
  claimLeft() {                         // the day is over: anything you forgot to claim is paid out, never lost. Returns what was paid, for the day-end screen
    const t = G.today, out = { n: 0, cash: 0, xp: 0, chest: false }; if (!t || !t.quests) return out;
    t.quests.forEach((q, i) => { if (Prog.claimable(q)) { out.n++; out.cash += Prog.qCash(q); out.xp += q.xp; Prog.claimQuest(i); } });
    if (t.allQuests && t.dayChest === false) { t.dayChest = true; Prog.addXP(100, true); out.chest = true; }      // the goals chest you never opened: it opens with the day's chests
    return out;
  },
  dayChestReady() { const t = G.today; return !!t && !!t.allQuests && t.dayChest === false; },

  // ---------------------------------------------------------------- hooks from main.js
  // returns what the task gave you, for the result screen
  onTask(st, who, own, auto) {
    const t = G.today, me = G.save.char;
    if (st === 3) Prog.ev("task3");
    const xp = Prog.addXP(st * 10, !auto ? true : false);
    if (who !== me && !auto) {
      if (!t.helpedSet[who]) { t.helpedSet[who] = true; Prog.ev("help"); }
      if (Prog.has("team")) pep(15);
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
    const t = G.today, last = t.clients + G.projects.length >= dayGoal(curDay());   // (proj already counted in G.projects)
    if (G.earlyNext) { G.earlyNext = false; c.early = true; }
    if (Prog.unlocked("boss") && !t.bossDone && last && G.save.day >= 2) {
      t.bossDone = true; c.boss = true; t.vipOwed = false;
      const extra = pick(["post", "spot", "video"]);
      proj.stages.push([{ game: extra, who: assignWho(extra), done: false, score: 0 }]);
      proj.title = "Big launch"; proj.persona = "chill"; proj.base = Math.max(proj.base, BASE_PAY[3]) * 1.4;
      return note(`🏢 <b>Boss client!</b> ${c.name} from ${proj.brief.business} wants a big launch. Pays ×3.`);
    }
    const r = Math.random(), vipOdds = 0.18 * (Prog.has("vipmag") ? 2 : 1) * Boost.mult("vip");
    if (Prog.unlocked("diamond") && r < 0.05) { c.diamond = true; t.vipOwed = false; return note(`💎 <b>Diamond client!</b> ${c.name} pays ×4. Don't keep them waiting!`); }
    if (Prog.unlocked("vip") && (r < vipOdds || t.vipOwed)) { c.vip = true; t.vipOwed = false; return note(`👑 <b>VIP client!</b> ${c.name} pays ×2, but they're impatient.`); }
    return null;
  },
  tag(c) { return c.diamond ? "💎 " : c.boss ? "🏢 " : c.vip ? "👑 " : ""; },

  // ---------------------------------------------------------------- HUD: player card (portrait + level ring), golden hour, quests
  renderHUD() {
    const sv = G.save; if (!sv || !$("#hud-lv")) return;
    const need = Prog.need(sv.level), face = $("#hud-face"), src = G.img[sv.char] ? portraitURL(sv.char) : "";
    $("#hud-lv").textContent = sv.level;
    $("#hud-ring").style.setProperty("--p", Math.min(100, sv.xp / need * 100) + "%");
    $("#hud-me").style.setProperty("--xp", Math.min(100, sv.xp / need * 100) + "%");
    if (src && face.getAttribute("src") !== src) face.src = src;
    $("#hud-rank").textContent = rankOf(sv.level);
    const xt = onPhone() ? `<b>${Math.min(100, Math.floor(sv.xp / need * 100))}%</b><i>${sv.xp}/${need} XP</i>` : `${sv.xp}/${need} XP`;
    if (Prog.xpHtml !== xt) { Prog.xpHtml = xt; $("#hud-xptxt").innerHTML = xt; }
    const nx = ROAD[sv.level + 1];
    const nd = Prog.lvDecor(sv.level + 1), nh = !nx ? "" : nd && Shop.img[nd.id] ? `Next: <img src="${Shop.img[nd.id].src}" alt=""> ${nd.name}` : nx.name ? `Next: ${nx.icon} ${nx.name}` : "";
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
      (left ? `<div class="q-foot">Finish them all: 🎁 daily chest</div>` : `<div class="q-foot ok">All done! 🎉</div>`);
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; if (flash) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); } }
    const bd = $("#btn-quests .qbadge");                        // the dock button shows how many are done
    if (bd) { bd.textContent = `${t.quests.length - left}/${t.quests.length}`; bd.classList.toggle("all", !left); }
  },

  // ---------------------------------------------------------------- the road: a sky map you scroll sideways; the sky gets darker towards the end
  // Days = small floating offices in one straight row (the office grows every week). Levels = a simple straight track of circles, each one showing what it unlocks.
  SKY: { days: [[300, 321, 0.558], [300, 330, 0.552], [300, 387, 0.62], [300, 299, 0.528], [300, 369, 0.615], [300, 328, 0.497], [300, 344, 0.584], [300, 420, 0.631], [300, 396, 0.629], [300, 425, 0.682], [300, 395, 0.63], [300, 433, 0.674], [300, 433, 0.672], [300, 393, 0.636], [300, 340, 0.574], [300, 310, 0.529], [300, 370, 0.532], [300, 396, 0.621], [300, 395, 0.651], [300, 409, 0.663], [300, 404, 0.649], [300, 391, 0.601], [300, 397, 0.635], [300, 345, 0.597], [300, 416, 0.63], [300, 335, 0.418], [300, 404, 0.661], [300, 413, 0.651], [300, 425, 0.656], [300, 432, 0.694]] },          // [width, height, where the grass edge is] of assets/sky/days/dayNN.png
  skyImg: {}, roadTab: "levels", skyHere: 0,
  load(jobs) {
    ["cloud1", "cloud2", "cloud3", "cloud4", "cloud5", "cloud6"].forEach((n) =>
      jobs.push(loadImg(`assets/sky/${n}.png`).then((i) => { Prog.skyImg[n] = i; })));
    jobs.push(fetch("assets/shop/level.json?v=1").then((r) => r.json()).then((list) => Promise.all(list.map((x) => {
      Prog.lvl[x.id] = Object.assign(x, { flat: x.id === "zen", level: true }); if (ROAD[x.lv] && x.lv % 10 === 0) ROAD[x.lv].decor = x.id;     // only every 10th level gives one
      if (x.id !== "legend") return loadImg(`assets/shop/level/${x.id}.png`).then((i) => { Shop.img[x.id] = i; });
      return Promise.all(TEAM_ORDER.map((n) => loadImg(`assets/shop/level/legend_${n.toLowerCase()}.png`).then((i) => { Shop.img["legend_" + n] = i; })));
    }))));
    Object.defineProperty(Shop.img, "legend", { configurable: true, get: () => Shop.img["legend_" + ((G.save && G.save.char) || "Lav")] || Shop.img.legend_Lav });   // level 100: a statue of whoever you play
  },
  stopPic(lv) { const d = Prog.lvDecor(lv); return d && Shop.img[d.id] ? `<span class="gift dec"><img src="${Shop.img[d.id].src}" alt=""></span>` : `<span>${onPhone() ? Shop.icon(Shop.ICONS.flag ? "flag" : "gift") : ROAD[lv].icon}</span>`; },
  closeRoad() { const el = $("#roadmap"); if (el) el.remove(); removeEventListener("resize", Prog.skyFit); G.modal = false; G.keys = {}; UI.onEsc = null; },
  openRoad(tab) {
    if ($("#roadmap")) return;
    if (tab) Prog.roadTab = tab;
    const ph = onPhone(), sv = G.save, ov = document.createElement("div"); ov.id = "roadmap"; ov.className = "sky";
    ov.innerHTML = `
      <div class="rm-scroll sk-scroll"><div class="sk-world"></div></div>
      <header class="rm-top"><button class="rm-back" title="Back (Esc)">◀ Back</button><span></span>
        ${ph ? "" : Prog.perkBtn()}</header>
      <div class="sk-tabs low"><button data-t="days">Days</button><button data-t="levels">Levels</button></div><div class="sk-goal"></div><button class="sk-home" hidden></button>
      ${Prog.perksPop()}
      ${sv.replay ? `<button class="sk-leave">Back to Day ${sv.day}</button>` : ""}`;
    document.body.appendChild(ov); G.modal = true; G.keys = {}; UI.onEsc = () => Prog.closeRoad();
    const sc = ov.querySelector(".sk-scroll");
    let drag = null; Prog.skyMoved = 0;                               // a mouse drags the map sideways; a finger just scrolls it
    sc.onpointerdown = (e) => { Prog.skyMoved = 0; if (e.button === 0 && e.pointerType === "mouse") drag = { x: e.clientX, left: sc.scrollLeft }; };
    sc.onpointermove = (e) => { if (!drag) return; Prog.skyMoved = Math.max(Prog.skyMoved, Math.abs(e.clientX - drag.x)); if (Prog.skyMoved > 6) { sc.scrollLeft = drag.left - (e.clientX - drag.x); sc.classList.add("drag"); } };
    sc.onpointerup = sc.onpointerleave = () => { drag = null; sc.classList.remove("drag"); };
    sc.addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sc.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    ov.querySelectorAll(".sk-tabs button").forEach((b) => b.onclick = () => { if (Prog.roadTab === b.dataset.t) return; sfx("pop"); Prog.roadTab = b.dataset.t; Prog.skyDraw(true); });
    ov.querySelector(".rm-back").onclick = () => { sfx("pop"); Prog.closeRoad(); };
    const lv = ov.querySelector(".sk-leave"); if (lv) lv.onclick = () => { sfx("pop"); Prog.closeRoad(); leaveReplay(); };
    Prog.wirePerks(ov);
    Prog.skyFit = () => Prog.skyDraw(false); addEventListener("resize", Prog.skyFit);
    Prog.skyDraw(true); requestAnimationFrame(() => Prog.skyCenter(false));
  },
  skyDraw(recenter) {
    const ov = $("#roadmap"); if (!ov) return;
    const sc = ov.querySelector(".sk-scroll"), world = ov.querySelector(".sk-world"), tab = Prog.roadTab;
    ov.querySelectorAll(".sk-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === tab));
    ov.classList.toggle("days", tab === "days");
    const H = sc.clientHeight, top = Math.max(64, ov.querySelector(".rm-top").offsetHeight - 14), k = clamp(Math.min(H / 800, sc.clientWidth / 400), 0.62, 1.2);
    const keep = sc.scrollWidth > sc.clientWidth ? sc.scrollLeft / (sc.scrollWidth - sc.clientWidth) : 0;
    const L = Prog.skyStage(H, top, k);
    const out = tab === "days" ? Prog.skyDays(L, k) : Prog.skyLevels(L, k);
    const W = Math.round(Math.max(out.W, sc.clientWidth));
    world.style.width = W + "px"; world.style.height = H + "px";
    ov.querySelector(".sk-tabs.low").style.top = L.switchY + "px";                       // the switch: the same spot on both
    const home = ov.querySelector(".sk-home"); home.style.top = L.homeY + "px";
    home.textContent = tab === "days" ? `Back to Day ${curDay()}` : `Back to Level ${Math.min(G.save.level, ROAD_MAX)}`;
    home.onclick = () => { sfx("pop"); Prog.skyCenter(true); };
    sc.onscroll = () => { const x = Prog.skyHere - sc.scrollLeft; home.hidden = x > 40 && x < sc.clientWidth - 40; home.classList.toggle("left", x <= 40); };
    const gl = ov.querySelector(".sk-goal"); Prog.goalCard(gl, tab); gl.style.top = L.goalY + "px";     // and the prize text too
    world.innerHTML = Prog.skyBack(W, H, top, k, L) + out.html + `<div class="rm-tip" hidden></div>`;     // no line: just the islands / medals
    Prog.skyHere = out.here;
    const tip = world.querySelector(".rm-tip");
    new MutationObserver(() => ov.classList.toggle("tipping", !tip.hidden)).observe(tip, { attributes: true, attributeFilter: ["hidden"] });   // a card is open: the prize text steps aside
    Prog.skyTip = (html, cls, x, y, off) => {                           // the card grows out of what you tapped, straight up (or down if there's no room above)
      tip.className = `rm-tip ${cls}`; tip.hidden = false; tip.innerHTML = html;
      tip.style.setProperty("--off", off + "px"); tip.style.top = y + "px";
      const half = tip.offsetWidth / 2 + 8, lo = sc.scrollLeft + half, hi = Math.max(lo, sc.scrollLeft + sc.clientWidth - half), cx = clamp(x, lo, hi);
      tip.style.left = cx + "px"; tip.style.setProperty("--ax", (x - cx) + "px");      // kept on screen; the little arrow still points at the thing
      if (y - off - tip.offsetHeight < top + 6) tip.classList.add("below");
    };
    tip.onclick = (e) => e.stopPropagation();                         // tapping the card itself keeps it open
    world.onclick = () => { if (Prog.skyMoved > 6) return; tip.hidden = true; world.querySelectorAll(".sel").forEach((b) => b.classList.remove("sel")); };
    out.wire(world, tip);
    if (recenter) Prog.skyCenter(false); else sc.scrollLeft = keep * (sc.scrollWidth - sc.clientWidth);
    sc.onscroll();
  },
  // ---------------------------------------------------------------- prizes: every star of every day, and every 20 levels
  STAR_PRIZE: 1000000,
  MEDAL_CY: [0.69, 0.7, 0.67, 0.69, 0.74, 0.64, 0.63, 0.64, 0.66, 0.66],      // where the face of each big medal is (assets/ui/medals), for the number
  LV_PRIZE: { 10: 25000, 20: 50000, 30: 100000, 40: 150000, 50: 250000, 60: 400000, 70: 600000, 80: 1000000, 90: 1500000, 100: 2500000 },
  nightSky() {
    let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const stars = Array.from({ length: 34 }, () => `<i style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 40).toFixed(1)}%;--t:${(rnd() * 2.4).toFixed(2)}s;--s:${rnd() < 0.3 ? 4 : 2}px"></i>`).join("");
    return `<div class="sky3"><div class="sky3-st">${stars}</div></div>`;
  },
  short(v) { return v >= 1e6 ? "$" + (Math.round(v / 1e5) / 10).toString().replace(/\.0$/, "") + "M" : "$" + Math.round(v / 1e3) + "k"; },     // $25k, $1.5M
  starsHave() { const d = G.save.days || {}; let n = 0; for (let i = 1; i <= DAY_MAX; i++) n += Math.min(3, d[i] || 0); return n; },
  prizeReady() {                       // "days" / "levels" when a prize can be claimed on the road
    const sv = G.save; if (!sv) return null; const got = sv.prizes || {};
    if (!got.stars && Prog.starsHave() >= DAY_MAX * 3) return "days";
    for (const L in Prog.LV_PRIZE) if (sv.level >= +L && !got["lv" + L]) return "levels";
    return null;
  },
  goalCard(el, tab) {                  // floating in the sky: "4/90 stars" and what all of them pay, or the next level prize
    const sv = G.save, got = sv.prizes = sv.prizes || {};
    let ic, big, say, claim = null;
    if (tab === "days") {
      const have = Prog.starsHave(), all = DAY_MAX * 3, v = Prog.STAR_PRIZE;
      ic = Shop.icon("star"); big = `${have}/${all} stars`;
      if (got.stars) say = "All stars earned"; else if (have >= all) claim = ["stars", v]; else say = `${Prog.short(v)} bonus for all ${all} stars`;
    } else {
      const ms = Object.keys(Prog.LV_PRIZE).map(Number), L = sv.level;
      const open = ms.find((x) => L >= x && !got["lv" + x]), next = ms.find((x) => L < x), tgt = open || next;
      ic = Shop.icon("trophy"); big = `Level ${L}/${ROAD_MAX}`;
      if (open) claim = ["lv" + open, Prog.LV_PRIZE[open]]; else say = tgt ? `${Prog.short(Prog.LV_PRIZE[tgt])} bonus at level ${tgt}` : "All level bonuses collected";
    }
    el.innerHTML = `<div class="skf ${claim ? "ready" : ""}"><div class="skf-big">${ic}<b>${big}</b></div>${claim ? `<button class="skg-claim" data-claim="${claim[0]}" data-v="${claim[1]}">Claim ${Prog.short(claim[1])} bonus</button>` : ""}</div>`;
    const b = el.querySelector(".skg-claim");
    if (b) b.onclick = (e) => {
      e.stopPropagation(); const v = +b.dataset.v; if (got[b.dataset.claim]) return;
      got[b.dataset.claim] = 1; sv.money += v; writeSave(); sfx("done"); sfx("coin");
      toast(`🏆 <b>+${money(v)}</b> claimed!`); Shop.renderDock(); Prog.goalCard(el, tab);
    };
  },
  skyBase(H, top) { return Math.round(top + (H - top) * 0.58); },
  isleSize(k) { return Prog.SKY.days.map(([iw, ih, gr], i) => { const w = (150 + i * 1.5) * k, h = w * ih / iw; return { w, h, up: gr * h, down: (1 - gr) * h }; }); },     // a little bigger every day
  skyStage(H, top, k) {               // top to bottom: the row (in the middle of the screen), its labels, the prize text, the switch. Nothing else flies inside this band.
    const z = Prog.isleSize(k), up = Math.max(...z.map((q) => q.up)), down = Math.max(...z.map((q) => q.down));
    const rowH = up + down, tagH = 40, goalH = Prog.prizeReady() ? 84 : 40, swH = 46, gapB = 6, gapC = 16, gapD = 12;
    const homeH = 44, gapE = 16, below = gapB + tagH + gapC + goalH + gapD + swH + gapE + homeH;
    const rowTop = Math.round(clamp(top + (H - top - rowH - below) * 0.4, top + 10, H - 24 - rowH - below));       // the group sits a little above the middle
    const g = Math.round(rowTop + up), tagY = Math.round(g + down + gapB), goalY = Math.round(tagY + tagH + gapC), switchY = Math.round(goalY + goalH + gapD);
    return { H, top, k, size: z, goalY, rowTop, g, rowBottom: g + down, tagY, switchY, homeY: switchY + swH + gapE, bandTop: rowTop - 8, bandBottom: switchY + swH + gapE + homeH + 8 };
  },
  skyCenter(smooth) { const sc = $("#roadmap .sk-scroll"); if (sc) sc.scrollTo({ left: Prog.skyHere - sc.clientWidth / 2, behavior: smooth ? "smooth" : "auto" }); },
  skyBack(W, H, top, k, L) {                                            // sun, moon, stars and drifting clouds: only above and below the middle band, never over the islands
    let r = 11; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280, p = (v) => Math.round(v);
    const zones = [[top + 4, L.bandTop], [L.bandBottom, H - 4]].filter(([a, b]) => b - a > 30);     // free space above / below
    const fit = (h) => { const ok = zones.filter(([a, b]) => b - a >= h); if (!ok.length) return null; const [a, b] = ok[Math.floor(rnd() * ok.length)]; return a + rnd() * (b - a - h); };
    const big = zones.find(([a, b]) => b - a >= 40) || null;
    let s = "";
    if (big) { const sz = Math.min(64 * k, big[1] - big[0] - 8), y = big[0] + (big[1] - big[0] - sz) / 2;
      s += `<i class="sk-sun px" style="left:${p(120 * k)}px;top:${p(y)}px;width:${p(sz)}px;height:${p(sz)}px">${Phone.art("sun")}</i><i class="sk-moon px" style="left:${p(W - 150 * k)}px;top:${p(y)}px;width:${p(sz * 0.8)}px;height:${p(sz * 0.8)}px">${Phone.art("moon")}</i>`; }
    s += Prog.skyCity(W, H, L);
    for (let i = 0, n = Math.round(W / 45); i < n; i++) {
      const x = W * (0.66 + rnd() * 0.34), y = fit(4); if (y != null) s += `<b class="sk-star" style="left:${p(x)}px;top:${p(y)}px;animation-delay:-${(rnd() * 3).toFixed(1)}s"></b>`;
    }
    for (let x = 40 * k; x < W; x += (260 + rnd() * 280) * k) {
      const n = 1 + Math.floor(rnd() * 6), w = (90 + rnd() * 90) * k, y = fit(w * 0.5 + 24), f = x / W;     // + room for the drift
      if (y != null) s += `<img class="sk-cloud ${f > 0.7 ? "night" : f > 0.45 ? "dusk" : ""}" src="assets/sky/cloud${n}.png" alt="" style="left:${p(x)}px;top:${p(y)}px;width:${p(w)}px;animation-delay:-${(rnd() * 18).toFixed(1)}s">`;
    }
    return s;
  },
  skyCity(W, H, L) {                   // a low pixel skyline along the bottom of the sky, under the switch (never behind the row)
    const room = H - L.bandBottom + 10; if (room < 50) return "";
    let r = 5; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280, u = 4;           // one "pixel" = 4px
    const top = Math.round(Math.min(room * 0.55, 96) / u);                                       // the tallest building, in pixels
    let rects = "", lit = "";
    for (let x = 0; x < W / u;) {
      const w = 5 + Math.floor(rnd() * 7), h = Math.max(4, Math.round(top * (0.35 + rnd() * 0.65))), y = Math.round(top - h + 2);
      rects += `<rect x="${x}" y="${y}" width="${w}" height="${h + 2}"/>`;
      const night = x * u / W;                                                                   // windows light up as the sky gets dark
      for (let wy = y + 2; wy < top - 1; wy += 3) for (let wx = x + 1; wx < x + w - 1; wx += 2) if (rnd() < (night > 0.62 ? 0.55 : 0.12)) lit += `<rect x="${wx}" y="${wy}" width="1" height="1" class="${night > 0.62 ? "on" : ""}"/>`;
      x += w + (rnd() < 0.3 ? 1 : 0);
    }
    const hh = (top + 2) * u;
    return `<svg class="sk-city" style="top:${H - hh}px;width:${W}px;height:${hh}px" viewBox="0 0 ${Math.ceil(W / u)} ${top + 2}" preserveAspectRatio="none" shape-rendering="crispEdges"><g class="b">${rects}</g><g class="w">${lit}</g></svg>`;
  },
  skyLevels(S, k) {
    const sv = G.save, L = sv.level, at = Math.min(L, ROAD_MAX), need = Prog.need(L), p = (v) => Math.round(v), got = sv.prizes || {};
    const state = (lv) => lv < at ? "done" : lv === at ? "now" : lv === at + 1 ? "next" : "locked";
    const big = (lv) => lv % 10 === 0, mh = p(74 * k), gh = p(Math.min(150 * k, S.rowBottom - S.rowTop));      // small medal / big medal heights
    const step = Math.max(88, 106 * k), gap = 80 * k, x0 = 140 * k;
    const y = p((S.rowTop + S.tagY + 40) / 2 + gh * 0.16 - 24);                                                // the medals and their names, centred in the band
    const xs = (lv) => p(x0 + (lv - 1) * step + gap * (Math.floor((lv - 1) / 10) * 2 + (big(lv) ? 1 : 0)));
    let html = "";
    for (let lv = 1; lv <= ROAD_MAX; lv++) {
      const st = state(lv), x = xs(lv);
      if (!big(lv)) { html += `<button class="lvm ${st}" data-lv="${lv}" style="left:${x}px;top:${y}px;--h:${mh}px"><img src="assets/ui/medal.png?v=1" alt=""><b>${lv}</b></button>`; continue; }
      const d = Prog.lvDecor(lv), v = Prog.LV_PRIZE[lv];
      html += `<button class="lvm big m${lv} ${st}${got["lv" + lv] ? " got" : ""}" data-lv="${lv}" style="left:${x}px;top:${y}px;--h:${gh}px;--cy:${Prog.MEDAL_CY[lv / 10 - 1]}"><img src="assets/ui/medals/m${lv}.png?v=1" alt=""><b>${lv}</b></button>
        <div class="lvm-name ${st}" style="left:${x}px;top:${p(y + gh * (1 - Prog.MEDAL_CY[lv / 10 - 1]) + 8)}px"><b>${Prog.short(v)}</b>${d ? `<small>+ ${d.name}</small>` : ""}</div>`;
    }
    html += `<canvas class="rm-you sk-you" width="48" height="64" style="left:${xs(at)}px;top:${p(y - (big(at) ? gh * Prog.MEDAL_CY[at / 10 - 1] : mh * 0.72) - 2)}px"></canvas>`;
    return { W: xs(ROAD_MAX) + 150 * k, html, here: xs(at),
      wire: (world, tip) => {
        const me = world.querySelector(".sk-you"), mx = me.getContext("2d"); mx.imageSmoothingEnabled = false; mx.drawImage(G.img[sv.char], 0, 0, 48, 64, 0, 0, 48, 64);
        world.querySelectorAll(".lvm").forEach((b) => b.onclick = (e) => {
          e.stopPropagation(); if (Prog.skyMoved > 6) return; sfx("pop");
          const lv = +b.dataset.lv, r = ROAD[lv], st = state(lv);
          if (!tip.hidden && +tip.dataset.lv === lv) { tip.hidden = true; b.classList.remove("sel"); return; }
          world.querySelectorAll(".sel").forEach((o) => o.classList.remove("sel")); b.classList.add("sel"); tip.dataset.lv = lv;
          const when = st === "done" ? "✓ Reached" : st === "now" ? "✓ You are here" : st === "next" ? `${Math.max(0, need - sv.xp)} XP to go` : `Reach level ${lv}`;
          let h;
          if (big(lv)) {
            const d = Prog.lvDecor(lv), fx = d && DECOR_FX[d.id];
            h = `<small>Level ${lv} reward</small>${d && Shop.img[d.id] ? `<div class="rt-pic"><img src="${Shop.img[d.id].src}" alt=""></div>` : ""}<b>${Prog.short(Prog.LV_PRIZE[lv])}${d ? ` + ${d.name}` : ""}</b>
              <p>${lv === ROAD_MAX ? `A gold statue of you. ${fx ? boostText(...fx) : ""}` : fx ? boostText(...fx) : "A decoration for your office."}</p><em>${got["lv" + lv] ? "✓ Collected" : when}</em>`;
          } else h = `<small>Level ${lv}</small><b>${r.name || "+3% pay"}</b><p>${r.name ? r.desc : "A new perk to pick, and a little more pay."}</p><em>${when}</em>`;
          Prog.skyTip(h, st, xs(lv), y, (big(lv) ? gh * Prog.MEDAL_CY[lv / 10 - 1] : mh * 0.72) + 6);
        });
      } };
  },
  skyDays(S, k) {
    const sv = G.save, today = sv.day, cur = curDay(), N = DAY_MAX, ph = onPhone(), p = (v) => Math.round(v);
    const star = (on) => `<i class="${on ? "on" : ""}">${ph ? Shop.icon("star") : "★"}</i>`, stars = (n) => [1, 2, 3].map((i) => star(i <= n)).join("");
    const best = (d) => (sv.days && sv.days[d]) || 0;
    const size = S.size, tagY = S.tagY, g = S.g;                                       // every island stands on one line, every label on one line under them
    const step = Math.max(216, 258 * k), x0 = 170 * k, xs = (d) => p(x0 + (d - 1) * step);
    let html = "";
    for (let d = 1; d <= N; d++) {
      const z = size[d - 1], x = xs(d), st = d < today ? "past" : d === today ? "today" : "future";
      html += `<div class="sk-day ${st}" data-d="${d}" style="left:${p(x - z.w / 2)}px;top:${p(g - z.up)}px;width:${p(z.w)}px;height:${p(z.h)}px"><img src="assets/sky/days/day${String(d).padStart(2, "0")}.png?v=1" alt="" loading="lazy">
        ${d === cur ? `<canvas class="sk-you" width="48" height="64" style="left:${d === cur ? 78 : 0}%;top:${p(z.up)}px;width:${p(36 * k)}px;height:${p(48 * k)}px;margin:${p(-46 * k)}px 0 0 ${p(-18 * k)}px"></canvas>` : ""}</div>
        <div class="sk-tag ${st}" style="left:${x}px;top:${p(g + z.down + 4)}px"><b>${st === "today" ? "Today" : "Day " + d}</b>${st === "past" ? `<span class="sk-stars">${stars(best(d))}</span>` : ""}</div>`;
    }
    return { W: xs(N) + 160 * k, html, here: xs(cur),
      wire: (world, tip) => {
        const me = world.querySelector(".sk-you");
        if (me) { const mx = me.getContext("2d"); mx.imageSmoothingEnabled = false; mx.drawImage(G.img[sv.char], 0, 0, 48, 64, 0, 0, 48, 64); }
        world.querySelectorAll(".sk-day").forEach((b) => b.onclick = (e) => {
          e.stopPropagation(); if (Prog.skyMoved > 6) return; sfx("pop");
          const d = +b.dataset.d, st = b.classList.contains("past") ? "past" : b.classList.contains("today") ? "today" : "future", goal = dayGoal(d), bs = best(d);
          if (!tip.hidden && +tip.dataset.d === d) { tip.hidden = true; return; }
          tip.dataset.d = d;
          let h;
          if (st === "past") h = `<small>Day ${d}</small><div class="sk-stars big">${stars(bs)}</div><b>${bs === 3 ? "All 3 stars!" : bs ? `Best: ${bs} of 3` : "No stars yet"}</b>
            <p>${goal} clients for 3 stars. You keep your upgrades.</p>${d === sv.replay ? `<em>Playing now</em>` : `<button class="sk-go" data-go="replay">Replay day</button>`}`;
          else if (st === "today") { const t = sv.replay ? sv.parked : G.today;
            h = `<small>Today</small><b>Day ${d}</b><p>${t ? t.clients : 0}/${goal} clients${sv.replay ? ". Paused while you replay." : " so far."}</p>${sv.replay ? `<button class="sk-go" data-go="back">Back to Day ${d}</button>` : `<em>Playing now</em>`}`; }
          else h = `<small>Day ${d}</small><b>Coming up</b><p>${goal} clients for 3 stars.</p>`;
          Prog.skyTip(h, st === "past" ? "done" : st === "today" ? "now" : "locked", xs(d), b.offsetTop, 8);
          const go = tip.querySelector(".sk-go");
          if (go) go.onclick = (ev) => { ev.stopPropagation(); sfx("pop"); Prog.closeRoad(); if (go.dataset.go === "replay") replayDay(d); else leaveReplay(); };
        });
      } };
  },

  // ---------------------------------------------------------------- end of day: grade, then chests
  grade() {
    const t = G.today, avg = t.tasks ? t.stars / t.tasks : 0, qs = t.quests || [];
    const score = (avg / 3) * 0.45 + (qs.length ? qs.filter((q) => q.done).length / qs.length : 0) * 0.25
      + Math.min(1, t.clients / dayGoal(curDay())) * 0.2 + (t.stormed ? 0 : 0.1);
    const g = score >= 0.9 ? "S" : score >= 0.75 ? "A" : score >= 0.55 ? "B" : score >= 0.35 ? "C" : "D";
    return { g, xp: { S: 120, A: 70, B: 35, C: 10, D: 0 }[g], word: { S: "Superb!", A: "Great day", B: "Good day", C: "Okay day", D: "Rough day" }[g] };
  },
  chests() { return Prog.unlocked("chest3") ? 2 : Prog.unlocked("chest") ? 1 : 0; },
  async openChests(n, host, goals) { for (let i = 0; i < n; i++) await Prog.openChest(i, n, host, goals && i === n - 1 ? "Goals chest" : "Reward chest"); },
  rollLoot() {
    const better = Prog.unlocked("chest2"), r = Math.random(), sv = G.save, day = sv.day;
    const w = better ? [0.45, 0.33, 0.16] : [0.55, 0.3, 0.12];
    const base = Math.max(Prog.expectedDay(), sv.lastEarned || 0), lvXP = Prog.need(sv.level);     // rewards grow with what a day pays you
    if (r < w[0]) { const m = Math.max(Math.round(rand(30, 70) * (1 + 0.1 * day)), Math.round(base * rand(0.03, 0.06) / 5) * 5); return { rar: "common", icon: "💵", text: money(m), apply: () => { sv.money += m; } }; }
    if (r < w[0] + w[1]) {
      const x = Math.max(120, Math.round(lvXP * 0.12 / 5) * 5);
      if (Math.random() < 0.5) return { rar: "rare", icon: "⭐", text: `+${x} XP`, apply: () => Prog.addXP(x, true) };
      const d = pick(Shop.data.decor);
      return { rar: "rare", icon: `<img src="${Shop.img[d.id].src}">`, text: `Free ${d.name}`, apply: () => { sv.decorBag[d.id] = (sv.decorBag[d.id] || 0) + 1; Fresh.add("office:decor:" + d.id); Shop.renderDock(); } };
    }
    if (r < w[0] + w[1] + w[2]) {
      const m = Math.max(Math.round(rand(150, 250) * (1 + 0.05 * day)), Math.round(base * rand(0.12, 0.2) / 10) * 10), x = Math.max(100, Math.round(lvXP * 0.1 / 5) * 5);
      return { rar: "epic", icon: "💰", text: `${money(m)} + ${x} XP`, apply: () => { sv.money += m; Prog.addXP(x, true); } };
    }
    if (Prog.perkChoices().length) return { rar: "legendary", icon: "🃏", text: "A free perk pick!", apply: () => { sv.picks++; } };
    const big = Math.max(600, Math.round(base * 0.4 / 50) * 50);
    return { rar: "legendary", icon: "💎", text: money(big), apply: () => { sv.money += big; } };
  },
  // host: an element to draw the chest into (the day-end screen); without it, a normal popup
  // the loot as a pixel picture (see tools/build_chest.py); decor prizes already come as their own picture
  lootPic(icon) {
    const k = { "💵": "coins", "💰": "bag", "💎": "gem", "⭐": "star", "🃏": "card" }[icon];
    return k ? `<img src="assets/ui/${onPhone() && (k === "coins" || k === "bag") ? "coin3" : "loot_" + k}.png?v=1" alt="">` : icon;
  },
  openChest(i, n, host, title = "Reward chest") {
    return new Promise((resolve) => {
      const loot = Prog.rollLoot();
      new Image().src = "assets/ui/chest_open.png?v=1";
      const dots = n > 1 ? `<span class="c4-dots">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? "got" : k === i ? "on" : ""}"></i>`).join("")}</span>` : "";
      const bits = Array.from({ length: 16 }, (_, k) => { const a = (-160 + k * (140 / 15)) * Math.PI / 180, r = 110 + Math.random() * 90;
        return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r)}px;--t:${(0.7 + Math.random() * 0.4).toFixed(2)}s"></i>`; }).join("");
      const html = `<div class="chest4 r-${loot.rar}">
        <div class="c4-head">${dots}</div>
        <div class="c4-stage"><div class="c4-glow"></div><div class="c4-beam"></div><div class="c4-flash"></div>
          <div class="c4-loot">${Prog.lootPic(loot.icon)}</div><div class="c4-bits">${bits}</div>
          <div class="c4-shadow"></div><button class="c4-chest" title="Open"><img src="assets/ui/chest_closed.png?v=1" alt="Chest"></button></div>
        <p class="c4-tap">Tap to open</p>
        <div class="c4-prize"><span class="c4-rar">${loot.rar}</span><b>${loot.text}</b></div>
        <button class="btn green big c4-ok">${i + 1 < n ? "Next chest 🎁" : "Collect"}</button></div>`;
      const card = host || showModal(html); if (host) host.innerHTML = html; else card.classList.add("chest3-host");
      const box = card.querySelector(".chest4"), btn = box.querySelector(".c4-chest");
      let opened = false;
      const open = () => {
        if (opened) return; opened = true;
        box.classList.add("shaking"); sfx("tick"); setTimeout(() => sfx("tick"), 300); setTimeout(() => sfx("tick"), 600);
        setTimeout(() => {
          loot.apply(); writeSave(); sfx(loot.rar === "legendary" || loot.rar === "epic" ? "done" : "coin");   // between days: don't re-save yesterday
          btn.querySelector("img").src = "assets/ui/chest_open.png?v=1";
          box.classList.remove("shaking"); box.classList.add("open");
          setTimeout(() => { const ok = box.querySelector(".c4-ok"); if (ok) ok.focus(); }, 900);
        }, 900);
      };
      btn.onclick = open;
      box.querySelector(".c4-ok").onclick = () => { if (!box.classList.contains("open")) return; sfx("pop"); if (!host) { card.classList.remove("chest3-host"); closeModal(); } resolve(); };
    });
  },
};
