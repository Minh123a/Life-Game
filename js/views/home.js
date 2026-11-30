import { state } from "../store.js";

export function renderHome() {
  const favs = state.modules.filter(m => m.fav);
  const allQuests = Object.entries(state.itemsData).flatMap(([modId, d]) =>
    (d.quests || []).map(q => ({ ...q, modId }))
  );

  return `
    <div class="section-header">
      <div>
        <div class="page-title">HOME — Trung tâm điều phối LIFE GAME</div>
        <div class="muted">Nhân vật: <b>${state.character.name}</b> · Level ${state.character.level} · Chapter: <b>${state.character.chapter}</b> · Class: <b>${state.character.className}</b></div>
      </div>
      <button class="btn btn-primary" data-action="add-exp" data-amount="5">+5 EXP (Ghi nhận hành động)</button>
    </div>

    <div class="panel">
      <div class="group-title"><span>LĨNH VỰC ĐANG GHIM (FAVORITES)</span><span>${favs.length} mục</span></div>
      <div class="grid-cards" style="margin-top:10px;">
        ${favs.map(m => `
          <div class="card" data-action="select-module" data-id="${m.id}" data-tab="Overview" style="cursor:pointer;">
            <div class="card-banner" style="background: linear-gradient(135deg, ${m.color}, #121a24);">
              <span>${m.icon} ${m.name}</span>
            </div>
            <div class="card-body">
              <p class="muted">${m.desc}</p>
              <span class="badge">${m.group === "stat" ? "STATS" : "LIFE MODULE"}</span>
            </div>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="panel">
      <div class="group-title"><span>NHIỆM VỤ NHANH (QUESTS)</span><span>${allQuests.filter(q => q.done).length}/${allQuests.length} hoàn thành</span></div>
      ${allQuests.slice(0, 8).map(q => {
        const mod = state.modules.find(m => m.id === q.modId);
        return `
          <div class="list-row">
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
              <input type="checkbox" ${q.done ? "checked" : ""} data-action="toggle-quest" data-mod="${q.modId}" data-quest="${q.id}" />
              <span style="${q.done ? "text-decoration:line-through; color:var(--text-muted);" : ""}">${q.title}</span>
            </label>
            <span class="badge badge-gold">+${q.exp} EXP · ${mod ? mod.name.split("/")[0].trim() : q.modId}</span>
          </div>
        `;
      }).join("")}
    </div>
  `;
}
