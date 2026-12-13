export const KEY = "LIFE_GAME_V2";
export const EXP_PER_LEVEL = 80;      // Character: mỗi level cần 80 EXP
export const EXP_PER_MOD_LEVEL = 100; // Module: mỗi level cần 100 EXP

// Khung 11 module. phase = giai đoạn sẽ làm chi tiết (xem PROJECT_STATE.md)
export const MODULES = [
  { id: "character", icon: "🛡️", name: "Character", vn: "Nhân vật", phase: 1, desc: "Hồ sơ, Level, EXP, Attributes, Skills, Equipment, Achievements, lịch sử phát triển." },
  { id: "finance", icon: "💰", name: "Finance", vn: "Tài chính", phase: 2, desc: "Thu nhập, chi tiêu, tiết kiệm, tài sản, nợ, dòng tiền, Net Worth." },
  { id: "health", icon: "💪", name: "Health", vn: "Sức khỏe", phase: 2, desc: "Cân nặng, tập luyện, giấc ngủ, dinh dưỡng, lịch khám." },
  { id: "career", icon: "🏗️", name: "Career", vn: "Sự nghiệp", phase: 3, desc: "Lịch sử công việc, kỹ năng chuyên môn, chứng chỉ, lộ trình QS/BIM/Shopdrawing." },
  { id: "knowledge", icon: "📚", name: "Knowledge", vn: "Tri thức", phase: 3, desc: "Sách, khóa học, ngoại ngữ, ghi chú và bài học." },
  { id: "goals", icon: "🎯", name: "Goals", vn: "Mục tiêu", phase: 3, desc: "Mục tiêu năm/quý/tháng, chia nhiệm vụ, deadline." },
  { id: "family", icon: "🏡", name: "Family", vn: "Gia đình", phase: 4, desc: "Vợ chồng, con cái, ngày kỷ niệm, sửa nhà, cột mốc." },
  { id: "experience", icon: "🧭", name: "Experience", vn: "Trải nghiệm", phase: 4, desc: "Nơi đã đi, điều muốn thử, nhật ký kỷ niệm." },
  { id: "assets", icon: "💎", name: "Assets", vn: "Tài sản", phase: 4, desc: "Nhà đất, xe, thiết bị, giá trị theo thời gian, bảo trì." },
  { id: "journal", icon: "📖", name: "Journal", vn: "Nhật ký", phase: 4, desc: "Nhật ký ngày, bài học, sai lầm, tổng kết tuần/tháng/năm." },
  { id: "achievement", icon: "🏆", name: "Achievement", vn: "Thành tựu", phase: 5, desc: "Huy hiệu, thành tích theo lĩnh vực, cột mốc lớn." }
];

// Attributes của nhân vật = tổng Level của các module liên quan (tính từ dữ liệu thật)
export const ATTRS = [
  { name: "Strength", vn: "Thể lực", from: ["health"] },
  { name: "Intellect", vn: "Trí tuệ", from: ["knowledge", "career"] },
  { name: "Wealth", vn: "Tài lực", from: ["finance", "assets"] },
  { name: "Charisma", vn: "Gắn kết", from: ["family", "experience"] },
  { name: "Discipline", vn: "Kỷ luật", from: ["goals", "journal"] }
];

// Huy hiệu tự mở khóa theo dữ liệu. kind: quests | level | notes
export const BADGES = [
  { name: "Khởi hành", desc: "Hoàn thành 1 quest", kind: "quests", n: 1 },
  { name: "Chăm chỉ", desc: "Hoàn thành 10 quest", kind: "quests", n: 10 },
  { name: "Bền bỉ", desc: "Hoàn thành 50 quest", kind: "quests", n: 50 },
  { name: "Lên cấp", desc: "Đạt Level 5", kind: "level", n: 5 },
  { name: "Chiến binh", desc: "Đạt Level 10", kind: "level", n: 10 },
  { name: "Người ghi chép", desc: "Viết 10 ghi chú", kind: "notes", n: 10 }
];

export function defaultState() {
  const modules = {};
  MODULES.forEach(m => (modules[m.id] = { exp: 0, quests: [], notes: [], links: [] }));
  return {
    nav: "dashboard", tab: "Quests",
    character: { name: "Minh", className: "Civil Engineer", chapter: "Xây dựng gia đình", avatar: "🛡️", image: "./img/character.jpg", totalExp: 0, skills: [], equipment: [] },
    modules, history: []
  };
}
