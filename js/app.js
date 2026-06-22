import { neonDb, NEON_CONFIGURED } from "./neon.js";
import { firebaseSignOut } from "./firebase.js";

/* ------------------------------- UI Helpers ------------------------------- */

export function toast(msg, type = "info") {
  document.querySelectorAll(".toast").forEach((t) => t.remove());
  const el = document.createElement("div");
  el.className = "toast" + (type === "error" ? " error" : "");
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export function setupPasswordToggle(inputId, btnId) {
  const inp = document.getElementById(inputId);
  const btn = document.getElementById(btnId);
  if (!inp || !btn) return;
  btn.addEventListener("click", () => {
    const isPw = inp.type === "password";
    inp.type = isPw ? "text" : "password";
    btn.textContent = isPw ? "🙈" : "👁";
  });
}

export function injectFooter() {
  const f = document.createElement("footer");
  f.className = "footer";
  f.innerHTML = `FXJuna v1.0 • Developed by <a href="https://brilina-website.pages.dev/" target="_blank" rel="noopener noreferrer">Blinkzdl FX</a>`;
  document.body.appendChild(f);
}

export function injectBottomNav(active) {
  const nav = document.createElement("nav");
  nav.className = "bottom-nav";
  const items = [
    { id: "dashboard", label: "Home", icon: "🏠", href: "dashboard.html" },
    { id: "trade", label: "Trade", icon: "📈", href: "trade.html" },
    { id: "analytics", label: "Analytics", icon: "📊", href: "analytics.html" },
    { id: "profile", label: "Profile", icon: "👤", href: "profile.html" },
  ];
  nav.innerHTML = items
    .map(
      (i) =>
        `<a href="${i.href}" class="${i.id === active ? "active" : ""}"><span class="icon">${i.icon}</span><span>${i.label}</span></a>`
    )
    .join("");
  document.body.appendChild(nav);
}

export function fmtMoney(n) {
  const v = Number(n || 0);
  return (v < 0 ? "-$" : "$") + Math.abs(v).toFixed(2);
}

export function fmtDate(d) {
  const x = new Date(d);
  return x.toLocaleString();
}

/* --------------------------------- Auth ---------------------------------- */

export async function getCurrentUser() {
  const raw = localStorage.getItem("fxjuna_user");
  return raw ? JSON.parse(raw) : null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    location.replace("login.html");
    return null;
  }
  return user;
}

export async function signOut() {
  await firebaseSignOut();
  localStorage.removeItem("fxjuna_user");
  location.replace("login.html");
}

/* ------------------------- Data layer (Neon + LS) ---------------------- */

const LS = {
  users: "fxjuna_users",
  sessions: "fxjuna_sessions",
  trades: "fxjuna_trades",
  notes: "fxjuna_notes",
};

function lsRead(key) {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
}
function lsWrite(key, data) { localStorage.setItem(key, JSON.stringify(data)); }
function uid() { return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8); }

/* Users */
export async function findOrCreateUser(firebaseUid, email, fullName) {
  if (NEON_CONFIGURED) {
    const rows = await neonDb`SELECT * FROM users WHERE firebase_uid = ${firebaseUid}`;
    if (rows.length > 0) return rows[0];
    const newRows = await neonDb`
      INSERT INTO users (firebase_uid, email, full_name)
      VALUES (${firebaseUid}, ${email}, ${fullName || ""})
      RETURNING *
    `;
    return newRows[0];
  }
  const all = lsRead(LS.users);
  const existing = all.find((u) => u.firebase_uid === firebaseUid);
  if (existing) return existing;
  const newUser = { id: uid(), firebase_uid: firebaseUid, email, full_name: fullName || "" };
  all.push(newUser);
  lsWrite(LS.users, all);
  return newUser;
}

export async function getUserByFirebaseUid(firebaseUid) {
  if (NEON_CONFIGURED) {
    const rows = await neonDb`SELECT * FROM users WHERE firebase_uid = ${firebaseUid}`;
    return rows[0] || null;
  }
  return lsRead(LS.users).find((u) => u.firebase_uid === firebaseUid) || null;
}

/* Sessions */
export async function listSessions(userId) {
  if (NEON_CONFIGURED) {
    const rows = await neonDb`SELECT * FROM sessions WHERE user_id = ${userId} ORDER BY created_at DESC`;
    return rows;
  }
  return lsRead(LS.sessions).filter((s) => s.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function getActiveSession(userId) {
  const all = await listSessions(userId);
  return all.find((s) => s.status === "Active") || null;
}

export async function createSession(userId, payload) {
  const active = await getActiveSession(userId);
  if (active) throw new Error("You already have an active session. Complete or lock it before creating another.");
  const row = {
    user_id: userId,
    name: payload.name,
    starting_balance: Number(payload.starting_balance),
    current_balance: Number(payload.starting_balance),
    profit_target: Number(payload.profit_target),
    loss_threshold: Number(payload.loss_threshold),
    status: "Active",
    created_at: new Date().toISOString(),
  };
  if (NEON_CONFIGURED) {
    const rows = await neonDb`
      INSERT INTO sessions (user_id, name, starting_balance, current_balance, profit_target, loss_threshold, status)
      VALUES (${userId}, ${row.name}, ${row.starting_balance}, ${row.current_balance}, ${row.profit_target}, ${row.loss_threshold}, 'Active')
      RETURNING *
    `;
    return rows[0];
  }
  row.id = uid();
  const all = lsRead(LS.sessions); all.push(row); lsWrite(LS.sessions, all);
  return row;
}

export async function updateSession(sessionId, patch) {
  if (NEON_CONFIGURED) {
    const setClauses = Object.keys(patch).map((k, i) => `${k} = $${i + 1}`).join(", ");
    const values = Object.values(patch);
    const rows = await neonDb`
      UPDATE sessions SET ${neonDb(setClauses, values)}
      WHERE id = ${sessionId} RETURNING *
    `;
    return rows[0] || null;
  }
  const all = lsRead(LS.sessions);
  const idx = all.findIndex((s) => s.id === sessionId);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...patch };
  lsWrite(LS.sessions, all);
  return all[idx];
}

export async function getSession(sessionId) {
  if (NEON_CONFIGURED) {
    const rows = await neonDb`SELECT * FROM sessions WHERE id = ${sessionId} LIMIT 1`;
    return rows[0] || null;
  }
  return lsRead(LS.sessions).find((s) => s.id === sessionId) || null;
}

export async function deleteSession(sessionId) {
  if (NEON_CONFIGURED) {
    await neonDb`DELETE FROM trades WHERE session_id = ${sessionId}`;
    const rows = await neonDb`DELETE FROM sessions WHERE id = ${sessionId} RETURNING id`;
    return rows.length > 0;
  }
  const all = lsRead(LS.sessions);
  const idx = all.findIndex((s) => s.id === sessionId);
  if (idx === -1) return false;
  all.splice(idx, 1);
  lsWrite(LS.sessions, all);
  const trades = lsRead(LS.trades).filter((t) => t.session_id !== sessionId);
  lsWrite(LS.trades, trades);
  return true;
}

/* Trades */
export async function listTrades(sessionId) {
  if (NEON_CONFIGURED) {
    const rows = await neonDb`SELECT * FROM trades WHERE session_id = ${sessionId} ORDER BY created_at DESC`;
    return rows;
  }
  return lsRead(LS.trades).filter((t) => t.session_id === sessionId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function listTradesForUser(userId) {
  const sessions = await listSessions(userId);
  const ids = sessions.map((s) => s.id);
  if (NEON_CONFIGURED) {
    if (ids.length === 0) return [];
    const rows = await neonDb`SELECT * FROM trades WHERE session_id = ANY(${ids}) ORDER BY created_at DESC`;
    return rows;
  }
  return lsRead(LS.trades).filter((t) => ids.includes(t.session_id))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function addTrade(sessionId, trade) {
  const row = {
    session_id: sessionId,
    pair: trade.pair,
    direction: trade.direction,
    amount: Number(trade.amount),
    payout: Number(trade.payout),
    result: trade.result,
    profit: Number(trade.profit),
    created_at: new Date().toISOString(),
  };
  if (NEON_CONFIGURED) {
    const session = await getSession(sessionId);
    if (!session) throw new Error("Session not found");
    if (session.status !== "Active") throw new Error("Session is locked");

    const delta = trade.result === "WIN" ? Number(trade.payout) : -Number(trade.amount);
    const newBal = Number(session.current_balance) + delta;
    let status = "Active";
    if (newBal >= Number(session.profit_target)) status = "Target Achieved";
    else if (newBal <= Number(session.loss_threshold)) status = "Loss Limit Hit";

    const tradeRows = await neonDb`
      INSERT INTO trades (session_id, pair, direction, amount, payout, result, profit)
      VALUES (${sessionId}, ${row.pair}, ${row.direction}, ${row.amount}, ${row.payout}, ${row.result}, ${row.profit})
      RETURNING *
    `;
    await neonDb`UPDATE sessions SET current_balance = ${newBal}, status = ${status} WHERE id = ${sessionId}`;
    return { ...tradeRows[0], new_balance: newBal, session_status: status };
  }
  row.id = uid();
  const all = lsRead(LS.trades); all.push(row); lsWrite(LS.trades, all);
  return row;
}

export async function deleteTrade(tradeId) {
  if (NEON_CONFIGURED) {
    const rows = await neonDb`DELETE FROM trades WHERE id = ${tradeId} RETURNING id`;
    return rows.length > 0;
  }
  const all = lsRead(LS.trades);
  const idx = all.findIndex((t) => t.id === tradeId);
  if (idx === -1) return false;
  all.splice(idx, 1);
  lsWrite(LS.trades, all);
  return true;
}

/* Notes */
export async function listNotes(userId) {
  if (NEON_CONFIGURED) {
    const rows = await neonDb`SELECT * FROM notes WHERE user_id = ${userId} ORDER BY created_at DESC`;
    return rows;
  }
  return lsRead(LS.notes).filter((n) => n.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function addNote(userId, note) {
  const row = { user_id: userId, note, created_at: new Date().toISOString() };
  if (NEON_CONFIGURED) {
    const rows = await neonDb`
      INSERT INTO notes (user_id, note) VALUES (${userId}, ${note}) RETURNING *
    `;
    return rows[0];
  }
  row.id = uid();
  const all = lsRead(LS.notes); all.push(row); lsWrite(LS.notes, all);
  return row;
}

export async function deleteNote(noteId) {
  if (NEON_CONFIGURED) {
    const rows = await neonDb`DELETE FROM notes WHERE id = ${noteId} RETURNING id`;
    return rows.length > 0;
  }
  const all = lsRead(LS.notes);
  const idx = all.findIndex((n) => n.id === noteId);
  if (idx === -1) return false;
  all.splice(idx, 1);
  lsWrite(LS.notes, all);
  return true;
}

/* Backup / Restore */
export async function exportData(userId) {
  const sessions = await listSessions(userId);
  const trades = await listTradesForUser(userId);
  const notes = await listNotes(userId);
  return { exported_at: new Date().toISOString(), sessions, trades, notes };
}

export async function importData(userId, data) {
  if (data.sessions) {
    const existing = lsRead(LS.sessions);
    lsWrite(LS.sessions, existing.concat(data.sessions.map((s) => ({ ...s, user_id: userId }))));
  }
  if (data.trades) {
    const existing = lsRead(LS.trades);
    lsWrite(LS.trades, existing.concat(data.trades));
  }
  if (data.notes) {
    const existing = lsRead(LS.notes);
    lsWrite(LS.notes, existing.concat(data.notes.map((n) => ({ ...n, user_id: userId }))));
  }
}

/* PWA registration */
export function registerSW() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {});
    });
  }
}