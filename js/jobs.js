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
];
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
        toast(`🗓️ Weekly goal done: <b>${q.text}</b> · claim it in 📋 Jobs`);
        Shop.renderDock();
      }
    }
  },
  claim(i) {
    const sv = G.save, q = sv.weekly && sv.weekly.goals[i]; if (!q || !Prog.claimable(q)) return;
    q.claimed = true; sv.money += q.cash; Prog.addXP(q.xp, true); sfx("coin");
    toast(`🗓️ <b>${q.text}</b> · +${q.xp} XP · ${money(q.cash)}`);
    if (sv.weekly.goals.every((x) => x.done && x.claimed !== false)) setTimeout(() => toast("🎁 <b>All weekly goals done!</b> Open your chest in Jobs → This week."), 1200);
    updateHUD(); saveProgress(); Shop.renderDock();
  },
  claimLeft() { const w = G.save.weekly; if (w) w.goals.forEach((q, i) => { if (Prog.claimable(q)) Weekly.claim(i); }); },
  toClaim() { const w = G.save && G.save.weekly; return w ? w.goals.filter((q) => Prog.claimable(q)).length : 0; },
  chestReady() { const w = G.save && G.save.weekly; return !!w && !w.chest && w.goals.every((q) => q.done && q.claimed !== false); },
};
{ const ev0 = Prog.ev; Prog.ev = function (type, amount = 1) { ev0.call(Prog, type, amount); Weekly.ev(type, amount); }; }

const Jobs = {
  tab: "quests", timer: 0, greeted: false,
  toClaim() { return (G.today && G.today.quests || []).filter((q) => Prog.claimable(q)).length; },
  badge() { return G.save && G.save.jobs ? Jobs.toClaim() + Weekly.toClaim() + (Weekly.chestReady() ? 1 : 0) + Jobs.ready().length : 0; },
  bestTab() { return Jobs.toClaim() ? "quests" : Weekly.toClaim() || Weekly.chestReady() ? "weekly" : Jobs.ready().length ? "contracts" : "quests"; },

  init() { const sv = G.save; sv.jobs = sv.jobs || []; sv.daily = sv.daily || { last: "", streak: 0 }; },
  dateStr(ms) { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; },
  slots() { const L = G.save.level; return L >= 8 ? 3 : L >= 4 ? 2 : 1; },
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
    if (!Jobs.greeted) { Jobs.greeted = true; if (Jobs.ready().length) return Jobs.open("contracts"); }
    const now = Date.now();
    for (const j of sv.jobs) if (!j.told && now >= j.end) {
      j.told = true; sfx("done"); Shop.renderDock();
      toast(`📦 <b>${CONTRACTS.find((c) => c.id === j.id).name}</b> is finished! Collect it in Jobs.`);
    }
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
      toast(`🎁 Daily reward: <b>${r.text}</b>. Come back tomorrow for day ${(idx + 1) % DAILY.length + 1}!`);
      if (r.chest) Prog.openChest(0, 1);
    };
  },

  // ---------------------------------------------------------------- the Jobs window: one row per job (Start → bar → Collect) + today's goals
  open(tab) {
    if (tab) Jobs.tab = tab;
    const qs = G.today.quests || [], qd = qs.filter((q) => q.done).length, rdy = Jobs.ready().length, wk = Weekly.ensure(), wd = wk.goals.filter((q) => q.done).length;
    UI.win({ icon: "📋", title: "Jobs", theme: "t-jobs", tab: Jobs.tab,
      sub: { quests: "Small goals for today. Finish them all for a +100 XP bonus.", weekly: "Bigger goals for this week. Finish them all for a chest.",
        contracts: "The team works on these while you're away." }[Jobs.tab],
      tabs: [["quests", "⭐", "Today", Jobs.toClaim() || `${qd}/${qs.length}`], ["weekly", "🗓️", "This week", (Weekly.toClaim() + (Weekly.chestReady() ? 1 : 0)) || `${wd}/${wk.goals.length}`], ["contracts", "📦", "Team jobs", rdy || ""]],
      body: `<div class="jb-body"></div>`, onTab: (k) => Jobs.open(k), onClose: () => clearInterval(Jobs.timer) });
    Jobs.render();
    clearInterval(Jobs.timer);
    if (Jobs.tab === "contracts") Jobs.timer = setInterval(() => { if (!$(".jb-body")) return clearInterval(Jobs.timer); Jobs.tick(); }, 1000);
  },
  render() {
    const body = $(".jb-body"), sv = G.save; if (!body) return;
    if (Jobs.tab === "quests") {
      const qs = G.today.quests || [];
      body.innerHTML = `<div class="jq">${qs.map((q, i) => `<div class="jq-row ${q.done && !Prog.claimable(q) ? "done" : ""} ${Prog.claimable(q) ? "claim" : ""}"><span class="jq-ic">${q.done && !Prog.claimable(q) ? "✅" : QUEST_ICON[q.ev] || "•"}</span>
        <div class="jq-txt"><b>${q.text}</b><small>🎁 ${Prog.questReward(q)}</small></div>
        ${Prog.claimable(q) ? `<button class="sbuy big jq-claim" data-qclaim="${i}">Claim</button>` : `<span class="jq-n">${q.done ? "✓" : `${q.ev === "earn" ? money(q.have) : q.have} / ${q.ev === "earn" ? money(q.n) : q.n}`}</span>`}</div>`).join("")}</div>`;
      body.querySelectorAll("[data-qclaim]").forEach((b) => b.onclick = () => { Prog.claimQuest(+b.dataset.qclaim); Jobs.open("quests"); });
      return;
    }
    if (Jobs.tab === "weekly") {
      const wk = Weekly.ensure(), d0 = (wk.week - 1) * 7 + 1, left = wk.week * 7 - sv.day + 1, all = Weekly.chestReady() || wk.chest;
      const num = (q, v) => q.ev === "earn" ? money(v) : v;
      body.innerHTML = `<div class="hintline"><span>🗓️ Week ${wk.week} · days ${d0}–${d0 + 6} · <b>${left} day${left === 1 ? "" : "s"} left</b></span></div>
        <div class="jq">${wk.goals.map((q, i) => { const c = Prog.claimable(q); return `<div class="jq-row ${q.done && !c ? "done" : ""} ${c ? "claim" : ""}"><span class="jq-ic">${q.done && !c ? "✅" : q.icon}</span>
          <div class="jq-txt"><b>${q.text}</b><small>🎁 +${q.xp} XP · ${money(q.cash)}</small>${q.done ? "" : `<div class="sl-bar"><i style="width:${q.have / q.n * 100}%"></i></div>`}</div>
          ${c ? `<button class="sbuy big jq-claim" data-wclaim="${i}">Claim</button>` : `<span class="jq-n">${q.done ? "✓" : `${num(q, q.have)} / ${num(q, q.n)}`}</span>`}</div>`; }).join("")}
          <div class="jq-row wk-chest ${all && !wk.chest ? "ready" : ""}"><span class="jq-ic">🎁</span><div class="jq-txt"><b>Weekly chest</b><small>${wk.chest ? "Opened. A new week brings new goals." : "Finish every goal above to open it"}</small></div>
          ${all && !wk.chest ? `<button class="sbuy big" data-wchest="1">Open it!</button>` : `<span class="jq-n">${wk.chest ? "✓" : "🔒"}</span>`}</div></div>`;
      body.querySelectorAll("[data-wclaim]").forEach((x) => x.onclick = () => { Weekly.claim(+x.dataset.wclaim); Jobs.open("weekly"); });
      const b = body.querySelector("[data-wchest]");
      if (b) b.onclick = () => { wk.chest = true; saveProgress(); UI.close(); Prog.openChest(0, 1).then(() => Jobs.open("weekly")); };
      return;
    }
    if (!Shop.unlocked()) { body.innerHTML = `<p class="empty-note">🔒 Finish your first client to unlock team jobs.</p>`; return; }
    const now = Date.now(), slots = Jobs.slots(), busy = sv.jobs.filter((j) => now < j.end).length, free = sv.jobs.length < slots;
    // four cards that never move: the same parts in the same place, whatever state the job is in
    const card = (c) => {
      const i = sv.jobs.findIndex((j) => j.id === c.id), j = sv.jobs[i], st = !j ? "idle" : now >= j.end ? "done" : "run";
      const pct = !j ? 0 : st === "done" ? 100 : Math.min(100, (now - j.start) / Math.max(1, j.end - j.start) * 100);
      const note = st === "idle" ? (free ? "Ready to start" : "Everyone is busy") : st === "run" ? `👤 ${j.lead} is on it` : `✅ ${j.lead} finished it`;
      const btn = st === "idle" ? `<button class="sbuy big" data-start="${c.id}" ${free ? "" : "disabled"}>▶ Start</button>`
        : st === "run" ? `<button class="sbuy big wait" disabled>⏳ <span class="sl-left">${Jobs.fmt(j.end - now)}</span></button>`
        : `<button class="sbuy big collect" data-collect="${i}">💰 Collect</button>`;
      return `<div class="jcard ${st}" ${st === "run" ? `data-i="${i}"` : ""}>
        <div class="jc-top"><span class="jc-ic">${c.icon}</span><div class="jc-name"><b>${c.name}</b><small>⏱️ ${c.mins >= 60 ? c.mins / 60 + "h" : c.mins + "m"} · ⭐ ${c.xp} XP</small></div><span class="jc-pay">${money(j ? j.pay : Jobs.pay(c))}</span></div>
        <div class="jc-prog"><div class="sl-bar"><i style="width:${pct}%"></i></div><span class="jc-note">${note}</span></div>
        ${btn}</div>`;
    };
    body.innerHTML = `<div class="jc-line"><span>Costs nothing. Start one, come back later, collect.</span><b>👥 ${slots - sv.jobs.length} of ${slots} free</b></div>
      <div class="jgrid">${CONTRACTS.map(card).join("")}</div>`;
    body.querySelectorAll("[data-start]").forEach((b) => b.onclick = () => Jobs.start(b.dataset.start));
    body.querySelectorAll("[data-collect]").forEach((b) => b.onclick = () => Jobs.collect(+b.dataset.collect));
  },
  tick() {                                             // once a second while the window is open
    const sv = G.save, now = Date.now(); let flip = false;
    document.querySelectorAll(".jcard.run").forEach((el) => {
      const j = sv.jobs[+el.dataset.i]; if (!j) return;
      if (now >= j.end) { flip = true; return; }
      el.querySelector(".sl-left").textContent = Jobs.fmt(j.end - now);
      el.querySelector(".sl-bar i").style.width = Math.min(100, (now - j.start) / Math.max(1, j.end - j.start) * 100) + "%";
    });
    if (flip) { sfx("done"); Jobs.render(); Shop.renderDock(); }
  },
};
