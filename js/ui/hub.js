// SẢNH GAME (đầu trang Dashboard): Hiếu, Vi đứng giữa, 5 ô game mở các trang đang có, nút ghi thu chi. Chỉ đọc dữ liệu.
import { state, charLevel, charExp, streak } from "../store.js";
import { EXP_PER_LEVEL } from "../data.js";
import { todayData } from "../home/todayData.js";
import { vnd } from "../finance/finData.js";

const GAMES = [["finance", "💰", "Két nhà"], ["career", "🏗️", "Công trường"], ["health", "💪", "Sức khỏe"], ["knowledge", "📚", "Thư viện"], ["experience", "📸", "Kỷ niệm"]];

export function renderHub() {
  const ex = charExp(), today = new Date().toLocaleDateString("sv-SE"), m = todayData(state, today).money, month = +today.slice(5, 7);
  const has = m.income || m.expense;
  return `<section class="hub" aria-label="Sảnh game">
    <div class="hub-hud"><span>LV ${charLevel()}</span><span class="hub-xp">${ex}/${EXP_PER_LEVEL} EXP<i><u style="width:${Math.min(100, ex / EXP_PER_LEVEL * 100)}%"></u></i></span><span>🔥 ${streak()} ngày</span></div>
    <div class="hub-stage"><div class="duo hub-duo" aria-hidden="true"><img class="duo-fig" src="./assets/duo/hieu-lg.webp" alt=""><img class="duo-fig" src="./assets/duo/vi-lg.webp" alt=""></div></div>
    <nav class="hub-games" aria-label="Các game">${GAMES.map(([n, icon, name]) => `<button type="button" data-a="nav" data-n="${n}"><i aria-hidden="true">${icon}</i><span>${name}</span></button>`).join("")}</nav>
    <div class="hub-money"><small>Tiền tháng ${month}</small><b>${has ? `Còn ${vnd(m.left)}` : "Chưa ghi khoản nào"}</b>${has ? `<em>Thu ${vnd(m.income)} · Chi ${vnd(m.expense)}</em>` : ""}</div>
    <button type="button" class="hub-go" data-a="hubTx">+ Ghi thu chi</button>
  </section>`;
}
