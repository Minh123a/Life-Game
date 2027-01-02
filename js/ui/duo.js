// HÌNH ĐẠI DIỆN HIẾU, VI: hai nhân vật đứng "thở", và nảy lên khi được cộng EXP.
import { totalExp } from "../store.js";

export const duoFigures = cls => `<div class="duo ${cls}" aria-hidden="true"><img class="duo-fig" src="./assets/duo/hieu.webp" alt=""><img class="duo-fig" src="./assets/duo/vi.webp" alt=""></div>`;

let last = null, until = 0;
/** Gọi sau mỗi lần app vẽ lại: EXP vừa tăng thì cho nhân vật nảy lên. */
export function cheer() {
  const t = totalExp();
  if (last !== null && t > last) until = Date.now() + 1200;
  last = t;
  // app vẽ lại liên tục nên giữ lớp "jump" tới hết thời gian nảy
  if (Date.now() < until) document.querySelectorAll(".duo").forEach(d => d.classList.add("jump"));
}
