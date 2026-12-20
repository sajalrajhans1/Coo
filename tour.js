// The welcome tour: Kabu walks you around the real app. A soft light falls on one button or card at a time,
// and a small note beside it says what it does. It opens by itself the first time you are home,
// and can be opened again from Settings.
const Tour = (() => {
  const you = () => yours().n;
  const nav = (tab) => () => `#side [data-tab=${tab}]`;
  // [screen, what to light up (none: a note in the middle), Kabu, title, words]
  const steps = () => [
    ["home", null, "art/kabu-guide", `Welcome home, ${mine().n}`, live
      ? `This little home is just for you and ${you()}. I’m Kabu. Let me show you around. It takes a minute.`
      : `${you()} is your demo partner, made up so you can try everything. I’m Kabu. Let me show you around. It takes a minute.`],
    ["home", ".flight", "art/kabu-fly", "Kabu’s journey", `The ribbon is the road to ${you()}. Everything you do together moves me along it, and I land with a surprise.`],
    ["home", "#my-mood", "kabu/wave", "Your status", `Missing you, eating, sleeping. Tap here and ${you()} sees it above your picture.`],
    ["home", "#their-here", "kabu/phone", "Online", `This turns bright green when ${you()} is here right now.`],
    ["home", "#note-open", "kabu/letter", "Hide a note", "Slip a secret note into my envelope. It opens when I land."],
    ["home", ".until", "kabu/hug", "The countdown", "The days, hours and seconds until you meet. Change the day in Settings."],
    ["home", ".snap", "kabu/chai", "What’s on your plate?", "One small question every day. You both answer it with a photo."],
    ["home", ".wish", "kabu/gift", "Secret wishes", "Write what you want to do together. They stay sealed until the day you meet."],
    ["home", nav("messages"), "kabu/smile", "Messages", "Your chat, only for two. Let’s go in."],
    ["messages", "#chat-form", "kabu/love", "Say it with a Kabu", "Tap my face for 42 Kabu emojis. Send photos too, up to eight at once."],
    ["messages", nav("play"), "kabu/party", "Play", "Six games made for two people in two places."],
    ["play", ".game-card", "kabu/cool", "Six games", "Tap Play on any card. Some you play together, some you take turns, and the “?” explains the rules."],
    ["play", nav("movie"), "kabu/starry", "Movie Night", "Watch the same film at the same second."],
    ["movie", ".pick-film", "art/movie-kabu", "Pick a film", "Paste any YouTube link, or pick one from the shelf. If one of you pauses, it pauses for both."],
    ["movie", nav("settings"), "kabu/think", "Settings", "Your name, city, picture, the day you meet, and sounds. You can watch this tour again from there."],
    ["home", null, "art/kabu-win", "That’s everything", live && !shared.joined
      ? `One thing left: ${you()} isn’t here yet. Send the invite and I’ll open the door when they knock.`
      : live ? `Go on, ${you()} is waiting. Start with a hello.` : `${you()} comes online in a few seconds. Say hi, pick a game, or start a film.`],
  ];

  const box = () => $("tour");
  let at = 0, from = "home", seenNow = false, watching = 0, aim = null;
  const target = () => { const s = steps()[at][1], q = typeof s === "function" ? s() : s; return q ? document.querySelector(q) : null; };
  // Put the light on the target and the note beside it, wherever there is room.
  function place() {
    if (!box().open) return;
    const t = target(), hole = $("tour-hole"), note = $("tour-note"), gap = 16, pad = 8, W = innerWidth, H = innerHeight;
    const r = t?.getBoundingClientRect();
    if (!r || !r.width) {
      hole.style.cssText = `left:${W / 2}px;top:${H / 2}px;width:0;height:0;border-radius:50%`;
      note.style.left = `${Math.max(12, (W - note.offsetWidth) / 2)}px`;
      note.style.top = `${Math.max(12, (H - note.offsetHeight) / 2)}px`;
      note.dataset.side = "middle";
      return;
    }
    const x = r.left - pad, y = r.top - pad, w = r.width + pad * 2, h = r.height + pad * 2, round = Math.min(32, parseFloat(getComputedStyle(t).borderTopLeftRadius) + pad || 20, h / 2);
    hole.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${round}px`;
    const nw = note.offsetWidth, nh = note.offsetHeight, room = { below: H - (y + h), above: y, right: W - (x + w), left: x };
    let side = room.below >= nh + gap + 12 ? "below" : room.above >= nh + gap + 12 ? "above" : room.right >= nw + gap + 12 ? "right" : room.left >= nw + gap + 12 ? "left" : "over";
    if (W > 760 && room.right >= nw + gap + 12 && r.width < 300 && r.left < W / 3) side = "right"; // the sidebar: the note sits beside it
    let left, top;
    if (side === "below" || side === "above") { left = x + w / 2 - nw / 2; top = side === "below" ? y + h + gap : y - nh - gap; }
    else if (side === "right" || side === "left") { left = side === "right" ? x + w + gap : x - nw - gap; top = y + h / 2 - nh / 2; }
    else { left = (W - nw) / 2; top = H - nh - 12; }
    note.style.left = `${Math.min(Math.max(12, left), W - nw - 12)}px`;
    note.style.top = `${Math.min(Math.max(12, top), H - nh - 12)}px`;
    note.dataset.side = side;
  }
  function follow() { // the page can move under us: keep the light where the thing is
    cancelAnimationFrame(watching);
    const tick = () => { place(); if (box().open) watching = requestAnimationFrame(tick); };
    watching = requestAnimationFrame(tick);
  }
  function show(n) {
    const all = steps(), [screen, , kabu, title, line] = all[n], last = n === all.length - 1;
    at = n;
    if (view !== screen) go(screen);
    const wantsDrawer = phone.matches && typeof all[n][1] === "function";
    openMenu(wantsDrawer); // on phones the screens live in the menu, so we open it to point at one
    const t = target();
    if (t && !wantsDrawer) t.scrollIntoView({ block: "center", behavior: "instant" });
    aim = t;
    $("tour-kabu").src = `./assets/${kabu}.webp`;
    $("tour-step").textContent = `${n + 1} of ${all.length}`;
    $("tour-title").textContent = title;
    $("tour-line").textContent = line;
    $("tour-back").hidden = n === 0;
    $("tour-skip").hidden = last;
    $("tour-next").textContent = n === 0 ? "Show me around" : !last ? "Next" : live && !shared.joined ? `Invite ${you()}` : "Let’s go";
    $("tour-bar").style.setProperty("--done", `${((n + 1) / all.length) * 100}%`);
    const note = $("tour-note");
    note.classList.remove("hop");
    void note.offsetWidth;
    note.classList.add("hop");
    place();
    $("tour-next").focus({ preventScroll: true });
  }
  function open() {
    if (box().open) return;
    from = view;
    box().showModal();
    show(0);
    follow();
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
      if (at < steps().length - 1) { Sound.play("pop", 0.35); show(at + 1); return; }
      const invite = live && !shared.joined;
      box().close();
      if (invite) Invite.open(); else Sound.play("coo", 0.7);
    };
    $("tour-back").onclick = () => show(at - 1);
    $("tour-skip").onclick = () => box().close();
    box().addEventListener("close", () => { cancelAnimationFrame(watching); openMenu(false); seen(); go(at === steps().length - 1 ? "home" : from); });
    box().addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" && at < steps().length - 1) show(at + 1);
      if (e.key === "ArrowLeft" && at) show(at - 1);
    });
    box().addEventListener("click", (e) => { if (e.target === box() || e.target.id === "tour-hole") $("tour-note").animate([{ translate: "0 0" }, { translate: "0 -6px" }, { translate: "0 0" }], { duration: 260 }); }); // the app waits behind the tour
    for (const b of document.querySelectorAll(".tour-open")) b.onclick = open;
  }
  return { init, open, first, reset: () => { seenNow = false; clearTimeout(timer); } };
})();
