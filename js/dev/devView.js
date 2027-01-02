// DEVELOPMENT CENTER — giao diện. Mọi số liệu đọc từ state.dev (không hardcode); thống kê tính từ dữ liệu thật.
import { state } from "../store.js";
import { esc } from "../views.js";
import { VERSION } from "../version.js";
import { ui, stats, sortedVersions, verType, VSTATUS, ST, ST_VN, PRI, TS, HORIZON, GROUPS } from "./devData.js";

const PRI_RANK = { critical: 0, high: 1, medium: 2, low: 3 }, ST_RANK = { completed: 0, progress: 1, planned: 2, backlog: 3 };
const TYPE = { major: "Major", minor: "Minor", patch: "Patch", init: "Khởi tạo" };
const chip = (c, t) => `<span class="dv-chip ${c}">${esc(t)}</span>`;
const bar = (p, c = "") => `<div class="dv-bar ${c}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const sel = (id, o, val, x = "") => `<select class="in" id="${id}" ${x}>${Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === val ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
const selG = (id, val) => sel(id, Object.fromEntries(GROUPS.map(g => [g, g])), val);
const lab = (t, h, x = "") => `<label class="dv-lab" ${x}><span>${t}</span>${h}</label>`;
const list = a => a.length ? `<ul>${a.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : `<div class="mute">—</div>`;
const act = (...b) => `<div class="f-act">${b.join("")}</div>`;
const lk = (a, id, t, x = "") => `<span ${x} data-a="${a}" data-id="${id}">${t}</span>`;

function sec(key, title, sub, body, btn = "") {
  const open = ui.open[key] !== false;
  return `<section class="dv-sec"><header class="dv-sh" data-a="dvToggle" data-s="${key}"><span class="dv-car">${open ? "▾" : "▸"}</span><h2>${title}</h2><span class="mute dv-subt">${sub}</span><span class="dv-sp"></span>${btn}</header>${open ? `<div class="dv-sb">${body}</div>` : ""}</section>`;
}
const card = (t, v, sub = "") => `<div class="dv-stat"><div class="dv-lbl">${t}</div><div class="dv-val">${v}</div>${sub ? `<div class="dv-sub">${sub}</div>` : ""}</div>`;

function verBlock(x) {
  return `<div class="dv-cols"><div><h4>＋ Tính năng mới (${x.added.length})</h4>${list(x.added)}</div><div><h4>↑ Cải tiến (${x.improved.length})</h4>${list(x.improved)}</div><div><h4>✓ Lỗi đã sửa (${x.fixed.length})</h4>${list(x.fixed)}</div></div>`;
}

function overview(d, s) {
  const st = d.meta.status;
  return `<div class="dv-cards">${card("Hệ thống", esc(d.meta.name))}${card("Version hiện tại", "v" + esc(VERSION))}
    ${card("Trạng thái", `<span class="dv-chip vs-${st}">${VSTATUS[st] || st}</span> ${sel("dv-vs", VSTATUS, st, 'data-dv="vstatus"')}`)}
    ${card("Cập nhật gần nhất", esc(s.latestRelease || "—"), s.editedAt ? `Chỉnh sửa Development Center: ${esc(s.editedAt)}` : "")}
    ${card("Tổng phiên bản đã ghi nhận", s.versions)}${card("Tính năng đã hoàn thành", s.done, `trên ${s.totalItems} hạng mục roadmap`)}</div>
    <div class="dv-ov"><div class="dv-ovh"><b>Tiến độ tổng thể Roadmap</b><b>${s.overall}%</b></div>${bar(s.overall)}
    <div class="dv-legend">${chip("st-completed", `Completed ${s.done}`)}${chip("st-progress", `In Progress ${s.progressN}`)}${chip("st-planned", `Planned ${s.planned}`)}${chip("st-backlog", `Backlog ${s.backlog}`)}</div></div>`;
}

function current(d) {
  const sv = sortedVersions(d), x = d.versions.find(r => r.v === VERSION) || sv[0];
  if (!x) return `<p class="mute">Chưa có phiên bản nào.</p>`;
  const newer = sv[0] && sv[0].v !== x.v ? `<div class="dv-note">Lịch sử có phiên bản cao hơn bản code đang chạy (v${esc(sv[0].v)}).</div>` : "";
  return `<div class="dv-cur"><div class="dv-curh"><span class="dv-bigv">v${esc(x.v)}</span>${chip("ty-" + verType(d, x.v), TYPE[verType(d, x.v)])}<span class="mute">${esc(x.date || "—")}</span></div>
    <div class="dv-title">${esc(x.title)}</div><div class="mute">${esc(x.summary)}</div>${verBlock(x)}${x.milestone ? `<div class="dv-ms">🏁 Cột mốc: ${esc(x.milestone)}</div>` : ""}${newer}</div>`;
}

function changelog(d) {
  const legend = `<div class="dv-legend"><span class="mute">Quy ước version:</span>${chip("ty-major", "Major · đổi lớn cấu trúc")}${chip("ty-minor", "Minor · thêm module/tính năng")}${chip("ty-patch", "Patch · sửa lỗi, tối ưu")}</div>`;
  return legend + `<div class="dv-tlw">${sortedVersions(d).map(x => {
    const open = !!ui.ver[x.id], t = verType(d, x.v);
    return `<div class="dv-tl"><i class="dv-dot ${x.v === VERSION ? "cur" : ""}"></i><div class="dv-card">
      <div class="dv-ch dv-click" data-a="dvVer" data-id="${x.id}"><b>v${esc(x.v)}</b>${chip("ty-" + t, TYPE[t])}${x.v === VERSION ? chip("st-completed", "Hiện tại") : ""}<span class="mute">${esc(x.date || "—")}</span><span class="dv-sp"></span><span class="mute dv-cnt">＋${x.added.length} · ↑${x.improved.length} · ✓${x.fixed.length}</span><span class="dv-car">${open ? "▾" : "▸"}</span></div>
      <div class="dv-title">${esc(x.title)}</div><div class="mute">${esc(x.summary)}</div>
      ${open ? verBlock(x) + (x.milestone ? `<div class="dv-ms">🏁 ${esc(x.milestone)}</div>` : "") + `<div class="dv-foot"><span class="mute">Cập nhật lần cuối: ${esc(x.updatedAt || "—")}</span>${act(lk("dvEditVer", x.id, "Sửa"), lk("dvDelVer", x.id, "Xóa", 'class="x"'))}</div>` : ""}</div></div>`;
  }).join("")}</div>`;
}

function rmItem(x) {
  const dates = `Bắt đầu ${esc(x.start || "—")} · ${x.status === "completed" ? "Hoàn thành" : "Dự kiến xong"} ${esc(x.due || "—")}${x.updatedAt ? ` · cập nhật ${esc(x.updatedAt)}` : ""}`;
  return `<div class="dv-tl st-${x.status}"><i class="dv-dot"></i><div class="dv-card"><div class="dv-ch"><b>${esc(x.title)}</b>${chip("st-" + x.status, ST[x.status])}${chip("pr-" + x.priority, PRI[x.priority])}${chip("gp", x.group)}</div>
    <div class="mute">${esc(x.desc)}</div><div class="dv-meta">${dates}</div>${x.status === "completed" ? "" : `<div class="dv-prow">${bar(x.progress, "st-" + x.status)}<b>${x.progress}%</b></div>`}
    ${act(x.status === "progress" ? lk("dvDoneRm", x.id, "Đánh dấu hoàn thành") : "", lk("dvEditRm", x.id, "Sửa"), lk("dvDelRm", x.id, "Xóa", 'class="x"'))}</div></div>`;
}

function roadmap(d) {
  const f = d.roadmap.filter(x => (!ui.fStatus || x.status === ui.fStatus) && (!ui.fGroup || x.group === ui.fGroup))
    .map((x, i) => ({ x, i })).sort((a, b) => ST_RANK[a.x.status] - ST_RANK[b.x.status] || (a.x.status === "completed" ? String(a.x.due).localeCompare(String(b.x.due)) : PRI_RANK[a.x.priority] - PRI_RANK[b.x.priority]) || a.i - b.i).map(o => o.x);
  const flt = `<div class="dv-filters">${sel("dv-fs", { "": "Mọi trạng thái", ...ST_VN }, ui.fStatus, 'data-dv="fStatus"')}${sel("dv-fg", { "": "Mọi nhóm module", ...Object.fromEntries(GROUPS.map(g => [g, g])) }, ui.fGroup, 'data-dv="fGroup"')}${ui.fStatus || ui.fGroup ? `<button class="btn" data-a="dvClearF">Xóa lọc</button>` : ""}<span class="mute">${f.length}/${d.roadmap.length} hạng mục</span></div>`;
  return flt + (f.length ? `<div class="dv-tlw">${f.map(rmItem).join("")}</div>` : `<p class="mute">Không có hạng mục nào khớp bộ lọc.</p>`);
}

function report(d, s) {
  const by = k => d.roadmap.filter(x => x.status === k), li = (a, fn) => a.length ? `<ul>${a.map(x => `<li>${fn(x)}</li>`).join("")}</ul>` : `<div class="mute">Chưa có.</div>`;
  const fixedList = sortedVersions(d).flatMap(v => v.fixed.map(t => ({ v: v.v, t })));
  return `<div class="dv-cards">${card("Module hoàn thiện", s.modulesDone.length, s.modulesDone.length ? esc(s.modulesDone.join(", ")) : "Chưa có nhóm nào hoàn thiện hết")}${card("Tính năng đã triển khai", s.done, "hạng mục Completed")}${card("Tính năng mới đã ghi nhận", s.added, "trong changelog")}${card("Cải tiến", s.improved)}${card("Lỗi đã xử lý", s.fixed)}${card("Cột mốc", s.milestones.length)}</div>
    <div class="dv-cols dv-three"><div class="dv-blk st-completed"><h4>✅ Đã hoàn thành thực tế (${by("completed").length})</h4>${li(by("completed"), x => `${esc(x.title)} <span class="mute">${esc(x.due)}</span>`)}</div>
    <div class="dv-blk st-progress"><h4>🔧 Đang triển khai (${by("progress").length})</h4>${li(by("progress"), x => `${esc(x.title)} <b>${x.progress}%</b>`)}</div>
    <div class="dv-blk st-planned"><h4>📝 Chỉ mới lên kế hoạch (${by("planned").length + by("backlog").length})</h4>${li([...by("planned"), ...by("backlog")], x => `${esc(x.title)} ${chip("st-" + x.status, ST[x.status])}`)}</div></div>
    <h3 class="dv-h3">🏁 Cột mốc quan trọng</h3>${s.milestones.length ? `<div class="dv-tlw">${s.milestones.map(v => `<div class="dv-tl"><i class="dv-dot cur"></i><div class="dv-card"><div class="dv-ch"><b>${esc(v.milestone)}</b><span class="dv-sp"></span><span class="mute">v${esc(v.v)} · ${esc(v.date || "—")}</span></div></div></div>`).join("")}</div>` : `<p class="mute">Chưa có cột mốc. Thêm ở ô "Cột mốc" khi sửa phiên bản.</p>`}
    <h3 class="dv-h3">🐞 Lỗi đã xử lý</h3>${li(fixedList, x => `${esc(x.t)} <span class="mute">v${esc(x.v)}</span>`)}`;
}

function taskRow(t) {
  return `<div class="dv-task ${t.status === "done" ? "done" : ""}"><span class="dv-ord">${t.order}</span><div class="dv-tb"><div class="dv-ch"><b>${esc(t.title)}</b>${chip("pr-" + t.priority, PRI[t.priority])}${chip("gp", t.group)}</div><div class="mute">${esc(t.desc)}</div>${t.outcome ? `<div class="dv-oc">🎯 ${esc(t.outcome)}</div>` : ""}</div>
    <div class="dv-tr">${sel("tk" + t.id, TS, t.status, `data-dv="tstatus" data-id="${t.id}"`)}${act(lk("dvEditTask", t.id, "Sửa"), lk("dvDelTask", t.id, "Xóa", 'class="x"'))}</div></div>`;
}
const tasks = (d, hz) => { const a = d.tasks.filter(t => t.horizon === hz).sort((x, y) => x.order - y.order || PRI_RANK[x.priority] - PRI_RANK[y.priority]); return `<h3 class="dv-h3">${HORIZON[hz]} <span class="mute">(${a.length})</span></h3>${a.length ? a.map(taskRow).join("") : `<p class="mute">Chưa có công việc.</p>`}`; };

function modal() {
  const m = ui.modal, d = state.dev; if (!m) return "";
  const box = (title, body, ok) => `<div class="f-modal" data-a="dvClose"><div class="f-mbox dv-mbox" data-a="noop"><h3>${title}</h3><div class="dv-form">${body}</div><div class="form" style="margin-top:12px"><button class="btn pri" data-a="${ok}" data-id="${m.id || ""}">Lưu</button><button class="btn" data-a="dvClose">Hủy</button></div></div></div>`;
  const inp = (id, v = "", ty = "text", x = "") => `<input class="in" id="${id}" type="${ty}" value="${esc(v)}" ${x}/>`, ta = (id, v = "", r = 3) => `<textarea class="in" id="${id}" rows="${r}">${esc(v)}</textarea>`;
  if (m.t === "ver") { const x = d.versions.find(r => r.id === m.id) || { added: [], improved: [], fixed: [] };
    return box(m.id ? "Sửa phiên bản" : "Thêm phiên bản", `${lab("Version (MAJOR.MINOR.PATCH)", inp("dv-v", x.v || "", "text", 'placeholder="vd 2.11.0"'))}${lab("Ngày cập nhật (để trống = hôm nay)", inp("dv-d", x.date || "", "date"))}${lab("Tên bản cập nhật", inp("dv-t", x.title || ""), 'class="dv-wide"')}${lab("Mô tả ngắn", inp("dv-s", x.summary || ""), 'class="dv-wide"')}
      ${lab("Tính năng mới (mỗi dòng một mục)", ta("dv-a", x.added.join("\n")), 'class="dv-wide"')}${lab("Tính năng cải tiến (mỗi dòng một mục)", ta("dv-i", x.improved.join("\n")), 'class="dv-wide"')}${lab("Lỗi đã sửa (mỗi dòng một mục)", ta("dv-f", x.fixed.join("\n")), 'class="dv-wide"')}${lab("Cột mốc (tuỳ chọn)", inp("dv-m", x.milestone || ""), 'class="dv-wide"')}`, "dvSaveVer"); }
  if (m.t === "rm") { const x = d.roadmap.find(r => r.id === m.id) || { status: "planned", priority: "medium", group: "Finance", progress: 0 };
    return box(m.id ? "Sửa hạng mục roadmap" : "Thêm hạng mục roadmap", `${lab("Tên module / tính năng", inp("dv-t", x.title || ""), 'class="dv-wide"')}${lab("Mô tả mục tiêu", ta("dv-ds", x.desc || ""), 'class="dv-wide"')}${lab("Nhóm module", selG("dv-g", x.group))}${lab("Trạng thái", sel("dv-st", ST_VN, x.status))}${lab("Mức ưu tiên", sel("dv-p", PRI, x.priority))}${lab("Tiến độ (%)", inp("dv-pg", x.progress, "number", 'min="0" max="100" step="1"'))}${lab("Ngày bắt đầu", inp("dv-s1", x.start || "", "date"))}${lab("Ngày hoàn thành / dự kiến", inp("dv-s2", x.due || "", "date"))}
      <div class="dv-note dv-wide">Completed luôn là 100%. Planned/Backlog luôn 0%. Chỉ chọn Completed khi tính năng đã thực sự được triển khai.</div>`, "dvSaveRm"); }
  const x = d.tasks.find(r => r.id === m.id) || { priority: "medium", group: "Finance", horizon: m.h || "next", status: "todo", order: Math.max(0, ...d.tasks.map(t => t.order)) + 1 };
  return box(m.id ? "Sửa công việc" : "Thêm công việc", `${lab("Tên công việc", inp("dv-t", x.title || ""), 'class="dv-wide"')}${lab("Mô tả", ta("dv-ds", x.desc || ""), 'class="dv-wide"')}${lab("Kết quả mong muốn", ta("dv-oc", x.outcome || "", 2), 'class="dv-wide"')}${lab("Module liên quan", selG("dv-g", x.group))}${lab("Mức ưu tiên", sel("dv-p", PRI, x.priority))}${lab("Giai đoạn", sel("dv-h", HORIZON, x.horizon))}${lab("Trạng thái", sel("dv-st", TS, x.status))}${lab("Thứ tự triển khai", inp("dv-o", x.order, "number", 'min="1" step="1"'))}`, "dvSaveTask");
}

export function renderDev() {
  const d = state.dev, s = stats(d), light = document.documentElement.dataset.theme === "light";
  const add = (a, t, x = "") => `<button class="btn pri dv-add" data-a="${a}" ${x}>${t}</button>`;
  return `<div class="dv" data-theme="${light ? "light" : "dark"}"><div class="dv-head"><div><h1>🛠 Development</h1><div class="mute">Trung tâm theo dõi quá trình phát triển LifeOS — dữ liệu lưu trong trình duyệt, sao lưu cùng Xuất JSON.</div></div><button class="btn" data-a="finTheme">${light ? "☾ Dark" : "☀ Light"}</button></div>
    ${sec("ov", "1 · LifeOS Development Overview", "", overview(d, s))}
    ${sec("cur", "2 · Current Version", `v${esc(VERSION)}`, current(d))}
    ${sec("log", "3 · Changelog Timeline", `${s.versions} phiên bản`, changelog(d), add("dvAddVer", "＋ Phiên bản"))}
    ${sec("prog", "4 · Development Progress", `${s.done} hoàn thành · ${s.progressN} đang làm · ${s.planned} kế hoạch · ${s.backlog} backlog`, roadmap(d), add("dvAddRm", "＋ Hạng mục"))}
    ${sec("rep", "5 · Completed Milestones & Report", "", report(d, s))}
    ${sec("next", "6 · Upcoming Roadmap", `${s.tasksOpen} việc chưa xong · ${s.tasksDone} xong`, `<div class="dv-ov"><div class="dv-ovh"><b>Tiến độ tổng thể Roadmap</b><b>${s.overall}%</b></div>${bar(s.overall)}<div class="mute dv-sub">Trung bình % tiến độ của ${s.totalItems - s.backlog} hạng mục (không tính Backlog).</div></div>${tasks(d, "next")}${tasks(d, "upcoming")}`, add("dvAddTask", "＋ Công việc", 'data-h="next"'))}
    ${sec("future", "7 · Future Vision", "", tasks(d, "future"), add("dvAddTask", "＋ Định hướng", 'data-h="future"'))}
    ${modal()}</div>`;
}
