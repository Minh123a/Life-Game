// Lưu ảnh/video vào IndexedDB (không giới hạn 5MB như localStorage). state.experience chỉ giữ id + metadata.
const DB = "lifegame-experience-media", ST = "media";
let dbp;
const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
async function tx(mode, fn) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(ST, mode), r = fn(t.objectStore(ST)); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); }
export const putMedia = rec => tx("readwrite", s => s.put(rec));
export const getMedia = id => tx("readonly", s => s.get(id));
let onDel = null;
/** mediaCloud đăng ký để xóa cả bản trên kho chung. */
export const onDelMedia = f => { onDel = f; };
export const delMedia = id => { onDel?.(id); return tx("readwrite", s => s.delete(id)).catch(() => {}); };
export const delMany = ids => Promise.all(ids.map(delMedia));

/* Nguồn dự phòng khi máy chưa có bản local (vd thiết bị khác): kho chung (mediaCloud) và Google Drive (expCloud). */
const fetchers = [];
export const addRemoteFetcher = f => { fetchers.push(f); };
async function remoteFetch(id, v) { for (const f of fetchers) { const b = await f(id, v); if (b) return b; } return null; }
export async function cacheBlob(id, v, blob) { const rec = (await getMedia(id)) || { id, type: blob.type || "" }; rec[v === "thumb" ? "thumb" : "blob"] = blob; if (v !== "thumb" && !rec.type) rec.type = blob.type; await putMedia(rec); }

const urls = new Map();
export const cachedUrl = (id, v) => urls.get(`${id}:${v}`) || "";
export async function mediaUrl(id, v = "thumb") {
  const k = `${id}:${v}`; if (urls.has(k)) return urls.get(k);
  const rec = await getMedia(id); let b = rec && (v === "thumb" ? (rec.thumb || null) : rec.blob);
  if (!b) { b = await remoteFetch(id, v); if (b) cacheBlob(id, v, b).catch(() => {}); } // lưu cache để lần sau/offline vẫn xem được
  if (!b) return "";
  const u = URL.createObjectURL(b); urls.set(k, u); return u;
}
/** Gán src cho mọi <img|video data-mid data-v> chưa có nguồn. */
export function hydrate(root = document) {
  root.querySelectorAll("[data-mid]").forEach(async el => {
    if (el.dataset.ok) return; el.dataset.ok = "1";
    const u = await mediaUrl(el.dataset.mid, el.dataset.v || "thumb"); if (!u) { el.classList.add("xp-nomedia"); return; }
    if (el.tagName === "VIDEO" && el.dataset.v === "thumb") el.poster = u; else el.src = u;
    el.classList.add("xp-loaded");
  });
}

const blobOf = (cv, q = 0.8) => new Promise(r => cv.toBlob(b => r(b), "image/jpeg", q));
function drawCover(src, sw, sh, W, H) { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const s = Math.max(W / sw, H / sh), w = sw * s, h = sh * s; cv.getContext("2d").drawImage(src, (W - w) / 2, (H - h) / 2, w, h); return cv; }
async function loadImage(file) {
  if (window.createImageBitmap) { try { return await createImageBitmap(file); } catch { /* thử Image */ } }
  return new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => rej(new Error("Không đọc được ảnh")); im.src = u; });
}
const idOf = () => `m_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
async function processImage(file) {
  const im = await loadImage(file), w = im.width, h = im.height, MAX = 2200, k = Math.min(1, MAX / Math.max(w, h));
  let blob = file;
  if (k < 1 || file.size > 1.6e6 || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
    const cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); blob = await blobOf(cv, 0.88);
  }
  const thumb = await blobOf(drawCover(im, w, h, 640, 360), 0.78);
  return { kind: "image", w, h, blob, thumb };
}
function processVideo(file) {
  return new Promise(res => {
    const u = URL.createObjectURL(file), v = document.createElement("video"); v.muted = true; v.preload = "metadata"; v.playsInline = true;
    const done = async (thumb, w, h) => { URL.revokeObjectURL(u); res({ kind: "video", w: w || 0, h: h || 0, blob: file, thumb }); };
    const t = setTimeout(() => done(null), 6000);
    v.onloadedmetadata = () => { v.currentTime = Math.min(1, (v.duration || 1) / 10); };
    v.onseeked = async () => { clearTimeout(t); try { done(await blobOf(drawCover(v, v.videoWidth, v.videoHeight, 640, 360), 0.75), v.videoWidth, v.videoHeight); } catch { done(null); } };
    v.onerror = () => { clearTimeout(t); done(null); };
    v.src = u;
  });
}
/* Giới hạn & định dạng cho phép (áp dụng cho cả lưu local lẫn đẩy lên Drive). */
export const LIMITS = { imageMax: 25e6, videoMax: 200e6, images: /^image\/(jpeg|png|webp|gif)$/, videos: /^video\/(mp4|webm|quicktime)$/ };
const mb = n => `${Math.round(n / 1e6)}MB`;
export function checkFile(file) {
  const t = file.type || "";
  if (/^image\/hei[cf]/.test(t) || /\.hei[cf]$/i.test(file.name)) return `"${file.name}": ảnh HEIC chưa được hỗ trợ — hãy xuất sang JPEG`;
  if (LIMITS.images.test(t)) return file.size > LIMITS.imageMax ? `"${file.name}" quá lớn (tối đa ${mb(LIMITS.imageMax)} cho ảnh)` : "";
  if (LIMITS.videos.test(t)) return file.size > LIMITS.videoMax ? `"${file.name}" quá lớn (tối đa ${mb(LIMITS.videoMax)} cho video)` : "";
  return `"${file.name}": định dạng không được hỗ trợ (ảnh JPG/PNG/WebP/GIF, video MP4/WebM/MOV)`;
}
/** Xử lý 1 file → lưu IndexedDB → trả metadata để ghi vào state. Ném lỗi (đã dịch) nếu không hợp lệ. */
export async function storeFile(file) {
  const bad = checkFile(file); if (bad) throw new Error(bad);
  const isV = /^video\//.test(file.type);
  const r = isV ? await processVideo(file) : await processImage(file), id = idOf();
  await putMedia({ id, blob: r.blob, thumb: r.thumb, type: r.blob.type || file.type });
  try { navigator.storage?.persist?.(); } catch { /* bỏ qua */ }
  return { id, kind: r.kind, name: file.name, size: r.blob.size, w: r.w, h: r.h, caption: "", addedAt: new Date().toISOString() };
}

/* ---- sao lưu / khôi phục Experience (kèm ảnh) ---- */
const toDataUrl = b => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b); });
const fromDataUrl = async u => (await fetch(u)).blob();
export async function buildBackup(x, extraIds = []) {
  const files = {};
  for (const m of [...x.media, ...extraIds.map(id => ({ id }))]) { const rec = await getMedia(m.id); if (rec) files[m.id] = { blob: rec.blob ? await toDataUrl(rec.blob) : "", thumb: rec.thumb ? await toDataUrl(rec.thumb) : "" }; }
  const { ui, ...data } = x; return JSON.stringify({ format: "lifegame-experience-backup", version: 1, exportedAt: new Date().toISOString(), data, files });
}
export async function restoreBackup(text, x) {
  const j = JSON.parse(text); if (j.format !== "lifegame-experience-backup" || !j.data) throw new Error("File không phải bản sao lưu Experience");
  let added = 0; const has = (arr, id) => arr.some(i => i.id === id);
  for (const k of ["albums", "entries", "ba", "media"]) for (const it of j.data[k] || []) if (it && it.id && !has(x[k], it.id)) { x[k].push(it); if (k !== "media") added++; }
  for (const [id, f] of Object.entries(j.files || {})) { if (await getMedia(id)) continue; await putMedia({ id, ...(f.blob ? { blob: await fromDataUrl(f.blob) } : {}), thumb: f.thumb ? await fromDataUrl(f.thumb) : null, type: "" }); }
  return added;
}
