// Office Days — the seven role mini-games (easy, cozy versions). Each resolves with a score from 0 to 1.
"use strict";

const MG = {};

// ------------------------------------------------------------------ shared frame (header, timer, hint)
function mgFrame(game, ctx, { ins, seconds }) {
  const card = showModal(`<div class="mg-head"><div class="pp"></div><div><h3>${titleOf(game, ctx)}</h3>
      <div class="ins">${ins}</div></div><button class="hint-btn" title="Show a hint">💡 Hint</button></div>
    ${seconds ? `<div class="timer"><i></i></div>` : ""}<div class="hint-box" hidden></div><div class="mg-body"></div>`);
  card.querySelector(".pp").appendChild(portraitCanvas(G.img[ctx.who], 56));
  const body = card.querySelector(".mg-body"), hintBox = card.querySelector(".hint-box");
  let raf = 0, stopped = false, onHint = null;
  card.querySelector(".hint-btn").onclick = () => {
    sfx("pop");
    const msg = onHint ? onHint() : null;
    if (msg) { hintBox.hidden = false; hintBox.innerHTML = "💡 " + msg; }
  };
  return {
    card, body,
    hint(fn) { onHint = fn; },
    start(onTimeout) {
      if (!seconds) return;
      const total = seconds * ctx.timeMult * 1000, t0 = performance.now(), bar = card.querySelector(".timer i");
      const tick = (now) => {
        if (stopped) return;
        const left = Math.max(0, 1 - (now - t0) / total);
        bar.style.width = left * 100 + "%";
        if (left <= 0) { stopped = true; onTimeout(); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    },
    stop() { stopped = true; cancelAnimationFrame(raf); },
  };
}
const VARIANT_TITLE = {
  "chat:replies": "💬 Quick Replies", "chat:words": "🔎 Word Catcher", "brand:paint": "🎨 Paint the Logo",
  "video:steady": "🎬 Beat Cut", "video:tricky": "🎬 Beat Cut", "plan:normal": "🗂️ Icon Match", "spot:normal": "🔍 Spot the Difference",
  "code:builder": "🧱 Block Stack", "code:squash": "🐛 Bug Squash", "post:normal": "📱 Photo Pick",
};
const titleOf = (game, ctx) => VARIANT_TITLE[`${game}:${ctx.variant}`] || `${GAMES[game].icon} ${GAMES[game].title}`;
const glow = (el) => { if (!el) return; el.classList.remove("glow"); void el.offsetWidth; el.classList.add("glow"); };

function mgResult(score, ctx) {
  return new Promise((resolve) => {
    const st = stars(score);
    const title = st === 3 ? "Amazing work!" : st === 2 ? "Nice job!" : "Done — it'll do!";
    const card = showModal(`<div class="result"><div class="stars">${starStr(st)}</div><h3>${title}</h3>
      <p style="color:var(--muted)">${ctx.who === G.save.char ? "Solid work." : `${ctx.who} gives you a thumbs up.`}</p>
      <div class="actions" style="justify-content:center"><button class="btn green">Continue</button></div></div>`);
    sfx(st === 3 ? "done" : "ok");
    let active = true;
    const go = () => { if (!active) return; active = false; removeEventListener("keydown", onKey); closeModal(); resolve(); };
    const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
    card.querySelector("button").onclick = go;
    setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 250);
  });
}

// ------------------------------------------------------------------ variants, tutorials, previews
const VARIANTS = {
  chat: [["replies", 0.65], ["words", 1]], brand: [["paint", 1]], video: [["steady", 0.75], ["tricky", 1]],
  plan: [["normal", 1]], spot: [["normal", 1]], code: [["builder", 0.55], ["squash", 1]], post: [["normal", 1]],
};
const HOWTO = {
  chat: {
    replies: ["The client asks 3 simple questions.", "Pick the <b>friendliest</b> answer each time."],
    words: ["Read what the client says.", "Tap the 3 important words: the <b>style</b>, <b>who it's for</b> and <b>what they need</b>."],
  },
  brand: {
    paint: ["Copy the logo on the left.", "Click a <b>colour</b>, then click a part of your logo to paint it."],
  },
  video: {
    steady: ["White markers slide toward the <b>yellow line</b>.", "Press <b>SPACE</b> when one touches it."],
    tricky: ["White markers slide toward the <b>yellow line</b> — some come late.", "Press <b>SPACE</b> when one touches it."],
  },
  plan: { normal: ["Click a task, then click the person with the <b>same icon</b>."] },
  spot: { normal: ["Click the <b>3 things</b> that look different on the right website."] },
  code: {
    builder: ["Click the blocks from top to bottom: <b>menu</b>, <b>big title</b>, <b>pictures</b>, <b>footer</b>."],
    squash: ["Bugs 🐛 pop up in the windows.", "<b>Click them</b> before they hide!"],
  },
  post: { normal: ["Pick the photo that fits the business.", "3 photos, one at a time."] },
};
// what the teammate says when you sit down with them (this is where you learn what the client wants)
const BRIEF = {
  chat: { replies: "{biz} is on the phone. Help me answer them nicely!", words: "{biz} is telling us what they need. Catch the important words!" },
  brand: { mood: "{biz} wants a <b>{mood}</b> logo — it's for <b>{aud}</b>. Let's make it!", memory: "I made a logo for {biz}. Remember it and build it again!" },
  video: { steady: "Let's cut the {biz} video to the beat!", tricky: "Let's cut the {biz} video — the music is a bit tricky!" },
  plan: { normal: "{biz} needs some dev work. Let's give each task to the right person." },
  spot: { normal: "I built the {biz} website. Help me find what's different from Deni's design." },
  code: { builder: "Let's put the {biz} website together!", squash: "There are bugs in the {biz} code — squash them!" },
  post: { normal: "Time to post for {biz}! Their vibe is <b>{mood}</b> and their followers are <b>{aud}</b>." },
};
function pickVariant(game) { const r = Math.random(); return VARIANTS[game].find(([, p]) => r < p)[0]; }

function mgIntro(game, ctx) {
  return new Promise((resolve) => {
    const solo = ctx.who === G.save.char;
    const card = showModal(`<div class="intro"><div class="intro-who"><div class="pic"></div><b>${solo ? "Your desk" : ctx.who}</b></div>
      <div class="intro-txt"><h3>${titleOf(game, ctx)}</h3>
        <ol class="steps">${HOWTO[game][ctx.variant].map((l) => `<li><span>${l}</span></li>`).join("")}</ol></div></div>
      <div class="actions"><button class="btn secondary" data-v="0">Later</button><button class="btn green" data-v="1">Start ▶</button></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img[ctx.who], 96));
    let active = true;
    const go = (v) => { if (!active) return; active = false; removeEventListener("keydown", onKey); sfx(v ? "ok" : "pop"); if (!v) closeModal(); resolve(v); };
    const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); e.stopImmediatePropagation(); go(true); } };
    card.querySelectorAll("[data-v]").forEach((bt) => bt.onclick = () => go(bt.dataset.v === "1"));
    setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 250);
  });
}

MG.play = async function (game, ctx) {
  ctx.variant = pickVariant(game);
  if (!(await mgIntro(game, ctx))) return null;
  return clamp(await MG[game](ctx), 0, 1);          // the result screen (with what you earned) comes from main.js
};

// ================================================================== 1. Client Chat (Lav, Gimi, Edin)
const REPLIES = [
  { q: "Hi! Can it be ready by Friday?", good: "Let me check with the team — we'll do our best! 👍", bad: ["Friday? Haha, no.", "Whatever, sure."] },
  { q: "Our budget is a bit small this month...", good: "No problem, let's find a plan that fits you.", bad: ["Then come back next year.", "Money first, talk later."] },
  { q: "I'm not sure what I want yet.", good: "That's okay! Tell me what you love about your business.", bad: ["Then why are you here?", "Just pick anything."] },
  { q: "Can you make it a bit bigger?", good: "Sure! I'll make a bigger version so you can compare.", bad: ["No, it's perfect.", "Bigger is ugly."] },
  { q: "We want it to feel {mood}.", good: "Love that — we'll keep everything {mood}! ✨", bad: ["We'll just do something random.", "We don't do {mood}."] },
  { q: "Can I send feedback later?", good: "Of course — whenever it suits you.", bad: ["No feedback allowed.", "Now or never."] },
  { q: "Our customers are mostly {aud}.", good: "Perfect, we'll design it with {aud} in mind.", bad: ["Doesn't matter who they are.", "We'll ignore that."] },
  { q: "Thanks for meeting us today!", good: "Thanks for coming in — happy to help! 😊", bad: ["Yeah, yeah.", "Make it quick."] },
];
const RAMBLES = [
  "Hi! We're {biz} and we want our new {ITEM} to feel really {MOOD}. Most of our customers are {AUD}. Thanks so much!",
  "Hello! {biz} needs a {ITEM}. Something {MOOD} please — our customers are mostly {AUD}.",
  "Hey! Quick one: a {MOOD} {ITEM} for {biz}. It's mainly for {AUD}. You guys are the best!",
];
MG.chat = function (ctx) {
  const b = ctx.brief, moodW = MOODS[b.mood].words[0], audW = AUDIENCES[b.audience].word;
  if (ctx.variant === "words") {
    return new Promise((resolve) => {
      const ui = mgFrame("chat", ctx, { ins: "Tap the 3 words that matter.", seconds: 45 });
      const text = pick(RAMBLES).replace("{biz}", b.business);
      const keys = { "{ITEM}": b.item, "{MOOD}": moodW, "{AUD}": audW };
      ui.body.innerHTML = `<div class="ramble">${text.split(" ").map((w) => {
        const k = Object.keys(keys).find((kk) => w.includes(kk));
        return k ? `<span class="w" data-k="1">${w.replace(k, keys[k])}</span>` : `<span class="w">${w}</span>`;
      }).join(" ")}</div><p style="color:var(--muted);margin-top:10px">Found: <b class="found">0</b>/3 · the vibe, who it's for, what they need</p>`;
      let found = 0, miss = 0, over = false;
      const finish = () => { if (over) return; over = true; ui.stop(); setTimeout(() => resolve(found / 3 - miss * 0.05), 400); };
      ui.body.querySelectorAll(".w").forEach((w) => w.onclick = () => {
        if (over || w.classList.contains("hit")) return;
        if (w.dataset.k) { w.classList.add("hit"); found++; sfx("ok"); ui.body.querySelector(".found").textContent = found; if (found === 3) finish(); }
        else { w.classList.remove("miss"); void w.offsetWidth; w.classList.add("miss"); miss++; sfx("bad"); }
      });
      ui.hint(() => { glow(ui.body.querySelector(".w[data-k]:not(.hit)")); return "Look for words that describe the style, the customers, or the thing they want made."; });
      ui.start(finish);
    });
  }
  return new Promise((resolve) => {
    const ui = mgFrame("chat", ctx, { ins: "Pick the friendliest answer.", seconds: 45 });
    const rounds = shuffle(REPLIES).slice(0, 3), sub = (s) => s.replace(/\{mood\}/g, moodW).replace(/\{aud\}/g, audW);
    let i = 0, right = 0, over = false;
    const finish = () => { if (over) return; over = true; ui.stop(); resolve(right / 3); };
    const show = () => {
      if (i >= 3) return finish();
      const r = rounds[i], opts = shuffle([r.good, ...r.bad]);
      ui.body.innerHTML = `<div class="quote">“${sub(r.q)}”</div><div class="choices">${opts.map((o) => `<button>${sub(o)}</button>`).join("")}</div>
        <p style="color:var(--muted)">Question ${i + 1} of 3</p>`;
      const btns = [...ui.body.querySelectorAll(".choices button")];
      btns.forEach((btn, k) => btn.onclick = () => {
        if (over) return;
        const ok = opts[k] === r.good; if (ok) right++;
        btn.classList.add(ok ? "good" : "bad"); sfx(ok ? "ok" : "bad");
        if (!ok) btns[opts.indexOf(r.good)].classList.add("good");
        btns.forEach((x) => x.disabled = true);
        setTimeout(() => { i++; show(); }, 750);
      });
      ui.hint(() => {
        const wrong = btns.filter((bt, k) => opts[k] !== r.good && !bt.disabled && bt.style.visibility !== "hidden");
        if (wrong.length) wrong[0].style.visibility = "hidden";
        return "Be kind and helpful — like you'd talk to a client you really like.";
      });
    };
    show(); ui.start(finish);
  });
};

// ================================================================== 2. Logo Maker (Deni, Gimi)
function shapeSVG(shape, fillC, stroke, size = 54) {
  const p = {
    blob: `<path d="M27 4c10 0 21 6 22 18s-6 26-20 26S4 42 5 28 17 4 27 4z"/>`,
    diamond: `<polygon points="27,3 51,27 27,51 3,27"/>`,
    square: `<rect x="6" y="6" width="42" height="42" rx="3"/>`,
    circle: `<circle cx="27" cy="27" r="23"/>`,
    hexagon: `<polygon points="27,3 48,15 48,39 27,51 6,39 6,15"/>`,
    leaf: `<path d="M8 46C8 22 22 6 48 6c0 26-16 40-40 40z"/><path d="M10 44L40 14" fill="none"/>`,
  }[shape];
  return `<svg width="${size}" height="${size}" viewBox="0 0 54 54" fill="${fillC}" stroke="${stroke}" stroke-width="3">${p}</svg>`;
}
const MOOD_HELP = {
  playful: "bright pink/yellow, the round bubbly font, the blob", elegant: "black & gold, the fancy serif font, the diamond",
  bold: "red & black, the tall heavy font, the square", calm: "soft green & sky blue, the light rounded font, the circle",
  techy: "dark blue & cyan, the typewriter font, the hexagon", natural: "green & brown, the handwritten font, the leaf",
};
MG.brand = function (ctx) {
  return new Promise((resolve) => {
    const moods = Object.keys(MOODS), m = pick(moods), pal = MOODS[m].palette;
    const target = { bg: pal[2], icon: pal[1], text: pal[0] };
    const extra = shuffle(moods.filter((x) => x !== m)).slice(0, 2).map((x) => MOODS[x].palette[1]);
    const swatches = shuffle([...new Set([pal[0], pal[1], pal[2], ...extra])]);
    const mine = { bg: null, icon: null, text: null };
    let brush = null, over = false;
    const ui = mgFrame("brand", ctx, { ins: "Make yours look the same.", seconds: 50 });
    const logo = (cols, clickable) => `<svg viewBox="0 0 200 150" class="paint-logo ${clickable ? "click" : ""}">
      <rect data-part="bg" x="4" y="4" width="192" height="142" rx="14" fill="${cols.bg || "#e9e2d6"}" stroke="#3a2e3f" stroke-width="4"/>
      <g data-part="icon" transform="translate(73 18)" fill="${cols.icon || "#cfc6bb"}" stroke="#3a2e3f" stroke-width="3">${shapeSVG(MOODS[m].shape, "", "", 54).replace(/<\/?svg[^>]*>/g, "")}</g>
      <text data-part="text" x="100" y="118" text-anchor="middle" font-size="${Math.min(24, Math.floor(260 / ctx.brief.business.length))}" ${ctx.brief.business.length > 11 ? 'textLength="172" lengthAdjust="spacingAndGlyphs"' : ""} font-family="${MOODS[m].font}" font-weight="700" fill="${cols.text || "#f3ece2"}" stroke="#3a2e3f" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke">${ctx.brief.business}</text></svg>`;
    const finish = () => { if (over) return; over = true; ui.stop(); resolve(["bg", "icon", "text"].filter((k) => mine[k] === target[k]).length / 3); };
    const render = () => {
      ui.body.innerHTML = `<div class="paint"><figure>${logo(target, false)}<figcaption>Copy this</figcaption></figure>
        <figure>${logo(mine, true)}<figcaption>Yours — click a part to paint it</figcaption></figure></div>
        <div class="swatches">${swatches.map((c) => `<button class="swatch ${brush === c ? "sel" : ""}" data-c="${c}" style="background:${c}"></button>`).join("")}</div>
        <div class="actions"><button class="btn green" id="pa-done" ${mine.bg && mine.icon && mine.text ? "" : "disabled"}>Send ✉️</button></div>`;
      ui.body.querySelectorAll(".swatch").forEach((b) => b.onclick = () => { brush = b.dataset.c; sfx("pop"); render(); });
      ui.body.querySelectorAll(".paint-logo.click [data-part]").forEach((el) => el.onclick = (e) => {
        e.stopPropagation();
        if (!brush) { ui.body.querySelector(".swatches").classList.remove("glow"); void ui.body.offsetWidth; ui.body.querySelector(".swatches").classList.add("glow"); return; }
        mine[el.dataset.part] = brush; sfx("step"); render();
      });
      ui.body.querySelector("#pa-done").onclick = finish;
    };
    ui.hint(() => {
      const k = ["bg", "icon", "text"].find((kk) => mine[kk] !== target[kk]);
      if (k) glow(ui.body.querySelector(`.swatch[data-c="${target[k]}"]`));
      return k ? `The glowing colour goes on the ${k === "bg" ? "background" : k === "icon" ? "icon" : "name"}.` : "Looks right — press Send!";
    });
    render(); ui.start(finish);
  });
};

// ================================================================== 3. Beat Cut (Deni)
MG.video = function (ctx) {
  return new Promise((resolve) => {
    const tricky = ctx.variant === "tricky";
    const ui = mgFrame("video", ctx, { ins: "Press SPACE when a white marker touches the yellow line." });
    const beat = 0.85;
    const marks = []; let tt = 2.0;
    for (let i = 0; i < 7; i++) { marks.push({ t: tt, hit: false, miss: false }); tt += beat * (tricky && i % 3 === 1 ? 1.4 : 1); }
    const endT = tt + 0.6;
    let win = 0.2 * (ctx.own ? 1.25 : 1), assist = false;
    ui.body.innerHTML = `<div class="beat"><canvas width="760" height="150"></canvas></div>
      <div class="actions" style="justify-content:space-between"><span style="color:var(--muted)">Cuts: <b class="hits">0</b>/${marks.length}</span><button class="btn">✂️ Cut</button></div>`;
    const cvs = ui.body.querySelector("canvas"), x = cvs.getContext("2d");
    let extra = 0, hits = 0, t0 = performance.now(), over = false, lastTick = -1;
    const cut = () => {
      if (over) return;
      const now = (performance.now() - t0) / 1000;
      const m = marks.find((mk) => !mk.hit && !mk.miss && Math.abs(mk.t - now) <= win);
      if (m) { m.hit = true; hits++; sfx("ok"); ui.body.querySelector(".hits").textContent = hits; } else { extra++; }
    };
    const onKey = (e) => { if (e.code === "Space") { e.preventDefault(); cut(); } };
    addEventListener("keydown", onKey);
    const cutBtn = ui.body.querySelector("button");
    cutBtn.onmousedown = (e) => e.preventDefault();
    cutBtn.onclick = cut; cvs.onclick = cut;
    ui.hint(() => { assist = true; win *= 1.3; return "The yellow line now flashes when it's time to press — and timing is a bit more forgiving."; });
    const cols = ["#f08fb0", "#7aa7e8", "#7cc6a6", "#f2d06b", "#c79be8"];
    const draw = () => {
      if (over) return;
      const now = (performance.now() - t0) / 1000, px = 160, pps = 200;
      x.fillStyle = "#2d2638"; x.fillRect(0, 0, 760, 150);
      let prev = 0;
      marks.concat([{ t: endT }]).forEach((mk, i) => {
        const a = px + (prev - now) * pps, b2 = px + (mk.t - now) * pps;
        x.fillStyle = cols[i % cols.length]; x.globalAlpha = 0.85; x.fillRect(a + 2, 52, b2 - a - 4, 46); x.globalAlpha = 1; prev = mk.t;
      });
      let inWin = false;
      marks.forEach((mk) => {
        const mx = px + (mk.t - now) * pps;
        if (!mk.hit && !mk.miss && now - mk.t > win) mk.miss = true;
        if (!mk.hit && !mk.miss && Math.abs(mk.t - now) <= win) inWin = true;
        x.fillStyle = mk.hit ? "#7cff9a" : mk.miss ? "#ff7a7a" : "#fff8ef";
        x.fillRect(mx - 3, 36, 6, 78);
        x.beginPath(); x.moveTo(mx - 9, 30); x.lineTo(mx + 9, 30); x.lineTo(mx, 42); x.fill();
      });
      x.fillStyle = assist && inWin ? "#ffffff" : "#ffcf4a"; x.fillRect(px - (assist && inWin ? 4 : 2), 14, assist && inWin ? 8 : 4, 122);
      x.fillStyle = "#fff8ef"; x.font = "16px 'ClearDigits', 'Pixelify Sans'"; x.fillText(now < 1.6 ? "Get ready…" : "♪", 14, 24);
      const idx = marks.findIndex((mk) => mk.t > now) - 1;
      if (idx >= 0 && idx !== lastTick) { lastTick = idx; sfx("tick"); }
      if (now > endT) { over = true; removeEventListener("keydown", onKey); resolve(hits / marks.length - extra * 0.02); return; }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });
};

// ================================================================== 4. Hand Out Tasks (Ado)
const DEV_SKILLS = { Veton: ["🗄️", "Data"], Artan: ["🎨", "Screens"], Edin: ["🐛", "Bugs"] };
const TICKETS = {
  Veton: ["Save the orders", "Connect the payments", "Speed up the search"],
  Artan: ["Make the homepage pretty", "Design the menu", "Animate the buttons"],
  Edin: ["Fix the login bug", "Fix the broken form", "Fix the crashing page"],
};
MG.plan = function (ctx) {
  return new Promise((resolve) => {
    const ui = mgFrame("plan", ctx, { ins: "Match each task to the developer with the same icon.", seconds: 50 });
    const devs = Object.keys(DEV_SKILLS);
    const extra = pick(devs);
    const cards = shuffle(devs.flatMap((d) => shuffle(TICKETS[d]).slice(0, d === extra ? 2 : 1).map((name) => ({ owner: d, name }))))
      .map((c, i) => ({ ...c, id: i, to: null }));
    let sel = null, over = false;
    const finish = () => { if (over) return; over = true; ui.stop(); resolve(cards.filter((c) => c.to === c.owner).length / cards.length); };
    const render = () => {
      const cardHTML = (c) => `<div class="tcard ${sel === c.id ? "sel" : ""}" data-id="${c.id}">${DEV_SKILLS[c.owner][0]} ${c.name}</div>`;
      ui.body.innerHTML = `<div class="cardpool">${cards.filter((c) => !c.to).map(cardHTML).join("") || `<span style="color:var(--muted)">All tasks handed out!</span>`}</div>
        <div class="plan">${devs.map((d) => `<div class="col" data-d="${d}"><h4><img src="${portraitURL(d)}" width="26" height="26" style="image-rendering:pixelated;border:2px solid var(--line);border-radius:5px">${d} <span style="font-size:22px">${DEV_SKILLS[d][0]}</span></h4>
          <div class="skills">${DEV_SKILLS[d][1]}</div>${cards.filter((c) => c.to === d).map(cardHTML).join("")}</div>`).join("")}</div>
        <div class="actions"><button class="btn green" id="p-done" ${cards.every((c) => c.to) ? "" : "disabled"}>Done ✓</button></div>`;
      ui.body.querySelectorAll(".tcard").forEach((el) => el.onclick = (e) => {
        e.stopPropagation(); const c = cards[+el.dataset.id];
        if (c.to) { c.to = null; sel = c.id; } else sel = sel === c.id ? null : c.id;
        sfx("pop"); render();
      });
      ui.body.querySelectorAll(".col").forEach((col) => col.onclick = () => { if (sel === null) return; cards[sel].to = col.dataset.d; sel = null; sfx("step"); render(); });
      ui.body.querySelector("#p-done").onclick = finish;
    };
    ui.hint(() => {
      const c = sel !== null ? cards[sel] : cards.find((cc) => !cc.to);
      if (c) glow(ui.body.querySelector(`.col[data-d="${c.owner}"]`));
      return "Look at the icon on the task — the glowing developer has the same one.";
    });
    render(); ui.start(finish);
  });
};

// ================================================================== 5. Spot the Difference (Artan)
MG.spot = function (ctx) {
  return new Promise((resolve) => {
    const n = 3;
    const ui = mgFrame("spot", ctx, { ins: "Click the 3 differences on the right.", seconds: 60 });
    const pal = MOODS[ctx.brief.mood].palette;
    const base = { header: pal[0], button: pal[1] === "#ffffff" ? "#e8322c" : pal[1], card2: "#cfe0f2", footer: "#3a2e3f", image: true, cards3: true, badge: false };
    const DIFFS = [
      { k: "header", v: "#e8a33d", r: [0, 0, 320, 34] }, { k: "image", v: false, r: [190, 52, 110, 80] },
      { k: "button", v: "#3a9a5c", r: [20, 110, 70, 20] }, { k: "cards3", v: false, r: [220, 150, 80, 50] },
      { k: "footer", v: "#e85d8a", r: [0, 214, 320, 26] }, { k: "badge", v: true, r: [130, 40, 40, 40] },
    ];
    const diffs = shuffle(DIFFS).slice(0, n);
    const build = { ...base }; diffs.forEach((d) => build[d.k] = d.v);
    ui.body.innerHTML = `<div class="spot"><figure><canvas width="640" height="480"></canvas><figcaption>Design</figcaption></figure>
      <figure><canvas width="640" height="480" class="click"></canvas><figcaption>Build — click what's different</figcaption></figure></div>
      <p style="color:var(--muted)">Found <b class="f">0</b>/${n}</p>`;
    const [cA, cB] = ui.body.querySelectorAll("canvas");
    let hintR = null;
    const paint = (c, d, marks) => {
      const x = c.getContext("2d"); x.setTransform(2, 0, 0, 2, 0, 0);
      x.fillStyle = "#fff"; x.fillRect(0, 0, 320, 240);
      x.fillStyle = d.header; x.fillRect(0, 0, 320, 34); x.fillStyle = "#2b2230"; x.fillRect(0, 33, 320, 1.5);
      const hc = parseInt(d.header.slice(1), 16), light = ((hc >> 16) * 0.299 + ((hc >> 8) & 255) * 0.587 + (hc & 255) * 0.114) > 150;
      x.fillStyle = light ? "#2b2230" : "#fff"; x.beginPath(); x.arc(20, 17, 10, 0, 7); x.fill();
      [200, 236, 272].forEach((nx) => x.fillRect(nx, 14, 28, 6));
      x.fillStyle = "#2b2230"; x.fillRect(20, 60, 150, 14);
      x.fillStyle = "#b9b0bd"; x.fillRect(20, 82, 140, 6); x.fillRect(20, 94, 110, 6);
      x.fillStyle = d.button; x.beginPath(); x.roundRect(20, 110, 70, 20, 6); x.fill(); x.strokeStyle = "#2b2230"; x.lineWidth = 1.5; x.stroke();
      if (d.image) { x.fillStyle = "#e6dccf"; x.fillRect(190, 52, 110, 80); x.fillStyle = "#c9b9a4"; x.beginPath(); x.moveTo(200, 122); x.lineTo(235, 82); x.lineTo(262, 112); x.lineTo(275, 98); x.lineTo(292, 122); x.fill(); x.beginPath(); x.arc(278, 70, 7, 0, 7); x.fill(); }
      [[20, "#f6e3b4"], [120, d.card2], [220, "#d6efe1"]].forEach(([cx, col], i) => { if (i === 2 && !d.cards3) return; x.fillStyle = col; x.beginPath(); x.roundRect(cx, 150, 80, 50, 6); x.fill(); x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(cx + 8, 160, 40, 5); x.fillRect(cx + 8, 170, 56, 4); });
      if (d.badge) { x.fillStyle = "#e8322c"; x.beginPath(); x.arc(150, 60, 16, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = "bold 16px sans-serif"; x.textAlign = "center"; x.fillText("!", 150, 66); }
      x.fillStyle = d.footer; x.fillRect(0, 214, 320, 26);
      (marks || []).forEach((m) => { x.strokeStyle = m.ok ? "#2fae61" : "#e06464"; x.lineWidth = 3; x.beginPath();
        if (m.ok) x.ellipse(m.r[0] + m.r[2] / 2, m.r[1] + m.r[3] / 2, m.r[2] / 2 + 6, m.r[3] / 2 + 6, 0, 0, 7);
        else { x.moveTo(m.x - 6, m.y - 6); x.lineTo(m.x + 6, m.y + 6); x.moveTo(m.x + 6, m.y - 6); x.lineTo(m.x - 6, m.y + 6); }
        x.stroke(); });
      if (hintR && c === cB) { x.setLineDash([6, 4]); x.strokeStyle = "#f2a65a"; x.lineWidth = 3; x.beginPath(); x.ellipse(hintR[0] + hintR[2] / 2, hintR[1] + hintR[3] / 2, hintR[2] / 2 + 10, hintR[3] / 2 + 10, 0, 0, 7); x.stroke(); x.setLineDash([]); }
    };
    const marks = [], found = new Set(); let miss = 0, over = false;
    const redraw = () => { paint(cA, base, marks.filter((m) => m.ok)); paint(cB, build, marks); };
    const finish = () => { if (over) return; over = true; ui.stop(); setTimeout(() => resolve(found.size / n - miss * 0.03), 500); };
    cB.onclick = (e) => {
      if (over) return;
      const rc = cB.getBoundingClientRect(), mx = (e.clientX - rc.left) / rc.width * 320, my = (e.clientY - rc.top) / rc.height * 240;
      const d = diffs.find((df) => !found.has(df.k) && mx >= df.r[0] - 14 && mx <= df.r[0] + df.r[2] + 14 && my >= df.r[1] - 14 && my <= df.r[1] + df.r[3] + 14);
      if (d) { found.add(d.k); marks.push({ ok: true, r: d.r }); hintR = null; sfx("ok"); ui.body.querySelector(".f").textContent = found.size; if (found.size === n) finish(); }
      else { miss++; marks.push({ ok: false, x: mx, y: my }); sfx("bad"); }
      redraw();
    };
    ui.hint(() => { const d = diffs.find((df) => !found.has(df.k)); if (d) { hintR = d.r; redraw(); } return "Look inside the dashed orange circle."; });
    redraw(); ui.start(finish);
  });
};

// ================================================================== 6. Website Builder / Bug Squash (Veton, Edin)
const BLOCKS = [
  { k: "menu", label: "☰ Menu bar", h: 26, draw: "#3a2e3f" },
  { k: "hero", label: "Big title", h: 54, draw: "#f2a65a" },
  { k: "pics", label: "🖼 Pictures", h: 46, draw: "#7aa7e8" },
  { k: "footer", label: "Footer", h: 22, draw: "#8a7f8c" },
];
MG.code = function (ctx) {
  if (ctx.variant === "builder") {
    return new Promise((resolve) => {
      const ui = mgFrame("code", ctx, { ins: "Stack the website blocks from top to bottom.", seconds: 45 });
      const pool = shuffle(BLOCKS), placed = []; let over = false;
      const finish = () => {
        if (over) return; over = true; ui.stop();
        const ok = placed.filter((b, i) => b.k === BLOCKS[i].k).length;
        ui.body.querySelectorAll(".pg-block").forEach((el, i) => el.classList.add(placed[i] && placed[i].k === BLOCKS[i].k ? "good" : "bad"));
        setTimeout(() => resolve(ok / BLOCKS.length), 900);
      };
      const render = () => {
        ui.body.innerHTML = `<div class="builder"><div><h4>Blocks</h4><div class="blk-pool">${pool.map((b, i) => `<button class="blk" data-i="${i}"><span style="background:${b.draw}"></span>${b.label}</button>`).join("") || `<span style="color:var(--muted)">All placed!</span>`}</div></div>
          <div><h4>Your website</h4><div class="page">${placed.map((b, i) => `<div class="pg-block" data-p="${i}" style="height:${b.h}px;background:${b.draw}">${b.label}</div>`).join("") || `<div class="pg-empty">click blocks to stack them here ↓</div>`}</div></div></div>
          <div class="actions"><button class="btn green" id="w-done" ${pool.length ? "disabled" : ""}>Launch 🚀</button></div>`;
        ui.body.querySelectorAll(".blk").forEach((el) => el.onclick = () => { placed.push(pool.splice(+el.dataset.i, 1)[0]); sfx("pop"); render(); });
        ui.body.querySelectorAll(".pg-block").forEach((el) => el.onclick = () => { if (over) return; pool.push(placed.splice(+el.dataset.p, 1)[0]); sfx("step"); render(); });
        ui.body.querySelector("#w-done").onclick = finish;
      };
      ui.hint(() => {
        const next = BLOCKS[placed.length];
        if (next) { const i = pool.findIndex((b) => b.k === next.k); glow(ui.body.querySelectorAll(".blk")[i]); }
        return "Websites go: menu on top → big title → pictures → footer at the very bottom.";
      });
      render(); ui.start(finish);
    });
  }
  return new Promise((resolve) => {
    const ui = mgFrame("code", ctx, { ins: "Click the bugs before they hide!" });
    ui.body.innerHTML = `<div class="squash">${Array.from({ length: 9 }, (_, i) => `<div class="win" data-i="${i}"><span class="bar"></span><span class="ln"></span><span class="ln s"></span><span class="bug" hidden>🐛</span></div>`).join("")}</div>
      <p style="color:var(--muted)">Squashed: <b class="sq">0</b>/10</p>`;
    const wins = [...ui.body.querySelectorAll(".win")];
    let shown = 0, got = 0, over = false, stay = 1500 * (ctx.own ? 1.2 : 1), timer = 0;
    const pop = () => {
      if (over) return;
      if (shown >= 10) { setTimeout(() => { over = true; resolve(got / 10); }, stay); return; }
      const free = wins.filter((w) => w.querySelector(".bug").hidden);
      const w = pick(free), bug = w.querySelector(".bug"); bug.hidden = false; shown++;
      const myShown = shown;
      setTimeout(() => { if (!bug.hidden && bug.dataset.n == myShown) bug.hidden = true; }, stay);
      bug.dataset.n = myShown;
      timer = setTimeout(pop, 950);
    };
    wins.forEach((w) => w.onclick = () => {
      const bug = w.querySelector(".bug"); if (over || bug.hidden) return;
      bug.hidden = true; got++; sfx("ok"); ui.body.querySelector(".sq").textContent = got;
      w.classList.remove("splat"); void w.offsetWidth; w.classList.add("splat");
    });
    ui.hint(() => { stay *= 1.4; return "Bugs now stay a little longer. Just click the window the 🐛 is in."; });
    setTimeout(pop, 700);
  });
};

// ================================================================== 7. Post It (Medina)
const MOOD_EMOJI = { playful: "🎈", elegant: "🥂", bold: "⚡", calm: "🌿", techy: "🤖", natural: "🌻" };
const MOOD_CAPTION = {
  playful: "Fun just got an upgrade! 🎉", elegant: "Quietly luxurious. Made to last.", bold: "LOUDER. FASTER. BETTER.",
  calm: "Slow down. Breathe. Enjoy.", techy: "The future is here — and it's smart.", natural: "Grown with care, straight from nature.",
};
const SLOTS = [{ k: "morning", label: "🌅 Morning", h: 8 }, { k: "afternoon", label: "☀️ Afternoon", h: 14 }, { k: "evening", label: "🌙 Evening", h: 20 }];
const BIZ_EMOJI = {
  "Bloom Bakery": ["🧁", "🥐", "🍰"], "Pixel Pets": ["🐶", "🐱", "🐹"], "Nordic Brew": ["☕", "🫘", "🥛"],
  "Kiwi Travel": ["✈️", "🏝️", "🧳"], "Atlas Gym": ["🏋️", "💪", "🥊"], "Moon Spa": ["🧖", "🕯️", "🛁"],
  "Byte Labs": ["💻", "🤖", "🖥️"], "Green Fork": ["🥗", "🥑", "🥕"], "Sunny Toys": ["🧸", "🪀", "🎲"],
  "Velvet Art": ["🎨", "🖌️", "🖼️"], "Orbit Games": ["🎮", "🕹️", "👾"], "Peak Climb": ["🧗", "⛰️", "🪢"],
  "Olive & Co.": ["🫒", "🍝", "🧀"], "Neon Noodles": ["🍜", "🥢", "🥟"], "Cloud Nine": ["🏨", "🛏️", "🛎️"],
  "Paper Plane": ["📚", "📖", "🔖"], "Lumen Lights": ["💡", "🪔", "🔦"], "Maple Kids": ["🧒", "🎈", "🖍️"],
  "Wave Surf": ["🏄", "🌊", "🩱"], "Fern Florist": ["💐", "🌷", "🌻"],
};
MG.post = function (ctx) {
  return new Promise((resolve) => {
    const biz = ctx.brief.business, mineSet = BIZ_EMOJI[biz] || ["⭐", "✨", "🌟"];
    const FOOD = ["Bloom Bakery", "Nordic Brew", "Green Fork", "Olive & Co.", "Neon Noodles"];
    const others = Object.keys(BIZ_EMOJI).filter((k) => k !== biz && !(FOOD.includes(biz) && FOOD.includes(k)));
    const ui = mgFrame("post", ctx, { ins: `Pick the photo that fits <b>${biz}</b>.`, seconds: 45 });
    let round = 0, right = 0, over = false, opts = [];
    const finish = () => {
      if (over) return; over = true; ui.stop();
      const score = right / 3, likes = Math.round(120 + score * score * 4800);
      ui.body.innerHTML = `<div class="likes-big">❤️ <b>0</b> likes</div>`;
      const el = ui.body.querySelector(".likes-big b"); let k = 0; sfx("coin");
      const iv = setInterval(() => { k++; el.textContent = Math.round(likes * k / 20).toLocaleString(); if (k >= 20) { clearInterval(iv); setTimeout(() => resolve(score), 700); } }, 50);
    };
    const show = () => {
      if (round >= 3) return finish();
      const good = mineSet[round % mineSet.length];
      const bad = shuffle(others).slice(0, 2).map((k) => pick(BIZ_EMOJI[k]));
      opts = shuffle([good, ...bad]);
      ui.body.innerHTML = `<div class="photo-q">@${biz.replace(/[^A-Za-z]/g, "").toLowerCase()} · photo ${round + 1} of 3</div>
        <div class="photo-row">${opts.map((o, i) => `<button class="photo" data-i="${i}">${o}</button>`).join("")}</div>`;
      const btns = [...ui.body.querySelectorAll(".photo")];
      btns.forEach((b) => b.onclick = () => {
        if (over) return;
        const ok = opts[+b.dataset.i] === good; if (ok) right++;
        b.classList.add(ok ? "good" : "bad"); sfx(ok ? "ok" : "bad");
        if (!ok) btns[opts.indexOf(good)].classList.add("good");
        btns.forEach((x) => x.disabled = true);
        setTimeout(() => { round++; show(); }, 700);
      });
      ui.hint(() => {
        const wrong = btns.filter((bt, i) => opts[i] !== good && bt.style.visibility !== "hidden");
        if (wrong.length) wrong[0].style.visibility = "hidden";
        return `Which one has something to do with ${biz}?`;
      });
    };
    show(); ui.start(finish);
  });
};

// ================================================================== Ping pong (break time, no score)
MG.pong = function (who) {
  return new Promise((resolve) => {
    const card = showModal(`<div class="mg-head"><div class="pp"></div><div><h3>🏓 Ping pong vs ${who}</h3>
      <div class="ins">Press <b>SPACE</b> (or click) when the ball reaches your paddle. First to 3!</div></div></div>
      <div class="beat pong"><canvas width="760" height="300"></canvas></div><p class="pscore" style="text-align:center;font-size:22px;font-weight:700">You 0 – 0 ${who}</p>`);
    card.querySelector(".pp").appendChild(portraitCanvas(G.img[who], 56));
    const cv = card.querySelector(".beat canvas"), x = cv.getContext("2d"), me = G.save.char;
    let you = 0, them = 0, bx = 380, by = 150, dir = -1, speed = 300, vy = 60, swing = 0, cool = 0, rally = 0, over = false, last = performance.now(), wait = 0.9;
    const reset = (towards) => { bx = 380; by = 150; dir = towards; speed = 300; rally = 0; vy = (Math.random() - 0.5) * 160; wait = 0.8; };
    const hit = () => {
      if (over || wait > 0 || cool > 0) return;
      swing = 0.18; cool = 0.45;                      // one swing at a time: mashing the key won't work
      if (dir < 0 && bx < 150 && bx > 50) { dir = 1; rally++; speed = Math.min(720, speed + 55); vy = (Math.random() - 0.5) * 240; sfx("pop"); }
    };
    const onKey = (e) => { if (e.code === "Space") { e.preventDefault(); hit(); } };
    addEventListener("keydown", onKey); cv.onclick = hit;
    const point = (mine) => {
      if (mine) you++; else them++;
      sfx(mine ? "ok" : "bad");
      card.querySelector(".pscore").textContent = `You ${you} – ${them} ${who}`;
      if (you >= 3 || them >= 3) { over = true; removeEventListener("keydown", onKey); setTimeout(() => { closeModal(); resolve(you > them); }, 900); }
      else reset(mine ? -1 : 1);
    };
    const frame = (now) => {
      if (over) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (wait > 0) wait -= dt; else {
        bx += dir * speed * dt; by += vy * dt;
        if (by < 40 || by > 260) vy = -vy;
        // the opponent gets less reliable the longer a rally goes, so points always end
        if (dir > 0 && bx > 650) { if (Math.random() < Math.max(0.2, 0.85 - rally * 0.15)) { dir = -1; speed = Math.min(720, speed + 40); vy = (Math.random() - 0.5) * 240; sfx("pop"); } else { point(true); } }
        if (dir < 0 && bx < 30) point(false);
      }
      swing = Math.max(0, swing - dt); cool = Math.max(0, cool - dt);
      // table
      x.fillStyle = "#2d2638"; x.fillRect(0, 0, 760, 300);
      x.fillStyle = "#2f5fc4"; x.fillRect(60, 30, 640, 240);
      x.strokeStyle = "#fff"; x.lineWidth = 4; x.strokeRect(60, 30, 640, 240);
      x.beginPath(); x.moveTo(60, 150); x.lineTo(700, 150); x.lineWidth = 2; x.stroke();
      x.fillStyle = "#dfe6f2"; x.fillRect(377, 22, 6, 256);
      // hit zone + paddles
      x.fillStyle = "rgba(255,224,138,.18)"; x.fillRect(50, 30, 100, 240);
      x.fillStyle = "#e8322c"; x.beginPath(); x.ellipse(80 + swing * 120, Math.max(60, Math.min(240, by)), 14, 34, 0, 0, 7); x.fill();
      x.fillStyle = "#e8322c"; x.beginPath(); x.ellipse(680, Math.max(60, Math.min(240, by)), 14, 34, 0, 0, 7); x.fill();
      x.fillStyle = "#fff8ef"; x.beginPath(); x.arc(bx, by, 9, 0, 7); x.fill();
      x.fillStyle = "#fff8ef"; x.font = "16px 'ClearDigits', 'Pixelify Sans'"; x.fillText(me, 66, 22); x.textAlign = "right"; x.fillText(who, 694, 22); x.textAlign = "left";
      if (wait > 0) { x.fillStyle = "#ffe08a"; x.font = "26px 'ClearDigits', 'Pixelify Sans'"; x.textAlign = "center"; x.fillText("Ready…", 380, 160); x.textAlign = "left"; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
};
