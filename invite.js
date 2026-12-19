// Invite form. Paste the form address (for example from Formspree) between the quotes to switch it on.
const INVITE_URL = "";

const form = document.getElementById("invite");
const email = document.getElementById("email");
const note = document.getElementById("invite-note");
const button = form.querySelector("button");

function tell(text, bad) {
  note.textContent = text;
  note.classList.toggle("bad", Boolean(bad));
  email.setAttribute("aria-invalid", String(Boolean(bad)));
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  email.value = email.value.trim();
  if (!email.checkValidity()) {
    tell("Please enter a full email, like you@example.com.", true);
    email.focus();
    return;
  }
  if (!INVITE_URL) {
    tell("Invites aren’t open just yet, so your email wasn’t saved. Please enter as a guest for now.", true);
    return;
  }
  button.disabled = true;
  try {
    const res = await fetch(INVITE_URL, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.value }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    tell("You’re on the list. We’ll email you when it opens.");
  } catch {
    tell("That didn’t go through. Please try again in a minute.", true);
  }
  button.disabled = false;
});
