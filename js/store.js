import { DEFAULT_EXPENSE_SHEET_URL, defaultState, STORAGE_KEY } from "./data.js";

const listeners = new Set();

function cloneDefault() {
  return JSON.parse(JSON.stringify(defaultState()));
}

function normalizeState(raw) {
  const base = cloneDefault();
  if (!raw || typeof raw !== "object") return base;

  const next = {
    ...base,
    ...raw,
    character: {
      ...base.character,
      ...(raw.character && typeof raw.character === "object" ? raw.character : {})
    },
    modules: Array.isArray(raw.modules) && raw.modules.length ? raw.modules : base.modules,
    itemsData: { ...base.itemsData },
    documents: Array.isArray(raw.documents) ? raw.documents : base.documents,
    yearbook: Array.isArray(raw.yearbook) ? raw.yearbook : base.yearbook,
    changelog: Array.isArray(raw.changelog) ? raw.changelog : base.changelog,
    roadmap: Array.isArray(raw.roadmap) ? raw.roadmap : base.roadmap
  };

  const allModIds = new Set([
    ...base.modules.map(m => m.id),
    ...next.modules.map(m => m.id)
  ]);

  allModIds.forEach((modId) => {
    const baseItem = base.itemsData[modId] || {
      quests: [],
      projects: [],
      skills: [],
      achievements: [],
      journal: [],
      guides: [],
      gallery: [],
      resources: []
    };
    const rawItem = (raw.itemsData && raw.itemsData[modId]) || {};
    next.itemsData[modId] = {
      ...baseItem,
      ...rawItem,
      quests: Array.isArray(rawItem.quests) ? rawItem.quests : baseItem.quests,
      projects: Array.isArray(rawItem.projects) ? rawItem.projects : baseItem.projects,
      skills: Array.isArray(rawItem.skills) ? rawItem.skills : baseItem.skills,
      achievements: Array.isArray(rawItem.achievements) ? rawItem.achievements : baseItem.achievements,
      journal: Array.isArray(rawItem.journal) ? rawItem.journal : baseItem.journal,
      guides: Array.isArray(rawItem.guides) ? rawItem.guides : baseItem.guides,
      gallery: Array.isArray(rawItem.gallery) ? rawItem.gallery : baseItem.gallery,
      resources: Array.isArray(rawItem.resources) ? rawItem.resources : baseItem.resources
    };
  });

  if (!next.itemsData.wealth.monthlySheet) {
    next.itemsData.wealth.monthlySheet = {
      label: "Bảng chi tiêu tháng 11",
      url: DEFAULT_EXPENSE_SHEET_URL,
      monthTitle: "Tháng 11",
      totalSpent: "5.204.000 đ",
      sharedFund: "5.996.000 đ",
      plannedPct: "54%",
      incomePct: "18%"
    };
  }

  return next;
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return normalizeState(JSON.parse(saved));
    }
    // Thử đọc key cũ nếu có
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("LIFE_GAME_")) {
        const legacy = JSON.parse(localStorage.getItem(k));
        return normalizeState(legacy);
      }
    }
  } catch (err) {
    console.warn("[LIFE GAME] Fallback to default state:", err);
  }
  return cloneDefault();
}

export const state = loadState();

export function onStateChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function saveAndRender() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("[LIFE GAME] Cannot save to localStorage:", err);
  }
  listeners.forEach(fn => fn());
}

export function setMainNav(nav) {
  state.nav = nav || "home";
  saveAndRender();
}

export function selectModule(modId, tab = null) {
  if (!modId) return;
  state.selectedModuleId = modId;
  if (tab) state.selectedTab = tab;
  else if (!state.selectedTab) state.selectedTab = "Overview";
  state.nav = "library";
  saveAndRender();
}

export function setSubTab(tab) {
  state.selectedTab = tab || "Overview";
  saveAndRender();
}

export function toggleFav(modId) {
  const m = state.modules.find(item => item.id === modId);
  if (!m) return;
  m.fav = !m.fav;
  saveAndRender();
}

export function addExp(amount = 5) {
  const add = Number(amount) || 0;
  const c = state.character;
  c.exp = Math.max(0, (Number(c.exp) || 0) + add);
  const max = Math.max(10, Number(c.expMax) || 100);
  while (c.exp >= max) {
    c.exp -= max;
    c.level = (Number(c.level) || 1) + 1;
  }
  saveAndRender();
}

export function toggleQuest(modId, questId) {
  const list = state.itemsData?.[modId]?.quests || [];
  const q = list.find(item => item.id === questId);
  if (!q) return;
  q.done = !q.done;
  const delta = q.done ? (Number(q.exp) || 10) : -(Number(q.exp) || 10);
  addExp(delta);
}

export function addQuest(modId, title, exp = 15) {
  const cleanTitle = (title || "").trim();
  if (!cleanTitle || !modId) return;
  if (!state.itemsData[modId]) state.itemsData[modId] = { quests: [] };
  state.itemsData[modId].quests.unshift({
    id: "q-" + Date.now(),
    title: cleanTitle,
    exp: Math.max(1, parseInt(exp, 10) || 15),
    done: false
  });
  saveAndRender();
}

export function addProject(modId, name, year = "2026", budget = "") {
  const cleanName = (name || "").trim();
  if (!cleanName || !modId) return;
  if (!state.itemsData[modId]) state.itemsData[modId] = { projects: [] };
  state.itemsData[modId].projects.unshift({
    id: "p-" + Date.now(),
    name: cleanName,
    year: (year || "2026").trim(),
    budget: (budget || "0 đ").trim(),
    status: "Đang chạy"
  });
  saveAndRender();
}

export function addJournal(modId, note) {
  const cleanNote = (note || "").trim();
  if (!cleanNote || !modId) return;
  if (!state.itemsData[modId]) state.itemsData[modId] = { journal: [] };
  const today = new Date().toISOString().slice(0, 10);
  state.itemsData[modId].journal.unshift({
    date: today,
    note: cleanNote
  });
  saveAndRender();
}

export function addYearbookEntry(year, level, chapter, highlights, cost) {
  const y = (year || "").trim();
  if (!y) return;
  state.yearbook.unshift({
    year: y,
    level: (level || "").trim() || `Level ${state.character.level}`,
    chapter: (chapter || "").trim() || `Chapter ${y}`,
    highlights: (highlights || "").trim(),
    cost: (cost || "").trim() || "Đang cập nhật"
  });
  saveAndRender();
}

export function addDocument(title, url, category = "wealth", type = "Link", note = "") {
  const t = (title || "").trim();
  const u = (url || "").trim();
  if (!t || !u) return;
  state.documents.unshift({
    id: "doc-" + Date.now(),
    title: t,
    url: u,
    category: category || "wealth",
    type: (type || "Link").trim(),
    note: (note || "").trim(),
    date: new Date().toISOString().slice(0, 10)
  });
  saveAndRender();
}

export function startEditDocument(id) {
  state.editingDocId = id;
  saveAndRender();
}

export function cancelEditDocument() {
  state.editingDocId = null;
  saveAndRender();
}

export function updateDocument(id, title, url, category, type, note) {
  const doc = state.documents.find(d => d.id === id);
  if (!doc) return;
  doc.title = (title || doc.title).trim();
  doc.url = (url || doc.url).trim();
  doc.category = category || doc.category;
  doc.type = (type || doc.type).trim();
  doc.note = (note ?? doc.note).trim();
  state.editingDocId = null;
  saveAndRender();
}

export function deleteDocument(id) {
  state.documents = state.documents.filter(d => d.id !== id);
  if (state.editingDocId === id) state.editingDocId = null;
  saveAndRender();
}

export function setDocFilter(cat) {
  state.docFilterCat = cat || "all";
  saveAndRender();
}

export function setDocSearch(q) {
  state.docSearch = q || "";
  saveAndRender();
}

export function addChangelog(version, title, details) {
  const cleanTitle = (title || "").trim();
  if (!cleanTitle) return;
  state.changelog.unshift({
    id: "log-" + Date.now(),
    version: (version || "v1.x").trim(),
    date: new Date().toISOString().slice(0, 10),
    title: cleanTitle,
    details: (details || "").trim()
  });
  saveAndRender();
}

export function deleteChangelog(id) {
  state.changelog = state.changelog.filter(item => item.id !== id);
  saveAndRender();
}

export function createModule(name, group = "module", desc = "", color = "#60a5fa") {
  const cleanName = (name || "").trim();
  if (!cleanName) return null;
  const id = cleanName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") + "-" + Date.now().toString().slice(-4);

  const newMod = {
    id,
    group: group === "stat" ? "stat" : "module",
    name: cleanName,
    icon: group === "stat" ? "⚡" : "🧩",
    color: color || "#60a5fa",
    fav: false,
    desc: (desc || "").trim() || `Quản lý lĩnh vực ${cleanName}.`
  };

  state.modules.push(newMod);
  state.itemsData[id] = {
    quests: [],
    projects: [],
    skills: [],
    achievements: [],
    journal: [],
    guides: [],
    gallery: [],
    resources: []
  };
  saveAndRender();
  return newMod;
}

export function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `life-game-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importData(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const normalized = normalizeState(parsed);
      Object.keys(state).forEach(k => delete state[k]);
      Object.assign(state, normalized);
      saveAndRender();
    } catch (err) {
      alert("File JSON không hợp lệ.");
    }
  };
  reader.readAsText(file);
}

export function resetDemoData() {
  const fresh = cloneDefault();
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, fresh);
  saveAndRender();
}
