// Birthday picker: three little wheels for day, month and year.
// Spin them by touch, mouse wheel, click, arrow keys or by typing. The date lands in the hidden input.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ROW = 44; // height of one line on a wheel, same as in app.css

function ageOn(text, now = new Date()) {
  const [y, m, d] = text.split("-").map(Number);
  return now.getFullYear() - y - (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d) ? 1 : 0);
}
function birthdayText(text) {
  const [y, m, d] = text.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

// On big screens a picker sits over its field and stays on the screen. On phones CSS puts it at the bottom.
function placeSheet(sheet, field) {
  if (innerWidth <= 760) { sheet.style.left = sheet.style.top = ""; return; }
  const f = field.getBoundingClientRect();
  sheet.style.left = `${f.left + f.width / 2 - sheet.offsetWidth / 2}px`;
  sheet.style.top = `${Math.max(12, Math.min(f.top + f.height / 2 - sheet.offsetHeight / 2, innerHeight - sheet.offsetHeight - 12))}px`;
}

function birthdayPicker(box) {
  const input = box.querySelector("input"), open = box.querySelector(".born"), shown = open.querySelector("span");
  const make = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const thisYear = new Date().getFullYear(), smooth = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  const title = make("strong", { className: "wheel-date" }), hint = make("p", { className: "wheel-hint" });
  const done = make("button", { type: "button", className: "btn btn-dark", textContent: "That’s my birthday" });

  const wheel = (name, labels) => {
    const list = make("div", { className: "wheel", tabIndex: 0, role: "spinbutton", ariaLabel: name }, ...labels.map((t) => make("div", { textContent: t })));
    const w = { list, labels, at: 0, count: labels.length };
    let typed = "", timer, rolled = 0;
    w.go = (i, how = smooth) => { w.mark(Math.min(Math.max(i, 0), w.count - 1)); w.aim = w.at; list.scrollTo({ top: w.at * ROW, behavior: how }); };
    w.mark = (i) => {
      list.children[w.at]?.classList.remove("on");
      w.at = i;
      list.children[i].classList.add("on");
      list.setAttribute("aria-valuenow", i);
      list.setAttribute("aria-valuemin", 0);
      list.setAttribute("aria-valuemax", w.count - 1);
      list.setAttribute("aria-valuetext", labels[i]);
    };
    list.addEventListener("scroll", () => {
      const i = Math.min(Math.max(Math.round(list.scrollTop / ROW), 0), w.count - 1);
      if (w.aim !== undefined) { if (i === w.aim) w.aim = undefined; return; } // still gliding to where a click or key sent it
      if (i !== w.at) { w.mark(i); update(); }
    });
    list.addEventListener("pointerdown", () => { w.aim = undefined; });
    list.addEventListener("scrollend", () => { w.aim = undefined; });
    list.addEventListener("click", (e) => { const i = [...list.children].indexOf(e.target); if (i >= 0) { w.go(i); update(); } });
    list.addEventListener("wheel", (e) => { // one notch, one line
      e.preventDefault();
      rolled += e.deltaMode ? e.deltaY * 40 : e.deltaY;
      const n = Math.trunc(rolled / 50);
      if (!n) return;
      rolled = 0;
      w.go(w.at + Math.sign(n));
      update();
    }, { passive: false });
    list.addEventListener("keydown", (e) => {
      const jump = { ArrowUp: -1, ArrowDown: 1, PageUp: -10, PageDown: 10 }[e.key];
      if (jump) w.go(w.at + jump);
      else if (e.key === "Home") w.go(0);
      else if (e.key === "End") w.go(w.count - 1);
      else if (e.key === "Enter") { e.preventDefault(); if (!done.disabled) done.click(); return; }
      else if (/^[\da-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey) {
        clearTimeout(timer);
        typed += e.key.toLowerCase();
        timer = setTimeout(() => { typed = ""; }, 900);
        const exact = labels.findIndex((t) => t.toLowerCase() === typed), i = exact >= 0 ? exact : labels.findIndex((t) => t.toLowerCase().startsWith(typed));
        if (i >= 0) w.go(i);
      } else return;
      e.preventDefault();
      update();
    });
    return w;
  };
  const day = wheel("Day", Array.from({ length: 31 }, (_, i) => String(i + 1)));
  const month = wheel("Month", MONTHS);
  const year = wheel("Year", Array.from({ length: 100 }, (_, i) => String(thisYear - i)));
  const value = () => `${thisYear - year.at}-${String(month.at + 1).padStart(2, "0")}-${String(day.at + 1).padStart(2, "0")}`;

  function update() {
    day.count = new Date(thisYear - year.at, month.at + 1, 0).getDate(); // 28 to 31
    [...day.list.children].forEach((n, i) => { n.hidden = i >= day.count; });
    if (day.at >= day.count) day.go(day.count - 1);
    const age = ageOn(value());
    title.textContent = birthdayText(value());
    hint.textContent = age < 18 ? "Coo is for people aged 18 and over." : `You’re ${age}`;
    hint.classList.toggle("bad", age < 18);
    done.disabled = age < 18;
  }
  const sheet = make("div", { className: "wheel-box", popover: "auto", role: "dialog", ariaLabel: "Pick your birthday" },
    title, hint, make("div", { className: "wheels" }, day.list, month.list, year.list), done);
  box.append(sheet);

  open.popoverTargetElement = sheet;
  sheet.addEventListener("toggle", (e) => {
    const on = e.newState === "open";
    open.setAttribute("aria-expanded", String(on));
    if (!on) return;
    placeSheet(sheet, open);
    const [y, m, d] = (input.value || `${thisYear - 22}-06-15`).split("-").map(Number);
    year.go(thisYear - y, "instant"); month.go(m - 1, "instant"); day.count = 31; day.go(d - 1, "instant");
    for (const w of [day, month, year]) w.aim = undefined;
    update();
    day.list.focus({ preventScroll: true });
  });
  done.onclick = () => {
    input.picker.set(value());
    sheet.hidePopover();
    open.focus();
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };
  input.picker = {
    focus: () => open.focus(),
    set(text) {
      input.value = text;
      shown.textContent = text ? birthdayText(text) : "Pick your birthday";
      open.classList.toggle("empty", !text);
    },
  };
  input.picker.set("");
}
document.querySelectorAll(".birthday:not(.meeting)").forEach(birthdayPicker);
