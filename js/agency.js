// Office Days — Agency upgrades: level up teammates (Lv 5 = they work on their own), client tiers,
// services (manager, auto-lunch, water delivery, snack fridge), and the "never get stuck" safety nets.
// Loaded after progress.js and before main.js; everything runs at runtime.
"use strict";

// ---------------------------------------------------------------- teammate levels
const TEAM_LV = [
  null,
  { cost: 0,   text: "Starting level", short: "" },
  { cost: 90,  text: "+20% time in their mini-game", short: "⏱️ +20% time", plain: "more time in their mini-game" },
  { cost: 200, text: "Their tasks pay +15%", short: "💰 +15% pay", plain: "their tasks pay +15%" },
  { cost: 360, text: "Never worse than ★★", short: "⭐ never below ★★", plain: "never worse than ★★", need: 4 },
  { cost: 600, text: "Does their tasks on their own ⚙️", short: "⚙️ works alone", plain: "does their tasks alone ⚙️", need: 6 },
];
const AUTO_TIME = 5;                      // seconds a Lv 5 teammate needs for a task on their own

// ---------------------------------------------------------------- client tiers (harder clients, bigger pay)
const TIERS = [
  { name: "Local shops",  icon: "🏪", cost: 0,    need: 1,  pay: 1,   drain: 1,    minSteps: 1, extra: 0,   picky: 0,    desc: "Friendly neighbours with small jobs." },
  { name: "Startups",     icon: "🚀", cost: 250,  need: 3,  pay: 1.6, drain: 1.1,  minSteps: 2, extra: 0,   picky: 0.15, desc: "Bigger budgets, a bit less patience." },
  { name: "Big brands",   icon: "🛍️", cost: 650,  need: 6,  pay: 2.4, drain: 1.2,  minSteps: 3, extra: 0.2, picky: 0.35, desc: "Long projects and picky taste." },
  { name: "Corporations", icon: "🏙️", cost: 1300, need: 10, pay: 3.4, drain: 1.3,  minSteps: 3, extra: 0.5, picky: 0.45, desc: "Huge projects. They want it yesterday." },
  { name: "Celebrities",  icon: "🌟", cost: 2600, need: 15, pay: 5,   drain: 1.4,  minSteps: 3, extra: 1,   picky: 0.6,  desc: "The biggest names. The biggest egos." },
];

// ---------------------------------------------------------------- services
const MANAGER_LV = [
  null,
  { cost: 300,  need: 3, text: "Greets new clients for you" },
  { cost: 650,  need: 5, text: "Also tops up their coffee" },
  { cost: 1100, need: 8, text: "Also delivers finished projects" },
];
const SERVICES = {
  lunch:  { icon: "🍕", name: "Lunch subscription", cost: 150, need: 2, desc: "Deni orders lunch by himself when everyone's half hungry." },
  water:  { icon: "🫙", name: "Water delivery",     cost: 120, need: 2, desc: "Empty water machines get refilled automatically." },
  fridge: { icon: "🧊", name: "Snack fridge",       cost: 220, need: 4, desc: "3 free kitchen snacks every morning." },
};
const MANAGER_NAME = "Mona";

const Agency = {
  tab: "team",

  // ---------------------------------------------------------------- save defaults
  init() {
    const sv = G.save;
    sv.team = sv.team || {}; sv.tiersOwned = sv.tiersOwned || 0; if (typeof sv.tier !== "number") sv.tier = 0;
    sv.services = sv.services || {}; sv.manager = sv.manager || 0; sv.lunchPref = sv.lunchPref || "best";
    if (sv.managerIdx == null) sv.managerIdx = Math.floor(Math.random() * G.img.clients.length);
  },
  lv(name) { return (G.save.team && G.save.team[name]) || 1; },
  has(id) { return !!(G.save.services && G.save.services[id]); },
  tier() { return TIERS[G.save.tier || 0]; },

  // ---------------------------------------------------------------- effects used around the game
  timeMult(who) { return Agency.lv(who) >= 2 ? 1.2 : 1; },
  scoreFloor(who, score) { return Agency.lv(who) >= 4 ? Math.max(score, 0.56) : score; },
  teamBonus(p) { const ts = p.stages.flat(), n = ts.filter((t) => Agency.lv(t.who) >= 3).length; return n ? 1 + 0.15 * n / ts.length : 1; },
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
    G.manager = null; G.lastInput = performance.now(); G.closing = false;
    if (Agency.has("fridge") && !G.today.fridged) { G.today.fridged = true; G.save.kitchenSnacks = (G.save.kitchenSnacks || 0) + 3; }
  },

  // ---------------------------------------------------------------- every frame while you can move
  update(dt) {
    const t = G.today;
    // 😴 away from the keyboard: pause so nothing drains while you're gone
    if (performance.now() - (G.lastInput || 0) > 45000 && !G.busy && !G.eating) { G.lastInput = performance.now(); return pauseMenu(true); }
    // 🌙 closing time: the day always ends, so you can never get stuck on one
    if (!G.closing && (G.clock >= DAY_END || (G.clock >= LAST_CLIENT && !G.projects.length && t.clients < dayGoal(G.save.day)))) {
      G.closing = true; toast("🌙 Closing time! The office is wrapping up."); setTimeout(() => { if (G.state === "play") endDay("closing"); }, 1500); return;
    }
    // 🫙 water delivery
    if (Agency.has("water")) G.today.cups.forEach((c, i) => { if (c <= 0) { G.today.cups[i] = CUPS_MAX; toast("🫙 Water delivery refilled a machine."); } });
    // 🍎 starving and nothing left? the team leaves some fruit
    if (G.hunger <= 10 && !(G.save.kitchenSnacks > 0) && !t.fruitGiven && ((t.lunch && t.lunch.eaten) || G.save.money < 10 || !Shop.unlocked())) {
      t.fruitGiven = true; G.save.kitchenSnacks = 2; toast("🍎 Deni left some fruit on the kitchen table for you."); saveProgress();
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
        sfx("ok"); toast(`⚙️ <b>${t.who === G.save.char ? "You" : t.who}</b> finished: ${GAMES[t.game].task} ${starStr(stars(score))}`);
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
      const home = nearestFree(2160, 250);
      m = G.manager = { x: home.x, y: home.y, home, dir: 0, dist: 0, path: [], job: null, cool: 0, moving: false };
    }
    if (!m.job && G.time > m.cool) {
      const c = G.clients.find((c) => !c.leaving && !c.mad && (
        (c.state === "waiting" && c.proj.stage < 0) ||
        (L >= 2 && (c.state === "seated" || c.state === "waiting") && c.proj.stage >= 0 && !c.proj.ready && c.coffee < 45) ||
        (L >= 3 && (c.state === "seated" || c.state === "waiting") && c.proj.ready)));
      if (c) { m.job = c; const sp = nearestFree(c.x + (c.x > 2300 ? -70 : 70), c.y + 30); m.path = findPath(m, sp); }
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
    if (c.proj.stage < 0 && c.state === "waiting") { sfx("ok"); seatClient(c); toast(`💼 ${MANAGER_NAME} greeted <b>${c.name}</b> for you.`); }
    else if (c.proj.ready && L >= 3) {
      const o = payout(c);
      sfx("coin"); floatText(c.x, c.y - 200, `+${money(o.total)}`, "#9be7b8");
      toast(`💼 ${MANAGER_NAME} delivered to <b>${c.name}</b> · +${money(o.total)} ${starStr(o.st)}`);
      finishDeliver(c, o.total, o.st);
    } else if (L >= 2 && c.coffee < 45) { c.coffee = 100; sfx("pop"); floatText(c.x, c.y - 200, "☕", "#fff8ef"); }
  },
  drawManager(list, t) {
    const m = G.manager; if (!m) return;
    const img = G.img.clients[G.save.managerIdx];
    list.push({ y: m.y, draw: () => { drawShadow(m.x, m.y); drawSprite(img, m.moving ? [1, 0, 2, 0][Math.floor(m.dist / 28) % 4] : 0, m.dir, m.x, m.y); },
      over: () => nameTag(m.x, m.y + 24, `💼 ${MANAGER_NAME}`, "vip") });
  },

  // ---------------------------------------------------------------- auto-lunch (called by shop.js when hunger hits half)
  autoLunch() {
    if (!Agency.has("lunch")) return false;
    const sv = G.save, open = FOODS.filter((f) => sv.day >= f.day && sv.money >= Prog.cost(f.price));
    let f = sv.lunchPref === "best" ? open[open.length - 1] : open.find((x) => x.id === sv.lunchPref);
    if (!f) f = FOODS[0];
    Shop.order(f.id); toast(`🍕 Deni auto-ordered <b>${f.name}</b> for everyone.`);
    return true;
  },

  unlockAt(L) {                        // what this agency level opens up gets a "new" mark on its tab
    if (L < 2) return;
    TEAM_LV.forEach((u, i) => { if (u && u.need === L) Fresh.add(`agency:team:lv${i}`); });
    TIERS.forEach((T, i) => { if (T.need === L) Fresh.add(`agency:clients:${i}`); });
    MANAGER_LV.forEach((m, i) => { if (m && m.need === L) Fresh.add(`agency:services:manager${i}`); });
    for (const [k, v] of Object.entries(SERVICES)) if (v.need === L) Fresh.add(`agency:services:${k}`);
  },
  // ---------------------------------------------------------------- the upgrades screen: one simple idea per tab
  open(tab) {
    if (tab) Agency.tab = tab;
    const sub = { team: "Level up your teammates. At level 5 they work alone, then buy them speed.", desks: "Better desks: each teammate's tasks pay more.", clients: "Choose who walks in. Tougher clients pay more.", services: "Buy once. They run by themselves.", perks: "Yours for good. You pick a new one at every level-up." }[Agency.tab];
    UI.win({ icon: "🏢", title: "Agency", sub, theme: "t-agency", tabs: Fresh.tabs("agency", [["team", "🧑‍💻", "Team"], ["desks", "🖥️", "Desks"], ["clients", "🤝", "Clients"], ["services", "🛎️", "Services"], ["perks", "🃏", "Perks"]]), tab: Agency.tab,
      body: `<div class="ag-body"></div>`, onTab: (k) => Agency.open(k) });
    Agency.render($(".ag-body"));
    Fresh.seen(`agency:${Agency.tab}:`);
  },
  btn(key, cost, need) {
    if (G.save.level < need) return `<span class="need">🔒 Agency level ${need}</span>`;
    return `<button class="sbuy" data-up="${key}" ${G.save.money < cost ? "disabled" : ""}>${bigMoney(cost)}</button>`;
  },
  render(body) {
    const sv = G.save, t = Agency.tab;
    if (t === "team") {
      body.innerHTML = `<div class="tm2-grid">${TEAM_ORDER.map((n) => {
        const L = Agency.lv(n), nx = TEAM_LV[L + 1];
        return `<div class="tm2 ${L >= 5 ? "maxed" : ""}"><img src="${portraitURL(n)}" alt=""><b>${n}</b>${UI.pips(L, 5)}
          ${nx ? `<small>Next: ${nx.plain}</small>` + Agency.btn("team:" + n, nx.cost, nx.need || 1) : Luxe.turboCard(n)}</div>`;
      }).join("")}</div>`;
    } else if (t === "desks") {
      Luxe.renderDesks(body);
    } else if (t === "perks") {
      const owned = Object.keys(sv.perks).filter((id) => sv.perks[id] && PERKS[id]);
      body.innerHTML = owned.length ? `<div class="road-perks">${owned.map((id) => `<div class="rp"><span>${PERKS[id].icon}</span><b>${PERKS[id].name}</b><small>${PERKS[id].desc}</small></div>`).join("")}</div>`
        : `<p class="empty-note">No perks yet. Level up to pick your first one.</p>`;
    } else if (t === "clients") {
      const lp = Prog.levelPay();
      body.innerHTML = `<div class="tiers">${TIERS.map((T, i) => {
        const owned = i <= sv.tiersOwned, active = sv.tier === i;
        const steps = T.minSteps >= 3 ? (T.extra >= 1 ? "4 steps" : T.extra ? "3–4 steps" : "3 steps") : T.minSteps === 2 ? "2–3 steps" : "1–3 steps";
        const est = Math.round(BASE_PAY[Math.max(2, T.minSteps)] * T.pay * lp / 5) * 5;
        const act = active ? `<span class="done-tag">✓ Walking in now</span>` : owned ? `<button class="suse" data-tier="${i}">Take these</button>`
          : i === sv.tiersOwned + 1 ? Agency.btn("tier:" + i, T.cost, T.need) : `<span class="need">🔒 Locked</span>`;
        return `<div class="tier ${active ? "on" : ""} ${owned ? "" : "locked"}"><span class="tr-ic">${T.icon}</span>
          <div class="tr-txt"><b>${T.name}</b><small>About ${money(est)} a project · ${steps}${T.drain > 1 ? " · less patient" : ""}${T.picky ? " · picky" : ""}</small></div>
          <div class="tr-act">${act}</div></div>`;
      }).join("")}</div>`;
    } else {
      const M = sv.manager, mn = MANAGER_LV[M + 1];
      const opts = [["best", "Best I can afford"], ...FOODS.map((f) => [f.id, `${f.icon} ${f.name}`])];
      body.innerHTML = `<div class="svc-grid">
        <div class="svc-card ${M ? "owned" : ""}"><canvas class="mgr" width="48" height="64"></canvas><b>${MANAGER_NAME} the manager</b>${UI.pips(M, MANAGER_LV.length - 1)}
          <small>${mn ? `${M ? "Next" : "She"}: ${mn.text.toLowerCase()}` : "Runs the whole place for you"}</small>
          <div class="sv-act">${mn ? Agency.btn("manager", mn.cost, mn.need) : `<span class="done-tag">✓ Max level</span>`}</div></div>
        ${Object.entries(SERVICES).map(([id, S]) => `<div class="svc-card ${Agency.has(id) ? "owned" : ""}"><span class="sv-ic">${S.icon}</span><b>${S.name}</b><small>${S.desc}</small>
          ${id === "lunch" && Agency.has("lunch") ? `<select class="lunch-pref">${opts.map(([v, l]) => `<option value="${v}" ${sv.lunchPref === v ? "selected" : ""}>${l}</option>`).join("")}</select>` : ""}
          <div class="sv-act">${Agency.has(id) ? `<span class="done-tag">✓ Running</span>` : Agency.btn("svc:" + id, S.cost, S.need)}</div></div>`).join("")}</div>`;
      const cv = body.querySelector(".mgr"), x = cv.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(G.img.clients[sv.managerIdx], 0, 0, 48, 64, 0, 0, 48, 64);
      const sel = body.querySelector(".lunch-pref"); if (sel) sel.onchange = () => { sv.lunchPref = sel.value; saveProgress(); sfx("pop"); };
    }
    body.querySelectorAll("[data-up]").forEach((b) => b.onclick = () => Agency.buy(b.dataset.up));
    body.querySelectorAll("[data-turbo]").forEach((b) => b.onclick = () => Luxe.buyTurbo(b.dataset.turbo));
    body.querySelectorAll("[data-tier]").forEach((b) => b.onclick = () => { sv.tier = +b.dataset.tier; sfx("ok"); saveProgress(); Agency.open(); });
  },
  buy(key) {
    const sv = G.save, pay = (c) => { if (sv.money < c) return false; sv.money -= c; sfx("coin"); return true; };
    const [kind, id] = key.split(":");
    if (kind === "team") {
      const L = Agency.lv(id), nx = TEAM_LV[L + 1]; if (!nx || !pay(nx.cost)) return;
      sv.team[id] = L + 1; sfx("done");
      toast(L + 1 >= 5 ? `⚙️ <b>${id}</b> is Lv 5! They'll do their tasks on their own now.` : `⬆️ <b>${id}</b> is now Lv ${L + 1}: ${nx.text}`);
    } else if (kind === "tier") {
      const i = +id; if (!pay(TIERS[i].cost)) return;
      sv.tiersOwned = i; sv.tier = i; sfx("done"); toast(`${TIERS[i].icon} <b>${TIERS[i].name}</b> unlocked! They'll start walking in.`);
    } else if (kind === "manager") {
      const nx = MANAGER_LV[sv.manager + 1]; if (!nx || !pay(nx.cost)) return;
      sv.manager++; sfx("done"); toast(sv.manager === 1 ? `💼 You hired <b>${MANAGER_NAME}</b>! She'll greet clients for you.` : `💼 ${MANAGER_NAME} levelled up: ${nx.text.toLowerCase()}.`);
    } else if (kind === "svc") {
      if (!pay(SERVICES[id].cost)) return;
      sv.services[id] = true; sfx("done"); toast(`${SERVICES[id].icon} <b>${SERVICES[id].name}</b> is active!`);
      if (id === "fridge") { sv.kitchenSnacks = (sv.kitchenSnacks || 0) + 3; G.today.fridged = true; }
    }
    Prog.ev("buy"); saveProgress(); updateHUD(); Agency.open();
  },
};
