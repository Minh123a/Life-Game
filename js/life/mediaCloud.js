// ẢNH, VIDEO DÙNG CHUNG cho Hiếu và Vi, cất trong Firestore (families/nha/media) vì gói miễn phí không có Storage.
// Máy có tệp thì gửi lên; máy kia chỉ tải khi mở ra xem rồi cất lại trong IndexedDB.
import { state, save, afterSave } from "../store.js";
import { onSession } from "../finance/finCloud.js";
import { FAMILY } from "../cloud/fireConfig.js";
import { addRemoteFetcher, getMedia, hydrate, onDelMedia } from "../experience/expMedia.js";
import { PART, SHRINK_OVER, partCount, partId, refIds, tooBig } from "./mediaPlan.js";

const KEY = "LIFE_GAME_MEDIA_CLOUD", COL = "media";
export const media = { sent: 0, waiting: 0, big: 0, error: "" };
let s = null, timer = 0, running = false, again = false;
const read = () => { try { return { up: [], del: [], ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { up: [], del: [] }; } };
const write = fn => { const m = read(); fn(m); try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* đầy bộ nhớ: lần sau kiểm tra lại với kho */ } };
const ref = (id, v, i) => s.sdk.doc(s.db, "families", FAMILY, COL, partId(id, v, i));

/** Ghi một phần theo đúng luật rev của kho. Đã có (hoặc đã bị xóa) thì thôi, trừ khi đang xóa. */
function put(docRef, d, deleted) {
  const { sdk, db, me } = s;
  return sdk.runTransaction(db, async t => {
    const snap = await t.get(docRef), old = snap.exists() ? snap.data() : null;
    if (old && (!deleted || old.deleted)) return;
    if (!old && deleted) return;
    t.set(docRef, { d, rev: (old?.rev || 0) + 1, deleted, createdBy: old ? old.createdBy : me, createdAt: old ? old.createdAt : sdk.serverTimestamp(), updatedBy: me, updatedAt: sdk.serverTimestamp() });
  });
}
async function head(id, v) { const snap = await s.sdk.getDoc(ref(id, v, 0)); return snap.exists() ? snap.data() : null; }

/** Ảnh lớn: gửi bản 1600px cho nhẹ kho, máy đã thêm vẫn giữ bản gốc. */
async function shrink(blob) {
  if (!/^image\/(jpeg|png|webp)$/.test(blob.type) || blob.size <= SHRINK_OVER) return blob;
  try {
    const im = await createImageBitmap(blob), k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement("canvas");
    cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
    cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
    const out = await new Promise(r => cv.toBlob(r, "image/jpeg", 0.82));
    return out && out.size < blob.size ? out : blob;
  } catch { return blob; }
}
/** Gửi phần 0 sau cùng: có phần 0 nghĩa là đủ tệp. */
async function send(id, v, blob) {
  const n = partCount(blob.size);
  for (let i = n - 1; i >= 0; i--) {
    const bytes = s.sdk.Bytes.fromUint8Array(new Uint8Array(await blob.slice(i * PART, (i + 1) * PART).arrayBuffer()));
    await put(ref(id, v, i), { n, type: blob.type, bytes }, false);
  }
}
async function upload(id) {
  const rec = await getMedia(id); if (!rec?.blob) return false; // máy này không có bản gốc
  if (await head(id, "blob")) return true;
  const blob = await shrink(rec.blob);
  if (tooBig(blob.type || rec.type || "", blob.size)) { media.big++; return false; }
  if (rec.thumb) await send(id, "thumb", rec.thumb);
  await send(id, "blob", blob);
  return true;
}
async function remove(id) {
  for (const v of ["blob", "thumb"]) {
    const h = await head(id, v); if (!h || h.deleted) continue;
    for (let i = 0; i < h.d.n; i++) await put(ref(id, v, i), {}, true); // để trống cho nhẹ kho
  }
}
async function download(id, v) {
  if (!s) return null;
  try {
    const h = await head(id, v); if (!h || h.deleted) return null;
    const rest = await Promise.all(Array.from({ length: h.d.n - 1 }, (_, i) => s.sdk.getDoc(ref(id, v, i + 1))));
    const parts = [h.d.bytes, ...rest.map(x => x.data().d.bytes)].map(b => b.toUint8Array());
    write(m => { if (v === "blob" && !m.up.includes(id)) m.up.push(id); });
    return new Blob(parts, { type: h.d.type });
  } catch { return null; }
}

async function cycle() {
  if (!s || navigator.onLine === false) return;
  save(); media.big = 0;
  for (const id of read().del) { await remove(id); write(m => { m.del = m.del.filter(x => x !== id); }); }
  const done = new Set(read().up), todo = refIds(state).filter(id => !done.has(id));
  media.waiting = todo.length;
  for (const id of todo) {
    if (!s) return;
    if (await upload(id)) { write(m => m.up.push(id)); media.sent++; }
    media.waiting--;
  }
  media.error = "";
}
const why = e => (e?.code === "permission-denied" ? "Ảnh, video chưa gửi được: cần dán lại Rules trong Firebase rồi bấm Publish." : e?.code === "resource-exhausted" ? "Kho chung hết lượt miễn phí, ảnh sẽ gửi tiếp sau." : `Ảnh, video chưa gửi được: ${e?.code || e?.message || e}. Tệp vẫn còn trên máy.`);
async function tick() {
  if (running) { again = true; return; } running = true;
  try { await (navigator.locks ? navigator.locks.request("life-game-media-cloud", cycle) : cycle()); }
  catch (e) { media.error = why(e); }
  running = false; if (again) { again = false; pokeMedia(); }
}
export function pokeMedia(ms = 1500) { if (!s) return; clearTimeout(timer); timer = setTimeout(tick, ms); }

/** Ô ảnh đã báo thiếu thì thử lại. */
function retryMissing() {
  document.querySelectorAll(".xp-nomedia").forEach(el => { el.classList.remove("xp-nomedia"); delete el.dataset.ok; });
  hydrate();
}
export function initMedia() {
  addRemoteFetcher(download);
  onDelMedia(id => { write(m => { if (!m.del.includes(id)) m.del.push(id); m.up = m.up.filter(x => x !== id); }); pokeMedia(); });
  onSession(session => { s = session; if (s) { pokeMedia(); retryMissing(); } });
  afterSave(() => pokeMedia());
  window.addEventListener("online", () => pokeMedia(0));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && s) { pokeMedia(); retryMissing(); } });
}
