// GIAO DIỆN KHO CHUNG: nút trạng thái trên thanh Finance, thẻ trong Cài đặt, cửa sổ đối chiếu. Logic nằm ở finCloud.js.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { BEFORE_KEY, cloud, login, logout, openChoices, preview, link, settle, settleBig, poke } from "./finCloud.js";
import { keyOf } from "./finCloudPlan.js";
import { openBtn } from "./finUi.js";

const NAMES = { accounts: "Tài khoản", assets: "Tài sản", debts: "Nợ", budgets: "Ngân sách", historyTx: "Thu chi", forecasts: "Dự kiến", wishlist: "Mua sắm", funds: "Quỹ", fundLogs: "Đóng quỹ", settings: "Thiết lập" };
const SET = { config: "Mức thu chung", plan: "Kế hoạch", flags: "Cách trừ quỹ" };
const FIELD = { amount: "Số tiền", balance: "Số dư", value: "Giá trị", opening: "Còn nợ", openingPrincipal: "Tiền gốc", principal: "Số vay", limit: "Ngân sách", date: "Ngày", expectedDate: "Ngày", due: "Hạn trả", content: "Nội dung", name: "Tên", party: "Nợ ai", category: "Danh mục", fundId: "Quỹ", accountId: "Tài khoản", status: "Trạng thái", note: "Ghi chú", owner: "Của ai", actor: "Người ghi", payer: "Người trả", person: "Người đóng", target: "Mức cần", ratioHieu: "Hiếu góp %", ratioVi: "Vi góp %", fixHieu: "Hiếu góp", fixVi: "Vi góp", incomeHieu: "Thu nhập Hiếu", incomeVi: "Thu nhập Vi" };
const MONEY = ["amount", "balance", "value", "opening", "openingPrincipal", "principal", "limit", "target", "fixHieu", "fixVi", "incomeHieu", "incomeVi"];
const title = (col, id, x) => (col === "settings" ? SET[id] || id : x?.content || x?.name || x?.party || x?.category || state.finance.funds.find(q => q.id === x?.fundId)?.name || "Không có tên");
const when = ms => (ms ? new Date(ms).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }) : "");
const DOT = { ok: "ok", loading: "loading", offline: "idle", error: "error", ask: "error" };

const text = (k, v) => { if (v === undefined || v === null || v === "") return "trống"; if (MONEY.includes(k)) return vnd(v); if (/date|due/i.test(k)) return fmtDateVN(v); const ref = k === "fundId" ? state.finance.funds : k === "accountId" ? [...state.finance.accounts, ...state.finance.assets] : null; return ref ? ref.find(x => x.id === v)?.name || v : typeof v === "object" ? "đã đổi" : String(v); };
/** Chỉ nêu các ô khác nhau, tối đa bốn ô. */
function diff(a, b) {
  const ks = [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])].filter(k => !["synced", "updatedAt", "saved"].includes(k) && JSON.stringify(a?.[k] ?? "") !== JSON.stringify(b?.[k] ?? "")), known = ks.filter(k => FIELD[k]).slice(0, 4);
  return x => (known.length ? known.map(k => `${FIELD[k]}: ${text(k, x?.[k])}`).join(", ") : "Khác ở phần thiết lập");
}
const side = (key, v, cur, label, sub) => `<button type="button" class="cl-side ${cur === v ? "on" : ""}" aria-pressed="${cur === v}" data-a="hvcPick" data-id="${esc(key)}" data-v="${v}"><b>${label}</b><small>${esc(sub)}</small></button>`;
const row = (c, key, a, b) => `<div class="cl-row"><p><b>${esc(title(c.col, c.id, c.row))}</b><small>${NAMES[c.col]}</small></p><div>${a}${b}</div></div>`;

/** Chưa đăng nhập và không lỗi: nút "Đăng nhập" ở thanh đầu trang làm đúng việc này, thanh Finance không lặp lại. */
export const cloudButtonDup = () => cloud.mode === "out" && cloud.status !== "error";
/** Nút trên thanh Finance. Rỗng khi chưa nối Firebase. */
export function cloudButton() {
  if (cloud.mode === "off") return "";
  const t = cloud.mode === "out" ? "Đăng nhập" : cloud.mode === "denied" ? "Chưa có quyền" : cloud.mode === "first" ? "Nối dữ liệu" : cloud.status === "ask" ? "Cần chọn" : cloud.status === "ok" ? "Đã đồng bộ" : cloud.status === "offline" ? "Mất mạng" : cloud.status === "error" ? "Lỗi đồng bộ" : "Đang đồng bộ";
  return `<button type="button" class="fhv-btn fx-sync fx-cloud ${["out", "first", "denied"].includes(cloud.mode) || cloud.status === "ask" ? "need" : ""}" data-a="hvmOpen" data-k="cloud" title="${esc(cloud.message || t)}"><i class="fhv-sync-dot ${DOT[cloud.status] || "idle"}"></i><span>${t}</span></button>`;
}
export function cloudCard() {
  return `<div class="fhv-card"><h3 class="fhv-card-title"><span>Dữ liệu chung của Hiếu và Vi</span></h3>${cloud.mode === "off" ? `<p class="pm-note">Finance đang chỉ lưu trên máy này, nên đăng nhập Gmail ở nơi khác chưa thấy dữ liệu. Phần dùng chung đang chờ nối Firebase.</p>` : body()}
    ${localStorage.getItem(BEFORE_KEY) ? `<details style="margin-top:14px"><summary>Bản khác</summary><div class="pm-btns" style="margin-top:10px"><button type="button" class="fhv-btn" data-a="hvcBefore">Tải bản trước khi nối kho chung</button></div></details>` : ""}</div>`;
}
const loginBtn = t => `<button type="button" class="fhv-btn pri" data-a="hvcLogin">${t}</button>`, outBtn = `<button type="button" class="fhv-btn" data-a="hvcLogout">Đăng xuất</button>`;
const warn = (cls = "bad") => (cloud.message ? `<div class="fhv-alert ${cls}"><span>${esc(cloud.message)}</span></div>` : "");
function body() {
  if (cloud.mode === "out") return `${cloud.status === "error" ? warn() : ""}<p>Đăng nhập bằng Gmail của Hiếu hoặc Vi để hai máy dùng chung một dữ liệu Finance.</p><div class="pm-btns">${loginBtn("Đăng nhập bằng Google")}</div><p class="pm-note">Nút này chỉ cho app biết bạn là ai, không đọc thư. Khác với nút kết nối Google Drive ở Experience, nút đó chỉ chép ảnh.</p>`;
  if (cloud.mode === "denied") return `${warn()}<p>Dữ liệu trên máy này vẫn nguyên. Thêm Gmail đó vào mục <b>members</b> trong Firebase, hoặc đăng nhập Gmail khác.</p><div class="pm-btns">${loginBtn("Chọn Gmail khác")}${outBtn}</div>`;
  if (cloud.mode === "load") return `<p>${esc(cloud.message || "Đang mở kho chung...")}</p>`;
  if (cloud.mode === "first") return first();
  return live();
}
const LATER = `Hãy mở Life Game trên máy và trình duyệt đang có dữ liệu, đăng nhập Gmail của Hiếu hoặc Vi, rồi bấm <b>Đưa lên kho chung</b>. Máy này sẽ tự nhận.`;
/** Dải nhắc trên mọi tab Finance khi đã đăng nhập mà chưa dùng chung được. */
export function cloudBanner() {
  const t = cloud.mode === "denied" ? cloud.message : cloud.mode === "first" ? (cloud.plan ? "Dữ liệu máy này chưa đưa lên kho chung, máy khác chưa thấy" : "Kho chung chưa có dữ liệu, cần đưa lên từ máy đang có dữ liệu") : cloud.mode === "on" && cloud.bare && cloud.status === "ok" ? "Kho chung chưa có khoản nào" : "";
  return t ? `<div class="fhv-alert warn cl-ban"><span>${esc(t)}</span>${openBtn("cloud", "", cloud.mode === "first" && cloud.plan ? "Nối ngay" : "Xem")}</div>` : "";
}
function first() {
  const p = cloud.plan; if (!p && cloud.bare && !cloud.busy) return `<p><b>Kho chung chưa có dữ liệu</b>, và máy này cũng chưa có dữ liệu để đưa lên.</p><p>${LATER}</p><div class="pm-btns">${outBtn}</div>`;
  if (!p) return `<p>Đang đối chiếu...</p>`;
  const open = openChoices().length, v = preview(), held = p.held.length ? `<p class="pm-note">${p.held.length} mục cũ chưa xác nhận vẫn nằm trên máy này, không đưa lên.</p>` : "", err = cloud.status === "error" ? warn() : "";
  const go = t => `<button type="button" class="fhv-btn pri" data-a="hvcLink" ${open || cloud.busy ? "disabled" : ""}>${cloud.busy ? "Đang nối..." : t}</button>`;
  if (p.fresh) return `${err}<p>Kho chung chưa có dữ liệu. Đưa <b>${p.add.length} dòng</b> Finance của máy này lên để người kia cùng thấy.</p><div class="cl-sum">${Object.keys(NAMES).filter(c => c !== "settings").map(c => [NAMES[c], p.add.filter(r => r.col === c).length]).filter(x => x[1]).map(([t, n]) => `<span>${t} <b>${n}</b></span>`).join("")}</div>${held}<div class="pm-btns">${go("Đưa lên kho chung")}${outBtn}</div><p class="pm-note">Chỉ bấm trên máy đang có dữ liệu đúng nhất. Dữ liệu trên máy giữ nguyên.</p>`;
  const list = p.ask.map(r => { const k = keyOf(r), c = cloud.choice[k], who = `${r.cloud?.by || ""} ${when(r.cloud?.at)}`;
    if (p.conflict.includes(r)) { const d = diff(r.row, r.cloud.row); return row(r, k, side(k, "local", c, "Máy này", d(r.row)), side(k, "cloud", c, `Kho chung, ${esc(who)}`, d(r.cloud.row))); }
    if (p.twin.includes(r)) return row(r, k, side(k, "one", c, "Là một", "Giữ một dòng"), side(k, "both", c, "Hai khoản khác nhau", "Giữ cả hai"));
    return row(r, k, side(k, "drop", c, "Xóa luôn", `Đã bị xóa ở kho chung, ${who}`), side(k, "keep", c, "Giữ lại", "Đưa trở lại kho chung")); }).join("");
  const money = (t, a, b) => `<tr><td>${t}</td><td class="num">${vnd(a)}</td><td class="num">${vnd(b)}</td></tr>`;
  return `${err}<div class="cl-sum"><span>Giống nhau <b>${p.same.length}</b></span><span>Chỉ máy này có <b>${p.add.length}</b></span><span>Chỉ kho chung có <b>${p.cloudOnly.length}</b></span><span>Cần chọn <b>${open}</b></span></div>
    ${list ? `<div class="pm-btns"><button type="button" class="fhv-btn sm" data-a="hvcAll" data-v="cloud">Chọn hết kho chung</button><button type="button" class="fhv-btn sm" data-a="hvcAll" data-v="local">Chọn hết máy này</button></div><div class="cl-list">${list}</div>` : ""}
    ${v ? `<table class="fhv-tbl fx-tbl"><thead><tr><th></th><th class="num">Máy này</th><th class="num">Sau khi gộp</th></tr></thead><tbody>${money("Tài sản", v.before.total, v.after.total)}${money("Nợ", v.before.debt, v.after.debt)}${money("Tiền trong quỹ", v.before.fundTotal, v.after.fundTotal)}</tbody></table>` : ""}
    ${held}<div class="pm-btns">${go("Gộp và dùng chung")}${outBtn}</div>`;
}
function live() {
  const b = cloud.big;
  return `<p class="cl-me"><span>${esc(cloud.me)}<small>${esc(cloud.email)}</small></span>${outBtn}</p>
    <div class="fhv-alert ${cloud.status === "ok" ? "ok" : cloud.status === "error" ? "bad" : cloud.status === "ask" ? "warn" : "info"}"><span>${esc(cloud.message || "Đang đồng bộ")}${cloud.waiting ? `, còn ${cloud.waiting} dòng chờ gửi` : ""}</span>${["error", "offline"].includes(cloud.status) ? `<button type="button" class="fhv-btn sm" data-a="hvcRetry">Thử lại</button>` : ""}</div>
    ${cloud.bare ? `<p><b>Kho chung chưa có khoản nào.</b> ${LATER}</p>` : `<div class="cl-sum">${["historyTx", "accounts", "assets", "debts", "fundLogs"].filter(k => cloud.count[k]).map(k => `<span>${NAMES[k]} <b>${cloud.count[k]}</b></span>`).join("")}</div>`}
    ${b ? `<p>Máy này vừa xóa <b>${b.dels}</b> dòng và sửa <b>${b.edits}</b> dòng cùng lúc. Nếu không phải bạn cố ý, hãy lấy lại bản chung.</p><div class="pm-btns"><button type="button" class="fhv-btn pri" data-a="hvcBig" data-v="0">Lấy lại bản chung</button><button type="button" class="fhv-btn bad" data-a="hvcBig" data-v="1">Đúng, gửi cho cả hai</button></div>` : ""}
    ${cloud.conflicts.length ? `<div class="cl-list">${cloud.conflicts.map(c => { const d = diff(c.local, c.cloud.row), x = { ...c, row: c.local }; return row(x, c.key, side(c.key, "local", "", "Máy này", c.cloud.deleted ? "Giữ lại dòng này" : d(c.local)), side(c.key, "cloud", "", `${esc(c.cloud.by || "")} ${when(c.cloud.at)}`, c.cloud.deleted ? "Đã xóa dòng này" : d(c.cloud.row))); }).join("")}</div>` : ""}
    ${cloud.recent.length ? `<details style="margin-top:14px"><summary>Thay đổi gần đây</summary>${cloud.recent.map(r => `<div class="fx-line"><span>${esc(title(r.col, r.id, r.row))}<small> ${NAMES[r.col]}</small></span><small>${r.deleted ? "Xóa: " : ""}${esc(r.by)}, ${when(r.at)}</small></div>`).join("")}</details>` : ""}`;
}
export const cloudModal = () => ["Dữ liệu chung", cloud.mode === "off" ? `<p>Chưa nối Firebase.</p>` : body(), null];

export function cloudAction(a, t) {
  const v = t.dataset.v, id = t.dataset.id;
  if (a === "hvcLogin") { login(); return "handled"; }
  if (a === "hvcLogout") { if (confirm("Đăng xuất khỏi dữ liệu chung?\nDữ liệu vẫn nằm trên máy này. Thay đổi sau đó chỉ được gửi khi đăng nhập lại.")) logout(); return "handled"; }
  if (a === "hvcRetry") { poke(0); return "handled"; }
  if (a === "hvcPick") { if (cloud.mode === "on") { settle(id, v); return "handled"; } cloud.choice = { ...cloud.choice, [id]: v }; return true; }
  if (a === "hvcAll") { const p = cloud.plan; if (!p) return "handled"; cloud.choice = { ...cloud.choice, ...Object.fromEntries(p.ask.map(r => [keyOf(r), p.conflict.includes(r) ? v : p.twin.includes(r) ? "one" : v === "cloud" ? "drop" : "keep"])) }; return true; }
  if (a === "hvcLink") { link(); return "handled"; }
  if (a === "hvcBig") { if (v === "1" && !confirm("Gửi các thay đổi này cho cả hai máy?")) return "handled"; settleBig(v === "1"); return "handled"; }
  return false;
}
