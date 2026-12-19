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
