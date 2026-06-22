import { requireAuth, getActiveSession, listTrades, addTrade, updateSession, injectFooter, injectBottomNav, toast, fmtMoney, fmtDate, registerSW } from "./app.js";

injectFooter();
injectBottomNav("trade");
registerSW();

let SESSION = null;

(async function init() {
  const user = await requireAuth();
  if (!user) return;

  SESSION = await getActiveSession(user.id);

  if (!SESSION) {
    document.getElementById("noSession").style.display = "block";
    document.getElementById("sessionUi").style.display = "none";
    return;
  }

  document.getElementById("sessionName").textContent = SESSION.name;
  await renderAll();

  document.getElementById("tradeForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (SESSION.status !== "Active") return toast("Session is locked", "error");
    const direction = document.getElementById("direction").value;
    const amount = parseFloat(document.getElementById("amount").value);
    const result = document.getElementById("result").value;
    const pair = document.getElementById("pair").value.trim();
    const payoutPercent = parseFloat(document.getElementById("payout").value);

    if (!(amount > 0)) return toast("Amount must be > 0", "error");
    if (!pair) return toast("Enter a pair", "error");
    if (!(payoutPercent >= 0 && payoutPercent <= 100)) return toast("Payout must be between 0 and 100%", "error");

    const remainingLossBudget = Number(SESSION.current_balance) - Number(SESSION.loss_threshold);
    if (amount > remainingLossBudget) return toast("Trade exceeds remaining loss budget", "error");

    const btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      // Calculate payout amount from percentage
      // If payout is 95%, user gets 95% profit on top of their stake
      // So $1 trade at 95% = $0.95 profit + $1 stake returned = $1.95 total
      const payoutAmount = (amount * payoutPercent) / 100;
      
      const delta = result === "WIN" ? payoutAmount : -amount;
      const newBal = Number(SESSION.current_balance) + delta;
      const trade = await addTrade(SESSION.id, { pair, direction, amount, payout: payoutPercent, result, profit: result === "WIN" ? payoutAmount : 0 });

      let status = "Active";
      if (newBal >= Number(SESSION.profit_target)) status = "Target Achieved";
      else if (newBal <= Number(SESSION.loss_threshold)) status = "Loss Limit Hit";

      SESSION = await updateSession(SESSION.id, { current_balance: newBal, status });
      document.getElementById("tradeForm").reset();
      await renderAll();
      if (status !== "Active") toast(status === "Target Achieved" ? "🎯 Target hit! Session locked." : "🛑 Loss limit hit. Session locked.");
    } catch (err) {
      toast(err.message || "Failed", "error");
    } finally {
      btn.disabled = false;
    }
  });
})();

async function renderAll() {
  const trades = await listTrades(SESSION.id);
  const wins = trades.filter((t) => t.result === "WIN").length;
  const losses = trades.filter((t) => t.result === "LOSS").length;
  const total = trades.length;
  const winRate = total ? ((wins / total) * 100).toFixed(1) + "%" : "0%";

  document.getElementById("curBal").textContent = fmtMoney(SESSION.current_balance);
  document.getElementById("wins").textContent = wins;
  document.getElementById("losses").textContent = losses;
  document.getElementById("winRate").textContent = winRate;
  document.getElementById("totalTrades").textContent = total;
  document.getElementById("target").textContent = fmtMoney(SESSION.profit_target);
  document.getElementById("threshold").textContent = fmtMoney(SESSION.loss_threshold);

  const remainingTarget = Math.max(0, Number(SESSION.profit_target) - Number(SESSION.current_balance));
  const remainingLoss = Math.max(0, Number(SESSION.current_balance) - Number(SESSION.loss_threshold));

  document.getElementById("remainingTarget").textContent = fmtMoney(remainingTarget);
  document.getElementById("remainingLoss").textContent = fmtMoney(remainingLoss);

  const lockedBanner = document.getElementById("lockedBanner");
  const form = document.getElementById("tradeForm");
  if (SESSION.status !== "Active") {
    lockedBanner.style.display = "block";
    lockedBanner.textContent = "🔒 Session Locked — " + SESSION.status;
    form.querySelectorAll("input, select, button").forEach((el) => (el.disabled = true));
  } else {
    lockedBanner.style.display = "none";
  }

  const list = document.getElementById("tradeList");
  if (trades.length === 0) {
    list.innerHTML = `<div class="muted">No trades yet.</div>`;
  } else {
    list.innerHTML = trades.map((t) => {
      const dirCls = t.direction === "CALL" ? "call" : "put";
      const resCls = t.result === "WIN" ? "win" : "loss-r";
      // Calculate profit from percentage for display
      const profitAmount = t.result === "WIN" ? (Number(t.amount) * Number(t.payout)) / 100 : 0;
      const amt = t.result === "WIN" ? profitAmount : -Number(t.amount);
      const amtCls = amt >= 0 ? "green" : "red";
      return `<div class="trade-row">
        <div><span class="badge ${dirCls}">${t.direction}</span> <span class="badge ${resCls}">${t.result}</span></div>
        <div><div>${fmtMoney(t.amount)}</div><div class="meta">${fmtDate(t.created_at)}</div></div>
        <div class="amt ${amtCls}">${fmtMoney(amt)}</div>
      </div>`;
    }).join("");
  }
}