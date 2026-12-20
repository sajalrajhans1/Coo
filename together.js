// What two real people share: their photos, statuses, wishes, Kabu's journey and whose turn it is in a game.
// Guests never use this. The database side is in supabase/setup.sql.
const Us = (() => {
  /* ---------- Photos ---------- */
  // A shared photo is written as "p:" and its id. It is fetched once, then kept in this browser.
  const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", SHELF = "coo-photos";
  const kept = new Map(), wanted = new Set();
  let timer = 0;
  const isPhoto = (p) => typeof p === "string" && p.startsWith("p:") && ID.test(p.slice(2));
  function url(p) { // the picture, or an empty one that fills itself in when the photo arrives
    const id = p.slice(2);
    if (kept.has(id)) return kept.get(id);
    if (!wanted.has(id)) { wanted.add(id); clearTimeout(timer); timer = setTimeout(load, 30); }
    return `${BLANK}#${id}`;
  }
  const shelf = () => caches.open(SHELF).catch(() => null);
  async function arrived(id, data, save) {
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(data)) return;
    kept.set(id, data);
    wanted.delete(id);
    for (const img of document.querySelectorAll(`img[src$="#${id}"]`)) img.src = data;
    if (save) (await shelf())?.put(`/photo/${id}`, new Response(data)).catch(() => {});
  }
  async function load() {
    const ids = [...wanted], box = await shelf(), left = [];
    for (const id of ids) { const hit = await box?.match(`/photo/${id}`); if (hit) await arrived(id, await hit.text()); else left.push(id); }
    while (left.length && live) {
      const some = left.splice(0, 6);
      try { const got = await call("coo_photos", { p_ids: some }); for (const [id, data] of Object.entries(got ?? {})) await arrived(id, data, true); } catch { /* asked again the next time it is shown */ }
      some.forEach((id) => wanted.delete(id));
    }
  }
  async function upload(data) { // gives back its "p:" name
    if (isPhoto(data)) return data;
    const id = await call("coo_photo_add", { p_data: data });
    await arrived(id, data, true);
    return `p:${id}`;
  }
  const forget = () => { kept.clear(); try { caches.delete(SHELF); } catch { /* not allowed here */ } };

  /* ---------- Reading and keeping ---------- */
  const my = (kind, slot = "") => shared?.my?.[kind]?.[slot], their = (kind, slot = "") => shared?.their?.[kind]?.[slot]; // null: sealed until you have answered too
  const all = (side, kind) => shared?.[side]?.[kind] ?? {};
  async function keepIt(kind, slot, data) {
    await call("coo_keep", { p_kind: kind, p_slot: slot, p_data: data });
    await after();
  }
  async function after() { Movie.ping(); await sync(); } // tell your partner's screen to look, then look yourself
  const text = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");

  // Puts the couple's latest into the same places the guest's home uses, so every screen works for both.
  function apply(h) {
    const me = h.my?.me?.[""] ?? {}, today = todayText(), snap = h.my?.snap?.[today]?.p;
    home.about = aboutOf(me);
    home.them = aboutOf(h.their?.me?.[""]);
    home.born = /^\d{4}-\d\d-\d\d$/.test(me.born) ? me.born : null;
    Object.assign(home.life, {
      steps: Number(h.steps) || 0, done: h.done ?? {}, note: text(h.envelope, 280),
      status: Object.hasOwn(STATUSES, h.my?.mood?.[""]?.k) ? h.my.mood[""].k : null,
      wishes: Object.entries(h.my?.wish ?? {}).sort(([a], [b]) => (a < b ? -1 : 1)).map(([, w]) => text(w?.t, 60)),
      photo: isPhoto(snap) ? { day: today, src: snap } : null,
    });
  }
  const status = () => { const k = their("mood")?.k; return Object.hasOwn(STATUSES, k) ? k : null; };
  const snap = () => { const p = their("snap", todayText())?.p; return isPhoto(p) ? p : null; };
  const wishes = () => Object.values(all("their", "wish")); // sealed ones are null
  const wishTexts = () => wishes().map((w) => text(w?.t, 60)).filter(Boolean);

  /* ---------- Whose turn is it? ---------- */
  const doodles = (h = shared) => Object.entries(h?.their?.doodle ?? {}).filter(([slot, d]) => !h.my?.guess?.[slot] && isPhoto(d?.p) && text(d?.w, 20)).sort(([a], [b]) => (a < b ? -1 : 1));
  function waiting(h = shared) { // the games your partner has played and you haven't
    if (!h) return [];
    const sealed = (o) => Object.values(o ?? {}).includes(null), f = h.four;
    return [
      sealed(h.theirs) && "brain", sealed(h.their?.likely) && "likely", sealed(h.their?.pillow) && "pillow", doodles(h).length && "doodle",
      f && !f.over && f.turn === h.side && f.board?.includes(h.side === "a" ? "b" : "a") && "four",
      (h.their?.momo?.[""]?.n ?? 0) > (h.my?.momo?.[""]?.saw ?? 0) && "momo",
    ].filter(Boolean);
  }
  return { isPhoto, url, upload, forget, my, their, all, keepIt, after, apply, status, snap, wishes, wishTexts, doodles, waiting, text };
})();

/* ---------- Inviting your partner ---------- */
const INVITE_KEY = "coo.invite"; // a code that came with a link, kept until you are through the door
const Invite = (() => {
  const tidy = (v) => { const c = String(v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^COO/, "").slice(0, 8); return c.length === 8 ? `COO-${c.slice(0, 4)}-${c.slice(4)}` : ""; };
  const kept = () => { try { return tidy(localStorage.getItem(INVITE_KEY)); } catch { return ""; } };
  const forget = () => { try { localStorage.removeItem(INVITE_KEY); } catch { /* nothing kept */ } };
  const link = () => `${new URL("./join.html", location.href).href.split(/[?#]/)[0]}#${shared.code}`; // the code sits after the #, so it never reaches a server's logs
  const words = () => `${yours().n}, I made us a little home on Coo. Come in: ${link()}`;
  async function copy(b, text, done = "Copied") {
    const was = b.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = done; setTimeout(() => { b.textContent = was; }, 2200); } catch { toast("Press and hold the link to copy it."); }
  }
  // The invite itself: used at the end of onboarding and from Home.
  function panel() {
    const url = el("input", { readOnly: true, value: link(), ariaLabel: "Your invite link", onclick: (e) => e.target.select() });
    const ways = [el("a", { className: "btn btn-warm", href: `https://wa.me/?text=${encodeURIComponent(words())}`, target: "_blank", rel: "noopener", textContent: "Send on WhatsApp" })];
    if (navigator.share) ways.push(button("Share another way", "btn-light", () => navigator.share({ title: "Our home on Coo", text: words() }).catch(() => {})));
    return [
      el("div", { className: "ticket" }, el("div", {}, el("small", { textContent: `${mine().n} and ${yours().n}` }), el("strong", { textContent: shared.code }), el("span", { textContent: "Works once, for one person" })),
        el("button", { type: "button", textContent: "Copy code", onclick: (e) => copy(e.currentTarget, shared.code) })),
      el("div", { className: "link-row" }, url, el("button", { type: "button", className: "btn btn-dark", textContent: "Copy link", onclick: (e) => copy(e.currentTarget, link()) })),
      el("div", { className: "ways" }, ...ways),
    ];
  }
  function open() {
    $("invite-title").textContent = `Invite ${yours().n}`;
    $("invite-body").replaceChildren(...panel());
    $("invite").showModal();
  }
  return { tidy, kept, forget, panel, open };
})();
