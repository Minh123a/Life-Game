// OUR CITY — danh sách công trình cố định. Số tiền không nằm ở đây: luôn đọc từ Finance.
export const DISTRICTS = [
  { id: 1, name: "Nền móng", full: "Khu 1 · Nền móng" },
  { id: 2, name: "Tài chính", full: "Khu 2 · Tài chính" },
  { id: 3, name: "Sức khỏe & gia đình", full: "Khu 3 · Sức khỏe & gia đình" },
  { id: 4, name: "Tương lai", full: "Khu 4 · Tương lai" },
];
/** fund: quỹ Finance dùng để tính tiến độ · metal, worker: số chỉ để xem · build: công trình đang xây · due: dự kiến xong. */
export const BUILDINGS = [
  { id: "home", d: 1, name: "Sửa chữa nhà", done: "2026-11-24" },
  { id: "wedding", d: 1, name: "Lễ đường cưới Hiếu & Vi", done: "2026-12-24" },
  { id: "hieu", d: 2, name: "Nhà Hiếu", worker: "Hiếu", go: "history" },
  { id: "vi", d: 2, name: "Nhà Vi", worker: "Vi", go: "history" },
  { id: "gold", d: 2, name: "Kho vàng", metal: "Vàng", go: "assets" },
  { id: "silver", d: 2, name: "Kho bạc", metal: "Bạc", go: "assets" },
  { id: "bank", d: 2, name: "Ngân hàng tiết kiệm", fund: "fund_tietkiem", saving: true, go: "funds" },
  { id: "tower", d: 2, name: "Tháp đầu tư", fund: "fund_dautu", build: true, due: "2027-06", go: "funds" },
  { id: "rent", d: 2, name: "Nhà cho thuê", build: true, due: "2027-03" },
  { id: "health", d: 3, name: "Trung tâm sức khỏe", go: "health" },
  { id: "baby", d: 3, name: "Mái ấm · Quỹ sinh con", fund: "fund_sinhcon", go: "funds" },
  { id: "shop", d: 4, name: "Trung tâm mua sắm gia đình", fund: "fund_giadinh", go: "funds" },
  { id: "upgrade", d: 4, name: "Tháp nâng cấp", fund: "fund_nangcap", go: "funds" },
];
export const STATUS = {
  done: { label: "Hoàn thành", color: "#23955f" },
  active: { label: "Đang hoạt động", color: "#2f73d8" },
  build: { label: "Đang xây", color: "#e07b1a" },
  plan: { label: "Quy hoạch", color: "#7c8596" },
};
