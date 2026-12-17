import { state, commit, save } from "../store.js";
import { toast } from "../ui/ambient.js";
import { FIELDS, TYPES, ensureExp, entryItems, isDate, summaryText, todayStr, uid } from "./expData.js";
import { buildBackup, delMany, hydrate, restoreBackup, storeFile } from "./expMedia.js";
import { attHtml, factRow, lightHtml, lightIds } from "./expView.js";
import { autoUpload, doConnect, doDisconnect, enqueue, refreshQuota, retryErrors, syncAllLocal, trashRemote, updateChip } from "./expCloud.js";
import { getCfg, setCfg } from "../cloud/driveApi.js";

const $ = id => document.getElementById(id);
const val = id => String($(id)?.value ?? "").trim();
const X = () => ensureExp(state), U = () => X().ui;
const bad = m => { alert(m); return "noop"; };
const now = () => new Date().toISOString();

function closeModal() {
  const u = U(), m = u.modal;
  if (m?.t === "entry-form" && m.draft?.added?.length) delMany(m.draft.added); // ảnh mới thêm vào form nhưng chưa lưu
  u.modal = null;
}
function dropMeta(x, ids) { trashRemote(x.media.filter(m => ids.includes(m.id))); x.media = x.media.filter(m => !ids.includes(m.id)); delMany(ids); }
function refreshLight() { const n = $("xp-light"), h = lightHtml(X()); if (n) { if (h) n.outerHTML = h; else n.remove(); hydrate(); } }
function download(name, text, type) { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([text], { type })); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }

export function expAction(a, t) {
  if (!a || !a.startsWith("xp")) return undefined;
  const x = X(), u = x.ui, id = t.dataset.id;
  const album = () => x.albums.find(v => v.id === (id || u.albumId)), entry = () => x.entries.find(v => v.id === id);
  switch (a) {
    case "xpMode": u.mode = t.dataset.m === "classic" ? "classic" : "diary"; u.modal = null; u.light = null; return true;
    case "xpTab": if (t.dataset.t === "album" && u.tab === "album") u.albumId = null; u.tab = t.dataset.t; return true;
    case "xpSet": if (["filter", "order"].includes(t.dataset.k)) { u[t.dataset.k] = t.dataset.v; return true; } return "noop";
    case "xpClear": u.q = ""; u.filter = "all"; u.year = "all"; u.month = "all"; return true;
    case "xpClose": closeModal(); return true;
    case "xpNoop": return "noop";

    /* --- Google Drive --- */
    case "xpCloud": u.modal = { t: "cloud" }; return true;
    case "xpCloudSaveId": { const cid = val("xp-c-id"); if (cid && !/\.apps\.googleusercontent\.com$/.test(cid)) return bad("Client ID phải có dạng xxxx.apps.googleusercontent.com"); setCfg({ clientId: cid }); toast("Đã lưu Client ID"); return true; }
    case "xpCloudConnect": doConnect().then(() => { if (U().modal?.t === "cloud") commit(); }, e => alert("Không kết nối được Google Drive:\n" + e.message)); return "noop";
    case "xpCloudDisconnect": if (!confirm("Ngắt kết nối Google Drive? File đã tải lên vẫn nằm trên Drive và bản trên máy không bị xóa.")) return "noop"; doDisconnect(); return true;
    case "xpCloudAuto": setCfg({ auto: !!t.checked }); return "noop";
    case "xpCloudSyncAll": { const n = syncAllLocal(); toast(n ? `Đang đưa ${n} tệp lên Drive…` : "Không có tệp nào cần tải lên"); return true; }
    case "xpCloudRetry": { const n = retryErrors(); toast(n ? `Đang thử lại ${n} tệp…` : "Không có lỗi để thử lại"); return true; }

    /* --- album --- */
    case "xpOpenAlbum": if (!album()) return "noop"; u.tab = "album"; u.albumId = id; u.modal = null; return true;
    case "xpBack": u.albumId = null; return true;
    case "xpNewAlbum": u.modal = { t: "album", id: "" }; return true;
    case "xpEditAlbum": u.modal = { t: "album", id }; return true;
    case "xpSaveAlbum": {
      const title = val("xp-a-title"), date = val("xp-a-date"); if (!title) return bad("Nhập tên album."); if (!isDate(date)) return bad("Chọn ngày diễn ra.");
      const o = { title, date, category: val("xp-a-cat") || "other", description: val("xp-a-desc"), updatedAt: now() }, a0 = u.modal?.id && x.albums.find(v => v.id === u.modal.id);
      if (a0) Object.assign(a0, o); else { const na = { id: uid("al"), cover: "", items: [], createdAt: now(), ...o }; x.albums.push(na); u.albumId = na.id; u.tab = "album"; }
      u.modal = null; return true;
    }
    case "xpDelAlbum": {
      const a0 = album(); if (!a0 || !confirm(`Xóa album "${a0.title}" cùng ${a0.items.length} ảnh/video? Không thể hoàn tác.`)) return "noop";
      dropMeta(x, a0.items); x.albums = x.albums.filter(v => v !== a0); u.albumId = null; u.light = null; return true;
    }

    /* --- media (album & entry) --- */
    case "xpOpenMedia": u.light = { ctx: t.dataset.ctx, o: t.dataset.o, i: +t.dataset.i || 0 }; return true;
    case "xpLbClose": u.light = null; return true;
    case "xpLbNav": {
      const L = u.light; if (!L) return "noop"; const n = lightIds(x, L).length; if (!n) return "noop";
      L.i = (((L.i + (+t.dataset.d || 1)) % n) + n) % n; refreshLight(); return "noop";
    }
    case "xpMediaCover": { const a0 = x.albums.find(v => v.id === t.dataset.o); if (!a0) return "noop"; a0.cover = id; a0.updatedAt = now(); toast("Đã đặt làm ảnh bìa"); return true; }
    case "xpMediaDel": {
      if (!confirm("Xóa ảnh/video này? Không thể hoàn tác.")) return "noop";
      if (t.dataset.ctx === "album") { const a0 = x.albums.find(v => v.id === t.dataset.o); if (a0) { a0.items = a0.items.filter(v => v !== id); if (a0.cover === id) a0.cover = ""; a0.updatedAt = now(); } }
      else { const e = x.entries.find(v => v.id === t.dataset.o); if (e) { e.images = e.images.filter(v => v !== id); e.videos = e.videos.filter(v => v !== id); e.updatedAt = now(); } }
      dropMeta(x, [id]);
      if (u.light) { const n = lightIds(x, u.light).length; if (!n) u.light = null; else u.light.i = Math.min(u.light.i, n - 1); }
      return true;
    }

    /* --- sự kiện (tin vui / tin buồn / dấu mốc) --- */
    case "xpNewEntry": u.modal = { t: "entry-form", id: "", type: TYPES[t.dataset.t] ? t.dataset.t : "positive", draft: { images: [], videos: [], added: [], meta: {} } }; return true;
    case "xpEditEntry": { const e = entry(); if (!e) return "noop"; u.modal = { t: "entry-form", id, draft: { images: [...e.images], videos: [...e.videos], added: [], meta: {} } }; return true; }
    case "xpOpenEntry": if (!entry()) return "noop"; u.modal = { t: "entry", id }; return true;
    case "xpAddFact": { const c = $("xp-facts"); if (c) { c.insertAdjacentHTML("beforeend", factRow()); c.lastElementChild.querySelector("input").focus(); } return "noop"; }
    case "xpDropFact": t.closest(".xp-fact")?.remove(); return "noop";
    case "xpDropAtt": {
      const m = u.modal, d = m?.draft; if (!d) return "noop"; const mid = t.dataset.mid;
      d.images = d.images.filter(v => v !== mid); d.videos = d.videos.filter(v => v !== mid);
      if (d.added.includes(mid)) { d.added = d.added.filter(v => v !== mid); delete d.meta[mid]; delMany([mid]); }
      const box = $("xp-att"); if (box) box.innerHTML = attHtml(d); return "noop";
    }
    case "xpSaveEntry": {
      const m = u.modal; if (!m || m.t !== "entry-form") return "noop"; const d = m.draft || { images: [], videos: [], added: [], meta: {} };
      const title = val("xp-e-title"), date = val("xp-e-date"); if (!title) return bad("Nhập tiêu đề sự kiện."); if (!isDate(date)) return bad("Chọn ngày xảy ra.");
      const facts = [...document.querySelectorAll("#xp-facts .xp-fact")].map(r => ({ k: r.querySelector("[data-fk]").value.trim(), v: r.querySelector("[data-fv]").value.trim() })).filter(f => f.k || f.v);
      const o = { title, date, type: TYPES[val("xp-e-type")] ? val("xp-e-type") : "positive", category: val("xp-e-cat") || "other", facts, images: d.images, videos: d.videos, updatedAt: now() };
      FIELDS.forEach(([k]) => { o[k] = val("xp-e-" + k); });
      const e0 = m.id && x.entries.find(v => v.id === m.id), keep = new Set([...d.images, ...d.videos]);
      if (e0) { const gone = entryItems(e0).filter(v => !keep.has(v)); if (gone.length) dropMeta(x, gone); Object.assign(e0, o); } else x.entries.push({ id: uid("en"), createdAt: now(), ...o });
      const fresh = d.added.filter(v => keep.has(v) && d.meta[v]); fresh.forEach(v => x.media.push(d.meta[v]));
      u.modal = null; setTimeout(() => autoUpload(fresh), 0); return true;
    }
    case "xpDelEntry": {
      const e = entry(); if (!e) return "noop"; const n = entryItems(e).length;
      if (!confirm(`Xóa "${e.title}"${n ? ` cùng ${n} ảnh/video đính kèm` : ""}? Không thể hoàn tác.`)) return "noop";
      dropMeta(x, entryItems(e)); x.entries = x.entries.filter(v => v !== e); u.modal = null; u.light = null; return true;
    }

    /* --- Before & After --- */
    case "xpNewBA": u.modal = { t: "ba", id: "" }; return true;
    case "xpEditBA": u.modal = { t: "ba", id }; return true;
    case "xpSaveBA": {
      const yr = parseInt(val("xp-b-year"), 10), aspect = val("xp-b-aspect"); if (!(yr >= 1950 && yr <= 2100)) return bad("Nhập năm hợp lệ."); if (!aspect) return bad("Nhập khía cạnh (vd: Công việc).");
      const o = { year: yr, aspect, before: val("xp-b-before"), after: val("xp-b-after"), note: val("xp-b-note"), updatedAt: now() }, b0 = u.modal?.id && x.ba.find(v => v.id === u.modal.id);
      if (b0) Object.assign(b0, o); else x.ba.push({ id: uid("ba"), createdAt: now(), ...o }); u.modal = null; return true;
    }
    case "xpDelBA": { const b = x.ba.find(v => v.id === id); if (!b || !confirm(`Xóa ghi nhận "${b.aspect}" năm ${b.year}?`)) return "noop"; x.ba = x.ba.filter(v => v !== b); return true; }

    /* --- tổng kết & sao lưu --- */
    case "xpCopySummary": {
      const text = summaryText(x, t.dataset.y);
      (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => toast("Đã sao chép tổng kết"), () => { download(`tong-ket-${t.dataset.y}.txt`, text, "text/plain"); toast("Đã tải tổng kết về máy"); });
      return "noop";
    }
    case "xpBackup": {
      toast("Đang tạo bản sao lưu…");
      buildBackup(x).then(txt => { download(`life-game-experience-${todayStr()}.json`, txt, "application/json"); toast("Đã tải bản sao lưu Experience"); }, e => toast("Sao lưu thất bại: " + e.message, "error"));
      return "noop";
    }
  }
  return undefined;
}

/* ---- xử lý file (async) ---- */
async function addAlbumMedia(files) {
  const x = X(), a = x.albums.find(v => v.id === x.ui.albumId); if (!a || !files.length) return;
  toast(`Đang xử lý ${files.length} tệp…`); const errs = []; let ok = 0;
  const ids = [];
  for (const f of files) { try { const m = await storeFile(f); x.media.push(m); a.items.push(m.id); ids.push(m.id); if (!a.cover) a.cover = m.id; ok++; } catch (e) { errs.push(e.message); } }
  a.updatedAt = now(); autoUpload(ids); commit(); if (ok) toast(`Đã thêm ${ok} ảnh/video`); if (errs.length) alert("Một số tệp không thêm được:\n" + errs.join("\n"));
}
async function addDraftMedia(files) {
  const m = X().ui.modal, d = m?.draft; if (!d || !files.length) return; const errs = [];
  for (const f of files) { try { const r = await storeFile(f); d.added.push(r.id); d.meta[r.id] = r; (r.kind === "video" ? d.videos : d.images).push(r.id); const box = $("xp-att"); if (box) { box.innerHTML = attHtml(d); hydrate(box); } } catch (e) { errs.push(e.message); } }
  save(); if (errs.length) alert("Một số tệp không thêm được:\n" + errs.join("\n"));
}

/* ---- sự kiện trình duyệt dành cho Experience (gắn 1 lần; chỉ phản ứng với phần tử data-xp-*) ---- */
function bind() {
  if (window.__xpBound) return; window.__xpBound = true;
  document.addEventListener("change", async e => {
    const el = e.target, x = state.experience && ensureExp(state);
    if (el.dataset?.xpF) { x.ui[el.dataset.xpF] = el.value; commit(); return; }
    if (el.dataset?.xpCap !== undefined) { const m = x.media.find(v => v.id === el.dataset.xpCap); if (m) { m.caption = el.value.trim(); save(); } return; }
    const kind = el.dataset?.xpFile; if (!kind) return;
    const files = [...(el.files || [])]; el.value = "";
    if (kind === "album") await addAlbumMedia(files);
    else if (kind === "att") await addDraftMedia(files);
    else if (kind === "restore" && files[0]) {
      try { const n = await restoreBackup(await files[0].text(), ensureExp(state)); commit(); toast(`Đã khôi phục ${n} mục`); } catch (err) { alert("Không khôi phục được: " + err.message); }
    }
  });
  let qt;
  document.addEventListener("input", e => {
    const el = e.target; if (!el.matches?.("[data-xp-q]")) return; const v = el.value, id = el.id; clearTimeout(qt);
    qt = setTimeout(() => { ensureExp(state).ui.q = v; commit(); const n = $(id); if (n) { n.focus(); try { n.setSelectionRange(v.length, v.length); } catch { /* bỏ qua */ } } }, 170);
  });
  document.addEventListener("keydown", e => {
    const x = state.experience, u = x?.ui; if (!u) return; const el = e.target;
    if (e.key === "Escape" && (u.light || u.modal)) { if (u.light) u.light = null; else closeModal(); commit(); return; }
    if (u.light && !/INPUT|TEXTAREA/.test(el.tagName) && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { expAction("xpLbNav", { dataset: { d: e.key === "ArrowLeft" ? -1 : 1 } }); return; }
    if ((e.key === "Enter" || e.key === " ") && el.getAttribute?.("role") === "button" && el.dataset?.a?.startsWith("xp")) { e.preventDefault(); el.click(); return; }
    if (e.key === "Enter" && el.dataset?.xpEnter && !e.isComposing) { e.preventDefault(); if (expAction(el.dataset.xpEnter, el) === true) commit(); }
  });
  document.addEventListener("click", e => {
    const c = e.target.classList; if (!c) return; const u = state.experience?.ui; if (!u) return;
    if (c.contains("xp-light") || c.contains("xp-stage")) { u.light = null; commit(); } else if (c.contains("xp-backdrop")) { closeModal(); commit(); }
  });
}
if (typeof document !== "undefined") bind();
