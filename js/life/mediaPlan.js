// ẢNH/VIDEO TRÊN KHO CHUNG: hàm thuần. Firestore giới hạn 1 MB mỗi tài liệu nên cắt tệp thành nhiều phần.
export const PART = 700 * 1024; // mỗi tài liệu chứa tối đa chừng này byte
export const VIDEO_MAX = 15e6;  // video lớn hơn chỉ nằm trên máy (gói miễn phí có 1 GB)
export const OTHER_MAX = 8e6;   // GIF và tệp không nén lại được
export const SHRINK_OVER = 600 * 1024; // ảnh lớn hơn thì gửi bản nén

export const partId = (id, v, i) => `${id}.${v === "thumb" ? "t" : "b"}.${i}`;
export const partCount = size => Math.max(1, Math.ceil(size / PART));
export const tooBig = (type, size) => size > (/^video\//.test(type) ? VIDEO_MAX : OTHER_MAX);

/** Mã ảnh/video đang được dùng ở đâu đó trong app (bản nháp chưa lưu thì không tính). */
export function refIds(state) {
  const a = (state.experience?.media || []).map(m => m?.id), b = (state.modules?.knowledge?.items || []).map(i => i?.mediaId);
  return [...new Set([...a, ...b].filter(Boolean).map(String))];
}
