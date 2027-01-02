// Đổi giao diện với hiệu ứng "dâng lên". Trình duyệt không hỗ trợ hoặc tắt chuyển động thì đổi ngay.
export function riseTheme(apply) {
  const root = document.documentElement;
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  root.classList.add("arc-rise");
  document.startViewTransition(apply).finished.finally(() => root.classList.remove("arc-rise"));
}
