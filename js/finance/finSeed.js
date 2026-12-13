// Dữ liệu ban đầu nhập từ bảng cũ. Chạy MỘT lần (cờ f.seeded) và mỗi mục có seedKey nên không bao giờ trùng.
// Mọi mục sau đó là dữ liệu bình thường: sửa/xóa/thanh toán được. Ngày giữ đúng như bảng gốc (dateText).
const W = "Cưới hỏi", H = "Nhà cửa", L = "Sinh hoạt";
const PLANS = [
  ["b1", W, "Cưới - hội trường", 7000000, "13/12"], ["b1", W, "Cưới - rượu", 9000000, "22/12"], ["b1", W, "Lễ - thuốc, chè", 2400000, "14/12"],
  ["b1", W, "Lễ - bánh", 3830000, "22/12"], ["b1", W, "Lễ - xin dâu (lễ đen)", 9999999, "22/12"], ["b1", W, "Lễ - xôi gà", 800000, "23/12"],
  ["b1", W, "Lễ - trang trí xe hoa", 1300000, "23/12"], ["b1", W, "Lễ - lợn quay", 4000000, "23/12"], ["b1", W, "Lễ - lấy lễ", 9750000, "23/12"],
  ["b1", W, "Trang trí gia tiên", 6200000, "23/12"], ["b1", W, "6 mâm cỗ ăn hỏi", 9000000, "23/12"], ["b1", W, "Thuê xe 29 chỗ", 2500000, "23/12"],
  ["b1", W, "Kiềng cổ dâu", 35000000, "15/12"], ["b1", W, "Chụp tiệc cưới", 3000000, "30/12"], ["b1", W, "Tuần trăng mật", 10000000, "30/12"],
  ["b2", H, "Cửa sổ phòng ngủ", 1000000, "30/12"], ["b2", H, "Giường tủ", 7500000, "30/12"], ["b2", H, "Cửa phòng thờ", 3000000, "30/11"],
  ["b2", H, "Cửa phòng bếp", 2500000, "30/11"], ["b2", H, "Ốp mặt ngoài", 1200000, ""], ["b2", H, "Cầu dắt xe", 1200000, "30/11"],
  ["b2", H, "Đèn LED bo quanh", 500000, ""], ["b2", H, "Đèn chùm", 1000000, ""], ["b2", H, "Quạt trần", 4000000, ""],
  ["b4", H, "Bàn học", 1000000], ["b4", H, "Đèn 2 phòng ngủ", 1000000], ["b4", H, "Tủ bếp", 30000000], ["b4", H, "Tủ lạnh", 12000000],
  ["b4", H, "Bàn ghế", 10000000], ["b4", H, "Máy giặt", 6000000], ["b4", H, "Giàn phơi quần áo", 1500000], ["b4", H, "Đèn ban công", 500000],
  ["b4", H, "Vách TV", 10000000], ["b4", H, "Điều hòa", 10000000], ["b4", H, "In tranh", 1500000],
  ["b5", W, "Khám tiền hôn nhân", 10000000], ["b5", L, "Mua điện thoại Vi", 20000000], ["b5", L, "Mua điện thoại Hiếu", 20000000], ["b5", L, "Laptop Vi", 15000000],
  ["b5", L, "Laptop Hiếu", 25000000], ["b5", L, "Mua xe máy Hiếu", 30000000], ["b5", L, "Máy tính PC", 30000000], ["b5", H, "Robot hút bụi", 10000000]
];
const DEBTS = [["Nợ Vi 16/11", 1000000], ["Nợ Vi 26/11", 2000000], ["Nợ Vi 19/11", 3000000], ["Nợ Vi 24/11", 3000000], ["Nợ Bố Vi T11", 4500000], ["Nợ Vi chụp ảnh T12", 5000000],
  ["Nợ Vi ảnh cưới T11", 4000000], ["30/11 - Thiệp cưới", 1000000], ["Nợ CK", 30000000], ["Tết ra tết 2 bên", 10000000], ["Vay Mi 24/10", 50000000], ["Lãi vay", 684932],
  ["30/12 - Nợ anh Kết", 10000000], ["30/01 - Nợ anh Kết", 20000000]];

export function seedFinance(f) {
  f.seeded = f.seeded || [];
  if (f.seeded.includes("sheet-v1")) return false;
  const have = new Set([...f.plans, ...f.debts].map(x => x.seedKey).filter(Boolean));
  PLANS.forEach(([grp, cat, name, amount, dt = ""], i) => {
    if (have.has("p" + i)) return;
    f.plans.push({ id: "sp" + i, seedKey: "p" + i, name, amount, cat, grp, dateText: dt, date: grp === "b1" && dt ? `2026-12-${dt.slice(0, 2)}` : "", status: "unpaid", paidDate: "", accountId: "", note: "" });
  });
  DEBTS.forEach(([party, principal], i) => {
    if (have.has("d" + i)) return;
    f.debts.push({ id: "sd" + i, seedKey: "d" + i, kind: "borrow", party, principal, paid: 0, due: "", dueNote: "Tháng 1–3/2027", note: "Nhập từ bảng cũ", history: [] });
  });
  if (!f.accounts.length) f.accounts.push({ id: "seed-bank", name: "Tài khoản ngân hàng", type: "bank", balance: 17000000 }, { id: "seed-cash", name: "Tiền mặt", type: "cash", balance: 9500000 });
  if (f.historicalSpent == null) f.historicalSpent = 364686932; // tổng đã tiêu lịch sử của bảng cũ (không có chi tiết)
  f.legacySnapshot = { bank: 17000000, cash: 9500000, spent: 364686932, due2026: 21900000, est2027: 507684932 };
  f.seeded.push("sheet-v1");
  return true;
}
