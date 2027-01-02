# Thư viện đồ họa (chép sẵn, không cần npm hay build)

| Thư viện | Bản | File | Giấy phép |
|---|---|---|---|
| Chart.js | 4.6.5 | `chart.umd.min.js` | MIT (`chart-LICENSE.md`) |
| Lucide | 1.98.0 | `lucide.min.js` | ISC (`lucide-LICENSE.txt`) |
| Motion | 15.1.0 | `motion.js` | MIT (`motion-LICENSE.md`) |

Ba file là bản UMD: `import` chỉ để nạp, sau đó dùng biến toàn cục. Chỉ nạp ở màn hình cần dùng.

## Chart.js
```js
await import("../vendor/chart.umd.min.js");
const chart = new Chart(canvas, { type: "bar", data: { labels, datasets: [{ label: "Chi", data }] } });
// Trước khi vẽ lại màn hình: chart.destroy()
```

## Lucide
```js
await import("../vendor/lucide.min.js");
el.innerHTML = `<i data-lucide="wallet"></i>`;
lucide.createIcons({ root: el }); // gọi lại sau mỗi lần thay innerHTML
```

## Motion
```js
await import("../vendor/motion.js");
const giam = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!giam) Motion.animate(el, { opacity: [0, 1], y: [12, 0] }, { duration: 0.3 });
```
