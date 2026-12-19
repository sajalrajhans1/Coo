// Coo. A guest’s home stays in this browser and a made-up demo partner answers.
// A signed-in couple’s home lives in the database (see account.js) and is shared by both phones.
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const HOME_KEY = "coo.home.v2", SENT_KEY = "coo.sent.v2", SIDE_KEY = "coo.side.v2", SEEN_KEY = "coo.seen.v2";
const NOTES = ["Thinking of you", "I miss you", "Did you eat?", "Good night"];
// Demo partners for guests: a man meets Ananya, a woman meets Arjun, anyone else meets Noor.
// replies follow NOTES in order. picks are their Same Brain answers, round by round.
const DEMOS = {
  m: {
    name: "Ananya", age: 23, them: "her", pic: "ananya", job: "Design intern",
    says: "I’ll be ready in five minutes. Okay, ten.", loves: { coffee: "Filter coffee", mic: "Voice notes", music: "Old Bollywood" },
    replies: ["I was about to send you a voice note!", "Miss you more. I’m not arguing about this", "Does coffee count?", "Good night. Okay, five more minutes"],
    picks: [[1, 1, 1, 2, 0], [0, 1, 0, 2, 2], [0, 1, 0, 0, 2]],
  },
  w: {
    name: "Arjun", age: 24, them: "him", pic: "arjun", job: "Software engineer",
    says: "“Did you eat?” is how I say I love you.", loves: { coffee: "Cutting chai", laugh: "Terrible jokes", "train-front": "Night trains" },
    replies: ["Stop it, I’m smiling in a meeting", "Miss you too. I checked the train times again", "Yes! Now tell me you did", "Good night. Charge your phone, please"],
    picks: [[2, 0, 1, 2, 1], [1, 1, 0, 0, 1], [0, 0, 2, 1, 1]],
  },
  o: {
    name: "Noor", age: 23, them: "them", pic: "noor", job: "Master’s student",
    says: "I’ll send you one photo of the sky every day.", loves: { "cloud-rain": "Rainy days", camera: "Film cameras", utensils: "Second dinners" },
    replies: ["I was just taking a photo of the sky for you", "Miss you too. Go to your window, I’m at mine", "Twice. No regrets", "Good night. Dream of somewhere rainy"],
    picks: [[1, 2, 2, 2, 0], [0, 2, 1, 1, 0], [1, 1, 1, 2, 2]],
  },
};
// Three rounds of five. {me} and {you} become the couple's names; demo partners answer from their picks.
const ROUNDS = [
  [["First thing we do when we meet?", ["Eat something", "Hug for five minutes", "Sleep"]],
   ["Our drink?", ["Chai", "Coffee", "Anything cold"]],
   ["Who falls asleep first on call?", ["{me}", "{you}", "Both of us"]],
   ["A perfect evening?", ["A long drive", "A movie at home", "Street food and a walk"]],
   ["Our next trip?", ["Mountains", "Beach", "Home, food and a nap"]]],
  [["Who says sorry first?", ["{me}", "{you}", "Whoever is hungry"]],
   ["Best way to end a fight?", ["Call right away", "Send food", "Give it an hour"]],
   ["Best surprise?", ["Turning up at the door", "A handwritten letter", "Dinner, delivered"]],
   ["Weekend alarm?", ["Early", "Noon", "What alarm?"]],
   ["Who plans the trip?", ["{me}", "{you}", "It never leaves the chat"]]],
  [["A rainy day needs…", ["Pakoras and chai", "Dancing in it", "A long nap"]],
   ["Who takes more photos?", ["{me}", "{you}", "Nobody remembers to"]],
   ["Songs for the drive?", ["Old Bollywood", "Indie", "Whatever is loudest"]],
   ["Who steals the blanket?", ["{me}", "{you}", "It’s a fair fight"]],
   ["Our home one day has…", ["A dog", "A huge kitchen", "A balcony full of plants"]]],
];
const KINDS = {
  sun: "you had a great day",
  heart: "you miss me",
  moon: "you can’t sleep",
  cloud: "you had a bad day",
};
const LETTERS = {
  sun: "Tell me everything. Start from the morning and don’t skip the small parts.\n\nI’m so proud of you. Go and eat something good tonight, and order one for me too.",
  heart: "I miss you too. Right now, probably.\n\nLook at the moon if it’s out. It’s the same one I can see from my window, so we’re not that far.",
  moon: "Put the phone on the pillow and breathe slowly.\n\nPicture the next train ride, with the window open and nowhere to be. I’ll be there again soon.",
  cloud: "It’s only one day, and it’s nearly over.\n\nDrink some water, have a hot shower and call me. You don’t have to explain anything. I’ll just stay on the line.",
};
// Onboarding: who you are. Pictures w1 to w4 and m1 to m4 are the preset portraits.
const SEXES = { w: "Woman", m: "Man", o: "Other" };
const PICS = {
  w1: ["#ffd9a0", "Woman with long wavy hair"], w2: ["#ffc2d8", "Woman with a bob and glasses"], w3: ["#c9e6dd", "Woman in a coral hijab"], w4: ["#d5cff2", "Woman with a curly bun"],
  m1: ["#ffc2d8", "Man with messy black hair"], m2: ["#c9e6dd", "Man with a turban and beard"], m3: ["#d5cff2", "Man with curly hair and glasses"], m4: ["#ffd9a0", "Man with a short fade and moustache"],
  ananya: ["#ffd99d", "Ananya laughing with a tumbler of coffee"], arjun: ["#ffc0d5", "Arjun grinning with a glass of chai"], noor: ["#cce6dd", "Noor smiling with a film camera"],
};
const MISSES = {
  hugs: ["Hugs", "Letters I can carry. Hugs, I’m still training for.", "I owe you a very long hug."],
  laugh: ["Their laugh", "I know one joke. It’s mostly cooing.", "I saved a joke for you."],
  food: ["Dinners", "Save me a crumb next time.", "Did you eat yet?"],
  nothing: ["Doing nothing", "Doing nothing is my favourite thing too.", "Let’s do nothing on a call tonight."],
};
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const phone = matchMedia("(max-width:760px)");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const other = (k) => (k === "a" ? "b" : "a");
const plural = (n, w) => `${n.toLocaleString("en-IN")} ${w}${n === 1 ? "" : "s"}`;
let home, sent = [];
let live = false, shared = null, seen = { coo: 0, letter: 0 }; // live: signed in. shared: the latest copy of the couple’s home

/* ---------- Saving ---------- */
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode: keep it for this visit */ } };
const aboutOf = (p) => ({ sex: Object.hasOwn(SEXES, p?.sex) ? p.sex : null, pic: Object.hasOwn(PICS, p?.pic) ? p.pic : null, miss: Object.hasOwn(MISSES, p?.miss) ? p.miss : null });
function cleanHome(h) {
  const who = (p) => {
    const n = String(p?.n ?? "").trim().slice(0, 20);
    return n && Object.hasOwn(CITIES, p?.c) ? { n, c: p.c } : null;
  };
  const a = who(h?.a), b = who(h?.b), d = h?.d == null ? null : Number(h.d);
  if (!a || !b || (d !== null && !Number.isFinite(new Date(d).getTime()))) return null;
  return { a, b, d, me: h.me === "b" ? "b" : "a", about: aboutOf(h.about), born: /^\d{4}-\d\d-\d\d$/.test(h.born) ? h.born : null };
}
const mine = () => home[home.me], yours = () => home[other(home.me)];

/* ---------- Small helpers shared by onboarding and settings ---------- */
const dayText = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const evening = (text) => new Date(`${text}T18:00`).getTime(); // the countdown ends at 6 in the evening
const daysTo = (text) => Math.round((new Date(`${text}T00:00`) - new Date(`${dayText(new Date())}T00:00`)) / 86400000);
function distance(p, q) {
  const r = Math.PI / 180, [la, lo] = CITIES[p], [lb, lp] = CITIES[q];
  const x = Math.sin(((lb - la) * r) / 2) ** 2 + Math.cos(la * r) * Math.cos(lb * r) * Math.sin(((lp - lo) * r) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(x)));
}
const CHECKS = {
  name: (f) => (f.name.value.trim() ? "" : "Please tell us your name."),
  born: (f) => (!f.born.value ? "Please pick your birthday." : ageOn(f.born.value) < 18 ? "Coo is for people aged 18 and over." : ""),
  sex: (f) => (f.sex.value ? "" : "Please pick one for “You are”."),
  date: (f) => (!f.date.value ? "Please pick a day, or choose “We don’t know yet”." : daysTo(f.date.value) < 0 ? "That day has already passed." : ""),
  partner: (f) => (f.partner.value.trim() ? "" : "Please add your partner’s name."),
};
const field = (form, name) => form.elements[name];
function check(form, names, out) {
  const f = new Proxy({}, { get: (_, n) => field(form, n) });
  for (const n of names) {
    const text = CHECKS[n](f);
    if (text) {
      out.textContent = text;
      const target = field(form, n);
      (target instanceof RadioNodeList ? target[0] : target.picker ?? target).focus();
      return false;
    }
  }
  out.textContent = "";
  return true;
}

/* ---------- Onboarding ---------- */
const startForm = $("start-form"), steps = [...startForm.querySelectorAll(".step")];
const NEEDS = [["name", "born"], ["sex"], [], ["date"], ["partner"]];
const demo = () => DEMOS[home.about.sex ?? (home.me === "b" ? "w" : "m")];
let step = 0, dateUnknown = false;

function birthdayLine(text) {
  const [, m, d] = text.split("-").map(Number), now = new Date(), year = now.getFullYear();
  const on = (y) => daysTo(dayText(new Date(y, m - 1, d)));
  const left = on(year) < 0 ? on(year + 1) : on(year);
  return left ? `${plural(left, "day")} to your birthday. I’ll remember the cake.` : "Happy birthday! I brought you a feather.";
}
function speak() {
  const f = startForm.elements, km = distance(f.city.value, f.partnerCity.value);
  const days = f.date.value ? daysTo(f.date.value) : -1;
  const partner = f.partner.value.trim();
  const line = [
    f.born.value ? birthdayLine(f.born.value) : "Coo! I’m Kabu. I carry little messages between two cities.",
    f.miss.value ? MISSES[f.miss.value][1] : `Nice to meet you${f.name.value.trim() ? ", " + f.name.value.trim() : ""}. Say chai!`,
    km ? `${km.toLocaleString("en-IN")} km? I’ve got strong wings.` : "Same city? That’s a short flight for me.",
    days > 0 ? `${plural(days, "day")} to go. I’ll keep count.` : days === 0 ? "Today? Go and get ready!" : "Pick a day and I’ll keep count.",
    live ? `I’ll save the other window for ${partner || "them"}.` : `Meet ${DEMOS[f.sex.value]?.name ?? "your partner"}! I’ll carry your coos to ${DEMOS[f.sex.value]?.them ?? "them"}.`,
  ][step];
  if ($("speech").textContent === line) return;
  $("speech").textContent = line;
  $("speech").classList.remove("new");
  void $("speech").offsetWidth;
  $("speech").classList.add("new");
}
const hasCode = () => live && step === 0 && Boolean(field(startForm, "code").value.trim());
const nameNext = () => { $("next").textContent = step === steps.length - 1 ? "Enter our home" : hasCode() ? "Join our home" : "Next"; };
// Runs a save, shows what went wrong, and keeps the button quiet meanwhile.
async function trying(button, out, work) {
  if (button.disabled) return false;
  button.disabled = true;
  try { await work(); return true; } catch (err) { out(err.message); return false; } finally { button.disabled = false; }
}
// Guests meet their demo partner on the last step, living in the city they just picked.
function showDemo() {
  const f = startForm.elements, d = DEMOS[f.sex.value] ?? DEMOS.o;
  f.partner.value = d.name;
  const icon = (name) => { const s = el("span"); s.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`; return s.firstChild; };
  $("demo").style.setProperty("--tone", PICS[d.pic][0]);
  $("demo").replaceChildren(
    el("div", { className: "demo-top" },
      el("img", { src: `./assets/art/pic-${d.pic}.webp`, alt: PICS[d.pic][1], width: 640, height: 640 }),
      el("p", { className: "demo-says", textContent: d.says }),
      el("div", { className: "demo-who" }, el("h2", { textContent: `${d.name}, ${d.age}` }), el("p", { textContent: d.job }), el("p", { textContent: f.partnerCity.value }))),
    el("ul", { className: "demo-loves", ariaLabel: `${d.name} loves` }, ...Object.entries(d.loves).map(([k, t]) => el("li", {}, icon(k), t))),
  );
}
function showStep(n, focus = true) {
  if (n === 4 && !live) showDemo();
  step = n;
  document.querySelectorAll(".scene").forEach((s, i) => { s.classList.toggle("on", i === n); s.ariaHidden = String(i !== n); });
  ribbonsTo(n);
  steps.forEach((s, i) => { s.hidden = i !== n; s.classList.toggle("new", i === n && focus); });
  [...$("dots").children].forEach((d, i) => d.classList.toggle("on", i === n));
  $("step-count").textContent = `Step ${n + 1} of ${steps.length}`;
  $("back").disabled = n === 0;
  nameNext();
  $("problem").textContent = "";
  speak();
  if (focus && !phone.matches) [...steps[n].querySelectorAll("input:checked,input")].find((i) => i.offsetParent)?.focus();
}
function showPics() {
  const sex = startForm.elements.sex.value, kept = startForm.elements.pic?.value; // none drawn yet the first time
  const keys = { w: ["w1", "w2", "w3", "w4"], m: ["m1", "m2", "m3", "m4"], o: ["w1", "w2", "w3", "w4", "m1", "m2", "m3", "m4"] }[sex] ?? ["w1", "m1", "w2", "m2"];
  $("pics").classList.toggle("all", keys.length > 4);
  $("pics").replaceChildren(...keys.map((k, i) => {
    const label = choice("pic", k, keys.includes(kept) ? k === kept : i === 0, el("img", { src: `./assets/art/pic-${k}.webp`, alt: PICS[k][1], width: 320, height: 320 }));
    label.querySelector("span").style.setProperty("--tone", PICS[k][0]);
    return label;
  }));
}
function beginOnboarding() {
  $("shell").hidden = true;
  $("start").hidden = false;
  document.title = "Welcome to Coo";
  startForm.reset();
  startForm.elements.born.picker.set("");
  showPics();
  dateUnknown = false;
  const soon = new Date();
  soon.setDate(soon.getDate() + 10);
  while (soon.getDay() !== 6) soon.setDate(soon.getDate() + 1); // suggest a Saturday 10 to 16 days away
  startForm.elements.date.picker.set(dayText(soon));
  showStep(0, false);
}
startForm.addEventListener("input", (e) => {
  if (e.target.name === "sex") showPics();
  $("problem").textContent = "";
  nameNext();
  if (e.target.name === "code") return;
  if (e.target.name !== "name" && e.target.name !== "partner") speak();
});
startForm.addEventListener("change", speak);
$("back").onclick = () => showStep(step - 1);
$("no-date").onclick = () => { dateUnknown = true; showStep(4); };
startForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!check(startForm, NEEDS[step], $("problem"))) return;
  const tell = (text) => { $("problem").textContent = text; };
  if (hasCode()) {
    const { code, name } = startForm.elements;
    await trying($("next"), tell, async () => { await call("coo_join", { p_code: code.value, p_name: name.value.trim() }); await sync(); });
    return;
  }
  if (step === 3) dateUnknown = false;
  if (step < steps.length - 1) { showStep(step + 1); return; }
  const f = startForm.elements, me = f.sex.value === "w" ? "b" : "a"; // which side of the home you get
  if (live) {
    await trying($("next"), tell, async () => {
      await call("coo_create", {
        p_side: me, p_name: f.name.value.trim(), p_city: f.city.value, p_partner: f.partner.value.trim(),
        p_partner_city: f.partnerCity.value, p_meet: dateUnknown ? null : evening(f.date.value),
      });
      await sync();
    });
    return;
  }
  home = cleanHome({
    [me]: { n: f.name.value, c: f.city.value }, [other(me)]: { n: f.partner.value, c: f.partnerCity.value },
    d: dateUnknown ? null : evening(f.date.value), me, born: f.born.value, about: { sex: f.sex.value, pic: f.pic.value, miss: f.miss.value },
  });
  sent = [];
  write(HOME_KEY, home);
  write(SENT_KEY, sent);
  enter();
  const at = home;
  wait(1900).then(() => { if (at === home && view === "home") deliver(other(me), `You’re here, ${mine().n}! ${MISSES[at.about.miss]?.[2] ?? ""}`.trim()); });
});

/* ---------- Sidebar and screens ---------- */
const TITLES = { home: "Home", play: "Same Brain", letters: "Letters", settings: "Settings" };
let view = "home";
function go(tab) {
  view = tab;
  $("shell").dataset.view = tab;
  for (const k of Object.keys(TITLES)) $("view-" + k).hidden = k !== tab;
  document.querySelectorAll("[data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  document.title = `${TITLES[tab]} | Coo`;
  if (tab === "home") { drawTrail(); arrive(); }
  if (tab === "letters" && live) { seen.letter = shared.letters[0]?.id ?? seen.letter; write(SEEN_KEY, seen); }
  if (live) news();
  if (tab === "settings") fillSettings();
  openMenu(false);
}
document.querySelectorAll("[data-tab]").forEach((b) => {
  b.title = TITLES[b.dataset.tab];
  b.onclick = () => go(b.dataset.tab);
});
function collapse(small) {
  $("shell").classList.toggle("small", small);
  $("toggle").setAttribute("aria-expanded", String(!small));
  $("toggle").setAttribute("aria-label", small ? "Open sidebar" : "Collapse sidebar");
  $("toggle").title = small ? "Open sidebar" : "Collapse sidebar";
}
function openMenu(open) {
  $("shell").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", String(open));
}
$("toggle").onclick = () => {
  if (phone.matches) { openMenu(false); $("menu").focus(); return; }
  const small = !$("shell").classList.contains("small");
  collapse(small);
  write(SIDE_KEY, small);
};
$("menu").onclick = () => { openMenu(true); $("toggle").focus(); };
$("shade").onclick = () => openMenu(false);
addEventListener("keydown", (e) => { if (e.key === "Escape") openMenu(false); });

function enter() {
  $("start").hidden = true;
  $("shell").hidden = false;
  paint();
  go("home");
}
// A round picture: the portrait they chose, the demo partner’s, or the first letter of a name.
function face(k) {
  const pic = k === home.me ? home.about.pic : live ? null : demo().pic;
  const round = el("span", { className: pic?.length > 2 ? "round near" : "round" }, pic ? el("img", { src: `./assets/art/pic-${pic}.webp`, alt: PICS[pic][1], width: 400, height: 400 }) : home[k].n.slice(0, 1).toUpperCase());
  round.style.setProperty("--tone", pic ? PICS[pic][0] : k === "a" ? "#ffd9a0" : "#ffc2d8");
  return round;
}
function paint(playing) {
  for (const k of ["a", "b"]) {
    const room = $("room-" + k);
    $("face-" + k).replaceChildren(face(k));
    room.querySelector("h2").textContent = home[k].n;
    room.querySelector(".place").textContent = home[k].c;
    room.querySelector(".bubble").hidden = true;
  }
  $("duo").replaceChildren(face("a"), face("b"));
  $("couple-names").textContent = `${mine().n} and ${yours().n}`;
  $("couple-note").textContent = !live ? "Demo partner" : shared.joined ? `${home.a.c} and ${home.b.c}` : `Waiting for ${yours().n}`;
  $("couple").title = `${mine().n} and ${yours().n}`;
  $("waiting").hidden = !live || shared.joined;
  $("facts").hidden = !$("waiting").hidden;
  if (live) {
    $("waiting-for").textContent = `Send ${yours().n} this code to join you`;
    $("code-text").textContent = shared.code ?? "";
    $("code-do").textContent = "Copy";
    for (const from of ["a", "b"]) { // the last coo each way, if it has already been seen
      const last = shared.coos.findLast((c) => c.mine === (from === home.me));
      if (last && (last.mine || last.id <= seen.coo)) say($("room-" + other(from)).querySelector(".bubble"), `From ${home[from].n}, ${clockText(last.at)}`, last.note);
    }
  }
  const km = distance(home.a.c, home.b.c);
  const facts = [el("span", { textContent: km ? `${km.toLocaleString("en-IN")} km apart` : "Same city already" })];
  if (home.d) facts.unshift(el("span", { textContent: new Date(home.d).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) }));
  $("facts").replaceChildren(...facts);
  tick();
  weather();
  if (!playing) startScreen();
  drawPile();
}

/* ---------- Home ---------- */
function tick() {
  if (!home) return;
  const set = (lead, days, clock) => { $("lead").textContent = lead; $("days").textContent = days; $("clock").textContent = clock; };
  if (!home.d) { set("You’ll be together", "Soon", "Add the day in Settings"); return; }
  const left = Math.floor((home.d - Date.now()) / 1000);
  if (left <= 0) { set("The wait is over", "Together!", "Pick your next day in Settings"); return; }
  const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60, s = left % 60;
  const two = (n) => String(n).padStart(2, "0");
  set("You’ll be together in", d ? plural(d, "day") : h ? plural(h, "hour") : plural(m, "minute"), `${d ? h + " h " : ""}${two(m)} min ${two(s)} sec`);
}
function sky() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date()));
  $("shell").dataset.sky = h >= 6 && h < 17 ? "day" : h >= 17 && h < 19 ? "evening" : "night";
}
async function weather() {
  const at = home, spots = [CITIES[at.a.c], CITIES[at.b.c]];
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${spots.map((s) => s[0])}&longitude=${spots.map((s) => s[1])}&current=temperature_2m,weather_code`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return;
    const data = await res.json();
    if (at !== home) return;
    ["a", "b"].forEach((k, i) => {
      const now = data[i]?.current;
      if (typeof now?.temperature_2m !== "number") return;
      const c = now.weather_code;
      const word = c < 2 ? "clear" : c < 4 ? "cloudy" : c < 50 ? "foggy" : c >= 95 ? "stormy" : (c >= 71 && c < 78) || c === 85 || c === 86 ? "snowy" : "rainy";
      $("room-" + k).querySelector(".place").textContent = `${home[k].c}, ${Math.round(now.temperature_2m)}° and ${word}`;
    });
  } catch { /* the city name on its own is fine */ }
}

/* The ribbon ties the two pictures together, with a loop above the countdown. Coos fly along it. */
function drawTrail() {
  const page = $("view-home");
  if (page.hidden || !page.offsetWidth) return;
  const box = (node) => {
    let x = 0, y = 0;
    for (let n = node; n && n !== page; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { x: x + node.offsetWidth / 2, y: y + node.offsetHeight / 2, top: y, r: node.offsetHeight / 2 };
  };
  const p = box($("face-a")), q = box($("face-b")), text = box(document.querySelector(".until")), mid = (p.x + q.x) / 2;
  const [base, shade, over] = $("trail").querySelectorAll("path"), glow = $("trail").querySelector("radialGradient");
  const across = $("trail").querySelector("linearGradient");
  across.setAttribute("x1", p.x); across.setAttribute("x2", q.x);
  $("trail").setAttribute("viewBox", `0 0 ${page.offsetWidth} ${page.offsetHeight}`);
  const beside = text.top < p.top; // on phones the countdown sits above the pictures, so there is no room for a loop
  $("trail").classList.toggle("plain", beside);
  if (beside) {
    const lift = p.r * 0.62;
    base.setAttribute("d", `M${p.x} ${p.y}C${p.x + p.r * 0.5} ${p.top - lift} ${q.x - q.r * 0.5} ${q.top - lift} ${q.x} ${q.y}`);
    $("trail").style.strokeWidth = p.r * 0.2;
    return;
  }
  const s = Math.max(0.35, Math.min((text.top - 20) / 215, p.r / 125)), cy = text.top - 14 - 92 * s; // loop size and height
  const at = (x, y) => `${mid + x * s} ${cy + y * s}`, high = Math.min(cy - 40 * s, p.top - 12);
  const inward = `M${p.x} ${p.y}C${p.x} ${high} ${mid - Math.min(260 * s, (mid - p.x) * 0.55)} ${cy - 78 * s} ${at(-18, -38)}`;
  const round = `C${at(62, -22)} ${at(68, 60)} ${at(0, 66)}`, out = `C${at(-74, 70)} ${at(-70, -34)} ${at(32, -60)}C${mid + Math.min(200 * s, (q.x - mid) * 0.5)} ${cy - 100 * s} ${q.x} ${high} ${q.x} ${q.y}`;
  base.setAttribute("d", inward + round + out);
  shade.setAttribute("d", inward + round);
  over.setAttribute("d", `M${at(0, 66)}${out}`);
  glow.setAttribute("cx", mid - 36 * s); glow.setAttribute("cy", cy - 34 * s); glow.setAttribute("r", 72 * s);
  $("trail").style.strokeWidth = 46 * s;
}
async function fly(from) {
  if (calm.matches || $("view-home").hidden) return;
  drawTrail();
  const path = $("trail").querySelector("path"), img = $("flying"), len = path.getTotalLength(), time = 2000, start = performance.now();
  img.hidden = false;
  await new Promise((done) => {
    const move = (now) => {
      const t = Math.min(Math.max((now - start) / time, 0), 1), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      const at = path.getPointAtLength(len * (from === "a" ? e : 1 - e));
      img.style.transform = `translate(${at.x}px,${at.y}px) translate(-50%,-50%)`;
      img.style.opacity = Math.min(1, t * 8, (1 - t) * 8);
      t < 1 ? requestAnimationFrame(move) : done();
    };
    requestAnimationFrame(move);
    setTimeout(done, time + 600); // a hidden tab pauses animation frames
  });
  img.hidden = true;
}
function say(node, from, text, match) {
  node.hidden = true;
  void node.offsetWidth; // restart the entrance
  node.replaceChildren(el("small", { textContent: from }), text);
  node.classList.toggle("match", Boolean(match));
  node.hidden = false;
}
async function deliver(from, note) {
  const at = home, to = other(from), bubble = $("room-" + to).querySelector(".bubble");
  bubble.hidden = true;
  $("send").disabled = true;
  await fly(from);
  $("send").disabled = false;
  if (at !== home) return;
  say(bubble, `From ${home[from].n}`, note);
  $("live").textContent = `${home[from].n} to ${home[to].n}: ${note}`;
}
$("composer").addEventListener("submit", async (e) => {
  e.preventDefault();
  if ($("send").disabled) return;
  const at = home, me = home.me, note = new FormData(e.target).get("note");
  if (live) {
    if (!await trying($("send"), toast, () => call("coo_send", { p_note: note }))) return;
    await inLine(() => deliver(me, note));
    if (!shared?.joined) toast(`${yours().n} will see it when they join.`);
    sync().catch(() => {});
    return;
  }
  await deliver(me, note);
  $("send").disabled = true;
  await wait(1300);
  if (at === home) await deliver(other(me), demo().replies[NOTES.indexOf(note)]);
  $("send").disabled = false;
});

/* ---------- Same Brain ---------- */
let round = 0;
// A couple shares the same three options, so there {me} is always the first room and {you} the second.
const word = (text) => text.replace("{me}", (live ? home.a : mine()).n).replace("{you}", (live ? home.b : yours()).n);
const button = (text, cls, onclick) => el("button", { type: "button", className: "btn " + cls, textContent: text, onclick });
function scene(...kids) {
  $("said-a").hidden = $("said-b").hidden = true;
  $("game").replaceChildren(...kids);
}
function startScreen() {
  $("view-play").classList.remove("asking");
  if (live) { sharedStart(); return; }
  scene(
    el("h1", { textContent: "Same Brain" }),
    el("p", { textContent: `Five quick questions. You and ${yours().n} both answer. How many will match?` }),
    button("Start", "btn-dark btn-cta", () => ask(0, 0)),
  );
}
function ask(i, score) {
  const [q, options] = ROUNDS[round][i], reply = live ? null : demo().picks[round][i], me = home.me, you = other(me);
  $("view-play").classList.add("asking");
  const next = el("div", { className: "next" });
  const picks = options.map((o, n) => el("button", {
    type: "button", className: "pick", textContent: word(o),
    onclick: async (e) => {
      picks.forEach((p) => { p.disabled = true; });
      e.currentTarget.classList.add("mine");
      if (live) { sharedPick(i, n, options, e.currentTarget, picks, next); return; }
      const match = reply === n, total = score + match;
      say($("said-" + me), home[me].n, word(o), match);
      await wait(calm.matches ? 0 : 700);
      if (!next.isConnected) return;
      say($("said-" + you), home[you].n, word(options[reply]), match);
      const line = match ? "Same brain!" : "Not this time";
      $("live").textContent = line;
      const on = button(i < 4 ? "Next" : "See our score", "btn-dark", () => (i < 4 ? ask(i + 1, total) : result(total)));
      next.append(el("p", { textContent: line }), on);
      on.focus({ preventScroll: true });
    },
  }));
  scene(el("p", { className: "count", textContent: `Question ${i + 1} of 5` }), el("h1", { textContent: q }), el("div", { className: "picks" }, ...picks), next);
}
/* With a real partner, both answer in their own time. An answer shows once the other has picked too. */
const QUESTIONS = [0, 1, 2, 3, 4];
const tally = (r) => {
  const both = QUESTIONS.filter((q) => shared.mine[`${r}.${q}`] !== undefined && Number.isInteger(shared.theirs[`${r}.${q}`]));
  return { left: QUESTIONS.filter((q) => shared.mine[`${r}.${q}`] === undefined), both: both.length, score: both.filter((q) => shared.mine[`${r}.${q}`] === shared.theirs[`${r}.${q}`]).length };
};
function sharedStart() {
  const all = ROUNDS.map((_, r) => tally(r)), at = all.findIndex((t) => t.left.length);
  const lines = all.flatMap((t, r) => (t.left.length ? [] : [el("span", { textContent: `Round ${r + 1}: ${t.both === 5 ? `${t.score}/5` : `waiting for ${yours().n}`}` })]));
  if (at >= 0) round = at;
  scene(
    el("h1", { textContent: "Same Brain" }),
    el("p", { textContent: at < 0 ? "You’ve answered every question." : `Five quick questions. You and ${yours().n} both answer, each in your own time. How many will match?` }),
    ...(lines.length ? [el("p", { className: "tally" }, ...lines)] : []),
    ...(at < 0 ? [] : [button(all[at].left.length < 5 ? "Carry on" : "Start", "btn-dark btn-cta", () => ask(tally(at).left[0] ?? 0, 0))]),
  );
}
async function sharedPick(i, n, options, picked, picks, next) {
  const key = `${round}.${i}`, me = home.me, you = other(me);
  try {
    await call("coo_answer", { p_round: round, p_question: i, p_pick: n });
    await sync();
  } catch (err) {
    picked.classList.remove("mine");
    picks.forEach((p) => { p.disabled = false; });
    toast(err.message);
    return;
  }
  if (!next.isConnected) return;
  const theirs = shared.theirs[key], known = Number.isInteger(theirs), match = theirs === n;
  say($("said-" + me), home[me].n, word(options[n]), match);
  if (known) {
    await wait(calm.matches ? 0 : 700);
    if (!next.isConnected) return;
    say($("said-" + you), home[you].n, word(options[theirs]), match);
  }
  const line = match ? "Same brain!" : known ? "Not this time" : `${yours().n} hasn’t answered yet`;
  const t = tally(round), on = button(t.left.length ? "Next" : t.both === 5 ? "See our score" : "Finish", "btn-dark", () => {
    if (t.left.length) ask(t.left[0], 0);
    else if (t.both === 5) result(t.score);
    else { startScreen(); toast(`Your answers are in. We’ll show the score when ${yours().n} has played.`); }
  });
  next.append(el("p", { textContent: line }), on);
  $("live").textContent = line;
  on.focus({ preventScroll: true });
}
function result(score) {
  const line = score === 5 ? "One brain, two cities." : score >= 3 ? "Nearly the same brain." : score ? "Opposites attract." : "You two need a longer call tonight.";
  $("view-play").classList.toggle("asking", score < 3); // matching thoughts appear for a good score
  scene(
    el("p", { className: "count", textContent: `${mine().n} and ${yours().n}` }), el("p", { className: "score", textContent: `${score}/5` }), el("h1", { textContent: line }),
    button(live ? "Back to the rounds" : "Play another round", "btn-dark btn-cta", () => { if (!live) round = (round + 1) % ROUNDS.length; startScreen(); }),
  );
  $("live").textContent = `${score} out of 5. ${line}`;
}

/* ---------- Letters ---------- */
const lettersFor = (k) => (live ? shared.letters.filter((l) => l.kind === k) : [{ body: LETTERS[k] }]);
function drawPile() {
  const you = yours().n, written = live ? shared.written : sent.length;
  $("letters-intro").textContent = live && !shared.letters.length ? `When ${you} writes you a letter, it will wait for you here.` : `Letters from ${you}, kept for the moment you need them.`;
  $("write").textContent = `Write one to ${you}`;
  $("sent").textContent = written ? `You’ve written ${plural(written, "letter")} to ${you}.` : "";
  $("pile").replaceChildren(...Object.entries(KINDS).map(([k, when]) => {
    const n = lettersFor(k).length;
    return el("button", { type: "button", className: "envelope", disabled: !n, onclick: () => openLetter(k, 0) },
      el("img", { src: `./assets/art/letter-${k}.webp`, alt: "", width: 422, height: 317 }),
      el("strong", { textContent: when }), el("span", { textContent: !n ? "Nothing yet" : n > 1 ? `Open ${n} letters` : "Open" }));
  }));
}
function openLetter(k, i) {
  const all = lettersFor(k), letter = all[i];
  $("reader-seal").src = `./assets/art/letter-${k}.webp`;
  $("reader-title").textContent = `For when ${KINDS[k]}`;
  $("reader-text").textContent = letter.body;
  $("reader-from").textContent = yours().n + (letter.at ? `, ${new Date(letter.at).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}` : "");
  $("older").hidden = i + 1 >= all.length;
  $("older").onclick = () => openLetter(k, i + 1);
  if (!$("reader").open) $("reader").showModal();
}
$("write").onclick = () => {
  $("writer-title").textContent = `A letter to ${yours().n}`;
  $("writer").showModal();
};
$("writer-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { kind, text } = Object.fromEntries(new FormData(e.target));
  if (!text.trim()) { e.target.elements.text.focus(); return; }
  if (live) {
    const seal = e.target.querySelector("[type=submit]"), problem = $("writer-problem");
    problem.textContent = "";
    if (!await trying(seal, (m) => { problem.textContent = m; }, () => call("coo_letter", { p_kind: kind, p_body: text.trim() }))) return;
    await sync().catch(() => {});
  } else {
    sent.push({ kind, text: text.trim(), at: Date.now() });
    write(SENT_KEY, sent);
  }
  e.target.reset();
  $("writer").close();
  drawPile();
  $("sent").textContent = `Sealed. ${yours().n} will open it when ${KINDS[kind].replace("you miss me", "they miss you").replace("you ", "they ")}.`;
  $("live").textContent = $("sent").textContent;
});
document.querySelectorAll("[data-close]").forEach((b) => { b.onclick = () => b.closest("dialog").close(); });

/* ---------- Settings ---------- */
const settings = $("settings-form");
function settingsNote(text, good) {
  $("settings-problem").textContent = text;
  $("settings-problem").classList.toggle("good", Boolean(good));
}
function fillSettings() {
  const f = settings.elements;
  f.name.value = mine().n;
  f.born.picker.set(home.born ?? "");
  f.city.value = mine().c;
  f.partner.value = yours().n;
  f.partnerCity.value = yours().c;
  f.date.picker.set(home.d ? dayText(new Date(home.d)) : "");
  settingsNote("");
  f.partner.disabled = f.partnerCity.disabled = live && shared.joined; // once they join, their details are theirs
  resetLabel(false);
}
function resetLabel(sure) {
  $("reset").dataset.sure = sure ? "1" : "";
  $("reset").textContent = live ? (sure ? "Yes, delete it" : "Delete account") : sure ? "Yes, clear everything" : "Start over";
}
settings.addEventListener("input", () => settingsNote(""));
settings.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = settings.elements, old = home.d ? dayText(new Date(home.d)) : "";
  $("settings-problem").classList.remove("good");
  const names = live ? ["name", "partner"] : ["name", "born", "partner"];
  if (f.date.value && f.date.value !== old) names.push("date");
  if (!check(settings, names, $("settings-problem"))) return;
  if (live) {
    const saved = await trying(settings.querySelector("[type=submit]"), settingsNote, async () => {
      await call("coo_save", {
        p_name: f.name.value.trim(), p_city: f.city.value, p_partner: f.partner.value.trim(), p_partner_city: f.partnerCity.value,
        p_meet: f.date.value ? evening(f.date.value) : null,
      });
      await sync();
    });
    if (saved) settingsNote("Saved.", true);
    return;
  }
  home = cleanHome({
    [home.me]: { n: f.name.value, c: f.city.value }, [other(home.me)]: { n: f.partner.value, c: f.partnerCity.value },
    d: f.date.value ? evening(f.date.value) : null, me: home.me, born: f.born.value, about: home.about,
  });
  write(HOME_KEY, home);
  paint();
  settingsNote("Saved.", true);
});
$("reset").onclick = async () => {
  if (!$("reset").dataset.sure) { // ask once before clearing
    resetLabel(true);
    settingsNote(live ? "This deletes your account, your coos and your letters for good. Your partner keeps theirs." : "This removes your details and letters from this browser.");
    return;
  }
  if (live) {
    if (await trying($("reset"), settingsNote, () => call("coo_delete_me"))) leave();
    return;
  }
  for (const k of [HOME_KEY, SENT_KEY]) try { localStorage.removeItem(k); } catch { /* nothing saved */ }
  home = undefined;
  beginOnboarding();
};

async function leave() {
  live = false;
  remember(false);
  try { localStorage.removeItem(SEEN_KEY); } catch { /* nothing saved */ }
  await db.auth.signOut({ scope: "local" }).catch(() => {});
  location.replace("./index.html");
}
$("logout").onclick = leave;

/* ---------- A real couple’s shared home ---------- */
let toastTimer, line = Promise.resolve(), syncing = Promise.resolve(), rev = null, misses = 0;
function toast(text) {
  clearTimeout(toastTimer);
  $("toast").textContent = text;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => { $("toast").hidden = true; }, 4500);
}
const inLine = (work) => (line = line.then(work, work)); // one flying letter at a time
function clockText(at) {
  const d = new Date(at), today = d.toDateString() === new Date().toDateString();
  return d.toLocaleString("en-IN", today ? { hour: "numeric", minute: "2-digit" } : { day: "numeric", month: "short" });
}
const sync = () => (syncing = syncing.catch(() => {}).then(fetchHome)); // one at a time, so answers arrive in order
async function fetchHome() {
  const data = await call("coo_home", { p_rev: rev });
  if (!live || !data) return;
  if (!data.home) {
    rev = null;
    if (home || $("start").hidden) { home = undefined; shared = null; beginOnboarding(); }
    return;
  }
  const h = data.home, old = shared, first = !home;
  const who = (p) => ({ n: p.n.trim() || "Your love", c: Object.hasOwn(CITIES, p.c) ? p.c : "Delhi" });
  const next = { [h.side]: who(h.me), [other(h.side)]: who(h.you), d: h.meet, me: h.side };
  rev = data.rev;
  shared = h;
  if (first) { home = cleanHome(next); enter(); news(); return; }
  const changed = JSON.stringify([next.a, next.b, next.d]) !== JSON.stringify([home.a, home.b, home.d]) || old.joined !== h.joined;
  if (changed) {
    const playing = $("view-play").classList.contains("asking") || $("game").querySelector(".score");
    Object.assign(home, next);
    paint(Boolean(playing));
    if (view === "settings" && !settings.contains(document.activeElement)) fillSettings();
    if (!old.joined && h.joined) toast(`${yours().n} is here!`);
  } else {
    if (JSON.stringify([old.letters, old.written]) !== JSON.stringify([h.letters, h.written])) drawPile();
    if (JSON.stringify([old.mine, old.theirs]) !== JSON.stringify([h.mine, h.theirs]) && !$("view-play").classList.contains("asking") && !$("game").querySelector(".score")) startScreen();
  }
  arrive();
  news();
}
// Coos that came in while you were away fly in when you look at Home.
function arrive() {
  if (!live || !shared || view !== "home" || document.hidden) return;
  const fresh = shared.coos.filter((c) => !c.mine && c.id > seen.coo);
  if (!fresh.length) return;
  seen.coo = fresh.at(-1).id;
  write(SEEN_KEY, seen);
  for (const c of fresh.slice(-3)) inLine(async () => { if (home) { await deliver(other(home.me), c.note); await wait(1200); } });
}
function news() {
  const on = {
    home: shared.coos.some((c) => !c.mine && c.id > seen.coo),
    play: ROUNDS.some((_, r) => QUESTIONS.some((q) => shared.theirs[`${r}.${q}`] === null)), // they answered, you haven’t
    letters: view !== "letters" && shared.letters.some((l) => l.id > seen.letter),
  };
  for (const [tab, yes] of Object.entries(on)) document.querySelector(`.screens [data-tab=${tab}]`).classList.toggle("news", yes && view !== tab);
}
$("code").onclick = async () => {
  try { await navigator.clipboard.writeText(shared.code); $("code-do").textContent = "Copied"; } catch { toast("Press and hold the code to copy it."); }
};
async function openShared() {
  $("lost").hidden = true;
  try { await sync(); } catch { $("lost").hidden = false; }
}
$("retry").onclick = openShared;
async function keepUp() {
  if (!live || !home || document.hidden) return;
  try { await sync(); misses = 0; } catch { if (++misses === 3) toast("You’re offline. We’ll catch up when you’re back."); }
}

/* ---------- Start ---------- */
const choice = (name, value, on, ...kids) => {
  const input = el("input", { type: "radio", name, value });
  input.defaultChecked = on; // survives a form reset
  return el("label", {}, input, el("span", {}, ...kids));
};
$("sexes").append(...Object.entries(SEXES).map(([k, t]) => choice("sex", k, false, t)));
$("misses").append(...Object.entries(MISSES).map(([k, [t]]) => choice("miss", k, false, t)));
$("notes").append(...NOTES.map((n, i) => choice("note", n, i === 0, n)));
$("kinds").append(...Object.entries(KINDS).map(([k, when]) => choice("kind", k, k === "heart", el("img", { src: `./assets/art/letter-${k}.webp`, alt: "" }), when)));
$("dots").append(...steps.map(() => el("li")));
for (const f of [startForm, settings]) {
  cityPicker(f.elements.city, "Pune");
  cityPicker(f.elements.partnerCity, "Bengaluru");
}
sky();
collapse(read(SIDE_KEY) === true);
function openGuest() {
  document.body.classList.add("guest");
  home = cleanHome(read(HOME_KEY)) ?? undefined;
  if (home) {
    const saved = read(SENT_KEY);
    sent = Array.isArray(saved) ? saved : [];
    enter();
  } else beginOnboarding();
}
(async () => {
  if (new URLSearchParams(location.search).has("guest") || !db) { openGuest(); return; }
  const { data } = await db.auth.getSession().catch(() => ({ data: {} }));
  if (!data.session) { remembered() ? location.replace("./login.html") : openGuest(); return; }
  live = true;
  remember(true);
  seen = { ...seen, ...read(SEEN_KEY) };
  db.auth.onAuthStateChange((event) => { if (event === "SIGNED_OUT" && live) location.replace("./login.html"); });
  await openShared();
  setInterval(keepUp, 5000);
  document.addEventListener("visibilitychange", keepUp);
})();
new ResizeObserver(drawTrail).observe($("area"));
setInterval(tick, 1000);
setInterval(sky, 60000);
