/* ============================================================
   SupplySphere-AI — filters.js
   Global filter bar (region / time-range) shared across pages.
   ============================================================ */

/* ============ GLOBAL FILTER BAR ============ */
const regions = [...new Set(DATA.sales.revenue_by_region.labels)];
const filterBarEl = document.getElementById('filterBar');
filterBarEl.innerHTML = `
  <label>Region</label>
  <select id="fRegion"><option value="">All Regions</option>${regions.map(r=>`<option value="${r}">${r}</option>`).join('')}</select>
  <label>Product Category</label>
  <select id="fCategory"><option value="">All Categories</option>${DATA.inventory.value_by_category.labels.map(c=>`<option value="${c}">${c}</option>`).join('')}</select>
  <label>Period</label>
  <select id="fPeriod"><option value="all">Full Window</option><option value="recent">Most Recent Half</option></select>
  <span class="filter-tag" id="filterActiveTag" style="display:none"></span>
`;
function applyFilters(){
  const region = document.getElementById('fRegion').value;
  const cat = document.getElementById('fCategory').value;
  const tag = document.getElementById('filterActiveTag');
  const parts = [];
  if(region) parts.push('Region: '+region);
  if(cat) parts.push('Category: '+cat);
  if(parts.length){ tag.style.display='inline-block'; tag.textContent = 'Filtered — ' + parts.join(' · ') + ' (highlighting relevant rows below)'; }
  else { tag.style.display='none'; }
  document.querySelectorAll('tr[data-region]').forEach(tr=>{
    tr.style.opacity = (region && tr.dataset.region!==region) ? '0.25' : '1';
  });
  document.querySelectorAll('tr[data-category]').forEach(tr=>{
    tr.style.opacity = (cat && tr.dataset.category!==cat) ? '0.25' : '1';
  });
}
document.getElementById('fRegion').onchange = applyFilters;
document.getElementById('fCategory').onchange = applyFilters;
document.getElementById('fPeriod').onchange = ()=>{
  const usePrev = document.getElementById('fPeriod').value==='recent';
  updateExecKpisFromPeriod(usePrev);
};

function updateExecKpisFromPeriod(showPrevious){
  const kp = DATA.kpi_periods;
  const rev = showPrevious ? kp.revenue.previous : kp.revenue.current;
  const sot = showPrevious ? kp.sales_on_time.previous : kp.sales_on_time.current;
  const pot = showPrevious ? kp.po_on_time.previous : kp.po_on_time.current;
  const sht = showPrevious ? kp.shipment_on_time.previous : kp.shipment_on_time.current;
  setText('kpiRevenueVal', fmtUSD(rev));
  setText('kpiSotVal', fmtPct(sot));
  setText('kpiPotVal', fmtPct(pot));
  setText('kpiShtVal', fmtPct(sht));
}
function setText(id, val){ const el=document.getElementById(id); if(el) el.textContent = val; }

/* ============ SCENARIO SIMULATOR ============ */
const SCENARIOS = {
  Normal: { label:'Normal Operations', revenue:1, sot:1, pot:1, sht:1, inv:1, delay:1, reliability:1, note:'Baseline — current measured performance.' },
  Holiday: { label:'Holiday Peak', revenue:1.32, sot:0.93, pot:0.95, sht:0.90, inv:0.80, delay:1.25, reliability:0.97, note:'Demand surge (+32%) strains fulfillment and reduces on-time performance.' },
  FuelCrisis: { label:'Fuel Crisis', revenue:0.97, sot:0.88, pot:0.90, sht:0.78, inv:1.05, delay:1.6, reliability:0.95, note:'Freight cost and transit delay spike; on-time transportation performance drops sharply.' },
  DemandSpike: { label:'Demand Spike', revenue:1.55, sot:0.85, pot:0.92, sht:0.87, inv:0.55, delay:1.15, reliability:0.98, note:'Sudden +55% demand depletes inventory cover and stresses fill rate.' },
  SupplierFailure: { label:'Supplier Failure', revenue:0.90, sot:0.80, pot:0.62, sht:0.85, inv:0.75, delay:2.1, reliability:0.68, note:'Key supplier disruption cuts reliability ~30% and doubles delivery delay.' },
};
let currentScenario = 'Normal';
function applyScenario(key){
  currentScenario = key;
  const s = SCENARIOS[key];
  const b = DATA.scenario_baseline;
  document.querySelectorAll('.scenario-btn').forEach(btn=>btn.classList.toggle('active', btn.dataset.key===key));
  const revenue = b.revenue*s.revenue, sot = Math.min(100,b.sales_on_time*s.sot), pot = Math.min(100,b.po_on_time*s.pot),
        sht = Math.min(100,b.shipment_on_time*s.sht), inv = b.inventory_value*s.inv, delay = b.avg_delay*s.delay, rel = Math.min(100,b.avg_reliability*s.reliability);
  const box = document.getElementById('scenarioResults');
  if(!box) return;
  box.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Projected Revenue</div><div class="kpi-value">${fmtUSD(revenue)}</div><div class="kpi-delta ${revenue>=b.revenue?'good':'bad'}">${revenue>=b.revenue?'▲':'▼'} ${Math.abs(((revenue-b.revenue)/b.revenue)*100).toFixed(1)}% vs baseline</div></div>
      <div class="kpi-card" style="--accent:${sot>=90?COLORS.teal:COLORS.red}"><div class="kpi-label">Sales OTIF</div><div class="kpi-value">${fmtPct(sot)}</div></div>
      <div class="kpi-card" style="--accent:${pot>=90?COLORS.teal:COLORS.red}"><div class="kpi-label">PO On-Time</div><div class="kpi-value">${fmtPct(pot)}</div></div>
      <div class="kpi-card" style="--accent:${sht>=90?COLORS.teal:COLORS.red}"><div class="kpi-label">Shipment On-Time</div><div class="kpi-value">${fmtPct(sht)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.violet}"><div class="kpi-label">Projected Inventory Value</div><div class="kpi-value">${fmtUSD(inv)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.amber}"><div class="kpi-label">Avg PO Delay</div><div class="kpi-value">${delay.toFixed(2)} <small>days</small></div></div>
      <div class="kpi-card" style="--accent:${rel>=90?COLORS.teal:COLORS.red}"><div class="kpi-label">Supplier Reliability</div><div class="kpi-value">${fmtPct(rel)}</div></div>
    </div>
    <div class="data-flag">NOTE — ${s.note} Figures are the measured baseline adjusted by scenario multipliers calibrated to typical disruption magnitudes — a planning aid, not a statistical forecast.</div>
  `;
  if(window.scenarioChart){
    window.scenarioChart.data.datasets[0].data = [b.revenue, revenue];
    window.scenarioChart.data.datasets[1].data = [b.shipment_on_time, sht];
    window.scenarioChart.update();
  }
}
