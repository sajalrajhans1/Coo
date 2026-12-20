// Play: a grid of six games, a "?" that explains each one, and the games themselves.
// Guests play with their demo partner. Real couples share all six: answers stay sealed until you have both given one.
const GAMES_KEY = "coo.games.v1";
const GAMES = {
  brain: {
    name: "Same Brain", kind: "Play together", tone: "#fedaa1", start: () => brain(),
    how: ["You both get the same five questions.", "Pick what you think you’d both say.", "Every match is a point. Five out of five means one brain."],
  },
  likely: {
    name: "Who’s More Likely To", kind: "Play together", tone: "#fec2d4", start: () => likely(),
    how: ["Read the question, like “Who’s more likely to burn the Maggi?”", "Tap the one it describes. {you} votes too.", "See where you agree, and argue about the rest."],
  },
  four: {
    name: "Four in a Row", kind: "Take turns", tone: "#cde5dc", start: () => four(),
    how: ["Pick a column to drop your coin.", "Then it’s {you}’s turn. You can leave and come back to the same board.", "The first to line up four wins: across, down or diagonal."],
  },
  momo: {
    name: "Momo Snatch", kind: "Take turns", tone: "#fcb68b", bleed: true, start: () => momo(),
    how: ["You have 20 seconds. Tap every momo that pops up.", "A golden momo is worth 3. A chilli costs you 2.", "Beat {you}’s score, then dare them to beat yours."],
  },
  doodle: {
    name: "Doodle Guess", kind: "Take turns", tone: "#d6d0ef", wall: "#fff0d9", bleed: true, start: () => doodle(),
    how: ["{you} has drawn something. Guess it using the letters.", "Then pick a word and draw one back.", "Bad drawings are allowed. They’re better, actually."],
  },
  pillow: {
    name: "Pillow Talk", kind: "Play together", tone: "#b8c7ea", start: () => { $("stage").className = ""; pillow(); },
    how: ["One soft question for late at night.", "Write your answer first. That’s what opens {you}’s.", "There’s no score. Read them slowly."],
  },
};

/* ---------- What the games remember ---------- */
let saved = null;
function book() {
  if (saved) return saved;
  const v = read(GAMES_KEY) ?? {}, n = (x) => Math.max(0, Math.floor(Number(x) || 0));
  saved = {
    brain: n(v.brain), likely: n(v.likely), doodle: n(v.doodle), pillow: n(v.pillow), best: n(v.best), momo: n(v.momo),
    board: /^[.ab]{42}$/.test(v.board) ? v.board : null, wins: [n(v.wins?.[0]), n(v.wins?.[1])],
  };
  return saved;
}
const note = (changes) => write(GAMES_KEY, Object.assign(book(), changes));
function forgetGames() {
  saved = null;
  try { localStorage.removeItem(GAMES_KEY); } catch { /* nothing saved */ }
}

/* ---------- Who you play with ---------- */
const persona = () => (home.about.sex ?? (home.me === "b" ? "w" : "m"));
const rival = () => yours().n;
const theirFace = () => face(other(home.me));
const art = (name, cls = "", alt = "") => el("img", { src: `./assets/art/${name}.webp`, className: cls, alt, draggable: false });
const tell = (text) => { $("live").textContent = text; };

/* ---------- The grid ---------- */
function paintPlay() {
  const turns = live ? Us.waiting() : [];
  $("lobby-title").textContent = `Play with ${yours().n}`;
  $("deck").replaceChildren(...Object.entries(GAMES).map(([id, g]) => {
    const card = el("article", { className: `card game-card${g.bleed ? " bleed" : ""}` },
      Object.assign(art(`game-${id}`), { loading: "lazy" }),
      el("button", { type: "button", className: "how-btn", textContent: "?", ariaLabel: `How to play ${g.name}`, onclick: () => explain(id) }),
      el("div", { className: "game-foot" }, el("div", {}, el("h2", { textContent: g.name }), el("p", { textContent: g.kind })),
        el("button", { type: "button", className: "play-go", textContent: "Play", ariaLabel: `Play ${g.name}`, onclick: () => openGame(id) })));
    card.style.setProperty("--tone", g.tone);
    if (turns.includes(id)) card.append(el("span", { className: "your-turn", textContent: id === "doodle" ? "New doodle" : "Your turn" }));
    return card;
  }));
  const today = Object.keys(GAMES)[Math.floor(Date.now() / 86400000) % 6], card = $("today-game"); // Home suggests a different game each day
  card.style.background = GAMES[today].tone;
  card.classList.toggle("bleed", Boolean(GAMES[today].bleed));
  card.querySelector("img").src = `./assets/art/game-${today}.webp`;
  card.querySelector("strong").textContent = GAMES[today].name;
  card.onclick = () => { go("play"); openGame(today); };
}
function explain(id) {
  const g = GAMES[id], playing = current === id;
  $("how-art").src = `./assets/art/game-${id}.webp`;
  $("how").style.setProperty("--tone", g.tone);
  $("how-name").textContent = g.name;
  $("how-kind").textContent = g.kind === "Play together" ? "Play together, on a call if you can" : "Take turns, whenever you’re free";
  $("how-steps").replaceChildren(...g.how.map((t) => el("li", { textContent: t.replace("{you}", rival()) })));
  $("how-kabu").hidden = !live || shared.joined;
  $("how-kabu").textContent = `You can start now. ${yours().n} plays when they join.`;
  $("how-play").textContent = playing ? "Got it" : "Play";
  $("how-play").onclick = () => { $("how").close(); if (!playing) openGame(id); };
  $("how").showModal();
}

/* ---------- Opening and closing a game ---------- */
let current = null, run = 0; // run changes whenever the screen does, so old timers know to stop
function openGame(id) {
  current = id;
  $("lobby").hidden = true;
  $("arena").hidden = false;
  $("arena").style.setProperty("--tone", GAMES[id].wall ?? GAMES[id].tone);
  $("arena-title").textContent = GAMES[id].name;
  $("arena-help").onclick = () => explain(id);
  document.title = `${GAMES[id].name} | Coo`;
  $("arena-back").focus({ preventScroll: true });
  Banter.open(id);
  GAMES[id].start();
  if (!live) { Guestmate.wake(); Talk.game("start"); }
  Notes.drop("game");
  Notes.drop("turn");
  if (live) Movie.waiting(id);
}
function closeGame() {
  if (!current) return;
  Banter.close();
  current = null;
  run++;
  $("stage").replaceChildren();
  $("arena").hidden = true;
  $("lobby").hidden = false;
  if (live) paintPlay(); // whose turn it is may have changed
}
function stage(cls, ...kids) {
  const mark = ++run;
  $("stage").className = `pitch ${cls}`;
  $("stage").replaceChildren(...kids);
  $("stage").scrollTop = 0;
  return () => run === mark; // true while this screen is still showing
}
// Counts the game for Kabu. True when it moved him.
function counted() {
  const before = home.life.steps;
  did("game");
  return home.life.steps > before;
}
const movedLine = () => el("p", { className: "moved", textContent: `Kabu just flew a little closer to ${yours().n}.` });
const allGames = (cls = "btn-light") => button("All games", cls, () => go("play"));
function finish({ good, score, title, line, again = "Play again", replay, extra }) {
  const moved = counted();
  Sound.play(good ? "win" : "lose");
  stage("ending", art(good ? "kabu-win" : "kabu-hug", "cheer"),
    el("div", {}, ...(score ? [el("p", { className: "big", textContent: score })] : []), el("h2", { textContent: title }), el("p", { textContent: line }),
      ...(extra ? [extra] : []), ...(moved ? [movedLine()] : []),
      el("div", { className: "go-on" }, button(again, "btn-dark", replay), allGames())));
  tell(`${score ? `${score}. ` : ""}${title}. ${line}`);
}
// One of the two of you, beside the game: portrait, name and a number or speech bubble.
function player(me) {
  const says = el("p", { className: "says", hidden: true }), points = el("strong", { className: "points" });
  const node = el("div", { className: `player ${me ? "me" : "you"}` }, says, el("div", { className: "face" }, me ? face(home.me) : theirFace()), el("p", { className: "who", textContent: me ? mine().n : rival() }), points);
  return { node, points, say: (text, match) => { says.textContent = text; says.classList.toggle("match", Boolean(match)); says.hidden = false; } };
}
function dots(marks, n) {
  const row = el("div", { className: "marks", ariaLabel: `Question ${marks.length + 1} of ${n}` }, ...Array.from({ length: n }, (_, i) => el("i", { className: i < marks.length ? (marks[i] ? "yes" : "no") : i === marks.length ? "now" : "" })));
  row.setAttribute("role", "img");
  return row;
}

/* ---------- 1. Same Brain ---------- */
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
  // from here on only for real couples: demo partners have no answers for these
  [["Our song is…", ["Slow and sad", "One we can shout", "We can’t agree on one"]],
   ["Who is the better cook?", ["{me}", "{you}", "The delivery app"]],
   ["First thing to buy for our home?", ["A very good mattress", "A speaker", "Too many mugs"]],
   ["Late night craving?", ["Maggi", "Ice cream", "Leftovers, standing at the fridge"]],
   ["Who takes longer to get ready?", ["{me}", "{you}", "It depends on the socks"]]],
  [["Our love language?", ["Food", "Voice notes", "Annoying each other"]],
   ["Who cries at movies?", ["{me}", "{you}", "Both, and we deny it"]],
   ["A perfect Sunday?", ["Nothing at all", "Breakfast out", "One big plan, cancelled"]],
   ["Who remembers dates?", ["{me}", "{you}", "Coo does"]],
   ["We’d survive a zombie attack by…", ["Running", "Hiding with snacks", "We would not survive"]]],
  [["Best seat on a train?", ["Window", "Aisle", "Upper berth, forever"]],
   ["Who is the big spoon?", ["{me}", "{you}", "We take turns"]],
   ["Our worst habit?", ["One more episode", "Replying in our heads", "Ordering too much"]],
   ["Who would win a staring contest?", ["{me}", "{you}", "We’d both laugh"]],
   ["In ten years we’re…", ["Still stealing fries", "Living near the hills", "Arguing about curtains"]]],
];
const QUESTIONS = [0, 1, 2, 3, 4];
let round = 0;
// A couple shares the same three options, so there {me} is always the first room and {you} the second.
const word = (text) => text.replace("{me}", (live ? home.a : mine()).n).replace("{you}", (live ? home.b : yours()).n);
// With a real partner, both answer in their own time. An answer shows once the other has picked too.
const tally = (r) => {
  const both = QUESTIONS.filter((q) => shared.mine[`${r}.${q}`] !== undefined && Number.isInteger(shared.theirs[`${r}.${q}`]));
  return { left: QUESTIONS.filter((q) => shared.mine[`${r}.${q}`] === undefined), both: both.length, score: both.filter((q) => shared.mine[`${r}.${q}`] === shared.theirs[`${r}.${q}`]).length };
};
function brain() {
  if (!live) { round = book().brain % demo().picks.length; brainAsk(0, []); return; }
  const all = ROUNDS.map((_, r) => tally(r)), at = all.findIndex((t) => t.left.length);
  if (at >= 0) round = at;
  if (at === 0) { brainAsk(all[0].left[0], []); return; }
  roundList(all, 5, (r) => { round = r; brainAsk(all[r].left[0], []); });
}
// The rounds a couple has answered so far, and the next one to play.
function roundList(all, per, play) {
  const at = all.findIndex((t) => t.left.length), you = yours().n;
  const lines = all.flatMap((t, r) => (t.left.length ? [] : [el("span", { textContent: `Round ${r + 1}: ${t.both === per ? `${t.score}/${per}` : `waiting for ${you}`}` })]));
  stage("ending waiting-on", art("kabu-hug", "cheer"), el("div", {}, el("h2", { textContent: at < 0 ? "You’ve answered every question" : lines.length ? "Ready for another round?" : "Ready?" }), el("p", { className: "tally" }, ...lines),
    el("div", { className: "go-on" }, ...(at < 0 ? [] : [button(`Play round ${at + 1}`, "btn-dark", () => play(at))]), allGames(at < 0 ? "btn-dark" : "btn-light"))));
}
// Something changed in a couple's games: refresh what is on screen.
function gameNews(old, h) {
  const same = (...keys) => keys.every((k) => JSON.stringify(k(old)) === JSON.stringify(k(h)));
  if (view === "play" && !current) paintPlay();
  if (current === "four" && !same((x) => x.four)) fourNews?.();
  if (!$("stage").classList.contains("waiting-on")) return;
  if (current === "brain" && !same((x) => x.mine, (x) => x.theirs)) brain();
  if (current === "likely" && !same((x) => x.my?.likely, (x) => x.their?.likely)) likely();
  if (current === "pillow" && !same((x) => x.their?.pillow)) pillow();
  if (current === "doodle" && !same((x) => x.their?.doodle, (x) => x.their?.guess)) doodle();
}
function brainAsk(i, marks) {
  const [q, options] = ROUNDS[round][i], me = player(true), you = player(false), next = el("div", { className: "next" });
  const picks = options.map((o, n) => el("button", { type: "button", className: "pick", textContent: word(o), onclick: () => choose(n) }));
  const here = stage("quiz", me.node, el("div", { className: "mid" }, dots(marks, 5), el("h2", { textContent: q }), el("div", { className: "picks" }, ...picks), next), you.node);
  async function choose(n) {
    picks.forEach((p) => { p.disabled = true; });
    picks[n].classList.add("mine");
    let reply = live ? null : demo().picks[round][i];
    if (live) {
      try { await call("coo_answer", { p_round: round, p_question: i, p_pick: n }); await sync(); } catch (err) {
        picks[n].classList.remove("mine");
        picks.forEach((p) => { p.disabled = false; });
        toast(err.message, "cry");
        return;
      }
      reply = shared.theirs[`${round}.${i}`];
    }
    if (!here()) return;
    const known = Number.isInteger(reply), match = reply === n;
    me.say(word(options[n]), match);
    if (known) {
      await wait(calm.matches ? 0 : 700);
      if (!here()) return;
      you.say(word(options[reply]), match);
      Sound.play(match ? "match" : "miss");
      Talk.game(match ? "brain.match" : "brain.miss", 0.5);
    }
    const line = match ? "Same brain!" : known ? "Not this time" : `${yours().n} hasn’t answered yet`, now = [...marks, match], t = live ? tally(round) : null;
    const left = live ? t.left[0] : i < 4 ? i + 1 : undefined;
    const on = button(left !== undefined ? "Next" : !live || t.both === 5 ? "See our score" : "Finish", "btn-dark", () => {
      if (left !== undefined) brainAsk(left, now);
      else if (!live || t.both === 5) brainEnd(live ? t.score : now.filter(Boolean).length);
      else { counted(); brain(); toast(`Your answers are in. We’ll show the score when ${yours().n} has played.`); }
    });
    next.append(el("p", { textContent: line }), on);
    tell(line);
    on.focus({ preventScroll: true });
  }
}
function brainEnd(score) {
  Talk.game("after");
  if (!live) note({ brain: round + 1 });
  finish({
    good: score >= 3, score: `${score}/5`, again: live ? "See our rounds" : "Play another round", replay: brain,
    title: score === 5 ? "One brain, two cities" : score >= 3 ? "Nearly the same brain" : score ? "Opposites attract" : "Completely different brains",
    line: score >= 3 ? `You and ${yours().n} know each other well.` : "That’s tonight’s call sorted. Start with the ones you missed.",
  });
}

/* ---------- 2. Who's More Likely To ---------- */
const LIKELY = [
  ["fall asleep in the middle of a movie", "burn the Maggi", "cry at the airport", "pack the night before a trip", "start a dance in the kitchen", "forget where the keys are", "say “I miss you” first"],
  ["order food right after eating", "make friends with every street dog", "reply after three business days", "get lost with Google Maps open", "keep every movie ticket", "laugh in a serious moment", "book the train tickets on time"],
  ["sing loudly in an auto", "steal food from the other plate", "wake up before the alarm", "win an argument and still say sorry", "spend too long choosing a movie", "take a photo of the sky", "plan a surprise visit"],
  // from here on only for real couples
  ["hide the last piece of chocolate", "cry at a wedding", "lose their phone while holding it", "talk to a plant", "buy something because it was on sale", "fall for a prank call", "text first after a fight"],
  ["order for both of you without asking", "become friends with the auto driver", "forget the umbrella", "send a 4 minute voice note", "get emotional about an old photo", "sleep on someone’s shoulder in a bus", "say “five minutes” and mean forty"],
  ["adopt a cat by accident", "learn a dance for a wedding", "keep 61 tabs open", "eat dessert first", "remember what you wore on the first date", "win at cards and never stop talking about it", "want to leave the party early"],
];
// Who each partner votes for: y is you, m is themself.
const SEVEN = [0, 1, 2, 3, 4, 5, 6];
const votesOf = (r) => { // a couple's round: what is left for you, and where you agree
  const at = (i) => `${r}.${i}`, both = SEVEN.filter((i) => Us.my("likely", at(i)) && Us.their("likely", at(i)));
  return { left: SEVEN.filter((i) => !Us.my("likely", at(i))), both: both.length, score: both.filter((i) => Us.my("likely", at(i)).p === Us.their("likely", at(i)).p).length };
};
const VOTES = { m: ["ymymmyy", "mmymmyy", "mymymmy"], w: ["myymymm", "ymmyymy", "ymmyymm"], o: ["yymymym", "ymyymmy", "myyymmy"] };
function likely(i = -1, marks = [], given = [], r = 0) {
  if (i < 0) { // a fresh start
    if (!live) { likely(0, [], [], book().likely % VOTES.m.length); return; }
    const all = LIKELY.map((_, n) => votesOf(n));
    if (all[0].left.length === 7) likely(0, [], [], 0); else roundList(all, 7, (n) => likely(all[n].left[0], [], [], n));
    return;
  }
  const me = home.me, next = el("div", { className: "next" });
  const name = (isMe) => (isMe ? mine() : yours()).n;
  const vote = (isMe) => el("button", { type: "button", className: "vote", ariaLabel: name(isMe), onclick: () => choose(isMe) }, el("span", { className: "face" }, face(isMe ? me : other(me))), el("strong", { textContent: name(isMe) }), el("span", { className: "chips-in" }));
  const both = [vote(true), vote(false)], chip = (isMe, who, cls) => both[isMe ? 0 : 1].lastChild.append(el("em", { className: cls, textContent: who }));
  const here = stage("likely", dots(marks, 7), el("h2", {}, el("small", { textContent: "Who’s more likely to…" }), `${LIKELY[r][i]}?`), el("div", { className: "votes" }, ...both), next);
  async function choose(isMe) {
    both.forEach((b) => { b.disabled = true; });
    both[isMe ? 0 : 1].classList.add("picked");
    chip(isMe, "You", "mine");
    if (live) { voted(isMe); return; }
    const theyPickMe = VOTES[persona()][r][i] === "y";
    await wait(calm.matches ? 0 : 750);
    if (!here()) return;
    chip(theyPickMe, rival(), "theirs");
    Talk.game(isMe ? "likely.me" : "likely.them", 0.5);
    Sound.play(isMe === theyPickMe ? "match" : "miss");
    const match = isMe === theyPickMe, line = match ? `You both said ${name(isMe)}` : "You two need to talk about this", all = [...marks, match], votes = [...given, isMe];
    const on = button(i < 6 ? "Next" : "See how it went", "btn-dark", () => (i < 6 ? likely(i + 1, all, votes, r) : end(all, votes)));
    next.append(el("p", { textContent: line }), on);
    tell(line);
    on.focus({ preventScroll: true });
  }
  async function voted(isMe) { // your partner votes in their own time
    try { await Us.keepIt("likely", `${r}.${i}`, { p: isMe ? me : other(me) }); } catch (err) {
      both.forEach((b) => { b.disabled = false; b.classList.remove("picked"); b.lastChild.replaceChildren(); });
      toast(err.message, "cry");
      return;
    }
    if (!here()) return;
    const reply = Us.their("likely", `${r}.${i}`)?.p, known = reply === "a" || reply === "b", match = known && (reply === me) === isMe, t = votesOf(r);
    if (known) { await wait(calm.matches ? 0 : 600); if (!here()) return; chip(reply === me, rival(), "theirs"); Sound.play(match ? "match" : "miss"); }
    const line = match ? `You both said ${name(isMe)}` : known ? "You two need to talk about this" : `${yours().n} hasn’t voted yet`, done = t.both === 7;
    const on = button(t.left.length ? "Next" : done ? "See how it went" : "Finish", "btn-dark", () => {
      if (t.left.length) likely(t.left[0], [...marks, match], [], r);
      else if (done) end(Array.from({ length: 7 }, (_, k) => k < t.score), SEVEN.map((k) => Us.my("likely", `${r}.${k}`).p === me));
      else { counted(); likely(); toast(`Your votes are in. We’ll show the score when ${yours().n} has played.`); }
    });
    next.append(el("p", { textContent: line }), on);
    tell(line);
    on.focus({ preventScroll: true });
  }
  function end(all, votes) {
    const agreed = all.filter(Boolean).length, forMe = votes.filter(Boolean).length;
    if (!live) note({ likely: r + 1 });
    Talk.game("after");
    finish({
      good: agreed >= 4, score: `${agreed}/7`, again: live ? "See our rounds" : "Play another round", replay: () => likely(),
      title: agreed === 7 ? "You agree on everything" : agreed >= 4 ? "You mostly agree" : "Let the arguing begin",
      line: forMe > 3 ? `You picked yourself ${forMe} times. Very honest of you.` : `You picked ${yours().n} ${7 - forMe} times. Bold.`,
    });
  }
}

/* ---------- 3. Four in a Row ---------- */
const LINES = []; // every four that can win on a board of 7 by 6
for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
  if (r + 3 * dr < 6 && c + 3 * dc < 7 && c + 3 * dc >= 0) LINES.push([0, 1, 2, 3].map((k) => (r + k * dr) * 7 + c + k * dc));
}
const fallsTo = (b, c) => { for (let r = 5; r >= 0; r--) if (b[r * 7 + c] === ".") return r * 7 + c; return -1; };
const winOf = (b) => LINES.find((l) => b[l[0]] !== "." && l.every((i) => b[i] === b[l[0]]));
function worth(b) { // b is the partner's coin, a is yours
  let s = 0;
  for (const l of LINES) {
    const x = l.filter((i) => b[i] === "b").length, y = l.filter((i) => b[i] === "a").length;
    if (x === 4) return 9999;
    if (y === 4) return -9999;
    if (!y) s += [0, 1, 6, 24][x]; else if (!x) s -= [0, 1, 6, 24][y];
  }
  return s;
}
function search(b, turn, depth, low, high) {
  const now = worth(b);
  if (Math.abs(now) === 9999) return now + Math.sign(now) * depth; // sooner wins are better
  if (!depth || !b.includes(".")) return now;
  let best = turn === "b" ? -1e6 : 1e6;
  for (const c of [3, 2, 4, 1, 5, 0, 6]) {
    const at = fallsTo(b, c);
    if (at < 0) continue;
    b[at] = turn;
    const v = search(b, turn === "b" ? "a" : "b", depth - 1, low, high);
    b[at] = ".";
    if (turn === "b") { best = Math.max(best, v); low = Math.max(low, v); } else { best = Math.min(best, v); high = Math.min(high, v); }
    if (low >= high) break;
  }
  return best;
}
// Good enough to block you, human enough to miss things.
function theirMove(b) {
  let best = null;
  const careless = Math.random() < 0.14; // now and then they just drop it somewhere nice
  for (const c of [3, 2, 4, 1, 5, 0, 6]) {
    const at = fallsTo(b, c);
    if (at < 0) continue;
    b[at] = "b";
    const v = careless ? (winOf(b) ? 9999 : 0) : search(b, "a", 1, -1e6, 1e6);
    b[at] = ".";
    const score = v + (Math.abs(v) > 5000 ? 0 : Math.random() * 60);
    if (!best || score > best.score) best = { c, score };
  }
  return best.c;
}
// A couple's board lives in the database, which checks whose turn it is and who has won. Your coins are always the same colour to you.
let fourNews = null;
function fourShared() {
  const you = yours().n, me = player(true), them = player(false), coins = el("div", { className: "coins" }), status = el("p", { className: "turn" }), again = el("div", { className: "next" });
  status.setAttribute("role", "status");
  const columns = Array.from({ length: 7 }, (_, c) => el("button", { type: "button", ariaLabel: `Column ${c + 1}`, onclick: () => drop(c) }, art("coin-a")));
  const here = stage("quiz fourbox", me.node, el("div", { className: "mid" }, status, el("div", { className: "board" }, coins, el("div", { className: "board-face" }), el("div", { className: "columns" }, ...columns)), again), them.node);
  const game = () => { const f = shared.four ?? {}; return { board: /^[.ab]{42}$/.test(f.board) ? f.board : ".".repeat(42), turn: f.turn ?? home.me, over: f.over ?? null, a: Number(f.a) || 0, b: Number(f.b) || 0 }; };
  let shown = ".".repeat(42), busy = false, ended = Boolean(game().over);
  const put = (at, who, falling) => {
    const coin = art(`coin-${who === home.me ? "a" : "b"}`, falling ? "falls" : ""), r = Math.floor(at / 7) + 1;
    coin.style.cssText = `grid-area:${r}/${(at % 7) + 1};--drop:${r}`;
    coin.dataset.at = at;
    coins.append(coin);
  };
  function show(first) {
    const g = game(), fell = [...g.board].map((v, i) => (v !== shown[i] && v !== "." ? i : -1)).filter((i) => i >= 0);
    if ([...shown].some((v, i) => v !== "." && v !== g.board[i])) { coins.replaceChildren(); coins.classList.remove("over"); [...g.board].forEach((v, i) => { if (v !== ".") put(i, v); }); ended = false; } // a new game
    else fell.forEach((i) => put(i, g.board[i], !first && fell.length < 3));
    if (!first && fell.length && fell.length < 3) setTimeout(() => { if (here()) Sound.play("coin"); }, calm.matches ? 0 : 370);
    shown = g.board;
    const mineNow = !g.over && g.turn === home.me;
    me.points.textContent = plural(g[home.me], "win");
    them.points.textContent = plural(g[other(home.me)], "win");
    me.node.classList.toggle("up", mineNow);
    them.node.classList.toggle("up", !g.over && !mineNow);
    status.textContent = g.over ? (g.over === "draw" ? "The board is full" : g.over === home.me ? "Four in a row!" : `${you} got four`) : mineNow ? "Your turn" : shared.joined ? `${you}’s turn. They’ll see it next time they’re here.` : `${you} plays when they join.`;
    columns.forEach((c, i) => { c.disabled = busy || !mineNow || g.board[i] !== "."; });
    again.replaceChildren();
    if (!g.over) return;
    const line = winOf([...g.board]);
    if (line) { coins.classList.add("over"); for (const i of line) coins.querySelector(`[data-at="${i}"]`)?.classList.add("won"); }
    if (ended || first) { again.append(button("Rematch", "btn-dark", rematch)); return; }
    ended = true;
    const won = g.over === home.me, draw = g.over === "draw";
    wait(1700).then(() => {
      if (!here()) return;
      finish({ good: won, score: `${g[home.me]} : ${g[other(home.me)]}`, again: "Rematch", replay: rematch, title: draw ? "Nobody wins this one" : won ? "You win!" : `${you} wins this one`,
        line: draw ? "Which means you both get to pick dinner." : won ? `${you} goes first next time.` : "Loser pays for the momos. Or plays again." });
    });
  }
  async function rematch() {
    try { await call("coo_rematch"); await Us.after(); } catch (err) { toast(err.message, "cry"); return; }
    if (current === "four") fourShared();
  }
  async function drop(c) {
    if (busy) return;
    busy = true;
    const at = fallsTo([...shown], c);
    if (at >= 0) { put(at, home.me, true); shown = shown.slice(0, at) + home.me + shown.slice(at + 1); setTimeout(() => { if (here()) Sound.play("coin"); }, calm.matches ? 0 : 370); columns.forEach((x) => { x.disabled = true; }); }
    try { await call("coo_drop", { p_col: c }); await Us.after(); } catch (err) { toast(err.message, "cry"); await sync().catch(() => {}); }
    busy = false;
    if (here()) show();
  }
  fourNews = () => { if (here() && !busy) show(); };
  show(true);
}
function four() {
  if (live) { fourShared(); return; }
  const b = [...(book().board ?? ".".repeat(42))];
  if (winOf(b) || !b.includes(".")) b.fill(".");
  const me = player(true), you = player(false), coins = el("div", { className: "coins" }), status = el("p", { className: "turn" });
  status.setAttribute("role", "status");
  const columns = Array.from({ length: 7 }, (_, c) => el("button", { type: "button", ariaLabel: `Column ${c + 1}`, onclick: () => drop(c) }, art("coin-a")));
  const here = stage("quiz fourbox", me.node, el("div", { className: "mid" }, status, el("div", { className: "board" }, coins, el("div", { className: "board-face" }), el("div", { className: "columns" }, ...columns))), you.node);
  let busy = false;
  const count = () => [me, you].forEach((p, k) => { p.points.textContent = plural(book().wins[k], "win"); });
  const put = (at, who, falling) => {
    const coin = art(`coin-${who}`, falling ? "falls" : ""), r = Math.floor(at / 7) + 1;
    coin.style.cssText = `grid-area:${r}/${(at % 7) + 1};--drop:${r}`;
    coin.dataset.at = at;
    coins.append(coin);
  };
  const turn = (mineNow) => {
    busy = !mineNow;
    me.node.classList.toggle("up", mineNow);
    you.node.classList.toggle("up", !mineNow);
    status.textContent = mineNow ? "Your turn" : `${rival()} is thinking…`;
    columns.forEach((c, i) => { c.disabled = !mineNow || fallsTo(b, i) < 0; });
  };
  b.forEach((v, i) => { if (v !== ".") put(i, v); });
  count();
  turn(b.filter((v) => v === "a").length <= b.filter((v) => v === "b").length);
  if (busy) reply();
  async function land(c, who) { // true when the game is over, or you have left
    const at = fallsTo(b, c);
    b[at] = who;
    put(at, who, true);
    note({ board: b.join("") });
    setTimeout(() => { if (here()) Sound.play("coin"); }, calm.matches ? 0 : 370); // as it lands
    await wait(calm.matches ? 0 : 520);
    if (!here()) return true;
    const line = winOf(b), won = who === "a";
    if (!line && b.includes(".")) return false;
    const [w, l] = book().wins, wins = line ? [w + won, l + !won] : [w, l];
    note({ board: null, wins });
    turn(false);
    you.node.classList.remove("up");
    count();
    Talk.game(!line ? "draw" : won ? "win" : "lose");
    status.textContent = !line ? "The board is full" : won ? "Four in a row!" : `${rival()} got four`;
    if (line) { coins.classList.add("over"); for (const i of line) coins.querySelector(`[data-at="${i}"]`).classList.add("won"); }
    await wait(1700);
    if (!here()) return true;
    finish({
      good: Boolean(line) && won, score: `${wins[0]} : ${wins[1]}`, again: "Rematch", replay: four,
      title: !line ? "Nobody wins this one" : won ? "You win!" : `${rival()} wins this one`,
      line: !line ? "Which means you both get to pick dinner." : won ? `${rival()} will want a rematch.` : "Loser pays for the momos. Or plays again.",
    });
    return true;
  }
  async function reply() {
    await wait(calm.matches ? 200 : 650 + Math.random() * 500);
    if (!here()) return;
    if (await land(theirMove(b), "b")) return;
    turn(true);
    const moves = b.filter((v) => v !== ".").length;
    setTimeout(() => { if (here() && !busy && b.filter((v) => v !== ".").length === moves) Talk.game("four.idle"); }, 35000);
  }
  async function drop(c) {
    if (busy || fallsTo(b, c) < 0) return;
    const at = fallsTo(b, c);
    b[at] = "b";
    const saved = Boolean(winOf(b)); // they were about to win here
    b[at] = ".";
    turn(false);
    if (await land(c, "a")) return;
    Talk.game(saved ? "four.block" : "four.think", saved ? 1 : 0.22);
    reply();
  }
}

/* ---------- 4. Momo Snatch ---------- */
const TARGETS = { m: [17, 21, 19, 24], w: [19, 16, 23, 20], o: [16, 20, 22, 18] }; // the score to beat
function momo() {
  const last = live ? Us.their("momo") : null, goal = live ? (last ? Math.max(0, Number(last.score) || 0) : null) : TARGETS[persona()][book().momo % 4], me = player(true), you = player(false), clock = el("i"), count = el("p", { className: "count-in" });
  const pots = Array.from({ length: 9 }, (_, i) => el("button", {
    type: "button", className: "pot", ariaLabel: `Steamer ${i + 1}`,
    onpointerdown: (e) => { e.preventDefault(); snatch(i); }, onclick: (e) => { if (!e.detail) snatch(i); }, // a click with no detail came from the keyboard
  }, art("steamer")));
  const start = button("Start", "btn-dark btn-cta", begin);
  const here = stage("quiz momobox", me.node, el("div", { className: "mid" }, el("div", { className: "timer" }, clock), el("div", { className: "pots" }, ...pots), count, start), you.node);
  const full = new Map();
  let score = 0, on = false;
  const show = () => { me.points.textContent = score; me.node.classList.toggle("up", goal !== null && score > goal); };
  show();
  you.points.textContent = goal ?? "?";
  function snatch(i) {
    const item = full.get(i);
    if (!on || !item) return;
    full.delete(i);
    const gain = { momo: 1, "momo-gold": 3, chilli: -2 }[item.kind];
    score = Math.max(0, score + gain);
    show();
    Sound.play({ 1: "pop", 3: "gold", "-2": "chilli" }[gain]);
    if (gain !== 1) Talk.game(gain > 0 ? "momo.gold" : "momo.chilli", 0.5);
    item.node.className = gain > 0 ? "treat got" : "treat ouch";
    const pop = el("b", { className: gain > 0 ? "plus" : "plus minus", textContent: gain > 0 ? `+${gain}` : `−${-gain}` });
    pots[i].append(pop);
    setTimeout(() => { item.node.remove(); pop.remove(); }, 480);
  }
  function serve(gone) {
    const free = pots.map((_, i) => i).filter((i) => !pots[i].querySelector(".treat"));
    if (free.length < 4) return;
    const i = free[Math.floor(Math.random() * free.length)], r = Math.random(), kind = r < 0.1 ? "momo-gold" : r < 0.29 ? "chilli" : "momo", item = { kind, node: art(kind, "treat") };
    full.set(i, item);
    pots[i].append(item.node);
    setTimeout(() => {
      if (full.get(i) !== item) return;
      full.delete(i);
      item.node.className = "treat left";
      setTimeout(() => item.node.remove(), 200);
    }, kind === "momo-gold" ? 950 : 1350 - gone * 400);
  }
  async function begin() {
    start.remove();
    for (const n of ["3", "2", "1", "Go!"]) {
      const beat = el("span", { textContent: n });
      count.replaceChildren(beat);
      Sound.play(n === "Go!" ? "match" : "tick");
      await wait(n === "Go!" ? 450 : 650);
      if (!here()) return;
    }
    count.replaceChildren();
    on = true;
    const from = performance.now(), total = 20000, gone = () => Math.min(1, (performance.now() - from) / total);
    const tickDown = () => { if (!here() || !on) return; clock.style.scale = `${1 - gone()} 1`; requestAnimationFrame(tickDown); };
    tickDown();
    while (gone() < 1) {
      serve(gone());
      await wait(620 - gone() * 230);
      if (!here()) return;
    }
    on = false;
    clock.style.scale = "0 1";
    await wait(700);
    if (!here()) return;
    if (live) {
      const mine = Us.my("momo") ?? {}, before = Number(mine.best) || 0, best = Math.max(before, score);
      try { await Us.keepIt("momo", "", { score, best, n: (Number(mine.n) || 0) + 1, saw: Number(last?.n) || 0 }); } catch (err) { toast(err.message, "cry"); }
      if (!here()) return;
      finish({
        good: goal === null || score > goal, score: goal === null ? String(score) : `${score} : ${goal}`, replay: momo, again: "Go again",
        title: goal === null ? "That’s the score to beat" : score > goal ? "More momos for you!" : score === goal ? "A perfect tie" : `${rival()} ate more`,
        line: goal === null || score > goal ? `${rival()} will see it and want revenge.` : before && score > before ? `${plural(score, "momo")} is your new best.` : `Your best so far is ${best}. Watch out for the chillies.`,
      });
      return;
    }
    const old = book().best, best = Math.max(old, score), record = old > 0 && score > old;
    note({ momo: book().momo + 1, best });
    Talk.game(score > goal ? "win" : score === goal ? "draw" : "lose");
    finish({
      good: score > goal, score: `${score} : ${goal}`, replay: momo, again: "Go again",
      title: score > goal ? "More momos for you!" : score === goal ? "A perfect tie" : `${rival()} ate more`,
      line: record ? `${plural(score, "momo")} is your new best.` : score > goal ? "Now share them. Those are the rules." : score === goal ? "Split the last one in half." : `Your best so far is ${best}. Watch out for the chillies.`,
    });
  }
  const keys = (e) => { if (!here()) { removeEventListener("keydown", keys); return; } if (/^[1-9]$/.test(e.key) && !e.target.closest?.("input,.writer")) snatch(Number(e.key) - 1); };
  addEventListener("keydown", keys);
}

/* ---------- 5. Doodle Guess ---------- */
const DOODLES = { auto: "an auto", samosa: "a samosa", umbrella: "an umbrella", moon: "the moon", cat: "a cat", mango: "a mango", camera: "a camera", kite: "a kite", icecream: "an ice cream", train: "a train", guitar: "a guitar", chai: "chai" };
const DRAW = ["pigeon", "momo", "house", "tree", "fish", "pizza", "star", "boat", "flower", "cake", "cricket bat", "bicycle", "snail", "ghost", "dog", "rainbow", "banana", "sunflower"];
const CRAYONS = { Black: "#2b2130", Red: "#e0393f", Orange: "#ff8a2b", Yellow: "#ffc61a", Green: "#2f9d66", Blue: "#2f7fd6", Pink: "#ff5f9e", Brown: "#8a5430" };
const mix = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const bare = (key) => DOODLES[key].replace(/^(an?|the) /, "");
function doodle() {
  if (!live) { const keys = Object.keys(DOODLES), shift = { m: 0, w: 4, o: 8 }[persona()], key = keys[(book().doodle * 5 + shift) % keys.length]; guessIt({ name: bare(key), said: DOODLES[key], pic: () => art(`doodle-${key}`, "sketch", `A doodle by ${rival()}`) }); return; }
  const [first] = Us.doodles();
  if (!first) { pickWord(null); return; }
  const [slot, d] = first, name = d.w.toLowerCase().replace(/[^a-z ]/g, "").trim() || "doodle";
  guessIt({ name, said: `a ${name}`, slot, pic: () => el("img", { src: photoUrl(d.p), className: "sketch", alt: `A doodle by ${rival()}`, draggable: false }) });
}
function guessIt(it) { // it: the word, the picture, and for real couples where it is kept
  const { name } = it, answer = name.replace(" ", "").toUpperCase();
  const spare = mix([..."AEIOURSTLNMKPDG"]).slice(0, Math.max(3, 10 - answer.length)), slots = [...answer].map((_, i) => el("span", { className: i === name.indexOf(" ") ? "slot gap" : "slot" }));
  const filled = [], line = el("p", { className: "hint", textContent: `${answer.length} letters${name.includes(" ") ? ", two words" : ""}` }), row = el("div", { className: "slots" }, ...slots), sketch = it.pic();
  line.setAttribute("role", "status");
  const tiles = mix([...answer, ...spare]).map((ch) => el("button", { type: "button", className: "tile", textContent: ch, onclick: (e) => add(e.currentTarget) }));
  const text = (t, onclick) => el("button", { type: "button", className: "text-btn", textContent: t, onclick });
  const title = el("h2", { textContent: `What did ${rival()} draw?` }), tray = el("div", { className: "tiles-in" }, ...tiles), help = el("div", { className: "help-row" }, text("Remove a letter", () => back()), text("Show me the answer", () => reveal(false)));
  const here = stage("studio", el("figure", { className: "paper" }, sketch, el("figcaption", {}, theirFace(), rival())), el("div", { className: "side-of" }, title, line, row, tray, help));
  let over = false;
  const paintSlots = () => slots.forEach((s, i) => { s.textContent = filled[i]?.textContent ?? ""; });
  function back() {
    if (over || filled.length === answer.length) return;
    const t = filled.pop();
    if (t) { t.disabled = false; paintSlots(); }
  }
  async function add(t) {
    if (over || t.disabled || filled.length === answer.length) return;
    t.disabled = true;
    filled.push(t);
    paintSlots();
    if (filled.length < answer.length) return;
    if (filled.map((x) => x.textContent).join("") === answer) { reveal(true); return; }
    row.classList.add("wrong");
    Sound.play("miss");
    Talk.game("doodle.wrong", 0.7);
    line.textContent = "Not quite. Try again.";
    await wait(650);
    if (!here() || over) return;
    row.classList.remove("wrong");
    while (filled.length) filled.pop().disabled = false;
    paintSlots();
  }
  function reveal(right) {
    over = true;
    Sound.play(right ? "match" : "miss");
    Talk.game(right ? "doodle.right" : "doodle.gaveup");
    slots.forEach((s, i) => { s.textContent = answer[i]; });
    row.className = `slots ${right ? "right" : ""}`;
    sketch.style.animation = "none";
    title.textContent = right ? "You got it!" : `It’s ${it.said}`;
    line.textContent = right ? `You can read ${rival()}’s mind. And handwriting.` : "It was a very good try. From both of you.";
    if (it.slot) Us.keepIt("guess", it.slot, { right }).catch(() => {});
    const on = button("Now draw one back", "btn-dark btn-cta", () => pickWord(it));
    tray.replaceWith(on);
    help.remove();
    tell(`${title.textContent} ${name}`);
    on.focus({ preventScroll: true });
  }
  const typing = (e) => {
    if (!here()) { removeEventListener("keydown", typing); return; }
    if ($("how").open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input,.writer")) return; // typing in the chat
    if (e.key === "Backspace") back();
    else if (/^[a-z]$/i.test(e.key)) { const t = tiles.find((x) => !x.disabled && x.textContent === e.key.toUpperCase()); if (t) add(t); }
  };
  addEventListener("keydown", typing);
}
function pickWord(theirs) {
  const words = mix(DRAW).slice(0, 3), mine = live && !theirs ? Object.keys(Us.all("my", "doodle")).filter((slot) => !Us.all("their", "guess")[slot]).length : 0;
  stage("quiz pick-word", el("div", { className: "mid" }, el("h2", { textContent: theirs ? "Your turn to draw" : `Draw something for ${rival()}` }), el("p", { textContent: mine ? `${rival()} still has ${plural(mine, "doodle")} of yours to guess. One more?` : "Pick a word and keep it secret." }),
    el("div", { className: "picks" }, ...words.map((w) => el("button", { type: "button", className: "pick", textContent: w[0].toUpperCase() + w.slice(1), onclick: () => draw(w, theirs) })))));
  $("stage").querySelector(".pick").focus({ preventScroll: true });
}
function draw(name, theirs) {
  const canvas = el("canvas", { width: 800, height: 800, ariaLabel: `Draw ${name} here` }), pen = canvas.getContext("2d"), strokes = [];
  let colour = CRAYONS.Black, size = 12, now = null;
  canvas.setAttribute("role", "img");
  const line = (s) => {
    pen.strokeStyle = pen.fillStyle = s.colour;
    pen.lineWidth = s.size;
    pen.beginPath();
    if (s.p.length < 2) { pen.arc(...s.p[0], s.size / 2, 0, 7); pen.fill(); return; }
    pen.moveTo(...s.p[0]);
    for (let i = 1; i < s.p.length - 1; i++) pen.quadraticCurveTo(...s.p[i], (s.p[i][0] + s.p[i + 1][0]) / 2, (s.p[i][1] + s.p[i + 1][1]) / 2); // smooth corners
    pen.lineTo(...s.p.at(-1));
    pen.stroke();
  };
  const redraw = () => {
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, 800, 800);
    pen.lineCap = pen.lineJoin = "round";
    strokes.forEach(line);
    send.disabled = undo.disabled = clear.disabled = !strokes.length;
  };
  const spot = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 800, ((e.clientY - r.top) / r.height) * 800]; };
  canvas.onpointerdown = (e) => { if (now || e.button) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); now = { id: e.pointerId, colour, size, p: [spot(e)] }; strokes.push(now); redraw(); };
  canvas.onpointermove = (e) => { if (now?.id !== e.pointerId) return; now.p.push(spot(e)); redraw(); };
  canvas.onpointerup = canvas.onpointercancel = (e) => { if (now?.id === e.pointerId) now = null; };
  const tool = (glyph, label, onclick) => el("button", { type: "button", className: "round-btn", ariaLabel: label, title: label, onclick }, icon(glyph));
  const undo = tool("undo-2", "Undo", () => { strokes.pop(); redraw(); }), clear = tool("trash-2", "Clear the page", () => { strokes.length = 0; redraw(); });
  const group = (cls, label, list) => { // a row of choices, the first one chosen
    const all = list.map(([title, css, use], i) => {
      const b = el("button", { type: "button", title, ariaLabel: title, onclick: () => { use(); all.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); } }, el("i"));
      b.style.cssText = css;
      b.setAttribute("aria-pressed", String(!i));
      return b;
    });
    const box = el("div", { className: cls, ariaLabel: label }, ...all);
    box.setAttribute("role", "group");
    return box;
  };
  const send = button(`Send to ${rival()}`, "btn-dark btn-cta", async () => {
    if (!live) { sentDoodle(name, canvas.toDataURL("image/jpeg", 0.85), theirs); return; }
    const small = el("canvas", { width: 520, height: 520 });
    small.getContext("2d").drawImage(canvas, 0, 0, 520, 520);
    const src = small.toDataURL("image/jpeg", 0.8);
    if (await trying(send, (m) => toast(m, "cry"), async () => Us.keepIt("doodle", Date.now().toString(36), { w: name, p: await Us.upload(src) }))) sentDoodle(name, src, theirs);
  });
  stage("studio drawing", el("figure", { className: "paper" }, canvas),
    el("div", { className: "side-of" }, el("h2", {}, el("small", { textContent: "Draw this" }), name),
      group("crayons", "Colours", Object.entries(CRAYONS).map(([t, c]) => [t, `--c:${c}`, () => { colour = c; }])),
      el("div", { className: "tools" }, group("sizes", "Line size", [["Thin", "--s:.5em", () => { size = 12; }], ["Thick", "--s:1.125em", () => { size = 30; }]]), undo, clear), send));
  redraw();
  Talk.game("doodle.draw", 0.8);
}
function sentDoodle(name, src, theirs) {
  if (!live) note({ doodle: book().doodle + 1 });
  const print = (img, who, text) => el("figure", { className: "paper small" }, img, el("figcaption", {}, who, text));
  finish({
    good: true, title: theirs ? "Both straight to the fridge door" : "Straight to the fridge door", again: live ? (Us.doodles().length ? "Guess another" : "Draw another") : "Guess another", replay: doodle,
    line: live ? `${yours().n} gets to guess it the next time they’re here.` : `${yours().n} is guessing your ${name} in the chat.`,
    extra: el("div", { className: "pair-of" }, ...(theirs ? [print(Object.assign(theirs.pic(), { className: "" }), theirFace(), theirs.name)] : []), print(el("img", { src, alt: `Your drawing of ${name}` }), face(home.me), name)),
  });
  $("stage").classList.add("gallery");
  if (!live) Talk.guess(name);
}

/* ---------- 6. Pillow Talk ---------- */
const PILLOW = [
  ["What’s a small thing I do that makes you feel loved?", { m: "You send me the weather in my own city. I have a window. I still love it.", w: "You wait on the call until I’ve locked the door. Every single time.", o: "You remember the names of my friends. Even the ones I’ve only mentioned once." }],
  ["Which day with me would you live again?", { m: "The day we missed the bus and walked home instead. My feet hurt and I didn’t want it to end.", w: "The power cut. Two candles, one plate of Maggi, and nothing to do.", o: "That rainy Sunday when we did absolutely nothing. I think about it all the time." }],
  ["What should our first hour together look like?", { m: "A very long hug, then food, then another hug in case the first one wasn’t enough.", w: "No plans. I just want to sit next to you and not look at a screen.", o: "I want to make you tea in my kitchen and watch you drink it." }],
  ["What are you a little scared to tell me?", { m: "Some nights I act busy because saying I miss you makes it bigger.", w: "That I worry you’ll get used to me not being there.", o: "That I count the days even when I say I’m not counting." }],
  ["When did you know this was serious?", { m: "When something good happened and I was already typing your name.", w: "When I saved you the last piece of barfi. I don’t do that.", o: "When your bad day felt like my bad day." }],
  ["What will our home smell like one day?", { m: "Filter coffee, rain, and whatever you’re cooking badly.", w: "Agarbatti in the morning and garlic at night.", o: "Clean sheets and second dinners." }],
  ["What should I know about your week?", { m: "I was tired, and I smiled more than I felt. Your voice notes helped.", w: "Work was loud. Talking to you was the quiet part.", o: "I felt a bit far from everyone. Less far from you." }],
  ["What have you never thanked me for?", { m: "For staying on call while I did nothing. It wasn’t nothing to me.", w: "For believing I could do this job before I did.", o: "For making this distance feel like something we’re doing together." }],
];
// More questions for real couples, who answer for themselves.
PILLOW.push(...["What do you want to hear from me more often?", "What was your first thought when you met me?", "What’s something you’ve been proud of lately and haven’t told anyone?", "Where do you feel most at home?", "What are you looking forward to, big or small?", "What do I do that always makes you laugh?", "What would you do with one free day and me?", "What’s hard about the distance this week?", "What’s a habit of mine you secretly like?", "What did you almost text me today?", "Which of our fights taught us something?", "What should we promise each other for next year?"].map((q) => [q]));
const answer = (who, t, cls) => el("figure", { className: `answer ${cls}` }, el("div", { className: "face" }, who), el("blockquote", { textContent: t }));
const bothSaid = (i) => [answer(face(home.me), Us.text(Us.my("pillow", String(i))?.t, 280), "mine"), answer(theirFace(), Us.text(Us.their("pillow", String(i))?.t, 280) || `${rival()} hasn’t answered yet. It opens here when they do.`, "theirs")];
function pillowBook() { // everything you two have answered, newest first
  const done = PILLOW.map((_, i) => i).filter((i) => Us.my("pillow", String(i))).reverse(), left = PILLOW.some((_, i) => !Us.my("pillow", String(i)));
  stage("pillowbox waiting-on book", el("h2", { textContent: "What you’ve told each other" }), ...done.map((i) => el("section", { className: "told" }, el("h3", { textContent: PILLOW[i][0] }), el("div", { className: "answers" }, ...bothSaid(i)))),
    el("div", { className: "go-on" }, ...(left ? [button("Next question", "btn-dark", () => pillow(true))] : []), allGames(left ? "btn-light" : "btn-dark")));
}
function pillow(next) {
  const open = PILLOW.map((_, n) => n).filter((n) => live && !Us.my("pillow", String(n))), first = open.find((n) => Us.their("pillow", String(n)) === null) ?? open[0]; // one they have answered comes first
  if (live && (first === undefined || (next !== true && $("stage").classList.contains("book")))) { pillowBook(); return; }
  const i = live ? first : book().pillow % 8, [q, replies] = PILLOW[i], reply = live ? null : replies[persona()], told = live && Object.keys(Us.all("my", "pillow")).length, box = el("textarea", { rows: 4, maxLength: 280, placeholder: "Take your time.", ariaLabel: "Your answer" });
  const form = el("form", { className: "pillow-form" }, box, el("div", { className: "sealed" }, art("letter-moon"), el("p", { textContent: live && Us.their("pillow", String(i)) !== null ? "Your answers open when you’ve both written one." : `${rival()}’s answer opens when you send yours.` }), el("button", { type: "submit", className: "btn btn-dark", textContent: "Send" })));
  const here = stage("pillowbox", art("game-pillow", "cover"), el("h2", { textContent: q }), form, ...(told ? [el("button", { type: "button", className: "text-btn", textContent: "Read our answers", onclick: pillowBook })] : []));
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = box.value.trim();
    if (!text) { box.focus(); return; }
    if (live) {
      if (!await trying(form.querySelector("[type=submit]"), (m) => toast(m, "cry"), () => Us.keepIt("pillow", String(i), { t: text }))) return;
      if (!here()) return;
      const moved = counted(), theirs = Us.their("pillow", String(i));
      form.replaceWith(el("div", { className: "answers" }, ...bothSaid(i)), ...(moved ? [movedLine()] : []), el("div", { className: "go-on" }, button("Another question", "btn-dark", () => pillow(true)), button("Read our answers", "btn-light", pillowBook)));
      $("stage").querySelector(":scope > .text-btn")?.remove();
      Sound.play(theirs ? "message" : "send", 0.6);
      if (theirs) tell(`${rival()} wrote: ${Us.text(theirs.t, 280)}`);
      return;
    }
    const answers = el("div", { className: "answers" }, answer(face(home.me), text, "mine")), on = el("div", { className: "go-on" });
    form.replaceWith(answers, on);
    note({ pillow: i + 1 });
    const moved = counted();
    await wait(calm.matches ? 0 : 900);
    if (!here()) return;
    answers.append(answer(theirFace(), reply, "theirs"));
    Sound.play("message", 0.6);
    tell(`${rival()} wrote: ${reply}`);
    Talk.game("pillow.after");
    if (moved) on.before(movedLine());
    const more = button("Another question", "btn-dark", () => pillow());
    on.append(more, allGames());
    more.focus({ preventScroll: true });
  };
  if (!phone.matches) box.focus({ preventScroll: true });
}
