// The connection to Supabase. This key is public by design: the database only answers
// through the functions in supabase/setup.sql, which check who is signed in.
const db = window.supabase?.createClient("https://jcyvubksbszxzkwyblrq.supabase.co", "sb_publishable_ns6dVuIYy0GpEt2CwiLOaA_1Rva89Hs", {
  auth: { storageKey: "coo.account", detectSessionInUrl: false },
});
const MEMBER_KEY = "coo.member"; // remembers that this browser belongs to a signed-in person
const remember = (on) => { try { on ? localStorage.setItem(MEMBER_KEY, "1") : localStorage.removeItem(MEMBER_KEY); } catch { /* private mode */ } };
const remembered = () => { try { return localStorage.getItem(MEMBER_KEY) === "1"; } catch { return false; } };

const PROBLEMS = {
  bad_code: "We can’t find that code. Check it with your partner. Each code works once.",
  has_home: "You already have a home. Reload the page to open it.",
  no_home: "Your home isn’t there any more. Please reload the page.",
  signed_out: "Please log in again.",
  slow_down: "That’s a lot of coos for one day. Try again tomorrow.",
  too_many: "You’ve written 100 letters, which is all we can keep for now.",
};
async function call(name, args) {
  const { data, error } = await db.rpc(name, args).abortSignal(AbortSignal.timeout(12000));
  if (error) throw new Error(PROBLEMS[error.message] ?? "That didn’t go through. Check your internet and try again.");
  return data;
}
