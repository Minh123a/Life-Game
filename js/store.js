import { STORAGE_KEY, defaultState } from "./data.js";

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("LIFE_GAME_MINH_STATE_V1_1");
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const def = defaultState();
    return {
      ...def,
      ...parsed,
      documents: parsed.documents || def.documents,
      changelog: parsed.changelog || def.changelog,
      editingDocId: null
    };
  } catch {
    return defaultState();
  }
}

export let state = loadInitialState();

let listener = () => {};
export function onStateChange(fn) {
  listener = fn;
}

export function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listener();
}

export function setMainNav(nav) {
  state.nav = nav;
  saveAndRender();
}

export function selectModule(id, tab = null) {
  state.selectedModuleId = id;
  if (tab) state.selectedTab = tab;
  state.nav = "library";
  saveAndRender();
}

export function setSubTab(tabId) {
  state.selectedTab = tabId;
  saveAndRender();
}

export function toggleFav(id) {
  const mod = state.modules.find(m => m.id === id);
  if (mod) {
    mod.fav = !mod.fav;
    saveAndRender();
  }
}

export function addExp(amount) {
  state.character.exp += amount;
  while (state.character.exp >= state.character.expMax) {
    state.character.exp -= state.character.expMax;
    state.character.level += 1;
  }
  saveAndRender();
}

export function toggleQuest(modId, questId) {
  const qList = state.itemsData[modId]?.quests || [];
  const q = qList.find(item => item.id === questId);
  if (!q) return;
  q.done = !q.done;
  if (q.done) addExp(q.exp || 10);
  else {
    state.character.exp = Math.max(0, state.character.exp - (q.exp || 10));
    saveAndRender();
  }
}

export function addQuest(modId, title, expVal) {
  const clean = title.trim();
  const exp = Math.max(1, parseInt(expVal, 10) || 10);
  if (!clean) return;
  state.itemsData[modId].quests.push({
    id: "q-" + Date.now(),
    title: clean,
    exp,
    done: false
  });
  saveAndRender();
}

export function addProject(modId, name, year, budget) {
  const clean = name.trim();
  if (!clean) return;
  state.itemsData[modId].projects.push({
    id: "p-" + Date.now(),
    name: clean,
    year: year.trim() || "2027",
    budget: budget.trim() || "Chưa cập nhật",
    status: "Đang chạy"
  });
  saveAndRender();
}

export function addJournal(modId, note) {
  const clean = note.trim();
  if (!clean) return;
  state.itemsData[modId].journal.unshift({
    date: new Date().toISOString().slice(0, 10),
    note: clean
  });
  saveAndRender();
}

export function addYearbookEntry(year, level, chapter, highlights, cost) {
  if (!year.trim() || !highlights.trim()) return;
  state.yearbook.push({
    year: year.trim(),
    level: level.trim() || `Level ${state.character.level}`,
    chapter: chapter.trim() || state.character.chapter,
    highlights: highlights.trim(),
    cost: cost.trim() || "Đang cập nhật"
  });
  saveAndRender();
}

export function addDocument(title, url, category, type, note) {
  const cleanTitle = title.trim();
  let cleanUrl = url.trim();
  if (!cleanTitle || !cleanUrl) return;
  if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = "https://" + cleanUrl;

  state.documents.unshift({
    id: "doc-" + Date.now(),
    title: cleanTitle,
    url: cleanUrl,
    category,
    type: type.trim() || "Link",
    note: note.trim(),
    date: new Date().toISOString().slice(0, 10)
  });
  saveAndRender();
}

export function startEditDocument(id) {
  state.editingDocId = id;
  listener();
}

export function cancelEditDocument() {
  state.editingDocId = null;
  listener();
}

export function updateDocument(id, title, url, category, type, note) {
  const cleanTitle = title.trim();
  let cleanUrl = url.trim();
  if (!cleanTitle || !cleanUrl) return;
  if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = "https://" + cleanUrl;

  const doc = state.documents.find(d => d.id === id);
  if (doc) {
    doc.title = cleanTitle;
    doc.url = cleanUrl;
    doc.category = category;
    doc.type = type.trim() || "Link";
    doc.note = note.trim();
  }
  state.editingDocId = null;
  saveAndRender();
}

export function deleteDocument(id) {
  state.documents = state.documents.filter(d => d.id !== id);
  if (state.editingDocId === id) state.editingDocId = null;
  saveAndRender();
}

export function setDocFilter(cat) {
  state.docFilterCat = cat;
  saveAndRender();
}

export function setDocSearch(val) {
  state.docSearch = val;
  listener();
}

export function addChangelog(version, title, details) {
  if (!title.trim()) return;
  state.changelog.unshift({
    id: "log-" + Date.now(),
    version: version.trim() || "v1.x",
    date: new Date().toISOString().slice(0, 10),
    title: title.trim(),
    details: details.trim() || "Cập nhật giao diện & tính năng."
  });
  saveAndRender();
}

export function deleteChangelog(id) {
  state.changelog = state.changelog.filter(c => c.id !== id);
  saveAndRender();
}

export function createModule(name, group, desc, color) {
  const clean = name.trim();
  if (!clean) return null;
  const id = clean.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4);
  state.modules.push({
    id,
    group,
    name: clean,
    icon: group === "stat" ? "⚡" : "📦",
    color: color || "#1a9fff",
    fav: false,
    desc: desc.trim() || "Lĩnh vực phát triển tùy chỉnh."
  });
  state.itemsData[id] = {
    quests: [], projects: [], skills: [], achievements: [],
    journal: [], guides: [], gallery: [], resources: []
  };
  selectModule(id, "Overview");
  return id;
}

export function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "life-game-minh-backup.json";
  a.click();
  URL.revokeObjectURL(url);
}

export function importData(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      state = JSON.parse(reader.result);
      saveAndRender();
    } catch {
      alert("File JSON không hợp lệ.");
    }
  };
  reader.readAsText(file);
}

export function resetDemoData() {
  if (!confirm("Khôi phục lại dữ liệu mẫu mặc định?")) return;
  state = defaultState();
  saveAndRender();
}
