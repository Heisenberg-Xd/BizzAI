import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";

const BASE = "http://127.0.0.1:8000";

// ─────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────
const STYLES = `
:root {
  --bg:       #07090f;
  --surf:     #0c0f1a;
  --elev:     #111526;
  --over:     #181d30;
  --b0:       rgba(255,255,255,0.05);
  --b1:       rgba(255,255,255,0.09);
  --b2:       rgba(255,255,255,0.16);
  --t0:       #eef1f8;
  --t1:       #8892a4;
  --t2:       #4a5368;
  --blue:     #4f8ef7;
  --blue-lo:  rgba(79,142,247,0.18);
  --blue-glo: rgba(79,142,247,0.3);
  --green:    #2dd4a0;
  --green-lo: rgba(45,212,160,0.14);
  --amber:    #f0b429;
  --amber-lo: rgba(240,180,41,0.15);
  --red:      #f06060;
  --red-lo:   rgba(240,96,96,0.12);
  --purple:   #a78bfa;
  --cyan:     #22d3ee;
  --r1: 6px; --r2: 10px; --r3: 16px;
  --font: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --mono: 'SF Mono','Fira Code','Cascadia Code','Consolas',monospace;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg)}

.root{background:var(--bg);color:var(--t0);font-family:var(--font);min-height:100vh;position:relative;overflow-x:hidden}
.root::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;
  background-image:linear-gradient(rgba(79,142,247,0.025) 1px,transparent 1px),
    linear-gradient(90deg,rgba(79,142,247,0.025) 1px,transparent 1px);
  background-size:48px 48px}
.root::after{content:'';position:fixed;top:0;left:50%;transform:translateX(-50%);
  width:900px;height:1px;z-index:0;pointer-events:none;
  background:linear-gradient(90deg,transparent,var(--blue),transparent);
  box-shadow:0 0 100px 24px rgba(79,142,247,0.1)}
.z1{position:relative;z-index:1}

/* NAV */
.nav{height:52px;border-bottom:1px solid var(--b0);display:flex;align-items:center;
  padding:0 20px;background:rgba(7,9,15,0.85);backdrop-filter:blur(14px);
  position:sticky;top:0;z-index:50;gap:0}
.nav-logo{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700;
  letter-spacing:-0.3px;color:var(--t0)}
.nav-gem{width:26px;height:26px;border-radius:8px;
  background:linear-gradient(135deg,var(--blue),#2152c8);
  display:flex;align-items:center;justify-content:center;font-size:12px;
  box-shadow:0 0 18px var(--blue-lo)}
.nav-div{width:1px;height:18px;background:var(--b1);margin:0 14px}
.nav-sub{font-size:11px;color:var(--t2);letter-spacing:.03em}
.nav-right{margin-left:auto;display:flex;align-items:center;gap:10px}
.nav-pill{display:flex;align-items:center;gap:5px;padding:3px 10px;border-radius:20px;
  border:1px solid var(--b1);font-size:10px;font-family:var(--mono);
  color:var(--t2);background:var(--surf);transition:all .3s}
.nav-pill.on{border-color:rgba(45,212,160,.4);background:var(--green-lo);color:var(--green)}
.nav-dot{width:5px;height:5px;border-radius:50%;background:var(--t2)}
.nav-pill.on .nav-dot{background:var(--green);box-shadow:0 0 5px var(--green);
  animation:blink 2s ease-in-out infinite}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.5}}

/* STATS BAR */
.stats-bar{display:flex;border-bottom:1px solid var(--b0);background:var(--surf)}
.sc{flex:1;padding:14px 20px;border-right:1px solid var(--b0);transition:background .2s;cursor:default}
.sc:last-child{border-right:none}
.sc:hover{background:var(--elev)}
.sv{font-size:28px;font-weight:700;line-height:1;letter-spacing:-1px}
.sv.bl{color:var(--blue)}
.sv.gr{color:var(--green)}
.sv.am{color:var(--amber)}
.sv.pu{color:var(--purple)}
.sk{font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--t2);margin-top:3px}

/* LAYOUT */
.layout{display:grid;grid-template-columns:300px 1fr 340px;
  height:calc(100vh - 52px);overflow:hidden}
.pane{border-right:1px solid var(--b0);display:flex;flex-direction:column;overflow:hidden}
.pane:last-child{border-right:none}
.pane-hd{padding:12px 16px;border-bottom:1px solid var(--b0);
  display:flex;align-items:center;justify-content:space-between;
  flex-shrink:0;background:var(--surf)}
.pane-title{font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;
  color:var(--t2);display:flex;align-items:center;gap:7px}
.pane-n{width:16px;height:16px;border-radius:4px;background:var(--over);
  border:1px solid var(--b1);font-size:8px;font-weight:700;
  display:flex;align-items:center;justify-content:center;color:var(--t2)}
.pane-badge{font-size:9px;font-family:var(--mono);color:var(--t2);
  padding:2px 7px;border-radius:3px;background:var(--over);border:1px solid var(--b0)}
.pane-body{flex:1;overflow-y:auto;padding:14px}
.pane-body::-webkit-scrollbar{width:3px}
.pane-body::-webkit-scrollbar-thumb{background:var(--over);border-radius:2px}

/* DROP ZONE */
.dz{border:1.5px dashed var(--b1);border-radius:var(--r3);padding:26px 18px;
  text-align:center;cursor:pointer;position:relative;transition:all .2s;background:var(--surf)}
.dz:hover,.dz.drag{border-color:var(--blue);border-style:solid;
  background:rgba(79,142,247,.04);box-shadow:0 0 0 4px rgba(79,142,247,.07)}
.dz input{position:absolute;inset:0;opacity:0;cursor:pointer}
.dz-ico{width:40px;height:40px;background:var(--over);border:1px solid var(--b1);
  border-radius:var(--r2);display:flex;align-items:center;justify-content:center;
  margin:0 auto 10px;font-size:18px;transition:all .2s}
.dz:hover .dz-ico,.dz.drag .dz-ico{border-color:var(--blue);background:var(--blue-lo);
  box-shadow:0 0 14px var(--blue-lo)}
.dz-t{font-size:12px;font-weight:600;color:var(--t0)}
.dz-s{font-size:10px;color:var(--t2);margin-top:5px;line-height:1.7}
.dz-s span{color:var(--blue)}

/* FILE LIST */
.flist{margin-top:10px;display:flex;flex-direction:column;gap:2px}
.frow{display:flex;align-items:center;gap:8px;padding:7px 9px;
  border-radius:var(--r1);background:var(--elev);border:1px solid var(--b0);transition:all .15s}
.frow:hover{border-color:var(--b1);background:var(--over)}
.fidx{font-size:9px;font-family:var(--mono);color:var(--t2);width:18px;flex-shrink:0;text-align:right}
.fnam{flex:1;font-size:10px;color:var(--t0);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.frm{width:18px;height:18px;border-radius:3px;background:transparent;border:none;
  cursor:pointer;color:var(--t2);font-size:11px;display:flex;align-items:center;
  justify-content:center;transition:all .15s;flex-shrink:0}
.frm:hover{background:var(--red-lo);color:var(--red)}

/* BUTTONS */
.btn{width:100%;margin-top:10px;padding:10px 18px;background:var(--blue);
  color:#fff;border:none;border-radius:var(--r2);font-family:var(--font);
  font-size:12px;font-weight:600;cursor:pointer;position:relative;overflow:hidden;
  transition:all .2s;box-shadow:0 4px 14px rgba(79,142,247,.3)}
.btn::before{content:'';position:absolute;inset:0;
  background:linear-gradient(135deg,rgba(255,255,255,.12) 0%,transparent 55%);pointer-events:none}
.btn:hover:not(:disabled){background:#3a7ef0;box-shadow:0 4px 22px rgba(79,142,247,.5);transform:translateY(-1px)}
.btn:disabled{opacity:.3;cursor:not-allowed;box-shadow:none;transform:none}
.btn-ghost{width:100%;margin-top:5px;padding:8px 18px;background:transparent;
  color:var(--t2);border:1px solid var(--b0);border-radius:var(--r2);
  font-family:var(--font);font-size:11px;cursor:pointer;transition:all .15s}
.btn-ghost:hover{background:var(--red-lo);color:var(--red);border-color:rgba(240,96,96,.25)}

/* PROGRESS */
.prog{margin-top:12px}
.prog-track{height:2px;background:var(--over);border-radius:2px;overflow:hidden}
.prog-fill{height:100%;background:linear-gradient(90deg,var(--blue),var(--cyan));
  border-radius:2px;transition:width .4s ease;box-shadow:0 0 8px var(--blue-lo)}
.prog-log{margin-top:8px;display:flex;flex-direction:column;gap:2px}
.prog-row{display:flex;gap:7px;font-size:9px;font-family:var(--mono)}
.prog-step{color:var(--blue)}
.prog-txt{color:var(--t2)}

/* ERROR */
.err{margin-top:8px;padding:9px 11px;border-radius:var(--r2);
  background:var(--red-lo);border:1px solid rgba(240,96,96,.25);
  display:flex;gap:7px;font-size:10px;color:var(--red)}

/* DOC TABLE */
.dtbl{width:100%;border-collapse:collapse;margin-top:12px}
.dtbl thead tr{border-bottom:1px solid var(--b0)}
.dtbl th{font-size:9px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;
  color:var(--t2);padding:6px 8px;text-align:left}
.dtbl td{padding:5px 8px;font-size:10px;
  border-bottom:1px solid rgba(255,255,255,.035);vertical-align:middle}
.dtbl tbody tr{cursor:pointer;transition:background .1s}
.dtbl tbody tr:hover td{background:var(--elev)}
.ltag{font-size:8px;font-family:var(--mono);font-weight:600;padding:1px 5px;
  border-radius:3px;background:var(--blue-lo);border:1px solid rgba(79,142,247,.25);color:var(--blue)}
.ltag.en{background:var(--green-lo);border-color:rgba(45,212,160,.25);color:var(--green)}

/* SECTION LABEL */
.slbl{font-size:9px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;
  color:var(--t2);margin:14px 0 7px;display:flex;align-items:center;gap:7px}
.slbl::after{content:'';flex:1;height:1px;background:var(--b0)}

/* ── VISUALIZATIONS ── */
.viz-grid{display:flex;flex-direction:column;gap:12px}
.viz-card{border:1px solid var(--b0);border-radius:var(--r3);background:var(--surf);
  overflow:hidden;transition:border-color .2s;animation:fadeUp .35s ease both}
@keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.viz-card:hover{border-color:var(--b1)}
.viz-card-hd{padding:10px 14px;border-bottom:1px solid var(--b0);
  background:var(--elev);display:flex;align-items:center;justify-content:space-between}
.viz-card-title{font-size:10px;font-weight:600;letter-spacing:.06em;
  text-transform:uppercase;color:var(--t1)}
.viz-card-sub{font-size:9px;color:var(--t2)}
.viz-card-body{padding:14px}

/* WORD CLOUD */
.wcloud{display:flex;flex-wrap:wrap;gap:5px;align-items:center;line-height:1.4}
.wc-word{padding:3px 9px;border-radius:20px;cursor:default;
  transition:all .15s;border:1px solid transparent;white-space:nowrap}
.wc-word:hover{transform:scale(1.08)}

/* BAR CHART */
.bar-chart{display:flex;flex-direction:column;gap:4px}
.bar-row{display:flex;align-items:center;gap:8px}
.bar-lbl{font-size:9px;color:var(--t2);width:80px;flex-shrink:0;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right}
.bar-lbl.left{text-align:left}
.bar-track{flex:1;height:6px;background:var(--over);border-radius:3px;overflow:hidden}
.bar-fill{height:100%;border-radius:3px;transition:width .8s ease}
.bar-val{font-size:9px;font-family:var(--mono);color:var(--t2);
  width:36px;flex-shrink:0;text-align:right}

/* DONUT */
.donut-wrap{display:flex;align-items:center;gap:16px}
.donut-legend{display:flex;flex-direction:column;gap:6px;flex:1}
.donut-leg-row{display:flex;align-items:center;gap:6px;font-size:10px}
.donut-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.donut-leg-lbl{color:var(--t1);flex:1}
.donut-leg-val{font-family:var(--mono);color:var(--t2)}

/* SENTIMENT ARC */
.sent-arc-wrap{display:flex;align-items:center;justify-content:space-between;gap:10px}
.sent-stacked{display:flex;height:8px;border-radius:4px;overflow:hidden;flex:1}
.sent-seg{height:100%;transition:width .8s ease}
.sent-labels{display:flex;justify-content:space-between;margin-top:4px}
.sent-lab{font-size:9px;font-family:var(--mono);color:var(--t2)}

/* SIMILARITY HEATMAP */
.heat-wrap{overflow-x:auto}
.heat-table{border-collapse:collapse}
.heat-cell{width:28px;height:28px;font-size:8px;font-family:var(--mono);
  text-align:center;vertical-align:middle;border:1px solid var(--b0)}
.heat-lbl{font-size:8px;color:var(--t2);padding:2px 4px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60px}

/* SCATTER-LIKE readability vs vocab */
.bubble-wrap{position:relative;width:100%;height:160px}
.bubble{position:absolute;border-radius:50%;display:flex;align-items:center;
  justify-content:center;font-size:8px;font-weight:600;color:#fff;
  transition:all .3s;cursor:default;text-align:center;line-height:1.2}
.bubble:hover{z-index:10;transform:scale(1.15)}

/* TIMELINE DENSITY */
.density-bars{display:flex;align-items:flex-end;gap:2px;height:48px}
.d-bar{flex:1;border-radius:2px 2px 0 0;min-width:3px;transition:height .6s ease}

/* SPARKLINE */
.sparkline{display:flex;align-items:flex-end;gap:1px;height:32px}
.sp-bar{flex:1;border-radius:1px 1px 0 0;min-width:2px}

/* DOC SELECTOR TABS */
.doc-tabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px}
.doc-tab{padding:4px 10px;border-radius:var(--r1);border:1px solid var(--b0);
  font-size:9px;font-family:var(--mono);cursor:pointer;transition:all .15s;
  background:var(--over);color:var(--t2)}
.doc-tab.on{background:var(--blue-lo);border-color:rgba(79,142,247,.35);color:var(--blue)}
.doc-tab:hover:not(.on){border-color:var(--b1);color:var(--t1)}

/* EMPTY */
.empty{display:flex;flex-direction:column;align-items:center;justify-content:center;
  min-height:240px;gap:8px;text-align:center;padding:20px}
.empty-ico{width:44px;height:44px;border-radius:var(--r2);background:var(--elev);
  border:1px solid var(--b0);display:flex;align-items:center;justify-content:center;
  font-size:20px;margin-bottom:4px}
.empty-t{font-size:12px;font-weight:600;color:var(--t1)}
.empty-s{font-size:10px;color:var(--t2);line-height:1.7}

/* ── CHAT ── */
.chat-wrap{display:flex;flex-direction:column;height:100%;overflow:hidden}
.rag-bar{padding:7px 14px;background:rgba(45,212,160,.06);
  border-bottom:1px solid rgba(45,212,160,.14);
  display:flex;align-items:center;gap:7px;font-size:10px;color:var(--green);
  flex-shrink:0;font-family:var(--mono)}
.rag-dot{width:5px;height:5px;border-radius:50%;background:var(--green);flex-shrink:0;
  box-shadow:0 0 5px var(--green);animation:blink 1.5s ease-in-out infinite}
.scope-bar{padding:7px 14px;border-bottom:1px solid var(--b0);
  display:flex;align-items:center;gap:8px;flex-shrink:0;background:var(--surf)}
.sc-lbl{font-size:9px;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:var(--t2)}
.sc-sel{background:var(--elev);border:1px solid var(--b1);border-radius:5px;
  font-family:var(--mono);font-size:9px;padding:3px 7px;color:var(--t1);
  outline:none;cursor:pointer}
.sc-sel:focus{border-color:var(--blue)}
.topk{margin-left:auto;display:flex;align-items:center;gap:5px}
.topk-btn{width:20px;height:20px;border-radius:4px;background:var(--elev);
  border:1px solid var(--b0);color:var(--t1);font-size:12px;cursor:pointer;
  display:flex;align-items:center;justify-content:center;transition:all .12s}
.topk-btn:hover{background:var(--blue);border-color:var(--blue);color:#fff}
.topk-v{font-size:9px;font-family:var(--mono);color:var(--t1);min-width:14px;text-align:center}
.msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:2px}
.msgs::-webkit-scrollbar{width:2px}
.msgs::-webkit-scrollbar-thumb{background:var(--over)}
.msg{display:flex;gap:8px;padding:9px 0;
  border-bottom:1px solid rgba(255,255,255,.035);animation:fadeUp .2s ease both}
.msg:last-child{border-bottom:none}
.msg.user{flex-direction:row-reverse}
.msg-av{width:26px;height:26px;border-radius:7px;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700}
.msg.assistant .msg-av{background:linear-gradient(135deg,var(--blue),#2152c8);
  color:#fff;box-shadow:0 2px 8px var(--blue-lo)}
.msg.user .msg-av{background:var(--over);border:1px solid var(--b0);color:var(--t2)}
.msg-body{flex:1;min-width:0}
.msg.user .msg-body{text-align:right}
.bubble-msg{display:inline-block;max-width:100%;padding:8px 11px;border-radius:var(--r2);
  font-size:11px;line-height:1.75;text-align:left}
.msg.assistant .bubble-msg{background:var(--elev);border:1px solid var(--b0);color:var(--t0)}
.msg.user .bubble-msg{background:var(--blue);color:#fff;box-shadow:0 2px 10px var(--blue-lo)}
.bubble-msg strong{font-weight:600}
.msg-t{font-size:8px;font-family:var(--mono);color:var(--t2);margin-top:3px}
.msg.user .msg-t{text-align:right}
.src-btn{background:none;border:none;cursor:pointer;font-family:var(--mono);font-size:8px;
  letter-spacing:.05em;color:var(--t2);padding:0;margin-top:5px;
  display:flex;align-items:center;gap:4px;transition:color .15s;text-transform:uppercase}
.src-btn:hover{color:var(--blue)}
.src-panel{margin-top:7px;border-radius:var(--r1);border:1px solid var(--b0);overflow:hidden}
.src-item{padding:7px 9px;border-bottom:1px solid rgba(255,255,255,.035);
  font-size:9px;display:flex;gap:7px}
.src-item:last-child{border-bottom:none}
.src-n{color:var(--t2);font-family:var(--mono);flex-shrink:0}
.src-inner{flex:1;min-width:0}
.src-f{color:var(--blue);font-weight:600;display:block;margin-bottom:2px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.src-x{color:var(--t2);line-height:1.6;display:block}
.src-sim{color:var(--amber);font-family:var(--mono);flex-shrink:0;margin-left:auto}
.typing{display:flex;align-items:center;gap:3px;padding:10px 0}
.td{width:4px;height:4px;border-radius:50%;background:var(--t2);
  animation:tp 1.2s ease-in-out infinite}
.td:nth-child(2){animation-delay:.15s}
.td:nth-child(3){animation-delay:.3s}
@keyframes tp{0%,60%,100%{transform:scale(.7);opacity:.3}30%{transform:scale(1);opacity:1}}
.chat-ft{border-top:1px solid var(--b0);padding:10px 14px;background:var(--surf);flex-shrink:0}
.inp-box{display:flex;border:1px solid var(--b1);border-radius:var(--r2);
  overflow:hidden;background:var(--elev);transition:border-color .2s,box-shadow .2s}
.inp-box:focus-within{border-color:var(--blue);box-shadow:0 0 0 3px rgba(79,142,247,.1)}
.chat-ta{flex:1;padding:9px 11px;resize:none;background:transparent;border:none;outline:none;
  font-family:var(--font);font-size:11px;color:var(--t0);
  min-height:38px;max-height:90px;line-height:1.5}
.chat-ta::placeholder{color:var(--t2)}
.send-btn{width:38px;flex-shrink:0;border:none;border-left:1px solid var(--b0);
  background:var(--blue);color:#fff;cursor:pointer;font-size:15px;
  display:flex;align-items:center;justify-content:center;
  transition:background .15s;align-self:stretch}
.send-btn:hover:not(:disabled){background:#3a7ef0}
.send-btn:disabled{opacity:.3;cursor:not-allowed;background:var(--over)}
.chat-hint{font-size:8px;color:var(--t2);margin-top:5px}
.chips{display:flex;flex-direction:column;gap:3px;margin:8px 0}
.chip{padding:8px 11px;border-radius:var(--r1);border:1px solid var(--b0);
  background:var(--elev);font-size:10px;color:var(--t1);cursor:pointer;
  text-align:left;font-family:var(--font);transition:all .15s;
  display:flex;align-items:center;gap:7px}
.chip::before{content:'↗';color:var(--t2);flex-shrink:0}
.chip:hover{background:var(--over);border-color:var(--blue);color:var(--t0)}
.chip:hover::before{color:var(--blue)}

/* MODAL */
.modal-bg{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.8);
  display:flex;align-items:center;justify-content:center;padding:22px;
  backdrop-filter:blur(8px);animation:fi .15s ease}
@keyframes fi{from{opacity:0}to{opacity:1}}
.modal{background:var(--surf);border:1px solid var(--b1);border-radius:var(--r3);
  width:100%;max-width:820px;max-height:88vh;display:flex;flex-direction:column;
  box-shadow:0 20px 60px rgba(0,0,0,.7);animation:su .2s ease}
@keyframes su{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}
.modal-bar{padding:11px 14px;border-bottom:1px solid var(--b0);
  display:flex;align-items:center;gap:9px;background:var(--elev);
  border-radius:var(--r3) var(--r3) 0 0}
.modal-ttl{font-size:11px;font-weight:600;flex:1;color:var(--t1);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.modal-tab{padding:4px 10px;border-radius:5px;font-size:10px;font-weight:500;
  cursor:pointer;border:1px solid var(--b0);background:transparent;
  color:var(--t2);font-family:var(--font);transition:all .15s}
.modal-tab.on{background:var(--blue);border-color:var(--blue);color:#fff}
.modal-close{padding:4px 10px;border-radius:5px;background:transparent;
  border:1px solid var(--b0);font-size:10px;color:var(--t2);cursor:pointer;
  transition:all .15s;font-family:var(--font)}
.modal-close:hover{background:var(--red-lo);border-color:rgba(240,96,96,.3);color:var(--red)}
.modal-iframe{width:100%;height:440px;border:none;background:white;
  border-radius:0 0 var(--r3) var(--r3)}

@media(max-width:1100px){.layout{grid-template-columns:1fr 1fr}}
@media(max-width:720px){.layout{grid-template-columns:1fr;height:auto}}
`;

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
const tsNow = () => new Date().toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false});
const fmtDate = () => new Date().toLocaleDateString("en-US",{weekday:"short",year:"numeric",month:"short",day:"numeric"});
const SHORT = (name, n=14) => name.length > n ? name.slice(0,n)+"…" : name;

function md(text) {
  if (!text) return null;
  return text.split(/(\*\*[^*]+\*\*)/g).map((p,i) =>
    p.startsWith("**")&&p.endsWith("**") ? <strong key={i}>{p.slice(2,-2)}</strong> : p
  );
}

const PALETTE = ["#4f8ef7","#2dd4a0","#f0b429","#a78bfa","#22d3ee","#f06060","#fb923c","#34d399"];

function lerp(a,b,t){ return a+(b-a)*t; }
function heatColor(v) {
  // 0=cold blue → 1=hot orange
  const r = Math.round(lerp(17, 240, v));
  const g = Math.round(lerp(25, 140, v));
  const b = Math.round(lerp(48,  40, v));
  return `rgb(${r},${g},${b})`;
}

// ─────────────────────────────────────────────────────────────
// VIZ COMPONENTS
// ─────────────────────────────────────────────────────────────

function WordCloud({ keywords }) {
  if (!keywords?.length) return null;
  const max = keywords[0].count;
  const colors = ["#4f8ef7","#2dd4a0","#f0b429","#a78bfa","#22d3ee","#fb923c"];
  return (
    <div className="wcloud">
      {keywords.map((kw, i) => {
        const ratio = kw.count / max;
        const size  = Math.round(lerp(10, 22, ratio));
        const col   = colors[i % colors.length];
        const alpha = lerp(0.12, 0.28, ratio);
        return (
          <span key={kw.word} className="wc-word"
            style={{fontSize:`${size}px`, color:col,
              background:`${col}${Math.round(alpha*255).toString(16).padStart(2,"0")}`,
              borderColor:`${col}40`}}>
            {kw.word}
          </span>
        );
      })}
    </div>
  );
}

function HBarChart({ data, valueKey, labelKey, color="#4f8ef7", maxW=100 }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map(d => d[valueKey]), 1);
  return (
    <div className="bar-chart">
      {data.map((d,i) => (
        <div key={i} className="bar-row">
          <span className="bar-lbl">{SHORT(d[labelKey])}</span>
          <div className="bar-track">
            <div className="bar-fill"
              style={{width:`${(d[valueKey]/max*100).toFixed(1)}%`,
                background: Array.isArray(color) ? color[i%color.length] : color}}/>
          </div>
          <span className="bar-val">{d[valueKey]}</span>
        </div>
      ))}
    </div>
  );
}

function SentimentBar({ sentiment }) {
  if (!sentiment) return null;
  const { positive, neutral, negative } = sentiment;
  return (
    <div>
      <div className="sent-stacked" style={{marginBottom:4}}>
        <div className="sent-seg" style={{width:`${positive}%`,background:"var(--green)"}}/>
        <div className="sent-seg" style={{width:`${neutral}%`,background:"var(--t2)"}}/>
        <div className="sent-seg" style={{width:`${negative}%`,background:"var(--red)"}}/>
      </div>
      <div className="sent-labels">
        <span className="sent-lab" style={{color:"var(--green)"}}>+{positive}% pos</span>
        <span className="sent-lab">{neutral}% neu</span>
        <span className="sent-lab" style={{color:"var(--red)"}}>{negative}% neg</span>
      </div>
    </div>
  );
}

function DonutChart({ data, size=80 }) {
  // data = [{label, value, color}]
  const total = data.reduce((s,d) => s+d.value, 0) || 1;
  let angle = -90;
  const r = 30, cx = size/2, cy = size/2, stroke = 10;
  const slices = data.map(d => {
    const pct   = d.value / total;
    const deg   = pct * 360;
    const start = angle;
    angle += deg;
    return { ...d, pct, start, deg };
  });
  function arc(cx,cy,r,startDeg,endDeg) {
    const s = startDeg * Math.PI/180;
    const e = endDeg   * Math.PI/180;
    const x1 = cx + r*Math.cos(s), y1 = cy + r*Math.sin(s);
    const x2 = cx + r*Math.cos(e), y2 = cy + r*Math.sin(e);
    const large = (endDeg - startDeg) > 180 ? 1 : 0;
    return `M${x1},${y1} A${r},${r},0,${large},1,${x2},${y2}`;
  }
  return (
    <div className="donut-wrap">
      <svg width={size} height={size} style={{flexShrink:0}}>
        {slices.map((s,i) => s.deg > 0.5 && (
          <path key={i} d={arc(cx,cy,r,s.start,s.start+s.deg)}
            fill="none" stroke={s.color} strokeWidth={stroke}
            strokeLinecap="butt"/>
        ))}
        <circle cx={cx} cy={cy} r={r-stroke/2-1} fill="var(--elev)"/>
      </svg>
      <div className="donut-legend">
        {slices.map((s,i) => (
          <div key={i} className="donut-leg-row">
            <div className="donut-dot" style={{background:s.color}}/>
            <span className="donut-leg-lbl">{s.label}</span>
            <span className="donut-leg-val">{s.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SimilarityHeatmap({ matrix, labels }) {
  if (!matrix?.length || matrix.length < 2) return (
    <div style={{fontSize:10,color:"var(--t2)",padding:"8px 0"}}>Need ≥2 documents for similarity matrix.</div>
  );
  return (
    <div className="heat-wrap">
      <table className="heat-table">
        <thead>
          <tr>
            <td/>
            {labels.map((l,i) => <th key={i} className="heat-lbl">{SHORT(l,8)}</th>)}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row,i) => (
            <tr key={i}>
              <th className="heat-lbl">{SHORT(labels[i],8)}</th>
              {row.map((v,j) => (
                <td key={j} className="heat-cell"
                  style={{background: heatColor(i===j ? 1 : v),
                    color: v > 0.5 ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.5)"}}>
                  {v.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DensityTimeline({ data, color="#4f8ef7" }) {
  if (!data?.length) return null;
  const max = Math.max(...data, 1);
  return (
    <div className="density-bars">
      {data.map((v,i) => (
        <div key={i} className="d-bar"
          style={{height:`${(v/max*100).toFixed(0)}%`,
            background:`${color}${Math.round(lerp(0.3,0.9,v/max)*255).toString(16).padStart(2,"0")}`,
            minHeight:2}}
          title={`Chunk ${i+1}: ${v} words`}/>
      ))}
    </div>
  );
}

function WordLengthDist({ dist }) {
  if (!dist) return null;
  const entries = Object.entries(dist).map(([k,v]) => ({length:parseInt(k),count:v}));
  const max = Math.max(...entries.map(e=>e.count),1);
  return (
    <div className="density-bars" style={{gap:3}}>
      {entries.map(e => (
        <div key={e.length} style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1}}>
          <div style={{flex:1,display:"flex",alignItems:"flex-end",width:"100%"}}>
            <div style={{width:"100%",height:`${(e.count/max*100).toFixed(0)}%`,
              background:"var(--purple)",borderRadius:"2px 2px 0 0",minHeight:2,
              opacity:lerp(0.4,1,e.count/max)}}/>
          </div>
          <span style={{fontSize:7,color:"var(--t2)",marginTop:2}}>{e.length}</span>
        </div>
      ))}
    </div>
  );
}

function BubbleScatter({ data }) {
  // data = [{filename, readability, richness}]
  if (!data?.length) return null;
  const maxR = Math.max(...data.map(d=>d.readability),1);
  const maxV = Math.max(...data.map(d=>d.richness),1);
  return (
    <div className="bubble-wrap">
      {/* axis labels */}
      <div style={{position:"absolute",bottom:0,left:0,right:0,
        borderTop:"1px solid var(--b0)",fontSize:8,color:"var(--t2)",
        display:"flex",justifyContent:"space-between",paddingTop:2}}>
        <span>Low readability</span><span>High readability</span>
      </div>
      <div style={{position:"absolute",top:0,bottom:16,left:0,
        borderRight:"1px solid var(--b0)",fontSize:8,color:"var(--t2)",
        writingMode:"vertical-rl",transform:"rotate(180deg)",display:"flex",
        alignItems:"center",paddingRight:2}}>
        Vocab richness
      </div>
      {data.map((d,i) => {
        const x = 10 + (d.readability/maxR)*75; // % left
        const y = 10 + (1 - d.richness/maxV)*75; // % top
        const size = 28;
        return (
          <div key={i} className="bubble"
            style={{left:`${x}%`, top:`${y}%`,
              width:size, height:size,
              background:PALETTE[i%PALETTE.length],
              opacity:0.85, marginLeft:-size/2, marginTop:-size/2,
              fontSize:7, padding:2}}
            title={`${d.filename}\nReadability: ${d.readability}\nVocab: ${d.richness}%`}>
            {SHORT(d.filename,6)}
          </div>
        );
      })}
    </div>
  );
}

function SentLenHistogram({ data }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map(d=>d.count),1);
  const grouped = [];
  for (let i=0; i<data.length; i+=3) {
    const slice = data.slice(i,i+3);
    grouped.push({
      label: slice[0].length,
      count: slice.reduce((s,d)=>s+d.count,0)
    });
  }
  return (
    <div className="density-bars" style={{height:56,gap:2}}>
      {grouped.map((g,i)=>(
        <div key={i} title={`${g.label}+ words: ${g.count} sentences`}
          style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
          <div style={{flex:1,width:"100%",display:"flex",alignItems:"flex-end"}}>
            <div style={{width:"100%",
              height:`${(g.count/max*100).toFixed(0)}%`,
              background:"var(--cyan)",borderRadius:"2px 2px 0 0",
              opacity:lerp(0.3,0.9,g.count/max),minHeight:2}}/>
          </div>
          <span style={{fontSize:7,color:"var(--t2)",marginTop:2}}>{g.label}</span>
        </div>
      ))}
    </div>
  );
}

function POSDonut({ dist }) {
  if (!dist) return null;
  const cols = ["#4f8ef7","#2dd4a0","#f0b429","#a78bfa","#f06060"];
  const entries = Object.entries(dist).map(([k,v],i)=>({label:k,value:v,color:cols[i%cols.length]}));
  const total = entries.reduce((s,e)=>s+e.value,1);
  return <DonutChart data={entries.map(e=>({...e,value:Math.round(e.value/total*100)}))} size={90}/>;
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function Upload() {
  const [files, setFiles]       = useState([]);
  const [drag, setDrag]         = useState(false);
  const [loading, setLoading]   = useState(false);
  const [progress, setProgress] = useState(0);
  const [log, setLog]           = useState([]);
  const [error, setError]       = useState(null);
  const fileRef                 = useRef(null);

  // Analytics
  const [analytics, setAnalytics]       = useState(null);
  const [translated, setTranslated]     = useState({});
  const [selectedDoc, setSelectedDoc]   = useState(null);

  // RAG / Chat
  const [ragReady, setRagReady]       = useState(false);
  const [chunks, setChunks]           = useState(0);
  const [messages, setMessages]       = useState([]);
  const [chatInput, setChatInput]     = useState("");
  const [chatBusy, setChatBusy]       = useState(false);
  const [chatError, setChatError]     = useState(null);
  const [scope, setScope]             = useState("");
  const [topK, setTopK]               = useState(6);
  const [openSrc, setOpenSrc]         = useState({});

  // Viewer
  const [viewer, setViewer]   = useState(null);
  const [viewTab, setViewTab] = useState("original");

  const chatEndRef  = useRef(null);
  const chatAreaRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({behavior:"smooth"}); }, [messages]);

  useEffect(() => {
    if (document.getElementById("bizzai-styles")) return;
    const s = document.createElement("style");
    s.id = "bizzai-styles"; s.textContent = STYLES;
    document.head.appendChild(s);
  }, []);

  const addLog = useCallback((step, text) => {
    setLog(prev => [...prev.slice(-4), {step, text}]);
  }, []);

  // FILE HANDLING
  const handleFiles = (incoming) => {
    const txts = [...incoming].filter(f=>f.name.endsWith(".txt"));
    if (!txts.length) { setError("Only .txt files supported."); return; }
    setFiles(prev => {
      const names = new Set(prev.map(f=>f.name));
      return [...prev, ...txts.filter(f=>!names.has(f.name))];
    });
    setError(null);
  };

  // UPLOAD + ANALYZE
  const handleRun = async () => {
    if (!files.length) { setError("Select at least one .txt file."); return; }
    setLoading(true); setError(null); setProgress(5); setLog([]);
    try {
      addLog("01","uploading documents…");
      const form = new FormData();
      files.forEach(f => form.append("files", f));
      const upRes = await fetch(`${BASE}/upload`, {method:"POST",body:form});
      if (!upRes.ok) throw new Error("Upload failed — is the backend running?");
      const { file_paths } = await upRes.json();
      setProgress(25);

      addLog("02","detecting languages + translating…");
      setProgress(45);

      addLog("03","generating embeddings + building RAG index…");
      setProgress(60);

      addLog("04","computing analytics…");
      const res = await fetch(`${BASE}/analyze`, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({file_paths}),
      });
      if (!res.ok) throw new Error("Analysis failed — check server logs.");
      const d = await res.json();
      setProgress(95);

      addLog("05",`done — ${d.file_names?.length || 0} docs analyzed, ${d.rag_chunks_indexed} chunks indexed.`);

      setAnalytics(d);
      setTranslated(d.translated_files || {});
      setSelectedDoc(d.per_doc?.[0]?.filename || null);
      setRagReady(d.rag_ready || false);
      setChunks(d.rag_chunks_indexed || 0);

      if (d.rag_ready) {
        setMessages([{role:"assistant",
          text:`Index built. **${d.rag_chunks_indexed}** chunks across **${d.file_names?.length}** documents — ready for queries.`,
          sources:[],t:tsNow()}]);
      }
      setProgress(100);
    } catch(e) {
      setError(e.message); setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  // CHAT
  const sendChat = async () => {
    const q = chatInput.trim();
    if (!q || chatBusy) return;
    setChatInput(""); setChatError(null);
    setMessages(prev=>[...prev,{role:"user",text:q,t:tsNow()}]);
    setChatBusy(true);
    try {
      const res = await fetch(`${BASE}/rag/chat`,{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({query:q,cluster_filter:scope||null,top_k:topK}),
      });
      const d = await res.json();
      let answer = d.answer || "";
      const sources = d.sources || [];
      if (!answer || answer==="__no_llm__") {
        if (sources.length) {
          const gr = await fetch(`${BASE}/rag/generate`,{
            method:"POST",headers:{"Content-Type":"application/json"},
            body:JSON.stringify({query:q,chunks:sources}),
          });
          answer = (await gr.json()).answer || "";
        }
      }
      if (!answer||answer.includes("__no_llm__"))
        answer = "⚠ GEMINI_API_KEY not configured. Set it in .env and restart.";
      setMessages(prev=>[...prev,{role:"assistant",text:answer,sources,t:tsNow()}]);
    } catch(e) { setChatError(e.message); }
    finally { setChatBusy(false); }
  };

  const handleKey = e => { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendChat();} };
  const autoResize = el => { if(!el)return; el.style.height="auto"; el.style.height=Math.min(el.scrollHeight,90)+"px"; };

  // derived
  const docData     = analytics?.per_doc || [];
  const selDoc      = docData.find(d=>d.filename===selectedDoc);
  const fileNames   = analytics?.file_names || [];
  const totalWords  = docData.reduce((s,d)=>s+d.word_count,0);

  return (
    <div className="root">
      <div className="z1">

        {/* NAV */}
        <header className="nav">
          <div className="nav-logo">
            <div className="nav-gem">◈</div>
            BizzAI
          </div>
          <div className="nav-div"/>
          <span className="nav-sub">Document Intelligence · RAG Query Engine</span>
          <div className="nav-right">
            <span style={{fontSize:10,color:"var(--t2)",fontFamily:"var(--mono)"}}>{fmtDate()}</span>
            <div className={`nav-pill${ragReady?" on":""}`}>
              <div className="nav-dot"/>
              {ragReady ? `RAG LIVE · ${chunks} chunks` : "Awaiting documents"}
            </div>
          </div>
        </header>

        {/* STATS BAR */}
        {analytics && (
          <div className="stats-bar">
            <div className="sc"><div className={`sv bl`}>{fileNames.length}</div><div className="sk">Documents</div></div>
            <div className="sc"><div className={`sv gr`}>{totalWords.toLocaleString()}</div><div className="sk">Total words</div></div>
            <div className="sc"><div className={`sv am`}>{Object.keys(analytics.language_dist||{}).length}</div><div className="sk">Languages</div></div>
            <div className="sc"><div className={`sv pu`}>{chunks}</div><div className="sk">RAG Chunks</div></div>
          </div>
        )}

        <div className="layout">

          {/* ═══════════════ PANEL 1 — UPLOAD ═══════════════ */}
          <div className="pane">
            <div className="pane-hd">
              <div className="pane-title"><div className="pane-n">1</div>Upload</div>
              {files.length>0 && <span className="pane-badge">{files.length} queued</span>}
            </div>
            <div className="pane-body">

              <div className={`dz${drag?" drag":""}`}
                onDragOver={e=>{e.preventDefault();setDrag(true)}}
                onDragLeave={()=>setDrag(false)}
                onDrop={e=>{e.preventDefault();setDrag(false);handleFiles(e.dataTransfer.files)}}
                onClick={()=>fileRef.current?.click()}>
                <input ref={fileRef} type="file" multiple accept=".txt" onChange={e=>handleFiles(e.target.files)}/>
                <div className="dz-ico">📄</div>
                <div className="dz-t">Drop .txt documents</div>
                <div className="dz-s"><span>.txt only</span> · Hindi, Marathi, French +<br/>Auto-translated to English</div>
              </div>

              {files.length>0 && (
                <div className="flist">
                  {files.map((f,i)=>(
                    <div key={i} className="frow">
                      <span className="fidx">{String(i+1).padStart(2,"0")}</span>
                      <span style={{fontSize:11}}>📃</span>
                      <span className="fnam">{f.name}</span>
                      <button className="frm" onClick={()=>setFiles(p=>p.filter((_,j)=>j!==i))}>✕</button>
                    </div>
                  ))}
                </div>
              )}

              <button className="btn" onClick={handleRun} disabled={loading||!files.length}>
                {loading ? "Analyzing…" : "Run Analysis"}
              </button>
              <button className="btn-ghost" onClick={()=>{
                setFiles([]);setAnalytics(null);setMessages([]);
                setRagReady(false);setLog([]);setProgress(0);setSelectedDoc(null);
              }}>Clear all</button>

              {loading && (
                <div className="prog">
                  <div className="prog-track"><div className="prog-fill" style={{width:`${progress}%`}}/></div>
                  <div className="prog-log">
                    {log.map((l,i)=>(
                      <div key={i} className="prog-row">
                        <span className="prog-step">[{l.step}]</span>
                        <span className="prog-txt">{l.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {error && <div className="err"><span>⚠</span><span>{error}</span></div>}

              {/* Doc table */}
              {analytics && fileNames.length > 0 && (
                <>
                  <div className="slbl">Indexed documents</div>
                  <table className="dtbl">
                    <thead><tr><th>#</th><th>File</th><th>Lang</th><th>Words</th></tr></thead>
                    <tbody>
                      {docData.map((d,i)=>(
                        <tr key={i} onClick={()=>{setViewer(d.filename);setViewTab("original")}}>
                          <td style={{color:"var(--t2)",fontFamily:"var(--mono)",fontSize:9}}>{String(i+1).padStart(2,"0")}</td>
                          <td style={{maxWidth:90,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontSize:10}}>{d.filename}</td>
                          <td>{translated[d.filename]
                            ? <span className="ltag">→EN</span>
                            : <span className="ltag en">EN</span>}</td>
                          <td style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--t1)"}}>{d.word_count.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          </div>

          {/* ═══════════════ PANEL 2 — VISUALIZATIONS ═══════════════ */}
          <div className="pane">
            <div className="pane-hd">
              <div className="pane-title"><div className="pane-n">2</div>Analytics &amp; Visualizations</div>
              {analytics && <span className="pane-badge">{fileNames.length} docs</span>}
            </div>
            <div className="pane-body">
              {!analytics ? (
                <div className="empty">
                  <div className="empty-ico">📊</div>
                  <div className="empty-t">No data yet</div>
                  <div className="empty-s">Upload documents and run analysis<br/>to see rich visualizations</div>
                </div>
              ) : (
                <div className="viz-grid">

                  {/* ── Corpus Keyword Cloud ── */}
                  <div className="viz-card" style={{animationDelay:"0s"}}>
                    <div className="viz-card-hd">
                      <span className="viz-card-title">Keyword Cloud</span>
                      <span className="viz-card-sub">Top {analytics.corpus_keywords?.length} terms · corpus</span>
                    </div>
                    <div className="viz-card-body">
                      <WordCloud keywords={analytics.corpus_keywords}/>
                    </div>
                  </div>

                  {/* ── Corpus Sentiment ── */}
                  <div className="viz-card" style={{animationDelay:"0.05s"}}>
                    <div className="viz-card-hd">
                      <span className="viz-card-title">Corpus Sentiment</span>
                      <span className="viz-card-sub">Positive · Neutral · Negative</span>
                    </div>
                    <div className="viz-card-body">
                      <SentimentBar sentiment={analytics.corpus_sentiment}/>
                      <div style={{display:"flex",gap:12,marginTop:10}}>
                        {[{l:"Positive",v:analytics.corpus_sentiment?.positive,c:"var(--green)"},
                          {l:"Neutral",v:analytics.corpus_sentiment?.neutral,c:"var(--t2)"},
                          {l:"Negative",v:analytics.corpus_sentiment?.negative,c:"var(--red)"}].map(s=>(
                          <div key={s.l} style={{flex:1,padding:"8px 10px",borderRadius:"var(--r1)",
                            background:`${s.c}18`,border:`1px solid ${s.c}30`,textAlign:"center"}}>
                            <div style={{fontSize:20,fontWeight:700,color:s.c}}>{s.v}%</div>
                            <div style={{fontSize:9,color:"var(--t2)",marginTop:2}}>{s.l}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ── Word Count Comparison ── */}
                  {analytics.word_count_dist?.length > 0 && (
                    <div className="viz-card" style={{animationDelay:"0.08s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Word Count per Document</span>
                        <span className="viz-card-sub">Comparative length</span>
                      </div>
                      <div className="viz-card-body">
                        <HBarChart data={analytics.word_count_dist} valueKey="count" labelKey="filename"
                          color={PALETTE}/>
                      </div>
                    </div>
                  )}

                  {/* ── Readability Scores ── */}
                  {analytics.readability_dist?.length > 0 && (
                    <div className="viz-card" style={{animationDelay:"0.11s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Flesch Readability Scores</span>
                        <span className="viz-card-sub">0 = hard · 100 = easy</span>
                      </div>
                      <div className="viz-card-body">
                        <HBarChart data={analytics.readability_dist} valueKey="score" labelKey="filename"
                          color="var(--amber)"/>
                        <div style={{fontSize:9,color:"var(--t2)",marginTop:6}}>
                          ≥70 Easy &nbsp;·&nbsp; 50–70 Standard &nbsp;·&nbsp; &lt;50 Complex
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── Vocab Richness ── */}
                  {analytics.vocab_richness?.length > 0 && (
                    <div className="viz-card" style={{animationDelay:"0.14s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Vocabulary Richness</span>
                        <span className="viz-card-sub">Unique words / total words %</span>
                      </div>
                      <div className="viz-card-body">
                        <HBarChart data={analytics.vocab_richness} valueKey="richness" labelKey="filename"
                          color="var(--purple)"/>
                      </div>
                    </div>
                  )}

                  {/* ── Readability vs Vocab Bubble ── */}
                  {analytics.readability_dist?.length > 1 && (
                    <div className="viz-card" style={{animationDelay:"0.17s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Readability × Vocabulary</span>
                        <span className="viz-card-sub">Scatter · each bubble = 1 doc</span>
                      </div>
                      <div className="viz-card-body">
                        <BubbleScatter data={analytics.readability_dist.map((r,i)=>({
                          filename:r.filename,
                          readability:r.score,
                          richness:analytics.vocab_richness?.[i]?.richness||0
                        }))}/>
                      </div>
                    </div>
                  )}

                  {/* ── POS Distribution ── */}
                  {analytics.pos_dist_corpus && (
                    <div className="viz-card" style={{animationDelay:"0.2s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Part-of-Speech Distribution</span>
                        <span className="viz-card-sub">Corpus-wide</span>
                      </div>
                      <div className="viz-card-body">
                        <POSDonut dist={analytics.pos_dist_corpus}/>
                      </div>
                    </div>
                  )}

                  {/* ── Sentence Length Histogram ── */}
                  {analytics.sent_len_histogram?.length > 0 && (
                    <div className="viz-card" style={{animationDelay:"0.23s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Sentence Length Distribution</span>
                        <span className="viz-card-sub">Words per sentence · corpus</span>
                      </div>
                      <div className="viz-card-body">
                        <SentLenHistogram data={analytics.sent_len_histogram}/>
                      </div>
                    </div>
                  )}

                  {/* ── Similarity Heatmap ── */}
                  {analytics.similarity_matrix?.length > 1 && (
                    <div className="viz-card" style={{animationDelay:"0.26s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Document Similarity Heatmap</span>
                        <span className="viz-card-sub">Semantic cosine similarity</span>
                      </div>
                      <div className="viz-card-body">
                        <SimilarityHeatmap matrix={analytics.similarity_matrix} labels={fileNames}/>
                      </div>
                    </div>
                  )}

                  {/* ── Per-Doc deep dive ── */}
                  {docData.length > 0 && (
                    <div className="viz-card" style={{animationDelay:"0.29s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Per-Document Deep Dive</span>
                        <span className="viz-card-sub">{selDoc?.filename}</span>
                      </div>
                      <div className="viz-card-body">
                        {/* doc selector */}
                        <div className="doc-tabs">
                          {docData.map(d=>(
                            <button key={d.filename}
                              className={`doc-tab${selectedDoc===d.filename?" on":""}`}
                              onClick={()=>setSelectedDoc(d.filename)}>
                              {SHORT(d.filename,12)}
                            </button>
                          ))}
                        </div>
                        {selDoc && (
                          <>
                            {/* key metrics row */}
                            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:12}}>
                              {[
                                {l:"Words",v:selDoc.word_count.toLocaleString(),c:"var(--blue)"},
                                {l:"Sentences",v:selDoc.sentence_count,c:"var(--cyan)"},
                                {l:"Avg Sent Len",v:selDoc.avg_sentence_len,c:"var(--amber)"},
                                {l:"Unique Words",v:selDoc.unique_words.toLocaleString(),c:"var(--purple)"},
                                {l:"Readability",v:selDoc.readability,c:"var(--green)"},
                                {l:"Language",v:selDoc.language?.toUpperCase(),c:"var(--t1)"},
                              ].map(m=>(
                                <div key={m.l} style={{padding:"7px 9px",borderRadius:"var(--r1)",
                                  background:"var(--elev)",border:"1px solid var(--b0)",textAlign:"center"}}>
                                  <div style={{fontSize:16,fontWeight:700,color:m.c,lineHeight:1}}>{m.v}</div>
                                  <div style={{fontSize:8,color:"var(--t2)",marginTop:2,textTransform:"uppercase",letterSpacing:".06em"}}>{m.l}</div>
                                </div>
                              ))}
                            </div>

                            {/* sentiment for this doc */}
                            <div className="slbl" style={{marginTop:0}}>Sentiment</div>
                            <SentimentBar sentiment={selDoc.sentiment}/>

                            {/* keywords for this doc */}
                            {selDoc.top_keywords?.length > 0 && (
                              <>
                                <div className="slbl">Top Keywords</div>
                                <WordCloud keywords={selDoc.top_keywords.slice(0,15)}/>
                              </>
                            )}

                            {/* density timeline */}
                            {selDoc.density_timeline?.length > 0 && (
                              <>
                                <div className="slbl">Reading Density Timeline</div>
                                <DensityTimeline data={selDoc.density_timeline} color="var(--cyan)"/>
                                <div style={{fontSize:8,color:"var(--t2)",marginTop:3}}>Words per 200-word chunk</div>
                              </>
                            )}

                            {/* word length distribution */}
                            {selDoc.word_lengths && (
                              <>
                                <div className="slbl">Word Length Distribution</div>
                                <div style={{height:56}}><WordLengthDist dist={selDoc.word_lengths}/></div>
                                <div style={{fontSize:8,color:"var(--t2)",marginTop:3}}>Characters per word</div>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── Language Distribution ── */}
                  {analytics.language_dist && Object.keys(analytics.language_dist).length > 0 && (
                    <div className="viz-card" style={{animationDelay:"0.32s"}}>
                      <div className="viz-card-hd">
                        <span className="viz-card-title">Language Distribution</span>
                        <span className="viz-card-sub">Detected languages</span>
                      </div>
                      <div className="viz-card-body">
                        <HBarChart
                          data={Object.entries(analytics.language_dist).map(([k,v])=>({lang:k.toUpperCase(),count:v}))}
                          valueKey="count" labelKey="lang"
                          color={PALETTE}/>
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
          </div>

          {/* ═══════════════ PANEL 3 — CHAT ═══════════════ */}
          <div className="pane">
            <div className="pane-hd">
              <div className="pane-title"><div className="pane-n">3</div>Document Chat</div>
              {ragReady && <span className="pane-badge" style={{color:"var(--green)",borderColor:"rgba(45,212,160,.3)",background:"var(--green-lo)"}}>LIVE</span>}
            </div>
            <div className="chat-wrap">
              {ragReady && (
                <>
                  <div className="rag-bar"><div className="rag-dot"/>{chunks} chunks · semantic search active</div>
                  <div className="scope-bar">
                    <span className="sc-lbl">Scope</span>
                    <select className="sc-sel" value={scope} onChange={e=>setScope(e.target.value)}>
                      <option value="">All documents</option>
                    </select>
                    <div className="topk">
                      <span className="sc-lbl">K</span>
                      <button className="topk-btn" onClick={()=>setTopK(k=>Math.max(1,k-1))}>−</button>
                      <span className="topk-v">{topK}</span>
                      <button className="topk-btn" onClick={()=>setTopK(k=>Math.min(12,k+1))}>+</button>
                    </div>
                  </div>
                </>
              )}

              <div className="msgs">
                {!ragReady && messages.length===0 && (
                  <div className="empty" style={{minHeight:280}}>
                    <div className="empty-ico">💬</div>
                    <div className="empty-t">RAG not ready</div>
                    <div className="empty-s">Upload files and run analysis<br/>to activate document chat</div>
                  </div>
                )}
                {ragReady && messages.length===0 && (
                  <>
                    <div className="slbl" style={{marginTop:0}}>Suggested queries</div>
                    <div className="chips">
                      {["Summarize the key themes","What are the main risks?",
                        "List key decisions or conclusions","What action items are mentioned?",
                        "Compare the writing style of documents"].map(p=>(
                        <button key={p} className="chip" onClick={()=>setChatInput(p)}>{p}</button>
                      ))}
                    </div>
                  </>
                )}
                {messages.map((m,i)=>(
                  <div key={i} className={`msg ${m.role}`}>
                    <div className="msg-av">{m.role==="assistant"?"AI":"U"}</div>
                    <div className="msg-body">
                      <div className="bubble-msg">{md(m.text)}</div>
                      <div className="msg-t">{m.t}</div>
                      {m.role==="assistant" && m.sources?.length>0 && (
                        <>
                          <button className="src-btn" onClick={()=>setOpenSrc(p=>({...p,[i]:!p[i]}))}>
                            {openSrc[i]?"▲":"▼"} {m.sources.length} source{m.sources.length!==1?"s":""}
                          </button>
                          {openSrc[i] && (
                            <div className="src-panel">
                              {m.sources.map((s,si)=>(
                                <div key={si} className="src-item">
                                  <span className="src-n">#{si+1}</span>
                                  <div className="src-inner">
                                    <span className="src-f">{s.filename}</span>
                                    <span className="src-x">{s.excerpt?.slice(0,160)}{s.excerpt?.length>160?"…":""}</span>
                                  </div>
                                  <span className="src-sim">{Math.round(s.similarity*100)}%</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {chatBusy && <div className="typing"><div className="td"/><div className="td"/><div className="td"/></div>}
                {chatError && <div className="err"><span>⚠</span><span>{chatError}</span></div>}
                <div ref={chatEndRef}/>
              </div>

              <div className="chat-ft">
                <div className="inp-box">
                  <textarea ref={chatAreaRef} className="chat-ta"
                    placeholder={ragReady?"Ask anything about your documents…":"Run analysis first…"}
                    value={chatInput} disabled={!ragReady||chatBusy}
                    onChange={e=>{setChatInput(e.target.value);autoResize(e.target)}}
                    onKeyDown={handleKey} rows={1}/>
                  <button className="send-btn" disabled={!ragReady||chatBusy||!chatInput.trim()} onClick={sendChat}>
                    {chatBusy?"…":"↑"}
                  </button>
                </div>
                <div className="chat-hint">Enter to send · Shift+Enter for newline</div>
              </div>
            </div>
          </div>

        </div>{/* /layout */}
      </div>{/* /z1 */}

      {/* VIEWER MODAL */}
      {viewer && (
        <div className="modal-bg" onClick={()=>setViewer(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-bar">
              <span className="modal-ttl">📄 {viewer}</span>
              {translated[viewer] && (
                <div style={{display:"flex",gap:4}}>
                  <button className={`modal-tab${viewTab==="original"?" on":""}`} onClick={()=>setViewTab("original")}>Original</button>
                  <button className={`modal-tab${viewTab==="translated"?" on":""}`} onClick={()=>setViewTab("translated")}>→ EN</button>
                </div>
              )}
              <button className="modal-close" onClick={()=>setViewer(null)}>✕ Close</button>
            </div>
            <iframe
              src={viewTab==="original"?`${BASE}/files/${viewer}`:`${BASE}/translated/${translated[viewer]}`}
              className="modal-iframe" title={viewer}/>
          </div>
        </div>
      )}

    </div>
  );
}