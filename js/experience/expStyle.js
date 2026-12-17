// CSS riêng cho Experience (tiền tố .xp-), chèn 1 lần vào <head>. Không đụng module khác.
const CSS = `
.xp{--bg:rgba(255,255,255,.04);--bd:rgba(255,255,255,.08);--bd2:rgba(255,255,255,.18);--acc:var(--gold,#8b9cfb);--tx:var(--text,#e8ecf5);--mu:#a2a9b8;--pos:#5ccf8e;--neg:#ef6b7b;--mil:#8ab4ff;--r:16px;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Inter,system-ui,sans-serif;color:var(--tx);display:flex;flex-direction:column;gap:18px;margin-top:14px;letter-spacing:-.005em}
.xp *{font-family:inherit}.xp h2{font-size:24px;font-weight:700;letter-spacing:-.02em;margin:0;color:var(--tx)}.xp h3{font-size:17px;font-weight:650;margin:0;color:var(--tx)}.xp h4{margin:0}
.xp-mu{color:var(--mu);font-size:12.5px}.xp-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.xp-eye{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--mu);margin-bottom:4px}
.xp-head{display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap}
.xp-btn{border:1px solid var(--bd);background:rgba(255,255,255,.05);color:var(--tx);padding:8px 15px;border-radius:999px;font-size:13px;cursor:pointer;transition:background .16s,border-color .16s,transform .12s;white-space:nowrap;line-height:1.2;display:inline-flex;align-items:center;gap:6px}
.xp-btn:hover{background:rgba(255,255,255,.11);border-color:var(--bd2)}.xp-btn:active{transform:scale(.97)}.xp-btn.sm{padding:5px 12px;font-size:12px}
.xp-btn.pri{background:var(--acc);border-color:var(--acc);color:#0b0e17;font-weight:600}.xp-btn.pri:hover{filter:brightness(1.08)}.xp-btn.dng{color:#fca5a5;border-color:rgba(248,113,113,.35)}
.xp-ico{width:28px;height:28px;border-radius:9px;border:0;background:transparent;color:var(--mu);cursor:pointer;font-size:14px;display:inline-flex;align-items:center;justify-content:center;transition:background .15s,color .15s}.xp-ico:hover{background:rgba(255,255,255,.1);color:var(--tx)}.xp-ico.x:hover{color:#fca5a5}
.xp-seg,.xp-tabs{display:inline-flex;background:rgba(255,255,255,.05);border-radius:999px;padding:3px;gap:2px;max-width:100%;overflow-x:auto}
.xp-seg button,.xp-tabs button{border:0;background:transparent;color:var(--mu);padding:7px 15px;border-radius:999px;font-size:13px;cursor:pointer;transition:all .16s;white-space:nowrap}
.xp-seg button.on,.xp-tabs button.on{background:rgba(255,255,255,.16);color:var(--tx);font-weight:600}.xp-tabs{align-self:flex-start}
.xp-in{background:rgba(255,255,255,.05);border:1px solid var(--bd);color:var(--tx);border-radius:11px;padding:8px 12px;font-size:13.5px;min-width:0;outline:0;transition:border-color .15s,background .15s;width:auto}
.xp-in:focus{border-color:var(--acc);background:rgba(255,255,255,.07)}select.xp-in{cursor:pointer}select.xp-in option{background:#141b2d;color:#e8ecf5}textarea.xp-in{width:100%;resize:vertical;line-height:1.5}
.xp-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(240px,1.8fr);gap:12px}
.xp-stat{background:var(--bg);border:1px solid var(--bd);border-radius:14px;padding:13px 15px;display:flex;flex-direction:column;gap:3px;transition:border-color .18s,transform .18s}.xp-stat:hover{border-color:var(--bd2);transform:translateY(-1px)}
.xp-stat small{font-size:11.5px;color:var(--mu)}.xp-stat b{font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.1}.xp-stat em{font-style:normal;font-size:11.5px;color:var(--mu)}
.xp-bars{display:flex;align-items:flex-end;gap:8px;height:62px;margin-top:6px}.xp-bars div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:2px;font-size:10.5px;color:var(--tx)}.xp-bars i{display:block;width:100%;max-width:26px;background:var(--acc);opacity:.85;border-radius:5px 5px 2px 2px;transition:height .3s}.xp-bars em{font-size:10px;color:var(--mu)}
.xp-otd{background:linear-gradient(135deg,rgba(139,156,251,.14),rgba(167,139,250,.08));border:1px solid rgba(139,156,251,.28);border-radius:14px;padding:13px 16px}
.xp-otd-h{display:flex;gap:10px;align-items:baseline;margin-bottom:8px}.xp-otd-l{display:flex;gap:8px;flex-wrap:wrap}
.xp-otd-i{border:0;background:rgba(255,255,255,.07);color:var(--tx);padding:6px 12px;border-radius:999px;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:background .15s}.xp-otd-i:hover{background:rgba(255,255,255,.14)}.xp-otd-i i{width:8px;height:8px;border-radius:50%}.xp-otd-i span{color:var(--mu);font-size:12px}
.xp-body{display:flex;flex-direction:column;gap:14px;min-height:240px;animation:xpin .28s ease}@keyframes xpin{from{opacity:0;transform:translateY(6px)}}
.xp-sec-h{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.xp-tool{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.xp-search{flex:1;min-width:220px;max-width:380px}
.xp-chips{display:flex;gap:7px;flex-wrap:wrap}.xp-chip{border:1px solid var(--bd);background:transparent;color:var(--mu);padding:5px 13px;border-radius:999px;font-size:12.5px;cursor:pointer;transition:all .15s}
.xp-chip:hover{color:var(--tx);border-color:var(--bd2)}.xp-chip.on{background:color-mix(in srgb,var(--c,var(--acc)) 24%,transparent);border-color:color-mix(in srgb,var(--c,var(--acc)) 60%,transparent);color:var(--tx);font-weight:600}
.xp-badge{display:inline-flex;align-items:center;font-size:11px;font-weight:600;padding:2px 10px;border-radius:999px;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}
.xp-pill{font-size:11px;color:var(--mu);padding:2px 10px;border-radius:999px;background:rgba(255,255,255,.06)}
.xp-yh{display:flex;align-items:baseline;gap:10px;margin-top:8px}.xp-yh b{font-size:21px;font-weight:700;letter-spacing:-.02em}.xp-yh span{color:var(--mu);font-size:12.5px}
.xp-albums{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:18px}
.xp-acard{cursor:pointer;border-radius:var(--r);transition:transform .22s ease;outline:0}.xp-acard:hover{transform:translateY(-3px)}.xp-acard:focus-visible .xp-thumb{box-shadow:0 0 0 2px var(--acc)}
.xp-thumb{position:relative;aspect-ratio:16/9;border-radius:var(--r);overflow:hidden;background:linear-gradient(135deg,#1c2338,#151a29);border:1px solid var(--bd);transition:box-shadow .22s}.xp-acard:hover .xp-thumb{box-shadow:0 14px 34px rgba(0,0,0,.4)}
.xp-thumb img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .35s,transform .5s}.xp-thumb img.xp-loaded,.xp-thumb img[data-ok][src]{opacity:1}.xp-acard:hover .xp-thumb img{transform:scale(1.04)}
.xp-ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px;opacity:.5}
.xp-cnt{position:absolute;right:10px;bottom:10px;background:rgba(10,13,22,.72);backdrop-filter:blur(8px);color:#fff;font-size:11.5px;padding:3px 10px;border-radius:999px}
.xp-ab{padding:10px 3px 0}.xp-ab b{font-size:15px;font-weight:620;display:block;margin-bottom:2px}
.xp-ahead h2{margin-bottom:4px}.xp-ahead p{margin:10px 0 0;line-height:1.6;color:#cdd3df;max-width:760px}
.xp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
.xp-tile{position:relative;aspect-ratio:4/3;border-radius:13px;overflow:hidden;background:#171c2c;cursor:pointer;border:1px solid var(--bd);outline:0;transition:transform .2s}.xp-tile:hover{transform:scale(1.015)}.xp-tile:focus-visible{box-shadow:0 0 0 2px var(--acc)}
.xp-tile img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .3s}.xp-tile img.xp-loaded,.xp-tile img[data-ok][src]{opacity:1}.xp-tile.sm{aspect-ratio:1}
.xp-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:42px;height:42px;border-radius:50%;background:rgba(10,13,22,.62);backdrop-filter:blur(6px);color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;padding-left:3px}.xp-play.sm{width:28px;height:28px;font-size:11px}
.xp-covb{position:absolute;left:8px;top:8px;background:var(--acc);color:#0b0e17;font-size:10.5px;font-weight:700;padding:2px 9px;border-radius:999px}
.xp-tact{position:absolute;right:6px;top:6px;display:flex;gap:4px;opacity:0;transition:opacity .15s}.xp-tile:hover .xp-tact{opacity:1}
.xp-tact button{width:28px;height:28px;border-radius:9px;border:0;background:rgba(10,13,22,.7);backdrop-filter:blur(6px);color:#fff;cursor:pointer;font-size:13px}.xp-tact button:hover{background:var(--acc);color:#0b0e17}
.xp-news{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:start}
.xp-col{display:flex;flex-direction:column;gap:10px}.xp-colh{display:flex;justify-content:space-between;align-items:center;padding:10px 4px;border-bottom:2px solid color-mix(in srgb,var(--c) 55%,transparent)}.xp-colh b{font-size:16px;color:var(--c);margin-right:8px}.xp-colh span{color:var(--mu);font-size:13px}
.xp-ncard{position:relative;background:var(--bg);border:1px solid var(--bd);border-left:3px solid var(--c);border-radius:13px;padding:13px 15px;cursor:pointer;display:flex;flex-direction:column;gap:5px;transition:background .18s,transform .18s,border-color .18s;outline:0}
.xp-ncard:hover,.xp-ncard:focus-visible{background:color-mix(in srgb,var(--c) 8%,rgba(255,255,255,.04));transform:translateY(-2px);border-color:color-mix(in srgb,var(--c) 40%,transparent)}
.xp-nd{font-size:12px;color:var(--mu)}.xp-ncard b{font-size:15px;font-weight:620}.xp-ncard p{margin:0;font-size:13px;color:#c3c9d6;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.xp-tl{position:relative;padding-left:30px;margin-top:6px}.xp-tl::before{content:"";position:absolute;left:9px;top:8px;bottom:8px;width:2px;background:linear-gradient(var(--bd2),var(--bd))}
.xp-tly{font-size:20px;font-weight:700;margin:18px 0 10px -30px;padding-left:30px;letter-spacing:-.02em}.xp-tly:first-child{margin-top:0}
.xp-ti{position:relative;margin-bottom:12px}.xp-dotl{position:absolute;left:-27px;top:20px;width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 0 4px #10131c,0 0 0 5px color-mix(in srgb,var(--c) 40%,transparent)}
.xp-tcard{background:var(--bg);border:1px solid var(--bd);border-radius:14px;padding:14px 17px;cursor:pointer;display:flex;flex-direction:column;gap:6px;transition:background .18s,transform .18s,border-color .18s;outline:0}
.xp-tcard:hover,.xp-tcard:focus-visible{background:rgba(255,255,255,.07);transform:translateX(3px);border-color:var(--bd2)}.xp-td{font-weight:650;font-size:13px;font-variant-numeric:tabular-nums}.xp-tcard b{font-size:16px;font-weight:640}.xp-tcard p{margin:0;font-size:13.5px;color:#c3c9d6;line-height:1.5}
.xp-facts{display:flex;gap:8px;flex-wrap:wrap}.xp-facts span{font-size:12px;background:rgba(255,255,255,.06);padding:3px 10px;border-radius:8px}.xp-facts em{font-style:normal;color:var(--mu);margin-right:4px}
.xp-lessons{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}
.xp-lcard{background:var(--bg);border:1px solid var(--bd);border-radius:14px;padding:16px 18px;cursor:pointer;display:flex;flex-direction:column;gap:12px;transition:background .18s,transform .18s;outline:0}.xp-lcard:hover{background:rgba(255,255,255,.07);transform:translateY(-2px)}
.xp-lcard blockquote{margin:0;font-size:15px;line-height:1.6;border-left:3px solid var(--c);padding-left:13px;color:#e4e8f0}.xp-lcard b{font-size:13px}.xp-dotc{width:8px;height:8px;border-radius:50%;background:var(--c)}
.xp-bacard{background:var(--bg);border:1px solid var(--bd);border-radius:15px;padding:16px 18px}.xp-bah{display:flex;align-items:baseline;gap:12px;margin-bottom:8px}.xp-bah b{font-size:22px;font-weight:700}
.xp-bar{display:grid;grid-template-columns:130px 1fr 26px 1fr auto;gap:12px;align-items:start;padding:11px 0;border-top:1px solid var(--bd);font-size:13.5px}.xp-bas{font-weight:620}.xp-bab{color:var(--mu)}.xp-baa{color:var(--acc);text-align:center}.xp-baf{color:var(--pos);font-weight:550}.xp-bn{grid-column:2/5;color:var(--mu);font-size:12.5px}.xp-bn:empty{display:none}
.xp-acts{display:flex;opacity:.35;transition:opacity .15s}.xp-bar:hover .xp-acts{opacity:1}
.xp-ystats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}.xp-ystats div{background:var(--bg);border:1px solid var(--bd);border-radius:14px;padding:14px;text-align:center}.xp-ystats b{font-size:28px;font-weight:700;display:block}.xp-ystats small{color:var(--mu);font-size:12px}
.xp-ysec{background:var(--bg);border:1px solid var(--bd);border-radius:15px;padding:16px 18px}.xp-ysec h4{font-size:14px;margin-bottom:8px}.xp-ysec h4 span{color:var(--mu);font-weight:400;margin-left:6px}
.xp-yi{padding:8px 4px;border-top:1px solid var(--bd);font-size:14px;cursor:pointer;display:flex;gap:10px;flex-wrap:wrap;border-radius:6px;transition:background .15s}.xp-yi:first-of-type{border-top:0}.xp-yi:hover{background:rgba(255,255,255,.04)}.xp-yi span{color:var(--mu);font-variant-numeric:tabular-nums;min-width:42px}
.xp-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:54px 20px;border:1px dashed var(--bd2);border-radius:18px;color:var(--mu)}.xp-empty b{color:var(--tx);font-size:16px}.xp-empty p{margin:0 0 8px;max-width:420px;line-height:1.55;font-size:13.5px}.xp-ei{font-size:38px;opacity:.8}.xp-empty.sm{padding:22px 16px;border-radius:13px}
.xp-backdrop{position:fixed;inset:0;background:rgba(5,8,16,.64);backdrop-filter:blur(8px);z-index:1200;display:flex;align-items:center;justify-content:center;padding:14px;animation:xpf .18s ease}@keyframes xpf{from{opacity:0}}
.xp-modal{width:100%;max-width:600px;max-height:92vh;overflow:auto;background:#10172a;border:1px solid var(--bd2);border-radius:20px;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.55);display:flex;flex-direction:column;gap:14px;animation:xpu .24s cubic-bezier(.2,.8,.2,1)}.xp-modal.wide{max-width:700px}
@keyframes xpu{from{opacity:0;transform:translateY(12px) scale(.985)}}
.xp-mh{display:flex;justify-content:space-between;align-items:center;gap:10px}.xp-dt{font-size:24px;font-weight:700;letter-spacing:-.02em;margin:0;line-height:1.25}
.xp-ds h4{font-size:11.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--mu);font-weight:600;margin-bottom:5px}.xp-ds p{margin:0;line-height:1.65;font-size:14.5px;color:#dde2ec}
.xp-dfacts{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}.xp-dfacts div{background:rgba(255,255,255,.05);border-radius:11px;padding:9px 12px}.xp-dfacts em{display:block;font-style:normal;font-size:11.5px;color:var(--mu)}.xp-dfacts b{font-size:14px;font-weight:600}
.xp-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}
.xp-fg{display:grid;grid-template-columns:1fr 1fr;gap:12px}.xp-fg .w,.xp-fg>.w{grid-column:1/-1}.xp-fl{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--mu)}.xp-fl .xp-in{width:100%}
.xp-more{border:1px solid var(--bd);border-radius:13px;padding:2px 14px 14px}.xp-more summary{cursor:pointer;padding:11px 0;font-size:13.5px;color:var(--tx);font-weight:550}
.xp-fact{display:grid;grid-template-columns:1fr 1fr 30px;gap:8px;margin-bottom:8px}
.xp-attl{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}.xp-att{position:relative;width:78px;height:58px;border-radius:10px;overflow:hidden;background:#171c2c}.xp-att img{width:100%;height:100%;object-fit:cover;display:block}
.xp-att button{position:absolute;right:3px;top:3px;width:20px;height:20px;border-radius:50%;border:0;background:rgba(10,13,22,.78);color:#fff;font-size:10px;cursor:pointer}
.xp-mf{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--bd)}
.xp-light{position:fixed;inset:0;z-index:1400;background:rgba(4,6,12,.94);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;animation:xpf .2s ease}
.xp-stage{max-width:94vw;max-height:80vh;display:flex;align-items:center;justify-content:center}.xp-stage img,.xp-stage video{max-width:94vw;max-height:80vh;border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.6);object-fit:contain;background:#000}
.xp-lbx,.xp-lbn{position:absolute;border:0;background:rgba(255,255,255,.1);color:#fff;cursor:pointer;border-radius:50%;transition:background .15s;z-index:2}.xp-lbx:hover,.xp-lbn:hover{background:rgba(255,255,255,.22)}
.xp-lbx{top:16px;right:16px;width:40px;height:40px;font-size:16px}.xp-lbn{top:50%;transform:translateY(-50%);width:46px;height:46px;font-size:26px;line-height:1}.xp-lbn.prev{left:16px}.xp-lbn.next{right:16px}
.xp-lbf{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:rgba(20,24,38,.8);backdrop-filter:blur(10px);padding:8px 12px;border-radius:999px;max-width:94vw;flex-wrap:wrap;justify-content:center}
.xp-cap{background:transparent;border:0;border-bottom:1px solid rgba(255,255,255,.2);color:#fff;font-size:13px;padding:4px 2px;outline:0;min-width:180px}.xp-cap:focus{border-color:var(--acc)}
.xp-cst{display:flex;align-items:center;gap:9px;font-size:14px}.xp-sdot{width:10px;height:10px;border-radius:50%;background:#6b7280}.xp-sdot.on{background:var(--pos);box-shadow:0 0 0 4px rgba(92,207,142,.18)}.xp-sdot.warn{background:#e6c27a;box-shadow:0 0 0 4px rgba(230,194,122,.18)}
.xp-qbar{height:6px;border-radius:999px;background:rgba(255,255,255,.09);overflow:hidden;margin:6px 0}.xp-qbar i{display:block;height:100%;background:var(--acc);border-radius:999px;transition:width .25s}
.xp-chk{display:flex;gap:9px;align-items:center;font-size:13.5px;cursor:pointer}.xp-chk input{accent-color:var(--acc);width:16px;height:16px}
.xp-csum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.xp-csum div{background:rgba(255,255,255,.05);border-radius:12px;padding:10px;text-align:center}.xp-csum b{font-size:20px;display:block}.xp-csum small{color:var(--mu);font-size:11.5px}
.xp-modal code{background:rgba(255,255,255,.08);padding:1px 6px;border-radius:6px;font-size:12px}.xp-btn[disabled]{opacity:.45;pointer-events:none}
.xp-cloud{position:absolute;left:8px;bottom:8px;font-size:11px;line-height:1;padding:4px 6px;border-radius:999px;background:rgba(10,13,22,.72);backdrop-filter:blur(6px);color:#bfe9cf}.xp-cloud.pending{color:#f0d28a}.xp-cloud.error{color:#f0b4bc}
.xp-upq{position:fixed;right:16px;bottom:16px;z-index:1300;width:290px;background:rgba(20,26,42,.94);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:13px 15px;box-shadow:0 18px 50px rgba(0,0,0,.5);color:#e8ecf5;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Inter,system-ui,sans-serif;font-size:13px;display:flex;flex-direction:column;gap:6px;animation:xpu .22s ease}
.xp-upq[hidden]{display:none}.xp-uph{display:flex;justify-content:space-between;gap:8px}.xp-upr{display:flex;justify-content:space-between;gap:8px;color:#a2a9b8;font-size:12px}.xp-upr span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.xp-upr em{font-style:normal}
.xp-upq .xp-btn{border:1px solid rgba(255,255,255,.12);background:#8b9cfb;color:#0b0e17;border-radius:999px;padding:5px 12px;font-size:12px;cursor:pointer;font-weight:600;align-self:flex-start}
@media(max-width:640px){.xp-upq{left:12px;right:12px;width:auto;bottom:72px}.xp-csum{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:1100px){.xp-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.xp-chart{grid-column:1/-1}.xp-news{grid-template-columns:1fr}.xp-ystats{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:640px){.xp-fg{grid-template-columns:1fr}.xp-albums{grid-template-columns:1fr}.xp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.xp-bar{grid-template-columns:1fr 24px 1fr auto}.xp-bas{grid-column:1/-1}.xp-bn{grid-column:1/-1}.xp-tact{opacity:1}.xp-modal{padding:16px;border-radius:16px}.xp-tl{padding-left:24px}.xp-dotl{left:-22px}.xp-tly{margin-left:-24px;padding-left:24px}.xp-lbn{width:38px;height:38px}.xp-cap{min-width:120px}.xp-ystats{grid-template-columns:repeat(2,minmax(0,1fr))}.xp-lessons{grid-template-columns:1fr}.xp-fact{grid-template-columns:1fr 30px}.xp-fact [data-fv]{grid-column:1}}
@media(prefers-reduced-motion:reduce){.xp *{animation:none!important;transition:none!important}.xp-backdrop,.xp-modal,.xp-light{animation:none!important}}
`;
export function ensureExpStyle() {
  if (typeof document === "undefined" || document.getElementById("xp-style")) return;
  const s = document.createElement("style"); s.id = "xp-style"; s.textContent = CSS; document.head.appendChild(s);
}
