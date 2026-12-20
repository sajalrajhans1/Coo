// Coo. A guest’s home stays in this browser and a made-up demo partner answers.
// A signed-in couple’s home lives in the database (see account.js) and is shared by both phones.
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const HOME_KEY = "coo.home.v2", SENT_KEY = "coo.sent.v2", SIDE_KEY = "coo.side.v2", SEEN_KEY = "coo.seen.v2";
// Demo partners for guests: a man meets Ananya, a woman meets Arjun, anyone else meets Noor.
// picks are their Same Brain answers, round by round.
const DEMOS = {
  m: {
    name: "Ananya", age: 23, them: "her", pic: "ananya", job: "Design intern",
    says: "I’ll be ready in five minutes. Okay, ten.", loves: { coffee: "Filter coffee", mic: "Voice notes", music: "Old Bollywood" },
    picks: [[1, 1, 1, 2, 0], [0, 1, 0, 2, 2], [0, 1, 0, 0, 2]],
  },
  w: {
    name: "Arjun", age: 24, them: "him", pic: "arjun", job: "Software engineer",
    says: "“Did you eat?” is how I say I love you.", loves: { coffee: "Cutting chai", laugh: "Terrible jokes", "train-front": "Night trains" },
    picks: [[2, 0, 1, 2, 1], [1, 1, 0, 0, 1], [0, 0, 2, 1, 1]],
  },
  o: {
    name: "Noor", age: 23, them: "them", pic: "noor", job: "Master’s student",
    says: "I’ll send you one photo of the sky every day.", loves: { "cloud-rain": "Rainy days", camera: "Film cameras", utensils: "Second dinners" },
    picks: [[1, 2, 2, 2, 0], [0, 2, 1, 1, 0], [1, 1, 1, 2, 2]],
  },
};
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
  hands: ["Holding hands", "I only have wings. It’s complicated."],
  forehead: ["Forehead kisses", "I can’t deliver those. I’ve tried."],
  voice: ["Their voice", "Call them. I’ll wait."],
  smell: ["Their hoodie", "Please don’t make me carry laundry."],
  chai: ["Morning chai", "Two glasses, same window. Soon."],
  walks: ["Long walks", "I usually fly, but I understand."],
  autos: ["Auto rides", "I race them sometimes. I win."],
  cooking: ["Cooking together", "I’ll handle quality control."],
  fries: ["Stolen fries", "Stealing fries is my whole career."],
  movies: ["Sharing a blanket", "Movie Night is right there in the menu."],
  sleep: ["Falling asleep together", "Put the call on speaker. I’ll be quiet."],
  feet: ["Their cold feet", "That’s love. Nobody else misses cold feet."],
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
const aboutOf = (p) => ({ sex: Object.hasOwn(SEXES, p?.sex) ? p.sex : null, pic: Object.hasOwn(PICS, p?.pic) ? p.pic : null, miss: Object.hasOwn(MISSES, p?.miss) ? p.miss : null,
  misses: [...new Set([p?.miss, ...(Array.isArray(p?.misses) ? p.misses : [])])].filter((m) => Object.hasOwn(MISSES, m)),
  photo: typeof p?.photo === "string" && (p.photo.startsWith("data:image/") || Us.isPhoto(p.photo)) ? p.photo : null, // your own picture, if you added one
});
function cleanHome(h) {
  const who = (p) => {
    const n = String(p?.n ?? "").trim().slice(0, 20);
    return n && typeof p?.c === "string" && p.c ? { n, c: p.c.slice(0, 30) } : null;
  };
  const a = who(h?.a), b = who(h?.b), d = h?.d == null ? null : Number(h.d);
  if (!a || !b || (d !== null && !Number.isFinite(new Date(d).getTime()))) return null;
  return { a, b, d, me: h.me === "b" ? "b" : "a", about: aboutOf(h.about), life: lifeOf(h.life), born: /^\d{4}-\d\d-\d\d$/.test(h.born) ? h.born : null };
}
const mine = () => home[home.me], yours = () => home[other(home.me)];

/* ---------- Small helpers shared by onboarding and settings ---------- */
const dayText = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const evening = (text) => new Date(`${text}T18:00`).getTime(); // the countdown ends at 6 in the evening
const daysTo = (text) => Math.round((new Date(`${text}T00:00`) - new Date(`${dayText(new Date())}T00:00`)) / 86400000);
function distance(p, q) { // in km, or null for a place we cannot find
  if (!Object.hasOwn(CITIES, p) || !Object.hasOwn(CITIES, q)) return p === q ? 0 : null;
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
const NEEDS = { you: ["name", "born"], more: ["sex"], date: ["date"], partner: ["partner"] };
// Three ways in. Guests get a demo partner, one partner starts the home, the other joins it with a code.
const FLOWS = { guest: ["you", "more", "cities", "date", "partner"], start: ["path", "you", "more", "cities", "date", "partner"], join: ["path", "code", "you", "more", "cities"] };
const SCENES = { you: 0, more: 1, cities: 2, date: 3, partner: 4, path: 5, code: 5, invite: 6 }, RIBBON_OF = { path: 4, code: 4, invite: 4 };
let flow = "guest", atStep = "you", inviter = null, inviting = false, walkingIn = false; // inviter: who is behind the code. inviting: the home is ready and the invite is on screen
const demo = () => DEMOS[home.about.sex ?? (home.me === "b" ? "w" : "m")];
let dateUnknown = false;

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
  const line = {
    path: "Coo! I’m Kabu. I look after the keys.",
    code: inviter ? `I know ${inviter.n}! Come in, come in.` : "Every code opens one door.",
    invite: `I’ll wait by the letter box for ${partner || "them"}.`,
    you: f.born.value ? birthdayLine(f.born.value) : live ? "Tell me your name. I’ll paint it on the door." : "Coo! I’m Kabu. I carry little messages between two cities.",
    more: f.miss.value ? MISSES[f.miss.value][1] : `Nice to meet you${f.name.value.trim() ? ", " + f.name.value.trim() : ""}. Say chai!`,
    cities: km === null ? "Wherever they are, I’ll find them." : km > 5000 ? `${km.toLocaleString("en-IN")} km? I’ll pack snacks.` : km ? `${km.toLocaleString("en-IN")} km? I’ve got strong wings.` : "Same city? That’s a short flight for me.",
    date: days > 0 ? `${plural(days, "day")} to go. I’ll keep count.` : days === 0 ? "Today? Go and get ready!" : "Pick a day and I’ll keep count.",
    partner: live ? `I’ll save the other window for ${partner || "them"}.` : `Meet ${DEMOS[f.sex.value]?.name ?? "your partner"}! I’ll carry your notes to ${DEMOS[f.sex.value]?.them ?? "them"}.`,
  }[atStep];
  if ($("speech").textContent === line) return;
  $("speech").textContent = line;
  $("speech").classList.remove("new");
  void $("speech").offsetWidth;
  $("speech").classList.add("new");
}
const stepsNow = () => FLOWS[flow];
const nameNext = () => {
  $("next").hidden = atStep === "path";
  $("demo-fill").hidden = atStep === "partner";
  $("next").textContent = atStep === "invite" ? "Go to our home" : atStep === "code" ? (inviter ? "Yes, that’s them" : "Find my partner") : atStep !== stepsNow().at(-1) ? "Next" : flow === "start" ? "Make our home" : "Enter our home";
};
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
function showStep(name, focus = true) {
  if (name === "partner" && !live) showDemo();
  atStep = name;
  const list = stepsNow(), n = list.indexOf(name);
  const scenes = [...document.querySelectorAll(".scene")], bring = (i) => { const s = scenes[i]; if (s && !s.getAttribute("src")) { s.src = s.dataset.src; s.alt = s.dataset.alt; } }; // no alt until there is a picture: the host swaps out images that have words but no source
  bring(SCENES[name]); // this page's picture now, the next one a moment later
  setTimeout(() => { bring(SCENES[list[n + 1]]); if (name === "partner" || name === "invite" || name === "cities") for (const i of $("making").querySelectorAll("img")) i.loading = "eager"; }, 500);
  scenes.forEach((s, i) => { const on = i === SCENES[name]; s.classList.toggle("on", on); s.ariaHidden = String(!on); });
  ribbonsTo(RIBBON_OF[name] ?? SCENES[name]);
  steps.forEach((s) => { const on = s.dataset.step === name; s.hidden = !on; s.classList.toggle("new", on && focus); });
  $("dots").replaceChildren(...list.map((_, i) => el("li", { className: i === n || name === "invite" ? "on" : "" })));
  $("dots").hidden = name === "path" || name === "invite"; // the path isn't chosen yet, so there is nothing to count
  $("step-count").textContent = n < 0 || name === "path" ? "" : `Step ${n + 1} of ${list.length}`;
  $("back").disabled = name === "invite" || (n === 0 && !home) || (flow === "guest" && n === 0);
  const joining = flow === "join";
  $("you-title").textContent = joining ? "Now, about you" : "Let’s start with you";
  $("you-line").textContent = joining ? `${inviter?.n ?? "Your partner"} will see this the moment you walk in.` : "Coo is for couples who share everything except a city, and miss each other in both.";
  $("cities-line").textContent = joining ? `So you can both see how far Kabu flies.` : "We’ll show the distance between you. Kabu flies it every day.";
  $("cities-title").textContent = joining ? "Where do you live?" : "Which two cities?";
  $("their-city").hidden = joining;
  if (name === "cities") Places.load().then(() => { // people outside India start from their own part of the world
    const c = startForm.elements.city, near = Places.home();
    if (near && c.value === c.defaultValue && atStep === "cities" && !inviter && !document.querySelector(".city-list:popover-open")) { c.value = near; c.dispatchEvent(new Event("change", { bubbles: true })); Places.know(near); }
  });
  nameNext();
  $("problem").textContent = "";
  speak();
  if (focus && !phone.matches) [...steps.find((s) => s.dataset.step === name).querySelectorAll("input:checked,input,.path")].find((i) => i.offsetParent)?.focus();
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
function beginOnboarding(way) { // way: "join" when someone arrives with a code
  Guestmate.stop();
  $("shell").hidden = true;
  $("start").hidden = false;
  document.title = "Welcome to Coo";
  startForm.reset();
  startForm.elements.born.picker.set("");
  showPics();
  dateUnknown = false;
  inviter = null;
  const soon = new Date();
  soon.setDate(soon.getDate() + 10);
  while (soon.getDay() !== 6) soon.setDate(soon.getDate() + 1); // suggest a Saturday 10 to 16 days away
  startForm.elements.date.picker.set(dayText(soon));
  if (!live) { flow = "guest"; showStep("you", false); return; }
  if (home) { // they started a home of their own first: keep what they already told us
    const f = startForm.elements;
    f.name.value = mine().n;
    if (home.born) f.born.picker.set(home.born);
    if (home.about.sex) { f.sex.value = home.about.sex; showPics(); }
    for (const r of startForm.querySelectorAll("[name=pic]")) if (r.value === home.about.pic) r.checked = true;
  }
  const code = Invite.kept();
  if (code || way === "join") takeCode(code); else { flow = "start"; showStep("path", false); }
}
// Joining: look up who is behind the code before asking anything else.
function paintFound() {
  $("found").hidden = !inviter;
  $("code-field").hidden = Boolean(inviter);
  $("code-other").hidden = !inviter;
  $("code-title").textContent = inviter ? `${inviter.n} is waiting for you` : "Enter your invite code";
  $("code-line").textContent = inviter ? "They’ve already made a home for the two of you." : "It’s in the message your partner sent you.";
  if (!inviter) return;
  const pic = PICS[inviter.pic] ? el("img", { src: `./assets/art/pic-${inviter.pic}.webp`, alt: "", width: 320, height: 320 }) : inviter.n.slice(0, 1).toUpperCase();
  const round = el("span", { className: "round" }, pic), days = inviter.meet ? daysTo(dayText(new Date(inviter.meet))) : -1;
  round.style.setProperty("--tone", PICS[inviter.pic]?.[0] ?? "#ffd9a0");
  $("found").replaceChildren(round, el("div", {}, el("strong", { textContent: inviter.n }), el("span", { textContent: inviter.c }), el("span", { textContent: days > 0 ? `${plural(days, "day")} until you meet` : "Counting on you for the date" })));
}
async function takeCode(code) {
  flow = "join";
  inviter = null;
  field(startForm, "code").value = code;
  paintFound();
  showStep("code", !code);
  if (code) await findInviter();
}
async function findInviter() {
  const code = Invite.tidy(field(startForm, "code").value);
  if (!code) { $("problem").textContent = "A code looks like COO-ABCD-2345."; field(startForm, "code").focus(); return; }
  await trying($("next"), (text) => { $("problem").textContent = text; }, async () => {
    const who = await call("coo_peek", { p_code: code });
    if (!who) { Invite.forget(); throw new Error("We can’t find that code. Each invite works once, so ask your partner for a new link."); }
    if (shared?.code === code) { Invite.forget(); throw new Error("That’s your own invite. Send it to your partner instead."); }
    inviter = { n: Us.text(who.n, 20) || "Your partner", c: Us.text(who.c, 30), pic: String(who.pic), meet: Number(who.meet) || null };
    const f = startForm.elements;
    f.code.value = code;
    if (!f.name.value) f.name.value = Us.text(who.you, 20);
    await Places.know(who.yourcity, who.c);
    if (Object.hasOwn(CITIES, who.yourcity)) { f.city.value = who.yourcity; f.city.dispatchEvent(new Event("change", { bubbles: true })); }
    f.partnerCity.value = Object.hasOwn(CITIES, who.c) ? who.c : f.partnerCity.value;
    paintFound();
    nameNext();
    speak();
  });
}
// Guests in a hurry: fill in whatever is still empty and go to the last page.
$("demo-fill").onclick = () => {
  const f = startForm.elements;
  if (!f.sex.value) { f.sex.value = "m"; showPics(); }
  if (!f.name.value.trim()) f.name.value = { m: "Dev", w: "Tara", o: "Sam" }[f.sex.value];
  if (!f.born.value || ageOn(f.born.value) < 18) f.born.picker.set("2001-03-14");
  if (!f.miss.value) f.miss.value = "food";
  if (!f.date.value || daysTo(f.date.value) < 0) { const d = new Date(); d.setDate(d.getDate() + 13); f.date.picker.set(dayText(d)); }
  dateUnknown = false;
  Sound.play("match", 0.6);
  showStep("partner");
};
$("path-start").onclick = () => { flow = "start"; showStep("you"); };
$("path-join").onclick = () => takeCode("");
$("code-other").onclick = () => { Invite.forget(); takeCode(""); };
$("start-out").onclick = () => leave();
startForm.addEventListener("input", (e) => {
  if (e.target.name === "sex") showPics();
  $("problem").textContent = "";
  nameNext();
  if (e.target.name !== "name" && e.target.name !== "partner" && e.target.name !== "code") speak();
});
startForm.addEventListener("change", speak);
$("back").onclick = () => { const n = stepsNow().indexOf(atStep); if (n > 0) showStep(stepsNow()[n - 1]); else if (home) enter(); };
$("no-date").onclick = () => { dateUnknown = true; showStep("partner"); };
startForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (atStep === "path") return;
  if (atStep === "invite") { inviting = false; moveIn().then(news); return; }
  if (atStep === "code") { if (inviter) showStep("you"); else await findInviter(); return; }
  if (!check(startForm, NEEDS[atStep] ?? [], $("problem"))) return;
  const tell = (text) => { $("problem").textContent = text; }, list = stepsNow();
  if (atStep === "date") dateUnknown = false;
  if (atStep !== list.at(-1)) { showStep(list[list.indexOf(atStep) + 1]); return; }
  const f = startForm.elements, me = f.sex.value === "w" ? "b" : "a"; // which side of the home you get
  const about = { sex: f.sex.value, pic: f.pic.value, miss: f.miss.value || null, misses: f.miss.value ? [f.miss.value] : [], born: f.born.value };
  if (live) {
    await trying($("next"), tell, async () => {
      if (flow === "join") {
        await call("coo_accept", { p_code: f.code.value, p_name: f.name.value.trim(), p_city: f.city.value, p_about: about });
        Invite.forget();
        home = undefined; // walk in fresh, even if you had an empty home of your own
        shared = rev = null;
        walkingIn = true;
      } else {
        await call("coo_start", {
          p_side: me, p_name: f.name.value.trim(), p_city: f.city.value, p_partner: f.partner.value.trim(),
          p_partner_city: f.partnerCity.value, p_meet: dateUnknown ? null : evening(f.date.value), p_about: about,
        });
        inviting = true;
      }
      await sync();
    });
    return;
  }
  home = cleanHome({
    [me]: { n: f.name.value, c: f.city.value }, [other(me)]: { n: f.partner.value, c: f.partnerCity.value },
    d: dateUnknown ? null : evening(f.date.value), me, born: f.born.value, about,
  });
  sent = [];
  write(HOME_KEY, home);
  write(SENT_KEY, sent);
  moveIn();
});
// The home exists. Before going in, send the invite.
function showInvite() {
  $("ready-title").textContent = `Now invite ${yours().n}`;
  $("ready-line").textContent = "Your home is ready. Send them this link and they’ll walk straight in.";
  $("ready-body").replaceChildren(...Invite.panel());
  showStep("invite");
}

/* ---------- Sidebar and screens ---------- */
const TITLES = { home: "Home", messages: "Messages", play: "Play", movie: "Movie Night", letters: "Letters", settings: "Settings" };
let view = "home";
function go(tab) {
  view = tab;
  closeGame();
  Movie.close();
  $("shell").dataset.view = tab;
  for (const k of Object.keys(TITLES)) $("view-" + k).hidden = k !== tab;
  document.querySelectorAll("[data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  document.title = `${TITLES[tab]} | Coo`;
  if (tab === "home") paintFlight();
  if (tab === "play" && live) paintPlay(); // the "Your turn" badges
  if (tab === "messages") { home.life.unread = 0; $("album").hidden = true; document.querySelector(".talkbox").hidden = false; paintTalk(); if (live) arrive(); if (!phone.matches) $("chat-text").focus(); }
  markNews();
  if (tab === "letters" && live) { seen.letter = shared.letters[0]?.id ?? seen.letter; write(SEEN_KEY, seen); }
  if (live) news();
  if (tab === "movie") { Movie.greet(); document.querySelector(".screens [data-tab=movie]").classList.remove("news"); }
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
$("to-home").onclick = (e) => { e.preventDefault(); go("home"); }; // the logo stays inside the app
$("menu").onclick = () => { openMenu(true); $("toggle").focus(); };
$("shade").onclick = () => openMenu(false);
addEventListener("keydown", (e) => { if (e.key === "Escape") openMenu(false); });

// The first time a home is made: Kabu builds it in front of you, then you walk in through the door.
async function moveIn() {
  const box = $("making"), stages = [...box.querySelectorAll(".stage-of")], line = $("making-line"), slow = calm.matches;
  for (const i of box.querySelectorAll("img")) i.loading = "eager";
  const steps = ["Laying the first bricks", "Putting up the walls", "Raising the roof", "Hanging the marigolds"];
  stages.forEach((s) => s.classList.remove("on", "land"));
  box.classList.remove("done", "leave");
  $("making-names").textContent = `${mine().n} & ${yours().n}`;
  await Promise.all([...box.querySelectorAll("img")].map((i) => Promise.race([i.decode().catch(() => {}), wait(900)]))); // never start with half a house
  box.hidden = false;
  $("start").hidden = true;
  if (slow) { stages[3].classList.add("on"); line.textContent = "Your home is ready"; box.classList.add("done"); enter(); await wait(1400); box.hidden = true; return; }
  for (let i = 0; i < 4; i++) {
    line.textContent = steps[i];
    line.classList.remove("new");
    void line.offsetWidth;
    line.classList.add("new");
    stages.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("land", k === i); });
    box.classList.toggle("puff", false);
    void box.offsetWidth;
    box.classList.add("puff");
    Sound.play(i === 3 ? "gold" : "pop", 0.6);
    await wait(400);
  }
  box.classList.add("done");
  line.textContent = "Welcome home";
  Sound.play("win", 0.5);
  enter(); // the real home is painted behind the door
  $("shell").classList.add("behind");
  await wait(700);
  box.classList.add("leave");
  await wait(330); // the door fills the screen, then everything inside pops up
  $("shell").classList.remove("behind");
  $("shell").classList.add("pop-in");
  await wait(260);
  box.hidden = true;
  setTimeout(() => $("shell").classList.remove("pop-in"), 1200);
}
function enter() {
  $("start").hidden = true;
  $("shell").hidden = false;
  paint();
  go("home");
  if (!live) Guestmate.begin();
  Tour.first();
}
// A round picture: the portrait they chose, the demo partner’s, or the first letter of a name.
function face(k) {
  if (live && k !== home.me && !shared.joined) { // nobody there yet: Kabu keeps the seat warm
    const seat = el("span", { className: "round keeping" }, el("img", { src: "./assets/art/kabu-wait.webp", alt: `Kabu waiting for ${yours().n}`, width: 360, height: 360 }));
    seat.style.setProperty("--tone", "#ffdf9e");
    return seat;
  }
  const isMe = k === home.me, about = isMe ? home.about : live ? home.them : null;
  if (about?.photo) return el("span", { className: "round" }, el("img", { src: photoUrl(about.photo), alt: `${home[k].n}’s photo` }));
  const pic = about ? about.pic : demo().pic;
  const round = el("span", { className: pic?.length > 2 ? "round near" : "round" }, pic ? el("img", { src: `./assets/art/pic-${pic}.webp`, alt: PICS[pic][1], width: 400, height: 400 }) : home[k].n.slice(0, 1).toUpperCase());
  round.style.setProperty("--tone", pic ? PICS[pic][0] : k === "a" ? "#ffd9a0" : "#ffc2d8");
  return round;
}
function paint() {
  $("duo").replaceChildren(face("a"), face("b"));
  $("couple-names").textContent = `${mine().n} and ${yours().n}`;
  $("couple-note").textContent = !live ? "Demo partner" : shared.joined ? `${home.a.c} and ${home.b.c}` : `Waiting for ${yours().n}`;
  $("couple").title = `${mine().n} and ${yours().n}`;
  $("invite-open").hidden = !live || shared.joined;
  $("invite-open").textContent = `Invite ${yours().n}`;
  tick();
  paintCards();
  paintPlay();
  Movie.paint();
  drawPile();
}

/* ---------- Home ---------- */

function tick() {
  if (!home) return;
  if (view === "home") paintHour();
  const set = (lead, days, clock) => { $("lead").textContent = lead; $("days").textContent = days; $("clock").textContent = clock; };
  $("until-art").classList.toggle("idle", !home.d || home.d <= Date.now()); // no countdown: phones need the room for words
  if (!home.d) { set("You’ll be together", "Soon", "Add the day in Settings"); return; }
  const left = Math.floor((home.d - Date.now()) / 1000);
  $("until-art").src = `./assets/art/kabu-${left > 0 ? "hug" : "win"}.webp`;
  if (left <= 0) { set("The wait is over", "Together!", "Set a new day in Settings"); return; }
  const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60, s = left % 60;
  const two = (n) => String(n).padStart(2, "0");
  set("You’ll be together in", d ? plural(d, "day") : h ? plural(h, "hour") : plural(m, "minute"), `${d ? h + " h " : ""}${two(m)} min ${two(s)} sec`);
}
const button = (text, cls, onclick) => el("button", { type: "button", className: "btn " + cls, textContent: text, onclick });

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
  const f = settings.elements, sex = home.about.sex;
  $("pref-pics").replaceChildren(...Object.keys(PICS).filter((k) => /^[wm]\d$/.test(k) && (!sex || sex === "o" || k[0] === sex)).map((k) => {
    const label = choice("pic", k, false, el("img", { src: `./assets/art/pic-${k}.webp`, alt: PICS[k][1], width: 320, height: 320 }));
    label.querySelector("span").style.setProperty("--tone", PICS[k][0]);
    return label;
  }));
  $("pref-pics").classList.toggle("eight", $("pref-pics").children.length > 4);
  f.name.value = mine().n;
  f.born.picker.set(home.born ?? "");
  f.city.value = mine().c;
  f.date.picker.set(home.d ? dayText(new Date(home.d)) : "");
  newPhoto = home.about.photo;
  paintOwnPic();
  const now = newPhoto ? "own" : home.about.pic;
  for (const r of settings.querySelectorAll("[name=pic]")) r.checked = r.value === now;
  for (const r of settings.querySelectorAll("[name=miss]")) r.checked = home.about.misses.includes(r.value);
  $("pref-my-face").replaceChildren(face(home.me));
  $("pref-their-face").replaceChildren(face(other(home.me)));
  $("pref-them").textContent = yours().n;
  const d = live ? null : demo();
  $("pref-their-city").textContent = yours().c;
  $("pref-job").textContent = d ? `${d.job}, ${d.age}` : shared.joined ? (home.them.misses.length ? "Misses most" : "") : "Hasn’t joined yet";
  $("pref-says").textContent = d?.says ?? "";
  $("pref-loves").replaceChildren(...Object.entries(d?.loves ?? {}).map(([k, t]) => el("li", {}, icon(k), t)), ...(d ? [] : home.them.misses.slice(0, 4).map((m) => el("li", { textContent: MISSES[m][0] }))));
  settingsNote("");
  resetLabel(false);
  showSettings(false);
}
// The parts of Settings that answer back as you change things.
function showSettings(changed) {
  const f = settings.elements, days = f.date.value ? daysTo(f.date.value) : null, km = Object.hasOwn(CITIES, f.city.value) ? distance(f.city.value, yours().c) : null;
  $("settings-save").hidden = !changed;
  $("pref-days").textContent = days === null ? "One day soon" : days > 0 ? `${plural(days, "day")} to go` : days === 0 ? "Today!" : "Pick a new day";
  $("pref-km").textContent = km === null ? "" : km ? `${f.city.value} to ${yours().c} is ${km.toLocaleString("en-IN")} km. Kabu knows the way.` : "You’re in the same city. Lucky you two.";
  const pic = settings.querySelector("[name=pic]:checked")?.value, big = $("pref-my-face").querySelector("img");
  if (pic && big) { big.src = pic === "own" ? photoUrl(newPhoto) : `./assets/art/pic-${pic}.webp`; $("pref-my-face").firstChild.style.setProperty("--tone", PICS[pic]?.[0] ?? "#fff"); }
  if (!changed) $("pref-kabu").textContent = home.about.misses.length ? MISSES[home.about.misses.at(-1)][1] : "Pick as many as you like.";
}
function resetLabel(sure) { // only for real accounts
  $("reset").dataset.sure = sure ? "1" : "";
  $("reset").textContent = sure ? "Yes, delete it" : "Delete account";
}
// Your own photo sits beside the ready-made pictures, as one more choice.
let newPhoto = null;
function paintOwnPic() {
  settings.querySelector("[name=pic][value=own]")?.closest("label").remove();
  if (newPhoto) $("pref-pics").prepend(choice("pic", "own", false, el("img", { src: photoUrl(newPhoto), alt: "Your own photo" })));
  $("pref-pics").style.setProperty("--n", Math.min($("pref-pics").children.length, 5));
}
$("pref-file").addEventListener("change", async (e) => {
  e.stopPropagation();
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try { newPhoto = await shrink(file, 360); } catch { toast("That photo didn’t open. Please try another one.", "cry"); return; }
  paintOwnPic();
  settings.querySelector("[name=pic][value=own]").checked = true;
  settingsNote("");
  showSettings(true);
});
for (const how of ["input", "change"]) settings.addEventListener(how, (e) => { if (!e.target.name) return; settingsNote(""); showSettings(true);
  if (e.target.name === "miss") $("pref-kabu").textContent = e.target.checked ? MISSES[e.target.value][1] : "Okay, forgotten. I remember everything, though."; });
settings.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = settings.elements, old = home.d ? dayText(new Date(home.d)) : "";
  $("settings-problem").classList.remove("good");
  const names = ["name", "born"];
  if (f.date.value && f.date.value !== old) names.push("date");
  if (!check(settings, names, $("settings-problem"))) return;
  const pic = settings.querySelector("[name=pic]:checked")?.value, misses = [...settings.querySelectorAll("[name=miss]:checked")].map((m) => m.value);
  const about = { ...home.about, pic: pic && pic !== "own" ? pic : home.about.pic, photo: pic === "own" ? newPhoto : null, miss: misses[0] ?? null, misses };
  if (live) {
    const saved = await trying(settings.querySelector("[type=submit]"), settingsNote, async () => {
      await call("coo_save", {
        p_name: f.name.value.trim(), p_city: f.city.value, p_partner: yours().n, p_partner_city: yours().c,
        p_meet: f.date.value ? evening(f.date.value) : null,
      });
      if (about.photo) about.photo = await Us.upload(about.photo);
      await Us.keepIt("me", "", { ...about, born: f.born.value, toured: shared.my?.me?.[""]?.toured === true });
    });
    if (saved) { fillSettings(); toast("All saved"); }
    return;
  }
  home = cleanHome({
    [home.me]: { n: f.name.value, c: f.city.value }, [other(home.me)]: yours(),
    d: f.date.value ? evening(f.date.value) : null, me: home.me, born: f.born.value, life: home.life,
    about,
  });
  write(HOME_KEY, home);
  paint();
  fillSettings();
  toast("All saved");
});
$("reset").onclick = async () => { // deleting a real account, asked once
  if (!$("reset").dataset.sure) {
    resetLabel(true);
    settingsNote("This deletes your account and everything you wrote, drew or sent, for good. Your partner keeps theirs.");
    return;
  }
  if (await trying($("reset"), settingsNote, () => call("coo_delete_me"))) leave();
};
$("logout").onclick = () => { // always ask first
  $("leaving-text").textContent = live ? `Kabu will miss you. Your home with ${yours().n} will be here when you log in again.` : `Kabu will miss you. This demo home with ${yours().n} will be cleared from this browser.`;
  $("leaving").showModal();
};
$("leaving").onclick = (e) => { if (e.target === $("leaving")) $("leaving").close(); };
$("leave-now").onclick = () => {
  if (live) { leave(); return; }
  for (const k of [HOME_KEY, SENT_KEY]) try { localStorage.removeItem(k); } catch { /* nothing saved */ }
  forgetGames();
  Tour.reset();
  Movie.forget();
  home = undefined;
  location.href = "./index.html";
};

$("invite-open").onclick = () => Invite.open();
$("invite").onclick = (e) => { if (e.target === $("invite")) $("invite").close(); };
$("invite-swap").onclick = () => { $("invite").close(); beginOnboarding("join"); };

async function leave() {
  Movie.forget();
  Us.forget();
  live = false;
  remember(false);
  try { localStorage.removeItem(SEEN_KEY); } catch { /* nothing saved */ }
  await db.auth.signOut({ scope: "local" }).catch(() => {});
  location.replace("./index.html");
}
$("arena-back").onclick = () => { go("play"); $("deck").querySelector(".play-go").focus({ preventScroll: true }); };

/* ---------- A real couple’s shared home ---------- */
let toastTimer, syncing = Promise.resolve(), rev = null, misses = 0;
function toast(text, mood = "love") { // a little note from Kabu: quick for a word, longer for a sentence
  clearTimeout(toastTimer);
  const box = $("toast"), stay = Math.min(3600, 900 + text.length * 45);
  box.replaceChildren(el("img", { src: `./assets/art/react-${mood}.webp`, alt: "" }), text);
  box.classList.remove("off");
  box.hidden = true;
  void box.offsetWidth; // restart the entrance
  box.hidden = false;
  Sound.play(mood === "love" ? "saved" : "miss", 0.8);
  toastTimer = setTimeout(() => { box.classList.add("off"); toastTimer = setTimeout(() => { box.hidden = true; }, 200); }, stay);
}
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
  await Places.know(data.home.me.c, data.home.you.c);
  const h = data.home, old = shared, first = !home;
  const who = (p) => ({ n: p.n.trim() || "Your love", c: p.c || "Delhi" });
  const next = { [h.side]: who(h.me), [other(h.side)]: who(h.you), d: h.meet, me: h.side };
  rev = data.rev;
  shared = h;
  Movie.connect(); // once you are both in
  if (first) {
    home = cleanHome(next);
    Us.apply(h);
    if (inviting) { showInvite(); return; }
    const code = Invite.kept(), other = code && !h.joined && code !== h.code; // you have an empty home, and an invite to your partner's
    if (!other) Invite.forget();
    if (walkingIn) { walkingIn = false; moveIn().then(news); return; }
    enter();
    news();
    if (other) beginOnboarding("join");
    return;
  }
  const changed = JSON.stringify([next.a, next.b, next.d]) !== JSON.stringify([home.a, home.b, home.d]) || old.joined !== h.joined || JSON.stringify([old.my?.me, old.their?.me]) !== JSON.stringify([h.my?.me, h.their?.me]);
  const moved = JSON.stringify([old.steps, old.trip, old.landing, old.envelope, old.my?.mood, old.their?.mood, old.my?.snap, old.their?.snap, old.my?.wish, old.their?.wish]) !== JSON.stringify([h.steps, h.trip, h.landing, h.envelope, h.my?.mood, h.their?.mood, h.my?.snap, h.their?.snap, h.my?.wish, h.their?.wish]);
  Object.assign(home, next);
  Us.apply(h);
  if (changed) {
    paint();
    if (view === "settings" && !settings.contains(document.activeElement)) fillSettings();
    if (!old.joined && h.joined) {
      if (inviting) { inviting = false; moveIn(); }
      if ($("invite").open) $("invite").close();
      toast(`${yours().n} is here! Say hi.`);
      Sound.play("win", 0.7);
    }
  } else {
    if (JSON.stringify([old.letters, old.written]) !== JSON.stringify([h.letters, h.written])) drawPile();
    if (moved) { paintFlight(); paintSnap(); paintWishes(); }
  }
  gameNews(old, h);
  if (old.coos.length !== h.coos.length || old.coos.at(-1)?.id !== h.coos.at(-1)?.id) paintTalk();
  // Tell them what is new, wherever they are.
  const fresh = h.coos.filter((c) => !c.mine && c.id > (old.coos.at(-1)?.id ?? 0)), last = fresh.at(-1);
  if (last && (view !== "messages" || document.hidden)) Notes.message(fresh.length > 1 ? `${last.note || "Sent you a photo"} (${fresh.length} new messages)` : last.note, last.photos?.[0] && `p:${last.photos[0]}`);
  const turn = Us.waiting(h).find((g) => !Us.waiting(old).includes(g) && current !== g);
  if (turn && h.joined) Notes.turn(turn);
  if (fresh.length && view === "messages" && !document.hidden) Sound.play("message", 0.6);
  arrive();
  news();
}
function arrive() { // reading Messages marks everything in it as seen
  if (!live || !shared || view !== "messages" || document.hidden) return;
  seen.coo = shared.coos.at(-1)?.id ?? seen.coo;
  write(SEEN_KEY, seen);
}
function news() {
  const on = {
    messages: shared.coos.some((c) => !c.mine && c.id > seen.coo),
    play: Us.waiting().length > 0, // they played, you haven’t
  };
  for (const [tab, yes] of Object.entries(on)) document.querySelector(`.screens [data-tab=${tab}]`).classList.toggle("news", yes && view !== tab);
}
async function openShared() {
  $("lost").hidden = true;
  try { await sync(); } catch { $("lost").hidden = false; }
}
$("retry").onclick = openShared;
async function keepUp() {
  if (!live || !home || document.hidden) return;
  try { await sync(); misses = 0; } catch { if (++misses === 3) toast("You’re offline. We’ll catch up when you’re back.", "cry"); }
}

/* ---------- Start ---------- */
const choice = (name, value, on, ...kids) => {
  const input = el("input", { type: "radio", name, value });
  input.defaultChecked = on; // survives a form reset
  return el("label", {}, input, el("span", {}, ...kids));
};
$("sexes").append(...Object.entries(SEXES).map(([k, t]) => choice("sex", k, false, t)));
$("misses").append(...Object.entries(MISSES).slice(0, 4).map(([k, [t]]) => choice("miss", k, false, t)));
$("pref-misses").append(...Object.entries(MISSES).map(([k, [t]]) => { const label = choice("miss", k, false, t); label.firstChild.type = "checkbox"; return label; }));
$("kinds").append(...Object.entries(KINDS).map(([k, when]) => choice("kind", k, k === "heart", el("img", { src: `./assets/art/letter-${k}.webp`, alt: "" }), when)));
initHome();
Movie.init();
Banter.init();
Kabus.init();
Tour.init();
Sound.init();
for (const f of [startForm, settings]) {
  cityPicker(f.elements.city, "Pune");
  if (f === startForm) cityPicker(f.elements.partnerCity, "Bengaluru");
}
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
  $("signed-as").textContent = data.session.user?.email ?? "your account";
  remember(true);
  seen = { ...seen, ...read(SEEN_KEY) };
  db.auth.onAuthStateChange((event) => { if (event === "SIGNED_OUT" && live) location.replace("./login.html"); });
  await openShared();
  setInterval(keepUp, 5000);
  document.addEventListener("visibilitychange", keepUp);
})();
setInterval(tick, 1000);

