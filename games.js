// Play: a grid of six games, a "?" that explains each one, and the games themselves.
// Guests play with their demo partner. Same Brain is shared by real couples; Kabu fills in for the others.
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
    name: "Pillow Talk", kind: "Play together", tone: "#b8c7ea", start: () => pillow(),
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
const persona = () => (live ? "k" : home.about.sex ?? (home.me === "b" ? "w" : "m"));
const rival = () => (live ? "Kabu" : yours().n); // who answers in the games a couple can't share yet
const theirFace = (partner) => {
  if (!live || partner) return face(other(home.me));
  const round = el("span", { className: "round" }, el("img", { src: "./assets/art/kabu-hug.webp", alt: "Kabu", width: 560, height: 560 }));
  round.style.setProperty("--tone", "#ffe3b3");
  return round;
};
const art = (name, cls = "", alt = "") => el("img", { src: `./assets/art/${name}.webp`, className: cls, alt, draggable: false });
const tell = (text) => { $("live").textContent = text; };

/* ---------- The grid ---------- */
function paintPlay() {
  $("lobby-title").textContent = `Play with ${yours().n}`;
  $("deck").replaceChildren(...Object.entries(GAMES).map(([id, g]) => {
    const card = el("article", { className: `card game-card${g.bleed ? " bleed" : ""}` },
      art(`game-${id}`),
      el("button", { type: "button", className: "ask", textContent: "?", ariaLabel: `How to play ${g.name}`, onclick: () => explain(id) }),
      el("div", { className: "game-foot" }, el("div", {}, el("h2", { textContent: g.name }), el("p", { textContent: g.kind })),
        el("button", { type: "button", className: "play-go", textContent: "Play", ariaLabel: `Play ${g.name}`, onclick: () => openGame(id) })));
    card.style.setProperty("--tone", g.tone);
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
  $("how-kabu").hidden = !live || id === "brain";
  $("how-kabu").textContent = `For now, Kabu plays in ${yours().n}’s place.`;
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
  if (live && id === "brain") Movie.waiting(id); // the one game real couples share so far
}
function closeGame() {
  if (!current) return;
  Banter.close();
  current = null;
  run++;
  $("stage").replaceChildren();
  $("arena").hidden = true;
  $("lobby").hidden = false;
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
function player(me, partner) {
  const says = el("p", { className: "says", hidden: true }), points = el("strong", { className: "points" });
  const node = el("div", { className: `player ${me ? "me" : "you"}` }, says, el("div", { className: "face" }, me ? face(home.me) : theirFace(partner)), el("p", { className: "who", textContent: me ? mine().n : partner ? yours().n : rival() }), points);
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
  if (!live) { round = book().brain % ROUNDS.length; brainAsk(0, []); return; }
  const all = ROUNDS.map((_, r) => tally(r)), at = all.findIndex((t) => t.left.length);
  if (at >= 0) round = at;
  if (at === 0) { brainAsk(all[0].left[0], []); return; }
  const lines = all.flatMap((t, r) => (t.left.length ? [] : [el("span", { textContent: `Round ${r + 1}: ${t.both === 5 ? `${t.score}/5` : `waiting for ${yours().n}`}` })]));
  stage("ending waiting-on", art("kabu-hug", "cheer"), el("div", {}, el("h2", { textContent: at < 0 ? "You’ve answered every question" : "Ready for another round?" }), el("p", { className: "tally" }, ...lines),
    el("div", { className: "go-on" }, ...(at < 0 ? [] : [button(`Play round ${at + 1}`, "btn-dark", () => brainAsk(all[at].left[0], []))]), allGames(at < 0 ? "btn-dark" : "btn-light"))));
}
function brainNews() { if (current === "brain" && $("stage").classList.contains("waiting-on")) brain(); }
function brainAsk(i, marks) {
  const [q, options] = ROUNDS[round][i], me = player(true), you = player(false, true), next = el("div", { className: "next" });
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
];
// Who each partner votes for: y is you, m is themself.
const VOTES = { m: ["ymymmyy", "mmymmyy", "mymymmy"], w: ["myymymm", "ymmyymy", "ymmyymm"], o: ["yymymym", "ymyymmy", "myyymmy"], k: ["yymyymy", "yymyymy", "yyymymy"] };
function likely(i = 0, marks = [], given = []) {
  const r = book().likely % LIKELY.length, me = home.me, theyPickMe = VOTES[persona()][r][i] === "y", next = el("div", { className: "next" });
  const name = (isMe) => (isMe ? mine() : yours()).n;
  const vote = (isMe) => el("button", { type: "button", className: "vote", ariaLabel: name(isMe), onclick: () => choose(isMe) }, el("span", { className: "face" }, face(isMe ? me : other(me))), el("strong", { textContent: name(isMe) }), el("span", { className: "chips-in" }));
  const both = [vote(true), vote(false)], chip = (isMe, who, cls) => both[isMe ? 0 : 1].lastChild.append(el("em", { className: cls, textContent: who }));
  const here = stage("likely", dots(marks, 7), el("h2", {}, el("small", { textContent: "Who’s more likely to…" }), `${LIKELY[r][i]}?`), el("div", { className: "votes" }, ...both), next);
  async function choose(isMe) {
    both.forEach((b) => { b.disabled = true; });
    both[isMe ? 0 : 1].classList.add("picked");
    chip(isMe, "You", "mine");
    await wait(calm.matches ? 0 : 750);
    if (!here()) return;
    chip(theyPickMe, rival(), "theirs");
    Talk.game(isMe ? "likely.me" : "likely.them", 0.5);
    Sound.play(isMe === theyPickMe ? "match" : "miss");
    const match = isMe === theyPickMe, line = match ? `You both said ${name(isMe)}` : "You two need to talk about this", all = [...marks, match], votes = [...given, isMe];
    const on = button(i < 6 ? "Next" : "See how it went", "btn-dark", () => (i < 6 ? likely(i + 1, all, votes) : end(all, votes)));
    next.append(el("p", { textContent: line }), on);
    tell(line);
    on.focus({ preventScroll: true });
  }
  function end(all, votes) {
    const agreed = all.filter(Boolean).length, forMe = votes.filter(Boolean).length;
    note({ likely: r + 1 });
    Talk.game("after");
    finish({
      good: agreed >= 4, score: `${agreed}/7`, again: "Play another round", replay: () => likely(),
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
function four() {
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
const TARGETS = { m: [17, 21, 19, 24], w: [19, 16, 23, 20], o: [16, 20, 22, 18], k: [12, 17, 15, 21] }; // the score to beat
function momo() {
  const goal = TARGETS[persona()][book().momo % 4], me = player(true), you = player(false), clock = el("i"), count = el("p", { className: "count-in" });
  const pots = Array.from({ length: 9 }, (_, i) => el("button", {
    type: "button", className: "pot", ariaLabel: `Steamer ${i + 1}`,
    onpointerdown: (e) => { e.preventDefault(); snatch(i); }, onclick: (e) => { if (!e.detail) snatch(i); }, // a click with no detail came from the keyboard
  }, art("steamer")));
  const start = button("Start", "btn-dark btn-cta", begin);
  const here = stage("quiz momobox", me.node, el("div", { className: "mid" }, el("div", { className: "timer" }, clock), el("div", { className: "pots" }, ...pots), count, start), you.node);
  const full = new Map();
  let score = 0, on = false;
  const show = () => { me.points.textContent = score; me.node.classList.toggle("up", score > goal); };
  show();
  you.points.textContent = goal;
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
    const old = book().best, best = Math.max(old, score), record = old > 0 && score > old;
    note({ momo: book().momo + 1, best });
    Talk.game(score > goal ? "win" : score === goal ? "draw" : "lose");
    finish({
      good: score > goal, score: `${score} : ${goal}`, replay: momo, again: "Go again",
      title: score > goal ? "More momos for you!" : score === goal ? "A perfect tie" : `${rival()} ate more`,
      line: record ? `${plural(score, "momo")} is your new best.` : score > goal ? "Now share them. Those are the rules." : score === goal ? "Split the last one in half." : `Your best so far is ${best}. Watch out for the chillies.`,
    });
  }
  const keys = (e) => { if (!here()) { removeEventListener("keydown", keys); return; } if (/^[1-9]$/.test(e.key) && !e.target.closest?.("input")) snatch(Number(e.key) - 1); };
  addEventListener("keydown", keys);
}

/* ---------- 5. Doodle Guess ---------- */
const DOODLES = { auto: "an auto", samosa: "a samosa", umbrella: "an umbrella", moon: "the moon", cat: "a cat", mango: "a mango", camera: "a camera", kite: "a kite", icecream: "an ice cream", train: "a train", guitar: "a guitar", chai: "chai" };
const DRAW = ["pigeon", "momo", "house", "tree", "fish", "pizza", "star", "boat", "flower", "cake", "cricket bat", "bicycle", "snail", "ghost", "dog", "rainbow", "banana", "sunflower"];
const CRAYONS = { Black: "#2b2130", Red: "#e0393f", Orange: "#ff8a2b", Yellow: "#ffc61a", Green: "#2f9d66", Blue: "#2f7fd6", Pink: "#ff5f9e", Brown: "#8a5430" };
const mix = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const bare = (key) => DOODLES[key].replace(/^(an?|the) /, "");
function doodle() {
  const keys = Object.keys(DOODLES), shift = { m: 0, w: 4, o: 8, k: 2 }[persona()], key = keys[(book().doodle * 5 + shift) % keys.length], name = bare(key), answer = name.replace(" ", "").toUpperCase();
  const spare = mix([..."AEIOURSTLNMKPDG"]).slice(0, Math.max(3, 10 - answer.length)), slots = [...answer].map((_, i) => el("span", { className: i === name.indexOf(" ") ? "slot gap" : "slot" }));
  const filled = [], line = el("p", { className: "hint", textContent: `${answer.length} letters${name.includes(" ") ? ", two words" : ""}` }), row = el("div", { className: "slots" }, ...slots), sketch = art(`doodle-${key}`, "sketch", `A doodle by ${rival()}`);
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
    title.textContent = right ? "You got it!" : `It’s ${DOODLES[key]}`;
    line.textContent = right ? `You can read ${rival()}’s mind. And handwriting.` : "It was a very good try. From both of you.";
    const on = button("Now draw one back", "btn-dark btn-cta", () => pickWord(key));
    tray.replaceWith(on);
    help.remove();
    tell(`${title.textContent} ${name}`);
    on.focus({ preventScroll: true });
  }
  const typing = (e) => {
    if (!here()) { removeEventListener("keydown", typing); return; }
    if ($("how").open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input")) return; // typing in the chat
    if (e.key === "Backspace") back();
    else if (/^[a-z]$/i.test(e.key)) { const t = tiles.find((x) => !x.disabled && x.textContent === e.key.toUpperCase()); if (t) add(t); }
  };
  addEventListener("keydown", typing);
}
function pickWord(theirs) {
  const words = mix(DRAW).slice(0, 3);
  stage("quiz pick-word", el("div", { className: "mid" }, el("h2", { textContent: "Your turn to draw" }), el("p", { textContent: "Pick a word and keep it secret." }),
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
  const send = button(`Send to ${rival()}`, "btn-dark btn-cta", () => sentDoodle(name, canvas.toDataURL("image/jpeg", 0.85), theirs));
  stage("studio drawing", el("figure", { className: "paper" }, canvas),
    el("div", { className: "side-of" }, el("h2", {}, el("small", { textContent: "Draw this" }), name),
      group("crayons", "Colours", Object.entries(CRAYONS).map(([t, c]) => [t, `--c:${c}`, () => { colour = c; }])),
      el("div", { className: "tools" }, group("sizes", "Line size", [["Thin", "--s:.5em", () => { size = 12; }], ["Thick", "--s:1.125em", () => { size = 30; }]]), undo, clear), send));
  redraw();
  Talk.game("doodle.draw", 0.8);
}
function sentDoodle(name, src, theirs) {
  note({ doodle: book().doodle + 1 });
  const print = (img, who, text) => el("figure", { className: "paper small" }, img, el("figcaption", {}, who, text));
  finish({
    good: true, title: "Both straight to the fridge door", again: "Guess another", replay: doodle,
    line: live ? `Kabu loves your ${name}. He’s keeping it.` : `${yours().n} is guessing your ${name} in the chat.`,
    extra: el("div", { className: "pair-of" }, print(art(`doodle-${theirs}`), theirFace(), bare(theirs)), print(el("img", { src, alt: `Your drawing of ${name}` }), face(home.me), name)),
  });
  $("stage").classList.add("gallery");
  if (!live) Talk.guess(name);
}

/* ---------- 6. Pillow Talk ---------- */
const PILLOW = [
  ["What’s a small thing I do that makes you feel loved?", { m: "You send me the weather in my own city. I have a window. I still love it.", w: "You wait on the call until I’ve locked the door. Every single time.", o: "You remember the names of my friends. Even the ones I’ve only mentioned once.", k: "You hide notes in my envelope. It makes my bag feel important." }],
  ["Which day with me would you live again?", { m: "The day we missed the bus and walked home instead. My feet hurt and I didn’t want it to end.", w: "The power cut. Two candles, one plate of Maggi, and nothing to do.", o: "That rainy Sunday when we did absolutely nothing. I think about it all the time.", k: "Any day I land at your window. You always look up." }],
  ["What should our first hour together look like?", { m: "A very long hug, then food, then another hug in case the first one wasn’t enough.", w: "No plans. I just want to sit next to you and not look at a screen.", o: "I want to make you tea in my kitchen and watch you drink it.", k: "You two hugging. Me on the luggage, guarding the snacks." }],
  ["What are you a little scared to tell me?", { m: "Some nights I act busy because saying I miss you makes it bigger.", w: "That I worry you’ll get used to me not being there.", o: "That I count the days even when I say I’m not counting.", k: "I once took the long way because the sunset was nice. Sorry about the wait." }],
  ["When did you know this was serious?", { m: "When something good happened and I was already typing your name.", w: "When I saved you the last piece of barfi. I don’t do that.", o: "When your bad day felt like my bad day.", k: "When you two stopped saying goodbye and started saying goodnight." }],
  ["What will our home smell like one day?", { m: "Filter coffee, rain, and whatever you’re cooking badly.", w: "Agarbatti in the morning and garlic at night.", o: "Clean sheets and second dinners.", k: "Sunflower seeds. I’m told this is a personal preference." }],
  ["What should I know about your week?", { m: "I was tired, and I smiled more than I felt. Your voice notes helped.", w: "Work was loud. Talking to you was the quiet part.", o: "I felt a bit far from everyone. Less far from you.", k: "I flew over a lot of traffic. Everyone looked like they wanted to be home." }],
  ["What have you never thanked me for?", { m: "For staying on call while I did nothing. It wasn’t nothing to me.", w: "For believing I could do this job before I did.", o: "For making this distance feel like something we’re doing together.", k: "For the crumbs. All of them." }],
];
function pillow() {
  const i = book().pillow % PILLOW.length, [q, replies] = PILLOW[i], reply = replies[persona()], box = el("textarea", { rows: 4, maxLength: 280, placeholder: "Take your time.", ariaLabel: "Your answer" });
  const form = el("form", { className: "pillow-form" }, box, el("div", { className: "sealed" }, art("letter-moon"), el("p", { textContent: `${rival()}’s answer opens when you send yours.` }), el("button", { type: "submit", className: "btn btn-dark", textContent: "Send" })));
  const here = stage("pillowbox", art("game-pillow", "cover"), el("h2", { textContent: q }), form);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = box.value.trim();
    if (!text) { box.focus(); return; }
    const said = (who, t, cls) => el("figure", { className: `answer ${cls}` }, el("div", { className: "face" }, who), el("blockquote", { textContent: t }));
    const answers = el("div", { className: "answers" }, said(face(home.me), text, "mine")), on = el("div", { className: "go-on" });
    form.replaceWith(answers, on);
    note({ pillow: i + 1 });
    const moved = counted();
    await wait(calm.matches ? 0 : 900);
    if (!here()) return;
    answers.append(said(theirFace(), reply, "theirs"));
    Sound.play("message", 0.6);
    tell(`${rival()} wrote: ${reply}`);
    Talk.game("pillow.after");
    if (moved) on.before(movedLine());
    const more = button("Another question", "btn-dark", pillow);
    on.append(more, allGames());
    more.focus({ preventScroll: true });
  };
  if (!phone.matches) box.focus({ preventScroll: true });
}
