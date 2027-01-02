import { MODULES, EXP_PER_LEVEL, EXP_PER_MOD_LEVEL, ATTRS, POWER, STATUS, RANKS } from "./data.js";
import { state, charLevel, charExp, modLevel, questsDone, attrs, badges, rank, status, power, achPoints, streak, todayExp, expEvents } from "./store.js";
import { renderGoalsPlanner } from "./goals/goalsView.js";
import { eventText } from "./game/expData.js";
import { tier, SLOTS } from "./game/rewards.js";
import { gearPanel, rewardTrack, levelUpBanner } from "./game/rewardsView.js";
import { RPG_PAGES } from "./ui/rpgStats.js";
import { renderHealth } from "./health/healthView.js";

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const bar = p => `<div class="bar"><i style="width:${Math.min(100, p)}%"></i></div>`;
const del = (k, i, m = "") => `<span class="x" data-a="del" data-k="${k}" data-i="${i}" data-m="${m}">xóa</span>`;
const uniq = a => a.filter((x, i) => x && a.indexOf(x) === i);
const charImgs = c => uniq([c.image, c.fallbackImageUrl]);
function charMedia(c) {
  const imgs = charImgs(c), alt = esc(c.name);
  if (c.videoUrl) return `<video src="${esc(c.videoUrl)}" data-fb="${esc(imgs.join("|"))}" data-alt="${alt}" aria-label="${alt}" autoplay loop muted playsinline preload="metadata" disablepictureinpicture></video>`;
  return imgs.length ? `<img src="${esc(imgs[0])}" alt="${alt}" data-fb="${esc(imgs.slice(1).join("|"))}"/>` : "";
}
document.addEventListener("error", e => {
  const el = e.target;
  if (!(el instanceof HTMLImageElement || el instanceof HTMLVideoElement) || el.dataset.fb === undefined) return;
  const rest = el.dataset.fb ? el.dataset.fb.split("|") : [], next = rest.shift();
  if (next) { const im = new Image(); im.alt = el.dataset.alt || el.alt || ""; im.dataset.fb = rest.join("|"); if (el.dataset.emoji) im.dataset.emoji = el.dataset.emoji; im.src = next; el.replaceWith(im); return; }
  const fb = el.parentElement && el.parentElement.querySelector(".fallback");
  if (fb) { fb.hidden = false; el.remove(); } else if (el.dataset.emoji) el.replaceWith(document.createTextNode(el.dataset.emoji)); else el.remove();
}, true);
document.addEventListener("loadedmetadata", e => {
  const v = e.target;
  if (!(v instanceof HTMLVideoElement) || v.dataset.fb === undefined) return;
  v.muted = true;
  const p = v.play(); if (p) p.catch(err => { if (err && err.name === "NotAllowedError") v.dispatchEvent(new Event("error")); });
}, true);

const form = (inner, a, m = "") => `<div class="form">${inner}<button class="btn pri" data-a="${a}" data-m="${m}">Thêm</button></div>`;

export function renderCharacter() {
  const c = state.character, lv = charLevel(), ex = charExp(), b = badges(), got = b.filter(x => x.got);
  const rk = rank(), st = status(), A = attrs(), P = Math.round(st.prog * 100);
  const log = expEvents().filter(h => h.date).slice(0, 15), eq = c.equipment.map((e, i) => ({ ...e, i }));
  const it = e => `<div class="li"><span>${esc(e.name)}</span>${del("equipment", e.i)}</div>`;
  const stat = (label, val, r, cls) => `<div class="srow"><span>${label}</span><b>${val}</b></div><div class="bar ${cls}"><i style="width:${Math.round(r * 100)}%"></i></div>`;
  return `
  <h1>CHARACTER — Nhân vật</h1><div class="mute">Mọi chỉ số được tính từ dữ liệu thật của các module (xem "Cách tính" bên dưới).</div>
  <div style="margin-top:14px">${levelUpBanner(lv)}${gearPanel(lv)}</div>
  <div class="stage">
    <div class="col">
      <div class="panel"><h3>Hero Profile</h3>
        <div class="ring big"><b>${lv}</b><small>LVL</small></div>
        <h2 style="margin-top:8px">${esc(c.name)}</h2>
        <div class="mute">Rank <b style="color:var(--gold2)">${rk.rank}</b> · ${rk.title} · ${esc(c.className)}</div>
        <div class="mute" style="display:flex;justify-content:space-between;margin-top:12px"><span>EXP</span><span>${ex}/${EXP_PER_LEVEL}</span></div>${bar(ex / EXP_PER_LEVEL * 100)}
        <div class="power"><span class="mute">POWER</span><b>${power()}</b></div>
      </div>
      <div class="panel"><h3>Status</h3>
        ${stat("❤ HP", st.hp, st.hpR, "hp")}${stat("✦ MP", st.mp, st.mpR, "mp")}${stat("Tiến độ tổng", P + "%", st.prog, "")}
        <div class="srow" style="margin-top:12px"><span>🏆 Điểm thành tựu</span><b>${achPoints()}</b></div>
      </div>
    </div>
    <div class="art gt${tier(lv)}">
      <div class="fallback"${c.videoUrl || charImgs(c).length ? " hidden" : ""}>${esc(c.avatar)}</div>
      ${charMedia(c)}
      <div class="fcap"><div class="ring"><b>${lv}</b><small>LVL</small></div><div><b style="font-size:20px;font-family:Georgia,serif">${esc(c.name)}</b><div class="mute">${esc(c.chapter)}</div></div></div>
    </div>
    <div class="col">
      <div class="panel"><h3>Attributes</h3>
        ${A.map(a => `<div class="arow"><span><span class="chip">${a.key}</span> ${a.name}</span>${bar(a.value * 5)}<b>${a.value}</b></div>`).join("")}
      </div>
      <div class="panel"><h3>Đồ tự thêm</h3>
        ${eq.map(e => `<div class="li"><span>${esc(e.name)} <span class="mute">${esc(SLOTS.find(s => s[0] === e.slot)?.[1] || e.slot || "")}</span></span>${del("equipment", e.i)}</div>`).join("") || `<p class="mute">Ghi đồ ngoài đời của bạn ở đây.</p>`}
        ${form(`<select id="eq-s" class="in" style="max-width:110px">${SLOTS.map(([s, l]) => `<option value="${s}">${l}</option>`).join("")}</select><input id="eq-n" class="in" placeholder="Tên trang bị"/>`, "addGear")}
      </div>
      <div class="panel"><h3>Skills</h3>
        ${c.skills.map((s, i) => `<div class="li"><span>${esc(s.name)}</span><span><span class="badge">${esc(s.level)}</span> ${del("skills", i)}</span></div>`).join("") || `<p class="mute">Chưa có kỹ năng.</p>`}
        ${form(`<input id="sk-n" class="in" placeholder="Kỹ năng"/><input id="sk-l" class="in" placeholder="Lv.1" style="max-width:80px"/>`, "addSkill")}
      </div>
    </div>
  </div>
  <div class="panel"><h3>Lộ trình phần thưởng</h3>${rewardTrack(lv)}</div>
  <div class="grid">
    <div class="panel"><h3>Achievements (${got.length}/${b.length})</h3>
      ${[...got.slice(-3), ...nearest(b)].slice(0, 6).map(x => `<div class="li ${x.got ? "" : "lock"}"><span>${x.got ? "🏆" : "🔒"} ${x.name} <span class="mute">${x.desc}${x.got ? "" : ` · ${x.count}/${x.n}`}</span></span><span class="badge">+${x.pts}</span></div>`).join("")}
      <a class="ds-more" data-a="nav" data-n="achievement" style="display:inline-block;margin-top:10px;cursor:pointer">Xem tất cả</a>
    </div>
    <div class="panel"><h3>Lịch sử phát triển</h3>
      ${log.map(h => `<div class="li"><span><span class="mute">${esc(h.date)}</span> ${esc(eventText(h))}</span><span class="badge">+${h.exp} EXP</span></div>`).join("") || `<p class="mute">Ghi một việc ở bất kỳ mục nào để có lịch sử.</p>`}
    </div>
  </div>
  <div class="panel"><h3>Hồ sơ &amp; ảnh nhân vật</h3>
    <div class="form" style="margin-top:0">
      <input id="p-n" class="in" value="${esc(c.name)}" placeholder="Tên"/><input id="p-c" class="in" value="${esc(c.className)}" placeholder="Class"/>
      <input id="p-h" class="in" value="${esc(c.chapter)}" placeholder="Chapter"/><input id="p-a" class="in" value="${esc(c.avatar)}" placeholder="Emoji dự phòng" style="max-width:110px"/>
      <input id="p-v" class="in" value="${esc(c.videoUrl || "")}" placeholder="Đường dẫn video WebM (vd: ./assets/characters/girl.webm)"/>
      <input id="p-i" class="in" value="${esc(c.image || "")}" placeholder="Đường dẫn ảnh PNG (vd: ./assets/characters/girl.png)"/>
      <button class="btn pri" data-a="saveProfile">Lưu</button>
    </div>
  </div>
  <details class="panel"><summary style="cursor:pointer;color:var(--gold)">Cách tính (chỉnh trong js/data.js)</summary>
    <div class="mute" style="line-height:1.8;margin-top:8px">
      Level nhân vật = tổng EXP ÷ ${EXP_PER_LEVEL} · Level module = EXP module ÷ ${EXP_PER_MOD_LEVEL} · Quest hoàn thành cộng EXP cho module và nhân vật.<br>
      Hoạt động đã ghi ở các mục cũng được EXP (bảng điểm ở "Cách nhận EXP" trên Dashboard), cộng thêm EXP từ rương.<br>
      ${ATTRS.map(a => `<b>${a.key}</b> = ${Object.entries(a.from).map(([m, w]) => `${m}×${w}`).join(" + ")} (Level module)`).join("<br>")}<br>
      Power = Level×${POWER.perLevel} + tổng Attributes×${POWER.perAttr} + Điểm thành tựu×${POWER.perAchievementPt}<br>
      HP = ${STATUS.hpBase} + ${STATUS.hpPerVit}×VIT (thanh = % quest xong của ${STATUS.hpMods.join(", ")}) · MP = ${STATUS.mpBase} + ${STATUS.mpPerInt}×INT (thanh = % quest xong của ${STATUS.mpMods.join(", ")})<br>
      Rank: ${RANKS.map(r => `Lv${r.min}+ ${r.rank} ${r.title}`).join(" · ")}
    </div>
  </details>`;
}

export function renderModule(id, bare) {
  const m = MODULES.find(x => x.id === id), d = state.modules[id], lv = modLevel(id), ex = d.exp % EXP_PER_MOD_LEVEL;
  const tabs = ["Quests", "Notes", "Links"];
  let body = "";
  if (state.tab === "Quests") body = d.quests.map((q, i) => `<div class="li"><label><input type="checkbox" ${q.done ? "checked" : ""} data-a="toggle" data-m="${id}" data-i="${i}"/> <span class="${q.done ? "done" : ""}">${esc(q.title)}</span></label><span><span class="badge">+${q.exp} EXP</span> ${del("quests", i, id)}</span></div>`).join("") || `<p class="mute">Chưa có quest.</p>`;
  if (state.tab === "Quests") body += form(`<input id="q-t" class="in" placeholder="Nhiệm vụ mới..."/><input id="q-e" class="in" type="number" value="10" min="1" style="max-width:90px"/>`, "addQuest", id);
  if (state.tab === "Notes") body = d.notes.map((n, i) => `<div class="li"><span><span class="mute">${esc(n.date)}</span> ${esc(n.text)}</span>${del("notes", i, id)}</div>`).join("") || `<p class="mute">Chưa có ghi chú.</p>`;
  if (state.tab === "Notes") body += form(`<input id="n-t" class="in" placeholder="Ghi chú / bài học..."/>`, "addNote", id);
  if (state.tab === "Links") body = d.links.map((l, i) => `<div class="li"><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.title)} ↗</a>${del("links", i, id)}</div>`).join("") || `<p class="mute">Chưa có link (Sheet, Drive, tài liệu...).</p>`;
  if (state.tab === "Links") body += form(`<input id="l-t" class="in" placeholder="Tên"/><input id="l-u" class="in" placeholder="https://..."/>`, "addLink", id);
  if (bare) return `<div class="tabs">${tabs.map(t => `<button class="btn ${state.tab === t ? "on" : ""}" data-a="tab" data-t="${t}">${t}</button>`).join("")}</div><div class="panel">${body}</div>`;
  const isGoalsPlanner = id === "goals" && state.goalsPlanner?.ui?.viewMode !== "classic";
  const extraGoals = id === "goals" ? renderGoalsPlanner() : "";
  const health = id === "health" ? renderHealth() : "";
  const head = RPG_PAGES.includes(id) ? "" : `<h1>${m.icon} ${m.name.toUpperCase()} — ${m.vn}</h1><div class="mute">${m.desc}</div>
  <div class="panel"><div style="display:flex;justify-content:space-between;align-items:center"><span class="lv" style="font-size:22px">Level ${lv}</span><span class="badge">Chi tiết: Phase ${m.phase}</span></div>
    <div class="mute" style="margin:6px 0">EXP ${ex}/${EXP_PER_MOD_LEVEL}</div>${bar(ex / EXP_PER_MOD_LEVEL * 100)}
    <p class="mute" style="margin-top:10px">Đây là bộ khung. Các chức năng chuyên sâu của ${m.name} sẽ được xây ở Phase ${m.phase}.</p></div>`;
  return `
  ${head}
  ${health}
  ${id === "goals" ? (extraGoals + (isGoalsPlanner ? "" : `<div class="tabs">${tabs.map(t => `<button class="btn ${state.tab === t ? "on" : ""}" data-a="tab" data-t="${t}">${t}</button>`).join("")}</div><div class="panel">${body}</div>`)) : `<div class="tabs">${tabs.map(t => `<button class="btn ${state.tab === t ? "on" : ""}" data-a="tab" data-t="${t}">${t}</button>`).join("")}</div>
  <div class="panel">${body}</div>`}`;
}

// huy hiệu chưa đạt, gần xong nhất đứng đầu
const nearest = list => list.filter(x => !x.got).sort((a, b) => b.count / b.n - a.count / a.n);

export function renderAchievement() {
  const b = badges(), got = b.filter(x => x.got);
  const card = x => `<div class="panel" style="margin:0"><h3>${x.got ? "🏆" : "🔒"} ${x.name}</h3><div class="mute">${x.desc} · +${x.pts} điểm</div><div class="bar ach-bar" role="progressbar" aria-valuenow="${x.count}" aria-valuemax="${x.n}"><i style="width:${x.count / x.n * 100}%"></i></div><span class="arc-badge ${x.got ? "ok" : ""}">${x.got ? "Đã đạt" : `${x.count}/${x.n}`}</span></div>`;
  const group = (title, list) => list.length ? `<h3 style="margin-top:18px">${title} (${list.length})</h3><div class="grid">${list.map(card).join("")}</div>` : "";
  return `<h1>🏆 ACHIEVEMENT — Thành tựu</h1><div class="mute">${got.length}/${b.length} huy hiệu · ${achPoints()} điểm · ${questsDone()} quest đã hoàn thành</div>
  ${group("Đang theo đuổi", nearest(b))}${group("Đã đạt", got)}`;
}

export function renderDashboard() {
  const c = state.character, lv = charLevel(), ex = charExp(), rk = rank(), st = status(), pc = r => Math.round(r * 100);
  const all = MODULES.flatMap(m => state.modules[m.id].quests.map((q, i) => ({ q, i, m })).filter(x => !x.q.done));
  const mods = MODULES.filter(m => !["character", "achievement"].includes(m.id));
  const vit = (l, v, r, cls) => `<div class="vit"><div class="srow"><span>${l}</span><b>${v}</b></div><div class="bar ${cls}"><i style="width:${pc(r)}%"></i></div></div>`;
  const kpi = (l, v) => `<div class="kpi"><small>${l}</small><b>${v}</b></div>`;
  return `<div class="dash">
  <div class="panel hero2 sky-hero">
    <div id="sky-bg-slot"></div><div id="sky-info-slot"></div>
    <div class="av" data-a="nav" data-n="character">${c.image ? `<img src="${esc(c.image)}" alt="" data-fb="${esc(c.fallbackImageUrl || "")}" data-emoji="${esc(c.avatar)}"/>` : esc(c.avatar)}<span class="lvb">${lv}</span></div>
    <div style="flex:1;min-width:230px">
      <h1 style="margin:0">${esc(c.name)} <span class="rk">${rk.title}</span></h1>
      <div class="mute">Rank ${rk.rank} · ${esc(c.className)} · ${esc(c.chapter)}</div>
      <div class="mute" style="display:flex;justify-content:space-between;margin-top:14px"><span>TIẾN TRÌNH LEVEL</span><span>${ex}/${EXP_PER_LEVEL} EXP</span></div>${bar(ex / EXP_PER_LEVEL * 100)}
    </div>
    <div class="kpis">${kpi("POWER", power())}${kpi("STREAK", streak() + " ngày")}${kpi("KỶ LUẬT", pc(st.prog) + "%")}${kpi("THÀNH TỰU", achPoints() + " pts")}</div>
  </div>
  <div class="panel vitals">${vit("❤ HP", st.hp, st.hpR, "hp")}${vit("✦ MP", st.mp, st.mpR, "mp")}${vit("Tiến độ tổng", pc(st.prog) + "%", st.prog, "")}${vit("Quest đang chờ", all.length, all.length ? Math.min(1, all.length / 20) : 0, "mp")}</div>
  <div class="two">
    <div class="col">
      <div class="panel"><h3>Ghi nhanh</h3>
        <div class="form" style="margin-top:0"><input id="qc-t" class="in" placeholder="Việc cần làm hoặc ghi chú..."/>
          <select id="qc-m" class="in" style="max-width:150px">${mods.map(m => `<option value="${m.id}">${m.name}</option>`).join("")}</select></div>
        <div class="form"><button class="btn pri" data-a="quick" data-k="quest">+ Quest</button><button class="btn" data-a="quick" data-k="note">+ Ghi chú</button><button class="btn" data-a="quick" data-k="journal">+ Nhật ký</button></div>
      </div>
      <div class="panel"><h3>Active Campaigns (${all.length})</h3>
        ${all.slice(0, 6).map(x => `<div class="li"><label><input type="checkbox" data-a="toggle" data-m="${x.m.id}" data-i="${x.i}"/> ${esc(x.q.title)} <span class="mute">${x.m.icon} ${x.m.name}</span></label><span class="badge">+${x.q.exp}</span></div>`).join("") || `<p class="mute">Chưa có quest nào. Thêm ở ô "Ghi nhanh" để bắt đầu.</p>`}
      </div>
    </div>
    <div class="col">
      <div class="panel"><h3>Hôm nay</h3>
        <div class="srow"><span>EXP hôm nay</span><b>+${todayExp()}</b></div><div class="srow"><span>Quest đã xong (tổng)</span><b>${questsDone()}</b></div><div class="srow"><span>Streak</span><b>${streak()} ngày</b></div>
      </div>
      <div class="panel"><h3>Gần đây</h3>
        ${state.history.slice(0, 5).map(h => `<div class="li"><span><span class="mute">${esc(h.date)}</span> ${esc(h.text)}</span></div>`).join("") || `<p class="mute">Chưa có hoạt động.</p>`}
      </div>
    </div>
  </div>
  <h3 style="margin-top:20px">Life OS</h3>
  <div class="grid">${mods.map(m => { const d = state.modules[m.id], p = d.quests.filter(q => !q.done).length;
    return `<div class="panel cardm" style="margin:0" data-a="nav" data-n="${m.id}"><h3>${m.icon} ${m.name} <span class="mute">${m.vn}</span></h3><div class="mute">Level ${modLevel(m.id)} · ${p} quest chờ</div></div>`; }).join("")}</div>
  </div>`;
}
