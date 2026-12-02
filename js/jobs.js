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

const Jobs = {
  tab: "contracts", timer: 0, greeted: false,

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
    if (!c || sv.jobs.length >= Jobs.slots()) return;
    const now = Date.now();
    sv.jobs.push({ id, lead: pick(TEAM_ORDER.filter((n) => n !== sv.char)), start: now, end: now + c.mins * 60000, pay: Jobs.pay(c), xp: c.xp });
    sfx("ok"); saveProgress(); Shop.renderDock(); Jobs.open();
  },
  collect(i) {
    const sv = G.save, j = sv.jobs[i]; if (!j || Date.now() < j.end) return;
    sv.jobs.splice(i, 1); sv.money += j.pay; Prog.addXP(j.xp, true);
    sfx("coin"); setTimeout(() => sfx("done"), 150);
    saveProgress(); updateHUD(); Shop.renderDock(); Jobs.open();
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

  // ---------------------------------------------------------------- the Jobs window: contracts + today's quests
  open(tab) {
    if (tab) Jobs.tab = tab;
    const qs = G.today.quests || [], qd = qs.filter((q) => q.done).length, rdy = Jobs.ready().length;
    UI.win({ icon: "📋", title: "Jobs", theme: "t-jobs", tab: Jobs.tab,
      sub: Jobs.tab === "contracts" ? "Your team works on these in the background, even when the game is closed." : "Small goals for today. Finish them all for a +100 XP bonus.",
      tabs: [["contracts", "📦", "Contracts", rdy ? `${rdy} done` : ""], ["quests", "⭐", "Today's quests", `${qd}/${qs.length}`]],
      body: `<div class="jb-body"></div>`, onTab: (k) => Jobs.open(k), onClose: () => clearInterval(Jobs.timer) });
    Jobs.render();
    clearInterval(Jobs.timer);
    if (Jobs.tab === "contracts") Jobs.timer = setInterval(() => { if (!$(".jb-body")) return clearInterval(Jobs.timer); Jobs.tick(); }, 1000);
  },
  render() {
    const body = $(".jb-body"), sv = G.save; if (!body) return;
    if (Jobs.tab === "quests") {
      const qs = G.today.quests || [];
      body.innerHTML = `<div class="jq">${qs.map((q) => `<div class="jq-row ${q.done ? "done" : ""}"><span class="jq-ic">${q.done ? "✅" : QUEST_ICON[q.ev] || "•"}</span>
        <div class="jq-txt"><b>${q.text}</b><small>🎁 ${Prog.questReward(q)}</small></div>
        <span class="jq-n">${q.done ? "Done" : `${q.ev === "earn" ? money(q.have) : q.have} / ${q.ev === "earn" ? money(q.n) : q.n}`}</span></div>`).join("")}</div>`;
      return;
    }
    if (!Shop.unlocked()) { body.innerHTML = `<p class="empty-note">🔒 Finish your first client to unlock contracts.</p>`; return; }
    const now = Date.now(), slots = Jobs.slots(), free = sv.jobs.length < slots;
    const slot = (i) => {
      const j = sv.jobs[i];
      if (j) {
        const c = CONTRACTS.find((x) => x.id === j.id), done = now >= j.end, k = Math.min(1, (now - j.start) / Math.max(1, j.end - j.start));
        return `<div class="slot ${done ? "done" : "run"}" data-i="${i}"><span class="sl-ic">${c.icon}</span><div class="sl-main"><b>${c.name}</b>
          ${done ? `<small>${j.lead} finished it!</small>` : `<small>${j.lead} is on it · <span class="sl-left">${Jobs.fmt(j.end - now)}</span> left</small><div class="sl-bar"><i style="width:${k * 100}%"></i></div>`}</div>
          ${done ? `<button class="sbuy collect" data-collect="${i}">Collect ${money(j.pay)}</button>` : `<span class="sl-pay">${money(j.pay)}</span>`}</div>`;
      }
      if (i < slots) return `<div class="slot empty"><span class="sl-ic">➕</span><div class="sl-main"><b>Free slot</b><small>Pick a contract below to start it.</small></div></div>`;
      return `<div class="slot locked"><span class="sl-ic">🔒</span><div class="sl-main"><b>Extra slot</b><small>Unlocks at Agency level ${Jobs.slotNeed(i)}.</small></div></div>`;
    };
    body.innerHTML = `<div class="slots">${[0, 1, 2].map(slot).join("")}</div>
      <div class="jb-h">Start a contract <small>Every task you finish in the office knocks 2 minutes off.</small></div>
      <div class="offers">${CONTRACTS.map((c) => `<div class="offer"><span class="of-ic">${c.icon}</span><b>${c.name}</b><small>${Jobs.dur(c.mins)}</small>
        <div class="of-rw">${money(Jobs.pay(c))} · ${c.xp} XP</div><button class="sbuy" data-start="${c.id}" ${free ? "" : "disabled"}>${free ? "Start" : "No free slot"}</button></div>`).join("")}</div>`;
    body.querySelectorAll("[data-start]").forEach((b) => b.onclick = () => Jobs.start(b.dataset.start));
    body.querySelectorAll("[data-collect]").forEach((b) => b.onclick = () => Jobs.collect(+b.dataset.collect));
  },
  tick() {                                             // once a second while the window is open
    const sv = G.save, now = Date.now(); let flip = false;
    document.querySelectorAll(".slot.run").forEach((el) => {
      const j = sv.jobs[+el.dataset.i]; if (!j) return;
      if (now >= j.end) { flip = true; return; }
      el.querySelector(".sl-left").textContent = Jobs.fmt(j.end - now);
      el.querySelector(".sl-bar i").style.width = Math.min(100, (now - j.start) / Math.max(1, j.end - j.start) * 100) + "%";
    });
    if (flip) { sfx("done"); Jobs.render(); Shop.renderDock(); }
  },
};
