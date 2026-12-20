// Places: Indian cities live here. The rest of the world is in assets/places.bin and arrives when someone opens the list.
// Each city: where it is, its state, another name people type, its country and its time zone.
const CITIES = {
  Agra: [27.18, 78.01, "Uttar Pradesh"], Ahmedabad: [23.02, 72.57, "Gujarat", "Amdavad"], Ajmer: [26.45, 74.64, "Rajasthan"], Aligarh: [27.89, 78.08, "Uttar Pradesh"],
  Amritsar: [31.63, 74.87, "Punjab"], Bathinda: [30.21, 74.95, "Punjab"], Belagavi: [15.85, 74.5, "Karnataka", "Belgaum"], Bengaluru: [12.97, 77.59, "Karnataka", "Bangalore"],
  Bhilai: [21.21, 81.38, "Chhattisgarh"], Bhopal: [23.26, 77.41, "Madhya Pradesh"], Bhubaneswar: [20.3, 85.82, "Odisha"], Bikaner: [28.02, 73.31, "Rajasthan"],
  Chandigarh: [30.73, 76.78, "Chandigarh"], Chennai: [13.08, 80.27, "Tamil Nadu", "Madras"], "Chhatrapati Sambhajinagar": [19.88, 75.34, "Maharashtra", "Aurangabad"],
  Coimbatore: [11.02, 76.96, "Tamil Nadu", "Kovai"], Cuttack: [20.46, 85.88, "Odisha"], Dehradun: [30.32, 78.03, "Uttarakhand"], Delhi: [28.61, 77.21, "Delhi", "New Delhi"],
  Dhanbad: [23.8, 86.43, "Jharkhand"], Dharamshala: [32.22, 76.32, "Himachal Pradesh"], Durgapur: [23.52, 87.31, "West Bengal"], Erode: [11.34, 77.72, "Tamil Nadu"],
  Faridabad: [28.41, 77.31, "Haryana"], Gandhinagar: [23.22, 72.65, "Gujarat"], Gangtok: [27.33, 88.61, "Sikkim"], Ghaziabad: [28.67, 77.45, "Uttar Pradesh"],
  Gorakhpur: [26.76, 83.37, "Uttar Pradesh"], Guntur: [16.31, 80.44, "Andhra Pradesh"], Gurugram: [28.46, 77.03, "Haryana", "Gurgaon"], Guwahati: [26.14, 91.74, "Assam"],
  Gwalior: [26.22, 78.18, "Madhya Pradesh"], Hubballi: [15.36, 75.12, "Karnataka", "Hubli"], Hyderabad: [17.39, 78.49, "Telangana"], Imphal: [24.82, 93.94, "Manipur"],
  Indore: [22.72, 75.86, "Madhya Pradesh"], Itanagar: [27.08, 93.61, "Arunachal Pradesh"], Jabalpur: [23.18, 79.99, "Madhya Pradesh"], Jaipur: [26.91, 75.79, "Rajasthan"],
  Jalandhar: [31.33, 75.58, "Punjab"], Jammu: [32.73, 74.86, "Jammu and Kashmir"], Jamshedpur: [22.8, 86.2, "Jharkhand"], Jhansi: [25.45, 78.57, "Uttar Pradesh"],
  Jodhpur: [26.24, 73.02, "Rajasthan"], Kannur: [11.87, 75.37, "Kerala"], Kanpur: [26.45, 80.33, "Uttar Pradesh"], Kharagpur: [22.35, 87.23, "West Bengal"],
  Kochi: [9.93, 76.27, "Kerala", "Cochin"], Kolhapur: [16.7, 74.24, "Maharashtra"], Kolkata: [22.57, 88.36, "West Bengal", "Calcutta"], Kota: [25.21, 75.86, "Rajasthan"],
  Kottayam: [9.59, 76.52, "Kerala"], Kozhikode: [11.26, 75.78, "Kerala", "Calicut"], Kurukshetra: [29.97, 76.88, "Haryana"], Leh: [34.16, 77.58, "Ladakh"],
  Lucknow: [26.85, 80.95, "Uttar Pradesh"], Ludhiana: [30.9, 75.86, "Punjab"], Madurai: [9.93, 78.12, "Tamil Nadu"], Mangaluru: [12.91, 74.86, "Karnataka", "Mangalore"],
  Manipal: [13.35, 74.79, "Karnataka", "Udupi"], Meerut: [28.98, 77.71, "Uttar Pradesh"], Mumbai: [19.08, 72.88, "Maharashtra", "Bombay"], Mysuru: [12.3, 76.64, "Karnataka", "Mysore"],
  Nagpur: [21.15, 79.09, "Maharashtra"], Nashik: [20.0, 73.79, "Maharashtra", "Nasik"], "Navi Mumbai": [19.03, 73.03, "Maharashtra", "New Bombay"], Noida: [28.54, 77.39, "Uttar Pradesh"],
  Panaji: [15.49, 73.83, "Goa", "Panjim"], Patiala: [30.34, 76.39, "Punjab"], Patna: [25.59, 85.14, "Bihar"], Pilani: [28.37, 75.6, "Rajasthan"],
  Prayagraj: [25.44, 81.85, "Uttar Pradesh", "Allahabad"], Puducherry: [11.94, 79.81, "Puducherry", "Pondicherry"], Pune: [18.52, 73.86, "Maharashtra", "Poona"], Raipur: [21.25, 81.63, "Chhattisgarh"],
  Rajkot: [22.3, 70.8, "Gujarat"], Ranchi: [23.34, 85.31, "Jharkhand"], Roorkee: [29.85, 77.89, "Uttarakhand"], Rourkela: [22.26, 84.85, "Odisha"],
  Salem: [11.66, 78.15, "Tamil Nadu"], Shillong: [25.58, 91.89, "Meghalaya"], Shimla: [31.1, 77.17, "Himachal Pradesh", "Simla"], Silchar: [24.83, 92.78, "Assam"],
  Siliguri: [26.73, 88.4, "West Bengal"], Solapur: [17.66, 75.91, "Maharashtra"], Srinagar: [34.08, 74.8, "Jammu and Kashmir"], Surat: [21.17, 72.83, "Gujarat"],
  Thane: [19.22, 72.98, "Maharashtra"], Thiruvananthapuram: [8.52, 76.94, "Kerala", "Trivandrum"], Thrissur: [10.53, 76.21, "Kerala", "Trichur"], Tiruchirappalli: [10.79, 78.7, "Tamil Nadu", "Trichy"],
  Tirupati: [13.63, 79.42, "Andhra Pradesh"], Udaipur: [24.59, 73.71, "Rajasthan"], Ujjain: [23.18, 75.78, "Madhya Pradesh"], Vadodara: [22.31, 73.18, "Gujarat", "Baroda"],
  Varanasi: [25.32, 82.97, "Uttar Pradesh", "Banaras"], Vellore: [12.92, 79.13, "Tamil Nadu", "VIT"], Vijayawada: [16.51, 80.65, "Andhra Pradesh"], Visakhapatnam: [17.69, 83.22, "Andhra Pradesh", "Vizag"],
  Warangal: [17.97, 79.59, "Telangana"],
};

// The whole world: countries, their states, and 31,000 cities. (Names and positions: GeoNames, CC BY 4.0)
const Places = (() => {
  const KEPT = "coo.places.v1"; // the cities you two use, so the app knows them before the world arrives
  for (const c of Object.values(CITIES)) { c[3] ??= ""; c[4] = "India"; c[5] = "Asia/Kolkata"; }
  const keptNow = () => { try { return JSON.parse(localStorage.getItem(KEPT)) ?? {}; } catch { return {}; } };
  for (const [k, v] of Object.entries(keptNow())) if (!Object.hasOwn(CITIES, k) && Array.isArray(v) && Number.isFinite(v[0]) && Number.isFinite(v[1])) CITIES[k] = v;
  const flat = (t) => t.normalize("NFD").replace(/[\u0300-\u036f’'.]/g, "").replace(/-/g, " ").replace(/ı/g, "i").toLowerCase();
  let all = null, countries = null, coming = null; // every city in one list, and country > state > cities
  const start = () => Object.entries(CITIES).map(([key, [, , state, also, country]]) => ({ key, name: key, state, country, also, size: 6, f: flat(key), fa: flat(also) }));
  function open(text) {
    const lines = text.split("\n"), zones = lines[0].slice(1).split(";"), cities = [], map = new Map();
    let country, state, place;
    for (const l of lines.slice(1)) {
      if (l[0] === "=") { country = l.slice(1); map.set(country, new Map()); continue; }
      if (l[0] === "+") { state = l.slice(1); place = []; map.get(country).set(state, place); continue; }
      const [name, la, lo, zone, size, other, also = ""] = l.split(";"), key = other || name;
      if (!Object.hasOwn(CITIES, key) || CITIES[key][4] !== "India") CITIES[key] = [+la, +lo, state, also, country, zones[zone]];
      const c = { key, name, state, country, also, size: +size, f: flat(name), fa: flat(also) };
      cities.push(c);
      place.push(c);
    }
    all = cities;
    countries = map;
  }
  // Small enough to carry because it is zipped. Old browsers that cannot unzip it keep the Indian cities.
  const load = () => coming ??= (async () => {
    const r = await fetch("./assets/places.bin?v=1");
    if (!r.ok) throw new Error("places");
    open(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text());
  })().catch(() => { setTimeout(() => { coming = null; }, 3000); });
  async function know(...names) { // makes sure we can measure from these, then remembers them
    const want = names.filter((n) => typeof n === "string" && n);
    if (want.some((n) => !Object.hasOwn(CITIES, n))) await load();
    const kept = Object.fromEntries(want.filter((n) => Object.hasOwn(CITIES, n) && CITIES[n][4] !== "India").map((n) => [n, CITIES[n]]));
    if (Object.keys(kept).length) try { localStorage.setItem(KEPT, JSON.stringify(Object.fromEntries(Object.entries({ ...keptNow(), ...kept }).slice(-12)))); } catch { /* private mode */ }
  }
  // Best matches first: the name, another name for it, a word inside it. Bigger cities win ties.
  function find(text) {
    const q = flat(text.trim());
    if (!q) return [];
    const [head, ...rest] = q.split(/\s*,\s*/), more = rest.join(" "), hits = [];
    for (const c of all ?? start()) {
      const s = c.f === head || c.fa === head ? 0 : c.f.startsWith(head) ? 1 : c.fa && c.fa.startsWith(head) ? 1.5 : c.f.includes(` ${head}`) ? 4 : 9;
      if (s < 9 && (!more || flat(`${c.state} ${c.country}`).includes(more))) hits.push([s * 3 - c.size, c]);
    }
    return hits.sort((a, b) => a[0] - b[0] || a[1].f.localeCompare(b[1].f)).slice(0, 50).map(([, c]) => c);
  }
  const lands = (text) => { const q = flat(text.trim()); return q && countries ? [...countries.keys()].filter((c) => flat(c).startsWith(q) || flat(c).includes(` ${q}`)).slice(0, 4) : []; };
  const states = (text) => { const q = flat(text.trim()); return q.length > 2 && countries ? [...countries].flatMap(([c, m]) => [...m.keys()].filter((s) => s && flat(s).startsWith(q)).map((s) => [c, s])).slice(0, 3) : []; };
  const full = (key) => { const c = CITIES[key]; return c ? [...new Set([c[2], c[4]])].filter((x) => x && x !== key).join(", ") : ""; };
  const zone = (key) => CITIES[key]?.[5] ?? null;
  const home = () => { // the biggest city that keeps the same time as this device
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return /Kolkata|Calcutta/.test(z) || !all ? null : all.filter((c) => zone(c.key) === z).sort((a, b) => b.size - a.size)[0]?.key ?? null;
  };
  return { load, know, find, lands, states, full, zone, home, flat, get tree() { return countries; } };
})();

// Turns a text input into a list you can search or walk through: country, then state, then city. The input always ends up holding a real city.
let cityLists = 0;
function cityPicker(input, start) {
  const make = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const list = make("ul", { className: "city-list", id: `cities-${++cityLists}`, popover: "manual", role: "listbox", ariaLabel: "Places" });
  document.body.append(list);
  input.defaultValue = start;
  for (const [k, v] of Object.entries({ role: "combobox", "aria-expanded": "false", "aria-controls": list.id, "aria-autocomplete": "list", autocomplete: "off", spellcheck: "false", placeholder: "Search any city in the world" })) input.setAttribute(k, v);
  let found = [], at = -1, kept = start, country = null, state = null, looking = false;

  const isOpen = () => list.matches(":popover-open");
  function place() {
    const f = input.getBoundingClientRect(), seen = visualViewport ?? { height: innerHeight, offsetTop: 0 };
    const below = seen.offsetTop + seen.height - f.bottom - 20, above = f.top - seen.offsetTop - 20, up = below < 220 && above > below;
    list.style.width = `${f.width}px`;
    list.style.left = `${f.left}px`;
    list.style.maxHeight = `${Math.max(120, Math.min(336, up ? above : below))}px`;
    list.style.top = up ? "auto" : `${f.bottom + 8}px`;
    list.style.bottom = up ? `${innerHeight - f.top + 8}px` : "auto";
  }
  function point(i) {
    list.children[at]?.classList.remove("on");
    at = i;
    const row = found[i] && list.children[i];
    row?.classList.add("on");
    if (row) {
      const top = row.classList.contains("up") ? 0 : list.querySelector(".up")?.offsetHeight ?? 0; // the way back stays on top
      input.setAttribute("aria-activedescendant", row.id);
      if (row.offsetTop < list.scrollTop + top + 8) list.scrollTop = row.offsetTop - top - 8;
      else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight - 8) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight + 8;
    } else input.removeAttribute("aria-activedescendant");
  }
  const many = (n, one, all) => `${n.toLocaleString("en-IN")} ${n === 1 ? one : all}`;
  // What to show: the search results, or the next step down from where you are.
  function rows(q) {
    const tree = Places.tree, city = (c, small) => ({ name: c.name, small, city: c.key });
    if (q) return [
      ...Places.lands(q).map((c) => ({ name: c, small: "Country", go: [c, null] })),
      ...Places.find(q).map((c) => city(c, c.also && Places.flat(c.also).startsWith(Places.flat(q)) && !c.f.startsWith(Places.flat(q)) ? c.also : Places.full(c.key) || c.country)),
      ...Places.states(q).map(([c, s]) => ({ name: s, small: c, go: [c, s] })),
    ];
    if (!tree) return Object.keys(CITIES).map((k) => ({ name: k, small: CITIES[k][2], city: k }));
    const counted = (m) => [...m.values()].reduce((n, l) => n + l.length, 0);
    if (!country) {
      const here = CITIES[kept]?.[4], one = (c) => ({ name: c, small: many(counted(tree.get(c)), "city", "cities"), go: [c, null] });
      return [...(tree.has(here) ? [one(here)] : []), ...[...tree.keys()].filter((c) => c !== here).map(one)];
    }
    const land = tree.get(country);
    if (!state && land.size > 1) return [{ name: country, up: [null, null] }, ...[...land].map(([s, l]) => ({ name: s || "Other places", small: many(l.length, "city", "cities"), go: [country, s || " "] }))];
    const cities = land.size > 1 ? land.get(state === " " ? "" : state) : [...land.values()][0];
    return [{ name: land.size > 1 ? `${state === " " ? "Other places" : state}, ${country}` : country, up: land.size > 1 ? [country, null] : [null, null] }, ...cities.map((c) => city(c, c.also))];
  }
  const NS = "http://www.w3.org/2000/svg";
  const arrow = (d) => { const s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "icon"); p.setAttribute("d", d); s.append(p); return s; };
  function show(text) {
    const q = text.trim();
    found = rows(q);
    list.replaceChildren(...found.map((r, i) => {
      const hit = q && Places.flat(r.name).startsWith(Places.flat(q)) ? q.length : 0;
      const row = make("li", { id: `${list.id}-${i}`, role: "option", ariaSelected: String(r.city === kept), className: r.up ? "up" : r.go ? "more" : "" },
        ...(r.up ? [arrow("m15 18-6-6 6-6")] : []), make("span", {}, make("b", { textContent: r.name.slice(0, hit) }), r.name.slice(hit)), make("small", { textContent: r.small ?? "" }), ...(r.go ? [arrow("m9 18 6-6-6-6")] : []));
      if (r.up) row.ariaLabel = `Back from ${r.name}`;
      row.onclick = () => pick(r);
      return row;
    }));
    if (!found.length) list.append(make("li", { className: "none", textContent: looking ? "Looking around the world…" : `We can’t find “${q}”. Try the nearest big city.` }));
    if (!isOpen()) { place(); list.showPopover(); input.setAttribute("aria-expanded", "true"); }
    place();
    point(-1);
    list.scrollTop = 0;
    const now = found.findIndex((r) => r.city === kept);
    if (found.length) point(q ? Math.max(0, found.findIndex((r) => r.city)) : now >= 0 ? now : found[0].up && found[1] ? 1 : 0);
    if (q) list.scrollTop = 0;
  }
  function pick(r) {
    if (r.city) { choose(r.city); return; }
    [country, state] = r.go ?? r.up;
    input.value = "";
    show("");
  }
  function hide() {
    if (isOpen()) list.hidePopover();
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function choose(name) {
    input.value = kept = name;
    Places.know(name);
    hide();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  const open = () => {
    if (input.disabled || isOpen()) return;
    kept = Object.hasOwn(CITIES, input.value) ? input.value : kept;
    country = state = null;
    input.select();
    show("");
    if (!Places.tree) { looking = true; Places.load().then(() => { looking = false; if (isOpen()) show(input.value === kept ? "" : input.value); }); }
  };
  input.addEventListener("click", open);
  input.addEventListener("input", (e) => { e.stopPropagation(); show(input.value); }); // half a name is not a city yet
  input.addEventListener("change", (e) => { if (!Object.hasOwn(CITIES, input.value)) e.stopPropagation(); });
  input.addEventListener("blur", () => { // leaving takes an exact name, or puts the last city back
    const typed = Places.flat(input.value.trim()), best = typed && Places.find(input.value)[0];
    if (isOpen()) best && (best.f === typed || best.fa === typed || Places.flat(best.key) === typed) && Places.flat(kept) !== typed ? choose(best.key) : (input.value = kept);
    hide();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen()) open();
      else if (found.length) point((at + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length);
    } else if (e.key === "Enter" && isOpen()) {
      e.preventDefault();
      if (found[at]) pick(found[at]);
    } else if (e.key === "Escape" && isOpen()) {
      e.stopPropagation();
      input.value = kept;
      hide();
    }
  });
  list.addEventListener("pointerdown", (e) => e.preventDefault()); // keep typing while you scroll the list
  list.addEventListener("pointermove", (e) => { const i = [...list.children].indexOf(e.target.closest("li")); if (e.pointerType === "mouse" && found[i] && i !== at) point(i); });
  for (const [on, what] of [[window, "resize"], [window, "scroll"], [visualViewport, "resize"], [visualViewport, "scroll"]]) on?.addEventListener(what, () => { if (isOpen()) place(); });
}
