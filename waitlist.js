// Filled in by build.py. The key is Supabase's public one: the table only accepts new rows.
const API = "https://jbxewxzwcypyyackjxuo.supabase.co", KEY = "sb_publishable_errqneTf9-8xODn6Z7LpDQ_ClhXyPAK";
const from = new URLSearchParams(location.search).get("from") || document.body.dataset.from || "";
if (from === "mac") for (const box of document.querySelectorAll(".waitlist [name=tester]")) box.checked = true;
for (const form of document.querySelectorAll(".waitlist")) form.addEventListener("submit", async e => {
  e.preventDefault();
  const status = form.querySelector(".status"), button = form.querySelector("button");
  if (!API) { status.textContent = "The waitlist isn't open yet. Please try again soon."; return; }
  button.disabled = true; status.textContent = "";
  try {
    const r = await fetch(API + "/rest/v1/waitlist", {
      method: "POST",
      headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ email: form.email.value.trim().toLowerCase(), tester: form.tester.checked,
        source: from.slice(0, 40) })
    });
    if (!r.ok && r.status !== 409) throw new Error(r.status); // 409: already on the list
    const tester = form.tester.checked;
    form.reset();
    status.innerHTML = tester && r.status === 409
      ? "You're already on the list. If you didn't ask to test last time, email hello@tocair.app and we'll add you."
      : tester
      ? `You're on the tester list. We'll email your invitation in January. ${document.body.dataset.from ? "" : 'Until then, you can <a href="mac">install the Mac app</a>.'}`
      : "You're on the list. We'll email you before launch.";
  } catch { status.textContent = "That didn't go through. Check your connection and try again."; }
  button.disabled = false;
});
