// Movie Night: pick a film, meet in the theatre (a pop-up), and it starts once you are both there.
// YouTube plays inside Coo. Anything else (Netflix, Hotstar) is watched on your own screens, started by a shared 3-2-1.
// Two signed-in partners stay in step over a private live channel. Each night has its own chat, kept as a card in Messages.
const Movie = (() => {
  const KEY = "coo.movies.v1", NIGHTS = "coo.nights.v1";
  // Full films on their distributors' own YouTube channels, all allowed to play on other sites (checked 20 December 2026).
  // The first ones play nearly everywhere in the world. id, name, minutes, language, one line, shelf, and the thumbnail if it isn't the usual one.
  const FILMS = [
    ["PallwQjIh_4", "They Came Together", 81, "English", "Paul Rudd falls for Amy Poehler", "english"],
    ["jf2gOSORoqU", "Jab We Met", 138, "Hindi", "One missed train changes it all", "hindi"],
    ["VhGNhwOtbVs", "Charade", 113, "English", "Audrey Hepburn and Cary Grant", "golden"],
    ["TYh8zKqhL3I", "Love on the Air", 84, "English", "Rival radio hosts, one shared show", "english"],
    ["DrTr1p3wbbc", "Love Aaj Kal", 123, "Hindi", "Love then, and love now", "hindi"],
    ["ddgwpTjzJQQ", "Pride & Prejudice", 103, "English", "Elizabeth and Darcy, modern day", "english"],
    ["g1rOx_RtkeA", "All Roads Lead to Rome", 90, "English", "Sarah Jessica Parker in Italy", "english"],
    ["im5knq-1HTM", "Break Ke Baad", 107, "Hindi", "They try long distance too", "hindi"],
    ["u8nRmYj3GTQ", "Royal Wedding", 92, "English", "Fred Astaire dances on the ceiling", "golden"],
    ["AQPOi5rNDm0", "Love Switch", 87, "English", "A married couple swap bodies", "english"],
    ["KCYpCxj0-RQ", "Tanu Weds Manu", 114, "Hindi", "He’s calm. She’s a hurricane", "hindi"],
    ["KusRlVtB04I", "Love Affair", 87, "English", "They promise to meet in six months", "golden"],
    ["E21hRISkLBA", "His Girl Friday", 91, "English", "She’s leaving. He has a plan", "golden"],
    ["KneQWnx9lU8", "Yes Boss", 157, "Hindi", "In love with the boss’s crush", "classic"],
    ["LbR5X_kItWQ", "The Last Time I Saw Paris", 114, "English", "Elizabeth Taylor in love in Paris", "golden", "hqdefault"],
    ["atmeFf-qcHY", "Ki & Ka", 117, "Hindi", "She works. He runs the home", "hindi"],
    ["o5x6t68xVVE", "Teri Meri Kahaani", 112, "Hindi", "One couple, three lifetimes", "hindi"],
    ["tA4mZvL9XEs", "Penny Serenade", 119, "English", "A love story told in records", "golden"],
    ["g37lVkB6OFM", "Chhoti Si Baat", 118, "Hindi", "A shy man takes lessons in love", "classic"],
    ["25tTCL8Z8h8", "My Man Godfrey", 93, "English", "An heiress falls for her butler", "golden"],
    ["XBV0ZIquXYg", "14 Phere", 111, "Hindi", "Two weddings, one very big lie", "hindi", "sddefault"],
    ["ktTh_YS1Tl0", "Raju Ban Gaya Gentleman", 147, "Hindi", "Big dreams and first love", "classic"],
  ];
  const SHELVES = { all: "All", english: "English", hindi: "Bollywood", classic: "Bollywood classics", golden: "Hollywood classics" };
  const REACTIONS = { laugh: "Laughing", love: "In love", cry: "Crying", shock: "Shocked", hide: "Scared", sleep: "Falling asleep" };
  const ENOUGH = 300; // seconds watched before a film counts for Kabu
  const art = (name, cls = "") => el("img", { src: `./assets/art/${name}.webp`, alt: "", className: cls, draggable: false });
  const time = (s) => { const t = Math.max(0, Math.floor(s)), h = Math.floor(t / 3600), two = (n) => String(n).padStart(2, "0"); return `${h ? `${h}:` : ""}${h ? two(Math.floor(t / 60) % 60) : Math.floor(t / 60)}:${two(t % 60)}`; };
  const length = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`);
  const isId = (id) => /^[\w-]{11}$/.test(id ?? "");

  /* ---------- What you have watched, and each night's chat ---------- */
  const list = (key) => { const v = read(key); return Array.isArray(v) ? v : []; };
  const forget = () => { for (const k of [KEY, NIGHTS]) try { localStorage.removeItem(k); } catch { /* nothing saved */ } };
  function cleanNight(n) { // saved nights come from storage or from your partner, so check every part
    if (!n || typeof n.id !== "string" || typeof n.title !== "string") return null;
    const chat = (Array.isArray(n.chat) ? n.chat : []).filter((m) => typeof m?.t === "string" && m.t).slice(-300).map((m) => ({ me: m.me === true, t: m.t.slice(0, 300), at: Number(m.at) || 0 }));
    return { id: n.id.slice(0, 40), film: isId(n.film) ? n.film : null, title: n.title.slice(0, 140), mins: Math.max(0, Math.floor(Number(n.mins) || 0)), chat };
  }
  const nights = () => list(NIGHTS).map((m) => ({ me: true, t: "", at: Number(m?.at) || 0, night: cleanNight(m?.night) })).filter((m) => m.night);
  function saveNight() { // the chat closes and becomes one card in Messages
    if (!night || night.saved === night.chat.length + watched) return;
    if (!night.chat.length && watched < 20) return;
    night.saved = night.chat.length + watched;
    const entry = { me: true, t: "", at: Date.now(), night: cleanNight({ ...night, film: film.id, title: film.title || "A film on your own screens", mins: Math.round(watched / 60) }) };
    if (live) write(NIGHTS, [...list(NIGHTS).filter((m) => m?.night?.id !== night.id), entry].slice(-30));
    else { home.life.chat = [...home.life.chat.filter((m) => m.night?.id !== night.id), entry].slice(-100); keep(); }
    paintTalk();
  }
  function nightCard(m) { // the card inside Messages
    const n = m.night, b = el("button", { type: "button", className: "night-card", onclick: () => showNight(m) },
      el("span", { className: "night-pic" }, n.film ? el("img", { src: `https://i.ytimg.com/vi/${n.film}/mqdefault.jpg`, alt: "" }) : art("movie-ticket", "stub")),
      el("span", { className: "night-words" }, el("small", { textContent: `Movie night with ${yours().n}` }), el("strong", { textContent: n.title }), el("span", { textContent: n.chat.length ? `Read our chat (${plural(n.chat.length, "message")})` : "No chat this time" })),
      art("movie-ticket", "night-stub"));
    return b;
  }
  function showNight(m) {
    const n = m.night;
    $("night-title").textContent = n.title;
    $("night-when").textContent = `Movie night with ${yours().n}, ${new Date(m.at).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}`;
    fillChat($("night-chat"), n.chat, true);
    $("night-empty").hidden = n.chat.length > 0;
    $("night-box").showModal();
    $("night-chat").scrollTop = 0;
  }
  function fillChat(box, chat, times) {
    box.replaceChildren(...chat.map((m, i) => {
      const li = el("li", { className: `${m.me ? "me" : "them"}${chat[i + 1]?.me === m.me ? "" : " last"}${Kabus.only(m.t) ? " kabu-big" : ""}` }, el("p", {}, ...Kabus.rich(m.t)));
      if (times && m.at) li.firstChild.append(el("time", { textContent: clock(m.at) }));
      return li;
    }));
    box.scrollTop = box.scrollHeight;
  }

  /* ---------- The lobby ---------- */
  let shelf = "all";
  function paint() {
    $("movie-title").textContent = `Movie night with ${yours().n}`;
    const done = new Set(list(KEY).map((f) => f?.id));
    $("films").replaceChildren(...FILMS.filter((f) => shelf === "all" || f[5] === shelf).map(([id, name, min, lang, line, , pic = "maxresdefault"]) => {
      return el("button", { type: "button", className: "film", onclick: () => open({ id, title: name }) },
        el("span", { className: "poster" }, el("img", { src: `https://i.ytimg.com/vi/${id}/${pic}.jpg`, alt: "", loading: "lazy" }), el("em", { textContent: done.has(id) ? "Watched together" : length(min) })),
        el("strong", { textContent: name }), el("small", { textContent: line }), el("small", { className: "lang", textContent: lang }));
    }));
    for (const b of $("shelves").children) b.setAttribute("aria-pressed", String(b.dataset.shelf === shelf));
    $("films").scrollLeft = 0;
    arrows();
    paintThere();
  }
  function arrows() {
    const f = $("films");
    $("films-back").disabled = f.scrollLeft < 8;
    $("films-next").disabled = f.scrollLeft + f.clientWidth > f.scrollWidth - 8;
  }
  // Every kind of YouTube link, or nothing.
  function videoId(text) {
    const t = text.trim();
    if (isId(t) && /[\d_-]|[a-z][A-Z]/.test(t)) return t;
    try {
      const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`), host = u.hostname.replace(/^(www|m|music)\./, "");
      const id = host === "youtu.be" ? u.pathname.slice(1) : /^youtube(-nocookie)?\.com$/.test(host) ? u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] : null;
      return isId(id) ? id : null;
    } catch { return null; }
  }

  /* ---------- The theatre ---------- */
  // phase: wait (someone is missing), ready (own screens, both here), count (3-2-1), on (watching), end
  let film = null, phase = "wait", night = null, host = false, yt = null, loaded = false, watched = 0, counted = false, opening = 0, demoHere = false;
  let agreed = { playing: false, at: 0, when: 0 }; // where the film should be, as both of you last agreed
  const expected = () => agreed.at + (agreed.playing ? (Date.now() - agreed.when) / 1000 : 0);
  const agree = (playing, at) => { agreed = { playing, at, when: Date.now() }; };
  const sameFilm = (a, b) => Boolean(a && b) && (a.own ? Boolean(b.own) : a.id === b.id);
  const together = () => (live ? around() && sameFilm(film, theirs.film) : demoHere);

  function open(next, joining) { // next: {id, title} for YouTube, {own: true} for your own screens
    reset();
    film = next;
    host = !joining;
    night = { id: joining ? theirs.night : crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, chat: [], saved: 0 };
    if (joining) { const old = nights().find((m) => m.night.id === night.id); if (old) night.chat = old.night.chat; } // you stepped out and came back
    phase = "wait";
    agree(false, joining ? theirs.at : 0);
    const mark = opening;
    hideCall();
    nameFilm();
    $("my-seat").replaceChildren(face(home.me));
    $("their-seat").replaceChildren(face(other(home.me)));
    $("side-form").hidden = false;
    $("side-closed").hidden = true;
    $("side-text").placeholder = `Message ${yours().n}`;
    $("screen").classList.toggle("own", Boolean(film.own));
    if (!$("theatre").open) { $("theatre").showModal(); Sound.play("projector"); }
    $("room").append($("toast")); // messages must show above the pop-up
    Notes.place();
    paintChat();
    paintVeil();
    paintSeats();
    if (film.own) loaded = true; else load(mark);
    send("here", state());
    // A demo partner can't really come online, so their seat fills itself and a guest can still watch.
    if (!live) setTimeout(() => { if (mark === opening) { demoHere = true; Guestmate.wake(); paintSeats(); meet(); Talk.movie("sit", 0.7); } }, 2600);
    else meet();
  }
  // The demo partner keeps you company: a remark or a reaction every now and then.
  async function company(mark) {
    Talk.movie("start");
    while (mark === opening && phase === "on") {
      await wait(28000 + Math.random() * 40000);
      if (mark !== opening || phase !== "on" || !agreed.playing) continue;
      if (Math.random() < 0.35) float(Object.keys(REACTIONS)[Math.floor(Math.random() * 5)], false);
      else Talk.movie("during", 0.9, FILMS.find((f) => f[0] === film.id)?.[5]);
    }
  }
  function reset() {
    opening++;
    clearTimeout(settle);
    try { yt?.destroy(); } catch { /* already gone */ }
    yt = null;
    loaded = demoHere = counted = false;
    watched = 0;
    veilKey = "";
    askLeave(false);
    for (const id of ["player", "floats", "veil"]) $(id).replaceChildren();
  }
  function close() {
    if (!film) return;
    Talk.hush("movie");
    saveNight();
    send("bye");
    reset();
    film = night = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    $("area").append($("toast"));
    $("theatre").close();
    Notes.place();
    paint();
  }
  function leave() { // in the middle of a film, ask first
    if (phase === "on" || phase === "count" || (phase === "wait" && agreed.at > 5)) askLeave($("leave-ask").hidden); else close();
  }
  function askLeave(on) { $("leave-ask").hidden = !on; if (on) $("leave-stay").focus(); }
  const nameFilm = () => { $("room-title").textContent = film.own ? "Your own screens" : film.title || "Movie night"; };

  // What covers the film: waiting, the countdown, the clock for your own screens, the end. Redrawn only when it changes.
  let veilKey = "";
  const curtain = (top, title, line, ...buttons) => el("div", { className: "curtain" }, ...(typeof top === "string" ? [art(top)] : [top]), el("h2", { textContent: title }), el("p", { textContent: line }), ...(buttons.length ? [el("div", { className: "go-on" }, ...buttons)] : []));
  function veil(key, make) {
    if (veilKey === key) return;
    veilKey = key;
    const node = make?.();
    $("veil").replaceChildren(...(node ? [node] : []));
    $("veil").hidden = !node;
  }
  function seatsArt() { // your two faces in the cinema seats
    const box = el("div", { className: "two-seats" }, art("movie-seats"), el("span", { className: "in-seat" }, face(home.me)), el("span", { className: `in-seat${together() ? "" : " empty"}` }, face(other(home.me))));
    return box;
  }
  function paintVeil() {
    if (!film || phase === "count") return;
    const you = yours().n, elsewhere = live && around() && !sameFilm(film, theirs.film) && theirs.phase === "wait" ? theirs : null;
    if (elsewhere && (phase === "wait" || phase === "end")) {
      veil(`else${elsewhere.night}`, () => curtain(seatsArt(), `${you} picked ${elsewhere.film.own ? "something on their own screen" : elsewhere.film.title || "another film"}`, "Change films, or wait for them here.", button(`Join ${you}`, "btn-light", () => open(theirs.film, true))));
      return;
    }
    if (phase === "wait") {
      const here = together(), back = agreed.at > 5, online = isOnline();
      if (here) { veil("seated", () => curtain(seatsArt(), "You’re both here", "Getting the film ready…")); return; }
      veil(`wait${back}${online}`, () => curtain(seatsArt(), back ? `${you} stepped out` : `Saving a seat for ${you}`,
        !live ? Guestmate.here() ? `${you} is on Coo and saw your invite. Coming over now.` : `${you} is a demo partner, so this seat fills itself.` : back ? "The film is paused. It carries on when you’re both back." : online ? "They’re on Coo, and the invite is on their screen." : "They’re not on Coo right now. The film starts when you’re both here.",
        ...(live && !online ? [button("Send them a message", "btn-light", async (e) => {
          const b = e.currentTarget;
          b.disabled = true;
          try { await sendMessage(`Movie night? I’m saving you a seat${film.title ? ` for ${film.title}` : ""}.`.slice(0, 80)); b.textContent = "Sent"; } catch (err) { b.disabled = false; toast(err.message, "cry"); }
        })] : [])));
    } else if (phase === "ready") {
      const at = agreed.at, going = at > 0;
      veil(`ready${at}`, () => curtain("movie-laptop", going ? `Paused at ${time(at)}` : "Open your film and pause it at the start", going ? "Pause your film here too." : "Netflix, Hotstar, anything. We’ll count you both in.",
        button(going ? "Carry on together" : "Start the countdown", "btn-light", () => { send("count", { at: agreed.at }); countdown(); })));
    } else if (phase === "on") {
      if (!film.own) { veil("on"); return; }
      veil("clock", () => el("div", { className: "curtain" }, el("p", { textContent: "Your film should be at" }), el("strong", { className: "reel", id: "reel", textContent: time(expected()) }),
        el("div", { className: "go-on" }, button("Pause together", "btn-light", () => { agree(false, expected()); phase = "ready"; send("here", { ...state(), by: true }); paintVeil(); }), button("The film is over", "btn-quiet", () => { send("over"); ended(); }))));
    } else if (phase === "end") {
      veil("end", () => {
        const again = film, rate = el("div", { className: "rate" }, ...Object.keys(REACTIONS).filter((r) => r !== "shock").map((r) => {
          const b = el("button", { type: "button", ariaLabel: REACTIONS[r], title: REACTIONS[r], onclick: () => { react(r, true); for (const x of rate.children) x.setAttribute("aria-pressed", String(x === b)); } }, art(`react-${r}`));
          return b;
        }));
        const c = curtain("movie-kabu", "The end", "How was it?", button("Pick another", "btn-light", close), button("Watch it again", "btn-quiet", () => open({ ...again })));
        c.querySelector("p").after(rate);
        return c;
      });
    }
  }

  // Both seats taken and both players ready? Whoever opened the theatre starts the countdown for both.
  function meet() {
    if (!film || phase !== "wait" || !together()) { paintVeil(); return; }
    paintVeil();
    if (film.own) { phase = "ready"; paintVeil(); return; }
    if (!loaded) return;
    if (!live) { countdown(); return; }
    if (theirs.phase === "on") { phase = "on"; agree(theirs.playing, theirs.at); paintVeil(); follow(); return; } // missed the count: catch up
    if (host && theirs.ready) { send("count", { at: agreed.at }); countdown(); }
  }
  async function countdown() {
    if (phase === "count" || !film) return;
    phase = "count";
    const mark = opening, from = agreed.at;
    for (const n of ["3", "2", "1"]) {
      veil(`n${n}${Date.now()}`, () => el("div", { className: "curtain" }, el("strong", { className: "count", textContent: n })));
      tell(n);
      Sound.play("tick");
      await wait(1000);
      if (mark !== opening || phase !== "count") return;
    }
    agree(true, from);
    if (film.own) {
      veil("go", () => el("div", { className: "curtain" }, el("strong", { className: "count", textContent: "Play!" })));
      tell("Press play now");
      await wait(1300);
      if (mark !== opening) return;
    }
    phase = "on";
    send("here", state());
    paintVeil();
    if (!film.own) follow();
    if (!live && from < 5) company(mark);
  }
  function stepOut() { // your partner left in the middle: hold the film for them
    if (phase !== "on" && phase !== "count" && phase !== "ready") { paintVeil(); return; }
    const at = film.own ? expected() : yt?.getCurrentTime?.() ?? expected();
    phase = "wait";
    host = true;
    agree(false, at);
    try { yt?.pauseVideo(); } catch { /* not ready yet */ }
    paintVeil();
    send("here", state());
  }
  function ended() {
    if (!film || phase === "end") return;
    enough(true);
    phase = "end";
    agree(false, 0);
    send("here", state());
    saveNight();
    Talk.hush("movie");
    if (!live) setTimeout(Talk.after, 4000); // their verdict comes to your messages
    $("side-form").hidden = true;
    $("side-closed").hidden = false;
    $("side-closed-text").textContent = night.saved ? `The film is over, so this chat is closed. You’ll find it in your messages with ${yours().n}.` : "The film is over, so this chat is closed.";
    paintVeil();
  }

  /* YouTube */
  let api;
  const loadApi = () => (api ??= new Promise((done, fail) => {
    if (window.YT?.Player) { done(); return; }
    window.onYouTubeIframeAPIReady = done;
    const s = el("script", { src: "https://www.youtube.com/iframe_api", onerror: () => { api = null; fail(); } });
    setTimeout(() => { if (!window.YT?.Player) { api = null; s.remove(); fail(); } }, 12000);
    document.head.append(s);
  }));
  async function load(mark) {
    try { await loadApi(); } catch {
      if (mark === opening) veil("offline", () => curtain("react-cry", "We can’t reach YouTube", "Check your internet and try again.", button("Try again", "btn-light", () => open(film)), button("Pick another", "btn-quiet", close)));
      return;
    }
    if (mark !== opening) return;
    const spot = el("div");
    $("player").replaceChildren(spot);
    const player = new YT.Player(spot, {
      host: "https://www.youtube-nocookie.com", videoId: film.id, width: "100%", height: "100%",
      playerVars: { autoplay: 0, playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady: () => {
          if (mark !== opening) return;
          yt = player;
          loaded = true;
          const title = player.getVideoData?.().title;
          if (title && !film.title) { film.title = title; nameFilm(); }
          send("here", state());
          if (phase === "on") follow(); else meet();
        },
        onStateChange: (e) => { if (mark === opening) changed(e.data); },
        onError: (e) => { if (mark === opening) blocked(e.data); },
      },
    });
  }
  function blocked(why) { // 101 and 150: the owner keeps it on YouTube. 100: it is gone or private. Anything else is a hiccup.
    const id = film.id, again = film;
    yt = null;
    loaded = false;
    phase = "wait";
    const locked = why === 101 || why === 150;
    veil(`stop${why}`, () => curtain("react-cry", locked ? "This one won’t play here" : why === 100 ? "We can’t find that video" : "YouTube lost its place",
      locked ? "Its owner only allows it on YouTube. Open it there and start together." : why === 100 ? "It may be private, or gone." : "It happens. Try it once more.",
      ...(locked ? [button("Use the countdown", "btn-light", () => { window.open(`https://www.youtube.com/watch?v=${id}`, "_blank", "noopener"); open({ own: true }); })] : why === 100 ? [] : [button("Try again", "btn-light", () => open(again))]),
      button("Pick another", locked || why !== 100 ? "btn-quiet" : "btn-light", close)));
  }
  // Seeking makes YouTube say "paused", "loading" and "playing" in a burst, so wait for it to settle before telling anyone.
  let settle = 0;
  function changed(now) {
    clearTimeout(settle);
    if (now === 0) { if (phase === "on") ended(); return; }
    settle = setTimeout(() => {
      if (!yt) return;
      const s = yt.getPlayerState(), at = yt.getCurrentTime();
      if (s !== 1 && s !== 2) return;
      if (phase !== "on") { if (s === 1) yt.pauseVideo(); return; } // nothing plays before you are both there
      if ((s === 1) === agreed.playing && Math.abs(at - expected()) < 2) return; // this is us following along
      if ((s === 1) !== agreed.playing) Talk.movie(s === 1 ? "play" : "pause", 0.6);
      agree(s === 1, at);
      send("here", { ...state(), by: true });
    }, 350);
  }
  function follow() { // bring this player to where you both agreed
    if (!yt) return;
    const at = expected();
    if (Math.abs(yt.getCurrentTime() - at) > 1.5) yt.seekTo(at, true);
    if (agreed.playing) yt.playVideo(); else yt.pauseVideo();
  }

  /* Once a second: count what you have watched, keep the clock and the seats honest */
  function beat() {
    if (!home) return;
    if (live && wasOnline !== isOnline()) { wasOnline = !wasOnline; paintSeen(); }
    if (inside && !film && Date.now() - lastSent > 10000) send("on");
    if (!film) { if (view === "movie") paintThere(); if (theirs && !around()) hideCall(); return; }
    const playing = phase === "on" && (film.own ? agreed.playing : yt?.getPlayerState?.() === 1);
    if (playing) watched++;
    if ($("reel")) $("reel").textContent = time(expected());
    if (phase === "on") enough();
    if (live && phase === "on" && !film.own && !together()) stepOut(); // they went quiet: closed the tab, or lost the internet
    if (phase === "wait") paintVeil();
    paintSeats();
    if (Date.now() - lastSent > 4000) send("here", state());
  }
  function enough(end) {
    const long = film.own ? Infinity : yt?.getDuration?.() || Infinity;
    if (counted || (watched < Math.min(ENOUGH, long * 0.6) && !(end && watched > 45))) return;
    counted = true;
    const before = home.life.steps;
    write(KEY, [...list(KEY).filter((f) => film.own || f?.id !== film.id), { id: film.id ?? null, title: film.title || "A film on your own screens", at: Date.now() }].slice(-60));
    did("movie");
    if (home.life.steps > before) toast(`Movie night counts. Kabu flew a little closer to ${yours().n}.`);
  }

  /* ---------- Reactions ---------- */
  let lastReact = 0;
  function react(kind, calmly) {
    if (Date.now() - lastReact < 220) return;
    lastReact = Date.now();
    if (!calmly) float(kind, true);
    send("react", { r: kind });
    if (!live && phase === "on" && Math.random() < 0.6) setTimeout(() => { if (film) float(Math.random() < 0.7 ? kind : "laugh", false); Talk.movie("react", 0.35); }, 700 + Math.random() * 900);
  }
  function float(kind, mineToo) {
    const box = $("floats");
    if (box.children.length > 24) box.firstChild.remove();
    const pic = art(`react-${kind}`, mineToo ? "mine" : "theirs");
    pic.style.setProperty("--x", `${Math.random() * 14}%`);
    pic.style.setProperty("--tilt", `${Math.random() * 24 - 12}deg`);
    box.append(pic);
    setTimeout(() => pic.remove(), calm.matches ? 1500 : 3200);
    Sound.play("react", 0.45);
  }

  /* ---------- Tonight's chat: separate from Messages ---------- */
  function paintChat() {
    fillChat($("side-chat"), night.chat);
    $("side-empty").hidden = night.chat.length > 0;
    $("side-empty").textContent = `Just for this film. Afterwards it’s kept in your messages with ${yours().n}.`;
  }
  function chatted(me, text) {
    night.chat.push({ me, t: text, at: Date.now() });
    paintChat();
    if (!me && $("room").classList.contains("no-chat")) $("chat-toggle").classList.add("news");
  }

  /* ---------- Staying together ---------- */
  let told = 0, wasOnline = false, channel = null, inside = false, lastSent = 0, lastHeard = 0, theirs = null, refused = ""; // theirs: what your partner has open in the theatre
  const around = () => theirs && Date.now() - theirs.heard < 14000;
  const isOnline = () => live && Date.now() - lastHeard < 26000;
  const state = () => ({ film: film && { id: film.id ?? null, title: film.title ?? "", own: Boolean(film.own) }, night: night?.id, phase, ready: loaded, playing: agreed.playing, at: expected() });
  function send(kind, data = {}) {
    if (!inside) return;
    lastSent = Date.now();
    channel.send({ type: "broadcast", event: "movie", payload: { from: home?.me, kind, ...data } });
  }
  function connect() {
    if (channel || !live || !shared?.room || !shared.joined) return;
    channel = db.channel(`movie:${shared.room}`, { config: { broadcast: { self: false } } });
    channel.on("broadcast", { event: "movie" }, ({ payload }) => hear(payload ?? {}));
    channel.subscribe((s) => { inside = s === "SUBSCRIBED"; if (inside) send(film ? "here" : "hello", film ? state() : {}); });
  }
  function hear(m) {
    if (!home || m.from === home.me) return; // never mistake yourself for your partner
    lastHeard = m.kind === "off" ? 0 : Date.now();
    if (m.kind === "hello") send(film ? "here" : "on", film ? state() : {});
    if (m.kind === "bye" || m.kind === "off") { const was = film && together(); theirs = null; hideCall(); if (was) stepOut(); paintSeats(); }
    if (m.kind === "react" && film && Object.hasOwn(REACTIONS, String(m.r))) float(m.r, false);
    if (m.kind === "say" && film && phase !== "end" && typeof m.t === "string" && m.t.trim()) chatted(false, m.t.trim().slice(0, 300));
    if (m.kind === "gsay" && current && typeof m.t === "string" && m.t.trim()) Banter.add(false, m.t.trim().slice(0, 300));
    if (m.kind === "over" && film?.own) ended();
    if (m.kind === "count" && film && phase !== "on" && phase !== "end" && Number.isFinite(Number(m.at))) { agree(false, Math.max(0, Number(m.at))); countdown(); }
    if (m.kind === "new") sync().catch(() => {}); // they did something: look now instead of in a few seconds
    if (m.kind === "game" && Object.hasOwn(GAMES, String(m.game)) && current !== m.game && !film) Notes.game(m.game);
    if (m.kind === "here") heardFilm(m);
    paintThere();
  }
  function heardFilm(m) {
    const f = m.film, at = Number(m.at);
    if (!f || !(f.own === true || isId(f.id)) || !Number.isFinite(at) || at < 0 || typeof m.night !== "string") return;
    theirs = { film: f.own ? { own: true } : { id: f.id, title: String(f.title ?? "").slice(0, 140) }, night: m.night.slice(0, 40), phase: String(m.phase), ready: m.ready === true, playing: m.playing === true, at, heard: Date.now() };
    if (!film) { paintCall(); return; }
    if (!sameFilm(film, theirs.film)) { paintVeil(); paintSeats(); return; }
    if (phase === "end" && theirs.phase === "wait" && theirs.night !== night.id) { open(theirs.film, true); return; } // they pressed "Watch it again"
    if (theirs.night !== night.id && phase === "wait") { host = night.id < theirs.night; if (!host) night.id = theirs.night; } // you both opened it at once
    paintSeats();
    if (phase === "wait") { meet(); return; }
    if (phase === "ready" && theirs.phase === "on") { phase = "on"; agree(theirs.playing, at); paintVeil(); return; }
    if (phase === "on" && film.own && m.by && theirs.phase === "ready") { agree(false, at); phase = "ready"; paintVeil(); return; }
    if (phase !== "on" || film.own || theirs.phase !== "on") return;
    if (m.by) { agree(theirs.playing, at); follow(); } // they pressed something
    else if (theirs.playing && agreed.playing && expected() - at > 4) { agree(true, at); follow(); } // wait for the slower one
  }
  // The invite: shows on whatever screen you are on.
  let called = "";
  function paintCall() {
    const on = !film && around() && theirs.phase !== "end" && theirs.night !== refused;
    if (!on) { hideCall(); return; }
    if (called === theirs.night + theirs.film.title) return; // already on screen
    called = theirs.night + theirs.film.title;
    Notes.movie(theirs.film, () => { called = ""; join(); }, () => { refused = theirs?.night ?? ""; called = ""; });
  }
  function hideCall() { if (called) { called = ""; Notes.drop("movie"); } }
  const join = () => { if (around()) open(theirs.film, true); else hideCall(); };
  function paintThere() {
    $("there").hidden = !live;
    if (!live) return;
    const on = isOnline();
    $("there").classList.toggle("on", on);
    $("there-text").textContent = on ? `${yours().n} is online` : `${yours().n} isn’t on Coo right now`;
    $("there-join").hidden = !(around() && theirs.phase !== "end");
  }
  function paintSeats() {
    if (!film) return;
    const on = together();
    $("their-seat").classList.toggle("away", !on);
    $("their-seat-line").textContent = on || phase === "end" ? yours().n : `Waiting for ${yours().n}`;
    $("side-seen").textContent = !live ? (on ? `${yours().n} is here` : `Waiting for ${yours().n}`) : on ? `${yours().n} is here` : `Waiting for ${yours().n}`;
  }

  /* ---------- Wiring, once ---------- */
  function init() {
    $("film-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = e.target.elements.link, id = videoId(input.value);
      $("film-problem").textContent = id ? "" : input.value.trim() ? "That isn’t a YouTube link. The other apps are coming soon." : "Paste a YouTube link first.";
      if (!id) { input.focus(); return; }
      input.value = "";
      open({ id, title: "" });
    });
    $("film-form").addEventListener("input", () => { $("film-problem").textContent = ""; });
    $("there-join").onclick = join;
    $("shelves").append(...Object.entries(SHELVES).map(([k, t]) => { const b = el("button", { type: "button", textContent: t, onclick: () => { shelf = k; paint(); } }); b.dataset.shelf = k; return b; }));
    const slide = (way) => $("films").scrollBy({ left: way * $("films").clientWidth * 0.85, behavior: calm.matches ? "auto" : "smooth" });
    $("films-back").onclick = () => slide(-1);
    $("films-next").onclick = () => slide(1);
    $("films").addEventListener("scroll", arrows, { passive: true });
    new ResizeObserver(arrows).observe($("films")); // it has no width until you open this screen
    $("room-close").onclick = leave;
    $("leave-go").onclick = close;
    $("leave-stay").onclick = () => askLeave(false);
    $("theatre").addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
    const full = $("full");
    full.hidden = !document.fullscreenEnabled;
    full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $("room").requestFullscreen()).catch(() => {});
    document.addEventListener("fullscreenchange", () => { const on = Boolean(document.fullscreenElement); full.title = full.ariaLabel = on ? "Leave full screen" : "Full screen"; full.replaceChildren(icon(on ? "minimize" : "maximize")); });
    $("chat-toggle").onclick = () => { const off = $("room").classList.toggle("no-chat"); $("chat-toggle").classList.remove("news"); $("chat-toggle").title = $("chat-toggle").ariaLabel = off ? "Show the chat" : "Hide the chat"; $("chat-toggle").setAttribute("aria-pressed", String(!off)); };
    $("reactions").append(...Object.entries(REACTIONS).map(([k, t]) => el("button", { type: "button", ariaLabel: t, title: t, onclick: () => react(k) }, art(`react-${k}`))));
    $("side-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ($("side-text").value.trim() + Kabus.take(e.target)).trim();
      $("side-text").focus();
      if (!text || !film) return;
      $("side-text").value = "";
      chatted(true, text);
      Sound.play("send", 0.5);
      if (live) send("say", { t: text }); else Talk.hear(text, "movie");
    });
    setInterval(beat, 1000);
    addEventListener("pagehide", () => { if (film) saveNight(); send("off"); });
  }

  return { init, ping: () => send("new"), paint, connect, forget, close, nights, cleanNight, nightCard, greet: () => send("hello"), online: isOnline, start: (next) => { go("movie"); open(next); }, films: FILMS, fillChat, playing: () => Boolean(film) && phase === "on", seated: () => Boolean(film) && demoHere && phase !== "end", say: (t) => send("gsay", { t }),
    fromPartner: (t) => { if (film) chatted(false, t); }, typing: (on) => { $("side-typing").hidden = !on; if (on) $("side-chat").scrollTop = $("side-chat").scrollHeight; }, waiting: (game) => { if (!isOnline()) return; send("game", { game }); if (Date.now() - told > 600000) { told = Date.now(); toast(`${yours().n} knows you’re waiting.`); } } };
})();
