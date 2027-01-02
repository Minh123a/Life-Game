import { state } from "../store.js";
import { esc, renderModule } from "../views.js";
import { daysToBirthday } from "../ui/rpgStats.js";
import { REL_GROUPS, HELP_CATS, fmtD, vnd, age, personStats } from "./relData.js";

const R = () => state.relationships, grp = id => REL_GROUPS.find(g => g.id === id);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const avatar = (p, cls = "") => `<div class="r-av ${cls}">${p.img ? `<img src="${esc(p.img)}" alt=""/>` : esc(p.emoji || (p.name || "?").trim().charAt(0).toUpperCase())}</div>`;
const card = (l, v, s = "") => `<div class="panel r-st"><div class="mute" style="font-size:12px">${l}</div><div class="r-n">${v}</div>${s ? `<small class="mute">${s}</small>` : ""}</div>`;

function overview() {
  const U = R().ui, cnt = id => (id === "self" ? 1 : R().people.filter(p => p.group === id).length), g = U.group && grp(U.group);
  const pyr = `<div class="pyr">${REL_GROUPS.map(x => `<div class="tier t${x.tier} ${U.group === x.id ? "on" : ""}" data-a="rlGroup" data-g="${x.id}"><span>${x.icon} Tầng ${x.tier} · ${x.name}</span><b>${cnt(x.id)}</b></div>`).join("")}</div>`;
  let det = `<p class="mute" style="text-align:center">Nhấn vào một tầng của kim tự tháp để xem danh sách chi tiết.</p>`;
  if (g && g.id === "self") det = `<div class="r-person" style="cursor:default">${avatar({ name: state.character.name, img: state.character.image, emoji: state.character.avatar })}<div><b>${esc(state.character.name)}</b><div class="mute">Nhân vật chính · ${esc(state.character.className)}</div></div></div>`;
  else if (g) { const L = R().people.filter(p => p.group === g.id);
    det = `<div class="r-head"><h3>${g.icon} ${g.name} (${L.length})</h3><button class="btn pri" data-a="rlAddPerson" data-g="${g.id}">＋ Thêm người</button></div>` +
      (L.length ? `<div class="grid">${L.map(p => { const s = personStats(R(), p.id), a = age(p.birth); return `<div class="panel r-person" data-a="rlOpen" data-id="${p.id}" style="margin:0">${avatar(p)}<div><b>${esc(p.name)}</b><div class="mute" style="font-size:12px">${esc(p.role || g.name)}${a !== null ? " · " + a + " tuổi" : ""}</div><div class="mute" style="font-size:12px">Gặp gần nhất: ${fmtD(s.lastMeet)}</div></div></div>`; }).join("")}</div>` : `<p class="mute">Chưa có ai trong nhóm này. Bấm "Thêm người" để bắt đầu.</p>`); }
  const soon = R().people.map(p => ({ p, d: daysToBirthday(p.birth) })).filter(x => x.d !== null && x.d <= 30).sort((a, b) => a.d - b.d);
  const bday = soon.length ? `<div class="panel"><h3>🎂 Sinh nhật sắp tới</h3>${soon.map(({ p, d }) => `<div class="li" data-a="rlOpen" data-id="${p.id}"><span>${esc(p.name)}</span><span class="arc-badge ${d <= 7 ? "warn" : ""}">${d ? `còn ${d} ngày` : "hôm nay"}</span></div>`).join("")}</div>` : "";
  return `${bday}${pyr}<div class="panel">${det}</div>`;
}

function person() {
  const p = R().people.find(x => x.id === R().ui.personId); if (!p) return overview();
  const s = personStats(R(), p.id), a = age(p.birth), g = grp(p.group);
  const tl = [...R().events.filter(e => e.personId === p.id).map(e => ({ ...e, k: "e" })), ...R().helps.filter(h => h.personId === p.id).map(h => ({ ...h, k: "h" }))].sort((x, y) => String(y.date).localeCompare(String(x.date)));
  return `<button class="btn" data-a="rlBack">← Quay lại</button>
  <div class="panel r-prof">${avatar(p, "big")}<div style="flex:1;min-width:200px"><h2 style="margin:0">${esc(p.name)}</h2><div class="mute">${g.icon} ${g.name}${p.role ? " · " + esc(p.role) : ""}</div>
    <div class="mute">${p.birth ? `Sinh ${fmtD(p.birth)}${a !== null ? " · " + a + " tuổi" : ""}` : "Chưa có ngày sinh"}</div>${p.notes ? `<p style="margin-top:8px">${esc(p.notes)}</p>` : ""}</div>
    <div class="form" style="margin:0"><button class="btn" data-a="rlEditPerson" data-id="${p.id}">Sửa</button><button class="btn" data-a="rlDelPerson" data-id="${p.id}" style="color:var(--red)">Xóa</button></div></div>
  <div class="r-cards">${card("Số lần gặp mặt", s.meets, "Gần nhất: " + fmtD(s.lastMeet))}${card("Số lần ăn uống", s.meals, "Gần nhất: " + fmtD(s.lastMeal))}${card("Đã giúp người này", s.given, s.givenAmt ? vnd(s.givenAmt) : "")}${card("Được người này giúp", s.recv, s.recvAmt ? vnd(s.recvAmt) : "")}</div>
  <div class="panel"><div class="r-head"><h3>Lịch sử hoạt động</h3><div class="form" style="margin:0"><button class="btn pri" data-a="rlAddEvent" data-id="${p.id}">＋ Gặp mặt / ăn uống</button><button class="btn" data-a="rlAddHelp" data-id="${p.id}">＋ Giúp đỡ</button></div></div>
    ${tl.map(x => x.k === "e" ? `<div class="li"><span>${x.type === "meet" ? "🤝 Gặp mặt" : "🍜 Ăn uống"} <b>${fmtD(x.date)}</b> <span class="mute">${esc(x.note)}</span></span><span class="f-act2"><span data-a="rlEditEvent" data-id="${x.id}">Sửa</span><span class="x" data-a="rlDelEvent" data-id="${x.id}">Xóa</span></span></div>`
      : `<div class="li"><span>🎁 <b>${fmtD(x.date)}</b> ${x.direction === "given" ? "Tôi giúp" : "Được giúp"} · <span class="badge">${HELP_CATS[x.category] || "Khác"}</span> <span class="mute">${esc(x.note)}</span>${x.amount ? ` <b class="${x.direction === "given" ? "neg" : "pos"}">${vnd(x.amount)}</b>` : ""}</span><span class="f-act2"><span data-a="rlEditHelp" data-id="${x.id}">Sửa</span><span class="x" data-a="rlDelHelp" data-id="${x.id}">Xóa</span></span></div>`).join("") || `<p class="mute">Chưa có hoạt động nào. Thêm sự kiện đầu tiên.</p>`}</div>`;
}

function modal() {
  const m = R().ui.modal; if (!m) return "";
  const inp = (id, ph, v = "", t = "text", x = "") => `<input id="${id}" class="in" type="${t}" placeholder="${ph}" value="${esc(v)}" ${x}/>`, opt = (o, s) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === s ? "selected" : ""}>${l}</option>`).join("");
  const box = (t, body, ok) => `<div class="rmodal" data-a="rlClose"><div class="rbox" data-a="rlNoop"><h3>${t}</h3><div class="r-form">${body}</div><div class="form"><button class="btn pri" data-a="${ok}" data-id="${m.id || ""}" data-p="${m.pid || ""}">Lưu</button><button class="btn" data-a="rlClose">Hủy</button></div></div></div>`;
  if (m.t === "person") { const p = R().people.find(x => x.id === m.id) || { group: m.g || "kin" }, rl = grp(p.group)?.roles || [];
    return box(m.id ? "Sửa hồ sơ" : "Thêm người", `<div class="r-avrow"><span id="rp-prev">${avatar(p)}</span><label class="mute">Ảnh đại diện<input id="rp-img" type="file" accept="image/*"/></label></div>${inp("rp-n", "Họ tên", p.name || "")}<label class="mute">Ngày sinh${inp("rp-b", "", p.birth || "", "date")}</label>
      <select id="rp-g" class="in">${REL_GROUPS.filter(x => x.id !== "self").map(x => `<option value="${x.id}" ${x.id === p.group ? "selected" : ""}>${x.name}</option>`).join("")}</select><input id="rp-r" class="in" list="rp-roles" placeholder="Vai trò (Bố, Mẹ, Bạn thân...)" value="${esc(p.role || "")}"/><datalist id="rp-roles">${REL_GROUPS.flatMap(x => x.roles || []).map(r => `<option>${r}</option>`).join("")}</datalist>
      ${inp("rp-e", "Emoji (nếu không có ảnh)", p.emoji || "")}<textarea id="rp-note" class="in" placeholder="Ghi chú cá nhân" rows="3" style="grid-column:1/-1">${esc(p.notes || "")}</textarea>`, "rlSavePerson"); }
  if (m.t === "event") { const e = R().events.find(x => x.id === m.id) || { type: "meet", date: today() };
    return box(m.id ? "Sửa sự kiện" : "Thêm sự kiện", `<select id="re-t" class="in">${opt({ meet: "Gặp mặt", meal: "Ăn uống cùng nhau" }, e.type)}</select><label class="mute">Ngày${inp("re-d", "", e.date, "date")}</label>${inp("re-n", "Nội dung (vd: cà phê cuối tuần)", e.note || "")}`, "rlSaveEvent"); }
  if (m.t === "help") { const h = R().helps.find(x => x.id === m.id) || { direction: "given", category: "finance", date: today() };
    return box(m.id ? "Sửa giúp đỡ" : "Thêm giúp đỡ", `<select id="rh-dir" class="in">${opt({ given: "Tôi giúp họ", received: "Họ giúp tôi" }, h.direction)}</select><select id="rh-c" class="in">${opt(HELP_CATS, h.category)}</select><label class="mute">Ngày${inp("rh-d", "", h.date, "date")}</label>${inp("rh-a", "Giá trị tiền (VND, nếu có)", h.amount ?? "", "number", 'min="0"')}${inp("rh-n", "Nội dung (vd: cho vay)", h.note || "")}`, "rlSaveHelp"); }
  return "";
}

export function renderRelationships() {
  const U = R().ui;
  return `<div class="rel"><div class="section-header" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap"><div class="muted mute">Kim tự tháp các mối quan hệ trong cuộc đời.</div>
    <div class="form" style="margin:0"><button class="btn ${U.view !== "legacy" ? "on" : ""}" data-a="rlView" data-v="overview">Mối quan hệ</button><button class="btn ${U.view === "legacy" ? "on" : ""}" data-a="rlView" data-v="legacy">Quests &amp; Notes</button></div></div>
    ${U.view === "legacy" ? renderModule("family") : U.view === "person" ? person() : overview()}${modal()}</div>`;
}
