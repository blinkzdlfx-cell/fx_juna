import { requireAuth, signOut, injectFooter, injectBottomNav, toast, listNotes, addNote, deleteNote, exportData, importData, registerSW } from "./app.js";

injectFooter();
injectBottomNav("profile");
registerSW();

let USER = null;

(async function init() {
  USER = await requireAuth();
  if (!USER) return;
  document.getElementById("fullName").textContent = USER.user_metadata?.full_name || "—";
  document.getElementById("email").textContent = USER.email || "—";

  document.getElementById("logoutBtn").addEventListener("click", signOut);

  document.getElementById("backupBtn").addEventListener("click", async () => {
    try {
      const data = await exportData(USER.id);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `fxjuna-backup-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      toast("Backup downloaded");
    } catch (e) { toast(e.message || "Failed", "error"); }
  });

  document.getElementById("restoreInput").addEventListener("change", async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await importData(USER.id, data);
      toast("Restore complete");
      await renderNotes();
    } catch (err) { toast(err.message || "Restore failed", "error"); }
  });

  document.getElementById("addNoteBtn").addEventListener("click", async () => {
    const txt = document.getElementById("noteInput").value.trim();
    if (!txt) return;
    try {
      await addNote(USER.id, txt);
      document.getElementById("noteInput").value = "";
      await renderNotes();
    } catch (e) { toast(e.message || "Failed", "error"); }
  });

  await renderNotes();
})();

async function renderNotes() {
  const notes = await listNotes(USER.id);
  const el = document.getElementById("notesList");
  if (notes.length === 0) {
    el.innerHTML = `<div class="muted">No notes yet.</div>`;
    return;
  }
  el.innerHTML = notes.map((n) => `
    <div class="card" style="background:var(--input);">
      <div class="row-between">
        <span class="muted" style="font-size:12px;">${new Date(n.created_at).toLocaleString()}</span>
        <button class="btn outline" style="width:auto; padding:4px 10px; font-size:12px;" data-id="${n.id}">Delete</button>
      </div>
      <div style="margin-top:6px; white-space:pre-wrap;">${esc(n.note)}</div>
    </div>
  `).join("");
  el.querySelectorAll("button[data-id]").forEach((b) => {
    b.addEventListener("click", async () => {
      await deleteNote(b.dataset.id);
      await renderNotes();
    });
  });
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