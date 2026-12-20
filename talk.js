// The demo partner's brain: reads your message, finds the best answer in words.js, types for a moment, then sends it.
// It talks in three places: your messages (dm), the theatre (movie) and beside a game (game). Real partners never use it.
const Talk = (() => {
  const whole = (p) => new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:${p})(?=$|[^\\p{L}\\p{N}])`, "iu");
  const BRIEF = new Set(["k", "yes", "no", "why", "hi", "bro", "baba", "test", "bye", "home", "good", "stopit", "guess", "wow", "nothing"]); // only when the message is short, or they would catch everything
  const ready = (list) => list.map(([id, p, replies, more = {}]) => ({ id, re: whole(BRIEF.has(id) ? p : `(?:${p})s?`), replies, more })); // ghost also finds ghosts
  const BOOK = ready(WORDS), AT_MOVIES = ready(CINEMA_WORDS), AT_GAMES = ready(ARENA_WORDS);
  const FOOD = new Set(["momo", "pizza", "biryani", "sweets", "coffee", "chai"]);
  // Not a joke. These come first, always.
  const CRISIS = /kill (my ?self|me please)|suicid|end (my life|it all)|want(ed)? to die|wanna die|hurt(ing)? my ?self|self.?harm|cut(ting)? my ?self|dont want to (live|be alive)|no reason to live|better off dead/i;
  const DANGER = /(he|she|they|husband|wife|boyfriend|girlfriend|father|partner) (hits?|hit|beats?|abuses?|abused|raped|is hitting|is hurting) me|being (abused|raped|stalked)|(im|i am) not safe/i;

  const who = () => home.about.sex ?? (home.me === "b" ? "w" : "m"); // which demo partner is talking
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  // Deals replies like cards, so nothing repeats until the pile is finished.
  const piles = new Map();
  function deal(id, list, own = []) { // own: lines only this partner would say, which come up sooner
    let pile = piles.get(id);
    if (!pile?.length) { pile = list.map((v) => [Math.random() + (own.includes(v) ? 0.4 : 0), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v); if (pile.length > 1 && pile.at(-1) === piles.get(`${id}:last`)) pile.reverse(); piles.set(id, pile); }
    const one = pile.pop();
    piles.set(`${id}:last`, one);
    return one;
  }
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function fill(text, more = {}) {
    const left = home.d ? Math.floor((home.d - Date.now()) / 86400000) : null, km = distance(mine().c, yours().c), now = new Date();
    const facts = {
      me: mine().n, you: yours().n, mycity: mine().c, city: yours().c, age: demo().age,
      days: left === null ? "too many days" : left > 0 ? plural(left, "day") : "no days at all", km: km ? `${km.toLocaleString("en-IN")} km` : "one street",
      time: now.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }), today: now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }),
      born: home.born ? new Date(`${home.born}T12:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long" }) : "You never told me, which is a red flag", ...more,
    };
    return cap(text.replace(/\{(\w+)\}/g, (all, k) => facts[k] ?? all));
  }

  /* ---------- Reading a message ---------- */
  const tidy = (t) => t.toLowerCase().normalize("NFKC").replace(/[’'`´]/g, "").replace(/([a-z])\1{2,}/g, "$1$1").replace(/\s+/g, " ").trim();
  const NORMAL = /^(hm+|lmao|brb|btw|wtf|omg|idk|tmrw|pls|plz|thx|msg|ngl|smh|tbh|rofl|gpay|html|css|bhk|rsvp|psst|shh+|brr+|grr+|tysm|xoxo|rhythm|nth|dr|mr|mrs|ppt|upi|ipl|rcb|csk|ddlj|srk|dhoni|kkr)$/;
  function smash(w) { // a word only a cat could type
    const t = w.replace(/[^a-z]/g, "");
    if (t.length < 4 || NORMAL.test(t) || /^(ha|he|hi|la|na|ja|lo|bla|aw)+[a-z]?$/.test(t)) return false;
    return !/[aeiouy]/.test(t) || /[bcdfghjklmnpqrstvwxz]{5,}/.test(t) || /[aeiou]{5,}/.test(t) || /q(?!u|$)/.test(t) || /(asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|wert|rtyu|tyui|zxcv|xcvb|cvbn|vbnm|jkl|lkj|fds|dsa|poiu)/.test(t) || /^(.{1,3})\1{2,}$/.test(t) || (t.length > 8 && t.replace(/[^aeiouy]/g, "").length / t.length < 0.2);
  }
  // Little words that real sentences are made of. Three words without any of them is a word salad.
  const GLUE = whole("i|im|you|u|we|he|she|it|they|me|my|your|our|his|her|the|a|an|is|am|are|was|were|be|been|do|does|did|dont|have|has|had|will|would|can|could|should|to|of|in|on|at|for|with|from|and|or|but|not|no|yes|so|if|that|this|there|here|what|who|when|where|why|how|which|just|very|too|lets|let|go|get|got|want|need|like|love|miss|hai|ho|hoon|hu|ka|ki|ke|ko|se|mein|main|kya|nahi|aur|tum|tu|mera|meri|tera|teri|hum|bhi|toh|yaar|ok|okay|please|pls|good|bad|new|all|some|more|one|up|out|now|today|tomorrow|tonight|yesterday");
  const TURN = { i: "you", im: "you’re", me: "you", my: "your", mine: "yours", myself: "yourself", am: "are", you: "me", your: "my", youre: "I’m", yours: "mine", was: "were" };
  const turned = (t) => t.replace(/[?.!,]+$/, "").split(" ").map((w) => TURN[w] ?? w).join(" ");

  /* ---------- Following the conversation ---------- */
  const history = { dm: [], movie: [], game: [] }, asked = {};
  const thread = {}; // the story or question you two are in the middle of (see threads.js)
  const KINDS = BRANCHES.map(([k, p]) => [k, whole(p), new RegExp(`^(?:${p})(?![a-z])`, "i")]);
  const GENERIC = new Set(["lol", "k", "yes", "no", "why", "why2", "wow", "thanks"]); // words that only mean something next to what was said before
  const LOUD = new Set("loveyou missyou hugkiss sad sick angry stress tired hungry sorry bye callme help letsplay letswatch stopit joke photo swear breakup marry".split(" ")); // these are never just an answer
  const EMOJI = [[/[😂🤣😆😹😄😁😅]/u, "lol"], [/[❤😍🥰😘💕💖💗😻🥺😭😢🤗]/u, "aww"], [/[😡🤬👎🙄😒]/u, "no"], [/[👍👌✅🙌]/u, "yes"], [/[🤔❓😳😲]/u, "why"], [/[👋]/u, "hi"]];
  function reaction(s, n) { // is this a laugh, a "why?", a yes, a no...? Longer messages must start with it.
    if (/^[?!\s]+$/.test(s)) return "why";
    for (const [k, inside, start] of KINDS) if (["what", "you", "which", "name", "hi"].includes(k) ? n <= 2 && inside.test(s) : n <= 4 ? inside.test(s) : n <= 12 && (["lol", "aww", "sorry"].includes(k) ? inside.test(s) : ["yes", "no", "why"].includes(k) && start.test(s))) return k;
    return null;
  }
  // Answer inside the thread, and move it one step on.
  function follow(ctx, kind) {
    const { node } = thread[ctx], k = kind === "what" && !node.what ? "why" : kind;
    const plain = !node[k] && ["lol", "why", "aww"].includes(k); // this story has nothing special for it: a general answer, and the question stays open
    let text = plain ? deal(`follow.${k}`, FOLLOW[k]) : deal(`${node.say}${node[k] ? k : "any"}`, node[k] ?? node.any);
    if (node.then && !(plain && k === "why")) { text += `||${node.then.say}`; thread[ctx] = { node: node.then, until: Date.now() + 600000 }; } else if (!plain) delete thread[ctx];
    delete asked[ctx];
    return { id: `story.${k}`, sure: true, text: fill(text) };
  }
  const inThread = (ctx) => Boolean(thread[ctx] && Date.now() < thread[ctx].until);

  // After a message that worried them, the jokes stay away for a while, in every chat.
  let worried = 0;
  const grave = () => Date.now() - worried < 1200000;
  const calm = () => ({ id: "calm", sure: true, text: deal("calm", ["I’m still here, and I’m still not joking. Is there someone near you that you could tell?", "Take your time. You don’t have to be funny or fine right now.", "I’m glad you’re still writing. Tele-MANAS is on 14416, day and night, and they’re kind.", "Whatever you feel is okay to say out loud to someone you trust. Would you call them now?"]) });

  function think(said, ctx) {
    const kabus = Kabus.names(said), raw = kabus.length ? Kabus.strip(said) : said;
    if (kabus.length && !raw) { // only Kabu emojis: answer what they mean
      const one = kabus.at(-1);
      if (grave()) return calm();
      if (inThread(ctx) && thread[ctx].node[Kabus.means(one)]) return follow(ctx, Kabus.means(one));
      return { id: `kabu.${one}`, sure: true, text: fill(deal(`kabu.${one}`, Kabus.replies(one))) };
    }
    const s = tidy(raw), words = s.split(" ").filter(Boolean), short = raw.trim().slice(0, 24), letters = raw.replace(/[^\p{L}]/gu, "");
    const odd = (id, more) => ({ id: `odd.${id}`, sure: true, text: fill(deal(`odd.${id}`, ODD[id]), { raw: short, ...more }) });
    if (CRISIS.test(s)) return { id: "crisis", sure: true, text: "I’m stopping the jokes now. I’m only a demo partner in an app, so I can’t help the way you deserve, but a real person can.||In India you can call Tele-MANAS on 14416, any time, free. Anywhere else, call your local emergency number, or the person you trust most.||Please do it now. You matter a lot more than any of this." };
    if (DANGER.test(s)) return { id: "danger", sure: true, text: "I’m not joking about this one. That isn’t okay, and it isn’t your fault.||I’m only a demo partner, so please reach a real person. In India, call 112 for emergencies or 181, the women’s helpline. Anywhere else, your local emergency number.||If you can, go somewhere safe first and tell someone you trust." };
    if (grave()) return calm();
    if (!s) return odd("dots");
    if (/[\u0900-\u097F]/.test(raw)) return odd("hindi");
    if (/https?:\/\/|www\.|\.com\b/.test(s)) return odd("link");
    const faces = /^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(raw), sums = /\d\s*[+*x×/÷-]\s*\d/.test(s);
    if (inThread(ctx) && !sums && !words.some(smash)) {
      const kind = faces ? EMOJI.find(([re]) => re.test(raw))?.[1] ?? "any" : reaction(s, words.length), topic = BOOK.find((b) => !BRIEF.has(b.id) && !GENERIC.has(b.id) && b.re.test(s)), question = /\?/.test(s) && words.length > 2;
      if (kind) return follow(ctx, kind);
      if (!question && (FOOD.has(topic?.id) || (!topic && thread[ctx].node.food && words.length <= 3))) return follow(ctx, "food");
      if (!topic || (!question && words.length <= 2 && !LOUD.has(topic.id))) return follow(ctx, "any"); // a short answer is an answer, even when it is also a topic
      delete thread[ctx]; // you changed the subject, and so do they
    }
    if (/^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(raw)) return /[❤😍🥰😘💕💖💗😻]/u.test(raw) ? entry(BOOK.find((b) => b.id === "hugkiss"), raw, ctx) : /[😂🤣😆😹]/u.test(raw) ? entry(BOOK.find((b) => b.id === "lol"), raw, ctx) : odd("emoji");
    if (/^[?!\s]+$/.test(s)) return odd("question");
    if (/^[.\s…]+$/.test(s)) return odd("dots");
    const sum = s.match(/(-?\d+(?:\.\d+)?)\s*([+*x×/÷-])\s*(-?\d+(?:\.\d+)?)/);
    if (sum) {
      const [, a, op, b] = sum, x = Number(a), y = Number(b);
      if (/[/÷]/.test(op) && y === 0) return odd("zero");
      return odd("maths", { sum: String(Math.round((op === "+" ? x + y : op === "-" ? x - y : /[/÷]/.test(op) ? x / y : x * y) * 100) / 100) });
    }
    const before = history[ctx].at(-1);
    if (before === s && words.length < 12) return odd("same");
    const smashed = words.filter(smash).length;
    if (smashed && smashed >= words.length / 2) return odd(/^odd.smash/.test(last[ctx] ?? "") ? "smashAgain" : "smash");
    if (/^[\d\s+()-]+$/.test(s) && s !== "143" && s !== "123") return odd("number");

    const plain = s.replace(/([aeiouy])\1+(?![a-z])/g, "$1"), hit = (list) => [s, plain].reduce((got, v) => got ?? list.find((b) => (!BRIEF.has(b.id) || words.length <= 4) && b.re.test(v)), undefined); // youuu is also you
    const here = ctx === "movie" ? hit(AT_MOVIES) : ctx === "game" ? hit(AT_GAMES) : null;
    if (here) return entry(here, raw, ctx);
    const found = hit(BOOK);

    const ask = asked[ctx];
    if (ask && Date.now() < ask.until) {
      const yes = /^(yes|yeah|yep|yup|haan|ha|han|ji|sure|of course|ofc|obviously|i did|i have|done|good|fine|great|better|okay|ok|im good|im fine|all good|not bad)\b/.test(s), no = /^(no|nope|nah|nahi|not (yet|really|good|great)|never|i didnt|havent|worse|bad|no yaar)\b/.test(s);
      const meal = ask.key === "food" && (FOOD.has(found?.id) || (!found && words.length <= 6 && !/\?/.test(s)));
      if (yes || no || meal || (!found && ask.key !== "any" && words.length <= 14) || (ask.key === "better" && !/\?/.test(s) && words.length <= 14)) {
        delete asked[ctx];
        const set = ANSWERS[ask.key] ?? ANSWERS.any, kind = no ? "no" : yes ? "yes" : "any";
        return { id: `answer.${ask.key}.${kind}`, sure: true, text: fill(deal(`answer.${ask.key}.${kind}`, set[kind])) };
      }
    }
    // A laugh, a "why?" or an "ok" is about the last thing they said.
    if (words.length <= 4 && Date.now() - (spoke[ctx] ?? 0) < 300000 && (!found || GENERIC.has(found.id))) {
      const kind = /^(and then|then|then what|phir|aur)\W*$/.test(s) ? "more" : /^(k+|ok(ay)?|hm+|acha|accha|cool|nice|fine|alright|oh+|i see)\W*$/.test(s) ? "ok" : reaction(s, words.length);
      if (FOLLOW[kind] && found?.id !== "thanks") return { id: `follow.${kind}`, sure: true, text: fill(deal(`follow.${kind}`, FOLLOW[kind]), { raw: short.replace(/[.!?]+$/, "") }) };
    }
    const loud = letters.length > 5 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
    if (loud && (!found || Math.random() < 0.35)) return odd("caps");
    if (found) return entry(found, raw, ctx);
    if (words.length > 45) return odd("long");

    // Nothing fits. Work out what kind of sentence it is.
    const back = (id, more) => ({ id: `back.${id}`, sure: false, text: fill(deal(`back.${id}`, FALLBACK[id]), more) });
    const m = s.match(/^(?:i am|im|iam) (.{2,42})$/) ?? null, h = s.match(/^i (?:have|got|ve got) (.{2,42})$/), w = s.match(/^i (?:want|need|would like) (?!to )(.{2,42})$/), to = s.match(/^i (?:want|need|would like|wanna) ?(?:to )?(.{3,42})$/), t = s.match(/^i (?:think|feel like|believe|guess) (?:that )?(.{3,60})$/);
    for (const [id, x] of [["iam", m], ["ihave", h], ["iwant", w], ["ithink", t], ["iwantto", to]]) if (x && !/\?/.test(s)) { const v = turned(x[1]); return back(id, { x: v, X: cap(v) }); }
    const first = words[0].replace(/[^a-z]/g, ""), aux = { can: "can", could: "can", would: "can", do: "do", does: "do", did: "do", are: "are", is: "are", am: "are", was: "are", will: "will", shall: "will" };
    if (FALLBACK[first] && !["ask", "statement"].includes(first) && /^(who|what|when|where|how|which)$/.test(first)) return back(first);
    if (aux[first] && (/\?$/.test(s) || words.length >= 3)) return back(aux[first]);
    if (/\?$/.test(s)) return back("ask");
    if (words.length === 1 && s.length > 3) return odd("oneword");
    if (words.length >= 3 && words.length <= 9 && !GLUE.test(s)) return odd("salad");
    return back("statement");
  }
  function entry(b, raw, ctx) {
    const own = b.more[who()] ?? [], list = [...b.replies, ...own], n = raw.replace(/[^\p{L}]/gu, "").length;
    return { id: b.id, sure: true, act: b.more.act, ask: b.more.ask, text: fill(deal(b.id, list, own), { raw: raw.trim().slice(0, 24).replace(/[.!?]+$/, ""), n, letters: n === 1 ? "letter" : "letters" }) };
  }

  // After answering on a topic they know, they ask you something back. Sometimes a Kabu comes along too.
  function dress(r, ctx) {
    const odds = Math.random();
    if (ctx === "dm" && TAILS[r.id] && !r.text.includes("?") && !r.ask && Date.now() - (tailed[r.id] ?? 0) > 600000) {
      tailed[r.id] = Date.now();
      thread[ctx] = { node: TAILS[r.id], until: Date.now() + 600000 };
      return { ...r, text: `${r.text}||${fill(TAILS[r.id].say)}` };
    }
    if (GARNISH[r.id] && odds < 0.45 && !Kabus.names(r.text).length) return { ...r, text: `${r.text} :${any(GARNISH[r.id].split(" "))}:` };
    return r;
  }
  const tailed = {};

  /* ---------- Remembering ---------- */
  const MINDS = REMEMBER.map(([k, p, asks]) => [k, whole(p), asks]);
  function remember(line) { // "I have a fever" now, "How’s the fever?" later
    const s = tidy(Kabus.strip(line));
    if (/\?|\b(you|your|u|ur)\b|haha|lol/.test(s) || CRISIS.test(s) || DANGER.test(s)) return;
    const hit = MINDS.find(([, re]) => re.test(s));
    if (!hit) return;
    const [k, re] = hit, later = /tomorrow|tmrw|next|kal |monday|week/.test(s) ? 20 : k === "exam" ? 5 : 0;
    home.life.minds = [...home.life.minds.filter((m) => m.k !== k), { k, x: s.match(re)[0].replace(/[^a-z ]/g, "").trim(), at: Date.now() + (later ? later * 3600000 : 180000) }].slice(-8);
    keep();
  }
  // Something you told them a while ago. Returns false if there is nothing to ask about.
  function recall() {
    if (grave()) return true; // not the moment for small talk
    const due = home.life.minds.find((m) => m.at < Date.now()), asks = due && MINDS.find(([k]) => k === due.k)?.[2];
    if (!asks) return false;
    home.life.minds = home.life.minds.filter((m) => m !== due);
    keep();
    delete thread.dm;
    speak("dm", fill(deal(`mind.${due.k}`, asks), { x: due.x })).then(() => { asked.dm = { key: due.k === "sick" || due.k === "sad" ? "better" : "any", until: Date.now() + 300000 }; });
    return true;
  }

  /* ---------- Saying it ---------- */
  const runs = { dm: 0, movie: 0, game: 0 }, chain = {}, waiting = {}, last = {}, spoke = {};
  const PLACES = {
    dm: { open: () => Guestmate.here(), type: (on) => Guestmate.type(on), say: (t) => Guestmate.say(t) },
    movie: { open: () => Movie.seated(), type: (on) => Movie.typing(on), say: (t) => Movie.fromPartner(t) },
    game: { open: () => Boolean(current), type: (on) => Banter.typing(on), say: (t) => Banter.add(false, t) },
  };
  function speak(ctx, text, quick) { // one at a time in each place, with real typing time
    const run = runs[ctx], place = PLACES[ctx], still = () => !live && home && run === runs[ctx] && place.open();
    spoke[ctx] = Date.now();
    if (/(did you eat|have you eaten)/i.test(text)) asked[ctx] = { key: "food", until: Date.now() + 120000 };
    else if (/\?["”]?$/.test(Kabus.strip(text)) && !inThread(ctx)) asked[ctx] = { key: "any", until: Date.now() + 60000 };
    return (chain[ctx] = (chain[ctx] ?? Promise.resolve()).then(async () => {
      for (const part of text.split("||")) {
        if (!still()) return;
        await wait(quick ? 150 : 350 + Math.random() * 500);
        if (!still()) return;
        place.type(true);
        await wait(Math.min(quick ? 1400 : 3400, 450 + Kabus.strip(part).length * (quick ? 14 : 27)));
        place.type(false);
        if (!still()) return;
        place.say(part);
        spoke[ctx] = Date.now();
      }
    }).catch(() => {}));
  }
  function hush(ctx) { runs[ctx]++; clearTimeout(waiting[ctx]?.timer); delete waiting[ctx]; delete asked[ctx]; delete thread[ctx]; chain[ctx] = null; PLACES[ctx].type(false); }

  // You said something. Wait a moment in case you are still typing, then answer the most interesting part.
  function hear(text, ctx = "dm", photos = 0) {
    if (live) return;
    const w = (waiting[ctx] ??= { lines: [], times: [] });
    w.times = [...w.times.filter((t) => Date.now() - t < 9000), Date.now()];
    if (photos && !text) w.photo = true; else w.lines.push(text);
    clearTimeout(w.timer);
    w.timer = setTimeout(() => {
      const lines = w.lines.splice(0), photo = w.photo;
      w.photo = false;
      let best = null;
      const serious = lines.find((l) => CRISIS.test(tidy(l)) || DANGER.test(tidy(l))); // always checked first, in every line
      if (serious || grave()) best = think(serious ?? lines.at(-1) ?? "", ctx);
      else if (w.times.length > 5) best = { id: "odd.fast", text: fill(deal("odd.fast", ODD.fast)) };
      else if (!lines.length && photo) best = { id: "odd.photo", text: fill(deal("odd.photo", ODD.photo)) };
      else for (const line of lines.reverse()) { const r = think(line, ctx); if (!best || (!best.sure && r.sure)) best = r; if (best.sure) break; }
      for (const line of lines) history[ctx].push(tidy(Kabus.strip(line) || line));
      history[ctx].splice(0, Math.max(0, history[ctx].length - 6));
      if (!best) return;
      if (best.id === "crisis" || best.id === "danger") { worried = Date.now(); delete thread[ctx]; } else if (!grave()) { best = dress(best, ctx); for (const line of lines) if (ctx === "dm") remember(line); }
      last[ctx] = best.id;
      speak(ctx, best.text, ctx === "game").then(() => { if (best.ask) asked[ctx] = { key: best.ask, until: Date.now() + 120000 }; if (ctx === "dm" && best.act) act(best.act, lines.join(" ").toLowerCase()); });
    }, ctx === "game" ? 500 : 900 + Math.random() * 600);
  }

  // Some answers do something: send a photo, or open an invite to a game or a film.
  const PHOTOS = { m: ["kaapi", "sea", "dog"], w: ["street", "books", "vadapav"], o: ["sunset", "plant", "momos"] };
  const GAME_WORDS = { four: /four|connect/, momo: /momo/, doodle: /doodle|draw/, brain: /brain/, likely: /likely/, pillow: /pillow/ };
  async function act(kind, said) {
    const run = runs.dm;
    await wait(900);
    if (run !== runs.dm || live) return;
    if (kind === "photo") { Guestmate.say("", deal("photos", PHOTOS[who()])); return; }
    if (current || $("theatre").open) return;
    if (kind === "maybegame" && Math.random() < 0.4) return;
    if (kind === "movie") { const f = Movie.films.find((x) => x[1].length > 3 && said.includes(x[1].toLowerCase())) ?? any(Movie.films.slice(0, 8)); Notes.movie({ id: f[0], title: f[1] }, () => Movie.start({ id: f[0], title: f[1] }), undefined, 20000); return; }
    const named = Object.keys(GAME_WORDS).find((g) => GAME_WORDS[g].test(said));
    Notes.game(named ?? any(Object.keys(GAMES)));
  }

  /* ---------- Talking without being asked ---------- */
  function remark(ctx, id, list, chance = 1) { // skip it if they only just spoke
    if (live || grave() || Math.random() > chance || (chance < 1 && Date.now() - (spoke[ctx] ?? 0) < 6000)) return;
    speak(ctx, fill(deal(id, list)), true);
  }
  function starter() { // first anything they remember, then a story they haven’t told you yet
    if (recall()) return;
    const mine = STORIES.filter((t) => !t.by || t.by === who()), fresh = mine.filter((t) => !home.life.told.includes(STORIES.indexOf(t)));
    const one = any(fresh.filter((t) => t.by).length && Math.random() < 0.4 ? fresh.filter((t) => t.by) : fresh.length ? fresh : mine);
    home.life.told = [...(fresh.length ? home.life.told : []), STORIES.indexOf(one)];
    keep();
    const run = runs.dm;
    speak("dm", fill(one.say)).then(() => { if (run === runs.dm) thread.dm = { node: one, until: Date.now() + 1800000 }; });
  }
  const greeted = () => { thread.dm = { node: { say: "hello", ...GREET[who()] }, until: Date.now() + 1800000 }; };
  const movie = (event, chance, shelf) => remark("movie", `cinema.${event}`, event === "during" ? [...CINEMA.during, ...(CINEMA[shelf] ?? [])] : CINEMA[event], chance);
  const after = () => remark("dm", "cinema.end", CINEMA.end);
  function game(event, chance) {
    const list = event === "start" ? [...ARENA.start.any, ...ARENA.start[current], ...ARENA.start[current]] : ARENA[event];
    remark("game", `arena.${event}${event === "start" ? current : ""}`, list, chance);
  }
  // They try to guess your doodle, badly, then get it.
  function guess(name) {
    const wrong = mix(["a potato", "a sad potato", "my uncle", "a map of Kerala", "a broken umbrella", "an angry samosa", "a chair? A chair with feelings", "a cloud that gave up", "your handwriting", "a very tired octopus"]);
    speak("game", `Okay let me see. Is it ${wrong[0]}?||Wait wait. ${cap(wrong[1])}?||OH. It’s a ${name}! ${any(["I’m framing it", "Ten out of ten. I’d steal it from a museum", "How did I not see that. (I know how)", "That’s the best worst drawing I’ve ever seen"])}`, true);
  }
  return { hear, think, hush, starter, recall, greeted, movie, after, game, guess };
})();

/* ---------- The chat beside a game ---------- */
const Banter = (() => {
  const chats = {};
  let id = null;
  const wide = () => $("arena").clientWidth >= 980;
  const shown = () => (wide() ? !$("arena").classList.contains("no-banter") : $("arena").classList.contains("chat-open"));
  function paint() {
    Movie.fillChat($("banter-chat"), chats[id] ?? []);
    $("banter-empty").hidden = Boolean(chats[id]?.length);
  }
  function open(game) {
    Talk.hush("game"); // nothing left over from the last game
    id = game;
    chats[id] ??= [];
    const you = yours().n, alone = live && !Movie.online();
    $("banter-text").disabled = alone;
    $("banter-text").placeholder = alone ? `${you} isn’t on Coo right now` : `Message ${you}`;
    $("banter-empty").textContent = `Say something to ${you}. Trash talk is welcome.`;
    $("arena").classList.remove("chat-open");
    typing(false);
    paint();
    look();
  }
  function close() { Talk.hush("game"); $("banter-peek").hidden = true; id = null; }
  function add(me, text) {
    if (!id) return;
    chats[id] = [...chats[id], { me, t: text, at: Date.now() }].slice(-80);
    paint();
    Sound.play(me ? "send" : "react", me ? 0.8 : 0.5);
    if (!me && !shown()) peek(text);
  }
  let timer = 0;
  function peek(text) { // the chat is closed: show the line for a moment at the bottom
    $("banter-news").classList.add("news");
    $("banter-peek").replaceChildren(el("span", { className: "peek-face" }, face(other(home.me))), el("span", {}, ...Kabus.rich(text)));
    $("banter-peek").hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { $("banter-peek").hidden = true; }, 2200 + text.length * 45);
  }
  function typing(on) { $("banter-typing").hidden = !on; if (on) $("banter-chat").scrollTop = $("banter-chat").scrollHeight; }
  function look() {
    const on = shown();
    $("banter-news").setAttribute("aria-pressed", String(on));
    $("banter-news").title = $("banter-news").ariaLabel = on ? "Hide the chat" : "Show the chat";
    if (on) { $("banter-news").classList.remove("news"); $("banter-peek").hidden = true; paint(); }
  }
  function toggle() {
    const on = shown();
    if (wide()) $("arena").classList.toggle("no-banter", on); else $("arena").classList.toggle("chat-open", !on);
    look();
    if (!on && !phone.matches) $("banter-text").focus();
  }
  function init() {
    $("banter-news").onclick = $("banter-peek").onclick = $("banter-hide").onclick = toggle;
    $("banter-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if ($("banter-text").disabled || !id) return;
      const text = ($("banter-text").value.trim() + Kabus.take(e.target)).trim();
      $("banter-text").focus();
      if (!text) return;
      $("banter-text").value = "";
      add(true, text);
      if (live) Movie.say(text); else Talk.hear(text, "game");
    });
  }
  return { init, open, close, add, typing };
})();
