// Office Days — phone mode. Portrait screen: your pill and bars on top, the dock at the bottom, the camera follows you.
// Tap the floor to walk there; tap a person or a thing to walk over and do it. Things that need you but are off the
// screen get an arrow on the screen edge; tap the arrow to go there. Only on phones (or with ?phone=1) — the computer
// version is untouched.
"use strict";

Shop.ICONS.gear = ["......KKKK......", "...KK.KWWK.KK...", "..KWWKKWWKKWWK..", "..KWWWWWWWWWWK..", "...KWWWKKWWWK...", ".KKWWWK..KWWWKK.",
  "KWWWWK....KWWWWK", "KWWWWK....KWWWWK", ".KKWWWK..KWWWKK.", "...KWWWKKWWWK...", "..KWWWWWWWWWWK..", "..KWWKKWWKKWWK..",
  "...KK.KWWK.KK...", "......KKKK......", "................", "................"];

const MARK_GLYPH = { me: "🧍", task: "!", greet: "👋", deliver: "📦", mad: "😠", food: "🛵", cigs: "🚬", eat: "🍽️", arrow: "💤" };

const Phone = {
  on: false, path: null, goal: null, want: null, fx: null, marks: [], arrows: [], top: 0, bot: 0, task: 0,
  H: innerHeight, safeT: 0, safeB: 0, probe: null,
  z: 1, cam: null, snapT: 0, touchT: 0, fingers: 0,           // your zoom, where you're looking (null = on you), gesture bookkeeping
  page: "",                                                   // the shop / lunch / jobs / perks / decor page that's open ("" = none)
  stuck: 0, tries: 0, last: null, repath: 0,

  // ---------------------------------------------------------------- is this a phone? how big is the screen really?
  detect() {
    const q = new URLSearchParams(location.search);
    const force = q.has("phone") ? q.get("phone") !== "0" : null;
    const touch = matchMedia("(pointer: coarse)").matches;
    const on = force !== null ? force : (touch && Math.min(innerWidth, innerHeight) <= 600) || innerWidth <= 560;
    if (on !== Phone.on) {
      Phone.on = on; document.body.classList.toggle("phone", on); document.documentElement.classList.toggle("phone", on);
      if (on) { try { Phone.z = clamp(parseFloat(localStorage.getItem("officeDays.zoom")) || 1, 0.3, 1.9); } catch (e) { Phone.z = 1; } Phone.H = 0; }
    }
    Phone.layout();
  },
  // An app on the iPhone home screen can report a screen that's one status bar too short, which leaves an empty strip
  // at the bottom. When that's what we see, use the real screen height instead.
  measure() {
    let pr = Phone.probe;
    if (!pr) {
      pr = Phone.probe = document.createElement("div");
      pr.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
      document.body.appendChild(pr);
    }
    const cs = getComputedStyle(pr); Phone.safeT = parseFloat(cs.paddingTop) || 0; Phone.safeB = parseFloat(cs.paddingBottom) || 0;
    const app = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches;
    let h = innerHeight;
    if (app && innerHeight > innerWidth && Phone.safeT > 0 && screen.height > h && screen.height - h <= Phone.safeT + 4) h = screen.height;
    if (h !== Phone.H) { Phone.H = h; document.documentElement.style.setProperty("--vh", h + "px"); Phone.size(); }
  },
  size() {                           // the canvas fills the real screen
    const d = window.devicePixelRatio || 1, w = Math.round(innerWidth * d), h = Math.round(Phone.H * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cv.style.width = innerWidth + "px"; cv.style.height = Phone.H + "px";
    const s = Math.max(w / MAP_W, h / MAP_H);                     // behind the title screen: the office fills the screen
    baseView = { s, ox: (w - MAP_W * s) / 2, oy: (h - MAP_H * s) / 2 };
    if (G.state === "play" && G.player) baseView = Phone.camView();
    view = { ...baseView };
  },
  scale() { return (window.devicePixelRatio || 1) * Math.min(innerWidth, Phone.H) / 700; },
  layout() {                         // how much of the screen the top band, the tasks and the dock cover
    if (!Phone.on) return;
    Phone.measure();
    const root = document.documentElement.style, hud = $("#hud");
    if (hud && !hud.hidden && !Phone.page) {
      const st = document.querySelector("#hud .stats"), dk = $("#dock"), ck = document.querySelector("#hud .clock"), pj = $("#projects");
      const band = st ? Math.round(st.getBoundingClientRect().bottom + 8) : 0;
      root.setProperty("--ptop", band + "px");                    // the clock sits just under the bars...
      Phone.top = band;                                            // ...which float over the office: the map starts right under the bars
      const mn = $("#hud-money"), ml = mn ? mn.textContent.length : 0;       // a lot of money: smaller digits, so it never runs into the buttons
      if (mn) mn.style.fontSize = ml > 10 ? "12px" : ml > 8 ? "14px" : ml > 6 ? "16px" : "";
      Phone.bot = dk ? Math.round(Phone.H - dk.getBoundingClientRect().top) : 0;
      Phone.task = 0;                                              // the tasks sit next to the day now, not above the dock
      root.setProperty("--pclk", (ck ? ck.offsetWidth : 150) + "px");       // ...they start where the day pill ends
      root.setProperty("--pstack", Math.max(Phone.top, ck && ck.offsetParent !== null ? Math.round(ck.getBoundingClientRect().bottom + 4) : 0, pj && pj.offsetHeight ? Math.round(pj.getBoundingClientRect().bottom + 4) : 0) + "px");   // where the chips end (news pops up under them)
      root.setProperty("--pmap", Phone.top + "px");
      root.setProperty("--pbot", Phone.bot + "px");
      root.setProperty("--ptask", Phone.task + "px");
    }
    root.setProperty("--tourb", (Phone.bot || Phone.safeB + 88) + Phone.task + 12 + "px");     // Lav's bubble: always just above the dock and the tasks
  },

  // ---------------------------------------------------------------- the camera: on you, or where you dragged it; pinch to zoom
  area() {                           // the part of the canvas the map shows in (canvas px)
    const d = window.devicePixelRatio || 1, hid = $("#hud").hidden, t = (hid ? 0 : Phone.top) * d, b = (hid ? 0 : Phone.bot) * d;
    return { d, cw: cv.width, ch: cv.height, t, b, vh: cv.height - t - b, cx: cv.width / 2, cy: t + (cv.height - t - b) / 2 };
  },
  // The office always fills the screen: you can zoom out until it fits from the top band to the dock, never further
  // (no tiny office with empty bars around it). To see the rest you drag.
  // While you play there's a strip of 54px above (the day and your clients sit there) and below (the yellow button): the same on both sides.
  pad() { return G.state === "play" && !$("#hud").hidden ? 54 * Phone.area().d : 0; },
  zmin() { const a = Phone.area(); return Math.max(a.cw / MAP_W, (a.vh - 2 * Phone.pad()) / MAP_H) / Phone.scale(); },
  camView() {
    const a = Phone.area(), s = Phone.scale() * Math.max(Phone.z, Phone.zmin()), p = G.player, c = Phone.cam || { x: p.x, y: p.y - 90 };
    return Phone.fit({ s, ox: a.cx - c.x * s, oy: a.cy - c.y * s });
  },
  follow() { return Phone.camView(); },
  fit(v, T, B) {                     // keep the map filling the space between the top band and the dock (or between T and B)
    const a = Phone.area(), t = T ?? a.t, bEdge = B ?? a.ch - a.b, vh = bEdge - t;
    const mw = MAP_W * v.s, mh = MAP_H * v.s;
    const lift = B === undefined ? Phone.pad() : 0;     // the top rooms can come down under the chips, the bottom rooms up above the yellow button
    return { s: v.s, ox: mw > a.cw ? clamp(v.ox, a.cw - mw, 0) : (a.cw - mw) / 2, oy: mh > vh - 2 * lift ? clamp(v.oy, bEdge - lift - mh, t + lift) : t + (vh - mh) / 2 };
  },
  look(v) {                          // you moved the camera yourself: remember where it's looking, show it right away
    const a = Phone.area(), f = Phone.fit(v);
    Phone.cam = { x: (a.cx - f.ox) / f.s, y: (a.cy - f.oy) / f.s };
    baseView = f; view = { ...f }; Phone.snapT = performance.now() + 120; Phone.touchT = performance.now();
  },
  zoomAt(z, sx, sy, m) {             // zoom, keeping the map point m under the screen point (sx, sy)
    const a = Phone.area();
    Phone.z = clamp(z, Phone.zmin(), 1.9);
    const s = Phone.scale() * Phone.z;
    m = m || { x: (sx * a.d - view.ox) / view.s, y: (sy * a.d - view.oy) / view.s };
    Phone.look({ s, ox: sx * a.d - m.x * s, oy: sy * a.d - m.y * s });
  },
  keepZoom() { try { localStorage.setItem("officeDays.zoom", Phone.z.toFixed(3)); } catch (e) { /* ignore */ } },     // the pinch is over: your zoom is remembered
  back() { Phone.cam = null; Phone.snapT = 0; },     // glide back to you
  seen(x, y, pad = 30) {             // is this map point on screen (between the band and the dock)?
    const a = Phone.area(), X = view.ox + x * view.s, Y = view.oy + y * view.s, q = pad * a.d;
    return X > q && X < a.cw - q && Y > a.t + q && Y < a.ch - a.b - q;
  },
  home() {                           // the camera always comes back to you
    const idle = performance.now() - Phone.touchT;
    if (!Phone.cam || Phone.fingers || idle < 700 || G.placing) return;       // placing decor: the camera stays where you put it
    const p = G.player, walking = Phone.path || p.moving;
    if (walking ? Phone.seen(p.x, p.y - 60, 20) : idle > 5000 || G.modal) Phone.cam = null;   // looking somewhere else: until you walk into view, or leave it alone
  },
  // the tutorial points at something: show it at the normal zoom, in the space above the bubble.
  // Two things far apart (both water coolers) would mean zooming out to a tiny office: then it shows the nearest one.
  tourView(marks) {
    const a = Phone.area(), card = $("#modal-card"), m = 34, p = G.player;
    const box = (list) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      list.forEach(([a0, b0, a1, b1]) => {
        const cx = (a0 + a1) / 2, cy = (b0 + b1) / 2, hw = Math.max(55, (a1 - a0) / 2), hh = Math.max(55, (b1 - b0) / 2);
        x0 = Math.min(x0, cx - hw); y0 = Math.min(y0, cy - hh); x1 = Math.max(x1, cx + hw); y1 = Math.max(y1, cy + hh);
      });
      return [x0 - m, y0 - m, x1 + m, y1 + m];
    };
    const T = a.t + 8 * a.d, ct = card && card.firstElementChild ? card.getBoundingClientRect().top : Phone.H - 220;
    const B = Math.max(T + 200 * a.d, (ct - 16) * a.d), vh = B - T, full = Phone.scale();
    let [x0, y0, x1, y1] = box(marks);
    if (marks.length > 1 && Math.min(a.cw * 0.94 / (x1 - x0), vh * 0.9 / (y1 - y0)) < full * 0.6 && p) {
      const near = [...marks].sort((q, r) => Math.hypot((q[0] + q[2]) / 2 - p.x, (q[1] + q[3]) / 2 - p.y) - Math.hypot((r[0] + r[2]) / 2 - p.x, (r[1] + r[3]) / 2 - p.y))[0];
      [x0, y0, x1, y1] = box([near]);
    }
    const s = Math.min(full, a.cw * 0.94 / (x1 - x0), vh * 0.9 / (y1 - y0));
    const v = Phone.fit({ s, ox: a.cx - ((x0 + x1) / 2) * s, oy: T + vh / 2 - ((y0 + y1) / 2) * s });      // the map still fills the screen...
    const low = v.oy + y1 * s - B; if (low > 0) v.oy -= low;                                               // ...unless the bubble would cover the spot
    const high = T - (v.oy + y0 * s); if (high > 0 && low <= 0) v.oy += high;
    return v;
  },

  // ---------------------------------------------------------------- walking a path (update() asks this every step)
  go(to, keep) {
    const p = G.player, dst = nearestFree(to.x, to.y);
    Phone.goal = dst; Phone.path = findPath({ x: p.x, y: p.y }, dst); Phone.tries = 0; Phone.stuck = 0; Phone.last = null;
    if (!keep) Phone.want = null;
  },
  stop() { Phone.path = Phone.goal = Phone.want = null; },
  same(a, b) { return a.kind === b.kind && (a.name || "") === (b.name || "") && (a.i ?? "") === (b.i ?? "") && (a.bag || "") === (b.bag || "") && a.c === b.c && !!a.here === !!b.here && (a.id || "") === (b.id || ""); },
  find(w) {                          // the thing we're walking to, as it is right now (people move, labels change)
    let best = null, bd = 1e9;
    for (const it of interactables()) {
      if (it.r <= 1 || it.r >= 9999 || !Phone.same(it, w)) continue;
      const d = Math.hypot(it.x - w.x, it.y - w.y); if (d < bd) { bd = d; best = it; }
    }
    return best;
  },
  steer(dt) {
    if (!Phone.on || !Phone.path) return null;
    const p = G.player;
    if (Phone.want) {
      const it = Phone.find(Phone.want);
      if (!it) { Phone.stop(); return null; }
      if (Math.hypot(it.x - p.x, it.y - p.y) < it.r * 0.85) { Phone.stop(); interact(it); return null; }    // in reach: do it
      Phone.repath -= dt;
      if (Phone.repath <= 0 && Math.hypot(it.x - Phone.want.x, it.y - Phone.want.y) > 30) { Phone.want = it; Phone.repath = 0.6; Phone.go(it, true); }
    }
    let w = Phone.path[0];
    while (w && Math.hypot(w.x - p.x, w.y - p.y) < 8) { Phone.path.shift(); w = Phone.path[0]; }
    if (!w) {
      const it = Phone.want && Phone.find(Phone.want);
      Phone.stop();
      if (it && Math.hypot(it.x - p.x, it.y - p.y) < it.r) interact(it);
      return null;
    }
    const moved = Phone.last ? Math.hypot(p.x - Phone.last.x, p.y - Phone.last.y) : 1;
    Phone.last = { x: p.x, y: p.y };
    Phone.stuck = moved < 0.4 && !G.sitting ? Phone.stuck + dt : 0;
    if (Phone.stuck > 0.45) {                       // something's in the way: find another way, then give up
      Phone.stuck = 0;
      if (++Phone.tries > 2) { Phone.stop(); return null; }
      Phone.path = findPath({ x: p.x, y: p.y }, Phone.goal);
      w = Phone.path[0]; if (!w) return null;
    }
    const dx = w.x - p.x, dy = w.y - p.y, L = Math.hypot(dx, dy) || 1;
    return { x: dx / L, y: dy / L };
  },

  // ---------------------------------------------------------------- what did you tap?
  pick(x, y, extra = 0) {
    let best = null, bd = 1e9;
    const me = G.save.char;
    for (const it of interactables()) {
      if (it.r <= 1 || it.r >= 9999) continue;
      let anchors, rad = 85 + extra;
      if (it.kind === "npc" && !it.here) { const w = G.world.npcs[it.name]; anchors = [[w.sitX + 72, w.sitY + 80]]; }
      else if (it.kind === "desk" || it.kind === "sitdesk") { const w = G.world.npcs[me]; anchors = [[w.sitX + 72, w.sitY + 80]]; }
      else if (it.kind === "client" || (it.kind === "npc" && it.here)) { anchors = [[it.x, it.y - 90], [it.x, it.y - 30]]; rad = 95 + extra; }   // head to feet, standing or seated
      else anchors = [[it.x, it.y - 60]];
      for (const [ax, ay] of anchors) { const d = Math.hypot(x - ax, y - ay); if (d < rad && d < bd) { bd = d; best = it; } }
    }
    return best;
  },
  free() { return G.state === "play" && !G.modal && !G.placing && !G.eating && !G.busy; },
  walkTo(it) {                       // go to a thing and do it when you get there
    const p = G.player; Phone.fx = { x: it.x, y: it.y, t: 0, hit: true };
    if (Math.hypot(it.x - p.x, it.y - p.y) < it.r * 0.85) { Phone.stop(); return interact(it); }
    Phone.want = it; Phone.repath = 0.6; Phone.go(it, true);
  },
  goTask(p) {                        // a task chip: walk to where that task is done
    if (!Phone.free() || !p) return;
    const me = G.save.char, t = p.stage >= 0 && !p.ready ? p.stages[p.stage][0] : null, pl = G.player;
    if (G.sitting) {
      if (t && t.who === me && G.sitting.where === "desk" && G.prompt) { sfx("pop"); return interact(G.prompt); }
      standUp();
    }
    let best = null, bd = 1e9;
    for (const it of interactables()) {
      if (it.r <= 1 || it.r >= 9999) continue;
      const ok = !t ? it.kind === "client" && it.c === p.client : t.who === me ? it.kind === "desk" : it.kind === "npc" && it.name === t.who;
      if (!ok) continue;
      const d = Math.hypot(it.x - pl.x, it.y - pl.y) - (it.here ? 1e5 : 0);       // someone on a break: go to them, not their empty desk
      if (d < bd) { bd = d; best = it; }
    }
    if (best) { sfx("pop"); Phone.back(); Phone.walkTo(best); }
  },
  tap(cx, cy) {
    if (!Phone.free()) return;
    for (const a of Phone.arrows) if (Math.hypot(cx - a.cx, cy - a.cy) < 36) {        // an edge pin: go to whoever its marker belongs to
      sfx("pop"); Phone.back();
      if (a.kind === "me") return;                                                    // "you are over there": just look at you again
      let it = null, bd = 240;
      for (const c of interactables()) {
        if (c.r <= 1 || c.r >= 9999) continue;
        const w = c.kind === "npc" && !c.here && G.world.npcs[c.name];
        const d = Math.min(Math.hypot(c.x - a.x, c.y - a.y), w ? Math.hypot(w.sitX + 72 - a.x, w.sitY + 80 - a.y) : 1e9);
        if (d < bd) { bd = d; it = c; }
      }
      if (!it) return Phone.toward(a.x, a.y + 60, 0);
      return Phone.walkTo(it);
    }
    const d = window.devicePixelRatio || 1, m = { x: (cx * d - view.ox) / view.s, y: (cy * d - view.oy) / view.s };
    if (G.sitting) {
      if (Math.hypot(m.x - G.player.x, m.y - (G.player.y - 90)) < 120 && G.prompt) { sfx("pop"); return interact(G.prompt); }   // your seat: work / eat / get up
      standUp();
    }
    Phone.toward(m.x, m.y, 0);
  },
  toward(x, y, extra) {
    const it = Phone.pick(x, y, extra);
    if (it) return Phone.walkTo(it);
    Phone.fx = { x, y, t: 0, hit: false };
    Phone.go({ x, y });
  },

  // ---------------------------------------------------------------- pictures instead of "!": the face of who you're going to, one icon for every client
  PIX: { client: ["............", "....KKKK....", "...KK..KK...", ".KKKKKKKKKK.", ".KTTTTTTTTK.", ".KTTTTTTTTK.", ".KKKKWWKKKK.", ".KttKWWKttK.", ".KttttttttK.", ".KKKKKKKKKK.", "............", "............"] },
  pics: {},
  pix(k) {                           // a small pixel icon as a canvas
    if (Phone.pics[k]) return Phone.pics[k];
    const g = Phone.PIX[k], c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = g.length * 4;
    g.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") { x.fillStyle = Shop.PAL[ch]; x.fillRect(i * 4, j * 4, 4, 4); } }));
    return Phone.pics[k] = c;
  },
  face(n) { const k = "f:" + n; return Phone.pics[k] || (G.img[n] ? Phone.pics[k] = portraitCanvas(G.img[n], 64) : null); },
  markPic(kind, who) {               // what goes in the bubble: { face } or { icon }, or null for the usual glyph
    if (kind === "task" && who) { const f = Phone.face(who); return f ? { face: f } : null; }
    if (kind === "me") { const f = Phone.face(G.save.char); return f ? { face: f } : null; }
    if (kind === "greet" || kind === "deliver") return { icon: Phone.pix("client") };
    return null;
  },
  putPic(pic, X, Y, r) {             // into a bubble of radius r around (X, Y)
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (pic.face) {
      ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "#fff8ef"; ctx.fillRect(X - r, Y - r, r * 2, r * 2);
      ctx.drawImage(pic.face, X - r, Y - r * 0.92, r * 2, r * 2);
    } else { const q = r * 1.5; ctx.drawImage(pic.icon, X - q / 2, Y - q / 2 + q * 0.04, q, q); }
    ctx.restore();
  },
  bubble(x, y, kind, t, up, pic) {   // the same marker as on a computer, a bit bigger, with a picture in it
    const { s, ox, oy } = view, d = window.devicePixelRatio || 1, bob = Math.sin(t * 5) * 6, k = up ? -1 : 1;
    const R = Math.max(25 * s, 19 * d), X = ox + x * s, Y = oy + (y + bob) * s - k * (R - 22 * s);     // the tip of the tail stays where it was
    ctx.fillStyle = kind === "deliver" ? "#5fd08a" : "#ffcf4a"; ctx.strokeStyle = "#3a2e3f"; ctx.lineWidth = Math.max(4 * s, 2.5 * d);
    ctx.beginPath(); ctx.moveTo(X - 8 * s, Y + k * (R - 3 * s)); ctx.lineTo(X, Y + k * (R + 11 * s)); ctx.lineTo(X + 8 * s, Y + k * (R - 3 * s)); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(X, Y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    Phone.putPic(pic, X, Y, pic.face ? R - ctx.lineWidth * 1.4 : R);
  },

  // ---------------------------------------------------------------- "what now?": one button that always knows your next step
  nextTask() {                       // get paid first, then whoever is running out of patience, then say hi to someone new
    if (!G.projects || !G.save) return null;
    const me = G.save.char; let best = null, bs = 1e9;
    for (const p of G.projects) {
      const c = p.client; if (!c || c.leaving || c.mad) continue;
      let sc, who = null;
      if (p.ready) { if (!c.sat) continue; sc = -1e6 + patienceLeft(c); }
      else if (p.stage < 0) { if (!c.sat) continue; sc = 1e6; }
      else {
        const t = p.stages[p.stage].find((x) => !x.done); if (!t) continue;
        if (t.who !== me && Agency.autoProgress(t.who) != null) continue;          // they're doing it on their own
        const st = G.npc[t.who]; who = t.who;
        sc = patienceLeft(c) + (st && st.state !== "sit" ? 5e5 : 0);                // someone on a break: only when there's nothing else
      }
      if (sc < bs) { bs = sc; best = { p, who, kind: p.ready ? "pay" : p.stage < 0 ? "hi" : "task" }; }
    }
    return best;
  },
  nextBtn() {
    const b = Phone.nextEl; if (!b) return;
    const n = Phone.on && G.state === "play" && !G.modal && !G.placing && !G.eating && !G.busy && !Tut.on() && !(G.tourMarks && G.tourMarks.length) ? Phone.nextTask() : null;
    Phone.next = n; b.hidden = !n; if (!n) return;
    const cn = n.p.client.name, me = n.who === G.save.char;
    const txt = n.kind === "pay" ? `Deliver to ${cn}` : n.kind === "hi" ? `Greet ${cn}` : me ? "Do your task" : `Go to ${n.who}`;
    const key = n.kind + ":" + txt;
    if (b.dataset.k !== key) {
      b.dataset.k = key; b.className = n.kind;
      b.innerHTML = `<img src="${n.who ? portraitURL(n.who) : clientPortraitURL(n.p.client.idx)}" alt=""><span><small>${n.kind === "pay" ? "GET PAID" : "NEXT STEP"}</small><b>${txt}</b></span><i>›</i>`;
    }
  },

  // ---------------------------------------------------------------- drawn over the map: the tap ring, the edge arrows
  draw(t) {
    if (!Phone.on || G.state !== "play") { Phone.arrows = []; return; }
    const d = window.devicePixelRatio || 1, { s, ox, oy } = view;
    if (Phone.fx) {
      const f = Phone.fx; f.t += 1 / 60;
      if (f.t > 0.5) Phone.fx = null;
      else {
        const k = f.t / 0.5; ctx.strokeStyle = f.hit ? `rgba(255,210,63,${1 - k})` : `rgba(255,255,255,${0.9 - k})`; ctx.lineWidth = 4 * d;
        ctx.beginPath(); ctx.ellipse(ox + f.x * s, oy + f.y * s, (14 + 30 * k) * d, (7 + 15 * k) * d, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    const pad = 34 * d, L = pad, R = cv.width - pad, T = (Phone.top + 40) * d + pad, B = cv.height - (Phone.bot + 54) * d - pad;
    const cx = (L + R) / 2, cy = (T + B) / 2;
    Phone.arrows = [];
    const pl = G.player;
    if (Phone.cam && pl && !Phone.seen(pl.x, pl.y - 60, 0)) Phone.marks.push({ x: pl.x, y: pl.y - 120, kind: "me" });
    for (const m of Phone.marks) {
      if (!MARK_GLYPH[m.kind]) continue;
      const X = ox + m.x * s, Y = oy + (m.y + 60) * s;
      if (X > L - pad && X < R + pad && Y > T - pad && Y < B + pad) continue;        // on screen: its own marker is enough
      const dx = X - cx, dy = Y - cy;
      const k = Math.min(dx ? (dx > 0 ? R - cx : L - cx) / dx : 1e9, dy ? (dy > 0 ? B - cy : T - cy) / dy : 1e9);
      const px = cx + dx * k, py = cy + dy * k;
      if (Phone.arrows.some((a) => Math.hypot(a.cx * d - px, a.cy * d - py) < 56 * d)) continue;
      Phone.arrows.push({ cx: px / d, cy: py / d, x: m.x, y: m.y, kind: m.kind });
      const pic = Phone.markPic(m.kind, m.who);
      const ang = Math.atan2(dy, dx), r = 24 * d, bob = Math.sin(t * 6) * 3 * d;
      const ax = px + Math.cos(ang) * bob, ay = py + Math.sin(ang) * bob;
      ctx.fillStyle = m.kind === "mad" ? "#ff8a7a" : m.kind === "me" ? "#8fd8ff" : m.kind === "deliver" ? "#5fd08a" : "#ffcf4a"; ctx.strokeStyle = "#2b2230"; ctx.lineWidth = 3 * d;
      ctx.beginPath();                                              // a pin pointing at it: round head, sharp tip
      ctx.moveTo(ax + Math.cos(ang) * (r + 14 * d), ay + Math.sin(ang) * (r + 14 * d));
      ctx.arc(ax, ay, r, ang + 0.55, ang - 0.55 + Math.PI * 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (pic) { Phone.putPic(pic, ax, ay, pic.face ? r - 4 * d : r); continue; }
      ctx.fillStyle = "#2b2230"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = m.kind === "task" ? `bold ${26 * d}px 'Pixelify Sans', sans-serif` : `${20 * d}px sans-serif`;
      ctx.fillText(MARK_GLYPH[m.kind], ax, ay + 1 * d);
    }
  },
};

// ---------------------------------------------------------------- hooks into the game loop (main.js calls these by name)
{
  const camStep0 = camStep;
  camStep = function (dt) {
    if (Phone.on && G.state === "play" && G.player) { Phone.home(); baseView = Phone.camView(); }
    document.body.classList.toggle("touring", !!(Phone.on && G.tourMarks && G.tourMarks.length));   // the tutorial is pointing at something: clear the way
    const r = camStep0(dt);
    if (Phone.on && performance.now() < Phone.snapT && !(G.tourMarks && G.tourMarks.length)) view = { ...baseView };     // while you drag or pinch: no lag
    return r;
  };
  const render0 = render;
  render = function (t) { Phone.marks = []; render0(t); Phone.draw(t); };
  const marker0 = marker;
  marker = function (x, y, kind, t, up, who) {
    if (!Phone.on) return marker0.apply(this, arguments);
    Phone.marks.push({ x, y, kind, who });
    const pic = Phone.markPic(kind, who);
    return pic ? Phone.bubble(x, y, kind, t, up, pic) : marker0.apply(this, arguments);
  };
  const place0 = placeTourCard;                  // the tutorial bubble never moves on a phone (phone.css pins it above the dock)
  placeTourCard = function (card, rects) {
    if (!Phone.on) return place0(card, rects);
    if (card.style.left || card.style.top) card.style.left = card.style.top = "";
  };
  const startDay0 = startDay;
  startDay = function () { Phone.stop(); Phone.back(); const r = startDay0.apply(this, arguments); setTimeout(Phone.layout, 50); return r; };
}

// ---------------------------------------------------------------- fingers: tap, drag to look around, pinch to zoom
{
  const pts = new Map();
  let g = null;                                  // the gesture: { mode: "tap" | "pan" | "pinch", ... }
  const two = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const canLook = () => G.state === "play" && G.player && !(G.tourMarks && G.tourMarks.length);
  cv.addEventListener("pointerdown", (e) => {
    if (!Phone.on) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); Phone.fingers = pts.size;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (pts.size === 1) {
      g = { mode: "tap", x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, ly: e.clientY };
      if (G.placing) G.placing.mouse = Shop.mouseMap(e);          // placing decor: show it under your finger
    }
    else if (pts.size === 2 && canLook()) {
      const m = two(), d = window.devicePixelRatio || 1;
      g = { mode: "pinch", d0: m.d, z0: Phone.z, at: { x: (m.x * d - view.ox) / view.s, y: (m.y * d - view.oy) / view.s } };
    }
  });
  cv.addEventListener("pointermove", (e) => {
    const p = pts.get(e.pointerId); if (!Phone.on || !p || !g) return;
    p.x = e.clientX; p.y = e.clientY;
    if (g.mode === "pinch" && pts.size >= 2) { const m = two(); Phone.zoomAt(g.z0 * m.d / g.d0, m.x, m.y, g.at); return; }
    if (g.mode === "tap" && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 12 && canLook()) { g.mode = "pan"; g.lx = e.clientX; g.ly = e.clientY; }
    if (g.mode === "pan") {
      const d = window.devicePixelRatio || 1;
      Phone.look({ s: view.s, ox: view.ox + (e.clientX - g.lx) * d, oy: view.oy + (e.clientY - g.ly) * d });
      g.lx = e.clientX; g.ly = e.clientY;
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId); Phone.fingers = pts.size;
    if (!Phone.on || !g) return;
    if (g.mode === "tap" && !pts.size && e.type === "pointerup" && performance.now() - g.t < 600) Phone.tap(e.clientX, e.clientY);
    if (g.mode === "pinch" && pts.size < 2) Phone.keepZoom();
    if (g.mode === "pinch" && pts.size === 1) { const [r] = [...pts.values()]; g = { mode: "pan", lx: r.x, ly: r.y }; }      // one finger left: keep dragging
    else if (!pts.size) g = null;
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", (e) => {          // a mouse wheel zooms too (handy with ?phone=1 on a computer)
    if (!Phone.on || !canLook() || G.modal) return;
    e.preventDefault(); Phone.zoomAt(Phone.z * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); Phone.keepZoom();
  }, { passive: false });
  // the page itself never zooms or scrolls, and a finger counts as "you're here" (no idle pause while you play)
  for (const ev of ["gesturestart", "gesturechange", "dblclick"]) document.addEventListener(ev, (e) => { if (Phone.on) e.preventDefault(); }, { passive: false });
  addEventListener("pointerdown", () => { G.lastInput = performance.now(); }, true);
  // an iPhone only lets sound start from a finger, and stops it when you leave the app: wake it on every touch
  const wake = () => { try { if (AC && AC.state !== "running") AC.resume(); } catch (e) { /* no sound: fine */ } };
  addEventListener("touchend", wake, true); addEventListener("click", wake, true);

  const set = document.createElement("button");
  set.id = "btn-set"; set.title = "Settings"; set.innerHTML = Shop.icon("gear");
  set.onclick = () => {
    if (Phone.page && G.modal) { if (UI.onEsc) UI.onEsc(); else UI.close(); }          // on a shop page: back to the office first
    if (G.state === "play" && !G.modal && !G.placing && !G.eating) { sfx("pop"); Phone.stop(); pauseMenu(); }
  };
  $("#hud").appendChild(set);
  const nx = Phone.nextEl = document.createElement("button");
  nx.id = "btn-next"; nx.hidden = true; nx.title = "Next step";
  nx.onclick = () => { if (Phone.next && Phone.free()) Phone.goTask(Phone.next.p); };
  $("#hud").appendChild(nx);
  setInterval(Phone.nextBtn, 250);
  $("#prompt").addEventListener("click", () => { if (Phone.on && G.prompt && Phone.free()) { sfx("pop"); Phone.stop(); interact(G.prompt); } });
  $("#projects").addEventListener("click", (e) => {
    const card = e.target.closest(".pcard"); if (!Phone.on || !card) return;
    Phone.goTask(G.projects[[...card.parentNode.children].indexOf(card)]);
  });
  // A phone has no mouse and no keys: in any window, "click" and "press SPACE" are said for fingers.
  const fingerWords = (root) => {
    const w = root.nodeType === 3 ? null : document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w ? w.nextNode() : root; n; n = w ? w.nextNode() : null) {
      const t = n.nodeValue; if (!/click|press|SPACE/i.test(t)) continue;
      const r = t.replace(/\bClick\b/g, "Tap").replace(/\bclick\b/g, "tap").replace(/\bPress\b/g, "Tap").replace(/\bpress\b/g, "tap").replace(/\bSPACE\b/g, "Cut");
      if (r !== t) n.nodeValue = r;
    }
  };
  new MutationObserver((list) => {
    if (!Phone.on) return;
    for (const m of list) for (const nd of m.addedNodes) if (nd.nodeType === 1 || nd.nodeType === 3) fingerWords(nd);
  }).observe($("#modal-card"), { childList: true, subtree: true });

  // The shop, lunch, jobs, perks and decor open as whole pages; the dock stays underneath as the nav bar:
  // tap another button to switch page, tap the lit one (or the X) to go back to the office.
  const paged = () => {
    const w = Phone.on && !$("#modal").hidden && document.querySelector("#modal-card > .wnd");
    const m = w && /(?:^| )t-(shop|office|agency|jobs|food)(?: |$)/.exec(w.className);
    const pg = m ? m[1] : "";
    if (pg === Phone.page) return;
    Phone.page = pg; document.body.classList.toggle("paged", !!pg); document.body.dataset.page = pg;
    if (!pg) setTimeout(Phone.layout, 0);
  };
  new MutationObserver(paged).observe($("#modal-card"), { childList: true });
  new MutationObserver(paged).observe($("#modal"), { attributes: true, attributeFilter: ["hidden"] });
  $("#dock").addEventListener("click", (e) => {
    const b = e.target.closest(".dock-btn");
    if (!Phone.on || !b || !Phone.page || !G.modal) return;
    const same = b.id === "btn-" + Phone.page;
    if (UI.onEsc) UI.onEsc(); else UI.close();           // close this page...
    paged();
    if (same) { sfx("pop"); e.stopPropagation(); e.preventDefault(); }      // ...and the lit button just goes back to the office; any other opens its page
  }, true);
  addEventListener("resize", () => { Phone.detect(); if (Phone.on) { Phone.H = 0; Phone.layout(); } });
  setInterval(Phone.layout, 300);
  Phone.detect();
}
