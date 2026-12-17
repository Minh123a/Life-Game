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
.gp-day.gp-over,.gp-cell.gp-over,{background:color-mix(in srgb,var(--acc) 18%,transparent);outline:1.5px dashed var(--acc)}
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
.gp-lg input[type=color],.gp-cp input[type=color]{width:16px;height:16px;border:0;padding:0;background:none;border-radius:50%;cursor:pointer}
input[type=color]::-webkit-color-swatch-wrapper{padding:0}input[type=color]::-webkit-color-swatch{border:0;border-radius:50%}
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
@media(max-width:1100px){.gp-weeks{grid-template-columns:1fr}.gp-stats{grid-template-columns:repeat(3,minmax(0,1fr))}.gp-dstats{grid-template-columns:repeat(2,minmax(0,1fr))}.gp-cp{grid-template-columns:1fr}}
@media(max-width:640px){.gp-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.gp-fgrid{grid-template-columns:1fr}.gp-lrow{grid-template-columns:78px minmax(0,1fr)}.gp-acts{opacity:1}}
/* ===== Lịch kế hoạch — Apple Minimal × Linear ===== */
.gp-cal{--c-surface:#1a1d23;--c-cell:rgba(255,255,255,.04);--c-line:rgba(255,255,255,.06);--c-mu:#a8afbd;--today:#7cb0ff;background:var(--c-surface);border-color:rgba(255,255,255,.05);padding:22px 22px 20px;backdrop-filter:none}
.gp-cal .gp-sec-h{margin-bottom:4px}.gp-cal .gp-sec-h h3{font-size:17px;font-weight:650}
.gp-cal .gp-seg{background:rgba(255,255,255,.05);border-color:transparent}
.gp-cal-bar{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;margin:16px 0 14px}
.gp-cal .gp-btn{border-color:transparent;background:rgba(255,255,255,.06)}.gp-cal .gp-btn:hover{background:rgba(255,255,255,.12)}
.gp-legend{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:18px}
.gp-lg{display:inline-flex;align-items:center;gap:7px;font-size:12px;color:var(--c-mu);padding:4px 11px 4px 7px;border-radius:999px;background:rgba(255,255,255,.04)}
.gp-lg input[type=color]{width:12px;height:12px}
.gp-3m{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:26px 24px}
.gp-mcard{container-type:inline-size;container-name:gpm;padding:0;border:0;background:transparent}
.gp-mh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:18px;padding:0 2px}.gp-mh b{font-size:20px;font-weight:700;letter-spacing:-.02em;line-height:1.2}.gp-mh .gp-mu{font-size:12px}
.gp-dow,.gp-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.gp-dow{margin-bottom:8px}.gp-grid{align-items:start}
.gp-dow span{font-size:12px;color:var(--c-mu);text-align:center;padding:2px 0;font-weight:500}
.gp-cell{position:relative;min-height:92px;border:1px solid var(--c-line);border-radius:11px;padding:7px 6px 6px;cursor:pointer;display:flex;flex-direction:column;gap:4px;overflow:hidden;background:var(--c-cell);transition:transform .18s ease,background .18s ease,border-color .18s ease,box-shadow .18s ease}
.gp-cell.blank{border-color:transparent;background:transparent;cursor:default;pointer-events:none}
.gp-cell:hover{transform:translateY(-1.5px);background:rgba(255,255,255,.075);border-color:rgba(255,255,255,.14);box-shadow:0 6px 16px rgba(0,0,0,.28)}
.gp-cell.has{background:color-mix(in srgb,var(--tint) 15%,#1d2027);border-color:color-mix(in srgb,var(--tint) 34%,transparent)}
.gp-cell.has:hover{background:color-mix(in srgb,var(--tint) 22%,#1d2027)}
.gp-cell.today{background:rgba(59,130,246,.30);border:1.5px solid #8ec0ff;box-shadow:0 0 0 3px rgba(142,192,255,.14),0 6px 18px rgba(59,130,246,.22)}
.gp-cell.today:hover{background:rgba(59,130,246,.38)}
/* ngày đã qua: nền + số ngày giảm còn ~55%; nhãn sự kiện/việc giữ nguyên để vẫn đọc và bấm được */
.gp-cell.past{background:rgba(255,255,255,.022);border-color:rgba(255,255,255,.035)}
.gp-cell.past .gp-num{color:rgba(232,236,245,.52)}.gp-cell.past .gp-cnt{opacity:.6}
.gp-cell.past.has{background:color-mix(in srgb,var(--tint) 8%,#1b1e24);border-color:color-mix(in srgb,var(--tint) 18%,transparent)}
.gp-cell.past:hover{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12)}.gp-cell.past.has:hover{background:color-mix(in srgb,var(--tint) 16%,#1d2027)}
.gp-num small{font-size:10.5px;font-weight:500;color:var(--c-mu);margin-left:1px}.gp-cell.today .gp-num small{color:#d6e6ff}
.gp-cell.sel:not(.today){border-color:rgba(255,255,255,.3)}.gp-cell.rng{outline:2px dashed var(--today);outline-offset:-2px}
.gp-cn{display:flex;justify-content:space-between;align-items:center;min-height:20px}
.gp-num{font-size:13.5px;font-weight:550;letter-spacing:-.01em;padding-left:2px}.gp-cell.today .gp-num{color:#fff;font-weight:700}
.gp-cr{display:flex;align-items:center;gap:4px}.gp-cnt{font-size:10.5px;color:var(--c-mu);background:rgba(255,255,255,.07);border-radius:999px;padding:0 6px;line-height:16px}
.gp-qab{width:20px;height:20px;border-radius:7px;border:0;background:rgba(255,255,255,.12);color:var(--tx);font-size:13px;line-height:1;cursor:pointer;display:none;align-items:center;justify-content:center;padding:0}
.gp-qab:hover{background:var(--today);color:#0d1626}
@media(hover:hover){.gp-cell:hover .gp-qab{display:inline-flex}.gp-cell:hover .gp-cnt{display:none}}
.gp-chips{display:flex;flex-direction:column;gap:3px;min-width:0}
.gp-chip{display:flex;align-items:center;gap:5px;font-size:11.5px;line-height:1.3;padding:2px 8px;border-radius:999px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;background:rgba(255,255,255,.075);color:#e8ebf1;border:0;min-height:20px;transition:background .15s}
.gp-chip:hover{background:rgba(255,255,255,.14)}
.gp-chip.tk::before,.gp-chip.dl::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--c,var(--acc));flex-shrink:0}
.gp-chip.ev{background:color-mix(in srgb,var(--c) 30%,#1d2027);color:#f3f5f9;cursor:grab}.gp-chip.ev:hover{background:color-mix(in srgb,var(--c) 42%,#1d2027)}
.gp-chip.ev.nolabel{background:color-mix(in srgb,var(--c) 22%,#1d2027)}
.gp-chip.done{opacity:.5;text-decoration:line-through}.gp-chip.dl{color:#f0b4bc;background:rgba(217,138,150,.14)}.gp-chip.dl::before{background:#d98a96}
.gp-more1{font-size:11px;color:var(--c-mu);padding-left:4px}.gp-more1 .n{display:none}
.gp-cell.gp-over{background:rgba(124,176,255,.18);outline:1.5px dashed var(--today)}
/* ô hẹp (3 tháng cạnh nhau): nhãn thu gọn thành thanh/chấm, tên đầy đủ nằm ở tooltip và dải "Sự kiện trong khoảng" */
@container gpm (max-width:470px){
  .gp-cell{min-height:88px;padding:6px 4px 5px;border-radius:10px}.gp-num{font-size:13px;padding-left:1px}
  .gp-chips{flex-direction:row;flex-wrap:wrap;gap:3px;align-content:flex-start}
  .gp-chip{font-size:0;padding:0;min-height:0;height:6px;flex:1 1 100%;gap:0}.gp-chip::before{display:none}
  .gp-chip.tk,.gp-chip.dl{flex:0 0 7px;height:7px;width:7px;border-radius:50%;background:var(--c,var(--acc))}.gp-chip.dl{background:#d98a96}
  .gp-more1 .w{display:none}.gp-more1 .n{display:inline}.gp-more1{padding-left:1px;font-size:10.5px}
}
.gp-ag{margin-top:22px;padding-top:16px;border-top:1px solid var(--c-line)}.gp-ag-h{font-size:12px;color:var(--c-mu);margin-bottom:10px}
.gp-ag-l{display:flex;flex-wrap:wrap;gap:8px}
.gp-agp{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;padding:5px 12px 5px 9px;border-radius:999px;background:color-mix(in srgb,var(--c) 18%,#1d2027);cursor:pointer;transition:background .15s}
.gp-agp:hover{background:color-mix(in srgb,var(--c) 30%,#1d2027)}.gp-agp i{width:8px;height:8px;border-radius:50%;background:var(--c)}.gp-agp span{color:var(--c-mu);font-size:11.5px}
@media(max-width:640px){.gp-cal{padding:16px 12px}.gp-3m{gap:22px}.gp-dow,.gp-grid{gap:4px}.gp-cell{min-height:60px}.gp-qab{display:none!important}}
/* ===== Weekly View: bảng công việc & chi phí ===== */
.gp-wk-bar{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px}.gp-wk-bar .gp-in{padding:6px 10px;font-size:12.5px}
.gp-wk{border-radius:12px;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.05);overflow:hidden}
.gp-wk-sc{max-height:min(64vh,680px);overflow:auto}
.gp-wr{display:grid;grid-template-columns:104px minmax(0,1fr) 150px 140px;align-items:center;min-height:42px;border-bottom:1px solid rgba(255,255,255,.05);transition:background .15s}
.gp-wr:not(.h):hover{background:rgba(255,255,255,.04)}.gp-wr.add{border-bottom:0;background:rgba(255,255,255,.02)}
.gp-wr.h{position:sticky;top:0;z-index:3;background:#20232b;min-height:36px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--c-mu,#a8afbd);border-bottom:1px solid rgba(255,255,255,.08)}
.gp-wc{padding:0 10px;min-width:0;display:flex;align-items:center;position:relative}.gp-wc.c{justify-content:flex-end}.gp-wr.h .gp-wc.c{justify-content:flex-end}
.gp-sorth{background:none;border:0;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer;text-align:left;gap:4px}.gp-sorth:hover{color:var(--tx)}.gp-sorth i{font-style:normal;color:var(--today,#7cb0ff)}
.gp-wr[draggable=true]{cursor:default}.gp-wr.gp-dragging{opacity:.4}
.gp-wr.gp-over-top{box-shadow:inset 0 2px 0 #7cb0ff}.gp-wr.gp-over-bot{box-shadow:inset 0 -2px 0 #7cb0ff}
.gp-grip{position:absolute;left:-1px;font-size:12px;color:var(--mu);opacity:0;cursor:grab;transition:opacity .15s}.gp-wr:hover .gp-grip{opacity:.7}
.gp-dcell{position:relative;display:inline-flex;align-items:center;height:28px;padding:0 8px;border-radius:7px;cursor:pointer;font-size:13px;font-variant-numeric:tabular-nums;transition:background .15s}.gp-dcell:hover{background:rgba(255,255,255,.08)}
.gp-dcell em{font-style:normal;font-size:10.5px;color:var(--mu);margin-left:6px}.gp-dcell input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.gp-cin{width:100%;background:transparent;border:1px solid transparent;color:var(--tx);font-size:13.5px;padding:6px 8px;border-radius:7px;outline:0;transition:background .15s,border-color .15s,color .25s;min-width:0}
.gp-cin:hover{background:rgba(255,255,255,.05)}.gp-cin:focus{background:rgba(255,255,255,.08);border-color:rgba(124,176,255,.55)}.gp-cin::placeholder{color:rgba(168,175,189,.55)}
.gp-cost{text-align:right;font-variant-numeric:tabular-nums}
.gp-wr.is-done .gp-tin{color:#7d8492;text-decoration:line-through;text-decoration-color:rgba(255,255,255,.28)}.gp-wr.is-done .gp-cost{color:#7d8492}
.gp-plus{width:16px;margin-right:10px;text-align:center;color:var(--mu);flex-shrink:0}
.gp-cb{-webkit-appearance:none;appearance:none;flex-shrink:0;width:16px;height:16px;margin:0 10px 0 0;border:1.5px solid rgba(255,255,255,.3);border-radius:5px;background:transparent;cursor:pointer;display:inline-grid;place-content:center;transition:background .18s,border-color .18s}
.gp-cb:hover{border-color:rgba(124,176,255,.8)}.gp-cb:checked{background:rgba(124,176,255,.3);border-color:#7cb0ff}
.gp-cb::after{content:"";width:4px;height:8px;border:solid #d6e6ff;border-width:0 1.6px 1.6px 0;transform:rotate(45deg) scale(0) translate(-1px,-1px);transition:transform .16s ease}
.gp-cb:checked::after{transform:rotate(45deg) scale(1) translate(-1px,-1px)}.gp-cb.pop:checked::after{animation:gpck .26s ease-out}
@keyframes gpck{0%{transform:rotate(45deg) scale(.1) translate(-1px,-1px)}60%{transform:rotate(45deg) scale(1.25) translate(-1px,-1px)}100%{transform:rotate(45deg) scale(1) translate(-1px,-1px)}}
.gp-pri{-webkit-appearance:none;appearance:none;border:0;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:500;cursor:pointer;outline:0;text-align:center;transition:background .15s}
.gp-pri.p-high{background:rgba(228,154,166,.17);color:#f0b9c1}.gp-pri.p-medium{background:rgba(230,194,122,.16);color:#ecd49c}.gp-pri.p-low{background:rgba(143,184,232,.16);color:#aecbee}
.gp-pri option{background:#1d2027;color:#e8ebf1}.gp-pri:focus-visible{box-shadow:0 0 0 2px rgba(124,176,255,.5)}
.gp-wc.p{justify-content:space-between;gap:6px}.gp-rowx{opacity:0}.gp-wr:hover .gp-rowx{opacity:1}
.gp-wk-empty{padding:22px 14px;font-size:13px;color:var(--mu);text-align:center;border-bottom:1px solid rgba(255,255,255,.05)}
.gp-wk-sum{display:flex;gap:18px;flex-wrap:wrap;align-items:center;padding:12px 4px 0;font-size:12.5px;color:var(--c-mu,#a8afbd)}.gp-wk-sum b{color:var(--tx);font-weight:600;font-variant-numeric:tabular-nums}.gp-wk-sum .tot{font-size:14px;color:var(--tx)}.gp-wk-sum .tot b{font-size:16px}
@media(max-width:640px){.gp-wr{grid-template-columns:64px minmax(0,1fr) 96px;grid-template-areas:"d n p" "d c p";padding:4px 0}.gp-wr.h{display:none}.gp-wr .d{grid-area:d}.gp-wr .n{grid-area:n}.gp-wr .c{grid-area:c;justify-content:flex-start}.gp-wr .p{grid-area:p;flex-direction:column;align-items:flex-end;justify-content:center}
  .gp-wc{padding:0 5px}.gp-dcell{padding:0 4px;flex-direction:column;height:auto;align-items:flex-start;gap:0}.gp-dcell em{margin:0}.gp-cost{text-align:left;font-size:12.5px;color:var(--c-mu,#a8afbd);padding-top:0}.gp-rowx{opacity:1}.gp-grip{display:none}.gp-wk-sum{gap:10px 14px}}
@media(prefers-reduced-motion:reduce){.gp *{animation:none!important;transition:none!important}.gp-backdrop,.gp-modal{animation:none!important}}
`;
export function ensureGoalsStyle() {
  if (typeof document === "undefined" || document.getElementById("gp-style")) return;
  const s = document.createElement("style"); s.id = "gp-style"; s.textContent = CSS; document.head.appendChild(s);
}
