// Coo. Everything stays in this browser; coos, games and letters travel inside their own links.
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const HOME_KEY = "coo.home.v1", LETTERS_KEY = "coo.letters.v1";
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
// Three rounds of five. {a} and {b} become the couple's names; the last number is the sample partner's answer.
const ROUNDS = [
  [["First thing we do when we meet?", ["Eat something", "Hug for five minutes", "Sleep"], 1],
   ["Our drink?", ["Chai", "Coffee", "Anything cold"], 0],
   ["Who falls asleep first on call?", ["{a}", "{b}", "Both of us"], 1],
   ["A perfect evening?", ["A long drive", "A movie at home", "Street food and a walk"], 2],
   ["Our next trip?", ["Mountains", "Beach", "Home, food and a nap"], 0]],
  [["Who says sorry first?", ["{a}", "{b}", "Whoever is hungry"], 0],
   ["Best way to end a fight?", ["Call right away", "Send food", "Give it an hour"], 1],
   ["Best surprise?", ["Turning up at the door", "A handwritten letter", "Dinner, delivered"], 0],
   ["Weekend alarm?", ["Early", "Noon", "What alarm?"], 2],
   ["Who plans the trip?", ["{a}", "{b}", "It never leaves the chat"], 2]],
  [["A rainy day needs…", ["Pakoras and chai", "Dancing in it", "A long nap"], 0],
   ["Who takes more photos?", ["{a}", "{b}", "Nobody remembers to"], 1],
   ["Songs for the drive?", ["Old Bollywood", "Indie", "Whatever is loudest"], 0],
   ["Who steals the blanket?", ["{a}", "{b}", "It’s a fair fight"], 0],
   ["Our home one day has…", ["A dog", "A huge kitchen", "A balcony full of plants"], 2]],
];
const KINDS = {
  sun: "you had a great day",
  heart: "you miss me",
  moon: "you can’t sleep",
  cloud: "you had a bad day",
};
const SAMPLE_LETTERS = {
  sun: "Tell me everything. Start from the morning and don’t skip the small parts.\n\nI’m so proud of you. Go and eat something good tonight, and order one for me too.",
  heart: "I miss you too. Right now, probably.\n\nLook at the moon if it’s out. It’s the same one I can see from my window, so we’re not that far.",
  moon: "Put the phone on the pillow and breathe slowly.\n\nThink of the last train ride we took, with the window open and you asleep on my shoulder. I’ll be there again soon.",
  cloud: "It’s only one day, and it’s nearly over.\n\nDrink some water, have a hot shower and call me. You don’t have to explain anything. I’ll just stay on the line.",
};
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const other = (k) => (k === "a" ? "b" : "a");
let home, letters;

/* ---------- Saving ---------- */
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode: keep it for this visit */ } };

function sampleHome() {
  const d = new Date();
  d.setDate(d.getDate() + 10);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1); // a Saturday, 10 to 16 days away
  d.setHours(18, 0, 0, 0);
  return { a: { n: "Aarav", c: "Pune" }, b: { n: "Meera", c: "Bengaluru" }, d: d.getTime(), me: "a", sample: true };
}
function cleanHome(h) {
  const who = (p) => {
    const n = String(p?.n ?? "").trim().slice(0, 20);
    return n && Object.hasOwn(CITIES, p?.c) ? { n, c: p.c } : null;
  };
  const a = who(h?.a), b = who(h?.b), d = Number(h?.d);
  if (!a || !b || !Number.isFinite(d) || Math.abs(d) > 8e15) return null;
  return { a, b, d, me: h.me === "b" ? "b" : "a", sample: h.sample === true };
}
function cleanLetters(v) {
  const out = {};
  for (const k of Object.keys(KINDS)) if (typeof v?.[k] === "string" && v[k].trim()) out[k] = v[k].slice(0, 400);
  return out;
}
const names = (h) => `${h.a.n}|${h.b.n}`;

/* ---------- Links ---------- */
function makeLink(type, extra) {
  const bytes = new TextEncoder().encode(JSON.stringify({ home, type, ...extra }));
  const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return location.href.split(/[?#]/)[0] + "#coo=" + code;
}
function readLink() {
  const code = location.hash.match(/^#coo=([\w-]+)$/)?.[1];
  if (!code) return null;
  history.replaceState(null, "", location.pathname + location.search);
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const raw = JSON.parse(new TextDecoder().decode(bytes)), h = cleanHome(raw.home);
    if (!h) return null;
    const got = { type: raw.type, home: { ...h, me: other(h.me) } }; // the reader is the other person
    const answers = (v) => Array.isArray(v) && v.length === 5 && v.every((n) => [0, 1, 2].includes(n));
    if (raw.type === "note") return { ...got, note: NOTES.includes(raw.note) ? raw.note : NOTES[0] };
    if (raw.type === "letter" && Object.hasOwn(KINDS, raw.kind) && typeof raw.text === "string" && raw.text.trim()) return { ...got, kind: raw.kind, text: raw.text.slice(0, 400) };
    if (raw.type === "brain" && [0, 1, 2].includes(raw.round) && answers(raw.theirs)) return { ...got, round: raw.round, theirs: raw.theirs, mine: answers(raw.mine) ? raw.mine : null };
  } catch { /* a broken link just opens the home */ }
  return null;
}
function share(title, text, message, link) {
  $("share-title").textContent = title;
  $("share-text").textContent = text;
  $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(`${message} ${link}`);
  $("copy").textContent = "Copy link";
  $("copy").onclick = async () => {
    try { await navigator.clipboard.writeText(link); $("copy").textContent = "Copied"; } catch { prompt("Copy this link", link); }
  };
  $("share").showModal();
}
document.querySelectorAll("[data-close]").forEach((b) => { b.onclick = () => b.closest("dialog").close(); });

/* ---------- Tabs ---------- */
const TITLES = { home: "Our Home", play: "Same Brain", letters: "Letters" };
function go(tab) {
  for (const k of Object.keys(TITLES)) $("view-" + k).hidden = k !== tab;
  document.querySelectorAll("[data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  document.title = `${TITLES[tab]} | Coo`;
  if (tab === "home") drawTrail();
}
document.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => go(b.dataset.tab); });

/* ---------- Home ---------- */
function distance(p, q) {
  const r = Math.PI / 180, [la, lo] = CITIES[p], [lb, lp] = CITIES[q];
  const x = Math.sin(((lb - la) * r) / 2) ** 2 + Math.cos(la * r) * Math.cos(lb * r) * Math.sin(((lp - lo) * r) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(x)));
}
function paint() {
  for (const k of ["a", "b"]) {
    const room = $("room-" + k);
    room.querySelector("h2").textContent = home[k].n;
    room.querySelector(".place").textContent = home[k].c;
    room.querySelector(".bubble").hidden = true;
  }
  $("sample").hidden = !home.sample;
  $("edit").textContent = home.sample ? "Make it yours" : "Edit";
  const km = distance(home.a.c, home.b.c);
  const day = new Date(home.d).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  $("facts").replaceChildren(el("span", { textContent: day }), el("span", { textContent: km ? `${km.toLocaleString("en-IN")} km apart` : "Same city already" }));
  tick();
  weather();
  startScreen();
  drawPile();
}
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
function tick() {
  const left = Math.floor((home.d - Date.now()) / 1000);
  if (left <= 0) {
    $("lead").textContent = "The wait is over";
    $("days").textContent = "Together!";
    $("clock").textContent = "Pick your next date when you’re ready";
    return;
  }
  const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60, s = left % 60;
  const two = (n) => String(n).padStart(2, "0");
  $("lead").textContent = "You’ll be together in";
  $("days").textContent = d ? plural(d, "day") : h ? plural(h, "hour") : plural(m, "minute");
  $("clock").textContent = `${d ? h + " h " : ""}${two(m)} min ${two(s)} sec`;
}
function sky() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date()));
  $("view-home").dataset.sky = h >= 6 && h < 17 ? "day" : h >= 17 && h < 19 ? "evening" : "night";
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

/* The dotted airmail trail runs from his phone to hers; the letter follows it. */
function drawTrail() {
  const view = $("view-home");
  if (view.hidden) return;
  const spot = (k, x, y) => {
    const img = $("room-" + k).querySelector("img");
    let left = 0, top = 0;
    for (let n = img; n && n !== view; n = n.offsetParent) { left += n.offsetLeft; top += n.offsetTop; }
    return { x: left + img.offsetWidth * x, y: top + img.offsetHeight * y, top, tall: img.offsetHeight };
  };
  const p = spot("a", 0.4, 0.42), q = spot("b", 0.33, 0.56);
  const mid = innerWidth <= 760 ? p.top + p.tall * 0.02 : p.top + p.tall * 0.98;
  const bend = 2 * mid - (p.y + q.y) / 2;
  $("trail").setAttribute("viewBox", `0 0 ${view.offsetWidth} ${view.offsetHeight}`);
  $("trail").querySelector("path").setAttribute("d", `M${p.x} ${p.y}Q${(p.x + q.x) / 2} ${bend} ${q.x} ${q.y}`);
}
async function fly(from) {
  if (calm.matches || $("view-home").hidden) return;
  drawTrail();
  const path = $("trail").querySelector("path"), img = $("flying"), len = path.getTotalLength(), time = 2000, start = performance.now();
  img.hidden = false;
  await new Promise((done) => {
    const step = (now) => {
      const t = Math.min(Math.max((now - start) / time, 0), 1), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      const at = path.getPointAtLength(len * (from === "a" ? e : 1 - e));
      img.style.transform = `translate(${at.x}px,${at.y}px) translate(-50%,-50%)`;
      img.style.opacity = Math.min(1, t * 8, (1 - t) * 8);
      t < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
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
  await fly(from);
  if (at !== home) return;
  say(bubble, `From ${home[from].n}`, note);
  $("live").textContent = `${home[from].n} to ${home[to].n}: ${note}`;
}
$("composer").addEventListener("submit", async (e) => {
  e.preventDefault();
  const at = home, me = home.me, note = new FormData(e.target).get("note");
  $("send").disabled = $("edit").disabled = true;
  await deliver(me, note);
  if (at.sample) {
    await wait(1300);
    if (at === home) await deliver(other(me), REPLIES[note]);
  } else if (at === home) {
    share(`Send it to ${home[other(me)].n}`, "Send this link so your coo can fly over to them.", `${home[me].n} sent you a coo:`, makeLink("note", { note }));
  }
  $("send").disabled = $("edit").disabled = false;
});

/* ---------- Same Brain ---------- */
let round = 0;
const word = (text) => text.replace("{a}", home.a.n).replace("{b}", home.b.n);
const button = (text, cls, onclick) => el("button", { type: "button", className: "btn " + cls, textContent: text, onclick });
function scene(...kids) {
  $("said-a").hidden = $("said-b").hidden = true;
  $("game").replaceChildren(...kids);
}
function startScreen(invite) {
  const you = home[other(home.me)].n;
  if (invite) round = invite.round;
  $("view-play").classList.remove("asking");
  scene(
    el("h1", { textContent: invite ? `${you} wants to play` : "Same Brain" }),
    el("p", { textContent: invite ? `${you} has already answered. See how many you get the same.` : `Five quick questions for ${home.a.n} and ${home.b.n}. How many answers match?` }),
    button("Start", "btn-dark btn-cta", () => ask(0, [], invite?.theirs ?? null)),
  );
}
function ask(i, mine, theirs) {
  const [q, options, sampleAnswer] = ROUNDS[round][i], me = home.me, you = other(me);
  const reply = theirs ? theirs[i] : home.sample ? sampleAnswer : null;
  $("view-play").classList.add("asking");
  const next = el("div", { className: "next" });
  const picks = options.map((o, n) => el("button", {
    type: "button", className: "pick", textContent: word(o),
    onclick: async (e) => {
      picks.forEach((p) => { p.disabled = true; });
      e.currentTarget.classList.add("mine");
      const all = [...mine, n];
      const move = () => (i < 4 ? ask(i + 1, all, theirs) : finish(all, theirs));
      if (reply === null) { await wait(350); if (next.isConnected) move(); return; }
      const match = reply === n;
      say($("said-" + me), home[me].n, word(o), match);
      await wait(calm.matches ? 0 : 700);
      if (!next.isConnected) return;
      say($("said-" + you), home[you].n, word(options[reply]), match);
      const line = match ? "Same brain!" : "Not this time";
      $("live").textContent = line;
      const on = button(i < 4 ? "Next" : "See our score", "btn-dark", move);
      next.append(el("p", { textContent: line }), on);
      on.focus({ preventScroll: true });
    },
  }));
  scene(el("p", { className: "count", textContent: `Question ${i + 1} of 5` }), el("h1", { textContent: q }), el("div", { className: "picks" }, ...picks), next);
}
function finish(mine, theirs) {
  const you = home[other(home.me)].n, me = home[home.me].n, played = round;
  if (!theirs && !home.sample) {
    $("view-play").classList.remove("asking");
    const send = () => share(`Over to ${you}`, "They answer the same five questions, then you can both see your score.", `${me} wants to know if we have the same brain:`, makeLink("brain", { round: played, theirs: mine }));
    scene(el("h1", { textContent: `Now it’s ${you}’s turn` }), el("p", { textContent: "Your answers are sealed. Send the link and see how many match." }),
      el("div", { className: "duo" }, button("Send to " + you, "btn-dark", send), button("Start again", "btn-light", () => startScreen())));
    return;
  }
  result(mine, theirs ?? ROUNDS[played].map((q) => q[2]), played, Boolean(theirs) && !home.sample);
}
function result(mine, theirs, played, canSend) {
  const score = mine.filter((n, i) => n === theirs[i]).length;
  const you = home[other(home.me)].n, me = home[home.me].n;
  const line = score === 5 ? "One brain, two cities." : score >= 3 ? "Nearly the same brain." : score ? "Opposites attract." : "You two need a longer call tonight.";
  $("view-play").classList.toggle("asking", score < 3); // matching thoughts appear for a good score
  const row = el("div", { className: "duo" });
  if (canSend) row.append(button("Show " + you, "btn-dark", () => share(`Show ${you} your score`, "The link opens your result on their phone.", `We matched on ${score} out of 5!`, makeLink("brain", { round: played, theirs: mine, mine: theirs }))));
  row.append(button("Play another round", canSend ? "btn-light" : "btn-dark", () => { round = (played + 1) % ROUNDS.length; startScreen(); }));
  scene(el("p", { className: "count", textContent: `${me} and ${you}` }), el("p", { className: "score", textContent: `${score}/5` }), el("h1", { textContent: line }), row);
  $("live").textContent = `${score} out of 5. ${line}`;
}

/* ---------- Letters ---------- */
function drawPile() {
  const you = home[other(home.me)].n;
  $("letters-intro").textContent = `Letters from ${you}, kept for the moment you need them.`;
  $("write").textContent = `Write one to ${you}`;
  $("pile").replaceChildren(...Object.entries(KINDS).map(([k, when]) => {
    const text = letters[k];
    return el("button", { type: "button", className: "envelope" + (text ? "" : " empty"), disabled: !text, onclick: () => openLetter(k) },
      el("img", { src: `./assets/art/letter-${k}.webp`, alt: "", width: 422, height: 317 }),
      el("strong", { textContent: when }), el("span", { textContent: text ? "Open" : "Nothing here yet" }));
  }));
}
function openLetter(k) {
  $("reader-seal").src = `./assets/art/letter-${k}.webp`;
  $("reader-title").textContent = `For when ${KINDS[k]}`;
  $("reader-text").textContent = letters[k];
  $("reader-from").textContent = home[other(home.me)].n;
  $("reader").showModal();
}
$("write").onclick = () => {
  $("writer-title").textContent = `A letter to ${home[other(home.me)].n}`;
  $("writer").showModal();
};
$("writer-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const { kind, text } = Object.fromEntries(new FormData(e.target)), you = home[other(home.me)].n;
  if (!text.trim()) { e.target.elements.text.focus(); return; }
  const link = makeLink("letter", { kind, text: text.trim() });
  e.target.reset();
  $("writer").close();
  share("Your letter is sealed", `Send the link to ${you}. It goes into their pile until they need it.`, `${home[home.me].n} wrote you a letter for when ${KINDS[kind]}:`, link);
});

/* ---------- Make it yours ---------- */
const form = $("setup-form");
for (const name of ["ac", "bc"]) for (const c of Object.keys(CITIES)) form[name].add(new Option(c, c));
const local = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
$("edit").onclick = () => {
  const me = home.me, you = other(me);
  form.an.value = home.sample ? "" : home[me].n;
  form.bn.value = home.sample ? "" : home[you].n;
  form.ac.value = home[me].c;
  form.bc.value = home[you].c;
  form.d.value = local(home.d);
  $("setup").showModal();
};
form.addEventListener("submit", (e) => {
  const me = home.me;
  const next = cleanHome({ [me]: { n: form.an.value, c: form.ac.value }, [other(me)]: { n: form.bn.value, c: form.bc.value }, d: new Date(form.d.value).getTime(), me });
  if (!next) { // a name made only of spaces
    e.preventDefault();
    (form.an.value.trim() ? form.bn : form.an).focus();
    return;
  }
  if (home.sample) letters = {};
  home = next;
  write(HOME_KEY, home);
  write(LETTERS_KEY, letters);
  paint();
  go("home");
});

/* ---------- Start ---------- */
const choice = (name, value, on, ...kids) => {
  const input = el("input", { type: "radio", name, value });
  input.defaultChecked = on; // survives a form reset
  return el("label", {}, input, el("span", {}, ...kids));
};
$("notes").append(...NOTES.map((n, i) => choice("note", n, i === 0, n)));
$("kinds").append(...Object.entries(KINDS).map(([k, when]) => choice("kind", k, k === "heart", el("img", { src: `./assets/art/letter-${k}.webp`, alt: "" }), when)));

function open() {
  const got = readLink();
  if (!got && home) return;
  const saved = cleanHome(read(HOME_KEY));
  home = got?.home ?? saved ?? sampleHome();
  // A link from your own person updates your home. Anyone else's opens as a visit and saves nothing.
  const ours = Boolean(got) && !home.sample && (!saved || names(saved) === names(home));
  letters = home.sample ? { ...SAMPLE_LETTERS } : !got || ours ? cleanLetters(read(LETTERS_KEY)) : {};
  if (got?.type === "letter") letters[got.kind] = got.text;
  if (ours) { write(HOME_KEY, home); write(LETTERS_KEY, letters); }
  paint();
  go(got?.type === "letter" ? "letters" : got?.type === "brain" ? "play" : "home");
  if (got?.type === "note") wait(1800).then(() => deliver(other(home.me), got.note));
  if (got?.type === "brain") got.mine ? result(got.mine, got.theirs, got.round, false) : startScreen(got);
}
sky();
open();
addEventListener("hashchange", open);
addEventListener("resize", drawTrail);
new ResizeObserver(drawTrail).observe($("room-a"));
setInterval(tick, 1000);
setInterval(sky, 60000);
