// HỆ THỐNG EXP: hàm thuần. EXP hoạt động được TÍNH LẠI từ dữ liệu thật, không lưu thêm gì,
// nên hai máy luôn ra cùng một số, xóa bản ghi thì EXP mất theo, không cộng trùng.

/** cap: số lần tối đa được tính mỗi ngày cho một nguồn, để không cày EXP bằng cách ghi lặp. */
export const RULES = {
  money: { mod: "finance", exp: 5, cap: 2, label: "Ghi thu chi" },
  pain: { mod: "health", exp: 3, cap: 3, label: "Ghi sức khỏe" },
  healed: { mod: "health", exp: 10, cap: 3, label: "Khỏi đau" },
  step: { mod: "career", exp: 20, cap: Infinity, label: "Xong bước sự nghiệp" },
  learn: { mod: "knowledge", exp: 5, cap: 5, label: "Lưu kiến thức" },
  meet: { mod: "family", exp: 8, cap: 3, label: "Gặp gỡ, giúp đỡ" },
  memory: { mod: "experience", exp: 10, cap: 3, label: "Ghi kỷ niệm" },
  note: { mod: "", exp: 2, cap: 5, label: "Ghi chú" },
};
export const IDLE = { perAreaHour: 0.25, capHours: 24, activeDays: 7 };

export const dayKey = d => d.toLocaleDateString("sv-SE");
const isDay = k => /^\d{4}-\d\d-\d\d$/.test(k || "");

/** Mọi hoạt động được tính EXP: [{ rule, mod, date, exp }]. date rỗng = không rõ ngày (vẫn tính tổng). */
export function activity(state, today = dayKey(new Date())) {
  const out = [], used = new Map();
  const add = (rule, date, mod, key = "") => {
    const r = RULES[rule], d = isDay(date) ? date : "";
    if (d > today) return; // khoản ghi cho tương lai: tới ngày mới tính
    if (d) { const k = `${rule}|${d}|${key}`, n = used.get(k) || 0; if (n >= r.cap) return; used.set(k, n + 1); }
    out.push({ rule, mod: mod ?? r.mod, date: d, exp: r.exp });
  };
  const f = state.finance || {}, m = state.modules || {}, rel = state.relationships || {};
  // Mỗi người tối đa 2 khoản/ngày được tính.
  (f.historyTx || []).forEach(t => add("money", t.date, undefined, t.actor));
  (m.health?.pains || []).forEach(p => { add("pain", p.date, undefined, p.who); if (p.end) add("healed", p.end, undefined, p.who); });
  (m.career?.roadmap || []).forEach(it => (it.steps?.length ? it.steps : [it]).forEach(s => { if (s.s === 2) add("step", ""); }));
  (m.knowledge?.items || []).forEach(x => add("learn", x.date));
  [...(rel.events || []), ...(rel.helps || [])].forEach(x => add("meet", x.date));
  (state.experience?.entries || []).forEach(x => add("memory", x.date));
  Object.entries(m).forEach(([id, d]) => (d.notes || []).forEach(n => add("note", n.date, id)));
  return out;
}

/** Chữ hiển thị cho một lần được EXP: quest/rương có sẵn text, hoạt động lấy tên luật. */
export const eventText = e => e.text || RULES[e.rule]?.label || "Hoạt động";

export function totals(list) {
  const mods = {};
  let total = 0;
  list.forEach(e => { total += e.exp; if (e.mod) mods[e.mod] = (mods[e.mod] || 0) + e.exp; });
  return { total, mods };
}

/** Rương: tự đầy theo giờ, nhanh hơn khi nhiều mảng có hoạt động trong 7 ngày qua. Không làm gì thì không đầy. */
export function chest(events, claims, now = Date.now()) {
  const since = dayKey(new Date(now - (IDLE.activeDays - 1) * 864e5));
  const areas = new Set(events.filter(e => e.mod && e.date >= since && !e.idle).map(e => e.mod)).size;
  const last = Math.max(0, ...claims.filter(h => h.idle).map(h => Number(h.at) || 0));
  const hours = Math.min(IDLE.capHours, Math.max(0, (now - (last || now - IDLE.capHours * 36e5)) / 36e5));
  const rate = areas * IDLE.perAreaHour;
  return { areas, rate, hours, full: hours >= IDLE.capHours, exp: Math.floor(rate * hours), cap: Math.floor(rate * IDLE.capHours) };
}
