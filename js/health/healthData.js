// Vị trí đau của Hiếu và Vi. Lưu trong state.modules.health.pains nên đi cùng sao lưu JSON của cả app.
export const PEOPLE = [["hieu", "Hiếu"], ["vi", "Vi"]];
export const LEVELS = ["Nhẹ", "Vừa", "Nặng"];

/** Toạ độ trên hình 120×300. view: f = mặt trước, b = mặt sau. pair: vùng có hai bên, x là bên trái hình. */
export const ZONES = [
  { id: "head", name: "Đầu", view: "f", x: 60, y: 15 },
  { id: "sinus", name: "Xoang", view: "f", x: 60, y: 30 },
  { id: "chest", name: "Ngực", view: "f", x: 60, y: 77 },
  { id: "belly", name: "Bụng", view: "f", x: 60, y: 116 },
  { id: "elbow", name: "Khuỷu tay", view: "f", x: 27, y: 112, pair: true },
  { id: "wrist", name: "Cổ tay", view: "f", x: 19, y: 148, pair: true },
  { id: "knee", name: "Đầu gối", view: "f", x: 48, y: 217, pair: true },
  { id: "ankle", name: "Cổ chân", view: "f", x: 47, y: 275, pair: true },
  { id: "neck", name: "Gáy", view: "b", x: 60, y: 46 },
  { id: "shoulder", name: "Vai", view: "b", x: 39, y: 65, pair: true },
  { id: "upperback", name: "Lưng trên", view: "b", x: 60, y: 84 },
  { id: "lowerback", name: "Thắt lưng", view: "b", x: 60, y: 122 },
  { id: "hip", name: "Hông", view: "b", x: 47, y: 152, pair: true },
];
export const zoneById = id => ZONES.find(z => z.id === id);
export const today = () => new Date().toLocaleDateString("sv-SE");
export const dmy = d => String(d || "").split("-").reverse().join("/");

/** Các chấm của một vùng: vùng hai bên thì theo side ("l" | "r" | "" = cả hai). Trái/phải là của người trong hình. */
export function points(zone, side) {
  if (!zone.pair) return [{ x: zone.x, y: zone.y }];
  const screenLeft = { x: zone.x, y: zone.y }, screenRight = { x: 120 - zone.x, y: zone.y };
  // Nhìn từ trước, bên trái của người nằm ở bên phải màn hình; nhìn từ sau thì cùng bên.
  const l = zone.view === "f" ? screenRight : screenLeft, r = zone.view === "f" ? screenLeft : screenRight;
  return side === "l" ? [l] : side === "r" ? [r] : [l, r];
}

/** Mỗi (người, vị trí trên hình) một chấm: đang đau nếu còn bản ghi chưa khỏi, ngược lại là "đã từng đau". */
export function marks(pains, who = "all") {
  const out = new Map();
  pains.filter(p => who === "all" || p.who === who).forEach(p => {
    const z = zoneById(p.zone); if (!z) return;
    points(z, p.side).forEach(pt => {
      const k = `${p.who}|${z.view}|${pt.x}|${pt.y}`, m = out.get(k) || { ...pt, view: z.view, zone: z.id, who: p.who, active: false, level: 0 };
      if (!p.end) { m.active = true; m.level = Math.max(m.level, p.level); }
      out.set(k, m);
    });
  });
  return [...out.values()];
}

export const KINDS = [["ex", "Bài tập", "🏃"], ["food", "Ăn uống", "🥗"]];
export const GOALS = [["heal", "Hồi phục"], ["build", "Tăng cường"]];

/** Số đo của một người, mới nhất trước, kèm chênh lệch cân nặng so với lần trước. */
export function bodyOf(logs, who) {
  const mine = (logs || []).filter(x => x.who === who).sort((a, b) => b.date.localeCompare(a.date));
  const w = mine.filter(x => x.weight), s = mine.filter(x => x.sleep);
  return { weight: w[0]?.weight ?? null, delta: w.length > 1 ? Math.round((w[0].weight - w[1].weight) * 10) / 10 : null, sleep: s[0]?.sleep ?? null, weights: w.slice(0, 12).map(x => x.weight).reverse() };
}
