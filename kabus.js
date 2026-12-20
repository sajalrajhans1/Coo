// Kabu emojis: the picker, and how they look in a message.
// In a message an emoji is written as :name:, so it travels like any other text and works in every chat.
const Kabus = (() => {
  // name, what it shows, shelf, how it is read in a conversation, what the demo partner says to it
  const LIST = [
    ["smile", "Kabu smiling", "happy", "aww", ["That smile is suspicious. What do you want", "Cute. Do it again"]],
    ["laugh", "Kabu laughing", "happy", "lol", ["I know, I’m hilarious", "Was that at me or with me"]],
    ["wink", "Kabu winking", "happy", "yes", ["Are you flirting with me. Continue", "That wink has plans"]],
    ["silly", "Kabu being silly", "happy", "lol", ["Very mature, {me}", "This is who I chose. Out of everyone"]],
    ["cool", "Kabu in sunglasses", "happy", "yes", ["Okay, celebrity", "Take those off, you’re indoors"]],
    ["party", "Kabu at a party", "happy", "yes", ["What are we celebrating? I’m in either way", "WHO BROUGHT THE CAKE"]],
    ["starry", "Kabu amazed", "happy", "aww", ["You look at me like that and I forget my train stop", "Is that for me or for the food"]],
    ["dance", "Kabu dancing", "happy", "yes", ["Your dance moves have improved. From zero to one", "I’m dancing too. People are moving away"]],
    ["sing", "Kabu singing", "happy", "yes", ["Louder. The neighbours haven’t complained yet", "Wrong lyrics. Beautiful confidence"]],
    ["love", "Kabu in love", "love", "aww", ["Stop, I’m in public", "Same face here. Exactly the same"]],
    ["kiss", "Kabu blowing a kiss", "love", "aww", ["Caught it. Putting it in my pocket :love:", "One more. That one fell on the tracks"]],
    ["hug", "Kabu hugging", "love", "aww", ["I needed that. How did you know", "Don’t let go. I’ll tell you when"]],
    ["heart", "Kabu with a heart", "love", "aww", ["For me? I’ll keep it somewhere safe", "Yours is the big one, right :shy:"]],
    ["shy", "Kabu feeling shy", "love", "aww", ["You? Shy? Since when", "Why are you blushing, what did you do"]],
    ["letter", "Kabu bringing a letter", "love", "aww", ["Is that for me? Read it out", "If that’s a bill I’m not opening it"]],
    ["pray", "Kabu begging", "love", "yes", ["Those eyes don’t work on me. …Fine. What is it", "Please what? Say the full sentence"]],
    ["gift", "Kabu with a present", "love", "aww", ["A PRESENT? What did you break", "I’ll act surprised. Give me a second :shock:"]],
    ["cry", "Kabu crying", "moody", "aww", ["No no no. Who did this. Names", "Come here. Tell me everything :hug:"]],
    ["sad", "Kabu under a rain cloud", "moody", "aww", ["What happened? I’m listening, properly", "Who brought that cloud. I’ll fight the cloud"]],
    ["angry", "Kabu furious", "moody", "no", ["Okay. Put the phone down slowly", "Is it me? Tell me it’s not me :nervous:"]],
    ["sulk", "Kabu sulking", "moody", "no", ["What did I do. WHAT did I do", "You’re sulking in emojis now? Come here"]],
    ["eyeroll", "Kabu rolling his eyes", "moody", "no", ["I saw that. I’m keeping count", "Roll them any further and you’ll see your brain"]],
    ["side", "Kabu giving side-eye", "moody", "why", ["Why are you looking at me like that", "I didn’t do it. Whatever it is"]],
    ["think", "Kabu thinking", "moody", "why", ["Don’t think too hard, I can smell the smoke", "Take your time. No rush. Okay, some rush"]],
    ["nervous", "Kabu sweating", "moody", "why", ["What did you do, {me}", "That’s the face of someone who broke something"]],
    ["facepalm", "Kabu facepalming", "moody", "lol", ["I deserved that", "Is this about me or about your life in general"]],
    ["shock", "Kabu shocked", "moody", "why", ["I KNOW", "Close your beak, something will fly in"]],
    ["mindblown", "Kabu’s mind blown", "moody", "why", ["I have that effect on people", "Right?? I had to sit down"]],
    ["hide", "Kabu hiding", "moody", "aww", ["Come out. I already saw", "You can’t hide, I know where your charger is"]],
    ["no", "Kabu’s thumbs down", "moody", "no", ["Wow. One star", "Booo to you too"]],
    ["hungry", "Kabu drooling", "food", "food", ["Put your tongue back in and go eat", "What are you looking at? Is it momos? IS IT MOMOS"]],
    ["momo", "Kabu eating a momo", "food", "food", ["You’re eating WITHOUT me? Description. Now", "Save me one. I know you won’t, but say it"]],
    ["chai", "Kabu sipping chai", "food", "food", ["Two cups next time. I’ll bring the gossip", "That’s the most peaceful I’ve ever seen you"]],
    ["sick", "Kabu with a thermometer", "food", "aww", ["Are you okay? Real question. Medicine, water, bed", "Who let you get sick without permission"]],
    ["yawn", "Kabu yawning", "day", "ok", ["Now I’m yawning. Thanks for that", "Go sleep. I’ll guard the chat"]],
    ["sleep", "Kabu asleep", "day", "ok", ["How are you sending emojis in your sleep", "Good night, drooly :moon:"]],
    ["moon", "Kabu tucked in", "day", "ok", ["Good night. Dream about something with food in it", "Same moon. Say hi to it for me"]],
    ["wave", "Kabu waving", "day", "hi", ["Hi you", "Is that a hello wave or a bye wave. I’m nervous"]],
    ["yes", "Kabu’s thumbs up", "day", "yes", ["A thumbs up? What are we, coworkers?", "Approved. By Kabu and by me"]],
    ["phone", "Kabu on a call", "day", "yes", ["Call me then! Tonight. I’ll pick up on the first ring and pretend I wasn’t waiting", "Who are you calling? It better be me"]],
    ["suitcase", "Kabu packing", "day", "yes", ["Are you coming?? Don’t joke about this", "{days}. I’ve been packed since last week"]],
    ["umbrella", "Kabu in the rain", "day", "ok", ["Is it raining there? Window. Go. Now", "You finally took an umbrella. I’m so proud"]],
  ];
  const SHELVES = { recent: "Recent", happy: "Happy", love: "Love", moody: "Moods", food: "Food", day: "Every day" };
  const KEY = "coo.kabus.v1", BY = new Map(LIST.map((k) => [k[0], k])), FIND = /:([a-z]+):/g;
  const src = (name) => `./assets/kabu/${name}.webp`;
  const has = (name) => BY.has(name);

  /* ---------- Inside a message ---------- */
  const names = (text) => [...text.matchAll(FIND)].map((m) => m[1]).filter(has);
  const strip = (text) => text.replace(FIND, (all, n) => (has(n) ? " " : all)).replace(/\s+/g, " ").trim();
  const plain = (text) => text.replace(FIND, (all, n) => (has(n) ? `(${BY.get(n)[1]})` : all));
  const only = (text) => names(text).length > 0 && names(text).length <= 3 && !strip(text); // just emojis: show them big
  function rich(text) { // words and pictures, ready to put on the page
    const out = [];
    let at = 0;
    for (const m of text.matchAll(FIND)) {
      if (!has(m[1])) continue;
      if (m.index > at) out.push(text.slice(at, m.index));
      out.push(el("img", { className: "kabu-mini", src: src(m[1]), alt: BY.get(m[1])[1], draggable: false }));
      at = m.index + m[0].length;
    }
    if (at < text.length) out.push(text.slice(at));
    return out;
  }
  const means = (name) => BY.get(name)?.[3] ?? "any", replies = (name) => BY.get(name)?.[4] ?? [];

  /* ---------- The picker ---------- */
  let open = null;
  const recent = () => { const v = read(KEY); return Array.isArray(v) ? v.filter(has) : []; };
  // The message box. Words and Kabus sit on the same line, and a Kabu lands where the cursor is, like any emoji keyboard.
  // The rest of the app uses it like a normal text field: .value, .placeholder, .disabled, .focus().
  const mini = (name) => { const i = el("img", { className: "kabu-mini", src: src(name), alt: BY.get(name)[1], draggable: false }); i.dataset.kabu = name; return i; };
  const written = (node) => [...node.childNodes].map((n) => (n.nodeType === 3 ? n.data : n.dataset?.kabu ? `:${n.dataset.kabu}:` : n.nodeName === "BR" ? " " : n.childNodes ? written(n) : "")).join("");
  function writer(field, form) {
    let spot = null; // where the cursor was last
    const max = Number(field.dataset.max), value = () => written(field).replace(/[\u00a0\n\r]/g, " "), changed = () => field.dispatchEvent(new Event("input", { bubbles: true }));
    const atEnd = () => { const r = document.createRange(); r.selectNodeContents(field); r.collapse(false); return r; };
    const caret = (r) => { const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    const focus = field.focus.bind(field);
    Object.defineProperties(field, {
      value: { get: value, set: (v) => { field.replaceChildren(...rich(String(v)).map((x) => (typeof x === "string" ? x : mini(x.src.match(/(\w+)\.webp$/)[1])))); spot = null; } },
      placeholder: { get: () => field.dataset.placeholder ?? "", set: (v) => { field.dataset.placeholder = v; } },
      disabled: { get: () => field.contentEditable === "false", set: (v) => { field.contentEditable = String(!v); field.setAttribute("aria-disabled", String(Boolean(v))); } },
    });
    field.focus = (o) => { // with the picker open on a phone, don't bring the keyboard back over it
      if (open === form && phone.matches) return;
      const r = spot && field.contains(spot.startContainer) ? spot : atEnd();
      focus(o);
      caret(r);
    };
    document.addEventListener("selectionchange", () => { const s = getSelection(); if (s.rangeCount && field.contains(s.anchorNode)) spot = s.getRangeAt(0).cloneRange(); });
    field.put = (node) => { // into the text, at the cursor
      const r = spot && field.contains(spot.startContainer) ? spot : atEnd(), end = node.lastChild ?? node;
      r.deleteContents();
      r.insertNode(node);
      r.setStartAfter(end);
      r.collapse(true);
      spot = r.cloneRange();
      if (document.activeElement === field) caret(r); else if (!phone.matches) field.focus();
      field.scrollTop = field.scrollHeight;
      changed();
    };
    field.room = (n) => value().length + n <= max;
    field.addEventListener("beforeinput", (e) => {
      if (/^insert(Paragraph|LineBreak)$/.test(e.inputType)) { e.preventDefault(); if (!e.isComposing) form.requestSubmit(); return; }
      if (/^(format|insert(Ordered|Unordered|Horizontal|Link))/.test(e.inputType)) { e.preventDefault(); return; }
      if (/^insert/.test(e.inputType) && e.inputType !== "insertCompositionText" && !field.room((e.data ?? "").length) && getSelection().isCollapsed) e.preventDefault();
    });
    field.addEventListener("input", () => { if (!value().trim() && !field.querySelector("[data-kabu]") && !field.textContent) field.replaceChildren(); }); // browsers leave an empty line behind
    field.addEventListener("paste", (e) => {
      if (e.defaultPrevented || e.clipboardData.files.length) return;
      e.preventDefault();
      const text = e.clipboardData.getData("text/plain").replace(/\s+/g, " "), fits = text.slice(0, Math.max(0, max - value().length)), bit = document.createDocumentFragment();
      if (!fits) return;
      bit.append(...rich(fits).map((x) => (typeof x === "string" ? x : mini(x.src.match(/(\w+)\.webp$/)[1]))));
      field.put(bit);
    });
    field.addEventListener("drop", (e) => { if (!e.dataTransfer.files.length) e.preventDefault(); });
    field.addEventListener("pointerdown", () => { if (open === form && phone.matches) shut(); }); // tapping the text swaps the picker for the keyboard
  }
  function add(form, name) {
    const field = form.querySelector(".writer");
    if (!field.room(name.length + 2)) { toast("That message is full. Send it first.", "shock"); return; }
    field.put(mini(name));
    write(KEY, [name, ...recent().filter((n) => n !== name)].slice(0, 18));
    Sound.play("react", 0.35);
  }
  // One long list, like any emoji keyboard. The tabs jump to a shelf and follow along as you scroll.
  function paintPanel(panel, form) {
    const shelves = Object.entries(SHELVES).map(([k, t]) => [k, t, k === "recent" ? recent().slice(0, 8) : LIST.filter((x) => x[2] === k).map((x) => x[0])]).filter((x) => x[2].length);
    const heads = new Map(), list = el("div", { className: "kabu-list" }), bar = el("div", { className: "kabu-tabs" });
    for (const [k, t, all] of shelves) {
      const head = el("h3", { textContent: t });
      heads.set(k, head);
      list.append(head, el("div", { className: "kabu-grid" }, ...all.map((n) => el("button", { type: "button", title: BY.get(n)[1], ariaLabel: BY.get(n)[1], onclick: () => add(form, n) }, el("img", { loading: "lazy", src: src(n), alt: "" })))));
    }
    const mark = () => { // which shelf are we looking at?
      const end = list.scrollTop + list.clientHeight >= list.scrollHeight - 2, now = end && list.scrollTop > 0 ? shelves.at(-1)[0] : shelves.findLast(([k]) => heads.get(k).offsetTop <= list.scrollTop + 24)?.[0] ?? shelves[0][0];
      for (const b of bar.children) b.setAttribute("aria-pressed", String(b.dataset.shelf === now));
    };
    for (const [k, t] of shelves) { const b = el("button", { type: "button", textContent: t, onclick: () => list.scrollTo({ top: heads.get(k).offsetTop, behavior: calm.matches ? "auto" : "smooth" }) }); b.dataset.shelf = k; bar.append(b); }
    list.onscroll = mark;
    panel.replaceChildren(bar, list);
    return mark;
  }
  function shut() {
    if (!open) return;
    open.querySelector(".kabu-panel").hidden = true;
    open.querySelector(".kabu-open").setAttribute("aria-expanded", "false");
    open = null;
  }
  function attach(form) { // gives a chat its emoji button
    const input = form.querySelector(".writer"), panel = el("div", { className: "kabu-panel", hidden: true, ariaLabel: "Kabu emojis", onpointerdown: (e) => { if (e.pointerType === "mouse") e.preventDefault(); } }); // a click here keeps your cursor in the text
    const face = el("button", { type: "button", className: "kabu-open", title: "Kabu emojis", ariaLabel: "Kabu emojis", onclick: () => {
      if (open === form) { shut(); input.focus(); return; }
      shut();
      open = form;
      if (phone.matches) input.blur(); // the picker takes the place of the keyboard
      const mark = paintPanel(panel, form), chat = form.id === "chat-form" ? $("chat") : form.closest(".side-talk").querySelector(".film-chat");
      panel.hidden = false;
      mark();
      chat.scrollTop = chat.scrollHeight;
      face.setAttribute("aria-expanded", "true");
    } }, el("img", { src: src("smile"), alt: "" }));
    face.setAttribute("aria-expanded", "false");
    const box = el("div", { className: "kabu-field" });
    input.replaceWith(box);
    box.append(face, input);
    form.prepend(panel);
    writer(input, form);
  }
  function init() {
    for (const id of ["chat-form", "side-form", "banter-form"]) attach($(id));
    document.addEventListener("pointerdown", (e) => { if (open && !open.contains(e.target)) shut(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); shut(); } }, true);
  }
  return { LIST, init, names, strip, plain, only, rich, means, replies, has };
})();
