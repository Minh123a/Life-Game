// js/utils/dashboard.js
// Dashboard chỉ tổng hợp dữ liệu hiện có, không tạo bản sao và không ghi vào state.

export function getDashboardData(state) {
  const modules = Array.isArray(state?.modules) ? state.modules : [];
  const itemsData = state?.itemsData && typeof state.itemsData === "object"
    ? state.itemsData
    : {};

  const entries = Object.entries(itemsData);

  const quests = entries.flatMap(([moduleId, data]) =>
    (Array.isArray(data?.quests) ? data.quests : []).map((quest) => ({
      ...quest,
      moduleId
    }))
  );

  const projects = entries.flatMap(([moduleId, data]) =>
    (Array.isArray(data?.projects) ? data.projects : []).map((project) => ({
      ...project,
      moduleId
    }))
  );

  const stats = modules.filter((module) => module.group === "stat");
  const lifeModules = modules.filter((module) => module.group !== "stat");

  const activeProjects = projects.filter((project) =>
    ["Đang chạy", "Active", "In progress"].includes(project.status)
  );

  const completedQuests = quests.filter((quest) => quest.done);
  const pendingQuests = quests.filter((quest) => !quest.done);

  const recentJournal = entries.flatMap(([moduleId, data]) =>
    (Array.isArray(data?.journal) ? data.journal : []).map((entry) => ({
      ...entry,
      moduleId
    }))
  ).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

  return {
    character: state?.character || {},
    favorites: modules.filter((module) => module.fav),
    stats,
    lifeModules,
    quests,
    completedQuests,
    pendingQuests,
    projects,
    activeProjects,
    recentJournal
  };
}
