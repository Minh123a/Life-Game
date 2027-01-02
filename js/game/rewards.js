// PHẦN THƯỞNG THEO CẤP: hàm thuần. Mở khóa tính từ Level (Level tính từ việc thật), không lưu thêm dữ liệu.
// Tên và hình riêng cho Vi (bác sĩ), cùng thứ tự với 18 món ở GEAR.
const VI = [
  ["Bút ghi bệnh án", "🖊️"], ["Áo thực tập", "👚"], ["Sổ tay lâm sàng", "📓"], ["Mũ phẫu thuật", "🧢"], ["Nhiệt kế chuẩn", "🌡️"], ["Đồng hồ kỷ luật", "⌚"], ["Áo blouse trắng", "🥼"], ["Ống nghe", "🩺"], ["La bàn định hướng", "🧭"], ["Giày khoa trực", "👟"], ["Hồ sơ bệnh án số", "💻"], ["Chìa khóa tổ ấm", "🔑"], ["Giáp Đội Trưởng", "🛡️"], ["Trượng chữa lành", "⚕️"], ["Nhẫn cam kết", "💍"], ["Vương miện Anh Hùng", "👑"], ["Gậy thầy thuốc", "🪄"], ["Sao Huyền Thoại", "🌟"],
];
/** Món đồ theo người: { name, icon }. */
export const itemFor = (item, who) => { const v = who === "vi" && VI[GEAR.indexOf(item)]; return v ? { name: v[0], icon: v[1] } : item; };
export const SLOTS = [["Weapon", "Công cụ"], ["Armor", "Giáp"], ["Accessory", "Phụ kiện"]];
const g = (lv, slot, icon, name) => ({ lv, slot, icon, name });
export const GEAR = [
  g(1, "Weapon", "✏️", "Bút chì phác thảo"), g(1, "Armor", "👕", "Áo tập sự"), g(1, "Accessory", "📓", "Sổ tay công trường"),
  g(3, "Armor", "⛑️", "Mũ bảo hộ trắng"), g(5, "Weapon", "📏", "Thước thủy chuẩn"), g(7, "Accessory", "⌚", "Đồng hồ kỷ luật"),
  g(9, "Armor", "🦺", "Áo phản quang xanh"), g(12, "Weapon", "📐", "Máy toàn đạc"), g(15, "Accessory", "🧭", "La bàn định hướng"),
  g(18, "Armor", "🥾", "Giày công trường"), g(22, "Weapon", "💻", "Bản vẽ BIM"), g(26, "Accessory", "🔑", "Chìa khóa tổ ấm"),
  g(30, "Armor", "🛡️", "Giáp Đội Trưởng"), g(35, "Weapon", "🏗️", "Cần trục vàng"), g(42, "Accessory", "💍", "Nhẫn cam kết"),
  g(50, "Armor", "👑", "Vương miện Anh Hùng"), g(60, "Weapon", "⚒️", "Búa kiến tạo"), g(75, "Accessory", "🌟", "Sao Huyền Thoại"),
];
/** Bậc 1..5 theo Level, dùng để đổi màu trang bị và khung thẻ nhân vật. */
export const tier = lv => lv >= 50 ? 5 : lv >= 30 ? 4 : lv >= 15 ? 3 : lv >= 5 ? 2 : 1;
/** Món tốt nhất đã mở ở từng ô. */
export const equipped = lv => SLOTS.map(([slot, label]) => ({ slot, label, item: GEAR.filter(x => x.slot === slot && x.lv <= lv).pop() }));
export const unlockedBetween = (from, to) => GEAR.filter(x => x.lv > from && x.lv <= to);
export const nextReward = lv => GEAR.find(x => x.lv > lv) || null;
