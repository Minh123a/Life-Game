// ÁNH SÁNG THEO GIỜ VÀ THỜI TIẾT — hàm thuần: phút trong ngày + thời tiết → màu trời, hướng nắng, độ tối.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// e: độ cao mặt trời quy ước, -1 đêm hẳn, 0 ngay chân trời, 1 giữa trưa
const KEYS = [
  { e: -1, top: "#060a1e", mid: "#121a42", hor: "#2a3468", sun: "#8fa8ff", sunI: .7, amb: "#5262a8", ambI: .85 },
  { e: -.45, top: "#101643", mid: "#3a2f6b", hor: "#8a5287", sun: "#9d9bff", sunI: .6, amb: "#6a62a8", ambI: .95 },
  { e: 0, top: "#2f4a92", mid: "#b06a8f", hor: "#ff9a6b", sun: "#ff9152", sunI: 1.7, amb: "#b08bb0", ambI: 1.15 },
  { e: .3, top: "#4c8fd6", mid: "#9cc8ea", hor: "#ffe0b8", sun: "#ffd29a", sunI: 2.7, amb: "#c3d3e8", ambI: 1.35 },
  { e: .6, top: "#2f86dc", mid: "#7fbcf0", hor: "#d8effd", sun: "#fff1d6", sunI: 3.1, amb: "#cfe2f5", ambI: 1.45 },
  { e: 1, top: "#2a7fd8", mid: "#76b8f0", hor: "#d5eefe", sun: "#fff6e4", sunI: 3.2, amb: "#d3e6f8", ambI: 1.5 }
];
export function skyLight(minutes, wx) {
  const sr = Number.isFinite(wx?.sunrise) ? wx.sunrise : 360, ss = Number.isFinite(wx?.sunset) ? wx.sunset : 1080, kind = wx?.kind || "clear";
  const day = clamp((minutes - sr) / Math.max(1, ss - sr)), isDay = minutes >= sr && minutes <= ss;
  const away = minutes < sr ? sr - minutes : minutes - ss, e = isDay ? Math.sin(Math.PI * day) : -clamp(away / 75);
  const i = Math.max(1, KEYS.findIndex(k => k.e >= e)), a = KEYS[i - 1], b = KEYS[i], t = clamp((e - a.e) / (b.e - a.e));
  const c = Object.fromEntries(["top", "mid", "hor", "sun", "amb"].map(k => [k, mix(a[k], b[k], t)])), num = k => a[k] + (b[k] - a[k]) * t;
  const gray = kind === "rain" ? .78 : kind === "cloud" ? .5 : 0, lum = clamp((e + .5) / 1.1), g = (d, l) => mix(d, l, lum);
  // đêm: trăng đi từ trái sang phải giữa hai lần mặt trời lặn và mọc
  const nightLen = 1440 - (ss - sr), moon = clamp((minutes > ss ? minutes - ss : minutes + 1440 - ss) / nightLen);
  return { kind, e, day, isDay, moon, dark: clamp((.22 - e) / .4 + (kind === "rain" ? .35 : 0)),
    top: mix(c.top, g("#0d1220", "#66768a"), gray), mid: mix(c.mid, g("#1a2233", "#8c9aab"), gray), hor: mix(c.hor, g("#283247", "#b9c4ce"), gray),
    sun: c.sun, amb: mix(c.amb, g("#4a5878", "#c2ccd8"), gray), sunI: num("sunI") * (1 - gray * .85), ambI: num("ambI") * (1 + gray * .25) };
}
export const skyCss = s => `linear-gradient(180deg,${s.top} 0%,${s.mid} 34%,${s.hor} 62%)`;
