// The "when do you meet next" calendar. The chosen day gets a heart and lands in the hidden input.
function meetingPicker(box) {
  const input = box.querySelector("input"), open = box.querySelector(".born"), shown = open.querySelector("span");
  const make = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const icon = (d) => { const n = make("span", { className: "cal-icon" }); n.innerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`; return n; };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const from = (text) => { const [y, m, d] = text.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const last = () => { const d = today(); return new Date(d.getFullYear() + 3, d.getMonth(), d.getDate()); };
  const clamp = (d) => (d < today() ? today() : d > last() ? last() : d);
  const tidy = (d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  let at = today(); // the day the keyboard or mouse is on

  const title = make("strong", { className: "wheel-date", ariaLive: "polite" }), hint = make("p", { className: "wheel-hint" });
  const before = make("button", { type: "button", className: "back cal-step", ariaLabel: "Month before" }, icon("m15 18-6-6 6-6"));
  const after = make("button", { type: "button", className: "back cal-step", ariaLabel: "Month after" }, icon("m9 18 6-6-6-6"));
  const grid = make("div", { className: "cal-grid" });
  const names = make("div", { className: "cal-names", ariaHidden: "true" }, ...["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((t) => make("span", { textContent: t })));
  const sheet = make("div", { className: "wheel-box cal", popover: "auto", role: "dialog", ariaLabel: "Pick the day you’ll meet" }, make("div", { className: "cal-top" }, before, title, after), names, grid, hint);
  if (box.dataset.clear !== undefined) {
    const none = make("button", { type: "button", className: "text-btn", textContent: "We don’t know yet" });
    none.onclick = () => finish("");
    sheet.append(none);
  }
  box.append(sheet);

  function say(d) {
    const n = Math.round((d - today()) / 86400000);
    hint.textContent = n === 0 ? "Today!" : n === 1 ? "Tomorrow!" : `${n.toLocaleString("en-IN")} days to go`;
  }
  function draw(focus) {
    const y = at.getFullYear(), m = at.getMonth(), count = new Date(y, m + 1, 0).getDate();
    title.textContent = at.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    before.disabled = new Date(y, m, 1) <= today();
    after.disabled = new Date(y, m + 1, 1) > last();
    grid.replaceChildren(...Array.from({ length: count }, (_, i) => {
      const d = new Date(y, m, i + 1), text = iso(d), chosen = text === input.value;
      const b = make("button", { type: "button", textContent: i + 1, disabled: d < today() || d > last(), tabIndex: i + 1 === at.getDate() ? 0 : -1, ariaLabel: `${tidy(d)}${chosen ? ", chosen" : ""}` });
      if (i === 0) b.style.gridColumnStart = d.getDay() + 1;
      b.classList.toggle("chosen", chosen);
      b.classList.toggle("today", +d === +today());
      b.onclick = () => finish(text);
      b.onmouseenter = b.onfocus = () => say(b.disabled ? at : d);
      return b;
    }));
    say(at);
    if (focus) grid.children[at.getDate() - 1].focus({ preventScroll: true });
  }
  const turn = (n) => { const d = new Date(at.getFullYear(), at.getMonth() + n, 1); at = clamp(new Date(d.getFullYear(), d.getMonth(), Math.min(at.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))); };
  before.onclick = () => { turn(-1); draw(); };
  after.onclick = () => { turn(1); draw(); };
  grid.onmouseleave = () => say(at);
  grid.addEventListener("keydown", (e) => {
    const days = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (days) at = clamp(new Date(at.getFullYear(), at.getMonth(), at.getDate() + days));
    else if (e.key === "PageUp") turn(-1);
    else if (e.key === "PageDown") turn(1);
    else return;
    e.preventDefault();
    draw(true);
  });
  function finish(text) {
    input.picker.set(text);
    sheet.hidePopover();
    open.focus();
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  open.popoverTargetElement = sheet;
  sheet.addEventListener("toggle", (e) => {
    open.setAttribute("aria-expanded", String(e.newState === "open"));
    if (e.newState !== "open") return;
    at = clamp(input.value ? from(input.value) : today());
    draw(true);
    placeSheet(sheet, open);
  });
  input.picker = {
    focus: () => open.focus(),
    set(text) {
      input.value = text;
      shown.textContent = text ? tidy(from(text)) : "Pick a day";
      open.classList.toggle("empty", !text);
    },
  };
  input.picker.set("");
}
document.querySelectorAll(".meeting").forEach(meetingPicker);
