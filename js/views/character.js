import { state } from "../store.js";

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
function stat(id) {
  const d = state.itemsData[id] || {};
  const q = d.quests || [];
  return {
    done: q.filter(x => x.done).length,
    total: q.length,
    skills: (d.skills || []).length,
    ach: (d.achievements || []).filter(a => a.unlocked).length
  };
}

export function renderCharacter() {
  const c = state.character;
  const expPct = Math.min(100, pct(c.exp, c.expMax));
  const attrs = state.modules.filter(m => m.group === "stat");
  const mods = state.modules.filter(m => m.group === "module");
  const bar = (p) => `<div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div>`;
  const totalAch = state.modules.reduce((n, m) => n + stat(m.id).ach, 0);

  return `
    <div class="section-header"><div>
      <div class="page-title">CHARACTER — Hồ sơ nhân vật</div>
      <div class="muted">Tổng hợp từ dữ liệu thật của toàn bộ lĩnh vực.</div>
    </div></div>
    <div class="char-grid">
      <div class="panel">
        <h3>${c.name}</h3>
        <p class="muted" style="margin:6px 0;">Class: <b>${c.className}</b> · Chapter: <b>${c.chapter}</b></p>
        <div style="font-size:28px; color:var(--gold); font-weight:800;">Level ${c.level}</div>
        <div class="exp-label" style="margin-top:8px;"><span>EXP</span><span>${c.exp}/${c.expMax} (${expPct}%)</span></div>
        ${bar(expPct)}
        <p class="muted" style="margin-top:10px;">Thành tựu đã mở khóa: <b>${totalAch}</b></p>
      </div>
      <div class="panel">
        <h3>Attributes (Chỉ số)</h3>
        ${attrs.map(m => { const s = stat(m.id); return `
          <div class="attr-row">
            <span>${m.icon} ${m.name}</span>${bar(pct(s.done, s.total))}
            <span class="muted">${s.done}/${s.total} quest · ${s.skills} skill</span>
          </div>`; }).join("")}
      </div>
    </div>
    <div class="panel">
      <h3>Tiến độ các lĩnh vực</h3>
      ${mods.map(m => { const s = stat(m.id); return `
        <div class="attr-row" style="cursor:pointer;" data-action="select-module" data-id="${m.id}" data-tab="Overview">
          <span>${m.icon} ${m.name}</span>${bar(pct(s.done, s.total))}
          <span class="muted">${s.done}/${s.total} quest · ${s.ach} thành tựu</span>
        </div>`; }).join("")}
    </div>
    <div class="panel">
      <h3>Lịch sử phát triển (Yearbook)</h3>
      ${state.yearbook.map(y => `<div class="list-row"><span><b>${y.year}</b> · ${y.level} · ${y.chapter}</span><span class="muted">${y.highlights}</span></div>`).join("") || `<p class="muted">Chưa có dữ liệu.</p>`}
    </div>`;
}

export function renderAchievements() {
  const groups = state.modules.map(m => ({ m, list: (state.itemsData[m.id]?.achievements || []) })).filter(g => g.list.length);
  const total = groups.reduce((n, g) => n + g.list.length, 0);
  const got = groups.reduce((n, g) => n + g.list.filter(a => a.unlocked).length, 0);
  return `
    <div class="section-header"><div>
      <div class="page-title">ACHIEVEMENT — Thành tựu</div>
      <div class="muted">${got}/${total} đã mở khóa (tổng hợp từ mọi lĩnh vực)</div>
    </div></div>
    ${groups.map(({ m, list }) => `
      <div class="panel">
        <div class="group-title"><span>${m.icon} ${m.name}</span><span>${list.filter(a => a.unlocked).length}/${list.length}</span></div>
        ${list.map(a => `<div class="list-row"><span>${a.unlocked ? "🏆" : "🔒"} ${a.title}</span><span class="badge badge-gold">${a.rarity || "Common"}</span></div>`).join("")}
      </div>`).join("")}`;
}
