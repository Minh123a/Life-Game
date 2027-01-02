// GỬI, NHẬN CÁC MỤC NGOÀI FINANCE với kho chung. Đăng nhập dùng chung với Finance. Dữ liệu trên máy luôn lưu trước.
import { state, save, refresh, health, afterSave, defaultState } from "../store.js";
import { cloud, onSession, login, logout } from "../finance/finCloud.js";
import { FAMILY } from "../cloud/fireConfig.js";
import { download } from "../backup.js";
import { media, pokeMedia } from "./mediaCloud.js";
import { esc } from "../views.js";
import { COL, ensureIds, split, plan, apply } from "./lifePlan.js";

const KEY = "LIFE_GAME_LIFE_CLOUD", BEFORE = "LIFE_GAME_BEFORE_LIFE_CLOUD", LOST = "LIFE_GAME_LIFE_OTHER";
export const life = { status: "", message: "", at: "", open: false };
let s = null, stop = null, remote = new Map(), ready = false, timer = 0, running = false, again = false;
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const meta = () => { const m = read(KEY, null); return m?.family === FAMILY && m.base ? m : { family: FAMILY, base: {} }; };
const set = (status, message = "") => { if (life.status === status && life.message === message) return; Object.assign(life, { status, message }); refresh(); };
const why = e => (e?.code === "permission-denied" ? "Kho chung chưa cho phép phần này. Cần dán lại Rules trong Firebase rồi bấm Publish." : e?.code === "unavailable" || navigator.onLine === false ? "Đang mất mạng. Thay đổi đã lưu trên máy, có mạng sẽ tự gửi." : `Chưa đồng bộ được: ${e?.code || e?.message || e}. Dữ liệu vẫn an toàn trên máy.`);

function start(session) {
  stop?.(); stop = null; s = session; remote = new Map(); ready = false;
  if (!s) return set("");
  set("loading", "Đang mở kho chung");
  stop = s.sdk.onSnapshot(s.sdk.collection(s.db, "families", FAMILY, COL), { includeMetadataChanges: true }, snap => {
    if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
    snap.forEach(d => { const x = d.data(), id = decodeURIComponent(d.id), k = `${COL}/${id}`, c = remote.get(k); if (!c || c.rev <= x.rev) remote.set(k, { col: COL, id, row: x.d, rev: x.rev, deleted: x.deleted }); });
    ready = true; poke(0);
  }, e => set("error", why(e)));
}
export function poke(ms = 800) { if (!s || !ready) return; clearTimeout(timer); timer = setTimeout(tick, ms); }
async function tick() {
  if (running) { again = true; return; } running = true;
  try { await (navigator.locks ? navigator.locks.request("life-game-life-cloud", cycle) : cycle()); }
  catch (e) { set("error", why(e)); }
  running = false; if (again) { again = false; poke(300); }
}
async function cycle() {
  if (!s || !ready) return;
  ensureIds(state);
  if (!save() || health.blocked) return set("error", "Máy này đang không lưu được dữ liệu nên tạm dừng đồng bộ.");
  const m = meta();
  try { if (localStorage.getItem(BEFORE) === null) { const { finance, ...rest } = state; localStorage.setItem(BEFORE, JSON.stringify(rest)); } } catch { return set("error", "Trình duyệt hết chỗ nên chưa cất được bản sao trước khi nối."); }
  const r = plan(split(state, m.base, defaultState()), m.base, remote);
  if (r.lost.length) try { localStorage.setItem(LOST, JSON.stringify([...read(LOST, []), ...r.lost.map(x => ({ ...x, at: new Date().toISOString() }))].slice(-200))); } catch { return set("error", "Trình duyệt hết chỗ, chưa gộp để khỏi mất bản của máy này."); }
  if (r.apply.length) { apply(state, r.apply); if (!save()) throw new Error("Máy này không lưu được dữ liệu"); refresh(); }
  m.base = r.base; localStorage.setItem(KEY, JSON.stringify(m));
  if (r.push.length && navigator.onLine === false) return set("offline", why({ code: "unavailable" }));
  let late = 0, big = 0;
  const { sdk, db, me } = s;
  for (let i = 0; i < r.push.length; i += 10) {
    await Promise.all(r.push.slice(i, i + 10).map(async x => {
      if (JSON.stringify(x.row).length > 300000) { big++; return; } // ảnh quá lớn: giữ trên máy
      const ref = sdk.doc(db, "families", FAMILY, COL, encodeURIComponent(x.id));
      const ok = await sdk.runTransaction(db, async t => {
        const snap = await t.get(ref), old = snap.exists() ? snap.data() : null;
        if ((old?.rev || 0) !== x.rev) return false;
        t.set(ref, { d: x.row, rev: x.rev + 1, deleted: !!x.deleted, createdBy: old ? old.createdBy : me, createdAt: old ? old.createdAt : sdk.serverTimestamp(), updatedBy: me, updatedAt: sdk.serverTimestamp() });
        return true;
      });
      if (!ok) { late++; return; }
      if (x.deleted) delete m.base[x.key]; else m.base[x.key] = { rev: x.rev + 1, row: x.row };
      remote.set(x.key, { col: COL, id: x.id, row: x.row, rev: x.rev + 1, deleted: !!x.deleted });
    }));
    localStorage.setItem(KEY, JSON.stringify(m));
  }
  if (late) again = true;
  life.at = new Date().toISOString();
  set("ok", r.restored ? `Máy này thiếu ${r.restored} dòng so với kho chung nên đã lấy lại, không xóa của người kia.` : big ? `${big} dòng có ảnh quá lớn nên chỉ nằm trên máy này.` : "Đã đồng bộ");
}
export function initLife() {
  onSession(start);
  afterSave(() => poke());
  window.addEventListener("online", () => poke(0));
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && poke(300));
}

/* ---------- nút trên thanh đầu trang và cửa sổ trạng thái ---------- */
export function lifePill() {
  if (cloud.mode === "off") return "";
  const t = cloud.mode === "out" ? "Đăng nhập" : cloud.mode === "denied" ? "Chưa có quyền" : life.status === "ok" ? "Đã đồng bộ" : life.status === "offline" ? "Mất mạng" : life.status === "error" ? "Lỗi đồng bộ" : "Đang đồng bộ";
  return `<button type="button" class="pill lg-cloud ${cloud.mode === "on" || cloud.mode === "first" ? life.status : cloud.mode}" data-a="lcOpen"><i></i>${t}</button>`;
}
export function lifeModal() {
  if (!life.open) return "";
  const lost = read(LOST, []).length, signed = !!s;
  return `<div class="lg-modal" data-a="lcClose"><div class="lg-box lg-cloudbox" data-a="noop"><div class="lg-top"><h3>Dữ liệu chung của Hiếu và Vi</h3><button class="btn" data-a="lcClose">Đóng</button></div>
    <p>${signed ? `Đang đăng nhập: <b>${esc(s.me)}</b> (${esc(cloud.email)})` : esc(cloud.message || "Đăng nhập Gmail của Hiếu hoặc Vi để hai máy dùng chung dữ liệu.")}</p>
    ${life.message ? `<p>${esc(life.message)}</p>` : ""}
    <p class="mute">Ảnh được gửi lên kho chung (bản nén nếu ảnh lớn), video tối đa 15 MB. Finance có phần đối chiếu riêng trong tab Finance.</p>
    ${media.waiting ? `<p>Đang gửi ảnh, video: còn ${media.waiting} tệp.</p>` : ""}${media.big ? `<p>${media.big} tệp quá lớn nên chỉ nằm trên máy này.</p>` : ""}${media.error ? `<p>${esc(media.error)}</p>` : ""}
    ${lost ? `<p>Có ${lost} dòng hai máy sửa khác nhau. App giữ bản trên kho chung, bản của máy này được cất lại.</p><button class="btn" data-a="lcLost">Tải các bản đã cất</button>` : ""}
    <p>${signed ? `<button class="btn" data-a="lcRetry">Đồng bộ lại</button> <button class="btn" data-a="lcLogout">Đăng xuất</button>` : `<button class="btn" data-a="lcLogin">Đăng nhập bằng Google</button>`}</p></div></div>`;
}
export function lifeAction(a) {
  if (a === "lcOpen") { if (cloud.mode === "out") { login(); return "done"; } life.open = true; }
  else if (a === "lcClose") life.open = false;
  else if (a === "lcLogin") { login(); return "done"; }
  else if (a === "lcLogout") { logout(); life.open = false; }
  else if (a === "lcRetry") { s && start(s); pokeMedia(0); }
  else if (a === "lcLost") { download("life-game-ban-da-cat.json", localStorage.getItem(LOST) || "[]"); return "done"; }
  else return false;
  return true;
}
