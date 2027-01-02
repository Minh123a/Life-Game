// OUR CITY — luật trạng thái và tiến độ: hàm thuần. Chỉ đọc Finance, không có công thức tiền riêng.
// state.city.items chỉ giữ điều người dùng tự bấm: { id, pct, on, done }.
import { goalPlan, isOpen } from "../finance/finCalc.js";
import { metalOf, savingOf, workOf } from "../street/streetData.js";
import { BUILDINGS } from "./cityDefs.js";

const clampPct = v => (v === "" || v === null || v === undefined || !Number.isFinite(+v) ? null : Math.max(0, Math.min(100, Math.round(+v))));
export const itemOf = (city, id) => (city?.items || []).find(x => x.id === id) || {};

/** Tiền đã gom và mục tiêu của một quỹ. Chưa đặt mục tiêu thì target = 0. */
function fundProgress(f, id, today) {
  const x = (f.funds || []).find(q => q.id === id && !q.archived); if (!x) return null;
  const p = goalPlan(f, x, today); return { have: p.have, target: p.target, pct: p.pct, closed: !isOpen(x) };
}
export function buildingState(def, finance, city, today) {
  const it = itemOf(city, def.id);
  if (def.d === 1) return { ...def, status: "done", pct: 100, source: "fixed", doneAt: def.done, waiting: false };
  const money = def.fund ? fundProgress(finance, def.fund, today) : null;
  const byMoney = !!money && money.target > 0, pct = byMoney ? money.pct : clampPct(it.pct);
  const source = byMoney ? "money" : pct === null ? "none" : "manual";
  const planned = def.d > 2 && !it.on;
  const status = it.done ? "done" : planned ? "plan" : def.build || def.d > 2 ? "build" : "active";
  const out = { ...def, status, pct: it.done ? 100 : pct, source, money, doneAt: it.done || "", activated: def.d > 2 && !!it.on, waiting: !it.done && !planned && pct === 100 };
  if (def.worker) out.work = workOf(finance, def.worker, today);
  if (def.metal) out.metal = metalOf(finance, def.metal);
  if (def.saving) out.saving = savingOf(finance, today);
  return out;
}
export function cityState(finance, city, today) {
  const list = BUILDINGS.map(b => buildingState(b, finance, city, today));
  const count = s => list.filter(b => b.status === s).length;
  // Tiến độ chung: trung bình các công trình đã kích hoạt hoặc hoàn thành và có số.
  const scored = list.filter(b => b.status !== "plan" && b.pct !== null);
  return { list, total: list.length, done: count("done"), active: count("active"), build: count("build"), plan: count("plan"), waiting: list.filter(b => b.waiting).length, progress: scored.length ? Math.floor(scored.reduce((s, b) => s + b.pct, 0) / scored.length) : 0, scored: scored.length };
}
/** Ghi điều người dùng vừa bấm vào state.city (tạo dòng nếu chưa có). */
export function setItem(state, id, patch) {
  state.city ||= { items: [] }; state.city.items ||= [];
  let x = state.city.items.find(i => i.id === id); if (!x) state.city.items.push((x = { id }));
  Object.assign(x, patch); if ("pct" in patch) x.pct = clampPct(patch.pct);
  return x;
}
