// Sign up and log in share this form. data-mode on the form says which one it is.
const form = document.getElementById("sign"), { email, password } = form.elements;
const note = document.getElementById("sign-note"), button = form.querySelector("[type=submit]");
const joining = form.dataset.mode === "signup", quiet = note.textContent;

function tell(text, bad) {
  note.textContent = text;
  note.classList.toggle("bad", Boolean(bad));
}
function stop(input, text) {
  tell(text, true);
  input.focus();
}
form.querySelector(".peek").onclick = (e) => {
  const show = password.type === "password";
  password.type = show ? "text" : "password";
  e.currentTarget.setAttribute("aria-pressed", String(show));
  e.currentTarget.setAttribute("aria-label", show ? "Hide password" : "Show password");
  password.focus();
};
form.addEventListener("input", () => tell(quiet));
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (button.disabled) return;
  email.value = email.value.trim();
  if (!email.checkValidity()) return stop(email, "Please enter a full email, like you@example.com.");
  if (joining && password.value.length < 8) return stop(password, "Please use at least 8 characters.");
  if (!password.value) return stop(password, "Please enter your password.");
  button.disabled = true;
  tell(joining ? "Making your account…" : "Logging you in…");
  const details = { email: email.value, password: password.value };
  let error = { code: "offline" }, data;
  try { ({ data, error } = await (joining ? db.auth.signUp(details) : db.auth.signInWithPassword(details))); } catch { /* offline */ }
  if (data?.session) {
    remember(true);
    location.replace("./app.html");
    return;
  }
  button.disabled = false;
  tell({
    user_already_exists: "You already have an account. Please log in instead.",
    invalid_credentials: "That email and password don’t match.",
    weak_password: "That password is easy to guess. Please try another.",
    email_address_invalid: "That email doesn’t look right. Please check it.",
    over_request_rate_limit: "Too many tries. Please wait a few minutes.",
  }[error?.code] ?? "We couldn’t connect. Please try again in a minute.", true);
});

// Already signed in? Go straight home.
db?.auth.getSession().then(({ data }) => {
  if (!data.session) return;
  remember(true);
  location.replace("./app.html");
});
