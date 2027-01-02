// MẢNH GIAO DIỆN DÙNG CHUNG của Finance. Không tính tiền ở đây, công thức nằm trong finCalc.js.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { amt, typeOf, fundIdOf, isGift, isGiftBack } from "./finCalc.js";
import { placeName } from "./finMoney.js";

export const who = p => `<b class="${p === "Vi" ? "pm-v" : p === "Hiếu" ? "pm-h" : ""}">${esc(p)}</b>`;
export const bar = (pct, c = "") => `<div class="fhv-bar"><i class="${c}" style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
export const FUND_BADGE = { full: ["ok", "Đã đủ"], part: ["warn", "Đang đóng"], none: ["gray", "Chưa đóng"], late: ["bad", "Thiếu, quá hạn"], off: ["gray", "Không đặt"] };
export const fundBadge = s => `<span class="fhv-badge ${FUND_BADGE[s][0]}">${FUND_BADGE[s][1]}</span>`;
export const mShort = ym => `${+ym.slice(5, 7)}/${ym.slice(0, 4)}`;

/** Vòng cơ cấu. parts: [[màu CSS, giá trị], …]; phần âm hoặc bằng 0 bị bỏ qua. */
export function pie(parts) {
  const a = parts.filter(p => p[1] > 0), tot = a.reduce((s, p) => s + p[1], 0); let at = 0;
  const stops = a.map(([c, v]) => `${c} ${(at / tot * 100).toFixed(2)}% ${((at += v) / tot * 100).toFixed(2)}%`);
  return tot ? `<div class="dx-pie" aria-hidden="true" style="background:conic-gradient(${stops.join(",")})"></div>` : "";
}

/** Nút mở một cửa sổ. */
export const openBtn = (k, id, t, c = "sm", extra = "") => `<button type="button" class="fhv-btn ${c}" data-a="hvmOpen" data-k="${k}" data-id="${esc(id || "")}" ${extra}>${t}</button>`;
/** Một con số bấm được: mở danh sách các khoản tạo ra nó. o: { t: loại, id, ym, p, c, f } (xem finDrill.js) */
export const num = (html, o, cls = "") => `<button type="button" class="fx-num ${cls}" title="Bấm để xem từ đâu ra" data-a="hvmOpen" data-k="${o.k || "drill"}" ${["t", "id", "ym", "p", "c", "f"].filter(k => o[k]).map(k => `data-${k}="${esc(o[k])}"`).join(" ")}>${html}</button>`;
export const goBtn = (tab, t, c = "sm") => `<button type="button" class="fhv-btn ${c}" data-a="finTab" data-t="${tab}">${t}</button>`;
/** Ô số lớn đầu trang. */
export const kpi = (label, value, o, cls = "") => `<div class="fhv-card fx-kpi"><span>${label}</span>${o ? num(value, o, cls) : `<b class="${cls}">${value}</b>`}</div>`;
export const card = (title, body, side = "", cls = "") => `<section class="fhv-card ${cls}"><h3 class="fhv-card-title"><span>${title}</span>${side ? `<span class="pm-btns">${side}</span>` : ""}</h3>${body}</section>`;
export const empty = (t, b = "") => `<div class="fhv-empty">${t}${b ? `<div>${b}</div>` : ""}</div>`;
export const seg = (key, list, cur, a = "hvmFilter") => `<div class="fx-seg" role="group">${list.map(([v, t]) => `<button type="button" class="${v === cur ? "on" : ""}" aria-pressed="${v === cur}" data-a="${a}" data-k="${key}" data-v="${esc(v)}">${t}</button>`).join("")}</div>`;

/** Phần thu gọn. def: mở sẵn hay không khi người dùng chưa bấm. peek: thanh nhìn nhanh, chỉ hiện lúc đang đóng. */
export function fold(open, key, title, right, body, def = false, cls = "", peek = "") {
  const on = open[key] ?? def;
  return `<section class="fhv-card fx-fold ${cls}"><div class="fx-fold-h" data-a="hvmToggle" data-k="${esc(key)}" data-v="${on ? 0 : 1}" role="button" tabindex="0" aria-expanded="${on}"><b><i class="fx-car ${on ? "on" : ""}"></i>${title}</b><span>${right}</span></div>${on ? `<div class="fx-fold-b">${body()}</div>` : peek ? `<div class="fx-peek">${peek}</div>` : ""}</section>`;
}

/** Thanh chọn tháng, chung cho mọi mục: đổi ở một nơi thì các mục khác theo cùng tháng. */
export function monthBar(ym, extra = "") {
  return `<div class="fx-month"><button type="button" class="fhv-btn" data-a="hvmMonth" data-d="-1" aria-label="Tháng trước">‹</button><label><span>Tháng ${mShort(ym)}</span><input type="month" data-hf="month" value="${esc(ym)}" aria-label="Chọn tháng"/></label><button type="button" class="fhv-btn" data-a="hvmMonth" data-d="1" aria-label="Tháng sau">›</button>
    ${ym !== todayStr().slice(0, 7) ? `<button type="button" class="fhv-btn" data-a="hvmMonth" data-d="0">Về tháng này</button>` : ""}${extra}</div>`;
}

const fundName = id => state.finance.funds.find(x => x.id === id)?.name || "";
/** Một dòng thu chi, giống nhau ở HISTORY và trong mọi cửa sổ xem chi tiết. Bấm vào để sửa hoặc xóa. */
export function txRow(t, showCat = true) {
  const type = typeOf(t), sign = type === "Thu" || type === "Vay" ? "+" : type === "Chuyển" ? "" : "−", tag = isGift(t) ? "nhận, sẽ mừng lại" : isGiftBack(t) ? "đã mừng lại" : t.type === "Chi" || t.type === "Thu" ? "" : t.type;
  const place = t.accountId ? placeName(t.accountId) + (t.toAccountId ? ` → ${placeName(t.toAccountId)}` : "") : "", fund = fundIdOf(t) && !isGift(t) ? fundName(fundIdOf(t)) : "";
  return `<button type="button" class="fx-tx" data-a="hvmOpen" data-k="tx" data-id="${esc(t.id)}"><span class="fx-day">${fmtDateVN(t.date).slice(0, 5)}</span><span class="fx-main"><b>${esc(t.content || t.category)}</b><small>${[showCat ? esc(t.category) : "", tag, esc(place), esc(fund), t.payer && t.payer !== t.actor ? `${esc(t.payer)} trả` : "", esc(t.note || "")].filter(Boolean).join(", ")}</small></span><span class="fx-cat">${esc(t.category)}</span><span class="fx-who">${who(t.actor)}${t.scope === "Chung" ? "<small>chung</small>" : ""}</span><b class="fx-amt ${type === "Thu" ? "fhv-pos" : t.type === "Chi" ? "fhv-neg" : ""}">${sign}${vnd(amt(t))}</b></button>`;
}

/* ---------- ô nhập tiền: tự thêm dấu chấm ngăn hàng nghìn khi gõ ---------- */
export const readMoney = v => { const s = String(v || "").trim(), d = s.replace(/\D/g, ""); return d ? (s[0] === "-" ? -1 : 1) * Number(d) : 0; };
export const showMoney = v => (v || v === 0 ? vnd(v).slice(0, -1) : "");
document.addEventListener("input", e => {
  const el = e.target; if (el.dataset?.money === undefined) return;
  const right = el.value.slice(el.selectionEnd).replace(/\D/g, "").length, neg = el.dataset.money === "neg" && el.value.trim()[0] === "-", d = el.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 13);
  el.value = (neg ? "-" : "") + d.replace(/\B(?=(\d{3})+$)/g, ".");
  let pos = el.value.length; for (let left = right; left > 0 && pos > 0; pos--) if (/\d/.test(el.value[pos - 1])) left--; // con trỏ đứng yên sau chữ số vừa gõ
  el.setSelectionRange(pos, pos);
}, true);
