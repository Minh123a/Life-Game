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

function recordAutoUpdate(title, details, version = "Auto") {
  state.changelog = state.changelog || [];
  const today = new Date().toISOString().slice(0, 10);
  const top = state.changelog[0];
  // Tránh ghi trùng liên tiếp trong cùng một ngày với cùng tiêu đề & nội dung
  if (top && top.date === today && top.title === title && top.details === details) {
    return;
  }
  state.changelog.unshift({
    id: "log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    version,
    date: today,
    title,
    details
  });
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
    recordAutoUpdate(
      (mod.fav ? "Ghim yêu thích: " : "Bỏ yêu thích: ") + mod.name,
      `Cập nhật trạng thái yêu thích cho module ${mod.name}.`
    );
    saveAndRender();
  }
}

export function addExp(amount) {
  const prevLevel = state.character.level;
  state.character.exp += amount;
  let leveledUp = false;
  while (state.character.exp >= state.character.expMax) {
    state.character.exp -= state.character.expMax;
    state.character.level += 1;
    leveledUp = true;
  }
  if (leveledUp) {
    recordAutoUpdate(
      `Thăng cấp nhân vật lên Level ${state.character.level}`,
      `Nhân vật ${state.character.name} đạt Level ${state.character.level} (từ Level ${prevLevel}).`,
      `Lv.${state.character.level}`
    );
  }
  saveAndRender();
}

export function toggleQuest(modId, questId) {
  const mod = state.modules.find(m => m.id === modId);
  const qList = state.itemsData[modId]?.quests || [];
  const q = qList.find(item => item.id === questId);
  if (!q) return;
  q.done = !q.done;
  recordAutoUpdate(
    (q.done ? "Hoàn thành Quest: " : "Mở lại Quest: ") + q.title,
    `Lĩnh vực: ${mod ? mod.name : modId} · ${q.done ? "+" + (q.exp || 10) + " EXP" : "Hủy trạng thái hoàn thành"}.`
  );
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
  const mod = state.modules.find(m => m.id === modId);
  state.itemsData[modId].quests.push({
    id: "q-" + Date.now(),
    title: clean,
    exp,
    done: false
  });
  recordAutoUpdate(
    "Thêm Quest mới: " + clean,
    `Lĩnh vực: ${mod ? mod.name : modId} · Thưởng ${exp} EXP.`
  );
  saveAndRender();
}

export function addProject(modId, name, year, budget) {
  const clean = name.trim();
  if (!clean) return;
  const mod = state.modules.find(m => m.id === modId);
  const yr = year.trim() || "2027";
  const bg = budget.trim() || "Chưa cập nhật";
  state.itemsData[modId].projects.push({
    id: "p-" + Date.now(),
    name: clean,
    year: yr,
    budget: bg,
    status: "Đang chạy"
  });
  recordAutoUpdate(
    "Thêm dự án mới: " + clean,
    `Lĩnh vực: ${mod ? mod.name : modId} · Năm: ${yr} · Ngân sách: ${bg}.`
  );
  saveAndRender();
}

export function addJournal(modId, note) {
  const clean = note.trim();
  if (!clean) return;
  const mod = state.modules.find(m => m.id === modId);
  state.itemsData[modId].journal.unshift({
    date: new Date().toISOString().slice(0, 10),
    note: clean
  });
  recordAutoUpdate(
    "Ghi nhật ký mới: " + (mod ? mod.name : modId),
    clean
  );
  saveAndRender();
}

export function addYearbookEntry(year, level, chapter, highlights, cost) {
  if (!year.trim() || !highlights.trim()) return;
  const yr = year.trim();
  const lvl = level.trim() || `Level ${state.character.level}`;
  const ch = chapter.trim() || state.character.chapter;
  const cs = cost.trim() || "Đang cập nhật";
  state.yearbook.push({
    year: yr,
    level: lvl,
    chapter: ch,
    highlights: highlights.trim(),
    cost: cs
  });
  recordAutoUpdate(
    `Thêm cột mốc Yearbook ${yr}`,
    `${lvl} · ${ch} · Chi phí: ${cs} — ${highlights.trim()}.`
  );
  saveAndRender();
}

export function addDocument(title, url, category, type, note) {
  const cleanTitle = title.trim();
  let cleanUrl = url.trim();
  if (!cleanTitle || !cleanUrl) return;
  if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = "https://" + cleanUrl;
  const cleanType = type.trim() || "Link";
  const mod = state.modules.find(m => m.id === category);

  state.documents.unshift({
    id: "doc-" + Date.now(),
    title: cleanTitle,
    url: cleanUrl,
    category,
    type: cleanType,
    note: note.trim(),
    date: new Date().toISOString().slice(0, 10)
  });
  recordAutoUpdate(
    "Thêm tài liệu: " + cleanTitle,
    `Lĩnh vực: ${mod ? mod.name : category} · Loại: ${cleanType}${note.trim() ? " · " + note.trim() : ""}.`
  );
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
  const cleanType = type.trim() || "Link";

  const doc = state.documents.find(d => d.id === id);
  if (doc) {
    const oldMod = state.modules.find(m => m.id === doc.category);
    const newMod = state.modules.find(m => m.id === category);
    const changes = [];
    if (doc.title !== cleanTitle) changes.push(`Tên: "${doc.title}" → "${cleanTitle}"`);
    if (doc.category !== category) changes.push(`Lĩnh vực: ${oldMod ? oldMod.name : doc.category} → ${newMod ? newMod.name : category}`);
    if ((doc.type || "Link") !== cleanType) changes.push(`Loại: "${doc.type || "Link"}" → "${cleanType}"`);
    if (doc.url !== cleanUrl) changes.push("Cập nhật URL");
    if ((doc.note || "") !== note.trim()) changes.push("Cập nhật ghi chú");

    doc.title = cleanTitle;
    doc.url = cleanUrl;
    doc.category = category;
    doc.type = cleanType;
    doc.note = note.trim();

    recordAutoUpdate(
      "Sửa tài liệu: " + cleanTitle,
      changes.length ? changes.join(" · ") : "Cập nhật thông tin tài liệu."
    );
  }
  state.editingDocId = null;
  saveAndRender();
}

export function deleteDocument(id) {
  const target = state.documents.find(d => d.id === id);
  state.documents = state.documents.filter(d => d.id !== id);
  if (state.editingDocId === id) state.editingDocId = null;
  if (target) {
    recordAutoUpdate(
      "Xóa tài liệu: " + target.title,
      `Đã xóa tài liệu loại ${target.type || "Link"} khỏi kho tài liệu.`
    );
  }
  saveAndRender();
}

export function updateSheetEmbedUrl(newUrl) {
  const clean = (newUrl || "").trim();
  if (!clean || state.sheetEmbedUrl === clean) return;
  state.sheetEmbedUrl = clean;
  recordAutoUpdate(
    "Cập nhật link Sheet Chi Tiêu",
    `Đổi đường link nhúng bảng chi tiêu sang: ${clean}`
  );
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
  const icon = group === "stat" ? "⚡" : "📦";
  state.modules.push({
    id,
    group,
    name: clean,
    icon,
    color: color || "#1a9fff",
    fav: false,
    desc: desc.trim() || "Lĩnh vực phát triển tùy chỉnh."
  });
  state.itemsData[id] = {
    quests: [], projects: [], skills: [], achievements: [],
    journal: [], guides: [], gallery: [], resources: []
  };
  recordAutoUpdate(
    `Tạo ${group === "stat" ? "Chỉ số" : "Module"} mới: ${clean}`,
    desc.trim() || "Thêm mới vào hệ thống LIFE GAME."
  );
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
      recordAutoUpdate("Nhập dữ liệu từ file JSON", "Khôi phục / đồng bộ dữ liệu từ file backup.");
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
  recordAutoUpdate("Reset dữ liệu mẫu", "Đưa toàn bộ dữ liệu về trạng thái mặc định ban đầu.");
  saveAndRender();
}
