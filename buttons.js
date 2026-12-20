// The button colour pours in from where the pointer enters and drains to where it leaves.
function aim(e) {
  if (e.pointerType === "touch") return;
  const btn = e.target.closest?.(".btn");
  if (!btn || btn.contains(e.relatedTarget)) return; // only when crossing the button's edge
  const box = btn.getBoundingClientRect();
  const at = (point, start, size) => `${(Math.min(Math.max((point - start) / size, 0), 1) * 100).toFixed(1)}%`;
  btn.style.setProperty("--x", at(e.clientX, box.left, box.width));
  btn.style.setProperty("--y", at(e.clientY, box.top, box.height));
}
document.addEventListener("pointerover", aim);
document.addEventListener("pointerout", aim);
// The phone menu closes when you tap anywhere else, or press Escape.
{
  const more = document.querySelector("details.nav-more");
  if (more) {
    document.addEventListener("pointerdown", (e) => { if (!more.contains(e.target)) more.open = false; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && more.open) { more.open = false; more.firstElementChild.focus(); } });
  }
}
