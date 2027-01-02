// SẢNH NHÂN VẬT: trang bị bên trái, nhân vật 3D ở giữa, cấp và chỉ số bên phải. Cấp và EXP dùng chung cho Hiếu và Vi.
import { EXP_PER_LEVEL } from "../data.js";
import { totalExp, attrs, rank, power } from "../store.js";
import { esc } from "../views.js";
import { equipped, nextReward, tier, itemFor } from "./rewards.js";

const HEROES = { hieu: { name: "Hiếu", job: "Kỹ sư xây dựng", ac: "#3ee58b" }, vi: { name: "Vi", job: "Bác sĩ", ac: "#55d8ff" } };
const VN = { STR: "Sức mạnh", INT: "Trí tuệ", VIT: "Thể chất", AGI: "Nhanh nhẹn", WIS: "Trí khôn" };
let who = "hieu", stage = null, loading = null, failed = false, ready = new Set();

export const pickHero = id => { if (HEROES[id]) who = id; };

export function heroLobby(lv, ex, fallbackImg) {
  const h = HEROES[who], nx = nextReward(lv), left = nx ? (nx.lv - 1) * EXP_PER_LEVEL - totalExp() : 0;
  return `<section class="lobby" style="--ac:${h.ac}" data-who="${who}">
    <div class="lobby-tabs">${Object.entries(HEROES).map(([id, x]) => `<button type="button" class="${id === who ? "on" : ""}" data-a="heroWho" data-who="${id}" aria-pressed="${id === who}">${x.name}</button>`).join("")}</div>
    <div class="lobby-gear">${equipped(lv).map(s => `<div class="lobby-slot gt${tier(s.item.lv)}"><i>${itemFor(s.item, who).icon}</i><div><small>${s.label}</small><b>${itemFor(s.item, who).name}</b><small>Lv${s.item.lv}</small></div></div>`).join("")}
      ${nx ? `<div class="lobby-slot lock"><i>🔒</i><div><small>Level ${nx.lv} · còn ${left} EXP</small><b>${itemFor(nx, who).name}</b></div></div>` : ""}</div>
    <div class="lobby-stage">
      <div id="hero-slot"></div>
      <p class="lobby-wait">${failed ? "Máy này không dựng được hình 3D." : "Đang tải nhân vật…"}</p>
      ${failed && fallbackImg ? `<img class="lobby-flat" src="${esc(fallbackImg)}" alt="">` : ""}
      <div class="lobby-name"><b>${h.name}</b><small>${h.job}</small></div>
    </div>
    <div class="lobby-info">
      <div><small>LEVEL</small><strong>${lv}</strong><div class="lobby-bar" role="progressbar" aria-valuenow="${ex}" aria-valuemax="${EXP_PER_LEVEL}"><i style="width:${ex / EXP_PER_LEVEL * 100}%"></i></div><small>${ex} / ${EXP_PER_LEVEL} EXP</small>
        <small>Rank ${rank().rank} · ${rank().title} · ⚡ ${power()}</small></div>
      <div>${attrs().map(a => `<p><span>${VN[a.key] || a.name}</span><b>${a.value}</b></p>`).join("")}</div>
    </div>
  </section>`;
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.fx === "reduced";

/** Gọi sau mỗi lần app vẽ lại. Phần 3D chỉ được tải khi mở trang Character. */
export async function mountHero() {
  const slot = document.getElementById("hero-slot"), box = slot?.closest(".lobby");
  if (!slot || failed) return;
  const id = box.dataset.who;
  try {
    loading ||= import("./hero3d.js").then(m => (stage = m.createStage({ calm: calm() })));
    await loading;
    const here = document.getElementById("hero-slot"); if (!here) return;
    here.append(stage.canvas); stage.size();
    const wait = () => here.closest(".lobby").classList.toggle("is-loading", !ready.has(id));
    wait(); await stage.show(id); ready.add(id);
    document.querySelector(`.lobby[data-who="${id}"]`)?.classList.remove("is-loading");
  } catch (e) {
    console.warn("Không dựng được nhân vật 3D:", e?.message || e);
    failed = true; document.querySelector(".lobby-wait")?.replaceChildren("Máy này không dựng được hình 3D."); box.classList.add("is-loading");
  }
}
