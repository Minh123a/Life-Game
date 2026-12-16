// CSS riêng cho Goals Planner (tiền tố .gp-), chèn 1 lần vào <head>. Không đụng module khác.
const CSS = `
.gp{--bg1:rgba(255,255,255,.035);--bd:rgba(255,255,255,.085);--bd2:rgba(255,255,255,.18);--acc:var(--gold,#8b9cfb);--tx:var(--text,#e8ecf5);--mu:var(--mute,#94a3b8);--r:14px;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Inter,system-ui,sans-serif;color:var(--tx);display:flex;flex-direction:column;gap:16px;margin-top:14px;letter-spacing:-.005em}
.gp *{font-family:inherit}
.gp h2{font-size:21px;font-weight:650;letter-spacing:-.02em;margin:0;color:var(--tx)}
.gp h3{font-family:inherit;font-size:15px;font-weight:620;margin:0;color:var(--tx);letter-spacing:-.01em}
.gp .gp-mu{color:var(--mu);font-size:12.5px}
.gp-card{background:var(--bg1);border:1px solid var(--bd);border-radius:var(--r);padding:16px;backdrop-filter:blur(14px)}
.gp-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.gp-sp{flex:1}
.gp-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}
.gp-eye{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--mu);margin-bottom:4px}
.gp-btn{border:1px solid var(--bd);background:rgba(255,255,255,.045);color:var(--tx);padding:7px 13px;border-radius:999px;font-size:12.5px;cursor:pointer;transition:background .16s,border-color .16s,transform .12s;white-space:nowrap;line-height:1.2}
.gp-btn:hover{background:rgba(255,255,255,.1);border-color:var(--bd2)}.gp-btn:active{transform:scale(.97)}
.gp-btn.pri{background:var(--acc);border-color:var(--acc);color:#0b0e17;font-weight:600}.gp-btn.pri:hover{filter:brightness(1.08)}
.gp-btn.dng{color:#fca5a5;border-color:rgba(248,113,113,.35)}.gp-btn.sm{padding:4px 10px;font-size:11.5px}
.gp-ico{width:26px;height:26px;border-radius:8px;border:0;background:transparent;color:var(--mu);cursor:pointer;font-size:13px;display:inline-flex;align-items:center;justify-content:center;transition:background .15s,color .15s}
.gp-ico:hover{background:rgba(255,255,255,.1);color:var(--tx)}.gp-ico.x:hover{color:#fca5a5}
.gp-seg{display:inline-flex;background:rgba(255,255,255,.05);border:1px solid var(--bd);border-radius:999px;padding:3px;gap:2px}
.gp-seg button{border:0;background:transparent;color:var(--mu);padding:5px 13px;border-radius:999px;font-size:12px;cursor:pointer;transition:all .16s}
.gp-seg button.on{background:rgba(255,255,255,.16);color:var(--tx);font-weight:600}
.gp-in{background:rgba(255,255,255,.05);border:1px solid var(--bd);color:var(--tx);border-radius:10px;padding:7px 11px;font-size:13px;min-width:0;outline:0;transition:border-color .15s,background .15s}
.gp-in:focus{border-color:var(--acc);background:rgba(255,255,255,.07)}select.gp-in{cursor:pointer}select.gp-in option{background:#141b2d;color:#e8ecf5}
textarea.gp-in{width:100%;resize:vertical;min-height:58px;line-height:1.45}
.gp-stats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
.gp-stat{background:var(--bg1);border:1px solid var(--bd);border-radius:12px;padding:11px 13px;display:flex;flex-direction:column;gap:3px;transition:border-color .18s,transform .18s}
.gp-stat:hover{border-color:var(--bd2);transform:translateY(-1px)}.gp-stat small{font-size:11px;color:var(--mu)}.gp-stat b{font-size:20px;font-weight:650;letter-spacing:-.02em}
.gp-stat.warn b{color:#fca5a5}
.gp-rem{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 14px}
.gp-pill{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid var(--bd);cursor:pointer;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gp-pill.red{border-color:rgba(248,113,113,.5);color:#fca5a5}.gp-pill.amb{border-color:rgba(251,191,36,.5);color:#fcd34d}.gp-pill.blu{border-color:rgba(96,165,250,.45);color:#93c5fd}
.gp-filters{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.gp-filters .gp-in{padding:6px 10px;font-size:12.5px}
.gp-pbar{height:5px;background:rgba(255,255,255,.08);border-radius:999px;overflow:hidden}.gp-pbar>i{display:block;height:100%;background:var(--acc);border-radius:999px;transition:width .3s}.gp-pbar.ok>i{background:#34d399}
.gp-weeks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}
.gp-wk-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px}
.gp-qa{display:flex;gap:6px;margin:10px 0 6px}.gp-qa .gp-in{flex:1}
.gp-day{border-top:1px solid var(--bd);padding:6px 0 4px;border-radius:8px;transition:background .15s}
.gp-day.gp-over,.gp-cell.gp-over,.gp-wvcol.gp-over{background:color-mix(in srgb,var(--acc) 18%,transparent);outline:1.5px dashed var(--acc)}
.gp-dayh{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--mu);padding:3px 2px;text-transform:uppercase;letter-spacing:.04em}
.gp-dayh b{color:var(--tx);font-weight:600;text-transform:none;letter-spacing:0;font-size:12.5px}.gp-dayh.today b{color:var(--acc)}.gp-dayh.red,.gp-dayh.red b{color:#fca5a5}
.gp-empty{font-size:12px;color:var(--mu);opacity:.55;padding:2px 4px 6px}
.gp-task{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:7px 6px;border-radius:10px;transition:background .15s;cursor:grab}
.gp-task:hover{background:rgba(255,255,255,.05)}.gp-task.gp-dragging{opacity:.4}
.gp-chk{width:16px;height:16px;accent-color:var(--acc);cursor:pointer}
.gp-tt{font-size:13.5px;line-height:1.3;cursor:pointer;word-break:break-word}.gp-task.done .gp-tt{text-decoration:line-through;color:var(--mu)}
.gp-meta{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px;align-items:center}
.gp-tag{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:var(--mu);padding:1px 7px;border-radius:999px;background:rgba(255,255,255,.05)}
.gp-tag.red{color:#fca5a5;background:rgba(248,113,113,.12)}.gp-tag.amb{color:#fcd34d;background:rgba(251,191,36,.12)}
.gp-dot{width:7px;height:7px;border-radius:50%;display:inline-block;flex-shrink:0}
.gp-acts{display:flex;align-items:center;gap:1px;opacity:.0;transition:opacity .15s}.gp-task:hover .gp-acts,.gp-drow:hover .gp-acts{opacity:1}
.gp-st{border:0;border-radius:999px;font-size:10.5px;padding:3px 9px;cursor:pointer;background:rgba(255,255,255,.07);color:var(--mu);margin-right:4px}.gp-st.doing{background:color-mix(in srgb,var(--acc) 25%,transparent);color:var(--tx)}
.gp-prog{grid-column:2/4;display:flex;align-items:center;gap:7px;font-size:10.5px;color:var(--mu)}.gp-prog .gp-pbar{flex:1;height:3px}
.gp-more{font-size:12px;color:var(--mu);padding:8px 2px 0}
.gp-sec-h{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.gp-tgl{background:none;border:0;color:var(--tx);cursor:pointer;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:620;padding:0}.gp-tgl i{font-style:normal;color:var(--mu);transition:transform .2s;display:inline-block}.gp-tgl.open i{transform:rotate(90deg)}
.gp-dstats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(180px,1.6fr);gap:10px;margin:12px 0}
.gp-bars{display:flex;align-items:flex-end;gap:6px;height:56px}.gp-bars div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:9.5px;color:var(--mu);gap:2px}.gp-bars i{display:block;width:100%;max-width:22px;background:var(--acc);opacity:.85;border-radius:4px 4px 2px 2px;min-height:2px;transition:height .3s}
.gp-dtable{display:flex;flex-direction:column;overflow-x:auto}
.gp-drow{display:grid;grid-template-columns:minmax(170px,2.2fr) minmax(90px,1fr) 82px 82px 110px 64px minmax(110px,1.5fr) 128px;gap:10px;align-items:center;padding:8px 6px;border-top:1px solid var(--bd);font-size:12.5px;min-width:900px}
.gp-drow.h{font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--mu);border-top:0}.gp-drow:not(.h):hover{background:rgba(255,255,255,.04);border-radius:8px}
.gp-drow .t{cursor:pointer;word-break:break-word}.gp-drow .n{color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gp-cal-bar{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0}
.gp-legend{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.gp-lg{display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:3px 10px 3px 6px;border-radius:999px;background:rgba(255,255,255,.04);border:1px solid var(--bd)}
.gp-lg input[type=color],.gp-cp input[type=color]{width:16px;height:16px;border:0;padding:0;background:none;border-radius:50%;cursor:pointer}
input[type=color]::-webkit-color-swatch-wrapper{padding:0}input[type=color]::-webkit-color-swatch{border:0;border-radius:50%}
.gp-3m{display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:12px}
.gp-mcard{border:1px solid var(--bd);border-radius:12px;padding:10px;background:rgba(255,255,255,.02)}
.gp-mh{display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:6px}.gp-mh b{font-size:13.5px;font-weight:620}
.gp-dow,.gp-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}.gp-dow span{font-size:10px;color:var(--mu);text-align:center;padding:3px 0;font-weight:600}
.gp-cell{position:relative;min-height:74px;border:1px solid var(--bd);border-radius:8px;padding:3px 3px 2px;cursor:pointer;display:flex;flex-direction:column;gap:2px;overflow:hidden;background:rgba(255,255,255,.02);transition:border-color .15s,background .15s}
.gp-cell.blank{border-color:transparent;background:transparent;cursor:default;pointer-events:none}
.gp-cell:hover{border-color:var(--bd2);background:rgba(255,255,255,.06)}
.gp-cell.has{background:color-mix(in srgb,var(--tint) 17%,transparent);border-color:color-mix(in srgb,var(--tint) 50%,transparent)}
.gp-cell.today{box-shadow:inset 0 0 0 1.5px var(--acc)}.gp-cell.sel{border-color:var(--acc)}.gp-cell.rng{outline:2px dashed var(--acc)}
.gp-cn{font-size:11px;font-weight:650;display:flex;justify-content:space-between;align-items:center}.gp-cell.today .gp-cn span:first-child{color:var(--acc)}
.gp-chip{display:block;font-size:9.5px;line-height:1.25;padding:1px 4px;border-radius:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;border-left:2.5px solid var(--c,var(--acc));background:rgba(255,255,255,.07)}
.gp-chip.ev{background:color-mix(in srgb,var(--c) 32%,transparent);border-left:0;color:var(--tx);cursor:grab;min-height:6px}.gp-chip.done{opacity:.5;text-decoration:line-through}.gp-chip.dl{border-left-color:#f87171;color:#fca5a5}
.gp-more1{font-size:9.5px;color:var(--mu);padding-left:3px}
.gp-wv{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}.gp-wvcol{border:1px solid var(--bd);border-radius:12px;padding:8px;min-height:230px;display:flex;flex-direction:column;gap:5px;background:rgba(255,255,255,.02)}
.gp-wvcol.today{border-color:var(--acc)}.gp-wvh{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--mu)}.gp-wvh b{color:var(--tx);font-size:13px}
.gp-wvcol .gp-chip{font-size:11.5px;white-space:normal;padding:4px 6px}
.gp-list{display:flex;flex-direction:column}.gp-lrow{display:grid;grid-template-columns:110px minmax(0,1fr) auto;gap:10px;padding:8px 4px;border-top:1px solid var(--bd);align-items:center;font-size:13px}
.gp-lrow .d{font-size:12px;color:var(--mu)}.gp-lrow.today .d{color:var(--acc)}.gp-lrow .it{display:flex;flex-direction:column;gap:5px}
.gp-cp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:12px}
.gp-cprow{display:flex;align-items:center;gap:8px;padding:4px 0}.gp-cprow .gp-in{flex:1;padding:4px 8px}
.gp-hist{display:flex;flex-direction:column;max-height:260px;overflow:auto}.gp-hist div{display:flex;gap:10px;font-size:12px;padding:5px 2px;border-top:1px solid var(--bd);color:var(--mu)}.gp-hist b{color:var(--tx);font-weight:500}
.gp-goals{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin-top:10px}.gp-g{border:1px solid var(--bd);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.gp-backdrop{position:fixed;inset:0;background:rgba(5,8,16,.62);backdrop-filter:blur(8px);z-index:1200;display:flex;align-items:center;justify-content:center;padding:14px;animation:gpf .18s ease}
.gp-modal{width:100%;max-width:560px;max-height:92vh;overflow:auto;background:#10172a;border:1px solid var(--bd2);border-radius:18px;padding:20px;box-shadow:0 30px 80px rgba(0,0,0,.55);display:flex;flex-direction:column;gap:12px;animation:gpu .22s cubic-bezier(.2,.8,.2,1)}
@keyframes gpf{from{opacity:0}}@keyframes gpu{from{opacity:0;transform:translateY(10px) scale(.985)}}
.gp-fgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gp-fgrid .w{grid-column:1/-1}
.gp-fl{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--mu)}.gp-fl .gp-in{width:100%}
.gp-mf{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--bd)}
.gp-paint{display:flex;gap:8px;flex-wrap:wrap}.gp-paint button{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--bd);background:rgba(255,255,255,.04);color:var(--tx);padding:6px 11px;border-radius:999px;font-size:12px;cursor:pointer}
.gp-paint button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 26%,transparent)}
@media(max-width:1100px){.gp-weeks{grid-template-columns:1fr}.gp-stats{grid-template-columns:repeat(3,minmax(0,1fr))}.gp-wv{grid-template-columns:repeat(2,minmax(0,1fr))}.gp-dstats{grid-template-columns:repeat(2,minmax(0,1fr))}.gp-cp{grid-template-columns:1fr}}
@media(max-width:640px){.gp-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.gp-fgrid{grid-template-columns:1fr}.gp-wv{grid-template-columns:1fr}.gp-cell{min-height:56px}.gp-chip{font-size:0;padding:0;height:5px;min-height:5px}.gp-lrow{grid-template-columns:78px minmax(0,1fr)}.gp-acts{opacity:1}}
@media(prefers-reduced-motion:reduce){.gp *{animation:none!important;transition:none!important}.gp-backdrop,.gp-modal{animation:none!important}}
`;
export function ensureGoalsStyle() {
  if (typeof document === "undefined" || document.getElementById("gp-style")) return;
  const s = document.createElement("style"); s.id = "gp-style"; s.textContent = CSS; document.head.appendChild(s);
}
