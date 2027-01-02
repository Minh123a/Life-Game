// Giao diện trang bị, phần thưởng sắp mở và thông báo lên cấp. Dùng ở Dashboard và Character.
import { EXP_PER_LEVEL } from "../data.js";
import { totalExp } from "../store.js";
import { getUi, setUi } from "../ui/prefs.js";
import { GEAR, equipped, unlockedBetween, nextReward, tier } from "./rewards.js";

/** 3 ô trang bị đang mặc, kèm phần thưởng kế tiếp. */
export function gearPanel(lv) {
  const nx = nextReward(lv), left = nx ? (nx.lv - 1) * EXP_PER_LEVEL - totalExp() : 0;
  return `<section class="gear" aria-label="Trang bị">
    <div class="gear-slots">${equipped(lv).map(s => `<div class="gear-i gt${tier(s.item.lv)}"><span>${s.item.icon}</span><b>${s.item.name}</b><small>${s.label} · Lv${s.item.lv}</small></div>`).join("")}</div>
    ${nx ? `<div class="gear-next"><span>🔒 ${nx.icon}</span><div><b>Sắp mở: ${nx.name}</b><small>Level ${nx.lv} · còn ${left} EXP</small></div></div>` : `<div class="gear-next"><span>🌟</span><div><b>Đã mở hết trang bị</b></div></div>`}
  </section>`;
}

/** Toàn bộ mốc phần thưởng, món chưa mở bị khóa. */
export const rewardTrack = lv => `<ol class="gear-track">${GEAR.map(x => `<li class="gt${tier(x.lv)} ${x.lv <= lv ? "got" : ""}"><small>Lv${x.lv}</small><span>${x.icon}</span><b>${x.name}</b></li>`).join("")}</ol>`;

/** Thông báo lên cấp: mỗi máy tự nhớ cấp đã xem. Lần đầu mở bản mới thì chỉ ghi nhớ, không báo. */
export function levelUpBanner(lv) {
  const seen = getUi().seenLevel;
  if (!seen) { setUi({ seenLevel: lv }); return ""; }
  if (lv <= seen) return "";
  const got = unlockedBetween(seen, lv);
  return `<div class="lvup" role="status"><span>🎉</span><div><b>Lên Level ${lv}!</b><small>${got.length ? `Mở khóa: ${got.map(x => `${x.icon} ${x.name}`).join(", ")}` : "Tiếp tục để mở trang bị mới."}</small></div><button type="button" data-a="seenLevel">Đã xem</button></div>`;
}
