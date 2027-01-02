// KHO CHUNG CHO CÁC MỤC NGOÀI FINANCE: hàm thuần, không gọi mạng. Mỗi dòng dữ liệu là một tài liệu để hai máy không đè nhau.
import { reconcile } from "../finance/finCloudSync.js";
import { sameRow } from "../finance/finCloudPlan.js";

export const COL = "life";
const clone = x => JSON.parse(JSON.stringify(x));
const PROFILE = ["name", "className", "chapter", "avatar", "image"];
const MODS = ["character", "finance", "health", "career", "knowledge", "goals", "family", "experience", "assets", "journal", "achievement"];
/** Danh sách được dùng chung: [khóa, đường dẫn trong state, sắp xếp mới nhất lên đầu]. */
export const PATHS = [
  ...MODS.flatMap(m => [["q." + m, ["modules", m, "quests"]], ["n." + m, ["modules", m, "notes"], "date"], ["l." + m, ["modules", m, "links"]]]),
  ["pain", ["modules", "health", "pains"], "date"], ["road", ["modules", "career", "roadmap"]], ["know", ["modules", "knowledge", "items"]],
  ["skill", ["character", "skills"]], ["gear", ["character", "equipment"]], ["hist", ["history"], "date"],
  ["person", ["relationships", "people"]], ["meet", ["relationships", "events"]], ["help", ["relationships", "helps"]],
  ["task", ["goalsPlanner", "tasks"]], ["event", ["goalsPlanner", "events"]], ["goal", ["goalsPlanner", "goals"]], ["tcat", ["goalsPlanner", "taskCats"]], ["ecat", ["goalsPlanner", "eventCats"]],
  ["city", ["city", "items"]],
  ["plan", ["modules", "health", "plan"]], ["body", ["modules", "health", "logs"], "date"], ["visit", ["modules", "health", "visits"]],
  ["cert", ["modules", "career", "certs"]],
  ["ctask", ["modules", "career", "tasks"]], ["cblock", ["modules", "career", "blocks"]], ["cfocus", ["modules", "career", "focus"]], ["cweek", ["modules", "career", "weeks"]], ["course", ["modules", "knowledge", "courses"]],
  ["xentry", ["experience", "entries"]], ["xalbum", ["experience", "albums"]], ["xmedia", ["experience", "media"]], ["xba", ["experience", "ba"]],
];

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const at = (state, path) => path.reduce((o, k) => o?.[k], state);
/** Dữ liệu cũ chưa có mã: đặt mã theo nội dung, để cùng một dòng trên hai máy không bị nhân đôi. */
export function ensureIds(state) {
  let added = 0;
  PATHS.forEach(([name, path]) => {
    const a = at(state, path); if (!Array.isArray(a)) return;
    const used = new Set(a.map(x => x?.id).filter(Boolean).map(String));
    a.forEach(x => {
      if (!x || typeof x !== "object" || x.id) return;
      const base = "h" + hash(name + JSON.stringify(x)); let id = base, n = 1;
      while (used.has(id)) id = `${base}-${++n}`;
      x.id = id; used.add(id); added++;
    });
  });
  return added;
}
const profileOf = s => Object.fromEntries(PROFILE.map(k => [k, s.character?.[k] ?? ""]));
const expOf = s => ({ total: s.character?.totalExp || 0, mods: Object.fromEntries(MODS.map(m => [m, s.modules?.[m]?.exp || 0])) });

/** fresh: trạng thái mặc định, để máy trống không đưa hồ sơ mặc định đè lên hồ sơ thật. */
export function split(state, base, fresh) {
  const rows = [];
  PATHS.forEach(([name, path]) => (at(state, path) || []).forEach(x => { if (x?.id) rows.push({ col: COL, id: `${name}/${x.id}`, row: clone(x) }); }));
  [["one/profile", profileOf], ["one/exp", expOf]].forEach(([id, get]) => {
    const row = get(state); if (base[`${COL}/${id}`] || !sameRow(row, get(fresh))) rows.push({ col: COL, id, row });
  });
  return rows;
}
const addExp = (b, mine, theirs) => {
  const f = (x, y, z) => (b ? Math.max(0, z + y - x) : Math.max(y, z)); // cộng phần mỗi bên mới kiếm được; lần đầu thì lấy số lớn hơn
  return { total: f(b?.total || 0, mine.total, theirs.total), mods: Object.fromEntries(MODS.map(m => [m, f(b?.mods?.[m] || 0, mine.mods?.[m] || 0, theirs.mods?.[m] || 0)])) };
};
/** Như reconcile của Finance, nhưng tự quyết: trùng chỗ sửa thì giữ bản trên kho và cất bản của máy (lost). */
export function plan(rows, base, remote) {
  base = { ...base };
  const k = `${COL}/one/exp`, l = rows.find(r => r.id === "one/exp"), r = remote.get(k), expApply = [];
  if (l && r && !r.deleted && !sameRow(l.row, r.row) && (!base[k] || (base[k].rev !== r.rev && !sameRow(l.row, base[k].row)))) {
    l.row = addExp(base[k]?.row, l.row, r.row); base[k] = { rev: r.rev, row: r.row }; expApply.push({ col: COL, id: "one/exp", row: l.row });
  }
  const out = reconcile(rows, base, remote);
  out.apply.push(...expApply);
  out.lost = out.conflicts.map(c => ({ key: c.key, local: c.local }));
  out.conflicts.forEach(c => {
    const live = !c.cloud.deleted;
    out.apply.push({ col: COL, id: c.id, row: live ? clone(c.cloud.row) : null });
    if (live) out.base[c.key] = { rev: c.cloud.rev, row: clone(c.cloud.row) }; else delete out.base[c.key];
  });
  // Xóa hàng loạt (bấm Reset, máy mất dữ liệu): không lan sang máy kia, lấy lại từ kho.
  out.restored = 0;
  if (out.big) out.push = out.push.filter(x => {
    const single = x.id.startsWith("one/") && remote.get(x.key);
    if (!x.deleted && !single) return true;
    const row = single ? remote.get(x.key).row : x.row;
    out.apply.push({ col: COL, id: x.id, row: clone(row) });
    if (single) out.base[x.key] = { rev: x.rev, row: clone(row) }; else out.restored++;
    return false;
  });
  return out;
}
/** Đổi state tại chỗ theo các dòng từ kho. */
export function apply(state, list) {
  const touched = new Set();
  list.forEach(({ id, row }) => {
    const cut = id.indexOf("/"), name = id.slice(0, cut), rid = id.slice(cut + 1);
    if (name === "one") {
      if (!row) return;
      if (rid === "profile") Object.assign(state.character, clone(row));
      if (rid === "exp") { state.character.totalExp = row.total; MODS.forEach(m => { if (state.modules[m]) state.modules[m].exp = row.mods?.[m] || 0; }); }
      return;
    }
    const p = PATHS.find(x => x[0] === name); if (!p) return; // bản mới hơn thêm loại dữ liệu: bỏ qua, không xóa
    const parent = at(state, p[1].slice(0, -1)); if (!parent) return;
    const a = (parent[p[1].at(-1)] ||= []), i = a.findIndex(x => String(x.id) === rid);
    if (!row) { if (i >= 0) a.splice(i, 1); } else if (i >= 0) a[i] = clone(row); else a.push(clone(row));
    if (row && p[2]) touched.add(p);
  });
  touched.forEach(p => at(state, p[1]).sort((a, b) => String(b[p[2]] || "").localeCompare(String(a[p[2]] || ""))));
}
