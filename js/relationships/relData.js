// MỐI QUAN HỆ — cấu hình + schema. Dữ liệu nằm ở state.relationships (lưu cùng localStorage của app).
// Schema (mở rộng được):
//  people[]  {id,name,img(dataURL),emoji,birth:"YYYY-MM-DD",group:kin|spouse|friend|colleague,role,notes}
//  events[]  {id,personId,type:meet|meal,date,note}                       — lịch sử tương tác
//  helps[]   {id,personId,direction:given|received,category,date,note,amount} — lịch sử giúp đỡ (amount: VND, tuỳ chọn)
//  scores[]  DÀNH CHO TƯƠNG LAI (Relationship Score): {id,fromId("self"|personId),toId,value,factors:{},updatedAt} — chưa có công thức
export const REL_GROUPS = [
  { id: "self", tier: 1, name: "Bản thân", icon: "🛡️" },
  { id: "kin", tier: 2, name: "Gia đình", icon: "🏡", roles: ["Ông", "Bà", "Bố", "Mẹ", "Anh", "Chị", "Em"] },
  { id: "spouse", tier: 3, name: "Vợ/Chồng", icon: "💍", roles: ["Vợ", "Chồng"] },
  { id: "friend", tier: 4, name: "Bạn bè", icon: "🍻", roles: ["Bạn thân", "Bạn"] },
  { id: "colleague", tier: 5, name: "Đồng nghiệp", icon: "💼", roles: ["Đồng nghiệp", "Sếp", "Cộng sự"] }
];
export const HELP_CATS = { finance: "Tài chính", work: "Công việc", emotional: "Tinh thần", material: "Vật chất", other: "Khác" };
export const defaultRel = () => ({ people: [], events: [], helps: [], scores: [], ui: { view: "overview", group: null, personId: null, modal: null, draft: "" } });

export const fmtD = d => (d ? String(d).split("-").reverse().join("/") : "—");
export const vnd = x => new Intl.NumberFormat("vi-VN").format(Math.round(+x || 0)) + " ₫";
export function age(birth, now = new Date()) {
  if (!birth) return null; const b = new Date(birth + "T00:00:00"); if (isNaN(b)) return null;
  let a = now.getFullYear() - b.getFullYear(); if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--;
  return a >= 0 ? a : null;
}
export function personStats(R, id) {
  const ev = R.events.filter(e => e.personId === id), hp = R.helps.filter(h => h.personId === id), last = l => l.map(x => x.date).sort().pop() || "";
  const meet = ev.filter(e => e.type === "meet"), meal = ev.filter(e => e.type === "meal"), sum = l => l.reduce((n, h) => n + (+h.amount || 0), 0);
  const given = hp.filter(h => h.direction === "given"), recv = hp.filter(h => h.direction === "received");
  return { meets: meet.length, lastMeet: last(meet), meals: meal.length, lastMeal: last(meal), given: given.length, givenAmt: sum(given), recv: recv.length, recvAmt: sum(recv) };
}
