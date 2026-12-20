// The page behind an invite link. The code sits after the # in the address, or is typed in.
// It is kept until sign-up is done, then app.html uses it to open the right home.
const joinForm = document.getElementById("join"), code = joinForm.elements.code, joinNote = document.getElementById("join-note");
const FACES = { w1: "#ffd9a0", w2: "#c9e6dd", w3: "#ffc2d8", w4: "#d5cff2", m1: "#ffc2d8", m2: "#c9e6dd", m3: "#d5cff2", m4: "#ffd9a0" };
const tidyCode = (v) => { const c = String(v).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^COO/, "").slice(0, 8); return c.length === 8 ? `COO-${c.slice(0, 4)}-${c.slice(4)}` : ""; };
const keepCode = (v) => { try { v ? localStorage.setItem("coo.invite", v) : localStorage.removeItem("coo.invite"); } catch { /* private mode: they can type it again inside */ } };
const say = (text, bad) => { joinNote.textContent = text; joinNote.classList.toggle("bad", Boolean(bad)); };

function welcome(who) {
  const name = String(who.n ?? "").slice(0, 20) || "Your partner", pic = Object.hasOwn(FACES, who.pic) ? who.pic : null;
  const round = document.createElement("span"), words = document.createElement("div"), strong = document.createElement("strong"), city = document.createElement("span");
  round.className = "round";
  if (pic) { const img = new Image(320, 320); img.src = `./assets/art/pic-${pic}.webp`; img.alt = ""; round.append(img); round.style.setProperty("--tone", FACES[pic]); } else round.textContent = name[0].toUpperCase();
  strong.textContent = name;
  city.textContent = `Waiting in ${String(who.c ?? "").slice(0, 30)}`;
  words.append(strong, city);
  document.getElementById("found").replaceChildren(round, words);
  document.getElementById("found").hidden = false;
  document.getElementById("join-title").textContent = `${name} saved you a place`;
  document.getElementById("join-line").textContent = `${name} made a home for the two of you on Coo. Make your account and walk in.`;
  document.getElementById("join-sign").hidden = false;
  document.getElementById("join-new").hidden = joinForm.hidden = true;
}
async function look(value) {
  const tidied = tidyCode(value), button = joinForm.querySelector("button");
  if (!tidied) { say("A code looks like COO-ABCD-2345.", true); code.focus(); return; }
  if (button.disabled) return;
  code.value = tidied;
  button.disabled = true;
  say("Looking for your partner…");
  try {
    const who = await call("coo_peek", { p_code: tidied });
    if (who) { keepCode(tidied); say(""); welcome(who); } else { keepCode(""); say("This invite was already used, or the code isn’t right. Ask your partner for a new link.", true); }
  } catch (err) { say(err.message, true); }
  button.disabled = false;
}
joinForm.addEventListener("input", () => say(""));
joinForm.addEventListener("submit", (e) => { e.preventDefault(); look(code.value); });
const given = tidyCode(location.hash.slice(1));
if (given) { keepCode(given); look(given); } // kept at once, so it isn't lost if you are already signed in
addEventListener("hashchange", () => location.reload());
