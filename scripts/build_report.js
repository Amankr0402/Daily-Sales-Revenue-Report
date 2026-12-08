/**
 * Build script — generates public/daily-report.html
 * Run: node scripts/build_report.js
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'daily-report.html');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Daily Sales Report \u2014 The Elefant</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <script src="/vendor/chart.umd.min.js"><\/script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script>
  <style>
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    :root{
      --bg:#06091a;--surface:#0f1630;--surface2:#161d3a;
      --border:rgba(255,255,255,0.07);--text:#f1f5f9;--muted:#8896b3;
      --green:#10b981;--blue:#6366f1;--cyan:#06b6d4;
      --gold:#f59e0b;--red:#f43f5e;--purple:#8b5cf6;--orange:#fb923c;
      --radius:14px;
    }
    body{font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;padding:0 0 60px}
    /* HEADER */
    .rpt-header{background:linear-gradient(135deg,#1e1b4b 0%,#312e81 50%,#4338ca 100%);padding:36px 40px 30px;border-bottom:1px solid rgba(99,102,241,0.3);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px}
    .rpt-header h1{font-size:28px;font-weight:900;letter-spacing:-0.03em}
    .rpt-header h1 span{color:#a5b4fc}
    .header-meta{font-size:14px;color:rgba(255,255,255,0.7);margin-top:6px;font-weight:500}
    .header-right{display:flex;flex-direction:column;align-items:flex-end;gap:8px}
    .date-badge{background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);border-radius:20px;padding:6px 16px;font-size:13px;font-weight:700}
    .print-btn{background:linear-gradient(135deg,#10b981,#059669);color:#fff;border:none;border-radius:10px;padding:10px 22px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:7px;box-shadow:0 4px 16px rgba(16,185,129,0.35);transition:transform .15s}
    .print-btn:hover{transform:translateY(-1px)}
    /* LAYOUT */
    .wrap{max-width:1200px;margin:0 auto;padding:32px 32px 0}
    .sec-title{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;color:var(--muted);margin-bottom:14px;display:flex;align-items:center;gap:8px}
    .sec-title::after{content:'';flex:1;height:1px;background:var(--border)}
    .sec-gap{margin-bottom:36px}
    .grid{display:grid;gap:14px}
    .g2{grid-template-columns:repeat(2,1fr)}
    .g3{grid-template-columns:repeat(3,1fr)}
    .g4{grid-template-columns:repeat(4,1fr)}
    /* KPI CARDS */
    .card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:20px 22px;position:relative;overflow:hidden;transition:transform .2s,box-shadow .2s}
    .card:hover{transform:translateY(-2px);box-shadow:0 8px 32px rgba(0,0,0,0.3)}
    .card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;border-radius:var(--radius) var(--radius) 0 0}
    .card.green::before{background:var(--green)}.card.blue::before{background:var(--blue)}
    .card.cyan::before{background:var(--cyan)}.card.gold::before{background:var(--gold)}
    .card.purple::before{background:var(--purple)}.card.orange::before{background:var(--orange)}
    .kpi-lbl{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--muted);margin-bottom:10px}
    .kpi-val{font-size:26px;font-weight:900;line-height:1.1;letter-spacing:-0.02em}
    .kpi-val.green{color:var(--green)}.kpi-val.blue{color:var(--blue)}.kpi-val.cyan{color:var(--cyan)}.kpi-val.gold{color:var(--gold)}
    .kpi-sub{font-size:12px;color:var(--muted);margin-top:6px;font-weight:500}
    /* SOURCE PILLS */
    .src-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
    .src-pill{background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px 14px;display:flex;align-items:center;gap:10px}
    .src-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
    .src-name{font-size:12px;color:var(--muted);font-weight:600}
    .src-val{font-size:14px;font-weight:800;color:var(--text);margin-top:2px}
    .src-cnt{font-size:11px;color:var(--muted)}
    /* MISSING */
    .miss{background:var(--surface);border:1px dashed rgba(255,255,255,0.12);border-radius:var(--radius);padding:28px;text-align:center}
    .miss-ico{font-size:32px;margin-bottom:10px;opacity:0.4}
    .miss-lbl{font-size:14px;font-weight:700;color:var(--muted)}
    .miss-sub{font-size:12px;color:rgba(139,148,163,0.6);margin-top:5px}
    .miss-tag{display:inline-block;background:rgba(244,63,94,0.08);border:1px solid rgba(244,63,94,0.2);color:#f87171;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;padding:3px 10px;border-radius:20px;margin-top:10px}
    /* PODIUM */
    .podium-wrap{display:flex;align-items:flex-end;justify-content:center;gap:16px;padding:20px 0 0}
    .pod-item{display:flex;flex-direction:column;align-items:center}
    .pod-avatar{border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;margin-bottom:10px;border:3px solid transparent;position:relative}
    .pod-avatar.p1{background:linear-gradient(135deg,#f59e0b,#d97706);border-color:#fbbf24;width:68px;height:68px;font-size:22px;box-shadow:0 0 24px rgba(245,158,11,0.5)}
    .pod-avatar.p2{background:linear-gradient(135deg,#94a3b8,#64748b);border-color:#94a3b8;width:56px;height:56px;font-size:18px;box-shadow:0 0 16px rgba(148,163,184,0.3)}
    .pod-avatar.p3{background:linear-gradient(135deg,#fb923c,#ea580c);border-color:#fb923c;width:56px;height:56px;font-size:18px;box-shadow:0 0 16px rgba(251,146,60,0.3)}
    .pod-crown{position:absolute;top:-14px;font-size:18px}
    .pod-name{font-size:12px;font-weight:700;color:var(--text);text-align:center;max-width:90px}
    .pod-rev{font-size:13px;font-weight:800;margin-top:3px}
    .pod-rev.p1{color:var(--gold)}.pod-rev.p2{color:#94a3b8}.pod-rev.p3{color:var(--orange)}
    .pod-deals{font-size:11px;color:var(--muted);margin-top:2px}
    .pod-block{border-radius:10px 10px 0 0;width:100%;display:flex;align-items:center;justify-content:center;margin-top:10px;font-size:22px;min-width:100px}
    .pod-block.p1{background:linear-gradient(180deg,rgba(245,158,11,0.3),rgba(245,158,11,0.1));height:80px}
    .pod-block.p2{background:linear-gradient(180deg,rgba(148,163,184,0.25),rgba(148,163,184,0.08));height:56px;min-width:90px}
    .pod-block.p3{background:linear-gradient(180deg,rgba(251,146,60,0.25),rgba(251,146,60,0.08));height:40px;min-width:90px}
    /* BOTTOM 3 PODIUM */
    .pod-avatar.b1{background:linear-gradient(135deg,#f43f5e,#e11d48);border-color:#fb7185;width:68px;height:68px;font-size:22px;box-shadow:0 0 24px rgba(244,63,94,0.3);color:#fff}
    .pod-avatar.b2{background:linear-gradient(135deg,#fb923c,#ea580c);border-color:#fdba74;width:56px;height:56px;font-size:18px;box-shadow:0 0 16px rgba(251,146,60,0.25);color:#fff}
    .pod-avatar.b3{background:linear-gradient(135deg,#a855f7,#7e22ce);border-color:#d8b4fe;width:56px;height:56px;font-size:18px;box-shadow:0 0 16px rgba(168,85,247,0.25);color:#fff}
    .pod-rev.b1{color:#f43f5e}.pod-rev.b2{color:#ea580c}.pod-rev.b3{color:#a855f7}
    .pod-block.b1{background:linear-gradient(180deg,rgba(244,63,94,0.18),rgba(244,63,94,0.05));height:80px;color:#f43f5e}
    .pod-block.b2{background:linear-gradient(180deg,rgba(251,146,60,0.15),rgba(251,146,60,0.04));height:56px;min-width:90px;color:#ea580c}
    .pod-block.b3{background:linear-gradient(180deg,rgba(168,85,247,0.15),rgba(168,85,247,0.04));height:40px;min-width:90px;color:#a855f7}
    /* PODIUM FILTER BUTTONS */
    .pod-filter-btn { padding: 5px 12px; border-radius: 20px; font-size: 11.5px; font-weight: 700; border: 1px solid var(--border); background: #ffffff; color: #64748b; cursor: pointer; transition: all 0.15s ease; display: inline-flex; align-items: center; gap: 5px; }
    .pod-filter-btn:hover { background: #f1f5f9; color: var(--text); border-color: #cbd5e1; }
    .pod-filter-btn.active { background: #ffffff; color: var(--primary); border: 1.5px solid var(--primary); box-shadow: 0 2px 8px rgba(91, 62, 155, 0.18); }
    /* CHART CARD */
    .chart-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:24px}
    .chart-title{font-size:15px;font-weight:800;color:var(--text);margin-bottom:20px;display:flex;align-items:center;justify-content:space-between}
    .cbadge{font-size:11px;font-weight:700;background:rgba(99,102,241,0.12);color:var(--blue);padding:3px 10px;border-radius:20px}
    .cbadge.green{background:rgba(16,185,129,0.12);color:var(--green)}
    .cbadge.gold{background:rgba(245,158,11,0.12);color:var(--gold)}
    canvas{max-height:220px}
    /* PERIOD */
    .period-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:22px 24px;display:flex;align-items:center;gap:16px}
    .period-ico{font-size:32px}
    .period-lbl{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted)}
    .period-val{font-size:24px;font-weight:900;margin-top:4px;letter-spacing:-0.02em}
    .period-val.green{color:var(--green)}.period-val.blue{color:var(--blue)}
    .period-sub{font-size:12px;color:var(--muted);margin-top:3px}
    .clickable-period{cursor:pointer;position:relative;transition:transform .2s cubic-bezier(0.4, 0, 0.2, 1),box-shadow .2s cubic-bezier(0.4, 0, 0.2, 1),border-color .2s cubic-bezier(0.4, 0, 0.2, 1)}
    .clickable-period:hover{transform:translateY(-3px);box-shadow:0 12px 28px -6px rgba(91,62,155,0.18),0 8px 10px -6px rgba(91,62,155,0.1);border-color:var(--primary)!important}
    .clickable-period:active{transform:translateY(0)}
    .period-drill-btn{font-size:11px;font-weight:800;color:var(--primary);background:rgba(91,62,155,0.08);border:1px solid rgba(91,62,155,0.2);padding:3px 9px;border-radius:6px;transition:all .15s ease;display:inline-flex;align-items:center;gap:4px}
    .clickable-period:hover .period-drill-btn{background:var(--primary);color:#ffffff;border-color:var(--primary)}
    .modal-overlay{position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(15,23,42,0.65);backdrop-filter:blur(5px);z-index:1000;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .2s ease}
    .modal-overlay.open{opacity:1;pointer-events:auto}
    .modal-card{background:#ffffff;border-radius:16px;width:94%;max-width:920px;max-height:88vh;overflow-y:auto;box-shadow:0 25px 50px -12px rgba(0,0,0,0.25);border:1px solid var(--border);display:flex;flex-direction:column}
    .modal-header{padding:18px 24px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#ffffff;z-index:10}
    .modal-close-btn{background:none;border:none;font-size:20px;font-weight:700;color:var(--muted);cursor:pointer;width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;transition:all .15s ease}
    .modal-close-btn:hover{background:#f1f5f9;color:var(--text)}
    .modal-body{padding:24px;display:flex;flex-direction:column;gap:20px}
    .pm-kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
    @media(max-width:768px){.pm-kpi-grid{grid-template-columns:repeat(2,1fr)}}
    .pm-kpi-card{background:#f8fafc;border:1px solid var(--border);border-radius:10px;padding:14px}
    .pm-kpi-lbl{font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em}
    .pm-kpi-val{font-size:20px;font-weight:900;margin-top:4px;color:var(--text)}
    .pm-kpi-sub{font-size:11.5px;color:var(--muted);margin-top:2px}
    .pm-actions-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
    .pm-btn{padding:8px 16px;border-radius:8px;font-size:12.5px;font-weight:700;border:1px solid var(--border);background:#ffffff;color:var(--text);cursor:pointer;transition:all .15s ease;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
    .pm-btn:hover{background:#f1f5f9;border-color:#cbd5e1}
    .pm-btn-primary{background:var(--primary);color:#ffffff;border-color:var(--primary)}
    .pm-btn-primary:hover{background:#4a2f85}
    .pm-table-wrap{border:1px solid var(--border);border-radius:10px;overflow-x:auto;background:#ffffff}
    .pm-tbl{width:100%;border-collapse:collapse;font-size:12.5px}
    .pm-tbl th{background:#f8fafc;padding:10px 14px;text-align:left;font-size:11px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em;border-bottom:1px solid var(--border)}
    .pm-tbl td{padding:10px 14px;border-bottom:1px solid #f1f5f9;color:var(--text)}
    .pm-tbl tr:last-child td{border-bottom:none}
    .pm-tbl tr:hover td{background:#f8fafc}
    /* FUNNEL TABLE */
    .ftbl{width:100%;border-collapse:collapse;font-size:13px}
    .ftbl th{text-align:left;padding:10px 14px;background:var(--surface2);color:var(--muted);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em}
    .ftbl td{padding:10px 14px;border-bottom:1px solid var(--border)}
    .ftbl tr:last-child td{border-bottom:none}
    .clickable-row{cursor:pointer!important;transition:background .15s ease}
    .clickable-row:hover{background:rgba(91,62,155,0.08)!important}
    .fbar-wrap{display:flex;align-items:center;gap:10px}
    .fbar-bg{flex:1;height:6px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden}
    .fbar-fill{height:100%;border-radius:3px}
    .fpct{font-size:12px;font-weight:700;color:var(--cyan);width:44px;text-align:right}
    /* NET */
    .net-row{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid var(--border)}
    .net-row:last-child{border-bottom:none}
    /* LOADING */
    #loading{position:fixed;inset:0;background:var(--bg);display:flex;align-items:center;justify-content:center;z-index:999;flex-direction:column;gap:16px}
    .loader{width:40px;height:40px;border:3px solid rgba(99,102,241,0.2);border-top-color:var(--blue);border-radius:50%;animation:spin .8s linear infinite}
    @keyframes spin{to{transform:rotate(360deg)}}
    @media print{body{background:#fff!important}.print-btn{display:none!important}#loading{display:none!important}}
    @media(max-width:768px){.g4,.g3{grid-template-columns:repeat(2,1fr)}.src-grid{grid-template-columns:repeat(2,1fr)}.wrap{padding:20px 16px 0}.rpt-header{padding:24px 20px}}
  </style>
</head>
<body>
<div id="loading">
  <div class="loader"></div>
  <div style="font-size:14px;color:#8896b3;font-weight:600;">Loading report data\u2026</div>
</div>

<div class="rpt-header">
  <div>
    <h1>\ud83d\udc4b Hi <span>Aman</span></h1>
    <div class="header-meta" id="hdr-sub">Daily Sales &amp; Revenue Report</div>
  </div>
  <div class="header-right">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end;">
      <a href="overall-deals-details.html?filter=yesterday" id="hdr-overall-btn" class="print-btn" style="text-decoration:none;background:linear-gradient(135deg,#6366f1,#4f46e5);box-shadow:0 4px 16px rgba(99,102,241,0.35);">\ud83d\udcca Overall Deals &amp; Export \u2197</a>
      <div class="date-badge" id="hdr-date">\ud83d\udcc5 \u2014</div>
      <button class="print-btn" onclick="window.print()">\ud83d\udda8\ufe0f Export as PDF</button>
    </div>
  </div>
</div>

<div class="wrap">

  <!-- 1. REVENUE -->
  <div class="sec-gap" style="margin-top:32px">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
      <div class="sec-title" style="margin-bottom:0;">\ud83d\udcb0 Revenue \u2014 Till 11:59 PM Yesterday</div>
      <a href="overall-deals-details.html?filter=yesterday" id="sec-overall-btn" style="font-size:12px;font-weight:700;color:#c7d2fe;text-decoration:none;display:inline-flex;align-items:center;gap:6px;background:rgba(99,102,241,0.18);padding:6px 14px;border-radius:20px;border:1px solid rgba(99,102,241,0.35);transition:all .15s ease;">
        <span>\ud83d\udce5 Export All Deals &amp; Reconcile</span> \u2197
      </a>
    </div>
    <div class="card green">
      <div class="kpi-lbl">Total Revenue Generated</div>
      <div class="kpi-val green" id="total-rev">\u2014</div>
      <div class="kpi-sub" id="total-rev-sub">\u2014</div>
      <div class="src-grid" id="src-grid"></div>
    </div>
  </div>

  <!-- 2. DEALS + AOV + HIGHEST SALE -->
  <div class="sec-gap">
    <div class="sec-title">\ud83e\udd1d Deals &amp; Averages</div>
    <div class="grid g3">
      <div class="card blue">
        <div class="kpi-lbl">Deals Closed</div>
        <div class="kpi-val blue" id="deals-closed">\u2014</div>
        <div class="kpi-sub">Sales + Self-Subscription</div>
      </div>
      <div class="card cyan">
        <div class="kpi-lbl">Blended AOV</div>
        <div class="kpi-val cyan" id="blended-aov">\u2014</div>
        <div class="kpi-sub">Total Revenue \u00f7 Total Deals</div>
      </div>
      <div class="card gold">
        <div class="kpi-lbl">\ud83c\udfc6 Highest Sale (Avg/Deal)</div>
        <div class="kpi-val gold" id="highest-sale">\u2014</div>
        <div class="kpi-sub" id="highest-sale-sub">\u2014</div>
      </div>
    </div>
  </div>

  <!-- 3. KEY INSIGHTS (TOP & BOTTOM AGENTS) -->
  <div class="sec-gap">
    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 8px;">
      <div class="sec-title" style="margin-bottom: 0;">🎯 Key Insights</div>
      
      <!-- Podium Date Filter Bar -->
      <div class="podium-filter-bar" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        <button class="pod-filter-btn active" id="btn-pod-1d" onclick="filterPodium('1d')">⚡ Last 1 Day</button>
        <button class="pod-filter-btn" id="btn-pod-7d" onclick="filterPodium('7d')">📅 Last 7 Days</button>
        <button class="pod-filter-btn" id="btn-pod-mtd" onclick="filterPodium('mtd')">🗓️ This Month</button>
        <button class="pod-filter-btn" id="btn-pod-custom" onclick="togglePodiumCustomRange()">📆 Select Range</button>
        
        <div id="podium-custom-range-wrap" style="display: none; align-items: center; gap: 6px; background: #ffffff; padding: 4px 10px; border-radius: 20px; border: 1px solid var(--border); box-shadow: 0 1px 4px rgba(0,0,0,0.03);">
          <input type="date" id="pod-start-date" style="padding: 3px 6px; border-radius: 6px; border: 1px solid var(--border); font-size: 11.5px; background: #f8fafc; color: var(--text); outline: none; font-weight: 600;" onchange="onPodiumCustomDateChange()">
          <span style="font-size: 11.5px; color: var(--muted); font-weight: 700;">to</span>
          <input type="date" id="pod-end-date" style="padding: 3px 6px; border-radius: 6px; border: 1px solid var(--border); font-size: 11.5px; background: #f8fafc; color: var(--text); outline: none; font-weight: 600;" onchange="onPodiumCustomDateChange()">
          <button class="btn btn-primary" style="padding: 3px 8px; font-size: 11px; border-radius: 6px; height: auto;" onclick="onPodiumCustomDateChange()">Apply</button>
        </div>
      </div>
    </div>

    <div style="font-size: 11.5px; color: var(--muted); margin-bottom: 14px; font-weight: 600;">
      Showing agent sales ranking for: <span id="podium-range-text" style="color: var(--primary); font-weight: 700;">—</span>
    </div>

    <div class="grid g2">
      <!-- Left: Top Agents -->
      <div class="chart-card" style="padding: 18px 16px;">
        <div id="top-podium-title" style="font-size: 12.5px; font-weight: 800; color: var(--muted); text-align: center; text-transform: uppercase; letter-spacing: 0.05em;">
          🏆 TOP 3 AGENTS
        </div>
        <div class="podium-wrap" id="podium" style="padding-top: 12px;"></div>
      </div>
      <!-- Right: Bottom Agents -->
      <div class="chart-card" style="padding: 18px 16px;">
        <div id="bottom-podium-title" style="font-size: 12.5px; font-weight: 800; color: var(--muted); text-align: center; text-transform: uppercase; letter-spacing: 0.05em;">
          🔻 BOTTOM 3 AGENTS
        </div>
        <div class="podium-wrap" id="podium-bottom" style="padding-top: 12px;"></div>
      </div>
    </div>
  </div>

  <!-- 5. PERIOD REVENUE -->
  <div class="sec-gap">
    <div class="sec-title">\ud83d\udcc6 Period Revenue</div>
    <div class="grid g2">
      <div class="period-card clickable-period" onclick="openPeriodModal('week')" title="Click to view detailed day-by-day breakdown, sales reps & deals for this week">
        <div class="period-ico">\ud83d\udcc5</div>
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div class="period-lbl">Revenue This Week (Sun\u2013Yesterday)</div>
            <span class="period-drill-btn">View Details ↗</span>
          </div>
          <div class="period-val green" id="rev-week">\u2014</div>
          <div class="period-sub" id="rev-week-sub">\u2014</div>
        </div>
      </div>
      <div class="period-card clickable-period" onclick="openPeriodModal('month')" title="Click to view detailed day-by-day breakdown, sales reps & deals for this month">
        <div class="period-ico">\ud83d\uddd3\ufe0f</div>
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div class="period-lbl">Revenue This Month (1st\u2013Yesterday)</div>
            <span class="period-drill-btn">View Details ↗</span>
          </div>
          <div class="period-val blue" id="rev-month">\u2014</div>
          <div class="period-sub" id="rev-month-sub">\u2014</div>
        </div>
      </div>
    </div>
  </div>

  <!-- 6. PLAN DISTRIBUTION -->
  <div class="sec-gap">
    <div class="sec-title">\ud83e\udd67 Plan Distribution \u2014 Yesterday</div>
    <div class="chart-card">
      <div class="chart-title">Plan Mix by Deals <span class="cbadge gold">By Volume</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:center">
        <canvas id="planChart"></canvas>
        <div id="plan-tbl"></div>
      </div>
    </div>
  </div>

  <!-- 8. SERVICEABILITY -->
  <div class="sec-gap">
    <div class="sec-title">\ud83d\udccd Serviceability \u2014 Last 7 Days</div>
    <div class="grid" style="grid-template-columns:1fr 1fr;gap:14px">
      <div class="chart-card">
        <div class="chart-title">Serviceability % Trend <span class="cbadge green">7-Day</span></div>
        <div style="position: relative; height: 280px; width: 100%;">
          <canvas id="svcChart"></canvas>
        </div>
      </div>
      <div class="chart-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between">
        <div>
          <div style="padding:16px 20px 0;font-size:14px;font-weight:800">Daily Funnel Snapshot (Last 4 Days)</div>
          <table class="ftbl" style="margin-top:10px">
            <thead><tr><th>Date</th><th>Signups</th><th>OTP Verified</th><th>Serviceable</th><th>Rate</th></tr></thead>
            <tbody id="ftbl-body"></tbody>
          </table>
        </div>

        <!-- Leads Missed (>24 hrs, no activity) -->
        <div style="margin: 12px 16px 16px; padding: 14px 18px; background: #ffffff; border: 1px solid var(--border); border-radius: 12px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.02); transition: all 0.2s ease;">
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;" onclick="window.open('leads-missed-details.html', '_blank')" title="Click to view all Leads Missed details in a new tab">
            <span style="font-size: 22px; line-height: 1;">⏰</span>
            <span style="font-size: 13.5px; font-weight: 800; color: var(--text);">
              Leads Missed (&gt;24 hrs, no activity)
            </span>
            <span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:var(--primary);padding:2px 8px;border-radius:12px;margin-left:4px;">View All ↗</span>
          </div>
          <div id="missed-leads-tag">
            <!-- Populated dynamically via JS -->
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 7. SUBSCRIPTIONS & LEAD JOURNEY -->
  <div class="sec-gap">
    <div style="display:grid;grid-template-columns: 1fr 1fr; gap: 20px; align-items: start;">
      <div>
        <div class="sec-title">📊 Subscriptions &amp; Lead Journey</div>
        <div class="chart-card" style="padding:0;overflow:hidden;border-radius:14px">
          <table class="ftbl">
            <thead>
              <tr>
                <th style="width: 70%; background: #5b3e9b; color: #ffffff; font-weight: 800; text-transform: uppercase; padding: 12px 16px; letter-spacing: 0.06em;">PARTICULARS</th>
                <th style="text-align: right; width: 30%; background: #5b3e9b; color: #ffffff; font-weight: 800; text-transform: uppercase; padding: 12px 16px; letter-spacing: 0.06em;" id="journey-date-col">YESTERDAY</th>
              </tr>
            </thead>
            <tbody id="journey-tbl-body">
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div class="sec-title">🚚 NEW USERS DELIVERY STATUS</div>
        <div class="chart-card" style="padding:0;overflow:hidden;border-radius:14px">
          <table class="ftbl">
            <thead>
              <tr>
                <th style="width: 70%; background: #5b3e9b; color: #ffffff; font-weight: 800; text-transform: uppercase; padding: 12px 16px; letter-spacing: 0.06em;">PARTICULARS</th>
                <th style="text-align: right; width: 30%; background: #5b3e9b; color: #ffffff; font-weight: 800; text-transform: uppercase; padding: 12px 16px; letter-spacing: 0.06em;">COUNT</th>
              </tr>
            </thead>
            <tbody id="delivery-status-tbl-body">
              <!-- Populated dynamically via JS -->
            </tbody>
          </table>
        </div>

        <div class="sec-title" style="margin-top:20px">📦 USER ORDER AND DELIVERY STATUS OF ALL NEW USERS</div>
        <div class="chart-card" style="padding:0;overflow:hidden;border-radius:14px">
          <table class="ftbl">
            <thead>
              <tr>
                <th style="width: 70%; background: #5b3e9b; color: #ffffff; font-weight: 800; text-transform: uppercase; padding: 12px 16px; letter-spacing: 0.06em;">PARTICULARS</th>
                <th style="text-align: right; width: 30%; background: #5b3e9b; color: #ffffff; font-weight: 800; text-transform: uppercase; padding: 12px 16px; letter-spacing: 0.06em;">COUNT</th>
              </tr>
            </thead>
            <tbody id="all-new-users-status-tbl-body">
              <!-- Populated dynamically via JS -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <!-- 8. SALES TREND TABLE -->
  <div class="sec-gap">
    <div class="sec-title">\ud83d\udcc8 Sales Trend \u2014 Last 7 Days</div>
    <div class="chart-card" style="padding:0;overflow:hidden;border-radius:14px">
      <table class="ftbl" style="width:100%;border-collapse:collapse;">
        <thead>
          <tr>
            <th style="background:#5b3e9b;color:#ffffff;font-weight:800;text-transform:uppercase;padding:12px 16px;letter-spacing:0.06em">DATE</th>
            <th style="background:#5b3e9b;color:#ffffff;font-weight:800;text-transform:uppercase;padding:12px 16px;letter-spacing:0.06em;text-align:center">DEALS CLOSED</th>
            <th style="background:#5b3e9b;color:#ffffff;font-weight:800;text-transform:uppercase;padding:12px 16px;letter-spacing:0.06em;text-align:right">SALES REVENUE</th>
            <th style="background:#5b3e9b;color:#ffffff;font-weight:800;text-transform:uppercase;padding:12px 16px;letter-spacing:0.06em;text-align:right;cursor:pointer;" onclick="window.open(\'delivery-fee-details.html\', \'_blank\')" title="Click to view delivery fee transactions in a new tab">DELIVERY FEE ↗</th>
            <th style="background:#5b3e9b;color:#ffffff;font-weight:800;text-transform:uppercase;padding:12px 16px;letter-spacing:0.06em;text-align:right">TOTAL REVENUE</th>
            <th style="background:#5b3e9b;color:#ffffff;font-weight:800;text-transform:uppercase;padding:12px 16px;letter-spacing:0.06em;text-align:right">BLENDED AOV</th>
          </tr>
        </thead>
        <tbody id="trend-tbl-body">
          <!-- Populated dynamically via JS -->
        </tbody>
        <tfoot id="trend-tbl-foot">
          <!-- Populated dynamically via JS -->
        </tfoot>
      </table>
    </div>
  </div>
    <!-- 9. REFUNDS -->
    <div class="sec-gap">
      <div class="sec-title">💸 REFUNDS</div>
      <div class="grid g2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div class="chart-card clickable-card" onclick="window.open(\'refunds-details.html?filter=yesterday\', \'_blank\')" style="cursor: pointer; padding: 20px; border-radius: 14px; position: relative;" title="Click to view yesterday\'s processed refunds in a new tab">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <div class="kpi-lbl" style="margin-bottom: 0;">REFUND PROCESSED (YESTERDAY)</div>
            <span style="font-size: 10.5px; font-weight: 700; background: rgba(91,62,155,0.1); color: #5b3e9b; padding: 2px 8px; border-radius: 12px; display: inline-flex; align-items: center; gap: 3px;">View List ↗</span>
          </div>
          <div class="kpi-val" id="refund-yesterday" style="font-size: 28px; font-weight: 800; color: var(--text);">—</div>
          <div class="kpi-sub" id="refund-yesterday-sub" style="font-size: 12px; color: var(--muted); margin-top: 6px;">Loading…</div>
        </div>
        <div class="chart-card clickable-card" onclick="window.open(\'refunds-details.html?filter=last7days\', \'_blank\')" style="cursor: pointer; padding: 20px; border-radius: 14px; position: relative;" title="Click to view 7-day processed refunds in a new tab">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <div class="kpi-lbl" style="margin-bottom: 0;">REFUND PROCESSED (LAST 7 DAYS)</div>
            <span style="font-size: 10.5px; font-weight: 700; background: rgba(91,62,155,0.1); color: #5b3e9b; padding: 2px 8px; border-radius: 12px; display: inline-flex; align-items: center; gap: 3px;">View List ↗</span>
          </div>
          <div class="kpi-val" id="refund-7days" style="font-size: 28px; font-weight: 800; color: var(--text);">—</div>
          <div class="kpi-sub" id="refund-7days-sub" style="font-size: 12px; color: var(--muted); margin-top: 6px;">Loading…</div>
        </div>
      </div>
    </div>

    <!-- 10. FINANCIALS -->
    <div class="sec-gap">
      <div class="sec-title">💼 FINANCIALS</div>
      <div class="chart-card" style="padding: 0; overflow: hidden; border-radius: 14px; max-width: 650px;">
        <div style="padding: 16px 20px 12px; font-size: 15px; font-weight: 800; display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 18px;">🧲</span>
          <span>Net Revenue</span>
        </div>
        <div class="net-row" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; border-top: 1px solid var(--border);">
          <span style="font-size: 13.5px; font-weight: 600; color: var(--muted);">Total Sales Revenue</span>
          <span style="font-size: 16px; font-weight: 800; color: var(--green);" id="net-sales">—</span>
        </div>
        <div class="net-row clickable-row" onclick="window.open(\'refunds-details.html?filter=yesterday\', \'_blank\')" style="cursor: pointer; display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; border-top: 1px solid var(--border);" title="Click to view processed refunds in a new tab">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13.5px; font-weight: 600; color: var(--muted);">− Refunds Processed</span>
            <span style="font-size: 10px; font-weight: 700; background: rgba(225,29,72,0.1); color: var(--red); padding: 2px 6px; border-radius: 10px;">View List ↗</span>
          </div>
          <span style="font-size: 15px; font-weight: 700; color: var(--red);" id="net-refunds">₹0</span>
        </div>
        <div class="net-row" style="display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; border-top: 1px solid var(--border); background: rgba(16,185,129,0.06);">
          <span style="font-size: 14px; font-weight: 800; color: var(--text);">= Net Revenue</span>
          <span style="font-size: 17px; font-weight: 900; color: var(--green);" id="net-total">—</span>
        </div>
      </div>
    </div>  <div style="text-align:center;padding:20px 0 0;font-size:12px;color:rgba(136,150,179,0.5);border-top:1px solid var(--border);margin-top:8px">
    \ud83d\udc18 The Elefant \u2014 Automated Daily Sales Intelligence Report &nbsp;|&nbsp; Generated daily at 10:00 AM IST
  </div>
</div>

<script>
const fmt = n => '\u20b9' + Math.round(n||0).toLocaleString('en-IN');
const fmtK = n => { n=Math.round(n||0); if(n>=100000) return '\u20b9'+(n/100000).toFixed(1)+'L'; if(n>=1000) return '\u20b9'+(n/1000).toFixed(1)+'K'; return '\u20b9'+n.toLocaleString('en-IN'); };
const sd = iso => new Date(iso+'T00:00:00').toLocaleDateString('en-IN',{month:'short',day:'numeric'});
const fd = iso => new Date(iso+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
const ini = n => n.split(' ').map(x=>x[0]).join('').substring(0,2).toUpperCase();
const SRC_C = {Events:'#6366f1',Rental:'#14b8a6',Organic:'#10b981',Renewals:'#f59e0b',Upgrade:'#06b6d4','Self Subscription':'#8b5cf6','Direct Sale':'#ec4899'};
const SRC_L = {Organic:'🤝 Inside Sales',Events:'🎤 Events',Rental:'🏠 Rental',Renewals:'🔄 Renewals',Upgrade:'⬆️ Upgrades','Self Subscription':'📱 Self Sub','Direct Sale':'🛍️ Direct Sale'};
const PC = ['#6366f1','#10b981','#06b6d4','#f59e0b','#f43f5e','#8b5cf6','#fb923c'];

let globalReportData = [];
let globalYesterdayData = null;

function renderPodium(startDate, endDate, label) {
  if (!globalReportData || !globalReportData.length) return;

  const filtered = globalReportData.filter(d => d.date >= startDate && d.date <= endDate);
  const agentsMap = {};
  filtered.forEach(d => {
    Object.entries(d.agents || {}).forEach(([name, info]) => {
      if (!agentsMap[name]) {
        agentsMap[name] = { revenue: 0, count: 0 };
      }
      agentsMap[name].revenue += (info.revenue || 0);
      agentsMap[name].count += (info.count || 0);
    });
  });

  const ag = Object.entries(agentsMap).sort((a, b) => b[1].revenue - a[1].revenue);

  const topTitleEl = document.getElementById('top-podium-title');
  const bottomTitleEl = document.getElementById('bottom-podium-title');
  const rangeTextEl = document.getElementById('podium-range-text');

  if (topTitleEl) topTitleEl.textContent = '🏆 TOP 3 AGENTS (' + label.toUpperCase() + ')';
  if (bottomTitleEl) bottomTitleEl.textContent = '🔻 BOTTOM 3 AGENTS (' + label.toUpperCase() + ')';
  if (rangeTextEl) {
    if (startDate === endDate) {
      rangeTextEl.textContent = sd(startDate) + ' (' + label + ')';
    } else {
      rangeTextEl.textContent = sd(startDate) + ' – ' + sd(endDate) + ' (' + label + ')';
    }
  }

  const isSingleDay = (startDate === endDate);
  const targetDayObj = isSingleDay ? globalReportData.find(function(d) { return d.date === endDate; }) : null;
  const workingAgentsList = (targetDayObj && targetDayObj.workingAgents && targetDayObj.workingAgents.length > 0)
    ? targetDayObj.workingAgents.filter(function(name) { return name.toLowerCase() !== 'aman kansal'; })
    : null;

  let top3 = [];
  let bottom3 = [];
  let isRosterMode = false;

  const toISO = function(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };

  if (isSingleDay && workingAgentsList) {
    isRosterMode = true;

    // Previous 7 days strictly before endDate
    const endDateObj = new Date(endDate + 'T00:00:00');
    const p7StartObj = new Date(endDateObj);
    p7StartObj.setDate(p7StartObj.getDate() - 7);
    const p7EndObj = new Date(endDateObj);
    p7EndObj.setDate(p7EndObj.getDate() - 1);
    const p7Start = toISO(p7StartObj);
    const p7End = toISO(p7EndObj);

    const prev7Days = globalReportData.filter(function(d) { return d.date >= p7Start && d.date <= p7End; });

    const agentStats = workingAgentsList.map(function(name) {
      const todayData = (targetDayObj.agents && targetDayObj.agents[name]) || { revenue: 0, count: 0 };
      let prev7dRev = 0;
      let prev7dCnt = 0;
      prev7Days.forEach(function(d) {
        const agInfo = d.agents && d.agents[name];
        if (agInfo) {
          prev7dRev += (agInfo.revenue || 0);
          prev7dCnt += (agInfo.count || 0);
        }
      });
      return {
        name: name,
        revenue: todayData.revenue || 0,
        count: todayData.count || 0,
        prev7dRevenue: prev7dRev,
        prev7dCount: prev7dCnt
      };
    });

    // Top Agents: highest sales today
    const withSales = agentStats.filter(function(a) { return a.revenue > 0; }).sort(function(a, b) { return b.revenue - a.revenue; });
    const zeroSalesForTop = agentStats.filter(function(a) { return a.revenue === 0; }).sort(function(a, b) { return b.prev7dRevenue - a.prev7dRevenue; });
    top3 = withSales.concat(zeroSalesForTop).slice(0, 3).map(function(a) {
      return [a.name, { revenue: a.revenue, count: a.count, prev7dRevenue: a.prev7dRevenue, prev7dCount: a.prev7dCount }];
    });

    // Bottom Agents: 0-sale agents sorted ascending by prev 7-day revenue (lowest sales in prev 7d is worst)
    const zeroSales = agentStats.filter(function(a) { return a.revenue === 0; }).sort(function(a, b) { return a.prev7dRevenue - b.prev7dRevenue; });
    const lowestWithSales = withSales.slice().reverse();
    bottom3 = zeroSales.concat(lowestWithSales).slice(0, 3).map(function(a) {
      return [a.name, { revenue: a.revenue, count: a.count, prev7dRevenue: a.prev7dRevenue, prev7dCount: a.prev7dCount }];
    });
  } else {
    top3 = ag.slice(0, 3);
    bottom3 = ag.length >= 3 ? ag.slice(-3) : [];
  }

  const pw = document.getElementById('podium');
  if (pw) {
    if (!top3.length) {
      pw.innerHTML = '<div style="color:#8896b3;text-align:center;padding:24px 0;font-weight:600;">No agent sales in this period.</div>';
    } else {
      const order = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3.length === 2 ? [top3[1], top3[0]] : [top3[0]];
      const pcs = top3.length >= 3 ? ['p2', 'p1', 'p3'] : top3.length === 2 ? ['p2', 'p1'] : ['p1'];
      const medals = { p1: '🥇', p2: '🥈', p3: '🥉' };
      const tds = order.map(([n, d], i) => {
        const pc = pcs[i]; const rank = pc === 'p1' ? 1 : pc === 'p2' ? 2 : 3;
        return '<td valign="bottom" align="center" style="padding:0 4px; width:33.33%;"><div class="pod-item" style="display:block;margin:0 auto;text-align:center"><div class="pod-avatar ' + pc + '" style="margin:0 auto 10px">' + (rank === 1 ? '<div class="pod-crown">👑</div>' : '') + ini(n) + '</div><div class="pod-name" style="margin:0 auto">' + n.split(' ')[0] + '<br><span style="font-size:10px;color:var(--muted)">' + n.split(' ').slice(1).join(' ') + '</span></div><div class="pod-rev ' + pc + '">' + fmt(d.revenue) + '</div><div class="pod-deals">' + d.count + ' deal' + (d.count !== 1 ? 's' : '') + '</div><div class="pod-block ' + pc + '" style="margin:10px auto 0">' + medals[pc] + '</div></div></td>';
      }).join('');
      pw.innerHTML = '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto;table-layout:fixed"><tr>' + tds + '</tr></table>';
    }
  }

  const pwBottom = document.getElementById('podium-bottom');
  if (pwBottom) {
    if (!bottom3.length) {
      pwBottom.innerHTML = '<div style="color:#8896b3;text-align:center;padding:24px 0;font-weight:600;">No agent sales in this period.</div>';
    } else {
      const orderBottom = isRosterMode
        ? (bottom3.length >= 3 ? [bottom3[1], bottom3[0], bottom3[2]] : bottom3)
        : (bottom3.length >= 3 ? [bottom3[1], bottom3[2], bottom3[0]] : bottom3);
      const bcs = ['b2', 'b1', 'b3'];
      const rankBadges = isRosterMode
        ? { b1: '🔻 #1', b2: '🔻 #2', b3: '🔻 #3' }
        : { b1: '🔻 #' + ag.length, b2: '🔻 #' + (ag.length - 1), b3: '🔻 #' + (ag.length - 2) };

      const tdsBottom = orderBottom.map(function(item, i) {
        const n = item[0];
        const d = item[1];
        const bc = bcs[i];
        const revText = fmt(d.revenue);
        const dealsText = (isRosterMode && d.revenue === 0)
          ? ('0 deals · <span style="font-size:10px;font-weight:700;color:#e11d48;" title="Previous 7 days cumulative sales">Prev 7d: ' + fmtK(d.prev7dRevenue || 0) + '</span>')
          : (d.count + ' deal' + (d.count !== 1 ? 's' : ''));

        return '<td valign="bottom" align="center" style="padding:0 4px; width:33.33%;"><div class="pod-item" style="display:block;margin:0 auto;text-align:center"><div class="pod-avatar ' + bc + '" style="margin:0 auto 10px">' + ini(n) + '</div><div class="pod-name" style="margin:0 auto">' + n.split(' ')[0] + '<br><span style="font-size:10px;color:var(--muted)">' + n.split(' ').slice(1).join(' ') + '</span></div><div class="pod-rev ' + bc + '">' + revText + '</div><div class="pod-deals">' + dealsText + '</div><div class="pod-block ' + bc + '" style="margin:10px auto 0; font-size: 13px; font-weight: 800;">' + rankBadges[bc] + '</div></div></td>';
      }).join('');
      pwBottom.innerHTML = '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto;table-layout:fixed"><tr>' + tdsBottom + '</tr></table>';
    }
  }
}

function filterPodium(mode) {
  if (!globalYesterdayData) return;
  const ydDate = globalYesterdayData.date;

  document.querySelectorAll('.pod-filter-btn').forEach(b => b.classList.remove('active'));
  const customWrap = document.getElementById('podium-custom-range-wrap');

  let start, end, label;

  if (mode === '1d') {
    document.getElementById('btn-pod-1d')?.classList.add('active');
    if (customWrap) customWrap.style.display = 'none';
    start = ydDate;
    end = ydDate;
    label = 'Last 1 Day';
  } else if (mode === '7d') {
    document.getElementById('btn-pod-7d')?.classList.add('active');
    if (customWrap) customWrap.style.display = 'none';
    const dObj = new Date(ydDate + 'T00:00:00');
    dObj.setDate(dObj.getDate() - 6);
    start = dObj.toISOString().split('T')[0];
    end = ydDate;
    label = 'Last 7 Days';
  } else if (mode === 'mtd') {
    document.getElementById('btn-pod-mtd')?.classList.add('active');
    if (customWrap) customWrap.style.display = 'none';
    start = ydDate.slice(0, 7) + '-01';
    end = ydDate;
    label = 'This Month';
  } else if (mode === 'custom') {
    document.getElementById('btn-pod-custom')?.classList.add('active');
    if (customWrap) customWrap.style.display = 'inline-flex';
    const sInput = document.getElementById('pod-start-date');
    const eInput = document.getElementById('pod-end-date');
    start = sInput.value || ydDate;
    end = eInput.value || ydDate;
    label = sd(start) + ' – ' + sd(end);
  }

  renderPodium(start, end, label);
}

function togglePodiumCustomRange() {
  const customWrap = document.getElementById('podium-custom-range-wrap');
  if (customWrap) {
    customWrap.style.display = 'inline-flex';
  }
  filterPodium('custom');
}

function onPodiumCustomDateChange() {
  const sInput = document.getElementById('pod-start-date');
  const eInput = document.getElementById('pod-end-date');
  if (!sInput.value || !eInput.value) return;
  if (sInput.value > eInput.value) {
    const temp = sInput.value;
    sInput.value = eInput.value;
    eInput.value = temp;
  }
  filterPodium('custom');
}

async function init() {
  try {
    const data = await fetch('/data/data.json?v=' + Date.now(), { cache: 'no-store' }).then(r=>r.json());
    data.sort((a,b)=>a.date.localeCompare(b.date));
    const yd = data[data.length-1];

    document.getElementById('hdr-date').textContent = '📅 ' + sd(yd.date) + ', ' + new Date(yd.date+'T00:00:00').getFullYear();
    document.getElementById('hdr-sub').textContent = 'Data as of 11:59 PM, ' + fd(yd.date);
    const hdrOverall = document.getElementById('hdr-overall-btn');
    if (hdrOverall) hdrOverall.href = 'overall-deals-details.html?date=' + yd.date;
    const secOverall = document.getElementById('sec-overall-btn');
    if (secOverall) secOverall.href = 'overall-deals-details.html?date=' + yd.date;

    // Revenue
    const deliveryTotal = (yd.deliveryFee && yd.deliveryFee.total > 0) ? yd.deliveryFee.total : 0;
    const grandTotal = (yd.totalRevenue || 0) + deliveryTotal;
    document.getElementById('total-rev').textContent = fmt(grandTotal);
    document.getElementById('total-rev-sub').textContent = (yd.salesCount||0) + ' deals across all channels';
    const sg = document.getElementById('src-grid');
    let sgHtml = '';
    let overlapPillRendered = false;

    Object.entries(yd.sources||{}).sort((a,b)=>b[1].revenue-a[1].revenue).forEach(([src,d])=>{
      const c = SRC_C[src] || '#6366f1';
      const l = SRC_L[src] || src;
      if (src === 'Direct Sale') {
        sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;direct-sales-details.html?filter=net&apos;, &apos;_blank&apos;)" style="cursor: pointer; transition: all 0.2s ease;" title="Click to view Net Direct Sales deals in a new tab"><div class="src-dot" style="background:'+c+';box-shadow:0 0 6px '+c+'88"></div><div><div class="src-name">'+l+' <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">'+fmt(d.revenue)+'</div><div class="src-cnt">'+d.count+' deal'+(d.count!==1?'s':'')+'</div></div></div>';
      } else if (src === 'Overlap Deals') {
        overlapPillRendered = true;
        const dispDeals = yd.disputedDeals || yd.collidingDeals || [];
        const dispNames = dispDeals.map(cd => (cd.customerName || 'Customer') + ' (' + fmt(cd.insideRevenue || cd.revenue) + ')').join(', ');
        const dispTooltip = d.count > 0
          ? 'Overlap: ' + d.count + ' deals logged by inside agents & completed online. Excluded from Net Inside & Net Direct. Click to open Overlap Deals Table.'
          : '0 Overlap Deals on this date. Click to view full overlap table.';
        sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;disputed-sales-details.html' + (d.count > 0 ? '?date=' + yd.date : '') + '&apos;, &apos;_blank&apos;)" style="border-color: rgba(245, 158, 11, 0.4); background: rgba(245, 158, 11, 0.08); cursor: pointer; transition: all 0.2s ease;" title="' + dispTooltip + '"><div class="src-dot" style="background:#f59e0b;box-shadow:0 0 6px #f59e0b88"></div><div><div class="src-name">🔄 Overlap Deals <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">' + fmt(d.revenue) + '</div><div class="src-cnt" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:210px" title="' + (dispNames || '0 deals') + '">' + d.count + ' deal' + (d.count !== 1 ? 's' : '') + (d.count > 0 ? ': ' + dispNames : '') + '</div></div></div>';
      } else if (src === 'Organic') {
        sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;inside-sales-details.html?filter=yesterday&source=Organic&apos;, &apos;_blank&apos;)" style="cursor:pointer;transition:all 0.2s ease;" title="Click to view Inside Sales deal details in a new tab"><div class="src-dot" style="background:'+c+';box-shadow:0 0 6px '+c+'88"></div><div><div class="src-name">'+l+' <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">'+fmt(d.revenue)+'</div><div class="src-cnt">'+d.count+' deal'+(d.count!==1?'s':'')+'</div></div></div>';
      } else if (src === 'Renewals') {
        sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;inside-sales-details.html?filter=yesterday&source=Renewals&apos;, &apos;_blank&apos;)" style="cursor:pointer;transition:all 0.2s ease;" title="Click to view Renewals deal details in a new tab"><div class="src-dot" style="background:'+c+';box-shadow:0 0 6px '+c+'88"></div><div><div class="src-name">'+l+' <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">'+fmt(d.revenue)+'</div><div class="src-cnt">'+d.count+' deal'+(d.count!==1?'s':'')+'</div></div></div>';
      } else if (src === 'Upgrade') {
        sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;inside-sales-details.html?filter=yesterday&source=Upgrade&apos;, &apos;_blank&apos;)" style="cursor:pointer;transition:all 0.2s ease;" title="Click to view Upgrades deal details in a new tab"><div class="src-dot" style="background:'+c+';box-shadow:0 0 6px '+c+'88"></div><div><div class="src-name">'+l+' <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">'+fmt(d.revenue)+'</div><div class="src-cnt">'+d.count+' deal'+(d.count!==1?'s':'')+'</div></div></div>';
      } else if (src === 'Events') {
        sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;events-details.html?filter=yesterday&apos;, &apos;_blank&apos;)" style="cursor:pointer;transition:all 0.2s ease;" title="Click to view Events deal details in a new tab"><div class="src-dot" style="background:'+c+';box-shadow:0 0 6px '+c+'88"></div><div><div class="src-name">'+l+' <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">'+fmt(d.revenue)+'</div><div class="src-cnt">'+d.count+' deal'+(d.count!==1?'s':'')+'</div></div></div>';
      } else if (src === 'Rental') {
        sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;inside-sales-details.html?date=' + yd.date + '&plan=Rental&apos;, &apos;_blank&apos;)" style="cursor:pointer;transition:all 0.2s ease;" title="Click to view Rental deal details in a new tab"><div class="src-dot" style="background:'+c+';box-shadow:0 0 6px '+c+'88"></div><div><div class="src-name">'+l+' <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">'+fmt(d.revenue)+'</div><div class="src-cnt">'+d.count+' deal'+(d.count!==1?'s':'')+'</div></div></div>';
      } else {
        sgHtml += '<div class="src-pill"><div class="src-dot" style="background:'+c+';box-shadow:0 0 6px '+c+'88"></div><div><div class="src-name">'+l+'</div><div class="src-val">'+fmt(d.revenue)+'</div><div class="src-cnt">'+d.count+' deal'+(d.count!==1?'s':'')+'</div></div></div>';
      }
    });

    // Fallback if Overlap Deals was not in sources array
    if (!overlapPillRendered) {
      const disp = yd.disputedTotal || yd.collidingTotal || { count: 0, revenue: 0 };
      if (disp.count > 0 || disp.revenue > 0) {
        const dispDeals = yd.disputedDeals || yd.collidingDeals || [];
        const dispNames = dispDeals.map(cd => (cd.customerName || 'Customer') + ' (' + fmt(cd.insideRevenue || cd.revenue) + ')').join(', ');
        sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;disputed-sales-details.html?date=' + yd.date + '&apos;, &apos;_blank&apos;)" style="border-color: rgba(245, 158, 11, 0.4); background: rgba(245, 158, 11, 0.08); cursor: pointer; transition: all 0.2s ease;" title="Overlap: ' + disp.count + ' deals. Click to open Overlap Deals Table."><div class="src-dot" style="background:#f59e0b;box-shadow:0 0 6px #f59e0b88"></div><div><div class="src-name">🔄 Overlap Deals <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">' + fmt(disp.revenue) + '</div><div class="src-cnt" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:210px" title="' + (dispNames || '0 deals') + '">' + disp.count + ' deal' + (disp.count !== 1 ? 's' : '') + ': ' + dispNames + '</div></div></div>';
      }
    }

    // 4. Delivery Fee (if any)
    if (yd.deliveryFee && yd.deliveryFee.total > 0) {
      const df = yd.deliveryFee;
      sgHtml += '<div class="src-pill clickable-pill" onclick="window.open(&apos;delivery-fee-details.html&apos;, &apos;_blank&apos;)" style="cursor: pointer; transition: all 0.2s ease;" title="Click to view delivery fee transaction details in a new tab"><div class="src-dot" style="background:#f59e0b;box-shadow:0 0 6px #f59e0b88"></div><div><div class="src-name">🚚 Delivery Fee <span style="font-size:11px;color:var(--primary);font-weight:800;">↗</span></div><div class="src-val">' + fmt(df.total) + '</div><div class="src-cnt">' + df.transactions + ' deliveries</div></div></div>';
    }
    sg.innerHTML = sgHtml;

    // Deals + AOV
    const rev = yd.totalRevenue||0; const cnt = yd.salesCount||0;
    document.getElementById('deals-closed').textContent = cnt + ' deals';
    document.getElementById('blended-aov').textContent = fmt(cnt>0?Math.round(rev/cnt):0);
    const dailyAg = Object.entries(yd.agents||{}).sort((a,b)=>b[1].revenue-a[1].revenue);
    const ags = dailyAg.map(([n,d])=>({n,d,avg:d.count>0?d.revenue/d.count:0})).sort((a,b)=>b.avg-a.avg);
    if(ags.length){
      document.getElementById('highest-sale').textContent = fmt(ags[0].avg);
      document.getElementById('highest-sale-sub').textContent = ags[0].n + ' \u00b7 avg per deal';
    }

    // Initialize Podium with Last 1 Day
    globalReportData = data;
    globalYesterdayData = yd;

    const podStartInput = document.getElementById('pod-start-date');
    const podEndInput = document.getElementById('pod-end-date');
    if (podStartInput && podEndInput) {
      const dObj = new Date(yd.date + 'T00:00:00');
      dObj.setDate(dObj.getDate() - 6);
      podStartInput.value = dObj.toISOString().split('T')[0];
      podStartInput.max = yd.date;
      podEndInput.value = yd.date;
      podEndInput.max = yd.date;
    }

    filterPodium('1d');

    // Period
    const periodEnd = data[data.length - 1]?.date || yd.date;
    const mStr = yd.date.slice(0, 7) + '-01';
    const mData = data.filter(d => d.date >= mStr && d.date <= periodEnd);

    const eDate = new Date(periodEnd + 'T00:00:00');
    const dow = eDate.getDay();
    const sun = new Date(eDate); sun.setDate(eDate.getDate() - dow);
    const sunStr = sun.getFullYear() + '-' + String(sun.getMonth() + 1).padStart(2, '0') + '-' + String(sun.getDate()).padStart(2, '0');
    const wData = data.filter(d => d.date >= sunStr && d.date <= periodEnd);

    function calcPeriodSums(items) {
      let insideRev = 0, insideCnt = 0;
      let directRev = 0, directCnt = 0;
      let overlapRev = 0, overlapCnt = 0;
      let delFeeRev = 0, totalRev = 0, totalCnt = 0;
      items.forEach(d => {
        let dayIns = 0, dayInsCnt = 0;
        Object.entries(d.sources || {}).forEach(([s, info]) => {
          if (s !== 'Direct Sale' && s !== 'Disputed Sales' && s !== 'Colliding Sales' && s !== 'Overlap Deals') {
            dayIns += (info.revenue || 0);
            dayInsCnt += (info.count || 0);
          }
        });
        const dDir = (d.sources && d.sources['Direct Sale'] && d.sources['Direct Sale'].revenue) || 0;
        const dDirCnt = (d.sources && d.sources['Direct Sale'] && d.sources['Direct Sale'].count) || 0;
        const dOverlap = (d.sources && d.sources['Overlap Deals'] && d.sources['Overlap Deals'].revenue) || (d.disputedTotal && d.disputedTotal.revenue) || 0;
        const dOverlapCnt = (d.sources && d.sources['Overlap Deals'] && d.sources['Overlap Deals'].count) || (d.disputedTotal && d.disputedTotal.count) || 0;
        const dDel = (d.deliveryFee && d.deliveryFee.total) || 0;
        const dTot = dayIns + dDir + dOverlap + dDel;

        insideRev += dayIns;
        insideCnt += dayInsCnt;
        directRev += dDir;
        directCnt += dDirCnt;
        overlapRev += dOverlap;
        overlapCnt += dOverlapCnt;
        delFeeRev += dDel;
        totalRev += dTot;
        totalCnt += (d.salesCount || 0);
      });
      return { insideRev, insideCnt, directRev, directCnt, overlapRev, overlapCnt, delFeeRev, totalRev, totalCnt };
    }

    const wSums = calcPeriodSums(wData);
    document.getElementById('rev-week').textContent = fmt(wSums.totalRev);
    document.getElementById('rev-week-sub').textContent = 'Inside: ' + fmt(wSums.insideRev) + ' (' + wSums.insideCnt + 'd) \u00b7 Direct: ' + fmt(wSums.directRev) + ' \u00b7 Total: ' + wSums.totalCnt + ' deals';

    const mSums = calcPeriodSums(mData);
    document.getElementById('rev-month').textContent = fmt(mSums.totalRev);
    document.getElementById('rev-month-sub').textContent = 'Inside: ' + fmt(mSums.insideRev) + ' (' + mSums.insideCnt + 'd) \u00b7 Direct: ' + fmt(mSums.directRev) + ' \u00b7 Total: ' + mSums.totalCnt + ' deals';

    // Plan pie
    const plans = yd.plans||{};
    const pLabels = Object.keys(plans);
    const pCounts = pLabels.map(p=>plans[p].count);
    const pRevs = pLabels.map(p=>plans[p].revenue);
    const pTotal = pCounts.reduce((a,b)=>a+b,0);
    const pTotalR = pRevs.reduce((a,b)=>a+b,0);
    new Chart(document.getElementById('planChart'),{type:'doughnut',data:{labels:pLabels,datasets:[{data:pCounts,backgroundColor:pLabels.map((p,i)=>PC[i%PC.length]),borderWidth:2,borderColor:'#0f1630',hoverOffset:6}]},options:{responsive:true,cutout:'62%',plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>' '+ctx.label+': '+ctx.parsed+' ('+(pTotal>0?((ctx.parsed/pTotal)*100).toFixed(1):0)+'%)'}}}}});
    document.getElementById('plan-tbl').innerHTML = '<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted);margin-bottom:10px">Plan Breakdown</div>'+pLabels.map((p,i)=>'<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div style="width:10px;height:10px;border-radius:2px;background:'+PC[i%PC.length]+';flex-shrink:0"></div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:var(--text)">'+p+'</div><div style="font-size:11px;color:var(--muted)">'+plans[p].count+' deals \u00b7 '+fmt(plans[p].revenue)+'</div></div><div style="font-size:13px;font-weight:800;color:'+PC[i%PC.length]+'">'+( pTotal>0?((plans[p].count/pTotal)*100).toFixed(1):0 )+'%</div></div>').join('')+'<div style="border-top:1px solid var(--border);padding-top:8px;display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span style="color:var(--muted)">Total</span><span style="color:var(--text)">'+pTotal+' deals \u00b7 '+fmt(pTotalR)+'</span></div>';

    // Serviceability
    const todayISO = new Date().toISOString().split('T')[0];
    const completedData = data.filter(function (d) { return d.date < todayISO; });
    const l7 = completedData.slice(-7);
    const sLabels = l7.map(d=>sd(d.date));
    const sPcts = l7.map(d=>parseFloat(d.userBreakdown?.serviceablePct)||0);
    new Chart(document.getElementById('svcChart'),{type:'line',data:{labels:sLabels,datasets:[{label:'Serviceability %',data:sPcts,borderColor:'#06b6d4',backgroundColor:'rgba(6,182,212,0.08)',fill:true,tension:0.4,pointRadius:4,pointBackgroundColor:'#06b6d4',pointBorderColor:'#0f1630',pointBorderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:{color:'#8896b3',font:{size:11}},grid:{color:'rgba(255,255,255,0.04)'}},y:{ticks:{color:'#8896b3',font:{size:11},callback:v=>v+'%'},grid:{color:'rgba(255,255,255,0.04)'},min:0,max:100}}}});
    const l4 = completedData.slice(-4);
    document.getElementById('ftbl-body').innerHTML = l4.slice().reverse().map(d=>{const ub=d.userBreakdown;const pct=ub?parseFloat(ub.serviceablePct)||0:0;const col=pct>=60?'#10b981':pct>=40?'#f59e0b':'#f43f5e';return '<tr><td style="font-weight:600;color:var(--text);padding:8px 12px;">'+sd(d.date)+'</td><td style="color:var(--muted);padding:8px 12px;">'+(ub?.signups||0).toLocaleString('en-IN')+'</td><td style="color:var(--muted);padding:8px 12px;">'+(ub?.otpVerified||0).toLocaleString('en-IN')+'</td><td style="color:#06b6d4;padding:8px 12px;">'+(ub?.serviceable||0).toLocaleString('en-IN')+'</td><td style="padding:8px 12px;"><div class="fbar-wrap"><div class="fbar-bg"><div class="fbar-fill" style="width:'+pct+'%;background:'+col+'"></div></div><div class="fpct" style="color:'+col+'">'+pct+'%</div></div></td></tr>';}).join('');

    // Missed Leads matching user image
    const ml = yd.missedLeads;
    if (ml) {
      const mlTotal = (ml['Connected'] || 0) + (ml['Interested'] || 0) + (ml['Paise Dega'] || 0);
      const mlTarget = document.getElementById('missed-leads-tag');
      if (mlTarget) {
        mlTarget.innerHTML = '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:14px; padding-top:14px; border-top:1px solid #f1f5f9; table-layout:fixed;"><tr>' +
          '<td valign="top" align="left" onclick="event.stopPropagation();window.open(&apos;leads-missed-details.html?status=Connected&apos;, &apos;_blank&apos;)" style="padding:4px 6px;cursor:pointer;border-radius:8px;transition:background 0.15s;" onmouseover="this.style.background=\'#f1f5f9\'" onmouseout="this.style.background=\'transparent\'" title="View ' + (ml['Connected'] || 0) + ' Connected Missed Leads ↗"><div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#3b82f6;font-weight:700">CONNECTED ↗</div><div style="font-size:20px;font-weight:900;color:#0f172a;margin-top:5px">' + (ml['Connected'] || 0).toLocaleString('en-IN') + '</div></td>' +
          '<td valign="top" align="left" onclick="event.stopPropagation();window.open(&apos;leads-missed-details.html?status=Interested&apos;, &apos;_blank&apos;)" style="padding:4px 6px;cursor:pointer;border-radius:8px;transition:background 0.15s;" onmouseover="this.style.background=\'#f1f5f9\'" onmouseout="this.style.background=\'transparent\'" title="View ' + (ml['Interested'] || 0) + ' Interested Missed Leads ↗"><div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#f59e0b;font-weight:700">INTERESTED ↗</div><div style="font-size:20px;font-weight:900;color:#0f172a;margin-top:5px">' + (ml['Interested'] || 0).toLocaleString('en-IN') + '</div></td>' +
          '<td valign="top" align="left" onclick="event.stopPropagation();window.open(&apos;leads-missed-details.html?status=Paise%20Dega&apos;, &apos;_blank&apos;)" style="padding:4px 6px;cursor:pointer;border-radius:8px;transition:background 0.15s;" onmouseover="this.style.background=\'#f1f5f9\'" onmouseout="this.style.background=\'transparent\'" title="View ' + (ml['Paise Dega'] || 0) + ' Paise Dega Missed Leads ↗"><div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#10b981;font-weight:700">PAISE DEGA ↗</div><div style="font-size:20px;font-weight:900;color:#0f172a;margin-top:5px">' + (ml['Paise Dega'] || 0).toLocaleString('en-IN') + '</div></td>' +
          '<td valign="top" align="right" onclick="event.stopPropagation();window.open(&apos;leads-missed-details.html&apos;, &apos;_blank&apos;)" style="padding:4px 6px;cursor:pointer;border-radius:8px;transition:background 0.15s;" onmouseover="this.style.background=\'#f1f5f9\'" onmouseout="this.style.background=\'transparent\'" title="View All Missed Leads ↗"><div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;font-weight:700">TOTAL ↗</div><div style="font-size:22px;font-weight:900;color:#f43f5e;margin-top:5px">' + mlTotal.toLocaleString('en-IN') + '</div></td>' +
          '</tr></table>';
      }
    }

    // Sales Trend — Last 7 Days Table
    const trendBody = document.getElementById('trend-tbl-body');
    const trendFoot = document.getElementById('trend-tbl-foot');
    if (trendBody) {
      const revL7 = l7.slice().reverse();
      let sumDeals = 0, sumSalesRev = 0, sumDeliv = 0, sumTotalRev = 0;

      trendBody.innerHTML = revL7.map(d => {
        const deals = d.salesCount || 0;
        const sRev = d.totalRevenue || 0;
        const dFee = (d.deliveryFee && d.deliveryFee.total > 0) ? d.deliveryFee.total : 0;
        const tot = sRev + dFee;
        const aov = deals > 0 ? Math.round(sRev / deals) : 0;

        sumDeals += deals;
        sumSalesRev += sRev;
        sumDeliv += dFee;
        sumTotalRev += tot;

        return '<tr>' +
          '<td style="font-weight:700;color:var(--text);padding:12px 16px;">' + sd(d.date) + (d.date === yd.date ? ' <span style="font-size:10px;font-weight:700;background:rgba(16,185,129,0.15);color:#059669;padding:2px 8px;border-radius:10px;margin-left:6px;">Yesterday</span>' : '') + '</td>' +
          '<td style="text-align:center;font-weight:700;color:#0f172a;padding:12px 16px;">' + deals.toLocaleString('en-IN') + '</td>' +
          '<td style="text-align:right;font-weight:700;color:#0f172a;padding:12px 16px;">' + fmt(sRev) + '</td>' +
          '<td onclick="window.open(&apos;delivery-fee-details.html&apos;, &apos;_blank&apos;)" style="text-align:right;font-weight:700;color:#0f172a;padding:12px 16px;cursor:pointer;" title="Click to view delivery fee transactions in a new tab">' + (dFee > 0 ? fmt(dFee) : '₹0') + '</td>' +
          '<td style="text-align:right;font-weight:900;color:#0f172a;padding:12px 16px;">' + fmt(tot) + '</td>' +
          '<td style="text-align:right;font-weight:700;color:#0f172a;padding:12px 16px;">' + fmt(aov) + '</td>' +
        '</tr>';
      }).join('');

      if (trendFoot) {
        const blendedAov = sumDeals > 0 ? Math.round(sumSalesRev / sumDeals) : 0;
        trendFoot.innerHTML = '<tr style="background:var(--surface2);border-top:2px solid var(--border);">' +
          '<td style="font-weight:900;color:var(--text);padding:14px 16px;text-transform:uppercase;font-size:12px;letter-spacing:0.04em;">Total (Last 7 Days)</td>' +
          '<td style="text-align:center;font-weight:900;color:#0f172a;padding:14px 16px;">' + sumDeals.toLocaleString('en-IN') + ' deals</td>' +
          '<td style="text-align:right;font-weight:900;color:#0f172a;padding:14px 16px;">' + fmt(sumSalesRev) + '</td>' +
          '<td onclick="window.open(&apos;delivery-fee-details.html&apos;, &apos;_blank&apos;)" style="text-align:right;font-weight:900;color:#0f172a;padding:14px 16px;cursor:pointer;" title="Click to view delivery fee transactions in a new tab">' + fmt(sumDeliv) + '</td>' +
          '<td style="text-align:right;font-weight:900;color:#0f172a;padding:14px 16px;font-size:15px;">' + fmt(sumTotalRev) + '</td>' +
          '<td style="text-align:right;font-weight:900;color:#0f172a;padding:14px 16px;">' + fmt(blendedAov) + '</td>' +
        '</tr>';
      }
    }


    // Subscriptions & Lead Journey
    const jDate = document.getElementById('journey-date-col');
    if (jDate) jDate.textContent = sd(yd.date);
    const jBody = document.getElementById('journey-tbl-body');
    if (jBody) {
      jBody.innerHTML = '<tr><td colspan="2" style="background:#5b3e9b;font-weight:800;color:#ffffff;font-size:11.5px;letter-spacing:0.06em;text-transform:uppercase;padding:10px 14px">Statistics</td></tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;active-subscriptions.html&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view all active subscriptions in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Total Active Subscriptions as on date</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.activeSubs ? yd.activeSubs.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;active-subscriptions.html?filter=last7days&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view new subscribers joined in the last 7 days in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">New Subscriber in last 7 days</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.newSubs7d ? yd.newSubs7d.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;app-downloads-details.html?filter=last7days&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view new users &amp; app downloads in the last 7 days in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">New user in last 7 days (app downloads)</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.newUsers7d ? yd.newUsers7d.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;app-downloads-details.html?filter=yesterday&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view new users &amp; app downloads yesterday in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">New user yesterday (app downloads)</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.newUsersYesterday ? yd.newUsersYesterday.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;telecrm-leads-details.html&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view TeleCRM leads generated yesterday in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Total TeleCRM Leads Generated yesterday</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.teleCrmLeads ? yd.teleCrmLeads.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;telecrm-leads-details.html?filter=serviceable&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view serviceable leads generated yesterday in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Total Serviceable Leads Generated yesterday</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + ((yd.teleCrmServiceableLeads != null ? yd.teleCrmServiceableLeads : (yd.serviceableLeads != null ? yd.serviceableLeads : (yd.userBreakdown ? yd.userBreakdown.serviceable : null))) != null ? (yd.teleCrmServiceableLeads != null ? yd.teleCrmServiceableLeads : (yd.serviceableLeads != null ? yd.serviceableLeads : yd.userBreakdown.serviceable)).toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;self-upgrade-details.html?date=&apos; + yd.date, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view Self Upgrade deals in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Self Upgrades</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.selfUpgrade ? (yd.selfUpgrade.totalCount || yd.selfUpgrade.count || 0) : 0) + '</td>' +
        '</tr>' +
        '<tr><td colspan="2" style="background:#5b3e9b;font-weight:800;color:#ffffff;font-size:11.5px;letter-spacing:0.06em;text-transform:uppercase;padding:10px 14px">Subscription details</td></tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;subs-ending-5d-details.html&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view subscriptions ending in next 5 days in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Subscription ending in next 5 days</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.subsEnding5d ? yd.subsEnding5d.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;subs-expired-7d-details.html&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view subscriptions expired / cancelled in last 7 days in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Subscription expired / cancelled in last 7 days</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.subsExpired7d ? yd.subsExpired7d.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;subs-expiring-today-details.html&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view subscriptions expiring today in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Subscription expiring today</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.subsExpiringToday ? yd.subsExpiringToday.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr><td colspan="2" style="background:#5b3e9b;font-weight:800;color:#ffffff;font-size:11.5px;letter-spacing:0.06em;text-transform:uppercase;padding:10px 14px">Ordering details</td></tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;plan-exp-no-order-details.html&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view plan expired with no orders placed in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Plan expired and not a single order placed</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.planExpNoOrder ? yd.planExpNoOrder.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;plan-expiring-no-order-details.html&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view plan expiring with no orders placed in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Plan expiring and not placed a single order</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.planExpiringNoOrder ? yd.planExpiringNoOrder.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>' +
        '<tr class="clickable-row" onclick="window.open(&apos;active-sub-no-order-details.html&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view active subscribers with no orders placed yet in a new tab">' +
        '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight:600;">Active subscriber &amp; no orders placed yet</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
        '<td style="text-align: right; font-weight: 700; color: #0f172a;">' + (yd.activeSubNoOrder ? yd.activeSubNoOrder.toLocaleString('en-IN') : '-') + '</td>' +
        '</tr>';
    }

    // New Users Delivery Status
    const deliveryRows = [
      'Orders Placed',
      'Orders Confirmed',
      'Orders Ready to Ship',
      'Orders Shipped',
      'Orders Not Delivered'
    ];
    const ds = yd.newUsersDeliveryStatus || {};
    const dsEl = document.getElementById('delivery-status-tbl-body');
    if (dsEl) {
      const getVal = (row) => {
        if (ds[row] !== undefined) return ds[row];
        if (/placed/i.test(row)) {
          const k = Object.keys(ds).find(k => /placed/i.test(k));
          if (k && ds[k] !== undefined) return ds[k];
        }
        if (/confirmed/i.test(row)) {
          const k = Object.keys(ds).find(k => /confirmed/i.test(k));
          if (k && ds[k] !== undefined) return ds[k];
        }
        if (/ready\s*to\s*ship/i.test(row)) {
          const k = Object.keys(ds).find(k => /ready_to_ship|ready to ship/i.test(k));
          if (k && ds[k] !== undefined) return ds[k];
        }
        if (/shipped/i.test(row)) {
          const k = Object.keys(ds).find(k => /shipped/i.test(k) && !/ready/i.test(k));
          if (k && ds[k] !== undefined) return ds[k];
        }
        if (/not delivered/i.test(row)) {
          const k = Object.keys(ds).find(k => /not.?delivered/i.test(k));
          if (k && ds[k] !== undefined) return ds[k];
          const p = Number(getVal('Orders Placed')) || 0;
          const c = Number(getVal('Orders Confirmed')) || 0;
          const r = Number(getVal('Orders Ready to Ship')) || 0;
          const s = Number(getVal('Orders Shipped')) || 0;
          return p + c + r + s;
        }
        return '-';
      };
      const filterMap = {
        'Orders Placed': 'placed',
        'Orders Confirmed': 'confirmed',
        'Orders Ready to Ship': 'ready_to_ship',
        'Orders Shipped': 'shipped',
        'Orders Not Delivered': 'not_delivered'
      };
      dsEl.innerHTML = deliveryRows.map(row => {
        const val = getVal(row);
        const count = (val !== '-' && val !== undefined) ? Number(val).toLocaleString('en-IN') : '-';
        const filterKey = filterMap[row] || 'all';
        return '<tr class="clickable-row" onclick="window.open(&apos;new-users-delivery-status.html?filter=' + filterKey + '&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view ' + row + ' details in a new tab">' +
          '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight: 600; color: var(--text);">' + row + '</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
          '<td style="text-align: right; font-weight: 700; color: var(--text);">' + count + '</td>' +
        '</tr>';
      }).join('');
    }

    // User Order and Delivery Status of all New Users
    const allNewUserRows = [
      'New Subscribers who have Ordered',
      'New Subscribers Orders that have been Delivered',
      'New Subscribers Orders yet to be Delivered',
      'New Subscribers Orders yet to be Delivered & Delayed'
    ];
    const allNu = yd.allNewUsersOrderStatus || {};
    const allNuEl = document.getElementById('all-new-users-status-tbl-body');
    const allNuFilterMap = {
      'New Subscribers who have Ordered': 'all',
      'New Subscribers Orders that have been Delivered': 'delivered',
      'New Subscribers Orders yet to be Delivered': 'yet_to_deliver',
      'New Subscribers Orders yet to be Delivered & Delayed': 'delayed'
    };
    if (allNuEl) {
      allNuEl.innerHTML = allNewUserRows.map(row => {
        const key = Object.keys(allNu).find(k => k.trim().toLowerCase() === row.toLowerCase()) || row;
        const count = allNu[key] !== undefined ? allNu[key].toLocaleString('en-IN') : '-';
        const filterKey = allNuFilterMap[row] || 'all';
        return '<tr class="clickable-row" onclick="window.open(&apos;all-new-users-order-status.html?filter=' + filterKey + '&apos;, &apos;_blank&apos;)" style="cursor: pointer;" title="Click to view ' + row + ' details in a new tab">' +
          '<td><div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-weight: 600; color: var(--text);">' + row + '</span><span style="font-size:10.5px;font-weight:700;background:rgba(91,62,155,0.1);color:#5b3e9b;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:3px;">View List ↗</span></div></td>' +
          '<td style="text-align: right; font-weight: 700; color: var(--text);">' + count + '</td>' +
        '</tr>';
      }).join('');
    }

    // 9. Refunds
    const refYd = yd.refunds || { count: 0, total: 0 };
    const ref7d = yd.refundsLast7Days || { count: 0, total: 0 };

    const refYdEl = document.getElementById('refund-yesterday');
    if (refYdEl) {
      refYdEl.textContent = fmt(refYd.total);
      document.getElementById('refund-yesterday-sub').textContent = refYd.count + ' refund' + (refYd.count !== 1 ? 's' : '') + ' processed yesterday';
      const card = refYdEl.closest('.clickable-card');
      if (card) card.onclick = function() { window.open('refunds-details.html?filter=yesterday&date=' + yd.date, '_blank'); };
    }

    const ref7dEl = document.getElementById('refund-7days');
    if (ref7dEl) {
      ref7dEl.textContent = fmt(ref7d.total);
      document.getElementById('refund-7days-sub').textContent = ref7d.count + ' refund' + (ref7d.count !== 1 ? 's' : '') + ' across rolling 7 days';
      const card = ref7dEl.closest('.clickable-card');
      if (card) card.onclick = function() { window.open('refunds-details.html?filter=last7days&date=' + yd.date, '_blank'); };
    }

    // 10. Net Financials
    const refAmt = refYd.total || 0;
    const netSalesEl = document.getElementById('net-sales');
    if (netSalesEl) {
      netSalesEl.textContent = fmt(grandTotal);
      document.getElementById('net-refunds').textContent = (refAmt > 0 ? '− ' : '') + fmt(refAmt);
      document.getElementById('net-total').textContent = fmt(grandTotal - refAmt);
      const netRefRow = document.getElementById('net-refunds')?.closest('.clickable-row');
      if (netRefRow) {
        netRefRow.onclick = function() { window.open('refunds-details.html?filter=yesterday&date=' + yd.date, '_blank'); };
      }
    }

    const loadEl = document.getElementById('loading');
    if (loadEl) loadEl.style.display = 'none';
  } catch(err) {
    document.getElementById('loading').innerHTML = '<div style="color:#f43f5e;font-size:14px;font-weight:700">\u26a0 Could not load data</div><div style="color:#8896b3;font-size:12px;margin-top:8px">'+err.message+'</div><div style="color:#8896b3;font-size:12px;margin-top:4px">Make sure server is running: npm start</div>';
  }
}
init();

function formatDateLong(iso) {
  if (!iso) return '—';
  var parts = iso.split('-');
  if (parts.length !== 3) return iso;
  var d = new Date(iso + 'T00:00:00');
  var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return days[d.getDay()] + ', ' + parseInt(parts[2]) + ' ' + months[parseInt(parts[1]) - 1] + ' ' + parts[0];
}

function openPeriodModal(type) {
  if (!globalReportData || !globalYesterdayData) return;
  var yd = globalYesterdayData;
  var isWeek = (type === 'week');

  var startDate, title, icon;
  var endDate = globalReportData[globalReportData.length - 1]?.date || yd.date;
  if (isWeek) {
    var eDate = new Date(endDate + 'T00:00:00');
    var dow = eDate.getDay();
    var sun = new Date(eDate);
    sun.setDate(eDate.getDate() - dow);
    startDate = sun.getFullYear() + '-' + String(sun.getMonth() + 1).padStart(2, '0') + '-' + String(sun.getDate()).padStart(2, '0');
    title = 'Revenue This Week (Sun–Yesterday)';
    icon = '📅';
  } else {
    startDate = endDate.slice(0, 7) + '-01';
    title = 'Revenue This Month (1st–Yesterday)';
    icon = '🗓️';
  }

  var pDays = globalReportData.filter(function(d) { return d.date >= startDate && d.date <= endDate; }).sort(function(a, b) { return b.date.localeCompare(a.date); });

  var totalRevenue = 0;
  var totalDeals = 0;
  var totalDirectRev = 0;
  var totalDirectCnt = 0;
  var totalInsideRev = 0;
  var totalInsideCnt = 0;
  var totalOverlapRev = 0;
  var totalOverlapCnt = 0;
  var totalDelFeeRev = 0;
  var totalDelFeeCnt = 0;

  var agentMap = {};
  var planMap = {};

  pDays.forEach(function(d) {
    var dayIns = 0;
    var dayInsCnt = 0;
    Object.entries(d.sources || {}).forEach(function([s, info]) {
      if (s !== 'Direct Sale' && s !== 'Disputed Sales' && s !== 'Colliding Sales' && s !== 'Overlap Deals') {
        dayIns += (info.revenue || 0);
        dayInsCnt += (info.count || 0);
      }
    });
    var dayDir = (d.sources && d.sources['Direct Sale'] && d.sources['Direct Sale'].revenue) || 0;
    var dayDirCnt = (d.sources && d.sources['Direct Sale'] && d.sources['Direct Sale'].count) || 0;
    var dayOverlap = (d.sources && d.sources['Overlap Deals'] && d.sources['Overlap Deals'].revenue) || (d.disputedTotal && d.disputedTotal.revenue) || 0;
    var dayOverlapCnt = (d.sources && d.sources['Overlap Deals'] && d.sources['Overlap Deals'].count) || (d.disputedTotal && d.disputedTotal.count) || 0;
    var dayDel = (d.deliveryFee && d.deliveryFee.total) || 0;
    var dayDelCnt = (d.deliveryFee && (d.deliveryFee.transactions || d.deliveryFee.count)) || 0;
    var dayTot = dayIns + dayDir + dayOverlap + dayDel;

    totalInsideRev += dayIns;
    totalInsideCnt += dayInsCnt;
    totalDirectRev += dayDir;
    totalDirectCnt += dayDirCnt;
    totalOverlapRev += dayOverlap;
    totalOverlapCnt += dayOverlapCnt;
    totalDelFeeRev += dayDel;
    totalDelFeeCnt += dayDelCnt;
    totalRevenue += dayTot;
    totalDeals += (d.salesCount || 0);

    Object.entries(d.agents || {}).forEach(function([agName, agData]) {
      if (!agentMap[agName]) agentMap[agName] = { count: 0, revenue: 0 };
      agentMap[agName].count += (agData.count || 0);
      agentMap[agName].revenue += (agData.revenue || 0);
    });

    Object.entries(d.plans || {}).forEach(function([pName, pData]) {
      if (!planMap[pName]) planMap[pName] = { count: 0, revenue: 0 };
      planMap[pName].count += (pData.count || 0);
      planMap[pName].revenue += (pData.revenue || 0);
    });
  });

  document.getElementById('modal-period-icon').textContent = icon;
  document.getElementById('modal-period-title').textContent = title;
  document.getElementById('modal-period-subtitle').textContent = sd(startDate) + ' → ' + sd(endDate) + ' (' + pDays.length + ' days recorded) · Total ' + totalDeals + ' deals across all channels';

  var sortedAgents = Object.entries(agentMap).sort(function(a, b) { return b[1].revenue - a[1].revenue; });
  var sortedPlans = Object.entries(planMap).sort(function(a, b) { return b[1].revenue - a[1].revenue; });

  var outHtml = '<div class="pm-kpi-grid">' +
    '<div class="pm-kpi-card" style="border-left: 4px solid var(--primary);">' +
      '<div class="pm-kpi-lbl">Total Period Revenue</div>' +
      '<div class="pm-kpi-val" style="color: var(--primary);">' + fmt(totalRevenue) + '</div>' +
      '<div class="pm-kpi-sub">' + totalDeals + ' total deals</div>' +
    '</div>' +
    '<div class="pm-kpi-card" style="border-left: 4px solid var(--green);">' +
      '<div class="pm-kpi-lbl">⚡ Inside Sales</div>' +
      '<div class="pm-kpi-val" style="color: var(--green);">' + fmt(totalInsideRev) + '</div>' +
      '<div class="pm-kpi-sub">' + totalInsideCnt + ' deals (' + (totalRevenue > 0 ? ((totalInsideRev / totalRevenue) * 100).toFixed(1) : 0) + '%)</div>' +
    '</div>' +
    '<div class="pm-kpi-card" style="border-left: 4px solid var(--blue);">' +
      '<div class="pm-kpi-lbl">🛍️ Direct Sales</div>' +
      '<div class="pm-kpi-val" style="color: var(--blue);">' + fmt(totalDirectRev) + '</div>' +
      '<div class="pm-kpi-sub">' + totalDirectCnt + ' deals (' + (totalRevenue > 0 ? ((totalDirectRev / totalRevenue) * 100).toFixed(1) : 0) + '%)</div>' +
    '</div>' +
    '<div class="pm-kpi-card" style="border-left: 4px solid #f59e0b;">' +
      '<div class="pm-kpi-lbl">🔄 Overlap Deals</div>' +
      '<div class="pm-kpi-val" style="color: #b45309;">' + fmt(totalOverlapRev) + '</div>' +
      '<div class="pm-kpi-sub">' + totalOverlapCnt + ' deals (' + (totalRevenue > 0 ? ((totalOverlapRev / totalRevenue) * 100).toFixed(1) : 0) + '%)</div>' +
    '</div>' +
    '<div class="pm-kpi-card" style="border-left: 4px solid var(--orange);">' +
      '<div class="pm-kpi-lbl">🚚 Delivery Fees</div>' +
      '<div class="pm-kpi-val" style="color: var(--orange);">' + fmt(totalDelFeeRev) + '</div>' +
      '<div class="pm-kpi-sub">' + totalDelFeeCnt + ' fee collections</div>' +
    '</div>' +
  '</div>' +

  '<div class="pm-actions-bar">' +
    '<a href="inside-sales-details.html?from=' + startDate + '&to=' + endDate + '" target="_blank" class="pm-btn pm-btn-primary">' +
      '⚡ View Inside Sales Deals (' + sd(startDate) + '–' + sd(endDate) + ') ↗' +
    '</a>' +
    '<a href="events-details.html?from=' + startDate + '&to=' + endDate + '" target="_blank" class="pm-btn">' +
      '🎤 View Events Deals (' + sd(startDate) + '–' + sd(endDate) + ') ↗' +
    '</a>' +
    '<a href="direct-sales-details.html?from=' + startDate + '&to=' + endDate + '" target="_blank" class="pm-btn">' +
      '🛍️ View Direct Sales Deals (' + sd(startDate) + '–' + sd(endDate) + ') ↗' +
    '</a>' +
    '<a href="disputed-sales-details.html?from=' + startDate + '&to=' + endDate + '" target="_blank" class="pm-btn" style="border-color:#f59e0b;color:#b45309;background:#fffbeb;">' +
      '🔄 View Overlap Deals (' + sd(startDate) + '–' + sd(endDate) + ') ↗' +
    '</a>' +
    '<a href="delivery-fee-details.html" target="_blank" class="pm-btn">' +
      '🚚 Delivery Fee Details ↗' +
    '</a>' +
    '<button class="pm-btn" onclick="exportPeriodPDF(&apos;' + title + '&apos;, &apos;' + startDate + '&apos;, &apos;' + endDate + '&apos;)" style="background:#5b3e9b;color:#ffffff;border-color:#5b3e9b;margin-left:auto;">' +
      '📄 Download Period PDF' +
    '</button>' +
  '</div>' +

  '<div>' +
    '<div style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); margin-bottom: 8px;">' +
      '📅 Day-by-Day Revenue Breakdown' +
    '</div>' +
    '<div class="pm-table-wrap">' +
      '<table class="pm-tbl">' +
        '<thead>' +
          '<tr>' +
            '<th>Date</th>' +
            '<th style="text-align: right;">Inside Sales</th>' +
            '<th style="text-align: right;">Direct Sales</th>' +
            '<th style="text-align: right;">Delivery Fee</th>' +
            '<th style="text-align: right;">Total Day Revenue</th>' +
            '<th style="text-align: center;">Deals</th>' +
            '<th>Top Sales Rep</th>' +
          '</tr>' +
        '</thead>' +
        '<tbody>';

  pDays.forEach(function(d) {
    var dayIns = 0;
    Object.entries(d.sources || {}).forEach(function([s, info]) {
      if (s !== 'Direct Sale' && s !== 'Disputed Sales' && s !== 'Colliding Sales' && s !== 'Overlap Deals') {
        dayIns += (info.revenue || 0);
      }
    });
    var dDir = (d.sources && d.sources['Direct Sale'] && d.sources['Direct Sale'].revenue) || 0;
    var dDel = (d.deliveryFee && d.deliveryFee.total) || 0;
    var dTot = dayIns + dDir + dDel;
    var dCnt = (d.salesCount || 0);

    var ags = Object.entries(d.agents || {}).sort(function(a, b) { return b[1].revenue - a[1].revenue; });
    var topRep = ags.length ? (ags[0][0] + ' (' + fmt(ags[0][1].revenue) + ')') : '—';

    outHtml += '<tr>' +
      '<td style="font-weight: 700; white-space: nowrap;">' + formatDateLong(d.date) + '</td>' +
      '<td style="text-align: right; color: var(--green); font-weight: 700;">' + fmt(dayIns) + '</td>' +
      '<td style="text-align: right; color: var(--blue); font-weight: 700;">' + fmt(dDir) + '</td>' +
      '<td style="text-align: right; color: var(--orange); font-weight: 600;">' + fmt(dDel) + '</td>' +
      '<td style="text-align: right; font-weight: 900; color: var(--text);">' + fmt(dTot) + '</td>' +
      '<td style="text-align: center; font-weight: 700;">' + dCnt + '</td>' +
      '<td style="color: var(--muted); font-size: 12px;">' + topRep + '</td>' +
    '</tr>';
  });

  outHtml += '</tbody></table></div></div>' +
    '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">' +
      '<div>' +
        '<div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">' +
          '<div id="reps-range-label" style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted);">' +
            '🏆 Top Sales Reps (' + sd(startDate) + '–' + sd(endDate) + ')' +
          '</div>' +
          '<div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">' +
            '<input type="date" id="reps-date-from" value="' + startDate + '" min="' + ((globalReportData[0] && globalReportData[0].date) || '2024-01-01') + '" max="' + ((globalReportData[globalReportData.length - 1] && globalReportData[globalReportData.length - 1].date) || endDate) + '" onchange="updateModalRepsTable()" style="padding: 4px 6px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 11px; font-weight: 600; color: var(--text);">' +
            '<span style="font-size: 11px; color: var(--muted); font-weight: 700;">to</span>' +
            '<input type="date" id="reps-date-to" value="' + endDate + '" min="' + ((globalReportData[0] && globalReportData[0].date) || '2024-01-01') + '" max="' + ((globalReportData[globalReportData.length - 1] && globalReportData[globalReportData.length - 1].date) || endDate) + '" onchange="updateModalRepsTable()" style="padding: 4px 6px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 11px; font-weight: 600; color: var(--text);">' +
            '<button type="button" onclick="exportModalRepsPDF()" class="pm-btn" style="padding: 4px 10px; font-size: 11px; background: #5b3e9b; color: #ffffff; border-color: #5b3e9b;">📄 PDF</button>' +
          '</div>' +
        '</div>' +
        '<div class="pm-table-wrap">' +
          '<table class="pm-tbl">' +
            '<thead>' +
              '<tr>' +
                '<th>#</th>' +
                '<th>Agent</th>' +
                '<th style="text-align: center;">Deals</th>' +
                '<th style="text-align: right;">Revenue</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody id="reps-modal-tbody">';

  var totalAgentDeals = 0, totalAgentRev = 0;
  sortedAgents.forEach(function(item, i) {
    var agName = item[0];
    var agData = item[1];
    totalAgentDeals += (agData.count || 0);
    totalAgentRev += (agData.revenue || 0);
    outHtml += '<tr>' +
      '<td style="font-weight: 800; color: var(--muted); width: 24px;">' + (i + 1) + '</td>' +
      '<td style="font-weight: 700;">' + agName + '</td>' +
      '<td style="text-align: center;">' + agData.count + '</td>' +
      '<td style="text-align: right; font-weight: 800; color: var(--green);">' + fmt(agData.revenue) + '</td>' +
    '</tr>';
  });
  if (sortedAgents.length) {
    outHtml += '<tr style="background: #f8fafc; border-top: 2px solid #e2e8f0; font-weight: 900;">' +
      '<td></td>' +
      '<td>Total (' + sortedAgents.length + ' Agents)</td>' +
      '<td style="text-align: center;">' + (Math.round(totalAgentDeals * 100) / 100) + '</td>' +
      '<td style="text-align: right; color: var(--green);">' + fmt(totalAgentRev) + '</td>' +
    '</tr>';
  }

  outHtml += '</tbody></table></div></div>' +
      '<div>' +
        '<div style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); margin-bottom: 8px;">' +
          '📦 Plan Distribution' +
        '</div>' +
        '<div class="pm-table-wrap">' +
          '<table class="pm-tbl">' +
            '<thead>' +
              '<tr>' +
                '<th>Plan</th>' +
                '<th style="text-align: center;">Units</th>' +
                '<th style="text-align: right;">Revenue</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>';

  sortedPlans.slice(0, 8).forEach(function(item) {
    var pName = item[0];
    var pData = item[1];
    outHtml += '<tr>' +
      '<td style="font-weight: 700;">' + pName + '</td>' +
      '<td style="text-align: center;">' + pData.count + '</td>' +
      '<td style="text-align: right; font-weight: 800; color: var(--blue);">' + fmt(pData.revenue) + '</td>' +
    '</tr>';
  });

  outHtml += '</tbody></table></div></div></div>';

  document.getElementById('modal-period-body').innerHTML = outHtml;
  document.getElementById('period-modal').classList.add('open');
}

function closePeriodModal() {
  document.getElementById('period-modal').classList.remove('open');
}

window.addEventListener('click', function(e) {
  var modal = document.getElementById('period-modal');
  if (e.target === modal) closePeriodModal();
});

function exportPeriodPDF(title, startDate, endDate) {
  if (!window.exportTableToPDF || !globalReportData) {
    alert('PDF generator is loading, please try again in a second.');
    return;
  }
  var pDays = globalReportData.filter(function(d) { return d.date >= startDate && d.date <= endDate; }).sort(function(a, b) { return b.date.localeCompare(a.date); });
  var head = [['Date', 'Inside Sales (₹)', 'Direct Sales (₹)', 'Delivery Fees (₹)', 'Total Revenue (₹)', 'Deals', 'Top Rep']];
  var body = pDays.map(function(d) {
    var dayIns = 0;
    Object.entries(d.sources || {}).forEach(function([s, info]) {
      if (s !== 'Direct Sale' && s !== 'Disputed Sales' && s !== 'Colliding Sales' && s !== 'Overlap Deals') {
        dayIns += (info.revenue || 0);
      }
    });
    var dDir = (d.sources && d.sources['Direct Sale'] && d.sources['Direct Sale'].revenue) || 0;
    var dDel = (d.deliveryFee && d.deliveryFee.total) || 0;
    var dTot = dayIns + dDir + dDel;
    var dCnt = (d.salesCount || 0);
    var ags = Object.entries(d.agents || {}).sort(function(a, b) { return b[1].revenue - a[1].revenue; });
    var topRep = ags.length ? (ags[0][0] + ' (₹' + Math.round(ags[0][1].revenue).toLocaleString('en-IN') + ')') : '—';
    return [
      formatDateLong(d.date),
      '₹' + Math.round(dayIns).toLocaleString('en-IN'),
      '₹' + Math.round(dDir).toLocaleString('en-IN'),
      '₹' + Math.round(dDel).toLocaleString('en-IN'),
      '₹' + Math.round(dTot).toLocaleString('en-IN'),
      dCnt,
      topRep
    ];
  });

  window.exportTableToPDF({
    title: title,
    subtitle: 'Period: ' + startDate + ' to ' + endDate + ' (' + pDays.length + ' days) • Generated on ' + new Date().toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'}),
    filename: 'period_revenue_' + startDate + '_' + endDate + '.pdf',
    head: head,
    body: body
  });
}

function getAgentsForRange(fromDate, toDate) {
  var days = (globalReportData || []).filter(function(d) { return d.date >= fromDate && d.date <= toDate; });
  var agMap = {};
  days.forEach(function(d) {
    Object.entries(d.agents || {}).forEach(function(entry) {
      var name = entry[0], info = entry[1];
      if (!agMap[name]) agMap[name] = { revenue: 0, count: 0 };
      agMap[name].revenue += (info.revenue || 0);
      agMap[name].count += (info.count || 0);
    });
  });
  var sorted = Object.entries(agMap).sort(function(a, b) { return b[1].revenue - a[1].revenue; });
  return { days: days, sorted: sorted };
}

function updateModalRepsTable() {
  var fromEl = document.getElementById('reps-date-from');
  var toEl = document.getElementById('reps-date-to');
  var tbody = document.getElementById('reps-modal-tbody');
  var lbl = document.getElementById('reps-range-label');
  if (!fromEl || !toEl || !tbody) return;
  var fromDate = fromEl.value, toDate = toEl.value;
  if (!fromDate || !toDate) return;
  if (fromDate > toDate) { var t = fromDate; fromDate = toDate; toDate = t; }
  if (lbl) lbl.textContent = '🏆 Top Sales Reps (' + sd(fromDate) + '–' + sd(toDate) + ')';
  var res = getAgentsForRange(fromDate, toDate);
  if (!res.sorted.length) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:16px;">No agent sales in selected range</td></tr>';
    return;
  }
  var totDeals = 0, totRev = 0, rowsHtml = '';
  res.sorted.forEach(function(item, i) {
    var cnt = Math.round((item[1].count || 0) * 100) / 100;
    totDeals += (item[1].count || 0);
    totRev += (item[1].revenue || 0);
    rowsHtml += '<tr><td style="font-weight: 800; color: var(--muted); width: 24px;">' + (i + 1) + '</td><td style="font-weight: 700;">' + item[0] + '</td><td style="text-align: center;">' + cnt + '</td><td style="text-align: right; font-weight: 800; color: var(--green);">' + fmt(item[1].revenue) + '</td></tr>';
  });
  rowsHtml += '<tr style="background: #f8fafc; border-top: 2px solid #e2e8f0; font-weight: 900;"><td></td><td>Total (' + res.sorted.length + ' Agents)</td><td style="text-align: center;">' + (Math.round(totDeals * 100) / 100) + '</td><td style="text-align: right; color: var(--green);">' + fmt(totRev) + '</td></tr>';
  tbody.innerHTML = rowsHtml;
}

function exportModalRepsPDF() {
  if (!window.exportTableToPDF || !globalReportData) {
    alert('PDF generator is loading, please try again in a second.');
    return;
  }
  var fromEl = document.getElementById('reps-date-from');
  var toEl = document.getElementById('reps-date-to');
  var fromDate = fromEl ? fromEl.value : '', toDate = toEl ? toEl.value : '';
  if (!fromDate || !toDate) return;
  if (fromDate > toDate) { var t = fromDate; fromDate = toDate; toDate = t; }
  var res = getAgentsForRange(fromDate, toDate);
  var totDeals = 0, totRev = 0;
  var body = res.sorted.map(function(item, i) {
    var cnt = Math.round((item[1].count || 0) * 100) / 100;
    totDeals += (item[1].count || 0);
    totRev += (item[1].revenue || 0);
    return [i + 1, item[0], cnt, '₹' + Math.round(item[1].revenue || 0).toLocaleString('en-IN')];
  });
  body.push(['', 'Total (' + res.sorted.length + ' Agents)', Math.round(totDeals * 100) / 100, '₹' + Math.round(totRev).toLocaleString('en-IN')]);
  window.exportTableToPDF({
    title: 'Agent-wise Sales & Revenue (' + sd(fromDate) + ' – ' + sd(toDate) + ')',
    subtitle: 'Period: ' + fromDate + ' to ' + toDate + ' (' + res.days.length + ' days, ' + res.sorted.length + ' agents) • Total Units: ' + (Math.round(totDeals * 100) / 100) + ' • Total Revenue: ₹' + Math.round(totRev).toLocaleString('en-IN'),
    filename: 'agent_sales_' + fromDate + '_' + toDate + '.pdf',
    head: [['#', 'Agent Name', 'Units (Deals)', 'Revenue (₹)']],
    body: body
  });
}
</script>

  <!-- PERIOD REVENUE BREAKDOWN MODAL -->
  <div class="modal-overlay" id="period-modal">
    <div class="modal-card">
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="font-size:24px;" id="modal-period-icon">📆</span>
          <div>
            <h3 id="modal-period-title" style="margin:0;font-size:18px;font-weight:800;color:var(--text);">Period Revenue Breakdown</h3>
            <div id="modal-period-subtitle" style="font-size:12.5px;color:var(--muted);margin-top:2px;">Detailed sales & performance breakdown</div>
          </div>
        </div>
        <button class="modal-close-btn" onclick="closePeriodModal()" title="Close details">✕</button>
      </div>

      <div class="modal-body" id="modal-period-body">
        <!-- Injected dynamically -->
      </div>
    </div>
  </div>

  <script src="export-pdf.js"></script>
</body>
</html>`;

if (!fs.existsSync(OUT) || !fs.readFileSync(OUT, 'utf8').includes('growth-card')) {
  fs.writeFileSync(OUT, html, 'utf8');
  console.log('SUCCESS: daily-report.html written to', OUT);
} else {
  console.log('SUCCESS: Preserving modern daily-report.html with executive growth section at', OUT);
}

// Ensure public/data is populated with all data files for static serving on Vercel
const dataSrc = path.join(__dirname, '..', 'data');
const dataDest = path.join(__dirname, '..', 'public', 'data');
if (fs.existsSync(dataSrc)) {
  if (!fs.existsSync(dataDest)) fs.mkdirSync(dataDest, { recursive: true });
  const dataFiles = fs.readdirSync(dataSrc);
  dataFiles.forEach(f => {
    try {
      fs.copyFileSync(path.join(dataSrc, f), path.join(dataDest, f));
    } catch (_) { }
  });
  console.log(`SUCCESS: Copied ${dataFiles.length} data files to public/data/ for static CDN serving.`);
}

// Ensure email_preview.html is updated with latest data
try {
  const { buildEmailHtml } = require('./send_report_now');
  const dataFile = path.join(__dirname, '..', 'data', 'data.json');
  if (fs.existsSync(dataFile)) {
    const allData = JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
    allData.sort((a, b) => a.date.localeCompare(b.date));
    const emailHtml = buildEmailHtml(allData);
    fs.writeFileSync(path.join(__dirname, '..', 'public', 'email_preview.html'), emailHtml, 'utf-8');
    console.log('SUCCESS: public/email_preview.html refreshed with latest synced data.');
  }
} catch (previewErr) {
  console.warn('⚠️ Could not refresh email_preview.html:', previewErr.message);
}

