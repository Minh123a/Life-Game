// Biểu đồ SVG nhẹ, không thư viện ngoài.
export const PALETTE = ["#818cf8", "#a78bfa", "#38bdf8", "#34d399", "#fbbf24", "#f472b6", "#fb923c", "#94a3b8"];
export function ring(score) {
  const C = 2 * Math.PI * 42;
  return `<svg viewBox="0 0 100 100" class="f-ring"><circle cx="50" cy="50" r="42" class="trk"/><circle cx="50" cy="50" r="42" class="val" stroke-dasharray="${(C * score / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="55" text-anchor="middle" class="rt">${score}</text></svg>`;
}
export function donut(segs) {
  const tot = segs.reduce((n, s) => n + s.v, 0), R = 34, C = 2 * Math.PI * R; let off = 0;
  return `<svg viewBox="0 0 100 100" class="f-donut">${segs.map((s, i) => { const len = C * s.v / tot, el = `<circle cx="50" cy="50" r="${R}" fill="none" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="14" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 50 50)"/>`; off += len; return el; }).join("")}</svg>`;
}
export function lineChart(pts) {
  const W = 320, H = 130, P = 10, vs = pts.map(p => p.v); let lo = Math.min(...vs), hi = Math.max(...vs); if (hi === lo) { hi += 1; lo -= 1; }
  const x = i => P + i * (W - 2 * P) / Math.max(1, pts.length - 1), y = v => H - P - (v - lo) / (hi - lo) * (H - 2 * P);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${W} ${H}" class="f-line"><defs><linearGradient id="nwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#818cf8" stop-opacity=".45"/><stop offset="1" stop-color="#818cf8" stop-opacity="0"/></linearGradient></defs>
  <path d="${d} L${x(pts.length - 1).toFixed(1)} ${H - P} L${x(0).toFixed(1)} ${H - P} Z" fill="url(#nwg)"/><path d="${d}" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  ${pts.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${i === pts.length - 1 ? 4 : 2.2}" fill="#a78bfa"/>`).join("")}</svg>`;
}
