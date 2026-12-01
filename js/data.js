// ------------------------------------------------------------------ team
// skills = which mini-games happen at this person's desk
const TEAM = {
  Lav:    { role: "CEO", skills: ["chat"], color: "#9aa3b5",
            perk: "Client chats are easier and pay a flow bonus." },
  Gimi:   { role: "Head of Design · CEO", skills: ["chat", "brand"], color: "#e07a4a",
            perk: "Client chats and branding are easier." },
  Edin:   { role: "Developer · CEO", skills: ["chat", "code"], color: "#3e9a6c",
            perk: "Client chats and code are easier." },
  Ado:    { role: "Head of Dev", skills: ["plan"], color: "#7c8a46",
            perk: "Sprint planning is easier and pays a flow bonus." },
  Deni:   { role: "Designer · Video", skills: ["brand", "video"], color: "#d9bf8c",
            perk: "Branding and video edits are easier." },
  Artan:  { role: "Developer", skills: ["spot", "code"], color: "#3a5aa8",
            perk: "Design checks and code are easier." },
  Veton:  { role: "Developer", skills: ["code"], color: "#3a3a46",
            perk: "Code is easier and pays a flow bonus." },
  Medina: { role: "Social Media", skills: ["post"], color: "#e9a6c0",
            perk: "Social posts are easier and pay a flow bonus." },
};
const TEAM_ORDER = ["Lav", "Gimi", "Edin", "Ado", "Deni", "Artan", "Veton", "Medina"];

// ------------------------------------------------------------------ mini-games
const GAMES = {
  chat:  { title: "Client Chat",     task: "Get the brief",      icon: "💬" },
  brand: { title: "Logo Maker",      task: "Design the logo",    icon: "🎨" },
  video: { title: "Beat Cut",        task: "Edit the video",     icon: "🎬" },
  plan:  { title: "Hand Out Tasks",  task: "Plan the work",      icon: "🗂️" },
  spot:  { title: "Spot the Difference", task: "Check the website", icon: "🔍" },
  code:  { title: "Website Builder", task: "Build the website",  icon: "🧱" },
  post:  { title: "Post It",         task: "Post it online",     icon: "📱" },
};

// ------------------------------------------------------------------ projects (1–3 steps, always in order)
const PROJECTS = [
  { name: "New logo",       stages: [["chat"], ["brand"]] },
  { name: "Instagram post", stages: [["brand"], ["post"]] },
  { name: "Promo video",    stages: [["video"], ["post"]] },
  { name: "New website",    stages: [["chat"], ["brand"], ["code"]] },
  { name: "Website fix",    stages: [["plan"], ["code"]] },
  { name: "App update",     stages: [["plan"], ["code"], ["spot"]] },
  { name: "Landing page",   stages: [["brand"], ["code"], ["spot"]] },
  { name: "Brand launch",   stages: [["chat"], ["video"], ["post"]] },
  { name: "Quick logo",     stages: [["brand"]] },
];
const BASE_PAY = [0, 28, 46, 70];

// ------------------------------------------------------------------ briefs
const MOODS = {
  playful: { words: ["playful", "fun", "bubbly"],      palette: ["#ff7aa8", "#ffd23f", "#3ec9c0"], font: "'Fredoka', sans-serif",          shape: "blob" },
  elegant: { words: ["elegant", "classy", "luxury"],   palette: ["#1d1b22", "#c9a24a", "#f4ecdc"], font: "'Playfair Display', serif",      shape: "diamond" },
  bold:    { words: ["bold", "loud", "punchy"],        palette: ["#e8322c", "#141414", "#ffffff"], font: "'Anton', sans-serif",            shape: "square" },
  calm:    { words: ["calm", "soft", "peaceful"],      palette: ["#9db8a0", "#efe3cf", "#a9c9e0"], font: "'Quicksand', sans-serif",        shape: "circle" },
  techy:   { words: ["techy", "futuristic", "smart"],  palette: ["#13234a", "#26d4f2", "#b6f24a"], font: "'Space Mono', monospace",        shape: "hexagon" },
  natural: { words: ["natural", "organic", "earthy"],  palette: ["#4f7a3a", "#8a5a36", "#e8dcc0"], font: "'Caveat', cursive",              shape: "leaf" },
};
const AUDIENCES = {
  kids:      { word: "kids",      peak: 17, hint: "Kids are online right after school." },
  students:  { word: "students",  peak: 21, hint: "Students scroll late at night." },
  families:  { word: "families",  peak: 19, hint: "Families relax after dinner." },
  startups:  { word: "founders",  peak: 9,  hint: "Founders check their phone with the first coffee." },
  gamers:    { word: "gamers",    peak: 22, hint: "Gamers are on late in the evening." },
  foodies:   { word: "foodies",   peak: 12, hint: "Foodies browse around lunchtime." },
  fitness:   { word: "athletes",  peak: 7,  hint: "Fitness people scroll early in the morning." },
  travelers: { word: "travelers", peak: 20, hint: "Travelers dream of trips in the evening." },
};
const BUSINESSES = [
  "Bloom Bakery", "Pixel Pets", "Nordic Brew", "Kiwi Travel", "Atlas Gym", "Moon Spa", "Byte Labs",
  "Green Fork", "Sunny Toys", "Velvet Art", "Orbit Games", "Peak Climb", "Olive & Co.", "Neon Noodles",
  "Cloud Nine", "Paper Plane", "Lumen Lights", "Maple Kids", "Wave Surf", "Fern Florist",
];
const CLIENT_NAMES_F = ["Arta", "Sara", "Elira", "Nora", "Vesa", "Lea", "Mira", "Rina", "Ana", "Ema"];
const CLIENT_NAMES_M = ["Blerim", "Luan", "Dren", "Arben", "Erion", "Faton", "Gent", "Tomas", "Kai", "Leon"];

const PERSONALITIES = {
  chill:    { label: "Chill",    drain: 0.7, tip: 1.0, line: "No rush at all, take your time!" },
  rush:     { label: "In a rush", drain: 1.5, tip: 1.4, line: "We kind of need this soon, if possible!" },
  picky:    { label: "Picky",    drain: 1.0, tip: 1.0, line: "We have high standards, just so you know." },
  generous: { label: "Generous", drain: 1.0, tip: 1.8, line: "If it's great, we'll tip great!" },
};

// ------------------------------------------------------------------ lines
const HELP_LINES = {
  Lav:    ["Let's hear what they really want.", "Leave the talking to us. Well, to you.", "Another client? Love to see it."],
  Gimi:   ["Design time — let's keep it {mood}.", "Ooh, a {mood} brand. I'm in.", "Let's make something clean."],
  Edin:   ["Let's ship it.", "Pull up a chair, let's code.", "Easy. Coffee first? No? Ok, code."],
  Ado:    ["Alright, let's split this up for the team.", "Let's plan the sprint properly.", "Who's doing what? Let's sort it."],
  Deni:   ["Ooh, {mood}? Let's cook.", "Give me five minutes. Ok, give me fifty seconds.", "I've got an idea already."],
  Artan:  ["Let's make sure the build matches the design.", "Deni's design is in, let me check my build.", "Pixel-perfect or nothing."],
  Veton:  ["Headphones on. Let's go.", "Coffee's in, code's out.", "This'll be quick."],
  Medina: ["Time to make it go viral ✨", "Let's post this at the perfect time.", "The algorithm is going to love this."],
};
const WAIT_LINES = ["I'm waiting on {who} first.", "Can't start yet — {who} has to finish their part.", "Ping me after {who} is done!"];
const IDLE_LINES = {
  Lav:    ["How's the day going?", "Keep the clients happy and we're golden."],
  Gimi:   ["Need a break? The couch is free.", "Every pixel matters."],
  Edin:   ["Couch is open if you're tired.", "Did you push your changes?"],
  Ado:    ["No tasks for me right now.", "Sprint board's looking clean."],
  Deni:   ["I'll order food when everyone's hungry.", "Just tweaking some kerning."],
  Artan:  ["Waiting on Deni's next design.", "Builds are green today."],
  Veton:  ["All quiet in the codebase.", "Ask me if anything breaks."],
  Medina: ["Engagement is up today!", "Got any content for me?"],
};
// what people say when you're tired (Gimi & Edin get the funny couch invites — it's their office)
const TIRED_LINES = {
  Gimi: ["You look like a loading screen. Come sit on our couch 🛋️", "Bro, you're running on 1%. Couch. Now. We saved you a spot.",
         "No work until you've chilled on our couch. Office rules (I made them up).", "You're yawning in 4K. Our couch is calling you 🛋️"],
  Edin: ["Your battery's dead, man. Come charge on our couch 🔌🛋️", "Even my code runs better than you right now. Couch, go.",
         "Couch first, work later. Trust me, I'm a CEO.", "You look like a Monday. Come chill with us on the couch."],
  other: ["You look exhausted! Go chill on the couch with Gimi & Edin first.", "Take a break on Gimi & Edin's couch, then come back to me.",
          "You need a rest — Gimi & Edin's couch is the best spot for it."],
};
const COUCH_LINES = [
  ["Gimi", "Sit down, you've earned it."], ["Edin", "Best seat in the office, honestly."],
  ["Gimi", "Imagine if the couch had a cupholder."], ["Edin", "Five minutes. Ten, max."],
];
