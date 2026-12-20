// Home: Kabu's delivery, statuses, the daily photo, secret wishes. Messages is here too.
// Games, movies, photos and wishes are steps. Kabu moves along the ribbon with each one,
// and when he arrives you both read the notes hidden in his envelope.
const STATUSES = {
  heart: "Thinking of you", "hand-heart": "Missing you", sun: "Good morning", phone: "Free to talk",
  laptop: "Busy working", utensils: "Eating", "moon-star": "Good night", bed: "Sleeping",
};
// One little photo task a day: the task, the demo partner's photo, and yours until you add one.
const SNAPS = [
  ["What are you drinking today?", "kaapi", "chai"], ["Show the view from your window", "rain", "roofs"], ["What’s on your plate?", "biryani", "dosa"],
  ["Look up. How’s the sky?", "sunset", "street"], ["What does your desk look like?", "books", "desk"],
];
// The last two days of chat with each demo partner: days ago, time, who (1 is them), then words or a photo.
const PAST = {
  m: [
    [4, "18:40", 1, "", "sea"], [4, "18:41", 1, "Found a spot for us"], [4, "18:55", 0, "Saving my seat?"], [4, "18:56", 1, "With my bag. Nobody is sitting there"], [4, "21:10", 0, "", "biryani"], [4, "21:11", 0, "I cooked"], [4, "21:12", 1, "You ordered"], [4, "21:13", 0, "I cooked the plan to order"],
    [2, "08:42", 1, "", "kaapi"], [2, "08:42", 1, "First one of the day. It’s a big one"], [2, "08:50", 0, "That’s not a coffee, that’s a bucket"], [2, "08:51", 1, "Rude. Correct, but rude"],
    [2, "13:15", 0, "", "vadapav"], [2, "13:16", 0, "Lunch. Don’t judge me"], [2, "13:20", 1, "Judging. Also jealous"],
    [1, "17:48", 1, "", "rain"], [1, "17:49", 1, "It’s raining and you’re not here. Illegal"], [1, "18:02", 0, "Stand there for five minutes for me"], [1, "18:07", 1, "Done. Got wet. Worth it"],
    [1, "22:31", 0, "", "cat"], [1, "22:32", 0, "This one has taken your side of the sofa"], [1, "22:34", 1, "TELL HIM I’M COMING BACK"], [1, "23:10", 0, "Counting the days. Literally"], [1, "23:11", 1, "Good night. Okay, five more minutes"],
  ],
  w: [
    [4, "18:20", 1, "", "street"], [4, "18:21", 1, "Took the long way home so I could call you"], [4, "18:30", 0, "Best 40 minutes of my day"], [4, "22:05", 0, "", "cat"], [4, "22:06", 0, "He asked about you"], [4, "22:08", 1, "Tell him I’m bringing fish"],
    [2, "07:55", 1, "", "chai"], [2, "07:56", 1, "Three chais. One was for you, so I drank it"], [2, "08:03", 0, "How generous of you"], [2, "08:04", 1, "Did you eat?"],
    [2, "13:30", 0, "", "dosa"], [2, "13:31", 0, "Yes! Look at this"], [2, "13:33", 1, "I’m proud of you and also very hungry"],
    [1, "17:20", 1, "", "train"], [1, "17:21", 1, "Saw this and almost got on it"], [1, "17:31", 0, "You should have"], [1, "17:32", 1, "Don’t say that. My bag is already packed in my head"],
    [1, "21:45", 0, "", "books"], [1, "21:46", 0, "New plant. I named it after you"], [1, "21:47", 1, "Is it tall and handsome?"], [1, "21:48", 0, "It’s quiet"], [1, "21:49", 1, "Wow. Good night. Charge your phone"],
  ],
  o: [
    [4, "08:15", 0, "", "kaapi"], [4, "08:16", 0, "Big coffee, small sleep"], [4, "08:20", 1, "Drink water too please"], [4, "17:35", 1, "", "rain"], [4, "17:36", 1, "The window did all the work here"], [4, "17:50", 0, "Frame it"],
    [2, "06:30", 1, "", "sunset"], [2, "06:31", 1, "Sky for you, number 41"], [2, "07:10", 0, "Prettier than yesterday’s"], [2, "07:11", 1, "You say that every day"], [2, "07:12", 0, "I mean it every day"],
    [2, "14:10", 0, "", "momos"], [2, "14:11", 0, "Second lunch"], [2, "14:15", 1, "SECOND LUNCH. I knew I loved you"],
    [1, "18:05", 1, "", "street"], [1, "18:06", 1, "Walking home. Everything is orange"], [1, "18:20", 0, "", "dog"], [1, "18:21", 0, "He walked me home too"], [1, "18:24", 1, "Does he know he’s going on film next time"],
    [1, "22:50", 0, "Is it raining there?"], [1, "22:52", 1, "Just started. Go to your window, I’m at mine"],
  ],
};
const DEMO_LIFE = {
  m: {
    status: "heart", wishes: ["Momos at 2 am, in our nightclothes", "One whole day with no phones", "Slow dance in the kitchen while the rice burns"], note: "If you’re reading this, Kabu took the long way and I missed you the whole time. Next time I’m carrying this note myself, with filter coffee.",
  },
  w: {
    status: "phone", wishes: ["Pick you up from the station with a board that has your name on it", "Cook together and eat whatever survives", "Fall asleep on the same side of the world", "Meet your street dog"], note: "I wrote this on the night train because I couldn’t sleep. You’re the first person I want to tell everything to. Also, please eat on time.",
  },
  o: {
    status: "sun", wishes: ["Show you all 41 photos of the sky", "Breakfast at noon, on the floor"], note: "I took a photo of the sky every day we were apart. There are so many now. Come and see them with me.",
  },
};
const LIMITS = { game: 5, movie: 2, photo: 1, wish: 2 }; // only things you do together move Kabu, up to this many a day
const todayText = () => dayText(new Date());
const goal = () => (live ? 20 : 5); // a guest does all of it alone, so it is shorter
const demoLife = () => DEMO_LIFE[home.about.sex ?? (home.me === "b" ? "w" : "m")];

// What a couple has done so far. Anything odd in storage falls back to a fresh start.
function lifeOf(v) {
  const list = (x, ok) => (Array.isArray(x) ? x.filter(ok) : []), text = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const mood = (x) => (Object.hasOwn(STATUSES, x) ? x : null);
  return {
    steps: Math.max(0, Math.floor(Number(v?.steps) || 0)), status: mood(v?.status), note: text(v?.note, 280),
    done: v?.done && typeof v.done === "object" ? v.done : {}, chat: keepPhotos(list(v?.chat, (m) => typeof m?.t === "string" || typeof m?.img === "string" || Array.isArray(m?.imgs)).slice(-100)), past: v?.past === true ? 1 : Number(v?.past) || 0,
    minds: list(v?.minds, (m) => typeof m?.k === "string" && typeof m.x === "string" && Number.isFinite(m.at)).slice(-8), told: list(v?.told, Number.isInteger).slice(-60), // what the demo partner remembers, and the stories they told
    toured: v?.toured === true, // has seen the welcome tour
    hello: text(v?.hello, 10), asked: text(v?.asked, 10), // the days the demo partner said hi and asked to play
    wishes: list(v?.wishes, (w) => typeof w === "string").slice(0, 30), kept: list(v?.kept, (n) => typeof n?.t === "string"),
    photo: typeof v?.photo?.src === "string" && v.photo.src.startsWith("data:image/") ? { day: v.photo.day, src: v.photo.src } : null,
  };
}
// A message can carry several photos. Stock ones are file names; yours are kept in the browser, newest twenty only.
const pics = (m) => (m.imgs ?? (m.img ? [m.img] : []));
function keepPhotos(chat) {
  const fine = (p) => typeof p === "string" && (p.startsWith("data:image/") || /^[a-z]+$/.test(p));
  let room = 20;
  return chat.map((m) => ({ ...m, t: m.t ?? "", ...(m.night ? { night: Movie.cleanNight(m.night) } : {}) })).reverse().map((m) => {
    if (!m.img && !m.imgs) return m;
    const { img, ...rest } = m;
    return { ...rest, imgs: pics(m).filter(fine).filter((p) => !p.startsWith("data:") || room-- > 0) };
  }).filter((m) => m.t || m.imgs?.length || m.night).reverse();
}
const photoUrl = (img) => (Us.isPhoto(img) ? Us.url(img) : img.startsWith("data:") ? img : `./assets/photos/${img}.webp`);
function fillPast() { // a demo couple already has a little history
  const life = home.life;
  if (live || life.past >= 2) return;
  const key = home.about.sex ?? (home.me === "b" ? "w" : "m");
  life.chat = [...PAST[key].filter(([ago]) => !life.past || ago === 4).map(([ago, time, them, t, img]) => {
    const d = new Date(), [h, m] = time.split(":");
    d.setDate(d.getDate() - ago);
    d.setHours(h, m, 0, 0);
    return { me: !them, t, ...(img ? { img } : {}), at: d.getTime() };
  }), ...life.chat];
  life.past = 2;
  keep();
}
function keep() { // a couple's home is kept in the database instead
  if (live) return;
  write(HOME_KEY, home);
}
// Count one thing. Each person has a daily limit per kind, so nobody can rush Kabu by tapping.
async function did(kind) {
  if (live) { // your partner moves him too, so the database does the counting
    if (!shared.joined) return;
    const n = home.life.done.day === shared.done?.day ? home.life.done[kind] ?? 0 : 0;
    if (n < LIMITS[kind] && home.life.steps < goal()) { home.life.steps++; home.life.done[kind] = n + 1; }
    try { await call("coo_step", { p_kind: kind }); await Us.after(); } catch { /* he moves the next time you look */ }
    return;
  }
  const life = home.life, day = todayText(), key = kind;
  if (life.done.day !== day) life.done = { day };
  if ((life.done[key] ?? 0) >= LIMITS[kind]) { keep(); return; }
  life.done[key] = (life.done[key] ?? 0) + 1;
  life.steps++;
  keep();
  await moveKabu();
  landIfThere();
}
function landIfThere() { // he lands in front of you, so it waits until Home is open
  if ((live ? shared.landing : home.life.steps >= goal()) && view === "home" && !$("view-home").hidden) arriveKabu();
}

/* ---------- Kabu's delivery ---------- */
let kabuAt = 0;
function setKabu(t) {
  const path = $("route").querySelector("path"), p = path.getPointAtLength(path.getTotalLength() * t);
  $("route").querySelector(".flown").style.strokeDasharray = `${t} 1`;
  $("kabu").style.left = `${(p.x / 600) * 100}%`;
  $("kabu").style.top = `${(p.y / 150) * 100}%`;
}
async function moveKabu() {
  const from = kabuAt, to = 0.07 + 0.86 * Math.min(home.life.steps / goal(), 1), left = goal() - home.life.steps;
  $("flight-line").textContent = live && !shared.joined ? `Kabu is keeping their seat. He sets off the moment ${yours().n} walks in.` : left > 0 ? `Games, films, photos and wishes bring him closer. ${left} to go.` : "He’s here!";
  if ($("view-home").hidden) return; // fly when you come back to see it
  kabuAt = to;
  if (from === to || calm.matches || document.hidden) { setKabu(to); return; }
  await new Promise((done) => {
    const start = performance.now();
    const step = (now) => { const k = Math.min(Math.max((now - start) / 1100, 0), 1); setKabu(from + (to - from) * (1 - (1 - k) ** 3)); k < 1 ? requestAnimationFrame(step) : done(); };
    requestAnimationFrame(step);
    setTimeout(done, 1600);
  });
}
function arriveKabu() {
  if ($("delivery").open) return;
  const theirs = live ? Us.text(shared.landing.note, 280) : demoLife().note, mine = live ? shared.landing.mine : home.life.note;
  $("delivery-from").textContent = `${yours().n} wrote`;
  $("delivery-note").textContent = theirs || `${yours().n} hasn’t hidden a note yet. Maybe next time.`;
  $("delivery-mine").textContent = mine ? `Yours is waiting for ${yours().n}.` : `You didn’t hide a note this time. Write one now, before Kabu sets off again.`;
  $("delivery").showModal();
  Sound.play("coo");
}
function flyAgain() { // both notes have been read: keep theirs, empty the envelope, start over
  const life = home.life;
  if (live) {
    const trip = shared.landing?.trip;
    shared.landing = null;
    if (trip) call("coo_landed", { p_trip: trip }).then(sync).catch(() => {});
    paintFlight();
    return;
  }
  life.kept.push({ t: demoLife().note, at: Date.now() });
  life.steps = 0;
  life.note = "";
  keep();
  paintFlight();
}
function paintFlight() {
  for (const [id, k] of [["my-face", home.me], ["their-face", other(home.me)]]) $(id).replaceChildren(face(k));
  $("their-face").append(el("span", { className: "here", id: "their-here" }));
  const mood = (node, key, empty) => {
    node.replaceChildren(...(key ? [icon(key), STATUSES[key]] : [empty]));
  };
  mood($("my-status"), home.life.status, "Set your status");
  mood($("their-status"), live ? Us.status() : demoLife().status, live && !shared.joined ? "Waiting for them" : `${yours().n} is quiet`);
  $("my-name").textContent = mine().n;
  paintHour();
  const alone = live && !shared.joined;
  $("flight-title").textContent = alone ? `Waiting for ${yours().n}` : `Kabu is flying to ${yours().n}`;
  document.querySelector(".flight").classList.toggle("alone", alone);
  $("note-open").lastChild.textContent = home.life.note ? "Change your hidden note" : "Hide a note in his envelope";
  moveKabu().then(landIfThere);
  paintSeen();
}
const icon = (name) => {
  const s = el("span");
  s.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  return s.firstChild;
};

// When your clocks differ, their time sits beside their name.
function paintHour() {
  const zone = Places.zone(yours().c), at = (z) => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", ...(z && { timeZone: z }) });
  let there = null;
  try { there = at(zone); } catch { /* a zone this browser does not know */ }
  const n = yours().n, text = zone && there && there !== at() ? `${there} there` : "", box = $("their-name");
  if (box.dataset.now === n + text) return;
  box.dataset.now = n + text;
  box.replaceChildren(n, ...(text ? [el("small", { textContent: text })] : []));
}

/* ---------- The other cards ---------- */
function paintSnap() {
  const [task, theirs, stock] = SNAPS[Math.floor(Date.now() / 86400000) % SNAPS.length], life = home.life;
  const mineToday = life.photo?.day === todayText() ? photoUrl(life.photo.src) : live ? null : photoUrl(stock), other = live ? Us.snap() : theirs;
  $("snap-task").textContent = task;
  for (const [id, src, who] of [["mine", mineToday, "Your"], ["theirs", other && photoUrl(other), `${yours().n}’s`]]) {
    const img = $(`snap-${id}-img`);
    img.hidden = !src;
    if (src) { img.src = src; img.alt = `${who} photo for today`; }
  }
  $("snap-theirs-label").textContent = yours().n;
}
// Photos are made small before they are kept, so they fit in the browser.
async function shrink(file, size = 480, square = true) {
  const p = await createImageBitmap(file), side = Math.min(p.width, p.height), k = Math.min(1, size / Math.max(p.width, p.height));
  const canvas = el("canvas", square ? { width: size, height: size } : { width: Math.round(p.width * k), height: Math.round(p.height * k) }), pen = canvas.getContext("2d");
  if (square) pen.drawImage(p, (p.width - side) / 2, (p.height - side) / 2, side, side, 0, 0, size, size);
  else pen.drawImage(p, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.75);
}
function paintWishes() {
  const life = home.life, together = home.d && Date.now() >= home.d, n = live ? Us.wishes().length : demoLife().wishes.length;
  const canOpen = together && n > 0;
  $("wish-line").textContent = together ? (n ? "You’re together! " : `You’re together! ${yours().n} didn’t write any, so ask.`) : n ? `${yours().n} has ${plural(n, "secret wish").replace("wishs", "wishes")}. They open the day you meet.` : "They open the day you meet.";
  if (canOpen) $("wish-line").append(el("button", { type: "button", className: "text-btn", textContent: `Open ${yours().n}’s wishes`, onclick: openWishes }));
  $("wish-sealed").replaceChildren(...["heart", "sun", "moon", "cloud"].slice(0, n).map((k) => el("img", { src: `./assets/art/letter-${k}.webp`, alt: "", width: 422, height: 317 })));
  $("wish-mine").replaceChildren(...life.wishes.slice(-2).reverse().map((w) => el("li", { textContent: w })));
  $("wish-count").textContent = life.wishes.length ? `${life.wishes.length}` : "";
}
function openWishes() {
  $("reader-seal").src = "./assets/art/letter-heart.webp";
  $("reader-title").textContent = `What ${yours().n} wished for`;
  $("reader-text").textContent = (live ? Us.wishTexts() : demoLife().wishes).join("\n\n");
  $("reader-from").textContent = yours().n;
  $("older").hidden = true;
  $("reader").showModal();
  Sound.play("coo");
}
function paintCards() {
  const h = new Date().getHours();
  $("greet").textContent = h < 5 ? `Still up, ${mine().n}?` : `${h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}, ${mine().n}`;
  fillPast();
  paintFlight();
  paintSnap();
  paintWishes();
  paintTalk();
}

/* ---------- Messages ---------- */
const lines = () => (live ? [...shared.coos.map((c) => ({ me: c.mine, t: c.note, at: c.at, ...(c.photos?.length ? { imgs: c.photos.map((p) => `p:${p}`) } : {}) })), ...Movie.nights()].sort((a, b) => new Date(a.at) - new Date(b.at)) : home.life.chat); // a night at the movies sits among the messages
const clock = (at) => new Date(at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
function dayName(at) {
  const ago = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 86400000);
  return ago === 0 ? "Today" : ago === 1 ? "Yesterday" : new Date(at).toLocaleDateString("en-IN", ago < 7 ? { weekday: "long" } : { day: "numeric", month: "long" });
}
// Demo partners come online a little after you do (see notify.js). Until then, they were last seen at their last message.
const lastHere = () => lines().findLast((m) => !m.me && !m.night)?.at;
const isHere = () => (live ? Movie.online() || (Boolean(lastHere()) && Date.now() - new Date(lastHere()) < 120000) : Guestmate.here()); // on Coo now, or active in the last two minutes
function seenText() {
  const at = lastHere();
  if (live && !shared.joined) return "Hasn’t joined yet";
  if (isHere()) return Guestmate.typing() ? "Typing…" : "Online";
  if (!at) return "";
  const day = dayName(at);
  return `Last seen ${day === "Today" ? `at ${clock(at)}` : day === "Yesterday" ? "yesterday" : day}`;
}
function paintSeen() {
  const text = seenText(), here = isHere();
  $("chat-seen").textContent = text;
  $("chat-seen").classList.toggle("online", here);
  if (!$("their-here")) return; // Home has not been drawn yet
  $("their-here").textContent = here ? "Online" : live && !shared.joined ? "Not here yet" : "Offline";
  $("their-here").classList.toggle("on", here);
}
// Stay at the newest message while photos load, unless you have scrolled up to read.
let following = true;
const toNewest = () => { if (following) $("chat").scrollTop = $("chat").scrollHeight; };
// Full-size view: step through every photo that was sent together.
let showing = [], at = 0;
function showPhoto(set, i) {
  showing = set;
  at = (i + set.length) % set.length;
  $("viewer-img").src = photoUrl(set[at]);
  $("viewer-count").textContent = set.length > 1 ? `${at + 1} of ${set.length}` : "";
  $("viewer").classList.toggle("one", set.length < 2);
  if (!$("viewer").open) $("viewer").showModal();
}
function photo(src, me, cls, set = [src]) {
  const b = el("button", { type: "button", className: cls, onclick: () => showPhoto(set, set.indexOf(src)), ariaLabel: `Open ${me ? "your" : `${yours().n}’s`} photo` });
  b.append(el("img", { loading: "lazy", src: photoUrl(src), alt: "", onload: toNewest }));
  return b;
}
function paintTalk() {
  const all = lines(), last = all.at(-1), them = other(home.me);
  $("talk-last").replaceChildren(...Kabus.rich(last?.night ? `Movie night: ${last.night.title}` : last ? `${last.me ? "You: " : ""}${last.t || (pics(last).length > 1 ? `Sent ${pics(last).length} photos` : "Sent a photo")}` : live && !shared.joined ? `Waiting for ${yours().n} to join you.` : `Say hi to ${yours().n}.`));
  for (const id of ["talk-name", "chat-name"]) $(id).textContent = yours().n;
  for (const id of ["talk-face", "chat-face"]) $(id).replaceChildren(face(them));
  if (!tray.length) $("chat-text").placeholder = `Message ${yours().n}`;
  paintSeen();
  // A photo and the words sent right after it share one bubble.
  const said = [];
  all.forEach((m, i) => {
    const before = all[i - 1];
    if (m.t && !pics(m).length && before && pics(before).length && !before.t && before.me === m.me && new Date(m.at) - new Date(before.at) < 180000) said.at(-1).words = m.t;
    else said.push({ ...m, words: m.t });
  });
  const rows = [];
  let day = "";
  said.forEach((m, i) => {
    const name = dayName(m.at), next = said[i + 1], end = !next || next.me !== m.me || dayName(next.at) !== name, start = !said[i - 1] || said[i - 1].me !== m.me || dayName(said[i - 1].at) !== name;
    if (name !== day) rows.push(el("li", { className: "day" }, el("span", { textContent: day = name })));
    if (m.night) { rows.push(el("li", { className: "night-row" }, Movie.nightCard(m))); return; }
    const time = el("time", { textContent: clock(m.at) });
    if (m.me) { const tick = icon("check-check"); tick.classList.toggle("read", said.slice(i).some((x) => !x.me)); time.append(tick); }
    const shots = pics(m), bubble = el("div", { className: `say${shots.length ? " pic" : ""}${shots.length > 1 ? " many" : ""}${m.words ? "" : " bare"}${!shots.length && Kabus.only(m.words) ? " kabu-big" : ""}` });
    if (shots.length) bubble.append(el("div", { className: `shots n${Math.min(shots.length, 4)}` }, ...shots.slice(0, 4).map((p, k) => {
      const b = photo(p, m.me, "chat-photo", shots);
      if (k === 3 && shots.length > 4) b.append(el("em", { textContent: `+${shots.length - 4}` }));
      return b;
    })));
    if (m.words) bubble.append(el("p", {}, ...Kabus.rich(m.words), time)); else bubble.append(time);
    const row = el("li", { className: `${m.me ? "me" : "them"}${start ? " first" : ""}${end ? " last" : ""}` });
    if (!m.me) row.append(el("span", { className: "by", ariaHidden: "true" }, ...(end ? [face(them)] : [])));
    row.append(bubble);
    rows.push(row);
  });

  $("chat").replaceChildren(...rows);
  following = true;
  toNewest();
  const pictures = all.flatMap((m, i) => pics(m).map((p) => [m, i, p])).reverse();
  $("stack").replaceChildren(...pictures.slice(0, 3).reverse().map(([, , p]) => el("img", { src: photoUrl(p), alt: "" })));
  $("shared-open").hidden = !pictures.length;
  $("shared-photos").replaceChildren(...pictures.map(([m, i, p]) => { // the words sent with a photo become its caption
    const near = m.t ? m : [all[i + 1], all[i - 1]].find((x) => x?.t && x.me === m.me && Math.abs(new Date(x.at) - new Date(m.at)) < 180000);
    const card = photo(p, m.me, "print", pictures.map((x) => x[2])), day = dayName(m.at);
    card.append(el("strong", { textContent: Kabus.strip(near?.t ?? "") || (m.me ? "From you" : `From ${yours().n}`) }), el("small", { textContent: `${m.me ? "You" : yours().n}, ${day === "Today" ? "today" : day}` }));
    return card;
  }));
}
/* Photos wait in a tray above the message box until you send them. */
const MOST = 8;
let tray = [];
async function attach(files) {
  const images = [...files].filter((f) => f.type.startsWith("image/"));
  if (!images.length) return;
  if (tray.length + images.length > MOST) toast(`You can send up to ${MOST} photos at once.`, "shock");
  let lost = 0;
  for (const f of images.slice(0, MOST - tray.length)) try { tray.push(await shrink(f, 720, false)); } catch { lost++; }
  if (lost) toast(lost === 1 ? "One photo didn’t open." : `${lost} photos didn’t open.`, "cry");
  paintTray();
  $("chat-text").focus();
}
function paintTray() {
  $("tray").hidden = !tray.length;
  $("tray").replaceChildren(...tray.map((src, i) => {
    const off = el("button", { type: "button", ariaLabel: `Remove photo ${i + 1}`, onclick: () => { tray.splice(i, 1); paintTray(); $("chat-text").focus(); } }, icon("x"));
    return el("div", { className: "waiting-shot" }, el("img", { src, alt: `Photo ${i + 1}` }), off);
  }));
  $("chat-text").placeholder = tray.length ? "Add a message…" : `Message ${yours().n}`;
  toNewest();
}
async function sendMessage(text, imgs = []) {
  if (live) {
    const photos = [];
    for (const p of imgs) photos.push((await Us.upload(p)).slice(2));
    await call("coo_say", { p_note: text, p_photos: photos });
    Sound.play("send");
    await Us.after();
    paintTalk();
    return;
  }
  home.life.chat = keepPhotos([...home.life.chat, { me: true, t: text, ...(imgs.length ? { imgs } : {}), at: Date.now() }]);
  paintTalk();
  Sound.play("send");
  Guestmate.hear(text, imgs.length);
}
function markNews() {
  const tab = document.querySelector(".screens [data-tab=messages]"), n = Number(home.life.unread) || 0;
  tab.classList.toggle("news", !live && n > 0 && view !== "messages");
  tab.dataset.n = n || "";
}

/* ---------- Wiring, once ---------- */
function initHome() {
  const picker = $("mood-picker");
  $("moods").append(...Object.entries(STATUSES).map(([key, text]) => {
    const b = el("button", { type: "button", onclick: () => pick(key) }, icon(key), text);
    b.dataset.mood = key;
    return b;
  }));
  $("my-mood").popoverTargetElement = picker;
  picker.addEventListener("toggle", (e) => {
    $("my-mood").setAttribute("aria-expanded", String(e.newState === "open"));
    if (e.newState !== "open") return;
    placeSheet(picker, $("my-mood"));
    if (innerWidth > 760) { const f = $("my-mood").getBoundingClientRect(); picker.style.left = `${f.left}px`; picker.style.top = `${Math.min(f.bottom + 10, innerHeight - picker.offsetHeight - 12)}px`; }
    for (const b of $("moods").children) b.setAttribute("aria-pressed", String(b.dataset.mood === home.life.status));
  });
  async function pick(key) {
    picker.hidePopover();
    const was = home.life.status;
    home.life.status = key;
    keep();
    paintFlight();
    if (live) try { await Us.keepIt("mood", "", { k: key }); } catch (err) { home.life.status = was; paintFlight(); toast(err.message, "cry"); }
  }

  $("note-open").onclick = () => {
    $("note-title").textContent = `A note for ${yours().n}`;
    $("note-form").elements.text.value = home.life.note;
    $("note-box").showModal();
  };
  $("note-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = e.target.elements.text.value.trim();
    if (!text) { e.target.elements.text.focus(); return; }
    if (live && !await trying(e.target.querySelector("[type=submit]"), (m) => toast(m, "cry"), () => call("coo_hide", { p_note: text }))) return;
    home.life.note = text;
    if (live) shared.envelope = text;
    keep();
    $("note-box").close();
    paintFlight();
    toast(`Hidden. ${yours().n} can read it when Kabu lands.`);
  });
  $("delivery").addEventListener("close", flyAgain);

  $("snap-file").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    let src;
    try { src = await shrink(file); } catch { toast("That photo didn’t open. Please try another one.", "cry"); return; }
    if (live) try { await Us.keepIt("snap", todayText(), { p: await Us.upload(src) }); } catch (err) { toast(err.message, "cry"); return; }
    else home.life.photo = { day: todayText(), src };
    keep();
    paintSnap();
    await did("photo");

  });

  $("wish-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = e.target.elements.wish, text = input.value.trim();
    if (!text) { input.focus(); return; }
    if (home.life.wishes.length >= 30) { toast("That’s 30 wishes already. Time to meet!"); return; }
    input.value = "";
    if (live) try { await Us.keepIt("wish", Date.now().toString(36), { t: text }); } catch (err) { input.value = text; toast(err.message, "cry"); return; }
    else home.life.wishes.push(text);
    keep();
    paintWishes();
    did("wish");
  });

  $("chat-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("chat-text"), words = input.value.trim(), send = e.target.querySelector("[type=submit]");
    if ((!words && !tray.length) || send.disabled) { input.focus(); return; }
    const imgs = tray, text = words.replace(/ {2,}/g, " ");
    send.disabled = live;
    tray = [];
    paintTray();
    try { input.value = ""; const going = sendMessage(text, imgs); if (live) await going; } catch (err) { input.value = words; tray = imgs; paintTray(); toast(err.message, "cry"); }
    send.disabled = false;
    input.focus();
  });
  $("chat-file").addEventListener("change", (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    attach(files);
  });
  $("chat-text").addEventListener("paste", (e) => { if (e.clipboardData.files.length) { e.preventDefault(); attach(e.clipboardData.files); } });
  const box = document.querySelector(".talkbox");
  for (const how of ["dragover", "dragleave", "drop"]) box.addEventListener(how, (e) => {
    e.preventDefault();
    box.classList.toggle("dropping", how === "dragover");
    if (how === "drop") attach(e.dataTransfer.files);
  });
  const album = (on) => { $("album").hidden = !on; document.querySelector(".talkbox").hidden = on; $(on ? "shared-close" : "shared-open").focus(); if (!on) toNewest(); };
  $("shared-open").onclick = () => album(true);
  $("shared-close").onclick = () => album(false);
  $("viewer").onclick = (e) => { if (e.target === $("viewer")) $("viewer").close(); };
  $("viewer-back").onclick = () => showPhoto(showing, at - 1);
  $("viewer-next").onclick = () => showPhoto(showing, at + 1);
  $("viewer").addEventListener("keydown", (e) => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) showPhoto(showing, at + n); });
  let from = 0;
  $("viewer-img").addEventListener("touchstart", (e) => { from = e.touches[0].clientX; }, { passive: true });
  $("viewer-img").addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - from; if (Math.abs(d) > 40) showPhoto(showing, at + (d < 0 ? 1 : -1)); });
  setInterval(() => { if (home) paintSeen(); }, 10000);
  document.querySelectorAll("[data-go]").forEach((b) => { b.onclick = () => go(b.dataset.go); });
}
