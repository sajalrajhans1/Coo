// The welcome tour: eight pages that walk through every screen. It opens by itself the first time you are home,
// and can be opened again from Settings. The app moves along behind it, so you see each screen as you read about it.
const Tour = (() => {
  const you = () => yours().n;
  // [screen behind, colour, pictures, title, line, [icon, what, how]...]
  const pages = () => [
    ["home", "#ffe0b0", ["kabu-guide"], `Welcome home, ${mine().n}`, live
      ? `Coo is one small home for you and ${you()}, even with two cities in between. I’m Kabu. Let me show you around.`
      : `Coo is for couples in two cities. ${you()} is your demo partner, made up so you can try everything. I’m Kabu. Let me show you around.`, [
      ["hand-heart", "Just the two of you", "A home has two seats. Nobody else can come in."],
      ["coffee", "It takes a minute", "Eight short pages. Skip whenever you like."],
    ]],
    ["home", "#ffd3c0", ["kabu-fly"], "Home: Kabu’s journey", `The ribbon between your pictures is the road to ${you()}. Everything you do together moves him along it.`, [
      ["sun", "Set your status", `Missing you, eating, sleeping. ${you()} sees it above your picture.`],
      ["mail", "Hide a note", "Put a secret note in his envelope. It opens when he lands."],
      ["circle", "Online", `The bright green tag means ${you()} is here right now.`],
    ]],
    ["home", "#ffc163", ["kabu-hug"], "Home: your little rituals", "The other cards are small things to do every day.", [
      ["calendar", "The countdown", "The days, hours and seconds until you meet."],
      ["camera", "Photo of the day", "One small question. You both answer it with a photo."],
      ["moon-star", "Secret wishes", "Write what you want to do together. They open the day you meet."],
      ["gamepad", "Today’s game", "A new one to play each day."],
    ]],
    ["messages", "#ffcbdc", ["@love", "@kiss", "@momo", "@cool", "@hug", "@party"], "Messages", "Your chat, only for two.", [
      ["laugh", "Kabu emojis", "Tap his face in the message box. There are 42 of him."],
      ["camera", "Photos", "Send up to eight at once. All of them are kept in “Our photos”."],
      ["clapper", "Movie nights", "The chat from every film is saved here as a card."],
    ]],
    ["play", "#cde5dc", ["game-brain", "game-likely", "game-four", "game-momo", "game-doodle", "game-pillow"], "Play", "Six games made for two people in two places.", [
      ["gamepad", "Play together", "Same Brain, Who’s More Likely To and Pillow Talk."],
      ["undo-2", "Take turns", "Four in a Row, Momo Snatch and Doodle Guess."],
      ["message", "Chat while you play", "Every game has its own chat. Trash talk is welcome."],
      ["help", "The “?” button", "Explains the rules of each game."],
    ]],
    ["movie", "#e2c9b4", ["movie-kabu"], "Movie Night", "Watch the same film at the same second.", [
      ["clapper", "Pick a film", "Choose one of ours, or paste any YouTube link."],
      ["undo-2", "Always in step", "It starts when you’re both there. If one of you pauses, it pauses for both."],
      ["laugh", "React and chat", "Send a Kabu across the screen, or talk beside the film."],
    ]],
    ["settings", "#ffd9c9", ["kabu-chai"], "Settings", "Make the place yours.", [
      ["heart", "You", "Your name, city and birthday, and your picture or your own photo."],
      ["calendar", "Next time you meet", "Change the day and the countdown follows."],
      ["volume-2", "Sounds", "Turn all the little coos and clicks on or off."],
      ["hand-heart", "What you miss most", "Pick as many as you like."],
      ["sun", "This tour", "Watch it again from here any time."],
    ]],
    ["home", "#ffe0b0", ["kabu-win"], "That’s everything", live && !shared.joined
      ? `One thing left: ${you()} isn’t here yet. Send the invite and I’ll open the door when they knock.`
      : live ? `Go on, ${you()} is waiting. Start with a hello.` : `${you()} comes online in a few seconds. Say hi, pick a game, or start a film.`, [
      ["message", "Say something", live && !shared.joined ? "Messages wait here until they arrive." : "A Kabu emoji counts."],
      ["gamepad", "Play one game", "It moves me closer, and I bring a note when I land."],
    ]],
  ];
  const ICONS = { // the ones the app does not already have
    mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />',
    calendar: '<path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" />',
    help: '<circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" />',
    circle: '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none" />',
  };
  function glyph(name) {
    if (!ICONS[name]) return icon(name);
    const s = el("span");
    s.innerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
    return s.firstChild;
  }

  let at = 0, from = "home", seenNow = false;
  function show(n, way = 1) {
    const all = pages(), [screen, tone, pics, title, line, list] = all[n], last = n === all.length - 1, box = $("tour");
    at = n;
    if (view !== screen) go(screen);
    box.style.setProperty("--tone", tone);
    $("tour-art").className = `tour-art${pics.length > 1 ? (pics[0].startsWith("@") ? " faces" : " six") : ""}`;
    $("tour-art").replaceChildren(...pics.map((p) => el("img", { src: p.startsWith("@") ? `./assets/kabu/${p.slice(1)}.webp` : `./assets/art/${p}.webp`, alt: "", draggable: false })));
    $("tour-step").textContent = `${n + 1} of ${all.length}`;
    $("tour-title").textContent = title;
    $("tour-line").textContent = line;
    $("tour-list").replaceChildren(...list.map(([i, what, how]) => el("li", {}, el("span", { className: "tour-icon" }, glyph(i)), el("div", {}, el("strong", { textContent: what }), el("span", { textContent: how })))));
    $("tour-dots").replaceChildren(...all.map((p, i) => el("button", { type: "button", ariaLabel: `Page ${i + 1}: ${p[3]}`, ariaCurrent: i === n ? "step" : "false", onclick: () => i !== at && show(i, i > at ? 1 : -1) })));
    $("tour-back").hidden = n === 0;
    $("tour-skip").hidden = last;
    $("tour-next").textContent = n === 0 ? "Show me around" : !last ? "Next" : live && !shared.joined ? `Invite ${you()}` : "Let’s go";
    $("tour-words").scrollTop = 0;
    for (const part of [$("tour-art"), $("tour-page")]) { // each page slides in from the side you are heading to
      part.style.setProperty("--way", way);
      part.classList.remove("flip");
      void part.offsetWidth;
      part.classList.add("flip");
    }
    $("tour-next").focus({ preventScroll: true });
  }
  function open() {
    if ($("tour").open) return;
    from = view;
    $("tour").showModal();
    show(0);
  }
  function seen() { // remembered with your home, so it never opens by itself again
    seenNow = true;
    if (!live) { if (!home.life.toured) { home.life.toured = true; keep(); } return; }
    const me = shared?.my?.me?.[""];
    if (me && !me.toured) Us.keepIt("me", "", { ...me, toured: true }).catch(() => {});
  }
  const done = () => seenNow || (live ? Boolean(shared?.my?.me?.[""]?.toured) : home.life.toured);
  let timer = 0;
  function first() { // once, when nothing else is going on
    clearTimeout(timer);
    if (done()) return;
    timer = setTimeout(() => {
      if (!home || done() || $("shell").hidden) return;
      if (!$("making").hidden || document.querySelector("dialog[open]") || view !== "home") { first(); return; }
      open();
    }, 1300);
  }
  function init() {
    $("tour-next").onclick = () => {
      if (at < pages().length - 1) { Sound.play("pop", 0.35); show(at + 1); return; }
      const invite = live && !shared.joined;
      $("tour").close();
      if (invite) Invite.open(); else Sound.play("coo", 0.7);
    };
    $("tour-back").onclick = () => show(at - 1, -1);
    $("tour-skip").onclick = () => $("tour").close();
    $("tour").addEventListener("close", () => { seen(); go(at === pages().length - 1 ? "home" : from); });
    $("tour").addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" && at < pages().length - 1) show(at + 1);
      if (e.key === "ArrowLeft" && at) show(at - 1, -1);
    });
    for (const b of document.querySelectorAll(".tour-open")) b.onclick = open;
  }
  return { init, open, first, reset: () => { seenNow = false; clearTimeout(timer); } };
})();
