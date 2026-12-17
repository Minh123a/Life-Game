import { seedFinance } from "./finance/finSeed.js";
import { defaultRel } from "./relationships/relData.js";
import { defaultFinance } from "./finance/finData.js";
import { defaultDev, syncDev } from "./dev/devData.js";
import { defaultGoals } from "./goals/goalsData.js";
import { defaultExp } from "./experience/expData.js";
import { KEY, defaultState as baseDefault, EXP_PER_LEVEL, EXP_PER_MOD_LEVEL, ATTRS, BADGES, RANKS, POWER, STATUS } from "./data.js";

const seededDev = () => { const x = defaultDev(); syncDev(x); return x; };
const defaultState = () => ({ ...baseDefault(), finance: defaultFinance(), relationships: defaultRel(), dev: seededDev(), goalsPlanner: defaultGoals(), experience: defaultExp() });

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

function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return merge(JSON.parse(raw)); } catch {}
  return fromOld() || defaultState();
}

export const state = load();
if (seedFinance(state.finance)) save();
if (syncDev(state.dev)) save();
let listener = () => {};
export const onChange = fn => (listener = fn);
export function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
export function commit() { save(); listener(); }

export function gain(modId, amt, text) {
  const c = state.character, m = state.modules[modId];
  c.totalExp = Math.max(0, c.totalExp + amt);
  if (m) m.exp = Math.max(0, m.exp + amt);
  if (amt > 0) { state.history.unshift({ date: new Date().toISOString().slice(0, 10), text, exp: amt }); state.history.length = Math.min(state.history.length, 100); }
}

export const charLevel = () => Math.floor(state.character.totalExp / EXP_PER_LEVEL) + 1;
export const charExp = () => state.character.totalExp % EXP_PER_LEVEL;
export const modLevel = id => Math.floor((state.modules[id]?.exp || 0) / EXP_PER_MOD_LEVEL) + 1;
const all = k => Object.values(state.modules).flatMap(m => m[k] || []);
export const questsDone = () => all("quests").filter(q => q.done).length;
export const attrs = () => ATTRS.map(a => ({ ...a, value: Object.entries(a.from).reduce((n, [id, w]) => n + w * modLevel(id), 0) }));
const done = mod => (mod ? state.modules[mod].quests : all("quests")).filter(q => q.done).length;
export function badges() {
  const notes = all("notes").length;
  return BADGES.map(b => ({ ...b, got: (b.kind === "quests" ? done(b.mod) : b.kind === "level" ? charLevel() : notes) >= b.n }));
}
export const achPoints = () => badges().filter(b => b.got).reduce((n, b) => n + b.pts, 0);
export const power = () => charLevel() * POWER.perLevel + attrs().reduce((n, a) => n + a.value, 0) * POWER.perAttr + achPoints() * POWER.perAchievementPt;
export const rank = () => RANKS.filter(r => r.min <= charLevel()).pop() || RANKS[0];
const ratio = ids => { const q = ids.flatMap(i => state.modules[i].quests); return q.length ? q.filter(x => x.done).length / q.length : 0; };
export function status() {
  const v = Object.fromEntries(attrs().map(a => [a.key, a.value]));
  return { hp: STATUS.hpBase + STATUS.hpPerVit * v.VIT, hpR: ratio(STATUS.hpMods), mp: STATUS.mpBase + STATUS.mpPerInt * v.INT, mpR: ratio(STATUS.mpMods), prog: ratio(Object.keys(state.modules)) };
}

const dayKey = d => d.toISOString().slice(0, 10);
export const todayExp = () => state.history.filter(h => h.date === dayKey(new Date())).reduce((n, h) => n + (h.exp || 0), 0);
export function streak() {
  const days = new Set(state.history.filter(h => h.exp > 0).map(h => h.date));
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
export function importData(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => { try { Object.assign(state, merge(JSON.parse(r.result))); syncDev(state.dev); commit(); } catch { alert("File JSON không hợp lệ."); } };
  r.readAsText(file);
}
export function resetAll() {
  if (confirm("Xóa toàn bộ dữ liệu LIFE GAME V2 trên trình duyệt này? (Nên Xuất JSON trước)")) { Object.assign(state, defaultState()); commit(); }
}
