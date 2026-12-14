// SKY — chọn cảnh nền theo giờ + thời tiết, và tạo các lớp nền (CSS/SVG thuần, không tải ảnh, chạy được khi offline).
export const PHASE_LABEL = { morning: "🌅 Bình minh", noon: "☀️ Ban ngày", afternoon: "🌇 Hoàng hôn", night: "🌃 Ban đêm" };

// minutes: phút trong ngày (giờ VN). wx: dữ liệu thời tiết đã chuẩn hóa hoặc null. Chưa có dữ liệu thì dùng 06:00/18:00.
export function scene(minutes, wx) {
  const sr = Number.isFinite(wx?.sunrise) ? wx.sunrise : 360, ss = Number.isFinite(wx?.sunset) ? wx.sunset : 1080;
  const phase = minutes < sr - 30 || minutes >= ss + 45 ? "night" : minutes < 600 ? "morning" : minutes < ss - 120 ? "noon" : "afternoon";
  return { phase, kind: wx?.kind || "clear" };
}

function city() {
  const W = [40, 56, 34, 70, 48, 30, 62, 44, 36, 58], H = [70, 110, 60, 140, 90, 55, 125, 80, 65, 100];
  let x = 0, i = 0, b = "", w = "";
  while (x < 1200) {
    const wd = W[i % 10], h = H[(i * 3 + 1) % 10];
    b += `<rect x="${x}" y="${160 - h}" width="${wd}" height="${h}"/>`;
    for (let y = 160 - h + 10; y < 148; y += 14) for (let c = x + 6; c < x + wd - 8; c += 12) if ((c * 7 + y * 3 + i) % 5 < 2) w += `<rect x="${c}" y="${y}" width="4" height="6"/>`;
    x += wd + (i % 3) * 3; i++;
  }
  return `<svg class="sk-city" viewBox="0 0 1200 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="sk-bld">${b}</g><g class="sk-win">${w}</g></svg>`;
}
function stars() { // vị trí cố định (không ngẫu nhiên mỗi lần vẽ)
  let s = 7, o = []; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) o.push(`radial-gradient(${(r() * 1 + 0.8).toFixed(1)}px ${(r() * 1 + 0.8).toFixed(1)}px at ${(r() * 100).toFixed(1)}% ${(r() * 62).toFixed(1)}%,#fff,transparent)`);
  return o.join(",");
}
export function bgHtml() {
  return `<div class="sk-ph p-morning"></div><div class="sk-ph p-noon"></div><div class="sk-ph p-afternoon"></div><div class="sk-ph p-night"></div>
  <div class="sk-stars" style="background-image:${stars()}"></div><div class="sk-orb"></div>
  <div class="sk-clouds"><i class="c1" data-dur="150"></i><i class="c2" data-dur="210"></i><i class="c3" data-dur="270"></i></div>
  <div class="sk-soft"></div><div class="sk-dim"></div><div class="sk-rain"><i data-dur="0.55"></i><i data-dur="0.8"></i></div>${city()}<div class="sk-ov"></div>`;
}
