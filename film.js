// The film on the front page. Nothing loads until someone presses the button.
(() => {
  const open = document.getElementById("trailer-open");
  if (!open) return;
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d.map((p) => `<path d="${p}"/>`).join("")}</svg>`;
  const ICONS = {
    play: icon(["M7 4.5v15l12-7.500z"]), pause: icon(["M8 5v14", "M16 5v14"]), again: icon(["M3 12a9 9 0 1 0 3-6.700L3 8", "M3 3v5h5"]),
    loud: icon(["M11 5 6 9H3v6h3l5 4z", "M15.500 8.500a5 5 0 0 1 0 7", "M18.500 5.500a9 9 0 0 1 0 13"]), mute: icon(["M11 5 6 9H3v6h3l5 4z", "m16 9 5 6", "m21 9-5 6"]),
    full: icon(["M8 3H5a2 2 0 0 0-2 2v3", "M21 8V5a2 2 0 0 0-2-2h-3", "M3 16v3a2 2 0 0 0 2 2h3", "M16 21h3a2 2 0 0 0 2-2v-3"]), close: icon(["M6 6l12 12", "M18 6 6 18"]),
  };
  let box, video, part, quiet;
  const LENGTH = 134;
  const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const face = (b, name, label) => { if (b.dataset.now === name) return; b.dataset.now = name; b.innerHTML = ICONS[name]; b.ariaLabel = b.title = label; };
  function paint() {
    const length = video.duration || LENGTH;
    face(part.play, video.ended ? "again" : video.paused ? "play" : "pause", video.ended ? "Play again" : video.paused ? "Play" : "Pause");
    face(part.sound, video.muted ? "mute" : "loud", video.muted ? "Turn sound on" : "Mute");
    part.time.textContent = `${time(video.currentTime)} / ${time(length)}`;
    part.seek.value = video.currentTime / length * 1000;
    part.seek.style.setProperty("--at", `${video.currentTime / length * 100}%`);
    part.seek.setAttribute("aria-valuetext", `${time(video.currentTime)} of ${time(length)}`);
  }
  function awake() { // the controls step aside while it plays
    box.classList.remove("quiet");
    clearTimeout(quiet);
    quiet = setTimeout(() => { if (!video.paused && !box.querySelector(":focus-visible")) box.classList.add("quiet"); }, 2600);
  }
  // The host sends whole files only: no skipping ahead, and iPhones will not play that. So we bring the film in ourselves.
  const TYPE = 'video/mp4; codecs="avc1.640028,mp4a.40.2"';
  const sorry = () => { part.note.hidden = false; part.note.textContent = "The film didn’t load. Please close this and try again."; box.dataset.failed = "1"; };
  async function bring(url, each) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    const size = Number(r.headers.get("content-length")) || 0, reader = r.body.getReader();
    for (let got = 0; ;) { const { done, value } = await reader.read(); if (done) return; got += value.length; await each(value, size ? got / size : 0); }
  }
  function load() {
    if (window.MediaSource?.isTypeSupported(TYPE)) { // plays while it arrives
      const media = new MediaSource();
      video.src = URL.createObjectURL(media);
      media.addEventListener("sourceopen", async () => {
        try {
          const track = media.addSourceBuffer(TYPE), ready = () => new Promise((ok, no) => { track.addEventListener("updateend", ok, { once: true }); track.addEventListener("error", no, { once: true }); });
          media.duration = LENGTH;
          await bring("./assets/coo-film-live.mp4?v=1", async (piece) => { const wait = ready(); track.appendBuffer(piece); await wait; });
          media.endOfStream();
        } catch { sorry(); }
      }, { once: true });
      return;
    }
    const pieces = []; // everyone else waits for the whole film, with a little count
    part.note.hidden = false;
    part.note.textContent = "Getting the film…";
    bring("./assets/coo-film.mp4?v=1", (piece, k) => { pieces.push(piece); if (k) part.note.textContent = `Getting the film… ${Math.round(k * 100)}%`; })
      .then(() => { part.note.hidden = true; video.src = URL.createObjectURL(new Blob(pieces, { type: "video/mp4" })); if (box.open) start(); }).catch(sorry);
  }
  const start = () => video.play().catch(() => paint()); // some browsers want one more tap
  const toggle = () => { video.paused || video.ended ? start() : video.pause(); awake(); };
  function build() {
    box = document.createElement("dialog");
    box.className = "trailer";
    box.ariaLabel = "The film about Coo";
    box.innerHTML = `<div class="trailer-box"><video playsinline preload="auto" poster="./assets/art/film-poster.webp"></video><p class="trailer-note" data-part="note" role="status" hidden></p>
      <button class="trailer-close" type="button" data-part="close" aria-label="Close the film" title="Close">${ICONS.close}</button>
      <div class="trailer-bar"><button type="button" data-part="play"></button><button type="button" data-part="sound"></button><input type="range" min="0" max="1000" value="0" step="1" data-part="seek" aria-label="Where you are in the film"><time data-part="time"></time><button type="button" data-part="full" aria-label="Full screen" title="Full screen">${ICONS.full}</button></div></div>`;
    document.body.append(box);
    video = box.querySelector("video");
    part = Object.fromEntries([...box.querySelectorAll("[data-part]")].map((n) => [n.dataset.part, n]));
    part.play.onclick = toggle;
    video.onclick = () => { if (box.classList.contains("quiet") && matchMedia("(hover:none)").matches) awake(); else toggle(); };
    part.sound.onclick = () => { video.muted = !video.muted; awake(); };
    part.seek.oninput = () => { video.currentTime = part.seek.value / 1000 * (video.duration || LENGTH); awake(); };
    part.close.onclick = () => box.close();
    part.full.hidden = !(document.fullscreenEnabled || video.webkitEnterFullscreen);
    part.full.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (video.requestFullscreen) video.requestFullscreen(); else video.webkitEnterFullscreen(); };
    document.addEventListener("fullscreenchange", () => { video.controls = document.fullscreenElement === video; });
    for (const e of ["play", "pause", "ended", "timeupdate", "volumechange", "loadedmetadata", "seeked"]) video.addEventListener(e, paint);
    for (const e of ["pause", "ended"]) video.addEventListener(e, awake);
    video.onerror = sorry;
    box.addEventListener("pointermove", awake);
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // a click outside the film
    box.addEventListener("close", () => { video.pause(); clearTimeout(quiet); document.documentElement.style.overflow = ""; open.focus({ preventScroll: true }); });
    box.addEventListener("keydown", (e) => {
      awake();
      if (e.target.closest("button,input") && e.key !== "m") return;
      if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); } else if (e.key === "m") video.muted = !video.muted;
      else if (e.key === "ArrowRight") video.currentTime += 5; else if (e.key === "ArrowLeft") video.currentTime -= 5;
    });
  }
  open.onclick = () => {
    if (box?.dataset.failed) { box.remove(); box = null; } // try again from the start
    const fresh = !box;
    if (fresh) { build(); load(); }
    if (video.ended) video.currentTime = 0;
    document.documentElement.style.overflow = "hidden";
    box.showModal();
    paint();
    awake();
    start();
  };
})();
