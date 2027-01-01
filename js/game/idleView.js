// SÂN KHẤU KIỂU GAME IDLE trên Dashboard: nhân vật tự đi, thanh level, rương EXP, nhiệm vụ hôm nay.
import { state, charLevel, charExp, rank, streak, todayExp, expEvents, idleChest } from "../store.js";
import { EXP_PER_LEVEL } from "../data.js";
import { esc } from "../views.js";
import { RULES, dayKey } from "./expData.js";

const DAILY = [["money", "finance", "💰"], ["learn", "knowledge", "📚"], ["meet", "family", "🤝"], ["memory", "experience", "🧭"]];

export function renderStage() {
  const c = state.character, lv = charLevel(), ex = charExp(), ch = idleChest(), today = dayKey(new Date());
  const ev = expEvents(), gained = todayExp();
  const recent = ev.filter(e => e.date === today).slice(0, 3);
  const pops = recent.map((e, i) => `<i class="ig-pop" style="--i:${i}">+${e.exp} EXP</i>`).join("");
  return `<section class="panel hero2 sky-hero ig">
    <div id="sky-bg-slot"></div>
    <div class="ig-top">
      <div class="ig-lv" data-a="nav" data-n="character" role="button" tabindex="0" title="Xem nhân vật"><b>${lv}</b><small>LV</small></div>
      <div class="ig-who"><b>${esc(c.name)} · ${rank().title}</b>
        <div class="bar"><i style="width:${Math.min(100, ex / EXP_PER_LEVEL * 100)}%"></i></div>
        <small>${ex}/${EXP_PER_LEVEL} EXP · hôm nay +${gained} · 🔥 ${streak()} ngày</small></div>
    </div>
    <div class="ig-road" aria-hidden="true">
      <div class="ig-far">🌳　　🏡　　　🌲　　🌳　　　⛰️　　🌲　　　🌳　　🏡　　　🌲　　🌳　　　⛰️　　🌲　　　</div>
      <div class="ig-hero"><span>🚶‍♂️</span><span>🚶‍♀️</span>${pops}</div>
      <div class="ig-ground"></div>
    </div>
    <button type="button" class="ig-chest ${ch.exp ? "ready" : ""}" data-a="claimIdle" ${ch.exp ? "" : "disabled"}>
      <span>${ch.exp ? "🎁" : "📦"}</span>
      <b>${ch.exp ? `Nhận ${ch.exp} EXP` : ch.rate ? "Rương đang đầy dần" : "Ghi một việc để rương chạy"}</b>
      <small>${ch.rate ? `+${ch.rate} EXP/giờ${ch.full ? " · đã đầy" : ""}` : "7 ngày qua chưa có hoạt động"}</small>
    </button>
    <div id="sky-info-slot"></div>
  </section>
  <div class="ig-daily">${DAILY.map(([rule, nav, icon]) => { const done = ev.some(e => e.rule === rule && e.date === today);
    return `<button type="button" class="ig-q ${done ? "is-done" : ""}" data-a="nav" data-n="${nav}"><span>${done ? "✅" : icon}</span><b>${RULES[rule].label}</b><small>+${RULES[rule].exp}</small></button>`; }).join("")}</div>
  <details class="ig-rules"><summary>Cách nhận EXP</summary><p>${Object.values(RULES).map(r => `${r.label} +${r.exp}${r.cap === Infinity ? "" : ` (tối đa ${r.cap} lần/ngày)`}`).join(" · ")}. Quest và việc trong Goals giữ điểm như cũ. Rương tích tối đa 24 giờ, mỗi mảng có hoạt động trong 7 ngày góp 0,25 EXP mỗi giờ. Mỗi ${EXP_PER_LEVEL} EXP lên 1 cấp.</p></details>`;
}
