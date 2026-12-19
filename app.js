// Coo. A guest’s home stays in this browser and Kabu the pigeon bot plays the partner.
// A signed-in couple’s home lives in the database (see account.js) and is shared by both phones.
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const HOME_KEY = "coo.home.v2", SENT_KEY = "coo.sent.v2", SIDE_KEY = "coo.side.v2", SEEN_KEY = "coo.seen.v2";
const NOTES = ["Thinking of you", "I miss you", "Did you eat?", "Good night"];
const REPLIES = {
  "Thinking of you": "I was just thinking of you too",
  "I miss you": "Miss you more. Not long now",
  "Did you eat?": "Yes! Did you?",
  "Good night": "Good night, sleep well",
};
const CITIES = {
  Ahmedabad: [23.02, 72.57], Bengaluru: [12.97, 77.59], Bhopal: [23.26, 77.41], Bhubaneswar: [20.3, 85.82],
  Chandigarh: [30.73, 76.78], Chennai: [13.08, 80.27], Coimbatore: [11.02, 76.96], Dehradun: [30.32, 78.03],
  Delhi: [28.61, 77.21], Gurugram: [28.46, 77.03], Guwahati: [26.14, 91.74], Hyderabad: [17.39, 78.49],
  Indore: [22.72, 75.86], Jaipur: [26.91, 75.79], Kanpur: [26.45, 80.33], Kochi: [9.93, 76.27],
  Kolkata: [22.57, 88.36], Kota: [25.21, 75.86], Lucknow: [26.85, 80.95], Manipal: [13.35, 74.79],
  Mumbai: [19.08, 72.88], Mysuru: [12.3, 76.64], Nagpur: [21.15, 79.09], Noida: [28.54, 77.39],
  Patna: [25.59, 85.14], Pune: [18.52, 73.86], Raipur: [21.25, 81.63], Ranchi: [23.34, 85.31],
  Surat: [21.17, 72.83], Thiruvananthapuram: [8.52, 76.94], Vadodara: [22.31, 73.18], Varanasi: [25.32, 82.97],
  Vellore: [12.92, 79.13], Visakhapatnam: [17.69, 83.22],
};
// Three rounds of five. {me} and {you} become the couple's names; the last number is the bot's answer.
const ROUNDS = [
  [["First thing we do when we meet?", ["Eat something", "Hug for five minutes", "Sleep"], 1],
   ["Our drink?", ["Chai", "Coffee", "Anything cold"], 0],
   ["Who falls asleep first on call?", ["{me}", "{you}", "Both of us"], 1],
   ["A perfect evening?", ["A long drive", "A movie at home", "Street food and a walk"], 2],
   ["Our next trip?", ["Mountains", "Beach", "Home, food and a nap"], 0]],
  [["Who says sorry first?", ["{me}", "{you}", "Whoever is hungry"], 0],
   ["Best way to end a fight?", ["Call right away", "Send food", "Give it an hour"], 1],
   ["Best surprise?", ["Turning up at the door", "A handwritten letter", "Dinner, delivered"], 0],
   ["Weekend alarm?", ["Early", "Noon", "What alarm?"], 2],
   ["Who plans the trip?", ["{me}", "{you}", "It never leaves the chat"], 2]],
  [["A rainy day needs…", ["Pakoras and chai", "Dancing in it", "A long nap"], 0],
   ["Who takes more photos?", ["{me}", "{you}", "Nobody remembers to"], 1],
   ["Songs for the drive?", ["Old Bollywood", "Indie", "Whatever is loudest"], 0],
   ["Who steals the blanket?", ["{me}", "{you}", "It’s a fair fight"], 0],
   ["Our home one day has…", ["A dog", "A huge kitchen", "A balcony full of plants"], 2]],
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
function cleanHome(h) {
  const who = (p) => {
    const n = String(p?.n ?? "").trim().slice(0, 20);
    return n && Object.hasOwn(CITIES, p?.c) ? { n, c: p.c } : null;
  };
  const a = who(h?.a), b = who(h?.b), d = h?.d == null ? null : Number(h.d);
  if (!a || !b || (d !== null && !Number.isFinite(new Date(d).getTime()))) return null;
  return { a, b, d, me: h.me === "b" ? "b" : "a", age: Number(h.age) || null };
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
function fillCities(select, chosen) {
  for (const c of Object.keys(CITIES)) select.add(new Option(c, c, c === chosen, c === chosen));
}
const CHECKS = {
  name: (f) => (f.name.value.trim() ? "" : "Please tell us your name."),
  age: (f) => {
    const text = f.age.value.trim(), n = Number(text);
    if (!/^\d+$/.test(text) || n > 120) return "Please enter your age as a number.";
    return n < 18 ? "Coo is for people aged 18 and over." : "";
  },
  me: (f) => (f.me.value ? "" : "Please pick a room."),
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
      (target instanceof RadioNodeList ? target[0] : target).focus();
      return false;
    }
  }
  out.textContent = "";
  return true;
}

/* ---------- Onboarding ---------- */
const startForm = $("start-form"), steps = [...startForm.querySelectorAll(".step")];
const NEEDS = [["name", "age"], ["me"], [], ["date"], ["partner"]];
let step = 0, dateUnknown = false;

function speak() {
  const f = startForm.elements, km = distance(f.city.value, f.partnerCity.value);
  const days = f.date.value ? daysTo(f.date.value) : -1;
  const partner = f.partner.value.trim();
  const line = [
    "Coo! I’m Kabu. I carry little messages between two cities.",
    `Nice to meet you${f.name.value.trim() ? ", " + f.name.value.trim() : ""}. Which window should I fly to?`,
    km ? `${km.toLocaleString("en-IN")} km? I’ve got strong wings.` : "Same city? That’s a short flight for me.",
    days > 0 ? `${plural(days, "day")} to go. I’ll keep count.` : days === 0 ? "Today? Go and get ready!" : "Pick a day and I’ll keep count.",
    live ? `I’ll save the other window for ${partner || "them"}.` : `I’ll play ${partner || "your partner"} until they join you here.`,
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
function showStep(n, focus = true) {
  step = n;
  document.querySelectorAll(".scene").forEach((s, i) => { s.classList.toggle("on", i === n); s.ariaHidden = String(i !== n); });
  steps.forEach((s, i) => { s.hidden = i !== n; s.classList.toggle("new", i === n && focus); });
  [...$("dots").children].forEach((d, i) => d.classList.toggle("on", i === n));
  $("step-count").textContent = `Step ${n + 1} of ${steps.length}`;
  $("back").disabled = n === 0;
  nameNext();
  $("problem").textContent = "";
  speak();
  if (focus && !phone.matches) steps[n].querySelector("input:checked,input,select")?.focus();
}
function beginOnboarding() {
  $("shell").hidden = true;
  $("start").hidden = false;
  document.title = "Welcome to Coo";
  startForm.reset();
  dateUnknown = false;
  const soon = new Date();
  soon.setDate(soon.getDate() + 10);
  while (soon.getDay() !== 6) soon.setDate(soon.getDate() + 1); // suggest a Saturday 10 to 16 days away
  startForm.elements.date.value = dayText(soon);
  startForm.elements.date.min = dayText(new Date());
  showStep(0, false);
}
startForm.addEventListener("input", (e) => {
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
  const f = startForm.elements, me = f.me.value;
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
    d: dateUnknown ? null : evening(f.date.value), me, age: f.age.value,
  });
  sent = [];
  write(HOME_KEY, home);
  write(SENT_KEY, sent);
  enter();
  const at = home;
  wait(1900).then(() => { if (at === home && view === "home") deliver(other(me), `You’re here, ${mine().n}!`); });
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
function paint(playing) {
  for (const k of ["a", "b"]) {
    const room = $("room-" + k);
    room.querySelector("h2").textContent = home[k].n;
    room.querySelector(".place").textContent = home[k].c;
    room.querySelector(".bubble").hidden = true;
  }
  $("couple-names").textContent = `${mine().n} and ${yours().n}`;
  $("couple-note").textContent = !live ? `Kabu plays ${yours().n}` : shared.joined ? `${home.a.c} and ${home.b.c}` : `Waiting for ${yours().n}`;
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

/* The dotted airmail trail runs from one phone to the other; the letter follows it. */
function drawTrail() {
  const page = $("view-home");
  if (page.hidden || !page.offsetWidth) return;
  const spot = (k, x, y) => {
    const img = $("room-" + k).querySelector("img");
    let left = 0, top = 0;
    for (let n = img; n && n !== page; n = n.offsetParent) { left += n.offsetLeft; top += n.offsetTop; }
    return { x: left + img.offsetWidth * x, y: top + img.offsetHeight * y, top, tall: img.offsetHeight };
  };
  const p = spot("a", 0.4, 0.42), q = spot("b", 0.33, 0.56);
  const w = page.offsetWidth, mid = p.top + p.tall * (w <= 700 ? 0.02 : w < 1000 ? 1.2 : 0.98); // keep it clear of the text
  const bend = 2 * mid - (p.y + q.y) / 2;
  $("trail").setAttribute("viewBox", `0 0 ${page.offsetWidth} ${page.offsetHeight}`);
  $("trail").querySelector("path").setAttribute("d", `M${p.x} ${p.y}Q${(p.x + q.x) / 2} ${bend} ${q.x} ${q.y}`);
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
  if (at === home) await deliver(other(me), REPLIES[note]);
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
  const [q, options, reply] = ROUNDS[round][i], me = home.me, you = other(me);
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
  f.age.value = home.age ?? "";
  f.city.value = mine().c;
  f.partner.value = yours().n;
  f.partnerCity.value = yours().c;
  f.date.value = home.d ? dayText(new Date(home.d)) : "";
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
  const names = live ? ["name", "partner"] : ["name", "age", "partner"];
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
    d: f.date.value ? evening(f.date.value) : null, me: home.me, age: f.age.value,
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
$("notes").append(...NOTES.map((n, i) => choice("note", n, i === 0, n)));
$("kinds").append(...Object.entries(KINDS).map(([k, when]) => choice("kind", k, k === "heart", el("img", { src: `./assets/art/letter-${k}.webp`, alt: "" }), when)));
$("dots").append(...steps.map(() => el("li")));
for (const f of [startForm, settings]) {
  fillCities(f.elements.city, "Pune");
  fillCities(f.elements.partnerCity, "Bengaluru");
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
