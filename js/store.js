import { defaultFinance, ensureFinanceSchema } from "./finance/finData.js";
import { defaultRel } from "./relationships/relData.js";
import { defaultDev, syncDev } from "./dev/devData.js";
import { defaultGoals } from "./goals/goalsData.js";
import { defaultExp } from "./experience/expData.js";
import { activity, totals, chest, dayKey } from "./game/expData.js";
import { merge3 } from "./utils/merge.js";
import { KEY, defaultState as baseDefault, EXP_PER_LEVEL, EXP_PER_MOD_LEVEL, ATTRS, BADGES, RANKS, POWER, STATUS } from "./data.js";

const seededDev = () => { const x = defaultDev(); syncDev(x); return x; };
export const defaultState = () => ({ ...baseDefault(), finance: defaultFinance(), relationships: defaultRel(), dev: seededDev(), goalsPlanner: defaultGoals(), experience: defaultExp(), city: { items: [] } });

const OLD = "LIFE_GAME_MINH_STATE_V1_2";
const MAP = { wealth: "finance", strength: "health", career: "career", family: "family", entertainment: "experience", housing: "assets", knowledge: "knowledge", goals: "goals", journal: "journal", assets: "assets", experience: "experience" };

function fromOld() {
  try {
    const o = JSON.parse(localStorage.getItem(OLD));
    if (!o) return null;
    const s = defaultState(), c = o.character || {};
    s.character.name = c.name || s.character.name;
    s.character.className = c.className || s.character.className;
    s.character.chapter = c.chapter || s.character.chapter;
    s.character.totalExp = Math.max(0, ((c.level || 1) - 1) * EXP_PER_LEVEL + (c.exp || 0));
    (o.yearbook || []).forEach(y => s.history.push({ date: y.year, text: `${y.level} · ${y.chapter}: ${y.highlights}`, exp: 0 }));
    Object.entries(o.itemsData || {}).forEach(([k, d]) => {
      const t = s.modules[MAP[k]];
      if (t) (d.quests || []).forEach(q => { t.quests.push({ title: q.title, exp: q.exp || 10, done: !!q.done }); if (q.done) t.exp += q.exp || 10; });
    });
    return s;
  } catch { return null; }
}

function merge(saved) {
  const d = defaultState();
  const safeSaved = (saved && typeof saved === "object") ? saved : {};
  const gpSaved = (safeSaved.goalsPlanner && typeof safeSaved.goalsPlanner === "object") ? safeSaved.goalsPlanner : {};
  const s = {
    ...d,
    ...safeSaved,
    character: { ...d.character, ...(safeSaved.character || {}) },
    modules: { ...d.modules, ...(safeSaved.modules || {}) },
    relationships: { ...d.relationships, ...(safeSaved.relationships || {}), ui: { ...d.relationships.ui, ...((safeSaved.relationships || {}).ui || {}) } },
    finance: { ...d.finance, ...(safeSaved.finance || {}), settings: { ...d.finance.settings, ...((safeSaved.finance || {}).settings || {}) } },
    dev: { ...d.dev, ...(safeSaved.dev || {}), meta: { ...d.dev.meta, ...((safeSaved.dev || {}).meta || {}) } },
    experience: { ...d.experience, ...((safeSaved.experience && typeof safeSaved.experience === "object") ? safeSaved.experience : {}), ui: { ...d.experience.ui, ...(((safeSaved.experience || {}).ui) || {}) } },
    goalsPlanner: {
      ...d.goalsPlanner,
      ...gpSaved,
      goals: Array.isArray(gpSaved.goals) ? gpSaved.goals : d.goalsPlanner.goals,
      days: (gpSaved.days && typeof gpSaved.days === "object") ? gpSaved.days : d.goalsPlanner.days,
      ui: { ...d.goalsPlanner.ui, ...(gpSaved.ui || {}) }
    }
  };
  Object.keys(d.modules).forEach(k => { s.modules[k] = { ...d.modules[k], ...s.modules[k] }; });
  if (s.character.image === "./img/character.jpg") s.character.image = d.character.image;
  return s;
}

/* ---- An toàn dữ liệu ---- */
const CORRUPT = `${KEY}_CORRUPT_`;
// raw: nội dung hỏng khi không cất được bản sao · blocked: đang chặn ghi đè · saveError: lần lưu gần nhất thất bại
export const health = { raw: "", blocked: false, saveError: "", upgrade: false };
export const corruptCopies = () => { try { return Object.keys(localStorage).filter(k => k.startsWith(CORRUPT)).sort(); } catch { return []; } };
/** Cất nguyên văn dữ liệu không đọc được sang khóa riêng TRƯỚC khi app ghi trạng thái mới. Không cất được thì chặn ghi. */
function keepCorrupt(raw) {
  try {
    if (!corruptCopies().some(k => localStorage.getItem(k) === raw)) localStorage.setItem(CORRUPT + new Date().toISOString(), raw);
  } catch { health.raw = raw; health.blocked = true; }
}
/** Trước khi bản mới ghi bất cứ thứ gì: cất nguyên văn dữ liệu của bản cũ, đúng một lần cho mỗi máy. Không cất được thì chưa cho ghi. */
export const PRE_VERSION = "2.21.0", PRE_KEY = `${KEY}_BEFORE_${PRE_VERSION}`;
function keepBeforeUpgrade(raw) {
  try { if (localStorage.getItem(PRE_KEY) === null) localStorage.setItem(PRE_KEY, raw); }
  catch { health.raw = raw; health.blocked = true; health.upgrade = true; }
}
/** Bản Finance ngay trước khi lên 3.0.0, để tải lại trong Cài đặt. Không đủ chỗ thì bỏ qua: 3.0.0 không sửa dữ liệu cũ. */
export const FIN_PRE_KEY = "LIFE_GAME_FIN_BEFORE_3.0.0";
const keepFinance = o => { try { if (localStorage.getItem(FIN_PRE_KEY) === null) localStorage.setItem(FIN_PRE_KEY, JSON.stringify(o.finance || {})); } catch { /* đầy bộ nhớ */ } };
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { /* trình duyệt chặn bộ nhớ */ }
  if (raw) {
    try {
      const o = JSON.parse(raw);
      if (!o || typeof o !== "object" || Array.isArray(o)) throw new Error("bad state");
      keepBeforeUpgrade(raw); keepFinance(o);
      const s = merge(o); ensureFinanceSchema(s.finance); return s;
    } catch { keepCorrupt(raw); }
  }
  try { if (!raw) localStorage.setItem(PRE_KEY, ""); } catch { /* máy mới: chưa có gì để cất */ }
  return fromOld() || defaultState();
}

const savers = new Set();
/** Báo sau mỗi lần nội dung lưu có thay đổi, cho phần đồng bộ. */
export const afterSave = fn => savers.add(fn);
let seen = null; try { seen = localStorage.getItem(KEY); } catch { /* trình duyệt chặn bộ nhớ */ }
export const state = load();
ensureFinanceSchema(state.finance);
let base = JSON.stringify(state); // seen: nội dung bộ nhớ lúc tab này đọc hoặc ghi lần cuối · base: dữ liệu của tab này lúc đó
if (syncDev(state.dev)) save();
let listener = () => {};
export const onChange = fn => (listener = fn);
/** Tab khác đã lưu thứ tab này chưa biết (trình duyệt cho tab nằm nền ngủ nên không báo): gộp vào trước, không ghi đè lên. */
function catchUp() {
  if (health.blocked) return false;
  try {
    const cur = localStorage.getItem(KEY); if (!cur || cur === seen) return false;
    const { nav, tab } = state, fin = state.finance.tab, edit = state.finance.editId;
    replaceState(merge3(JSON.parse(base), JSON.parse(JSON.stringify(state)), JSON.parse(cur)));
    Object.assign(state, { nav, tab }); Object.assign(state.finance, { tab: fin, editId: edit });
    seen = base = cur; return true;
  } catch { return false; }
}
export function save() {
  if (health.blocked) return false;
  catchUp();
  const txt = JSON.stringify(state), changed = txt !== seen, put = () => { localStorage.setItem(KEY, txt); seen = base = txt; health.saveError = ""; if (changed) savers.forEach(f => f()); return true; };
  try { return put(); } catch { /* thử lại bên dưới */ }
  try { localStorage.removeItem("LIFE_GAME_FIN_BEFORE_SYNC"); return put(); } // nhường chỗ của bản chụp tạm
  catch (e) { health.saveError = e?.message || "Lỗi lưu"; return false; }
}
export function commit() { save(); listener(); }

/** Vẽ lại do việc chạy nền (đồng bộ, tab khác): chờ người dùng gõ xong và giữ lại những ô đang nhập dở. */
const isTyping = () => { const e = document.activeElement; return !!e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && !/^(checkbox|radio|button|file)$/.test(e.type); };
let waiting = false;
export function refresh() {
  if (isTyping()) {
    if (waiting) return;
    waiting = true;
    // Đợi một nhịp để cú bấm nút vừa làm mất focus không bị hụt do trang vẽ lại.
    document.addEventListener("focusout", () => setTimeout(() => { waiting = false; refresh(); }, 400), { once: true });
    return;
  }
  const dirty = [...document.querySelectorAll("#main input[id], #main textarea[id], #main select[id]")]
    .filter(e => !/^(checkbox|radio|file)$/.test(e.type) && (e.tagName === "SELECT" ? [...e.options].some(o => o.selected !== o.defaultSelected) : e.value !== e.defaultValue)).map(e => [e.id, e.value]);
  listener();
  dirty.forEach(([id, val]) => { const e = document.getElementById(id); if (e) e.value = val; });
}
/** Thay toàn bộ dữ liệu bằng một bản khác (nhập file, tab khác vừa lưu). */
export function replaceState(o) {
  const s = merge(o); ensureFinanceSchema(s.finance);
  Object.assign(state, s);
  syncDev(state.dev);
}
// Hai tab cùng mở: nhận thay đổi của tab kia ngay khi có tin, và kiểm tra lại mỗi khi quay về tab này. Giữ nguyên trang đang xem.
const sync = () => { if (catchUp()) refresh(); };
window.addEventListener("storage", e => { if (e.key === KEY) sync(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sync(); });
["pageshow", "focus"].forEach(k => window.addEventListener(k, sync));

export function gain(modId, amt, text) {
  const c = state.character, m = state.modules[modId];
  c.totalExp = Math.max(0, c.totalExp + amt);
  if (m) m.exp = Math.max(0, m.exp + amt);
  if (amt > 0) { state.history.unshift({ date: dayKey(new Date()), text, exp: amt }); state.history.length = Math.min(state.history.length, 100); }
}

// Tổng EXP = EXP quest đã lưu + EXP hoạt động tính từ dữ liệu thật (js/game/expData.js).
const bonus = () => totals(activity(state));
export const totalExp = () => state.character.totalExp + bonus().total;
export const charLevel = () => Math.floor(totalExp() / EXP_PER_LEVEL) + 1;
export const charExp = () => totalExp() % EXP_PER_LEVEL;
const modExp = id => (state.modules[id]?.exp || 0) + (bonus().mods[id] || 0);
export const modLevel = id => Math.floor(modExp(id) / EXP_PER_MOD_LEVEL) + 1;
/** Mọi lần được EXP (quest, rương, hoạt động), mới nhất trước. */
export const expEvents = () => [...state.history.filter(h => h.exp > 0), ...activity(state)].sort((a, b) => String(b.date).localeCompare(String(a.date)));
export const idleChest = () => chest(activity(state), state.history);
export function claimIdle() {
  const { exp } = idleChest(); if (!exp) return 0;
  gain("character", exp, "Mở rương");
  Object.assign(state.history[0], { idle: true, at: Date.now() });
  return exp;
}
const all = k => Object.values(state.modules).flatMap(m => m[k] || []);
export const questsDone = () => all("quests").filter(q => q.done).length;
export const attrs = () => ATTRS.map(a => ({ ...a, value: Object.entries(a.from).reduce((n, [id, w]) => n + w * modLevel(id), 0) }));
const done = mod => (mod ? state.modules[mod].quests : all("quests")).filter(q => q.done).length;
/** Huy hiệu kèm tiến độ: count (chặn ở n) và got. */
export function badges() {
  const notes = all("notes").length, acts = activity(state), lv = charLevel();
  const count = b => b.kind === "quests" ? done(b.mod) : b.kind === "level" ? lv : b.kind === "act" ? acts.filter(e => e.rule === b.rule).length : notes;
  return BADGES.map(b => { const c = count(b); return { ...b, count: Math.min(c, b.n), got: c >= b.n }; });
}
export const achPoints = () => badges().filter(b => b.got).reduce((n, b) => n + b.pts, 0);
export const power = () => charLevel() * POWER.perLevel + attrs().reduce((n, a) => n + a.value, 0) * POWER.perAttr + achPoints() * POWER.perAchievementPt;
export const rank = () => RANKS.filter(r => r.min <= charLevel()).pop() || RANKS[0];
const ratio = ids => { const q = ids.flatMap(i => state.modules[i].quests); return q.length ? q.filter(x => x.done).length / q.length : 0; };
export function status() {
  const v = Object.fromEntries(attrs().map(a => [a.key, a.value]));
  return { hp: STATUS.hpBase + STATUS.hpPerVit * v.VIT, hpR: ratio(STATUS.hpMods), mp: STATUS.mpBase + STATUS.mpPerInt * v.INT, mpR: ratio(STATUS.mpMods), prog: ratio(Object.keys(state.modules)) };
}

export const todayExp = () => expEvents().filter(h => h.date === dayKey(new Date())).reduce((n, h) => n + h.exp, 0);
export function streak() {
  const days = new Set(expEvents().filter(h => !h.idle).map(h => h.date)); // mở rương không giữ chuỗi
  const d = new Date(); let n = 0;
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function exportData() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
  a.download = "life-game-backup.json"; a.click();
}
export function resetAll() {
  if (confirm("Xóa toàn bộ dữ liệu LIFE GAME V2 trên trình duyệt này? (Nên Xuất JSON trước)")) { Object.assign(state, defaultState()); commit(); }
}
