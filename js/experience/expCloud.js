// Tích hợp Google Drive cho Experience: LOCAL-FIRST (lưu IndexedDB trước, offline vẫn dùng được) rồi sao chép lên Drive.
// Chỉ SAO CHÉP: không bao giờ xóa bản trên máy hay file trên GitHub. Metadata thêm vào media: remote{p,id,thumbId,path,size,at}, sync: pending|synced|error.
import { state, save } from "../store.js";
import { toast } from "../ui/ambient.js";
import { ensureExp } from "./expData.js";
import { cacheBlob, getMedia, hydrate, setRemoteFetcher } from "./expMedia.js";
import { ensureExpStyle } from "./expStyle.js";
import { cleanName, connect, disconnect, downloadBlob, getCfg, hasToken, quota, setCfg, trashFile, uploadFile, withFolder } from "../cloud/driveApi.js";

const X = () => ensureExp(state), $ = id => document.getElementById(id);
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
const CONCURRENCY = 3;
const queue = [], active = new Map();
let running = 0, paused = false, stats = { done: 0, total: 0, err: 0 }, finalMsg = "", hideT, qcache = null;

export const fmtBytes = n => (n >= 2 ** 30 ? (n / 2 ** 30).toFixed(2) + " GB" : n >= 2 ** 20 ? (n / 2 ** 20).toFixed(1) + " MB" : Math.round(n / 1024) + " KB"); // theo chuẩn Google: 15 GB = 15 GiB
export const cloudOn = () => !!getCfg().connected;

/** Đường dẫn thư mục trên Drive: Life Game / experiences|albums / năm / "ngày tên sự kiện". */
export function ownerPath(x, id) {
  const al = x.albums.find(a => a.items.includes(id));
  if (al) return ["Life Game", "albums", (al.date || "").slice(0, 4) || "khac", `${al.date || ""} ${al.title}`.trim()];
  const en = x.entries.find(e => e.images.includes(id) || e.videos.includes(id));
  if (en) return ["Life Game", "experiences", (en.date || "").slice(0, 4) || "khac", `${en.date || ""} ${en.title}`.trim()];
  return ["Life Game", "experiences", "khac"];
}
const driveName = (m, mime) => `${cleanName((m.name || m.id).replace(/\.[^.]+$/, ""))}.${EXT[mime] || (m.name.split(".").pop() || "bin").toLowerCase()}`;

/* ---------- upload một media ---------- */
async function runJob(id) {
  const x = X(), m = x.media.find(v => v.id === id); if (!m || m.remote) return;
  const rec = await getMedia(id); if (!rec?.blob) throw new Error("Không còn bản trên máy để tải lên");
  const mime = rec.blob.type || rec.type || "application/octet-stream", parts = ownerPath(x, id), a = { name: m.name, pct: 0 };
  active.set(id, a); render();
  const full = await withFolder(parts, parent => uploadFile({ name: driveName(m, mime), mime, blob: rec.blob, parent, props: { lgMediaId: id, lgKind: m.kind }, onProgress: p => { a.pct = p * 0.9; render(); } }));
  if (+full.size !== rec.blob.size) { pushDeletes([full.id]); throw new Error("Kích thước trên Drive không khớp — hãy thử lại"); }
  let thumbId = "";
  if (rec.thumb) { const t = await withFolder([...parts, "_thumbs"], parent => uploadFile({ name: `${id}.jpg`, mime: "image/jpeg", blob: rec.thumb, parent, props: { lgMediaId: id, lgThumb: "1" } })); thumbId = t.id; }
  if (!X().media.some(v => v.id === id)) { pushDeletes([full.id, thumbId]); return; } // người dùng đã xóa trong lúc đang tải
  m.remote = { p: "gdrive", id: full.id, thumbId, path: parts.slice(1).join("/"), size: rec.blob.size, at: new Date().toISOString() }; m.sync = "synced"; delete m.err; save();
}
async function work(id) {
  try { await runJob(id); stats.done++; }
  catch (e) {
    const m = X().media.find(v => v.id === id);
    if (e.needAuth) { queue.unshift(id); paused = true; }
    else if (m) { m.sync = "error"; m.err = e.message; stats.err++; save(); }
  } finally { active.delete(id); running--; renderBadges(); render(); if (!paused) kick(); if (!running && !queue.length) finish(); }
}
function kick() {
  if (!queue.length) return;
  if (!hasToken()) { paused = true; render(); return; }
  paused = false;
  while (running < CONCURRENCY && queue.length) { const id = queue.shift(); running++; work(id); }
}
function finish() {
  if (paused) return; const ok = stats.done, err = stats.err;
  if (ok || err) finalMsg = err ? `⚠ ${ok} đã tải, ${err} lỗi — mở “☁ Drive” để thử lại` : `✓ Đã tải ${ok} ảnh/video lên Drive`;
  stats = { done: 0, total: 0, err: 0 }; render(); refreshQuota(); flushDeletes();
  clearTimeout(hideT); hideT = setTimeout(() => { finalMsg = ""; render(); }, err ? 8000 : 4000);
}
export function enqueue(ids) {
  const x = X(); let n = 0;
  ids.forEach(id => { const m = x.media.find(v => v.id === id); if (!m || m.remote || queue.includes(id) || active.has(id)) return; m.sync = "pending"; delete m.err; queue.push(id); stats.total++; n++; });
  if (n) { finalMsg = ""; save(); } renderBadges(); kick(); updateChip(); return n;
}
/** Media mới: nếu đã kết nối Drive và bật tự động → đưa vào hàng đợi. */
export function autoUpload(ids) { const c = getCfg(); if (c.connected && c.auto && ids.length) enqueue(ids); }
export function syncAllLocal() { return enqueue(X().media.filter(m => !m.remote && m.sync !== "pending").map(m => m.id)); }
export function retryErrors() { return enqueue(X().media.filter(m => m.sync === "error").map(m => m.id)); }
function resumePending() { const ids = X().media.filter(m => m.sync === "pending" && !m.remote).map(m => m.id); if (ids.length) enqueue(ids); }

/* ---------- xóa trên Drive (vào thùng rác) — có hàng đợi để không mất khi offline ---------- */
function pushDeletes(ids) { const x = X(); ids.filter(Boolean).forEach(f => { if (!x.pendingDeletes.includes(f)) x.pendingDeletes.push(f); }); save(); flushDeletes(); }
export function trashRemote(metas) { pushDeletes(metas.flatMap(m => (m?.remote ? [m.remote.id, m.remote.thumbId] : []))); }
export async function flushDeletes() {
  const x = X(); if (!x.pendingDeletes.length || !hasToken()) return; const done = new Set();
  for (const f of [...x.pendingDeletes]) { try { await trashFile(f); done.add(f); } catch (e) { if (e.needAuth) break; } }
  if (done.size) { x.pendingDeletes = x.pendingDeletes.filter(f => !done.has(f)); save(); }
}

/* ---------- kết nối ---------- */
export async function doConnect() {
  await connect(); toast("Đã kết nối Google Drive");
  document.querySelectorAll(".xp-nomedia").forEach(el => { el.classList.remove("xp-nomedia"); delete el.dataset.ok; }); hydrate();
  paused = false; resumePending(); retryErrors(); kick(); flushDeletes(); refreshQuota(); updateChip(); render();
}
export function doDisconnect() { disconnect(); paused = false; qcache = null; updateChip(); render(); }
export async function refreshQuota() { if (!hasToken()) return; try { qcache = await quota(); } catch { return; } const n = $("xp-quota"); if (n) n.innerHTML = quotaHtml(); }
export const quotaHtml = () => { if (!qcache) return hasToken() ? "Đang tải dung lượng…" : ""; const p = qcache.limit ? Math.min(100, (qcache.used / qcache.limit) * 100) : 0; return `<div class="xp-qbar"><i style="width:${p.toFixed(1)}%"></i></div><div class="xp-mu">${qcache.email ? esc(qcache.email) + " · " : ""}Đã dùng ${fmtBytes(qcache.used)}${qcache.limit ? ` / ${fmtBytes(qcache.limit)}` : ""}</div>`; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function cloudInfo() {
  const x = X(), c = getCfg(), m = x.media, n = f => m.filter(f).length;
  return { configured: !!c.clientId, flag: !!c.connected, token: hasToken(), auto: c.auto, clientId: c.clientId, paused, synced: n(v => v.remote), pending: n(v => v.sync === "pending" && !v.remote), error: n(v => v.sync === "error" && !v.remote), local: n(v => !v.remote && !v.sync), busy: running + queue.length };
}
export const chipText = () => { const i = cloudInfo(); return !i.flag ? "☁ Kết nối Drive" : !i.token ? "☁ Drive · kết nối lại" : i.busy ? `☁ Đang tải ${i.busy}…` : "☁ Drive ✓"; };
export function updateChip() { const b = document.querySelector('[data-a="xpCloud"]'); if (b) b.textContent = chipText(); }

/* ---------- huy hiệu trên ô ảnh + khung tiến trình nổi ---------- */
const BADGE = { synced: ["☁", "Đã có trên Google Drive"], pending: ["⏳", "Đang chờ tải lên Drive"], error: ["⚠", "Tải lên lỗi — mở ☁ Drive để thử lại"] };
export const badgeHtml = m => { if (!cloudOn()) return ""; const k = m.remote ? "synced" : m.sync; return BADGE[k] ? `<span class="xp-cloud ${k}" data-sync="${m.id}" title="${BADGE[k][1]}">${BADGE[k][0]}</span>` : ""; };
export function renderBadges() {
  document.querySelectorAll("[data-sync]").forEach(el => { const m = X().media.find(v => v.id === el.dataset.sync), k = m && (m.remote ? "synced" : m.sync); if (BADGE[k]) { el.className = `xp-cloud ${k}`; el.textContent = BADGE[k][0]; el.title = BADGE[k][1]; } else el.remove(); });
}
function render() {
  let n = $("xp-upq");
  const act = [...active.values()], total = stats.total || 1, pct = Math.round(((stats.done + stats.err + act.reduce((s, a) => s + a.pct, 0)) / total) * 100);
  if (!act.length && !queue.length && !paused && !finalMsg) { if (n) n.hidden = true; return; }
  ensureExpStyle(); if (!n) { n = document.createElement("div"); n.id = "xp-upq"; n.className = "xp-upq"; n.setAttribute("role", "status"); document.body.appendChild(n); }
  n.hidden = false;
  n.innerHTML = paused ? `<div class="xp-uph"><b>⚠ Cần kết nối lại Google Drive</b></div><div class="xp-mu">${queue.length + running} tệp đang chờ. Dữ liệu vẫn an toàn trên máy.</div><button class="xp-btn pri sm" data-a="xpCloudConnect">Kết nối lại</button>`
    : finalMsg && !act.length && !queue.length ? `<div class="xp-uph"><b>${esc(finalMsg)}</b></div>`
    : `<div class="xp-uph"><b>☁ Đang tải lên Drive</b><span>${stats.done + stats.err}/${stats.total}</span></div><div class="xp-qbar"><i style="width:${Math.min(100, pct)}%"></i></div>${act.slice(0, 3).map(a => `<div class="xp-upr"><span>${esc(a.name)}</span><em>${Math.round(a.pct * 100 / 0.9 > 100 ? 100 : a.pct * 100 / 0.9)}%</em></div>`).join("")}`;
}

/* ---------- khởi tạo ---------- */
export function initCloud() {
  setRemoteFetcher(async (id, v) => {
    const m = X().media.find(i => i.id === id), fid = m?.remote && (v === "thumb" ? m.remote.thumbId : m.remote.id); if (!fid || !hasToken()) return null;
    try { return await downloadBlob(fid); } catch { return null; }
  });
  window.addEventListener("online", () => { resumePending(); kick(); flushDeletes(); });
  if (getCfg().connected) resumePending();
}
export { cacheBlob };
initCloud();
