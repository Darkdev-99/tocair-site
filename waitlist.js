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
    const tester = form.tester.checked, again = r.status === 409;
    form.reset();
    reward(tester, again);
  } catch { status.textContent = "That didn't go through. Check your connection and try again."; }
  button.disabled = false;
});

// The thank-you: a launch pass. It says only what is certain, since a repeat sign-up doesn't change the saved answer.
let pass;
function reward(tester, again) {
  if (!pass) {
    pass = document.createElement("dialog"); pass.className = "reward"; pass.setAttribute("aria-labelledby", "reward");
    pass.innerHTML = `<button class="close" aria-label="Close">×</button>
      <div class="ticket" aria-hidden="true"><img src="/icon.png?v=f66be8fc" alt="" width="56" height="56"><b>Tocair</b><span class="kind"></span><i></i><small>Launch day</small><strong>2 February 2027</strong></div>
      <h2 id="reward"></h2><p class="more"></p>
      <div class="do"><a class="button" href="/launch.ics">Add to calendar</a><button class="button plain">Tell a friend</button></div><p class="copied" role="status"></p>`;
    document.body.append(pass);
    pass.querySelector(".close").onclick = () => pass.close();
    pass.onclick = e => { if (e.target === pass) pass.close(); };
    pass.querySelector(".plain").onclick = async () => {
      const url = "https://tocair.app/?from=friend", said = pass.querySelector(".copied");
      try {
        if (navigator.share) await navigator.share({ title: "Tocair", text: "Use your Mac like a phone.", url });
        else { await navigator.clipboard.writeText(url); said.textContent = "Link copied. Paste it to a friend."; }
      } catch (e) { if (e.name !== "AbortError") said.textContent = "Send them this: tocair.app"; }
    };
  }
  pass.querySelector(".kind").textContent = tester && !again ? "Early tester" : "Launch pass";
  pass.querySelector("h2").textContent = again ? "You're already in" : "You're in";
  pass.querySelector(".more").innerHTML = again
    ? tester ? "You were on the list before. If you didn't ask to test last time, email hello@tocair.app and we'll add you." : "You were on the list before, so there's nothing more to do."
    : tester ? `Your invitation to test comes by email in January. ${document.body.dataset.from ? "" : 'Until then, you can <a href="/mac">install the Mac app</a>.'}`
    : "We'll email you before launch.";
  pass.querySelector(".copied").textContent = "";
  pass.showModal();
}
