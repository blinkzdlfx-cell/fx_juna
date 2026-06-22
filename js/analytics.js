import { requireAuth, listSessions, listTradesForUser, injectFooter, injectBottomNav, fmtMoney, registerSW } from "./app.js";

injectFooter();
injectBottomNav("analytics");
registerSW();

let perfChart = null, wlChart = null;
let ALL_TRADES = [], ALL_SESSIONS = [];

(async function init() {
  const user = await requireAuth();
  if (!user) return;
  ALL_SESSIONS = await listSessions(user.id);
  ALL_TRADES = await listTradesForUser(user.id);
  apply("all");

  document.querySelectorAll(".filter-tabs button").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".filter-tabs button").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      apply(b.dataset.filter);
    });
  });
})();

function withinFilter(date, filter) {
  const d = new Date(date); const now = new Date();
  if (filter === "today") return d.toDateString() === now.toDateString();
  if (filter === "week") {
    const start = new Date(now); start.setDate(now.getDate() - 7);
    return d >= start;
  }
  if (filter === "month") {
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }
  return true;
}

function apply(filter) {
  const trades = ALL_TRADES.filter((t) => withinFilter(t.created_at, filter));
  const sessions = ALL_SESSIONS.filter((s) => withinFilter(s.created_at, filter));

  const wins = trades.filter((t) => t.result === "WIN").length;
  const losses = trades.filter((t) => t.result === "LOSS").length;
  const totalProfit = trades.filter((t) => t.result === "WIN").reduce((a, t) => a + Number(t.profit), 0);
  const totalLoss = trades.filter((t) => t.result === "LOSS").reduce((a, t) => a + Number(t.amount), 0);
  const net = totalProfit - totalLoss;
  const wr = trades.length ? ((wins / trades.length) * 100).toFixed(1) + "%" : "0%";

  document.getElementById("totalSessions").textContent = sessions.length;
  document.getElementById("totalTrades").textContent = trades.length;
  document.getElementById("winRate").textContent = wr;
  document.getElementById("totalProfit").textContent = fmtMoney(totalProfit);
  document.getElementById("totalLoss").textContent = fmtMoney(totalLoss);
  const netEl = document.getElementById("netProfit");
  netEl.textContent = fmtMoney(net);
  netEl.classList.toggle("green", net >= 0);
  netEl.classList.toggle("red", net < 0);

  // Perf chart
  const ordered = [...trades].reverse();
  let bal = 0; const labels = []; const data = [];
  ordered.forEach((t, i) => {
    bal += t.result === "WIN" ? Number(t.profit) : -Number(t.amount);
    labels.push(String(i + 1)); data.push(bal);
  });
  if (perfChart) perfChart.destroy();
  perfChart = new Chart(document.getElementById("perfChart"), {
    type: "line",
    data: { labels, datasets: [{ label: "Cumulative P/L", data, borderColor: "#22c55e", backgroundColor: "rgba(34,197,94,0.15)", fill: true, tension: 0.3, pointRadius: 0 }] },
    options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } }, y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } } } },
  });

  if (wlChart) wlChart.destroy();
  wlChart = new Chart(document.getElementById("wlChart"), {
    type: "doughnut",
    data: { labels: ["Wins", "Losses"], datasets: [{ data: [wins, losses], backgroundColor: ["#22c55e", "#ef4444"], borderWidth: 0 }] },
    options: { plugins: { legend: { labels: { color: "#94a3b8" } } } },
  });
}
