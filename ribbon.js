// The onboarding ribbons. Each screen has its own shape, and the ribbon flows from one to the next.
const RIBBONS = {
  top: [
    "M110 -60C110 60 190 160 290 150C362 143 378 66 322 50C250 30 212 130 262 210C300 270 380 290 470 270",
    "M30 -60C60 30 130 80 220 76C310 70 380 110 366 172C350 232 262 226 262 160C262 96 340 60 480 70",
    "M-60 -50C0 30 80 60 150 50C240 36 270 -10 330 20C392 56 370 140 306 136C244 130 236 50 300 40C360 30 420 110 480 150",
    "M200 -60C170 10 250 40 300 90C352 146 330 226 266 222C206 214 210 130 280 120C360 110 400 200 480 220",
    "M60 -60C70 30 150 70 230 46C300 20 380 50 364 118C346 186 258 168 270 104C288 40 400 110 480 90",
  ],
  low: [
    "M-70 120C60 110 130 262 330 258C520 254 600 150 720 172C800 188 806 270 738 276C664 280 668 176 770 150C870 126 950 190 1080 130",
    "M-70 236C0 236 60 176 240 198C320 214 326 296 258 302C184 306 188 202 290 176C420 144 560 288 760 284C900 280 960 206 1080 176",
    "M-70 240C40 270 130 270 230 220C330 170 400 160 480 172C560 188 566 270 498 276C424 280 428 176 530 150C640 124 760 262 880 256C960 250 1000 200 1080 180",
    "M-70 140C60 130 120 270 260 264C400 258 440 150 560 170C660 190 700 150 810 172C890 188 896 270 828 276C754 280 758 176 860 150C940 130 1000 140 1080 90",
    // a heart, for the person you miss
    "M-70 160C60 130 180 262 400 262C600 262 780 302 908 272C959 250 999 208 982 171C966 141 925 148 908 184C891 148 850 141 834 171C817 208 857 250 908 272C964 298 1020 262 1080 240",
  ],
};
const flowing = matchMedia("(prefers-reduced-motion: reduce)");
const RIBBON_POINTS = 48;

function ribbon(svg, shapes) {
  const [base, shade, over] = svg.querySelectorAll("path"), glow = svg.querySelector("radialGradient");
  const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const forms = shapes.map((d) => { // evenly spaced points along each shape, so any two can blend
    probe.setAttribute("d", d);
    const len = probe.getTotalLength();
    return Array.from({ length: RIBBON_POINTS }, (_, i) => { const p = probe.getPointAtLength((len * i) / (RIBBON_POINTS - 1)); return [p.x, p.y]; });
  });
  const curve = (pts, from = 0) => { // a smooth line through the points
    let d = `M${pts[from]}`;
    for (let i = from; i < pts.length - 1; i++) {
      const a = pts[Math.max(i - 1, 0)], b = pts[i], c = pts[i + 1], e = pts[Math.min(i + 2, pts.length - 1)];
      d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`;
    }
    return d;
  };
  const crossing = (p) => { // where the ribbon passes over itself
    const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (let i = 0; i < p.length - 1; i++) for (let j = i + 3; j < p.length - 1; j++) {
      if (side(p[i], p[i + 1], p[j]) * side(p[i], p[i + 1], p[j + 1]) < 0 && side(p[j], p[j + 1], p[i]) * side(p[j], p[j + 1], p[i + 1]) < 0) return { x: (p[i][0] + p[i + 1][0]) / 2, y: (p[i][1] + p[i + 1][1]) / 2, mid: Math.round((i + j) / 2) };
    }
    return null;
  };
  let now = forms[0], frame = 0;
  const draw = (pts) => { now = pts; base.setAttribute("d", curve(pts)); };
  const settle = (pts) => { // put the fold's shadow back once the ribbon rests
    const fold = crossing(pts);
    if (!fold) return;
    glow.setAttribute("cx", fold.x);
    glow.setAttribute("cy", fold.y);
    shade.setAttribute("d", curve(pts));
    over.setAttribute("d", curve(pts, fold.mid));
    svg.classList.remove("moving");
  };
  draw(forms[0]);
  settle(forms[0]);
  return (n) => {
    cancelAnimationFrame(frame);
    const from = now, to = forms[n];
    if (from === to) return;
    svg.classList.add("moving");
    if (flowing.matches || document.hidden) { draw(to); settle(to); return; }
    const start = performance.now(), time = 1150;
    const step = (t) => {
      const k = Math.min(Math.max((t - start) / time, 0), 1), ease = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
      if (k === 1) { draw(to); settle(to); return; }
      draw(from.map((p, i) => { // the bend travels along the ribbon instead of moving all at once
        const e = Math.min(Math.max(ease * 1.35 - (0.35 * i) / RIBBON_POINTS, 0), 1);
        return [p[0] + (to[i][0] - p[0]) * e, p[1] + (to[i][1] - p[1]) * e];
      }));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
}
const ribbons = [ribbon(document.querySelector(".bow-top"), RIBBONS.top), ribbon(document.querySelector(".bow-low"), RIBBONS.low)];
const ribbonsTo = (n) => ribbons.forEach((flow) => flow(n));
