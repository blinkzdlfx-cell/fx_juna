import { requireAuth, listSessions, getActiveSession, listTradesForUser, injectFooter, injectBottomNav, fmtMoney, registerSW } from "./app.js";

injectFooter();
injectBottomNav("dashboard");
registerSW();

(async function init() {
  const user = await requireAuth();
  if (!user) return;
  document.getElementById("greet").textContent =
    "Hi, " + (user.user_metadata?.full_name || user.email?.split("@")[0] || "Trader");

  const sessions = await listSessions(user.id);
  const trades = await listTradesForUser(user.id);
  const active = sessions.find((s) => s.status === "Active");

  const totalSessions = sessions.length;
  const totalWins = trades.filter((t) => t.result === "WIN").length;
  const totalTrades = trades.length;
  const winRate = totalTrades ? ((totalWins / totalTrades) * 100).toFixed(1) + "%" : "0%";

  let pnl = 0;
  sessions.forEach((s) => { pnl += (Number(s.current_balance) - Number(s.starting_balance)); });

  const startBal = active ? active.starting_balance : (sessions[0]?.starting_balance ?? 0);
  const curBal = active ? active.current_balance : (sessions[0]?.current_balance ?? 0);

  document.getElementById("startBal").textContent = fmtMoney(startBal);
  document.getElementById("curBal").textContent = fmtMoney(curBal);
  const pnlEl = document.getElementById("pnl");
  pnlEl.textContent = fmtMoney(pnl);
  pnlEl.classList.add(pnl >= 0 ? "green" : "red");
  document.getElementById("winRate").textContent = winRate;
  document.getElementById("totalSessions").textContent = totalSessions;

  const activeWrap = document.getElementById("activeSession");
  if (active) {
    activeWrap.innerHTML = `
      <div class="row-between">
        <div><strong>${esc(active.name)}</strong><div class="muted">Active session</div></div>
        <span class="badge active">Active</span>
      </div>
      <div class="grid-2" style="margin-top:12px;">
        <div><div class="muted">Balance</div><strong>${fmtMoney(active.current_balance)}</strong></div>
        <div><div class="muted">Target</div><strong>${fmtMoney(active.profit_target)}</strong></div>
      </div>
      <a class="btn" style="margin-top:12px; display:flex;" href="trade.html">Open Active Session</a>
    `;
  } else {
    activeWrap.innerHTML = `<div class="empty"><h3>No trading sessions yet.</h3><p>Create a session to start journaling trades.</p></div>`;
  }

  // Recent sessions
  const recentEl = document.getElementById("recentSessions");
  const recent = sessions.slice(0, 5);
  if (recent.length === 0) {
    recentEl.innerHTML = `<div class="muted">No sessions yet.</div>`;
  } else {
    recentEl.innerHTML = recent.map((s) => {
      const change = Number(s.current_balance) - Number(s.starting_balance);
      const cls = change >= 0 ? "green" : "red";
      return `<div class="session-card-link">
        <div class="row-between">
          <strong>${esc(s.name)}</strong>
          <span class="badge ${badgeFor(s.status)}">${s.status}</span>
        </div>
        <div class="row-between">
          <span class="muted">${new Date(s.created_at).toLocaleDateString()}</span>
          <span class="amt ${cls}">${fmtMoney(change)}</span>
        </div>
      </div>`;
    }).join("");
  }

  // Chart
  if (trades.length > 0) {
    const ordered = [...trades].reverse();
    let bal = 0;
    const labels = []; const data = [];
    ordered.forEach((t, i) => {
      bal += t.result === "WIN" ? Number(t.profit) : -Number(t.amount);
      labels.push(String(i + 1));
      data.push(bal);
    });
    const ctx = document.getElementById("perfChart");
    new Chart(ctx, {
      type: "line",
      data: { labels, datasets: [{ label: "Cumulative P/L", data, borderColor: "#22c55e", backgroundColor: "rgba(34,197,94,0.15)", fill: true, tension: 0.3, pointRadius: 0 }] },
      options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } }, y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } } } },
    });
  } else {
    document.getElementById("chartCard").style.display = "none";
  }
})();

function badgeFor(status) {
  if (status === "Active") return "active";
  if (status === "Target Achieved") return "target";
  if (status === "Loss Limit Hit") return "loss";
  return "locked";
}

function esc(s) {
  const text = String(s);
  const safe = text
    .split("&").join(String.fromCharCode(38) + "amp;")
    .split("<").join(String.fromCharCode(38) + "lt;")
    .split(">").join(String.fromCharCode(38) + "gt;")
    .split('"').join(String.fromCharCode(38) + "quot;")
    .split("'").join(String.fromCharCode(38) + "#39;");
  return safe;
}