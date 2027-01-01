// KHO CHUNG CỦA HIẾU VÀ VI (Firebase): đăng nhập Google, nghe thay đổi, gửi thay đổi. Dữ liệu trên máy luôn lưu trước, mất mạng vẫn dùng được.
import { FIREBASE_CONFIG, FAMILY } from "../cloud/fireConfig.js";
import { state, save, refresh, health, afterSave } from "../store.js";
import { LISTS, build, compare, keyOf, needChoice, resolve, split, totals } from "./finCloudPlan.js";
import { applyRows, fuller, reconcile } from "./finCloudSync.js";
import { configured, readMeta, writeMeta } from "./finCloudState.js";
import { fundBalance } from "./finCalc.js";
import { fundsCustom } from "./finSheets.js";

export const BEFORE_KEY = "LIFE_GAME_FIN_BEFORE_CLOUD"; // Finance của máy ngay trước lần nối kho chung đầu tiên
const COLS = [...LISTS, "settings"];
/** mode: off chưa có Firebase · load · out chưa đăng nhập · denied · first chờ đối chiếu lần đầu · on. */
export const cloud = { mode: configured() ? "load" : "off", status: "", message: "", me: "", email: "", waiting: 0, conflicts: [], big: null, plan: null, choice: {}, busy: false, at: "", recent: [], bare: false, count: {}, open: null };
let sdk = null, auth = null, db = null, remote = new Map(), loaded = new Set(), stops = [], running = false, again = false, timer = 0, allowBig = false;
const set = o => { const before = JSON.stringify([cloud.mode, cloud.status, cloud.message, cloud.waiting, cloud.conflicts.length, !!cloud.big, cloud.busy]); Object.assign(cloud, o); if (JSON.stringify([cloud.mode, cloud.status, cloud.message, cloud.waiting, cloud.conflicts.length, !!cloud.big, cloud.busy]) !== before) refresh(); };
let asked = false; // vừa bấm đăng nhập: mở cửa sổ để thấy ngay kết quả
const sessions = new Set();
/** Các mục ngoài Finance dùng chung phiên đăng nhập này. */
export const onSession = fn => sessions.add(fn);
const tell = s => sessions.forEach(fn => fn(s));
const show = () => { if (asked) { asked = false; cloud.open?.(); refresh(); } };
const fam = () => sdk.doc(db, "families", FAMILY), ref = (col, id) => sdk.doc(db, "families", FAMILY, col, encodeURIComponent(id));
const offline = e => ["unavailable", "deadline-exceeded"].includes(e?.code) || navigator.onLine === false;
const why = e => (offline(e) ? "Đang mất mạng. Thay đổi đã lưu trên máy, có mạng sẽ tự gửi." : e?.code === "resource-exhausted" ? "Kho chung đã hết lượt dùng miễn phí hôm nay, mai sẽ tự gửi tiếp." : `Kho chung báo lỗi: ${e?.code || e?.message || e}. Dữ liệu vẫn an toàn trên máy.`);

/* ---------- đăng nhập ---------- */
export async function initCloud() {
  if (!configured()) return;
  try {
    sdk = await import("../vendor/firebase.js");
    const app = sdk.initializeApp(FIREBASE_CONFIG); auth = sdk.getAuth(app); db = sdk.getFirestore(app);
    if (FIREBASE_CONFIG.emulator) { sdk.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); sdk.connectFirestoreEmulator(db, "127.0.0.1", 8080); }
  } catch (e) { set({ mode: "out", status: "error", message: "Chưa tải được phần đăng nhập. Hãy tải lại trang." }); return; }
  sdk.onAuthStateChanged(auth, u => (u ? enter(u) : leave()));
  afterSave(() => { if (cloud.mode === "first" && !cloud.busy) { clearTimeout(timer); timer = setTimeout(() => cloud.mode === "first" && !cloud.busy && first(), 600); } else poke(600); });
  window.addEventListener("online", () => (cloud.mode === "load" && auth.currentUser ? enter(auth.currentUser) : poke(0)));
  window.addEventListener("offline", () => cloud.mode === "on" && set({ status: "offline", message: why({ code: "unavailable" }) }));
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && poke(300));
  setInterval(() => cloud.mode === "on" && ["error", "offline"].includes(cloud.status) && poke(0), 30000);
}
/** Gọi ngay trong cú bấm, nếu không trình duyệt chặn cửa sổ Google. */
export function login() {
  if (!auth) return;
  const g = new sdk.GoogleAuthProvider(); g.setCustomParameters({ prompt: "select_account" });
  asked = true;
  sdk.signInWithPopup(auth, g).catch(e => {
    if (["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(e.code)) return;
    set({ status: "error", message: e.code === "auth/popup-blocked" ? "Trình duyệt đang chặn cửa sổ đăng nhập. Hãy cho phép cửa sổ bật lên rồi bấm lại." : e.code === "auth/unauthorized-domain" ? "Firebase chưa cho phép tên miền của trang này (Authorized domains)." : `Chưa đăng nhập được: ${e.code || e.message}` });
  });
}
export const logout = () => sdk?.signOut(auth);
function halt() { stops.forEach(f => f()); stops = []; remote = new Map(); loaded = new Set(); }
function leave() { halt(); tell(null); set({ mode: "out", status: "", message: "", me: "", email: "", waiting: 0, conflicts: [], big: null, plan: null }); }
async function enter(u) {
  halt(); set({ mode: "load", status: "loading", message: "Đang mở kho chung...", email: u.email || "" });
  let members;
  try { members = (await sdk.getDoc(fam())).data()?.members; }
  catch (e) { if (auth.currentUser?.uid !== u.uid) return; set(e.code === "permission-denied" ? { mode: "denied", status: "error", message: `Gmail ${u.email} chưa có trong danh sách của hai bạn.` } : { status: offline(e) ? "offline" : "error", message: why(e) }); if (e.code === "permission-denied") show(); else setTimeout(() => cloud.mode === "load" && auth.currentUser?.uid === u.uid && enter(u), 15000); return; }
  if (auth.currentUser?.uid !== u.uid) return;
  const me = members?.[u.email]; if (!me) { set({ mode: "denied", status: "error", message: `Gmail ${u.email} chưa có trong danh sách của hai bạn.` }); show(); return; }
  cloud.me = me; tell({ sdk, db, me });
  COLS.forEach(col => stops.push(sdk.onSnapshot(sdk.collection(db, "families", FAMILY, col), { includeMetadataChanges: true }, s => {
    if (s.metadata.fromCache || s.metadata.hasPendingWrites) return; // chỉ tin bản của máy chủ
    s.forEach(d => { const x = d.data(), id = decodeURIComponent(d.id), c = remote.get(`${col}/${id}`); if (c && c.rev > x.rev) return; remote.set(`${col}/${id}`, { col, id, row: x.d, rev: x.rev, deleted: x.deleted, by: x.updatedBy, at: x.updatedAt?.toMillis?.() || 0, from: x.createdBy }); });
    loaded.add(col); if (loaded.size === COLS.length) ready();
  }, e => set({ status: "error", message: why(e) }))));
}
function ready() {
  cloud.bare = hollow(); cloud.count = Object.fromEntries(LISTS.map(k => [k, 0])); remote.forEach(r => { if (!r.deleted && r.col in cloud.count) cloud.count[r.col]++; });
  cloud.recent = [...remote.values()].filter(r => r.col !== "settings").sort((a, b) => b.at - a.at).slice(0, 8);
  if (readMeta().linked) { if (cloud.mode !== "on") { set({ mode: "on", plan: null }); show(); } poke(0); } else if (!cloud.busy) first();
}

/* ---------- lần đầu trên máy này ---------- */
const empty = f => LISTS.every(k => k === "funds" || !(f[k] || []).length) && !fundsCustom(f) && !Number(f.config?.incomeHieu) && !Number(f.config?.incomeVi);
/** Kho chưa có số liệu thật: trống hẳn, hoặc mới chỉ có mười quỹ mặc định do một máy trống đưa lên. */
const hollow = () => { const r = [...remote.values()].filter(x => !x.deleted); return empty({ ...Object.fromEntries(LISTS.map(k => [k, r.filter(x => x.col === k).map(x => x.row)])), config: r.find(x => x.col === "settings" && x.id === "config")?.row }); };
const sig = () => JSON.stringify(split(state.finance));
/** Ghi nhận ngay dòng vừa gửi, không đợi máy chủ báo lại. */
const know = (x, rev, deleted = false) => { const k = `${x.col}/${x.id}`, c = remote.get(k); if (!c || c.rev < rev) remote.set(k, { ...(c || {}), col: x.col, id: x.id, row: x.row, rev, deleted, by: cloud.me, at: Date.now() }); };
function first() {
  save();
  const f = state.finance, bare = hollow();
  if (bare && empty(f)) { set({ mode: "first", status: "ask", message: "Kho chung chưa có dữ liệu", plan: null, bare }); show(); return; } // không đưa bản trống lên kho
  const there = [...remote.values()], plan = compare(f, there), broken = new Set(plan.bad);
  // Dòng thiếu mã hoặc trùng mã không gửi được: giữ trên máy như mục chưa xác nhận.
  ["add", "same", "conflict", "twin", "gone"].forEach(k => { plan[k] = plan[k].filter(r => ![...broken].some(b => b.row === r.row)); }); plan.held = [...plan.held, ...plan.bad]; plan.broken = plan.bad.length; plan.bad = [];
  const auto = {}; plan.conflict.forEach(r => { const raw = x => r.col === "funds" && !fundsCustom({ funds: [x], fundLogs: [] }), c = fuller(r.row, r.cloud.row) || (raw(r.row) ? "cloud" : raw(r.cloud.row) ? "local" : ""); /* quỹ còn nguyên mức mặc định thì nhường bản đã khai báo */ if (c) auto[keyOf(r)] = c; });
  if (bare) { plan.fresh = true; plan.conflict.forEach(r => { auto[keyOf(r)] = "local"; }); } // trên kho chỉ là mức mặc định nên lấy bản đã khai báo
  const choice = { ...auto, ...Object.fromEntries(Object.entries(cloud.choice).filter(([k]) => !auto[k])) };
  plan.ask = needChoice(plan, auto); plan.sig = sig();
  if (!bare && empty(f)) { plan.conflict.forEach(r => { choice[keyOf(r)] = "cloud"; }); plan.gone.forEach(r => { choice[keyOf(r)] = "drop"; }); plan.twin.forEach(r => { choice[keyOf(r)] = "one"; }); set({ plan, choice }); link(); return; } // máy trắng: không có gì để ghi đè nên lấy về luôn
  cloud.plan = plan; cloud.choice = choice; set({ mode: "first", status: "ask", message: plan.fresh ? "Kho chung chưa có dữ liệu" : "Cần đối chiếu một lần trước khi dùng chung" }); show(); refresh();
}
/** Số liệu trước và sau khi gộp theo các lựa chọn hiện tại. */
export function preview() {
  const p = cloud.plan; if (!p || needChoice(p, cloud.choice).length) return null;
  return { before: totals(state.finance), after: totals(build(state.finance, resolve(p, cloud.choice).rows, p.held)) };
}
export const openChoices = () => (cloud.plan ? needChoice(cloud.plan, cloud.choice) : []);
/** Ghi kết quả đối chiếu lên kho, rồi mới đổi dữ liệu trên máy. */
export async function link() {
  if (cloud.busy || !cloud.plan) return; set({ busy: true, status: "loading", message: "Đang nối kho chung..." });
  try {
    save(); if (health.blocked || health.saveError) throw new Error("Máy này đang không lưu được dữ liệu");
    const p = cloud.plan; if (p.sig !== sig()) { cloud.busy = false; first(); return; } // vừa có dòng đổi trong lúc chọn
    const r = resolve(p, cloud.choice), base = {};
    try { if (localStorage.getItem(BEFORE_KEY) === null) localStorage.setItem(BEFORE_KEY, JSON.stringify({ at: new Date().toISOString(), finance: state.finance })); } catch { throw new Error("Trình duyệt hết chỗ nên chưa cất được bản sao trước khi nối"); }
    const fresh = r.write.filter(x => !remote.has(keyOf(x))), again1 = r.write.filter(x => remote.has(keyOf(x)));
    for (let i = 0; i < fresh.length; i += 300) { const b = sdk.writeBatch(db); fresh.slice(i, i + 300).forEach(x => b.set(ref(x.col, x.id), stamp(x.row, 1))); await b.commit(); }
    fresh.forEach(x => know(x, 1));
    for (const x of again1) { const rev = remote.get(keyOf(x)).rev; if (!(await put({ ...x, rev }))) throw new Error("Người kia vừa sửa dữ liệu, hãy xem lại rồi bấm lần nữa"); know(x, rev + 1); }
    r.rows.forEach(x => { base[keyOf(x)] = { rev: remote.get(keyOf(x)).rev, row: x.row }; });
    const g = build(state.finance, r.rows, p.held);
    [...LISTS, "config", "plan", "debtNone", "catFund"].forEach(k => { state.finance[k] = g[k]; });
    funds(); if (!save()) throw new Error("Máy này không lưu được dữ liệu vừa gộp");
    if (!writeMeta({ ...readMeta(), linked: true, base })) throw new Error("Trình duyệt hết chỗ");
    set({ busy: false, mode: "on", plan: null, choice: {} }); refresh(); poke(0);
  } catch (e) { cloud.busy = false; if (cloud.mode !== "on" && loaded.size === COLS.length && remote.size) { cloud.plan = null; first(); } set({ busy: false, status: "error", message: e.code ? why(e) : `${e.message}. Chưa đổi gì trên máy này.` }); }
}

/* ---------- đồng bộ liên tục ---------- */
const funds = () => state.finance.funds.forEach(x => { x.saved = Math.round(fundBalance(state.finance, x)); });
const stamp = (row, rev, deleted = false, old) => ({ d: JSON.parse(JSON.stringify(row)), rev, deleted, createdBy: old ? old.createdBy : cloud.me, createdAt: old ? old.createdAt : sdk.serverTimestamp(), updatedBy: cloud.me, updatedAt: sdk.serverTimestamp() });
/** Ghi một dòng, chỉ khi kho vẫn ở đúng bản máy này đã biết. Trả về false nếu người kia vừa ghi trước. */
const put = x => sdk.runTransaction(db, async t => {
  const r = ref(x.col, x.id), s = await t.get(r), old = s.exists() ? s.data() : null;
  if ((old?.rev || 0) !== x.rev) return false;
  t.set(r, stamp(x.row, x.rev + 1, !!x.deleted, old)); return true;
});
export function poke(ms = 0) { if (cloud.mode !== "on") return; clearTimeout(timer); timer = setTimeout(tick, ms); }
async function tick() {
  if (running) { again = true; return; } running = true;
  try { await (navigator.locks ? navigator.locks.request("life-game-fin-cloud", cycle) : cycle()); } // nhiều tab: mỗi lúc một tab làm
  catch (e) { set({ status: offline(e) ? "offline" : "error", message: why(e) }); }
  running = false; if (again) { again = false; poke(200); }
}
async function cycle() {
  if (cloud.mode !== "on" || loaded.size < COLS.length) return;
  save(); if (health.blocked || health.saveError) { set({ status: "error", message: "Máy này đang không lưu được dữ liệu nên tạm dừng đồng bộ." }); return; }
  const meta = readMeta(); if (!meta.linked) { first(); return; }
  const held = new Set(split(state.finance).bad), rows = split(state.finance).rows.filter(r => r.id && ![...held].some(b => b.row === r.row)), r = reconcile(rows, meta.base, remote);
  if (r.big && !allowBig) { set({ big: { dels: r.dels, edits: r.edits }, status: "ask", message: `Máy này vừa xóa ${r.dels} và sửa ${r.edits} dòng, đang chờ bạn xác nhận` }); return; }
  allowBig = false;
  if (r.apply.length) { applyRows(state.finance, r.apply); funds(); if (!save()) throw new Error("Máy này không lưu được dữ liệu"); refresh(); } // lưu dữ liệu trước, ghi sổ sau: bị ngắt giữa chừng thì lần sau thấy hai bên giống nhau
  const m = { ...meta, base: r.base }; writeMeta(m);
  set({ conflicts: r.conflicts, big: null, waiting: r.push.length, ...(r.push.length ? { status: "loading", message: "Đang gửi lên kho chung" } : {}) });
  if (r.push.length && navigator.onLine === false) { set({ status: "offline", message: why({ code: "unavailable" }) }); return; }
  let late = 0;
  for (let i = 0; i < r.push.length; i += 10) {
    await Promise.all(r.push.slice(i, i + 10).map(async x => { if (await put(x)) { if (x.deleted) delete m.base[x.key]; else m.base[x.key] = { rev: x.rev + 1, row: x.row }; know(x, x.rev + 1, !!x.deleted); } else late++; }));
    writeMeta(m);
  }
  const ask = r.conflicts.length; cloud.at = new Date().toISOString();
  set({ waiting: late, status: ask ? "ask" : "ok", message: ask ? `${ask} dòng hai bên sửa khác nhau` : "Đã đồng bộ" });
}
/** Chọn bản giữ lại cho một dòng hai bên sửa khác nhau. */
export async function settle(key, side) {
  const c = cloud.conflicts.find(x => x.key === key), r = remote.get(key); if (!c || !r) return;
  await (navigator.locks ? navigator.locks.request("life-game-fin-cloud", go) : go());
  function go() {
    save(); const meta = readMeta();
    if (side === "cloud") { applyRows(state.finance, [{ col: c.col, id: c.id, row: r.deleted ? null : r.row }]); funds(); save(); }
    if (r.deleted) delete meta.base[key]; else meta.base[key] = { rev: r.rev, row: r.row };
    writeMeta(meta);
  }
  cloud.conflicts = cloud.conflicts.filter(x => x.key !== key); refresh(); poke(0);
}
/** Máy này vừa xóa hoặc sửa hàng loạt: gửi đi, hoặc bỏ thay đổi và lấy lại bản chung. */
export function settleBig(send) {
  cloud.big = null;
  if (send) allowBig = true;
  else { const keep = new Set(Object.keys(readMeta().base)), rows = [...remote.values()].filter(r => keep.has(`${r.col}/${r.id}`)); applyRows(state.finance, rows.map(r => ({ col: r.col, id: r.id, row: r.deleted ? null : r.row }))); funds(); save(); }
  refresh(); poke(0);
}
