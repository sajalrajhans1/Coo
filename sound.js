// Small sounds, made in ElevenLabs. Browsers only allow sound after your first tap or key press,
// so the files are fetched then. Everything goes through one quiet volume, and the switch in Settings turns it all off.
const Sound = (() => {
  const KEY = "coo.sound.v1", LEVEL = 0.55;
  const NAMES = ["message", "invite", "send", "coo", "win", "lose", "match", "miss", "pop", "gold", "chilli", "coin", "tick", "projector", "react", "saved"];
  const files = new Map(), lastPlayed = {};
  let box = null, out = null, on = true;

  function wake() {
    if (!on) return;
    if (!box) {
      const Maker = window.AudioContext ?? window.webkitAudioContext;
      if (!Maker) return;
      box = new Maker();
      out = box.createGain();
      out.gain.value = LEVEL;
      out.connect(box.destination);
      for (const name of NAMES) files.set(name, fetch(`./assets/sounds/${name}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => (b ? box.decodeAudioData(b) : null)).catch(() => null));
    }
    if (box.state === "suspended") box.resume().catch(() => {});
  }
  async function play(name, volume = 1) {
    if (!on || !box || box.state !== "running") return;
    const now = performance.now();
    if (now - (lastPlayed[name] ?? -1000) < 70) return; // never the same sound on top of itself
    lastPlayed[name] = now;
    const clip = await files.get(name);
    if (!clip || !on || performance.now() - now > 400) return; // a late sound is worse than none
    const from = box.createBufferSource(), gain = box.createGain();
    from.buffer = clip;
    gain.gain.value = volume;
    from.connect(gain).connect(out);
    from.start();
  }
  function paint() {
    const b = $("sound");
    b.setAttribute("aria-pressed", String(on));
    b.title = b.ariaLabel = on ? "Turn sounds off" : "Turn sounds on";
    b.replaceChildren(icon(on ? "volume-2" : "volume-x"));
  }
  function init() {
    on = read(KEY) !== false;
    for (const how of ["pointerdown", "keydown"]) addEventListener(how, wake, { passive: true });
    paint();
    $("sound").onclick = () => {
      on = !on;
      write(KEY, on);
      paint();
      if (on) { wake(); setTimeout(() => play("message"), 150); }
    };
  }
  return { init, play, isOn: () => on };
})();
