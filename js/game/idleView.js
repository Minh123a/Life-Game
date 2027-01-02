// SÂN KHẤU KIỂU GAME IDLE trên Dashboard: nhân vật tự đi, thanh level, rương EXP, nhiệm vụ hôm nay.
import { state, charLevel, charExp, rank, streak, todayExp, expEvents, idleChest, attrs, power } from "../store.js";
import { EXP_PER_LEVEL } from "../data.js";
import { esc } from "../views.js";
import { RULES, dayKey } from "./expData.js";
import { nextTet, gauge } from "../ui/arc.js";
import { duoFigures } from "../ui/duo.js";
import { tier } from "./rewards.js";
import { gearPanel, levelUpBanner } from "./rewardsView.js";

const STAT = { STR: ["🗡️", "Sức mạnh"], INT: ["📘", "Trí tuệ"], VIT: ["💜", "Thể chất"], AGI: ["⚡", "Nhanh nhẹn"], WIS: ["✴️", "Trí khôn"] };

/** Thẻ hồ sơ anh hùng kiểu RPG: chân dung, cấp, thanh EXP, 5 chỉ số. Bấm để mở trang nhân vật. */
function heroCard(c, lv, ex) {
  const rk = rank(), img = c.image || c.fallbackImageUrl;
  return `<section class="rpg gt${tier(lv)}" data-a="nav" data-n="character" role="button" tabindex="0" title="Xem nhân vật">
    ${/\/girl\.(png|jpg)$/.test(img || "") ? duoFigures("rpg-duo") : img ? `<img class="rpg-art" src="${esc(img)}" alt="" onerror="this.remove()">` : `<span class="rpg-art rpg-emoji">${esc(c.avatar)}</span>`}
    <span class="rpg-pill rpg-lv">LEVEL ${lv}</span><span class="rpg-pill rpg-pw">⚡ ${power().toLocaleString("vi-VN")}</span>
    <span class="rpg-flag" title="Hạng ${rk.rank}"><b>${rk.rank}</b></span>
    <div class="rpg-body">
      <div class="rpg-sub">${esc(c.className)} · ${esc(rk.title)}</div>
      <h1>${esc(c.name)}</h1>
      <div class="rpg-xp"><span><b>${ex}</b> / ${EXP_PER_LEVEL} EXP</span><span class="arc-shimmer">còn ${EXP_PER_LEVEL - ex} EXP lên cấp ${lv + 1}</span></div>
      <div class="rpg-bar"><i style="width:${Math.min(100, ex / EXP_PER_LEVEL * 100)}%"></i></div>
      <div class="rpg-stats">${attrs().map(a => `<div><i>${STAT[a.key]?.[0] || "✦"}</i><small>${STAT[a.key]?.[1] || a.name}</small><b>${a.value}</b></div>`).join("")}</div>
    </div>
  </section>`;
}

const DAILY = [["money", "finance", "💰"], ["learn", "knowledge", "📚"], ["meet", "family", "🤝"], ["memory", "experience", "🧭"]];

export function renderStage() {
  const c = state.character, lv = charLevel(), ex = charExp(), ch = idleChest(), today = dayKey(new Date());
  const ev = expEvents(), gained = todayExp();
  const recent = ev.filter(e => e.date === today).slice(0, 3);
  const pops = recent.map((e, i) => `<i class="ig-pop" style="--i:${i}">+${e.exp} EXP</i>`).join("");
  const tet = nextTet(), doneN = DAILY.filter(([rule]) => ev.some(e => e.rule === rule && e.date === today)).length;
  const strip = `<div class="arc-strip">${tet ? `<div class="arc-count"><small>Tết Âm lịch ${tet.name}</small><b>${tet.days ? `còn ${tet.days} ngày` : "Hôm nay!"}</b><small>${tet.date.split("-").reverse().join("/")}</small></div>` : ""}${gauge(doneN, DAILY.length, "Việc hôm nay")}</div>`;
  return `${levelUpBanner(lv)}${heroCard(c, lv, ex)}${gearPanel(lv)}${strip}<section class="panel hero2 sky-hero ig">
    <div id="sky-bg-slot"></div>
    <small class="ig-today">Hôm nay +${gained} EXP · 🔥 ${streak()} ngày</small>
    <div class="ig-road" aria-hidden="true">
      <div class="ig-far">🌳　　🏡　　　🌲　　🌳　　　⛰️　　🌲　　　🌳　　🏡　　　🌲　　🌳　　　⛰️　　🌲　　　</div>
      ${duoFigures("")}<div class="ig-hero">${pops}</div>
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
    return `<button type="button" class="ig-q ${done ? "is-done" : ""}" data-a="nav" data-n="${nav}"><span>${done ? "✅" : icon}</span><b>${RULES[rule].label}</b><i class="arc-dot ${done ? "ok" : "wait"}" aria-hidden="true"></i><small>+${RULES[rule].exp}</small></button>`; }).join("")}</div>
  <details class="ig-rules"><summary>Cách nhận EXP</summary><p>${Object.values(RULES).map(r => `${r.label} +${r.exp}${r.cap === Infinity ? "" : ` (tối đa ${r.cap} lần/ngày)`}`).join(" · ")}. Quest và việc trong Goals giữ điểm như cũ. Rương tích tối đa 24 giờ, mỗi mảng có hoạt động trong 7 ngày góp 0,25 EXP mỗi giờ. Mỗi ${EXP_PER_LEVEL} EXP lên 1 cấp.</p></details>`;
}
