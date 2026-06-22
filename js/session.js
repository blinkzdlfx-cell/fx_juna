import { requireAuth, createSession, getActiveSession, injectFooter, injectBottomNav, toast, registerSW } from "./app.js";

injectFooter();
injectBottomNav("dashboard");
registerSW();

(async function init() {
  const user = await requireAuth();
  if (!user) return;

  const active = await getActiveSession(user.id);
  if (active) {
    document.getElementById("warn").style.display = "block";
    document.getElementById("warn").textContent = "You already have an active session. Complete or lock it before creating another.";
    document.getElementById("sessionForm").style.display = "none";
    return;
  }

  document.getElementById("sessionForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const sb = parseFloat(document.getElementById("startBal").value);
    const pt = parseFloat(document.getElementById("profitTarget").value);
    const lt = parseFloat(document.getElementById("lossThreshold").value);

    if (!name) return toast("Name required", "error");
    if (!(sb > 0)) return toast("Starting balance must be > 0", "error");
    if (!(pt > sb)) return toast("Profit target must be > starting balance", "error");
    if (!(lt < sb && lt >= 0)) return toast("Loss threshold must be < starting balance and ≥ 0", "error");

    const btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Creating...";
    try {
      await createSession(user.id, { name, starting_balance: sb, profit_target: pt, loss_threshold: lt });
      toast("Session created");
      setTimeout(() => location.replace("trade.html"), 600);
    } catch (err) {
      toast(err.message || "Failed", "error");
      btn.disabled = false; btn.textContent = "Create Session";
    }
  });
})();