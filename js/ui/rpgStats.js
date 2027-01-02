// Số liệu cho thẻ RPG đầu trang: hàm thuần, chỉ đếm từ dữ liệu thật.
export const RPG_PAGES = ["health", "career", "knowledge", "goals", "family", "experience"];

const n = a => (a || []).length;
const day = d => d.toLocaleDateString("sv-SE");

/** Số ngày tới sinh nhật kế tiếp (0 = hôm nay), không rõ thì null. */
export function daysToBirthday(birth, today = day(new Date())) {
  const m = /^\d{4}-(\d\d)-(\d\d)$/.exec(birth || ""); if (!m) return null;
  const now = Date.parse(today), y = +today.slice(0, 4);
  const at = k => Date.UTC(k, +m[1] - 1, +m[2]);
  return Math.round(((at(y) >= now ? at(y) : at(y + 1)) - now) / 864e5);
}

/** [[icon, nhãn, giá trị]] của một mục. */
export function statsOf(id, state, today = day(new Date())) {
  const mod = state.modules?.[id] || {}, wait = (mod.quests || []).filter(q => !q.done).length;
  if (id === "health") {
    const pains = mod.pains || [], plan = mod.plan || [];
    return [["🩹", "Đang đau", pains.filter(p => !p.end).length], ["✨", "Đã khỏi", pains.filter(p => p.end).length], ["🏃", "Tập hôm nay", `${plan.filter(x => x.last === today).length}/${plan.length}`], ["📜", "Quest chờ", wait]];
  }
  if (id === "career") {
    const road = mod.roadmap || [], steps = road.flatMap(x => x.steps?.length ? x.steps : [x]);
    return [["⚔️", "Đang làm", steps.filter(s => s.s === 1).length], ["✅", "Bước xong", `${steps.filter(s => s.s === 2).length}/${steps.length}`], ["🎖️", "Chứng chỉ", n(mod.certs)], ["📜", "Quest chờ", wait]];
  }
  if (id === "knowledge") {
    const all = [...(mod.items || []), ...(mod.links || [])], courses = mod.courses || [];
    return [["🗃️", "Đã lưu", all.length], ["👁️", "Đã xem", all.filter(x => x.seen).length], ["📖", "Đang học", courses.filter(c => c.pct < 100).length], ["🎓", "Học xong", courses.filter(c => c.pct >= 100).length]];
  }
  if (id === "goals") {
    const tasks = state.goalsPlanner?.tasks || [], open = tasks.filter(t => !t.done);
    return [["🎯", "Đang mở", open.length], ["✅", "Đã xong", tasks.length - open.length], ["⏰", "Quá hạn", open.filter(t => t.deadline && t.deadline.slice(0, 10) < today).length], ["🏁", "Goal", n(state.goalsPlanner?.goals)]];
  }
  if (id === "family") {
    const r = state.relationships || {};
    return [["🧑‍🤝‍🧑", "Người", n(r.people)], ["🤝", "Gặp gỡ", n(r.events)], ["🎁", "Giúp đỡ", n(r.helps)], ["🎂", "Sinh nhật 30 ngày", (r.people || []).filter(p => { const d = daysToBirthday(p.birth, today); return d !== null && d <= 30; }).length]];
  }
  const x = state.experience || {};
  return [["📔", "Kỷ niệm", n(x.entries)], ["🖼️", "Album", n(x.albums)], ["📷", "Ảnh, video", n(x.media)], ["📜", "Quest chờ", wait]];
}
