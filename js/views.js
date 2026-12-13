import { MODULES, EXP_PER_LEVEL, EXP_PER_MOD_LEVEL } from "./data.js";
import { state, charLevel, charExp, modLevel, questsDone, attrs, badges } from "./store.js";

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const bar = p => `<div class="bar"><i style="width:${Math.min(100, p)}%"></i></div>`;
const del = (k, i, m = "") => `<span class="x" data-a="del" data-k="${k}" data-i="${i}" data-m="${m}">xóa</span>`;
const form = (inner, a, m = "") => `<div class="form">${inner}<button class="btn pri" data-a="${a}" data-m="${m}">Thêm</button></div>`;

export function renderCharacter() {
  const c = state.character, lv = charLevel(), ex = charExp();
  const b = badges(), got = b.filter(x => x.got);
  return `
  <h1>CHARACTER — Nhân vật</h1><div class="mute">Trung tâm tổng hợp dữ liệu của toàn bộ hệ thống.</div>
  <div class="stage">
    <div class="figure">
      <div class="fallback">${esc(c.avatar)}</div>
      ${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" onerror="this.remove()"/>` : ""}
      <div class="fcap"><div class="ring"><b>${lv}</b><small>LVL</small></div><div><b style="font-size:18px">${esc(c.name)}</b><div class="mute">${esc(c.className)}</div></div></div>
    </div>
    <div>
      <div class="panel" style="margin-top:0"><h3>Character Profile</h3>
        <div class="li"><span class="mute">Class</span><b>${esc(c.className)}</b></div>
        <div class="li"><span class="mute">Chapter</span><b>${esc(c.chapter)}</b></div>
        <div class="li"><span class="mute">Level</span><b>${lv}</b></div>
        <div class="mute" style="display:flex;justify-content:space-between;margin-top:10px"><span>EXP</span><span>${ex}/${EXP_PER_LEVEL} · Tổng ${c.totalExp}</span></div>${bar(ex / EXP_PER_LEVEL * 100)}
      </div>
      <div class="panel"><h3>Attributes</h3>
        ${attrs().map(a => `<div class="row"><span>${a.name} <span class="mute">${a.vn}</span></span>${bar(a.value * 10)}<span class="mute">${a.value}</span></div>`).join("")}
        <p class="mute" style="margin-top:10px">Mỗi chỉ số = tổng Level các module liên quan (${EXP_PER_MOD_LEVEL} EXP/level module).</p>
      </div>
    </div>
  </div>
  <div class="grid">
    <div class="panel"><h3>Achievements (${got.length}/${b.length})</h3>
      ${b.map(x => `<div class="li ${x.got ? "" : "lock"}"><span>${x.got ? "🏆" : "🔒"} ${x.name} <span class="mute">${x.desc}</span></span></div>`).join("")}
    </div>
    <div class="panel"><h3>Skills</h3>
      ${c.skills.map((s, i) => `<div class="li"><span>${esc(s.name)}</span><span><span class="badge">${esc(s.level)}</span> ${del("skills", i)}</span></div>`).join("") || `<p class="mute">Chưa có kỹ năng.</p>`}
      ${form(`<input id="sk-n" class="in" placeholder="Kỹ năng (vd: Shopdrawing)"/><input id="sk-l" class="in" placeholder="Cấp (vd: Lv.3)" style="max-width:100px"/>`, "addSkill")}
    </div>
    <div class="panel"><h3>Equipment</h3>
      ${c.equipment.map((s, i) => `<div class="li"><span><span class="mute">${esc(s.slot)}:</span> ${esc(s.name)}</span>${del("equipment", i)}</div>`).join("") || `<p class="mute">Chưa có trang bị (laptop, công cụ, phần mềm...).</p>`}
      ${form(`<input id="eq-s" class="in" placeholder="Vị trí (vd: Công cụ)" style="max-width:130px"/><input id="eq-n" class="in" placeholder="Tên trang bị"/>`, "addGear")}
    </div>
  </div>
  <div class="grid">
    <div class="panel"><h3>Lịch sử phát triển</h3>
      ${state.history.slice(0, 15).map(h => `<div class="li"><span><span class="mute">${esc(h.date)}</span> ${esc(h.text)}</span>${h.exp ? `<span class="badge">+${h.exp} EXP</span>` : ""}</div>`).join("") || `<p class="mute">Hoàn thành quest để ghi lịch sử.</p>`}
    </div>
    <div class="panel"><h3>Hồ sơ</h3>
      <div class="form" style="margin-top:0">
        <input id="p-n" class="in" value="${esc(c.name)}" placeholder="Tên"/><input id="p-c" class="in" value="${esc(c.className)}" placeholder="Class"/>
        <input id="p-h" class="in" value="${esc(c.chapter)}" placeholder="Chapter"/><input id="p-a" class="in" value="${esc(c.avatar)}" placeholder="Emoji dự phòng" style="max-width:110px"/><input id="p-i" class="in" value="${esc(c.image || "")}" placeholder="Đường dẫn ảnh (vd: ./img/character.jpg)"/>
        <button class="btn pri" data-a="saveProfile">Lưu</button>
      </div>
    </div>
  </div>`;
}

export function renderModule(id) {
  const m = MODULES.find(x => x.id === id), d = state.modules[id], lv = modLevel(id), ex = d.exp % EXP_PER_MOD_LEVEL;
  const tabs = ["Quests", "Notes", "Links"];
  let body = "";
  if (state.tab === "Quests") body = d.quests.map((q, i) => `<div class="li"><label><input type="checkbox" ${q.done ? "checked" : ""} data-a="toggle" data-m="${id}" data-i="${i}"/> <span class="${q.done ? "done" : ""}">${esc(q.title)}</span></label><span><span class="badge">+${q.exp} EXP</span> ${del("quests", i, id)}</span></div>`).join("") || `<p class="mute">Chưa có quest.</p>`;
  if (state.tab === "Quests") body += form(`<input id="q-t" class="in" placeholder="Nhiệm vụ mới..."/><input id="q-e" class="in" type="number" value="10" min="1" style="max-width:90px"/>`, "addQuest", id);
  if (state.tab === "Notes") body = d.notes.map((n, i) => `<div class="li"><span><span class="mute">${esc(n.date)}</span> ${esc(n.text)}</span>${del("notes", i, id)}</div>`).join("") || `<p class="mute">Chưa có ghi chú.</p>`;
  if (state.tab === "Notes") body += form(`<input id="n-t" class="in" placeholder="Ghi chú / bài học..."/>`, "addNote", id);
  if (state.tab === "Links") body = d.links.map((l, i) => `<div class="li"><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.title)} ↗</a>${del("links", i, id)}</div>`).join("") || `<p class="mute">Chưa có link (Sheet, Drive, tài liệu...).</p>`;
  if (state.tab === "Links") body += form(`<input id="l-t" class="in" placeholder="Tên"/><input id="l-u" class="in" placeholder="https://..."/>`, "addLink", id);
  return `
  <h1>${m.icon} ${m.name.toUpperCase()} — ${m.vn}</h1><div class="mute">${m.desc}</div>
  <div class="panel"><div style="display:flex;justify-content:space-between;align-items:center"><span class="lv" style="font-size:22px">Level ${lv}</span><span class="badge">Chi tiết: Phase ${m.phase}</span></div>
    <div class="mute" style="margin:6px 0">EXP ${ex}/${EXP_PER_MOD_LEVEL}</div>${bar(ex / EXP_PER_MOD_LEVEL * 100)}
    <p class="mute" style="margin-top:10px">Đây là bộ khung. Các chức năng chuyên sâu của ${m.name} sẽ được xây ở Phase ${m.phase}.</p></div>
  <div class="tabs">${tabs.map(t => `<button class="btn ${state.tab === t ? "on" : ""}" data-a="tab" data-t="${t}">${t}</button>`).join("")}</div>
  <div class="panel">${body}</div>`;
}

export function renderAchievement() {
  const b = badges();
  return `<h1>🏆 ACHIEVEMENT — Thành tựu</h1><div class="mute">${b.filter(x => x.got).length}/${b.length} huy hiệu · ${questsDone()} quest đã hoàn thành</div>
  <div class="grid" style="margin-top:14px">${b.map(x => `<div class="panel ${x.got ? "" : "lock"}" style="margin:0"><h3>${x.got ? "🏆" : "🔒"} ${x.name}</h3><div class="mute">${x.desc}</div></div>`).join("")}</div>`;
}

export function renderDashboard() {
  const c = state.character, ex = charExp();
  return `<h1>DASHBOARD — Tổng quan</h1><div class="mute">${esc(c.name)} · Level ${charLevel()} · ${esc(c.chapter)}</div>
  <div class="panel" data-a="nav" data-n="character" style="cursor:pointer"><div class="mute" style="display:flex;justify-content:space-between"><span>EXP ${ex}/${EXP_PER_LEVEL}</span><span>Xem Character ›</span></div>${bar(ex / EXP_PER_LEVEL * 100)}</div>
  <div class="grid" style="margin-top:14px">${MODULES.map(m => { const d = state.modules[m.id], p = d.quests.filter(q => !q.done).length;
    return `<div class="panel cardm" style="margin:0" data-a="nav" data-n="${m.id}"><h3>${m.icon} ${m.name} <span class="mute">${m.vn}</span></h3><div class="mute">Level ${modLevel(m.id)} · ${p} quest đang chờ</div></div>`; }).join("")}</div>`;
}
