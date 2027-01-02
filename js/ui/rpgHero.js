// Thẻ đầu trang kiểu RPG, cùng phong cách thẻ hồ sơ anh hùng ở Dashboard.
import { MODULES, EXP_PER_MOD_LEVEL } from "../data.js";
import { state, modLevel } from "../store.js";
import { RPG_PAGES, statsOf } from "./rpgStats.js";

const TITLE = { health: "Đền hồi phục", career: "Bản đồ chinh phạt", knowledge: "Thư viện phép thuật", goals: "Bảng nhiệm vụ", family: "Hội đồng minh", experience: "Biên niên sử" };

export function rpgHero(id) {
  if (!RPG_PAGES.includes(id)) return "";
  const m = MODULES.find(x => x.id === id), ex = (state.modules[id]?.exp || 0) % EXP_PER_MOD_LEVEL;
  return `<section class="rpgm rpgm-${id}">
    <div class="rpgm-top"><span class="rpgm-crest">${m.icon}</span><div class="rpgm-name"><small>${m.name} · ${m.vn}</small><h1>${TITLE[id]}</h1></div><span class="rpgm-lv">LV <b>${modLevel(id)}</b></span></div>
    <div class="rpgm-xp"><span>EXP</span><b>${ex}/${EXP_PER_MOD_LEVEL}</b></div><div class="rpgm-bar"><i style="width:${ex / EXP_PER_MOD_LEVEL * 100}%"></i></div>
    <div class="rpgm-stats">${statsOf(id, state).map(([i, l, v]) => `<div><i>${i}</i><b>${v}</b><small>${l}</small></div>`).join("")}</div></section>`;
}
