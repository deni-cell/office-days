// Office Days — the "come back tomorrow" layer: contracts your team works on in real time (even while the game
// is closed), a daily reward streak, and the Jobs window (contracts + today's quests).
// Loaded after agency.js and before main.js; everything runs at runtime.
"use strict";

// real-time background jobs: pick one, the team works on it, collect when it's done
const CONTRACTS = [
  { id: "quick", icon: "⚡", name: "Quick gig",      mins: 10,  pay: 45,  xp: 30 },
  { id: "std",   icon: "📦", name: "Client project", mins: 60,  pay: 170, xp: 90 },
  { id: "big",   icon: "🚀", name: "Big campaign",   mins: 240, pay: 500, xp: 220 },
  { id: "night", icon: "🌙", name: "Overnight job",  mins: 480, pay: 850, xp: 360 },
  { id: "deal",  icon: "🧳", name: "Retainer deal",  mins: 720, pay: 1300, xp: 520 },
];
const JOB_SEATS = [{ cost: 20000, need: 10 }, { cost: 75000, need: 15 }];       // seats 4 and 5: bought, not given
// one reward for every real day you come back; a week-long streak, then it loops
const DAILY = [
  { icon: "💵", text: "$50",       money: 50 },
  { icon: "⭐", text: "100 XP",    xp: 100 },
  { icon: "💵", text: "$120",      money: 120 },
  { icon: "🎁", text: "A chest",   chest: 1 },
  { icon: "💵", text: "$200",      money: 200 },
  { icon: "⭐", text: "250 XP",    xp: 250 },
  { icon: "🃏", text: "Perk pick", pick: 1 },
];

// weekly goals: bigger goals that last 7 game days. Finish all of them for a chest.
const WEEKLY = [
  { ev: "deliver", icon: "📦", text: "Deliver {n} projects", n: () => dayGoal(G.save.day) * 4, xp: 250 },
  { ev: "task3",   icon: "⭐", text: "Get ★★★ on {n} tasks", n: () => 15, xp: 250 },
  { ev: "earn",    icon: "💰", text: "Earn {n}", n: () => Math.round(Prog.expectedDay() * 4 / 50) * 50, xp: 300, money: true },
  { ev: "lunch",   icon: "🍕", text: "Eat lunch with the team {n}×", n: () => 4, xp: 200, needs: () => Shop.unlocked() },
  { ev: "vip",     icon: "👑", text: "Deliver to {n} VIPs", n: () => 5, xp: 300, needs: () => Prog.unlocked("vip") },
  { ev: "topup",   icon: "🫖", text: "Top up coffee {n}×", n: () => 10, xp: 200 },
  { ev: "help",    icon: "🤝", text: "Help teammates {n}×", n: () => 12, xp: 200 },
];
const Weekly = {
  week() { return Math.ceil(G.save.day / 7); },
  ensure() {
    const sv = G.save, w = Weekly.week();
    if (sv.weekly && sv.weekly.week === w) return sv.weekly;
    const pool = WEEKLY.filter((q) => !q.needs || q.needs());
    const four = [pool[0], pool[1], pool[2], ...shuffle(pool.slice(3)).slice(0, 1)];
    const cash = Math.round(Prog.expectedDay() * 0.75 / 10) * 10;
    sv.weekly = { week: w, chest: false, goals: four.map((q) => { const n = Math.max(1, q.n()); return { ev: q.ev, icon: q.icon, n, have: 0, done: false, xp: q.xp, cash,
      text: q.text.replace("{n}", q.money ? money(n) : n) }; }) };
    return sv.weekly;
  },
  ev(type, amount = 1) {
    const sv = G.save; if (!sv || !G.today || !sv.day) return;
    Weekly.ensure();
    if (type === "earn") { const d = amount - (G.today.wkSeen || 0); G.today.wkSeen = amount; amount = Math.max(0, d); }
    for (const q of sv.weekly.goals) {
      if (q.done || q.ev !== type) continue;
      q.have = Math.min(q.n, q.have + amount);
      if (q.have >= q.n) {
        q.done = true; q.claimed = false; sfx("done");
        note(`🗓️ Weekly goal done: <b>${q.text}</b> · claim it in 📋 Jobs`);
        Shop.renderDock();
      }
    }
  },
  claim(i) {
    const sv = G.save, q = sv.weekly && sv.weekly.goals[i]; if (!q || !Prog.claimable(q)) return;
    q.claimed = true; sv.money += q.cash; Prog.addXP(q.xp, true); sfx("coin");
    note(`🗓️ <b>${q.text}</b> · +${q.xp} XP · ${money(q.cash)}`);
    if (sv.weekly.goals.every((x) => x.done && x.claimed !== false)) setTimeout(() => note("🎁 <b>All weekly goals done!</b> Open your chest in Jobs → This week."), 1200);
    updateHUD(); saveProgress(); Shop.renderDock();
  },
  claimLeft() { const w = G.save.weekly; if (w) w.goals.forEach((q, i) => { if (Prog.claimable(q)) Weekly.claim(i); }); },
  toClaim() { const w = G.save && G.save.weekly; return w ? w.goals.filter((q) => Prog.claimable(q)).length : 0; },
  chestReady() { const w = G.save && G.save.weekly; return !!w && !w.chest && w.goals.every((q) => q.done && q.claimed !== false); },
};
// weekly goals are switched off (only Today's goals stay); the code is kept so old saves still load

const Jobs = {
  tab: "quests", timer: 0, greeted: false,
  toClaim() { return (G.today && G.today.quests || []).filter((q) => Prog.claimable(q)).length; },
  badge() { return G.save && G.save.jobs ? Jobs.toClaim() + (Prog.dayChestReady() ? 1 : 0) + Jobs.ready().length + (Jobs.idle() ? 1 : 0) : 0; },
  idle() { const sv = G.save; return !!(sv && sv.jobs && sv.shopTour && Shop.unlocked() && sv.jobs.length < Jobs.slots()); },     // someone could start a team job
  bestTab() { return Jobs.toClaim() || Prog.dayChestReady() ? "quests" : Jobs.ready().length || Jobs.idle() ? "contracts" : "quests"; },

  init() { const sv = G.save; sv.jobs = sv.jobs || []; sv.daily = sv.daily || { last: "", streak: 0 }; },
  dateStr(ms) { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; },
  slots() { const L = G.save.level; return Math.min(5, (L >= 8 ? 3 : L >= 4 ? 2 : 1) + (L >= 8 ? (G.save.jobSeats || 0) : 0)); },
  buySeat() {
    const sv = G.save, n = sv.jobSeats || 0, S = JOB_SEATS[n]; if (!S || sv.level < Math.max(8, S.need) || sv.money < S.cost) return;
    sv.money -= S.cost; sv.jobSeats = n + 1; sfx("coin"); sfx("done");
    note(`<b>A new seat!</b> Your team can run ${Jobs.slots()} jobs at once.`); saveProgress(); updateHUD(); Shop.renderDock(); Jobs.refresh();
  },
  // the seats at the top of Team jobs: a face for every job running, an empty chair for a free seat, then the ones still to come
  seats() {
    const sv = G.save, now = Date.now(), slots = Jobs.slots(), base = sv.level >= 8 ? 3 : sv.level >= 4 ? 2 : 1, out = [];
    for (let i = 0; i < 5; i++) {
      const j = sv.jobs[i];
      if (i < slots) out.push(j ? `<div class="seat ${now >= j.end ? "done" : "run"}"><img src="${portraitURL(j.lead)}" alt=""><small>${now >= j.end ? "Done" : Jobs.short(j.end - now)}</small></div>`
        : `<div class="seat free"><i></i><small>Free</small></div>`);
      else if (i < 3) out.push(`<div class="seat lock"><i></i><small>Lv ${Jobs.slotNeed(i)}</small></div>`);
      else {
        const S = JOB_SEATS[i - 3], first = i - 3 === (sv.jobSeats || 0) && base === 3;
        out.push(first && sv.level >= S.need ? `<button class="seat buy" data-seat ${sv.money < S.cost ? "disabled" : ""}><i></i><small>${bigMoney(S.cost)}</small></button>`
          : `<div class="seat lock"><i></i><small>Lv ${S.need}</small></div>`);
      }
    }
    return `<div class="tj-seats">${out.join("")}</div>`;
  },
  short(ms) { const m = Math.ceil(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m}m`; },
  tlen(c) { return c.mins >= 60 ? `${c.mins / 60}h` : `${c.mins}m`; },
  slotNeed(i) { return [1, 4, 8][i]; },
  // better clients, a higher rank and a stronger team all make contracts pay more
  mult() { const lv = TEAM_ORDER.reduce((s, n) => s + Agency.lv(n), 0) - TEAM_ORDER.length; return Agency.tier().pay * Prog.levelPay() * (1 + 0.03 * lv); },
  pay(c) { return Math.round(c.pay * Jobs.mult() / 5) * 5; },
  ready() { const now = Date.now(); return (G.save.jobs || []).filter((j) => now >= j.end); },
  fmt(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m ${String(s % 60).padStart(2, "0")}s`;
  },
  dur(mins) { return mins >= 60 ? `${mins / 60} hour${mins >= 120 ? "s" : ""}` : `${mins} minutes`; },

  start(id) {
    const sv = G.save, c = CONTRACTS.find((x) => x.id === id);
    if (!c || sv.jobs.length >= Jobs.slots() || sv.jobs.some((j) => j.id === id)) return;
    const now = Date.now();
    sv.jobs.push({ id, lead: pick(TEAM_ORDER.filter((n) => n !== sv.char)), start: now, end: now + c.mins * 60000, pay: Jobs.pay(c), xp: c.xp });
    sfx("ok"); saveProgress(); Shop.renderDock(); Jobs.refresh();
  },
  collect(i) {
    const sv = G.save, j = sv.jobs[i]; if (!j || Date.now() < j.end) return;
    sv.jobs.splice(i, 1); sv.money += j.pay; Prog.addXP(j.xp, true);
    sfx("coin"); setTimeout(() => sfx("done"), 150);
    saveProgress(); updateHUD(); Shop.renderDock(); Jobs.refresh();
  },
  refresh() {                          // redraw the cards in place (no new window, nothing jumps), and the tab's number
    if (!$(".jb-body")) return Jobs.open();
    Jobs.render();
    const t = document.querySelector('.wtab[data-t="contracts"]'), n = Jobs.ready().length; if (!t) return;
    let i = t.querySelector("i"); if (n) { if (!i) { i = document.createElement("i"); t.appendChild(i); } i.className = "nb"; i.textContent = n; } else if (i) i.remove();
  },
  // playing makes the team faster: tasks and deliveries knock minutes off every running contract
  speedUp(mins) { const now = Date.now(); for (const j of G.save.jobs || []) if (now < j.end) j.end -= mins * 60000; },

  // ---------------------------------------------------------------- called every frame while nothing else is open
  update() {
    const sv = G.save; if (!sv.jobs || !Shop.unlocked() || !sv.shopTour) return;      // after the first client and Lav's little tour
    if (sv.daily.last !== Jobs.dateStr(Date.now())) return Jobs.showDaily();
    if (Safe.update()) return;                          // "while you were away…" and the Safe filling up
    if (!Jobs.greeted) { Jobs.greeted = true; if (Jobs.ready().length) return Jobs.open("contracts"); }
    const now = Date.now();
    for (const j of sv.jobs) if (!j.told && now >= j.end) {
      j.told = true; sfx("done"); Shop.renderDock();
      note(`📦 <b>${CONTRACTS.find((c) => c.id === j.id).name}</b> is finished! Collect it in Jobs.`);
    }
    const idle = Jobs.idle();                   // the team has a free hand: say it once, the Jobs button keeps a badge until you start one
    if (idle && !Jobs.wasIdle && !Jobs.ready().length) { sfx("pop"); note("👥 The team is free. Start a <b>Team job</b> in 📋 Jobs."); }
    if (idle !== Jobs.wasIdle) Shop.renderDock();
    Jobs.wasIdle = idle;
  },

  // ---------------------------------------------------------------- daily reward
  showDaily() {
    const sv = G.save, d = sv.daily, today = Jobs.dateStr(Date.now());
    const streak = d.last === Jobs.dateStr(Date.now() - 86400000) ? d.streak + 1 : 1;
    const idx = (streak - 1) % DAILY.length, r = DAILY[idx];
    const card = UI.win({ icon: "🎁", title: "Daily reward", sub: streak > 1 ? `${streak} days in a row. Come back tomorrow for the next one!` : "Come back every day. The rewards keep getting better.",
      wallet: false, closable: false, fixed: false, theme: "t-daily",
      body: `<div class="dly">${DAILY.map((x, i) => `<div class="dl ${i < idx ? "got" : i === idx ? "now" : ""}"><small>${i < idx ? "✓ Day " + (i + 1) : "Day " + (i + 1)}</small><span>${x.icon}</span><b>${x.text}</b></div>`).join("")}</div>
        <div class="dl-act"><button class="btn green big" id="dl-claim">Claim ${r.text}</button></div>` });
    card.querySelector("#dl-claim").onclick = () => {
      d.last = today; d.streak = streak;
      if (r.money) sv.money += r.money;
      if (r.xp) Prog.addXP(r.xp, true);
      if (r.pick) sv.picks = (sv.picks || 0) + 1;
      sfx("coin"); setTimeout(() => sfx("done"), 150);
      UI.close(); saveProgress(); updateHUD();
      note(`🎁 Daily reward: <b>${r.text}</b>. Come back tomorrow for day ${(idx + 1) % DAILY.length + 1}!`);
      if (r.chest) Prog.openChest(0, 1, null, "Bonus chest");
    };
  },

  // ---------------------------------------------------------------- the Jobs window: one row per job (Start → bar → Collect) + today's goals
  open(tab) {
    if (tab === "safe") return Agency.open("safe");         // the Safe moved to Perks
    if (Jobs.tab === "safe") Jobs.tab = "quests";
    if (tab === "weekly") tab = "quests";                   // "This week" is gone
    if (Jobs.tab === "weekly") Jobs.tab = "quests";
    if (tab) Jobs.tab = tab;
    const qs = G.today.quests || [], qd = qs.filter((q) => q.done).length, rdy = Jobs.ready().length, wk = Weekly.ensure(), wd = wk.goals.filter((q) => q.done).length;
    UI.win({ icon: "📋", title: "Jobs", theme: "t-jobs", tab: Jobs.tab,
      sub: { quests: "Small goals for today. Finish them all to open the daily chest.", weekly: "Bigger goals for this week. Finish them all for a chest.",
        contracts: "The team works on these while you're away.", safe: "Earns money even when the game is closed. Come back and collect it." }[Jobs.tab],
      tabs: [["quests", "⭐", "Today", (Jobs.toClaim() + (Prog.dayChestReady() ? 1 : 0)) || (onPhone() ? "" : `${qd}/${qs.length}`)], ["contracts", "📦", "Team jobs", rdy || (Jobs.idle() ? "!" : "")]],
      body: `<div class="jb-body"></div>`, onTab: (k) => Jobs.open(k), onClose: () => clearInterval(Jobs.timer) });
    Jobs.render();
    clearInterval(Jobs.timer);
    if (Jobs.tab === "contracts") Jobs.timer = setInterval(() => { if (!$(".jb-body")) return clearInterval(Jobs.timer); Jobs.tick(); }, 1000);
    if (Jobs.tab === "safe") Jobs.timer = setInterval(() => { if (!$(".sf-body")) return clearInterval(Jobs.timer); Safe.sync(); Safe.paintHero(); }, 1000);
  },
  fillLeft(a) { const o = { got: 0, ready: 1, "": 2 }; return a.sort((x, y) => o[x] - o[y]); },
  render() {
    const body = $(".jb-body"), sv = G.save; if (!body) return;
    if (Jobs.tab === "quests") {
      const t = G.today, qs = t.quests || [], got = qs.filter((q) => q.done).length;
      const ready = Prog.dayChestReady(), opened = t.dayChest === true;
      const cards = qs.map((q, i) => ({ q, i, html: Jobs.card(q, { icon: QUEST_ICON[q.ev] || "•", xp: q.xp, cash: Prog.qCash(q), claim: `data-qclaim="${i}"` }) }));
      body.innerHTML = Jobs.head({ title: "Today's goals", sub: ready ? "All done! Open your chest" : opened ? "Chest opened. New goals tomorrow" : `${got} of ${qs.length} done`,
          pips: Jobs.fillLeft(qs.map((q) => Prog.claimable(q) ? "ready" : q.done ? "got" : "")), chest: ready ? "ready" : opened ? "got" : "", chestKey: "data-dchest" }) +
        Jobs.claimAll(qs.filter((q) => Prog.claimable(q)).map((q) => [q.xp, Prog.qCash(q)]), "data-qall") +
        `<div class="jx-list">${Jobs.sorted(cards).join("")}</div>`;
      Jobs.bindClaims(body, "[data-qclaim]", (b) => Prog.claimQuest(+b.dataset.qclaim), "quests");
      const all = body.querySelector("[data-qall]"); if (all) all.onclick = () => Jobs.burst(all, () => { qs.forEach((q, i) => { if (Prog.claimable(q)) Prog.claimQuest(i); }); Jobs.open("quests"); });
      const ch = body.querySelector("[data-dchest]");
      if (ch) ch.onclick = () => { t.dayChest = true; Prog.addXP(100, true); saveProgress(); UI.close(); Prog.openChest(0, 1, null, "Goals chest").then(() => { Shop.renderDock(); Jobs.open("quests"); }); };
      return;
    }
    if (Jobs.tab === "weekly") {
      const wk = Weekly.ensure(), left = wk.week * 7 - sv.day + 1, ready = Weekly.chestReady();
      const got = wk.goals.filter((q) => q.done).length;
      const cards = wk.goals.map((q, i) => ({ q, i, html: Jobs.card(q, { icon: q.icon, xp: q.xp, cash: q.cash, claim: `data-wclaim="${i}"` }) }));
      body.innerHTML = Jobs.head({ title: `Week ${wk.week}`, sub: ready ? "All done! Open your chest" : wk.chest ? "Chest opened. New goals next week" : `${got} of ${wk.goals.length} done · ${left} day${left === 1 ? "" : "s"} left`,
          pips: Jobs.fillLeft(wk.goals.map((q) => Prog.claimable(q) ? "ready" : q.done ? "got" : "")), chest: ready ? "ready" : wk.chest ? "got" : "", chestKey: "data-wchest", week: true }) +
        Jobs.claimAll(wk.goals.filter((q) => Prog.claimable(q)).map((q) => [q.xp, q.cash]), "data-wall") +
        `<div class="jx-list">${Jobs.sorted(cards).join("")}</div>`;
      Jobs.bindClaims(body, "[data-wclaim]", (x) => Weekly.claim(+x.dataset.wclaim), "weekly");
      const wa = body.querySelector("[data-wall]"); if (wa) wa.onclick = () => Jobs.burst(wa, () => { Weekly.claimLeft(); Jobs.open("weekly"); });
      const b = body.querySelector("[data-wchest]");
      if (b) b.onclick = () => { wk.chest = true; saveProgress(); UI.close(); Prog.openChest(0, 1, null, "Weekly chest").then(() => Jobs.open("weekly")); };
      return;
    }
    if (Jobs.tab === "safe") {
      if (!Safe.on()) { body.innerHTML = `<p class="empty-note">🔒 Finish your first client to open the Safe.</p>`; return; }
      Safe.sync(); body.innerHTML = `<div class="sf-body"></div>`; Safe.render(); return;
    }
    if (!Shop.unlocked()) { body.innerHTML = `<p class="empty-note">🔒 Finish your first client to unlock team jobs.</p>`; return; }
    const now = Date.now(), slots = Jobs.slots(), busy = sv.jobs.filter((j) => now < j.end).length, free = sv.jobs.length < slots;
    // one row per job, always in the same place. Start = white, working = a bar, done = a big gold Collect.
    // a free hand: the best one you can start (highest pay that isn't running) glows with a green Start
    const card = (c) => {
      const i = sv.jobs.findIndex((j) => j.id === c.id), j = sv.jobs[i], st = !j ? "idle" : now >= j.end ? "done" : "run";
      const pct = !j ? 0 : Math.min(100, (now - j.start) / Math.max(1, j.end - j.start) * 100);
      const line = st === "idle" ? `⏱️ ${c.mins >= 60 ? c.mins / 60 + "h" : c.mins + "m"} · ⭐ ${c.xp} XP` : st === "run" ? `👤 ${j.lead} is on it` : `✅ ${j.lead} finished it`;
      const act = st === "idle" ? `<button class="jbtn start ${free ? "go" : ""}" data-start="${c.id}" ${free ? "" : "disabled"}>${free ? `Start · ${Jobs.tlen(c)}` : "Team busy"}</button>`
        : st === "run" ? `<div class="jr2-run"><span class="sl-left">${Jobs.fmt(j.end - now)}</span><div class="sl-bar"><i style="width:${pct}%"></i></div></div>`
        : `<button class="jbtn collect" data-collect="${i}">💰 Collect</button>`;
      return `<div class="jrow2 ${st}" ${st === "run" ? `data-i="${i}"` : ""}><span class="jr2-ic">${c.icon}</span>
        <div class="jr2-main"><b>${c.name}</b><small>${line}</small></div><span class="jr2-pay">${money(j ? j.pay : Jobs.pay(c))}</span><div class="jr2-act">${act}</div></div>`;
    };
    if (onPhone()) {                     // a phone: the same blue header and white cards as Today
      const left = slots - sv.jobs.length, ready = sv.jobs.filter((j) => now >= j.end).length;
      const PIC = { quick: "j_quick", std: "j_std", big: "agency", night: "sleep", deal: "suitcase" }, COL = { quick: "#ffb02e", std: "#c98a4b", big: "#8a5cf6", night: "#5b7be0", deal: "#2fae8e" };
      const row = (c) => {
        const i = sv.jobs.findIndex((j) => j.id === c.id), j = sv.jobs[i], st = !j ? "idle" : now >= j.end ? "done" : "run";
        const pct = !j ? 0 : Math.min(100, (now - j.start) / Math.max(1, j.end - j.start) * 100);
        const mid = st === "idle" ? `<div class="tj-meta"><span class="jx-rw cash">+${money(Jobs.pay(c))}</span><span class="jx-rw xp">+${c.xp} XP</span></div>`
          : st === "run" ? `<div class="jx-bar"><i style="width:${pct}%"></i><em class="sl-left">${Jobs.fmt(j.end - now)}</em></div>`
          : `<small class="jx-got">${j.lead} finished it</small>`;
        const end = st === "idle" ? `<button class="tj-go ${free ? "best" : ""}" data-start="${c.id}" ${free ? "" : "disabled"}>${free ? `Start · ${Jobs.tlen(c)}` : "Busy"}</button>`
          : st === "run" ? `<span class="jx-rw cash">${money(j.pay)}</span>` : `<button class="jx-claim" data-collect="${i}">Collect ${money(j.pay)}</button>`;
        return `<div class="jx tj ${st === "done" ? "claim" : st}" style="--qc:${COL[c.id] || "#9fb4c8"}" ${st === "run" ? `data-i="${i}"` : ""}>
          <div class="jx-ic">${Shop.ICONS[PIC[c.id]] ? Shop.icon(PIC[c.id]) : c.icon}</div><div class="jx-main"><b>${c.name}</b>${mid}</div><div class="jx-end">${end}</div></div>`;
      };
      body.innerHTML = `<div class="tj-top"><b>Your team</b><span>${ready ? "A job is done. Collect your money" : left ? `${left} free seat${left > 1 ? "s" : ""}. Start a job, collect it later` : "Everyone is busy. Come back later"}</span>${Jobs.seats()}</div>
        <div class="jx-list">${CONTRACTS.map(row).join("")}</div>`;
    } else
    body.innerHTML = `<div class="tj-top"><b>Your team</b><span>Start a job, come back later, collect.</span>${Jobs.seats()}</div>
      <div class="jlist">${CONTRACTS.map(card).join("")}</div>`;
    body.querySelectorAll("[data-start]").forEach((b) => b.onclick = () => Jobs.start(b.dataset.start));
    body.querySelectorAll("[data-collect]").forEach((b) => b.onclick = () => Jobs.collect(+b.dataset.collect));
    body.querySelectorAll("[data-seat]").forEach((b) => b.onclick = () => Jobs.buySeat());
  },
  // ---------------------------------------------------------------- goal cards (Today + This week)
  COL: { task3: "#ffd23f", deliver: "#7aa7ff", happy: "#e0a36c", topup: "#ff8a65", help: "#ffb84d", coffee: "#c79a72", water: "#5ec8f2", pong: "#5fd39a",
    pet: "#e9c9a3", lunch: "#ff9f6b", earn: "#4fcf86", buy: "#b48cff", vip: "#ffcf3f", wc: "#9fb4c8", vip2: "#ffcf3f" },
  card(q, { icon, xp, cash, claim }) {
    const c = Prog.claimable(q), st = c ? "claim" : q.done ? "done" : "run", num = (v) => q.ev === "earn" ? money(v) : v;
    const pct = Math.min(100, (q.have || 0) / Math.max(1, q.n) * 100);
    const rw = `<span class="jx-rw xp">⭐ ${xp}</span>${cash ? `<span class="jx-rw cash">💵 ${bigMoney(cash)}</span>` : ""}`;
    return `<div class="jx ${st}" style="--qc:${Jobs.COL[q.ev] || "#9fb4c8"}"><div class="jx-ic">${icon}</div>
      <div class="jx-main"><b>${q.text}</b>${st === "done" ? `<small class="jx-got">✓ Claimed</small>` : `<div class="jx-bar"><i style="width:${st === "claim" ? 100 : pct}%"></i><em>${st === "claim" ? "Done!" : `${num(q.have || 0)} / ${num(q.n)}`}</em></div>`}</div>
      <div class="jx-end"><div class="jx-rws">${rw}</div>${c ? `<button class="jx-claim" ${claim}>Claim</button>` : ""}</div></div>`;
  },
  sorted(cards) {                      // ready to claim first, then the closest to done, finished ones last
    const rank = ({ q }) => Prog.claimable(q) ? 0 : q.done ? 2 : 1;
    return [...cards].sort((a, b) => rank(a) - rank(b) || (b.q.have / b.q.n) - (a.q.have / a.q.n)).map((x) => x.html);
  },
  head({ title, sub, pips, chest, chestKey, week }) {
    return `<div class="jx-head ${week ? "wk" : ""}"><div class="jx-hl"><b>${title}</b><span>${sub}</span>
        <div class="jx-pips">${pips.map((p) => `<i class="${p}"></i>`).join("")}</div></div>
      <button class="jx-chest ${chest}" ${chest === "ready" ? `${chestKey}="1"` : "disabled"}><span>${onPhone() ? `<img src="assets/ui/chest_${chest === "got" ? "open" : "closed"}.png?v=1" alt="">` : chest === "got" ? "📭" : "🎁"}</span><small>${chest === "ready" ? "Open!" : chest === "got" ? "Opened" : "Locked"}</small></button></div>`;
  },
  claimAll(list, key) {
    if (list.length < 2) return "";
    const xp = list.reduce((a, x) => a + x[0], 0), cash = list.reduce((a, x) => a + x[1], 0);
    return `<button class="jx-all" ${key}="1">Claim all ${list.length} · ⭐ ${xp}${cash ? ` · 💵 ${bigMoney(cash)}` : ""}</button>`;
  },
  bindClaims(body, sel, fn, tab) {
    body.querySelectorAll(sel).forEach((b) => b.onclick = () => Jobs.burst(b, () => { fn(b); Jobs.open(tab); }));
  },
  burst(btn, done) {                   // a little pop: the button squishes, the rewards fly up, then it's claimed
    if (btn.disabled) return; btn.disabled = true; sfx("coin");
    const card = btn.closest(".jx") || btn, r = card.getBoundingClientRect();
    const bits = [...card.querySelectorAll(".jx-rw")].map((e) => e.textContent);
    (bits.length ? bits : ["⭐", "💵"]).forEach((txt, k) => {
      const f = document.createElement("div"); f.className = "jx-fly"; f.textContent = txt;
      f.style.left = (r.right - 150 + k * 70) + "px"; f.style.top = (r.top + 8) + "px"; document.body.appendChild(f);
      setTimeout(() => f.remove(), 900);
    });
    card.classList.add("pop");
    setTimeout(done, 420);
  },
  tick() {                                             // once a second while the window is open
    const sv = G.save, now = Date.now(); let flip = false;
    document.querySelectorAll(".jrow2.run, .jx.tj.run").forEach((el) => {
      const j = sv.jobs[+el.dataset.i]; if (!j) return;
      if (now >= j.end) { flip = true; return; }
      el.querySelector(".sl-left").textContent = Jobs.fmt(j.end - now);
      el.querySelector(".sl-bar i, .jx-bar i").style.width = Math.min(100, (now - j.start) / Math.max(1, j.end - j.start) * 100) + "%";
    });
    if (flip) { sfx("done"); Jobs.render(); Shop.renderDock(); }
  },
};
