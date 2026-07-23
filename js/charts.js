/* ============================================================
   SupplySphere-AI — charts.js
   Custom SVG visualization helpers (ink-stamp gauge, etc.)
   used while page HTML is being built, plus initCharts(),
   which wires up every Chart.js instance once the page
   markup (and its <canvas> elements) exists in the DOM.
   ============================================================ */

/* ============ CUSTOM SVG VIZ HELPERS ============ */

/* Signature element: a rubber ink-stamp for the health score, rotated and textured with feTurbulence
   to read as a stamped mark on the manifest rather than a SaaS-dashboard gauge widget. */
let __stampSeq = 0;
function svgGauge(value, size=200){
  __stampSeq++;
  const filterId = `inkRough${__stampSeq}`;
  const color = value>=85?'#3E6B49':value>=70?'#2C5573':value>=55?'#B9782A':'#9C3A2B';
  const rating = value>=85?'EXCELLENT':value>=70?'GOOD':value>=55?'FAIR':'AT RISK';
  const cx = size/2, cy = size/2;
  const rOuter = size/2 - 8;
  const rInner = rOuter - 10;
  const rot = -6;
  // curved label path (top arc) for ring text
  const arcR = rOuter - 5;
  const arcPath = `M ${cx - arcR} ${cy} A ${arcR} ${arcR} 0 1 1 ${cx + arcR} ${cy}`;
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      <filter id="${filterId}" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" seed="${__stampSeq}"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.2"/>
      </filter>
      <path id="arcPath${__stampSeq}" d="${arcPath}" fill="none"/>
    </defs>
    <g transform="rotate(${rot} ${cx} ${cy})" filter="url(#${filterId})" opacity="0.92">
      <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="${color}" stroke-width="3.5"/>
      <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="${color}" stroke-width="1.4"/>
      <text font-family="Space Mono, monospace" font-size="8.5" font-weight="700" fill="${color}" letter-spacing="2.5">
        <textPath href="#arcPath${__stampSeq}" startOffset="50%" text-anchor="middle">SUPPLY CHAIN HEALTH SCORE</textPath>
      </text>
      <text x="${cx}" y="${cy+14}" text-anchor="middle" font-family="'Big Shoulders Display', sans-serif" font-size="46" font-weight="800" fill="${color}">${value}</text>
      <text x="${cx}" y="${cy+34}" text-anchor="middle" font-family="Space Mono, monospace" font-size="10" font-weight="700" letter-spacing="2" fill="${color}">${rating}</text>
      <line x1="${cx-rInner+14}" y1="${cy+42}" x2="${cx+rInner-14}" y2="${cy+42}" stroke="${color}" stroke-width="1"/>
    </g>
  </svg>`;
}

function svgTreemap(data, width=520, height=240){
  // simple squarified-ish slice & dice treemap
  const total = data.reduce((a,d)=>a+d.value,0);
  let x=0, y=0, remW=width, remH=height;
  const rects = [];
  data.forEach((d,i)=>{
    const frac = d.value/total;
    const horizontal = remW >= remH;
    if(horizontal){
      const w = remW * frac / (remH>0?1:1);
      const rw = Math.max(2, width * frac);
      rects.push({...d, x, y, w: rw, h: remH});
      x += rw; remW -= rw;
    } else {
      const rh = Math.max(2, height * frac);
      rects.push({...d, x, y, w: remW, h: rh});
      y += rh; remH -= rh;
    }
  });
  const boxes = rects.map((r,i)=>`
    <g>
      <rect x="${r.x}" y="${r.y}" width="${Math.max(r.w-2,0)}" height="${Math.max(r.h-2,0)}" fill="${PALETTE[i%PALETTE.length]}" opacity="0.82" rx="4"/>
      ${r.w>60 && r.h>28 ? `<text x="${r.x+8}" y="${r.y+18}" fill="#EBE4D0" font-size="11" font-family="Space Mono, monospace" font-weight="600">${r.label}</text>
      <text x="${r.x+8}" y="${r.y+32}" fill="#EBE4D0" font-size="10" font-family="Space Mono, monospace">${fmtUSD(r.value)}</text>` : ''}
    </g>`).join('');
  return `<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}">${boxes}</svg>`;
}

function svgFunnel(stages, width=520, height=260){
  const max = stages[0].value;
  const stageH = height/stages.length;
  let parts = '';
  stages.forEach((s,i)=>{
    const wTop = (stages[i].value/max) * (width-40);
    const wBot = i<stages.length-1 ? (stages[i+1].value/max)*(width-40) : wTop*0.94;
    const xTop = (width-wTop)/2, xBot = (width-wBot)/2;
    const y0 = i*stageH, y1 = (i+1)*stageH - 4;
    parts += `<polygon points="${xTop},${y0} ${xTop+wTop},${y0} ${xBot+wBot},${y1} ${xBot},${y1}" fill="${PALETTE[i%PALETTE.length]}" opacity="0.85"/>`;
    parts += `<text x="${width/2}" y="${(y0+y1)/2+4}" text-anchor="middle" fill="#EBE4D0" font-size="12" font-family="Space Mono, monospace" font-weight="700">${s.label}: ${fmtNum(s.value)} (${(100*s.value/max).toFixed(1)}%)</text>`;
  });
  return `<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}">${parts}</svg>`;
}

/* schematic flow map: Supplier -> Factory -> Warehouse -> Customer, colored/sized by on-time performance */
function svgFlowMap(flows, width=900, height=280){
  const stageOrder = ['supplier','factory','warehouse','customer'];
  const stageLabels = {supplier:'Suppliers', factory:'Factories', warehouse:'Warehouses', customer:'Customers'};
  const stageX = {}; stageOrder.forEach((s,i)=> stageX[s] = 60 + i*((width-120)/(stageOrder.length-1)));
  const statusColor = {green:COLORS.teal, yellow:COLORS.amber, red:COLORS.red};
  const maxVol = Math.max(...flows.map(f=>f.volume));
  let paths = '';
  let usedStages = new Set();
  flows.forEach(f=>{
    if(!(f.from in stageX) || !(f.to in stageX)) return;
    usedStages.add(f.from); usedStages.add(f.to);
    const x1 = stageX[f.from], x2 = stageX[f.to];
    const y1 = height/2, y2 = height/2;
    const sw = 3 + 14*(f.volume/maxVol);
    const midX = (x1+x2)/2;
    paths += `<path d="M ${x1} ${y1} C ${midX} ${y1-60}, ${midX} ${y2+60}, ${x2} ${y2}" fill="none" stroke="${statusColor[f.status]}" stroke-width="${sw}" opacity="0.55" stroke-linecap="round"/>`;
  });
  const stageCode = {supplier:'SP', factory:'MF', warehouse:'WH', customer:'CX'};
  let nodes = '';
  stageOrder.forEach(s=>{
    if(!usedStages.has(s)) return;
    const x = stageX[s];
    nodes += `<circle cx="${x}" cy="${height/2}" r="26" fill="#1D1F22" stroke="${COLORS.blue}" stroke-width="2"/>`;
    nodes += `<text x="${x}" y="${height/2+5}" text-anchor="middle" font-size="13" font-family="Space Mono, monospace" font-weight="700" fill="${COLORS.blue}">${stageCode[s]}</text>`;
    nodes += `<text x="${x}" y="${height/2+50}" text-anchor="middle" fill="#9B968B" font-size="11" font-family="Space Mono, monospace" letter-spacing="1">${stageLabels[s].toUpperCase()}</text>`;
  });
  return `<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}">${paths}${nodes}</svg>`;
}

/* ---- Chart.js instance initializations ----
   Called explicitly from index.html after dashboard.js has
   built every page's HTML (and therefore its canvases). */
function initCharts(){
function baseGrid(){ return { color:'rgba(33,43,66,0.6)' }; }
function baseTicks(){ return { color:'#8A96AC' }; }

new Chart(document.getElementById('chExecTrend'), {
  type:'line',
  data:{ labels: DATA.revenue_trend.labels, datasets:[
    { label:'Revenue', data: DATA.revenue_trend.values, borderColor: COLORS.blue, backgroundColor:'rgba(44,85,115,0.16)', fill:true, tension:0.3, pointRadius:2 },
    { label:'Procurement Cost', data: DATA.procurement_trend.values, borderColor: COLORS.violet, backgroundColor:'rgba(107,91,149,0.12)', fill:true, tension:0.3, pointRadius:2 },
  ]},
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{labels:{color:'#8A96AC'}}}, scales:{ x:{grid:baseGrid(), ticks:baseTicks()}, y:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>fmtUSD(v)}} } }
});

new Chart(document.getElementById('chProcTrend'), {
  type:'bar',
  data:{ labels: DATA.procurement_trend.labels, datasets:[{ label:'Procurement Cost', data: DATA.procurement_trend.values, backgroundColor: 'rgba(107,91,149,0.6)', borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:baseGrid(), ticks:baseTicks()}, y:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>fmtUSD(v)}} } }
});

function distChart(elId){
  new Chart(document.getElementById(elId), {
    type:'bar',
    data:{ labels: DATA.procurement.reliability_distribution.labels, datasets:[{ data: DATA.procurement.reliability_distribution.values, backgroundColor: PALETTE, borderRadius:4 }] },
    options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:baseGrid(), ticks:baseTicks()}, y:{grid:baseGrid(), ticks:baseTicks()} } }
  });
}
distChart('chSupDist'); distChart('chSupDist2');

new Chart(document.getElementById('chFactory'), {
  type:'bar',
  data:{ labels: DATA.manufacturing.factories.map(f=>f.name), datasets:[{ label:'Utilization %', data: DATA.manufacturing.factories.map(f=>f.utilization_pct), backgroundColor: DATA.manufacturing.factories.map(f=>f.utilization_pct>90?COLORS.red:f.utilization_pct<40?COLORS.amber:COLORS.teal), borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, indexAxis:'y', scales:{ x:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>v+'%'}}, y:{grid:{display:false}, ticks:baseTicks()} } }
});

new Chart(document.getElementById('chDoc'), {
  type:'bar',
  data:{ labels: DATA.inventory.days_of_cover_distribution.labels, datasets:[{ data: DATA.inventory.days_of_cover_distribution.values, backgroundColor: COLORS.blue, borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:baseGrid(), ticks:baseTicks()}, y:{grid:baseGrid(), ticks:baseTicks()} } }
});

new Chart(document.getElementById('chWhUtil'), {
  type:'bar',
  data:{ labels: DATA.warehouse.utilization_chart.labels, datasets:[{ data: DATA.warehouse.utilization_chart.values, backgroundColor: DATA.warehouse.utilization_chart.values.map(v=>v>=90?COLORS.red:v>=70?COLORS.amber:COLORS.teal), borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, indexAxis:'y', scales:{ x:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>v+'%'}}, y:{grid:{display:false}, ticks:baseTicks()} } }
});

new Chart(document.getElementById('chMode'), {
  type:'doughnut',
  data:{ labels: DATA.transportation.mode_split.labels, datasets:[{ data: DATA.transportation.mode_split.values, backgroundColor:[COLORS.blue, COLORS.teal, COLORS.amber, COLORS.violet], borderColor:'#121A2C', borderWidth:3 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom', labels:{color:'#8A96AC'}}} }
});

new Chart(document.getElementById('chCarrier'), {
  type:'bar',
  data:{ labels: DATA.transportation.top_carriers_by_volume.map(c=>c.carrier), datasets:[{ label:'On-Time %', data: DATA.transportation.top_carriers_by_volume.map(c=>c.on_time_pct), backgroundColor: DATA.transportation.top_carriers_by_volume.map(c=>c.on_time_pct>=90?COLORS.teal:c.on_time_pct>=80?COLORS.amber:COLORS.red), borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, indexAxis:'y', scales:{ x:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>v+'%'}}, y:{grid:{display:false}, ticks:baseTicks()} } }
});

new Chart(document.getElementById('chCO2'), {
  type:'bar',
  data:{ labels: Object.keys(DATA.transportation.extra.co2.by_mode), datasets:[{ label:'Tons CO2', data: Object.values(DATA.transportation.extra.co2.by_mode), backgroundColor: [COLORS.blue, COLORS.teal, COLORS.amber, COLORS.violet], borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:baseGrid(), ticks:baseTicks()}, y:{grid:baseGrid(), ticks:baseTicks()} } }
});

new Chart(document.getElementById('chRegion'), {
  type:'bar',
  data:{ labels: DATA.sales.revenue_by_region.labels, datasets:[{ data: DATA.sales.revenue_by_region.values, backgroundColor: COLORS.blue, borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, indexAxis:'y', scales:{ x:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>fmtUSD(v)}}, y:{grid:{display:false}, ticks:baseTicks()} } }
});

new Chart(document.getElementById('chProd'), {
  type:'bar',
  data:{ labels: DATA.sales.top_products.map(p=>p.name), datasets:[{ data: DATA.sales.top_products.map(p=>p.revenue), backgroundColor: COLORS.violet, borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, indexAxis:'y', scales:{ x:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>fmtUSD(v)}}, y:{grid:{display:false}, ticks:baseTicks()} } }
});

new Chart(document.getElementById('chCustType'), {
  type:'doughnut',
  data:{ labels: DATA.sales.customer_type_split.labels, datasets:[{ data: DATA.sales.customer_type_split.values, backgroundColor:[COLORS.blue, COLORS.teal, COLORS.amber, COLORS.violet, COLORS.red], borderColor:'#121A2C', borderWidth:3 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom', labels:{color:'#8A96AC'}}} }
});

new Chart(document.getElementById('chRFM'), {
  type:'bar',
  data:{ labels: DATA.customer_analytics.segments.map(s=>s.segment), datasets:[{ label:'Revenue', data: DATA.customer_analytics.segments.map(s=>s.value), backgroundColor: PALETTE, borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:{display:false}, ticks:{...baseTicks(), maxRotation:30, minRotation:0}}, y:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>fmtUSD(v)}} } }
});

new Chart(document.getElementById('chOtifDist'), {
  type:'bar',
  data:{ labels: DATA.customer_analytics.otif_distribution.labels, datasets:[{ data: DATA.customer_analytics.otif_distribution.values, backgroundColor: [COLORS.red, COLORS.red, COLORS.amber, COLORS.teal, COLORS.teal], borderRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:baseGrid(), ticks:baseTicks()}, y:{grid:baseGrid(), ticks:baseTicks()} } }
});

/* Risk bubble chart (probability vs impact) */
const bubbleColors = {Supplier:COLORS.red, Warehouse:COLORS.blue, Transportation:COLORS.amber, Inventory:COLORS.violet};
const bubbleGroups = {};
DATA.risk.bubble.forEach(b=>{ (bubbleGroups[b.domain] = bubbleGroups[b.domain]||[]).push({x:b.probability, y:b.impact, r: Math.max(6, Math.min(28, (b.spend||10000)/80000)), entity:b.entity}); });
new Chart(document.getElementById('chRiskBubble'), {
  type:'bubble',
  data:{ datasets: Object.entries(bubbleGroups).map(([domain, pts])=>({ label:domain, data:pts, backgroundColor: (bubbleColors[domain]||COLORS.blue)+'99', borderColor: bubbleColors[domain]||COLORS.blue })) },
  options:{ responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{position:'bottom', labels:{color:'#8A96AC'}},
      tooltip:{ callbacks:{ label: (ctx)=> `${ctx.raw.entity}: prob ${ctx.raw.x}, impact ${ctx.raw.y}` } } },
    scales:{ x:{title:{display:true, text:'Probability →', color:'#8A96AC'}, grid:baseGrid(), ticks:baseTicks(), min:0, max:100},
             y:{title:{display:true, text:'Impact →', color:'#8A96AC'}, grid:baseGrid(), ticks:baseTicks(), min:0, max:100} } }
});

/* Forecast charts with horizon-based projected point */
function buildForecastChart(elId, series, unitFmt){
  const labels = [...series.labels];
  const hist = [...series.history];
  const lastLabel = labels[labels.length-1];
  const projLabel30 = 'Day +30', projLabel60='Day +60', projLabel90='Day +90';
  const fullLabels = [...labels, projLabel30, projLabel60, projLabel90];
  const histData = [...hist, null, null, null];
  const projData = new Array(labels.length-1).fill(null).concat([hist[hist.length-1], series.forecast['30'], series.forecast['60'], series.forecast['90']]);
  return new Chart(document.getElementById(elId), {
    type:'line',
    data:{ labels: fullLabels, datasets:[
      { label:'Historical', data: histData, borderColor: COLORS.blue, backgroundColor:'rgba(44,85,115,0.14)', fill:true, tension:0.3, pointRadius:2 },
      { label:'Forecast', data: projData, borderColor: COLORS.amber, borderDash:[6,4], backgroundColor:'rgba(242,169,59,0.08)', fill:true, tension:0.3, pointRadius:3 },
    ]},
    options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{labels:{color:'#8A96AC'}}}, scales:{ x:{grid:baseGrid(), ticks:{...baseTicks(), maxRotation:45, minRotation:0}}, y:{grid:baseGrid(), ticks:{...baseTicks(), callback: unitFmt}} } }
  });
}
buildForecastChart('chFcRevenue', DATA.forecast.revenue, v=>fmtUSD(v));
buildForecastChart('chFcOrders', DATA.forecast.orders, v=>fmtNum(v));
buildForecastChart('chFcDelay', DATA.forecast.supplier_delay, v=>v.toFixed(1));

const invLabels = ['Current','+30d','+60d','+90d'];
const invVals = [DATA.forecast.inventory.current, DATA.forecast.inventory.forecast['30'], DATA.forecast.inventory.forecast['60'], DATA.forecast.inventory.forecast['90']];
new Chart(document.getElementById('chFcInv'), {
  type:'line',
  data:{ labels: invLabels, datasets:[{ label:'Inventory Value', data: invVals, borderColor: COLORS.violet, backgroundColor:'rgba(107,91,149,0.16)', fill:true, tension:0.3, pointRadius:4 }] },
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:baseGrid(), ticks:baseTicks()}, y:{grid:baseGrid(), ticks:{...baseTicks(), callback:v=>fmtUSD(v)}} } }
});

/* forecast KPI summary cards + horizon toggle */
function renderForecastKpis(days){
  const f = DATA.forecast;
  const box = document.getElementById('forecastKpis');
  if(!box) return;
  box.innerHTML = `
    <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Revenue (+${days}d)</div><div class="kpi-value">${fmtUSD(f.revenue.forecast[days])}</div></div>
    <div class="kpi-card" style="--accent:${COLORS.teal}"><div class="kpi-label">Orders (+${days}d)</div><div class="kpi-value">${fmtNum(f.orders.forecast[days])}</div></div>
    <div class="kpi-card" style="--accent:${COLORS.amber}"><div class="kpi-label">Supplier Delay (+${days}d)</div><div class="kpi-value">${f.supplier_delay.forecast[days].toFixed(1)} <small>days</small></div></div>
    <div class="kpi-card" style="--accent:${COLORS.violet}"><div class="kpi-label">Inventory Value (+${days}d)</div><div class="kpi-value">${fmtUSD(f.inventory.forecast[days])}</div></div>
  `;
}
renderForecastKpis('30');
document.querySelectorAll('.horizon-btn').forEach(btn=>{
  btn.onclick = ()=>{
    document.querySelectorAll('.horizon-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    renderForecastKpis(btn.dataset.h);
  };
});

/* scenario comparison chart (baseline vs current scenario) */
window.scenarioChart = new Chart(document.getElementById('chScenario'), {
  type:'bar',
  data:{ labels:['Revenue (scaled /1M)','Shipment On-Time %'], datasets:[
    { label:'Baseline', data:[DATA.scenario_baseline.revenue/1e6, DATA.scenario_baseline.shipment_on_time], backgroundColor: 'rgba(44,85,115,0.6)', borderRadius:4 },
    { label:'Scenario', data:[DATA.scenario_baseline.revenue/1e6, DATA.scenario_baseline.shipment_on_time], backgroundColor: 'rgba(242,169,59,0.7)', borderRadius:4 },
  ]},
  options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{labels:{color:'#8A96AC'}}}, scales:{ x:{grid:baseGrid(), ticks:baseTicks()}, y:{grid:baseGrid(), ticks:baseTicks()} } }
});
}
