// Notifications: cards that slide in on whatever screen you are on. New messages, and "waiting for you" invites.
// Also the demo partner's little day: they come online after a while, say hi from their commute, and ask you to play.
const Notes = (() => {
  const queue = new Map(); // id -> { node, timer, stay }
  const first = (text, n) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);

  // Cards must sit inside the theatre while it is open, because a pop-up covers everything else.
  function place() {
    const home = $("theatre").open ? $("room") : $("area");
    if ($("notes").parentElement !== home) home.append($("notes"));
  }
  const busy = () => [...document.querySelectorAll("dialog[open]")].some((d) => d.id !== "theatre"); // don't interrupt another pop-up

  function drop(id) {
    const card = queue.get(id);
    if (!card) return;
    clearTimeout(card.timer);
    queue.delete(id);
    card.node.classList.add("off");
    setTimeout(() => card.node.remove(), calm.matches ? 0 : 260);
  }
  // badge: the small icon on the portrait. pic: a picture on the right. go: what the main button (or the whole card) does.
  function show({ id, badge, title, text, pic, tone, go: open, label, later, stay = 7000 }) {
    if (busy()) { setTimeout(() => show({ id, badge, title, text, pic, tone, go: open, label, later, stay }), 1000); return; }
    drop(id);
    place();
    const invite = Boolean(label), act = () => { drop(id); open(); };
    const who = el("span", { className: "note-face" }, face(other(home.me)), el("i", {}, icon(badge)));
    const words = el("span", { className: "note-words" }, el("strong", { textContent: title }), el("span", {}, ...Kabus.rich(Kabus.names(text).length ? text : first(text, 110))));
    const body = el(invite ? "div" : "button", { className: "note-body" }, who, words, ...(pic ? [el("img", { src: pic, alt: "", className: "note-pic" })] : []));
    if (!invite) { body.type = "button"; body.onclick = act; }
    const no = () => { drop(id); later?.(); };
    const node = el("article", { className: `note-card${invite ? " invite" : ""}` }, body,
      ...(invite ? [el("div", { className: "note-do" }, button("Not now", "btn-quiet", no), button(label, "btn-dark", act))] : [el("button", { type: "button", className: "note-x", ariaLabel: "Dismiss", onclick: no }, icon("x"))]));
    if (tone) node.style.setProperty("--tone", tone);
    const card = { node, timer: 0 }, start = () => { if (Number.isFinite(stay)) card.timer = setTimeout(() => drop(id), stay); };
    node.onmouseenter = () => clearTimeout(card.timer); // reading it? it waits
    node.onmouseleave = start;
    queue.set(id, card);
    while (queue.size > 3) drop(queue.keys().next().value);
    $("notes").prepend(node);
    Sound.play(invite ? "invite" : "message", Movie.playing() ? 0.35 : 1); // quieter while a film is on
    tell(`${title}. ${Kabus.plain(text)}`);
    start();
  }

  const shot = (src) => (src ? photoUrl(src) : null);
  function message(text, photo) {
    show({ id: "message", badge: "message", title: yours().n, text: text || "Sent you a photo", pic: shot(photo), go: () => { if ($("theatre").open) return; go("messages"); } });
  }
  function game(id, stay = 20000) {
    const g = GAMES[id];
    show({ id: "game", badge: "gamepad", title: `${yours().n} is waiting for you`, text: `in ${g.name}`, pic: `./assets/art/game-${id}.webp`, tone: g.tone, label: "Join", stay, go: () => { go("play"); openGame(id); } });
  }
  const TURNS = { brain: "Same Brain is waiting for your picks", likely: "Your votes are next in Who’s More Likely To", four: "It’s your turn in Four in a Row", momo: "There’s a new Momo Snatch score to beat", doodle: "There’s a new doodle for you to guess", pillow: "There’s a Pillow Talk answer for you to open" };
  function turn(id) {
    show({ id: "game", badge: "gamepad", title: `${yours().n} just played`, text: TURNS[id], pic: `./assets/art/game-${id}.webp`, tone: GAMES[id].tone, label: "Play", stay: 12000, go: () => { go("play"); openGame(id); } });
  }
  function movie(film, join, refuse, stay = Infinity) { // a real invite stays until you answer or they leave
    show({ id: "movie", badge: "clapper", title: `${yours().n} is waiting for you`, text: `in the movie room${film.own ? "" : film.title ? `, with ${film.title}` : ""}`, pic: film.own ? "./assets/art/movie-ticket.webp" : `https://i.ytimg.com/vi/${film.id}/mqdefault.jpg`, tone: "#ffc9b4", label: "Join", stay, go: join, later: refuse });
  }
  return { show, drop, message, game, turn, movie, place };
})();

/* ---------- The demo partner's day ---------- */
const Guestmate = (() => {
  const DAY = {
    m: { photo: "metro", hi: "Hi! Waiting for the metro, on my way to office. Wish you were standing here with me", game: "four", film: ["im5knq-1HTM", "Break Ke Baad"] },
    w: { photo: "trainchai", hi: "Hey! I’m travelling today. Train chai, window seat, only you missing", game: "momo", film: ["jf2gOSORoqU", "Jab We Met"] },
    o: { photo: "greentrain", hi: "Hi from the train! Everything outside is this green. Wish you could see it", game: "doodle", film: ["VhGNhwOtbVs", "Charade"] },
  };
  let on = false, typing = false, started = 0, missed = "", heard = 0;
  const day = () => DAY[home.about.sex ?? (home.me === "b" ? "w" : "m")];
  const still = (run) => run === started && home && !live;
  function type(now) { // "Typing…" under their name, and three dots in the chat
    if (typing === now) return;
    typing = now;
    paintSeen();
    $("chat").querySelector(".dots-row")?.remove();
    if (!now) return;
    $("chat").append(el("li", { className: "them dots-row last" }, el("span", { className: "by" }, face(other(home.me))), el("div", { className: "say typing-dots" }, el("i"), el("i"), el("i"))));
    toNewest();
  }
  async function typeFor(run, ms) {
    type(true);
    await wait(ms);
    type(false);
    return still(run);
  }
  function say(text, photo) {
    home.life.chat = keepPhotos([...home.life.chat, { me: false, t: text, ...(photo ? { imgs: [photo] } : {}), at: Date.now() }]);
    keep();
    paintTalk();
    if (view === "messages" && !document.hidden) { Sound.play("message", 0.6); return; }
    home.life.unread = (Number(home.life.unread) || 0) + 1;
    markNews();
    Notes.message(text, photo);
  }
  async function quiet(run, ms) { // wait, then hold on until you are not in the middle of something
    await wait(ms);
    while (still(run) && (current || $("theatre").open || document.hidden || document.querySelector("dialog[open]"))) await wait(5000);
    return still(run);
  }
  async function begin() { // once for every visit: offline for 20 seconds, then here
    stop();
    if (live) return;
    const run = started;
    await wait(20000);
    if (!still(run)) return;
    on = true;
    paintSeen();
    const life = home.life, today = todayText();
    const back = life.hello === today;
    if (!back) {
      await wait(2200);
      if (!still(run) || !await typeFor(run, 3200)) return;
      life.hello = today;
      say(day().hi, day().photo);
      Talk.greeted();
    }
    chatty(run);
    if (back) wait(4000).then(() => { if (still(run)) Talk.recall(); }); // last time you said you were ill: how is it now?
    if (missed) { Talk.hear(missed); missed = ""; } // what you wrote before they came online
    if (life.asked === today) return;
    if (!await quiet(run, 40000)) return;
    home.life.asked = today;
    keep();
    Notes.game(day().game);
    if (!await quiet(run, 75000)) return;
    const [id, title] = day().film;
    Notes.movie({ id, title }, () => Movie.start({ id, title }), undefined, 20000);
  }
  async function chatty(run) { // three times at most, they start the conversation themselves
    for (let n = 0; n < 3; n++) {
      if (!await quiet(run, 150000 + Math.random() * 90000)) return;
      if (Date.now() - heard > 60000) Talk.starter();
    }
  }
  function hear(text, photos) {
    heard = Date.now();
    if (on && home.life.hello === todayText()) Talk.hear(text, "dm", photos); else if (text) missed = text;
  }
  function wake() { if (on || live) return; on = true; paintSeen(); } // you opened a film or a game: they come running
  function stop() { started++; on = false; missed = ""; if (home) Talk.hush("dm"); }
  return { begin, hear, wake, stop, say, type, here: () => on, typing: () => typing };
})();
