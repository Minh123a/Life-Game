// Tuỳ chọn giao diện (khóa RIÊNG `LIFE_GAME_UI_V1`, không đụng `LIFE_GAME_V2`). Đọc-gộp-ghi để các phần không ghi đè lẫn nhau.
const KEY = "LIFE_GAME_UI_V1";
export const getUi = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
export const setUi = patch => { try { localStorage.setItem(KEY, JSON.stringify({ ...getUi(), ...patch })); } catch { /* bộ nhớ đầy/bị chặn: bỏ qua */ } };
