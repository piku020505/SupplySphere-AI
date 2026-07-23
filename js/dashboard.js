/* ============================================================
   SupplySphere-AI — dashboard.js
   Builds every page's HTML (Executive, Procurement,
   Manufacturing, Inventory, Warehouse, Transportation,
   Sustainability, Sales, Customer Analytics, Benchmark,
   AI Decision Center, Supply Chain Map, Risk, Forecasting,
   Scenario Analysis) and appends it into #pages.
   ============================================================ */

const pagesEl = document.getElementById('pages');
function page(id, innerHTML){
  const d = document.createElement('div'); d.id='page-'+id; d.className='page';
  d.innerHTML = innerHTML;
  pagesEl.appendChild(d);
}

/* ---- EXECUTIVE COMMAND CENTER ---- */
(function(){
  const e = DATA.executive, h = DATA.health, kp = DATA.kpi_periods, bi = DATA.business_impact;
  const domainColor = v => v>=85?COLORS.teal:v>=70?COLORS.blue:v>=55?COLORS.amber:COLORS.red;
  page('exec', `
    <div class="page-header"><p>What should leadership act on right now — consolidated across procurement, manufacturing, inventory, transportation, sales and customer service.</p></div>

    <div class="health-hero">
      <div class="health-gauge-wrap">
        ${svgGauge(h.overall, 210)}
        <div class="health-score-num" style="color:${domainColor(h.overall)}">${h.overall}<small style="font-size:20px; color:var(--text-dim)">/100</small></div>
        <div class="health-score-label">Supply Chain Health</div>
        <div class="health-rating" style="background:${domainColor(h.overall)}22; color:${domainColor(h.overall)}; border:1px solid ${domainColor(h.overall)}55;">${h.rating}</div>
      </div>
      <div class="health-breakdown">
        ${Object.entries(h.domains).map(([k,v])=>`
          <div class="health-domain">
            <div class="health-domain-name"><span>${k}</span><span style="color:${domainColor(v)}">${v}</span></div>
            <div class="health-bar"><div class="health-bar-fill" style="width:${v}%; background:${domainColor(v)}"></div></div>
          </div>`).join('')}
      </div>
    </div>

    <div class="grid-2b">
      <div class="panel">
        <h3>Executive Alerts <span style="font-family:var(--font-mono); font-size:10px; color:var(--text-faint)">TLX-05</span></h3><div class="panel-sub">Top 5 signals requiring attention</div>
        <div class="alert-list">
          ${DATA.alerts.map(a=>`<div class="alert-item ${a.severity}"><div class="alert-icon">${a.severity==='critical'?'CRIT':a.severity==='warning'?'WARN':'OK'}</div><div><div class="alert-title">${a.title}</div><div class="alert-detail">${a.detail}</div></div></div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <h3>Business Impact</h3><div class="panel-sub">Working capital and savings, not just KPIs</div>
        <div class="grid-2b" style="margin-bottom:0">
          <div class="impact-card"><div class="kpi-label">Working Capital Blocked</div><div class="kpi-value">${fmtUSD(bi.working_capital_blocked)}</div><div class="kpi-delta warn">▲ ${bi.wc_trend_pct}% tied up in excess/slow stock</div></div>
          <div class="impact-card savings"><div class="kpi-label">Potential Savings Identified</div><div class="kpi-value">${fmtUSD(bi.potential_savings)}</div><div class="kpi-delta good">via AI recommendations</div></div>
        </div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${statusColor(kp.revenue.status)}">
        <div class="kpi-label">Revenue</div><div class="kpi-value" id="kpiRevenueVal">${fmtUSD(kp.revenue.current)}</div>
        <div class="kpi-meta"><span class="kpi-delta ${kp.revenue.trend_pct>=0?'good':'bad'}">${kp.revenue.trend_pct>=0?'▲':'▼'} ${Math.abs(kp.revenue.trend_pct)}% vs prior period</span></div>
        <div class="kpi-target"><span class="status-dot ${kp.revenue.status}"></span>Target ${fmtUSD(kp.revenue.target)} · Prev ${fmtUSD(kp.revenue.previous)}</div>
      </div>
      <div class="kpi-card" style="--accent:${statusColor(kp.sales_on_time.status)}">
        <div class="kpi-label">Sales OTIF</div><div class="kpi-value" id="kpiSotVal">${fmtPct(kp.sales_on_time.current)}</div>
        <div class="kpi-meta"><span class="kpi-delta ${kp.sales_on_time.trend_pct>=0?'good':'bad'}">${kp.sales_on_time.trend_pct>=0?'▲':'▼'} ${Math.abs(kp.sales_on_time.trend_pct)}pt</span></div>
        <div class="kpi-target"><span class="status-dot ${kp.sales_on_time.status}"></span>Target ${kp.sales_on_time.target}% · Prev ${fmtPct(kp.sales_on_time.previous)}</div>
      </div>
      <div class="kpi-card" style="--accent:${statusColor(kp.po_on_time.status)}">
        <div class="kpi-label">PO On-Time</div><div class="kpi-value" id="kpiPotVal">${fmtPct(kp.po_on_time.current)}</div>
        <div class="kpi-meta"><span class="kpi-delta ${kp.po_on_time.trend_pct>=0?'good':'bad'}">${kp.po_on_time.trend_pct>=0?'▲':'▼'} ${Math.abs(kp.po_on_time.trend_pct)}pt</span></div>
        <div class="kpi-target"><span class="status-dot ${kp.po_on_time.status}"></span>Target ${kp.po_on_time.target}% · Prev ${fmtPct(kp.po_on_time.previous)}</div>
      </div>
      <div class="kpi-card" style="--accent:${statusColor(kp.shipment_on_time.status)}">
        <div class="kpi-label">Shipment On-Time</div><div class="kpi-value" id="kpiShtVal">${fmtPct(kp.shipment_on_time.current)}</div>
        <div class="kpi-meta"><span class="kpi-delta ${kp.shipment_on_time.trend_pct>=0?'good':'bad'}">${kp.shipment_on_time.trend_pct>=0?'▲':'▼'} ${Math.abs(kp.shipment_on_time.trend_pct)}pt</span></div>
        <div class="kpi-target"><span class="status-dot ${kp.shipment_on_time.status}"></span>Target ${kp.shipment_on_time.target}% · Prev ${fmtPct(kp.shipment_on_time.previous)}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="panel"><h3>Revenue vs Procurement Cost</h3><div class="panel-sub">Monthly trend, USD</div><div class="chart-wrap"><canvas id="chExecTrend"></canvas></div></div>
      <div class="panel"><h3>Network Footprint</h3><div class="panel-sub">Entities under management</div>
        <table>
          <tr><td>Customers</td><td class="num">${fmtNum(e.n_customers)}</td></tr>
          <tr><td>Suppliers</td><td class="num">${fmtNum(e.n_suppliers)}</td></tr>
          <tr><td>Active Products</td><td class="num">${fmtNum(e.n_products)}</td></tr>
          <tr><td>Factories</td><td class="num">${fmtNum(e.n_factories)}</td></tr>
          <tr><td>Warehouses</td><td class="num">${fmtNum(e.n_warehouses)}</td></tr>
          <tr><td>Sales / Purchase Orders</td><td class="num">${fmtNum(e.n_sales_orders)} / ${fmtNum(e.n_purchase_orders)}</td></tr>
          <tr><td>Shipments Tracked</td><td class="num">${fmtNum(e.n_shipments)}</td></tr>
        </table>
      </div>
    </div>
  `);
})();

/* ---- AI DECISION CENTER ---- */
(function(){
  const recs = DATA.ai_recommendations;
  page('ai', `
    <div class="page-header"><p>Prescriptive actions generated from current performance signals, ranked by priority with confidence scores and estimated savings — not just "this happened", but "what to do now".</p></div>
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${COLORS.red}"><div class="kpi-label">High Priority</div><div class="kpi-value">${recs.filter(r=>r.priority==='High').length}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.amber}"><div class="kpi-label">Medium Priority</div><div class="kpi-value">${recs.filter(r=>r.priority==='Medium').length}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.teal}"><div class="kpi-label">Low Priority</div><div class="kpi-value">${recs.filter(r=>r.priority==='Low').length}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Total Potential Savings</div><div class="kpi-value">${fmtUSD(DATA.business_impact.potential_savings)}</div></div>
    </div>
    <div id="recCardList">
    ${recs.map((r,i)=>`
      <div class="rec-card ${r.priority.toLowerCase()}">
        <div><div class="rec-cat">${r.category}</div><span class="badge ${r.priority.toLowerCase()}">${r.priority.toUpperCase()}</span></div>
        <div><div class="rec-title">${r.title}</div><div class="rec-action">${r.action}</div></div>
        <div class="rec-side">
          <div class="rec-impact">${r.impact}</div>
          <div class="rec-conf">Confidence ${r.confidence}%</div>
          <div class="conf-bar"><div class="conf-fill" style="width:${r.confidence}%"></div></div>
        </div>
        <button class="btn-accept" data-i="${i}">Accept ✓</button>
      </div>
    `).join('')}
    </div>
  `);
})();
document.addEventListener('click', e=>{
  if(e.target.classList.contains('btn-accept') && !e.target.classList.contains('done')){
    e.target.textContent = 'Actioned ✓'; e.target.classList.add('done');
  }
});

/* ---- SUPPLY CHAIN MAP ---- */
(function(){
  const m = DATA.map;
  page('map', `
    <div class="page-header"><p>Schematic network flow from suppliers through factories, warehouses, to customers. Route color reflects on-time delivery performance for that stage.</p></div>
    <div class="panel map-wrap">
      <h3>Network Flow</h3><div class="panel-sub">Line thickness = shipment volume · color = on-time performance</div>
      ${svgFlowMap(m.flows)}
      <div class="map-legend">
        <span><span class="legend-dot" style="background:${COLORS.teal}"></span> Normal (&ge;90% on-time)</span>
        <span><span class="legend-dot" style="background:${COLORS.amber}"></span> Delayed (75–90%)</span>
        <span><span class="legend-dot" style="background:${COLORS.red}"></span> Critical (&lt;75%)</span>
      </div>
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="panel"><h3>Flow Performance</h3><div class="panel-sub">On-time rate by network stage</div>
        <table><thead><tr><th>From</th><th>To</th><th class="num">Volume</th><th class="num">On-Time %</th></tr></thead><tbody>
        ${m.flows.map(f=>`<tr><td style="text-transform:capitalize">${f.from}</td><td style="text-transform:capitalize">${f.to}</td><td class="num">${fmtNum(f.volume)}</td><td class="num" style="color:${f.status==='green'?'var(--teal)':f.status==='yellow'?'var(--amber)':'var(--red)'}">${fmtPct(f.on_time_pct)}</td></tr>`).join('')}
        </tbody></table>
      </div>
      <div class="panel"><h3>Network Nodes</h3><div class="panel-sub">${m.factories.length} factories · ${m.warehouses.length} warehouses</div>
        <div class="table-scroll"><table><thead><tr><th>Node</th><th>Type</th><th>Location</th></tr></thead><tbody>
        ${m.factories.map(f=>`<tr><td>${f.name}</td><td>Factory</td><td>${f.city}, ${f.country}</td></tr>`).join('')}
        ${m.warehouses.map(w=>`<tr><td>${w.name}</td><td>Warehouse</td><td>${w.city}, ${w.country}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
    </div>
  `);
})();

/* ---- RISK HEAT MAP ---- */
(function(){
  const r = DATA.risk;
  const domains = Object.keys(r.domain_avg_risk);
  page('risk', `
    <div class="page-header"><p>Probability vs. impact view of risk exposure across suppliers, warehouses and carriers — the way consulting risk registers are built.</p></div>
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${COLORS.red}"><div class="kpi-label">Overall Risk Score</div><div class="kpi-value">${r.overall_risk_score.toFixed(1)}</div></div>
      ${domains.map(d=>`<div class="kpi-card" style="--accent:${COLORS.amber}"><div class="kpi-label">${d} Risk</div><div class="kpi-value">${r.domain_avg_risk[d].toFixed(1)}</div></div>`).join('')}
    </div>
    <div class="panel">
      <h3>Probability vs. Impact</h3><div class="panel-sub">Bubble size = spend/volume exposure · top-right quadrant = highest priority</div>
      <div class="chart-wrap tall"><canvas id="chRiskBubble"></canvas></div>
    </div>
    <div class="panel" style="margin-top:16px">
      <h3>Highest Risk Entities</h3><div class="panel-sub">Top 15 across all domains</div>
      <div class="heat-grid">
        ${r.top_risks.map(x=>{
          const c = x.risk_score>=60?COLORS.red:x.risk_score>=30?COLORS.amber:COLORS.teal;
          return `<div class="heat-cell" style="background:${c}14; border-color:${c}55;"><div class="hname">${x.entity}</div><div class="hdomain">${x.domain}</div><div class="hscore" style="color:${c}">${x.risk_score.toFixed(1)}</div></div>`;
        }).join('')}
      </div>
    </div>
  `);
})();

/* ---- FORECASTING ---- */
(function(){
  const f = DATA.forecast;
  page('forecast', `
    <div class="page-header">
      <p>Linear-trend projections from historical monthly data. Inventory has no history in the source (point-in-time snapshot), so it's projected off the revenue growth trend — flagged below.</p>
      <div class="horizon-toggle">
        <button class="horizon-btn active" data-h="30">30 Days</button>
        <button class="horizon-btn" data-h="60">60 Days</button>
        <button class="horizon-btn" data-h="90">90 Days</button>
      </div>
    </div>
    <div class="kpi-grid" id="forecastKpis"></div>
    <div class="grid-2b">
      <div class="panel"><h3>Revenue Forecast</h3><div class="panel-sub">Historical + projected, USD/month</div><div class="chart-wrap"><canvas id="chFcRevenue"></canvas></div></div>
      <div class="panel"><h3>Order Volume Forecast</h3><div class="panel-sub">Historical + projected, orders/month</div><div class="chart-wrap"><canvas id="chFcOrders"></canvas></div></div>
    </div>
    <div class="grid-2b">
      <div class="panel"><h3>Supplier Delay Forecast</h3><div class="panel-sub">Avg delivery delay trend, days</div><div class="chart-wrap"><canvas id="chFcDelay"></canvas></div></div>
      <div class="panel"><h3>Inventory Value Projection</h3><div class="panel-sub">Demand-trend-adjusted, USD</div><div class="chart-wrap"><canvas id="chFcInv"></canvas></div>
        <div class="data-flag">${f.inventory_note}</div>
      </div>
    </div>
  `);
})();

/* ---- SCENARIO ANALYSIS ---- */
(function(){
  page('scenario', `
    <div class="page-header"><p>Toggle a scenario to see how it would reshape headline KPIs. Multipliers are calibrated to typical disruption magnitudes, applied to your measured baseline — a planning aid, not a statistical model.</p></div>
    <div class="scenario-bar">
      ${Object.entries(SCENARIOS).map(([k,s])=>`<button class="scenario-btn ${k==='Normal'?'active':''}" data-key="${k}">${s.label}</button>`).join('')}
    </div>
    <div id="scenarioResults"></div>
    <div class="panel" style="margin-top:16px">
      <h3>Baseline vs Scenario</h3><div class="panel-sub">Revenue and shipment on-time comparison</div>
      <div class="chart-wrap"><canvas id="chScenario"></canvas></div>
    </div>
  `);
})();
document.querySelectorAll('.scenario-btn').forEach(btn=> btn.onclick = ()=> applyScenario(btn.dataset.key));

/* ---- PROCUREMENT ---- */
(function(){
  const p = DATA.procurement;
  page('procurement', `
    <div class="page-header"><p>Supplier spend, reliability, and purchase order performance across the sourcing network.</p></div>
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Total Spend</div><div class="kpi-value">${fmtUSD(p.total_spend)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.teal}"><div class="kpi-label">Avg Supplier Reliability</div><div class="kpi-value">${fmtPct(p.avg_lead_time_reliability)}</div></div>
      <div class="kpi-card" style="--accent:${p.po_on_time_pct>=90?COLORS.teal:COLORS.red}"><div class="kpi-label">PO On-Time Delivery</div><div class="kpi-value">${fmtPct(p.po_on_time_pct)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.amber}"><div class="kpi-label">Avg Delivery Delay</div><div class="kpi-value">${p.avg_delay_days.toFixed(2)} <small>days</small></div></div>
    </div>
    <div class="grid-2">
      <div class="panel"><h3>Monthly Procurement Cost</h3><div class="panel-sub">USD, trailing trend</div><div class="chart-wrap"><canvas id="chProcTrend"></canvas></div></div>
      <div class="panel"><h3>Supplier Reliability Distribution</h3><div class="panel-sub">Count of suppliers by reliability band</div><div class="chart-wrap"><canvas id="chSupDist"></canvas></div></div>
    </div>
    <div class="panel">
      <h3>Top Suppliers by Spend</h3><div class="panel-sub">Ranked by total purchase order value</div>
      <div class="table-scroll"><table><thead><tr><th>Supplier</th><th>Location</th><th class="num">Spend</th><th class="num">Reliability</th><th class="num">On-Time %</th></tr></thead><tbody>
      ${p.top_suppliers.map(s=>`<tr><td>${s.name}</td><td>${s.country}</td><td class="num">${fmtUSD(s.spend)}</td><td class="num">${fmtPct(s.reliability_pct)}</td><td class="num">${fmtPct(s.on_time_pct)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
  `);
})();

/* ---- SUPPLIER ANALYTICS (scorecard) ---- */
(function(){
  const sc = DATA.supplier_scorecard;
  page('suppliers', `
    <div class="page-header"><p>Full supplier scorecard — reliability, on-time delivery, lead time cost, and computed risk score for every active supplier.</p></div>
    <div class="data-flag">NOTE — ${sc.data_note}</div>
    <div class="grid-2" style="margin-top:16px">
      <div class="panel">
        <h3>Lowest Reliability Suppliers</h3><div class="panel-sub">Flagged for dual-sourcing or SLA renegotiation</div>
        <div class="table-scroll"><table><thead><tr><th>Supplier</th><th class="num">Reliability</th><th class="num">On-Time %</th><th class="num">Avg Delay (d)</th><th class="num">Spend</th></tr></thead><tbody>
        ${DATA.procurement.worst_reliability_suppliers.map(s=>`<tr><td>${s.name}</td><td class="num" style="color:${s.reliability_pct<85?'var(--red)':'var(--amber)'}">${fmtPct(s.reliability_pct)}</td><td class="num">${fmtPct(s.on_time_pct)}</td><td class="num">${(s.avg_delay||0).toFixed(2)}</td><td class="num">${fmtUSD(s.spend)}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
      <div class="panel"><h3>Reliability Spread</h3><div class="panel-sub">All suppliers by band</div><div class="chart-wrap"><canvas id="chSupDist2"></canvas></div></div>
    </div>
    <div class="panel" style="margin-top:16px">
      <h3>Full Supplier Scorecard</h3><div class="panel-sub">${sc.suppliers.length} suppliers · sorted by spend</div>
      <div class="table-scroll"><table><thead><tr><th>Supplier</th><th>Country</th><th class="num">Spend</th><th class="num">Avg Unit Cost</th><th class="num">Reliability</th><th class="num">On-Time %</th><th class="num">Avg Delay</th><th class="num">Risk Score</th></tr></thead><tbody>
      ${sc.suppliers.map(s=>`<tr><td>${s.name}</td><td>${s.country}</td><td class="num">${fmtUSD(s.spend)}</td><td class="num">$${s.avg_unit_cost}</td><td class="num">${fmtPct(s.reliability_pct)}</td><td class="num">${fmtPct(s.on_time_pct)}</td><td class="num">${s.avg_delay}</td><td class="num" style="color:${s.risk_score>25?'var(--red)':s.risk_score>10?'var(--amber)':'var(--teal)'}">${s.risk_score}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
  `);
})();

/* ---- MANUFACTURING ---- */
(function(){
  const m = DATA.manufacturing;
  page('manufacturing', `
    <div class="page-header"><p>Factory capacity and implied utilization based on order throughput. OEE, downtime, scrap and yield are not present in the source dataset (no machine telemetry table) — utilization is estimated from purchase-order volume against rated capacity.</p></div>
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Total Daily Capacity</div><div class="kpi-value">${fmtNum(m.total_daily_capacity)} <small>units/day</small></div></div>
      <div class="kpi-card" style="--accent:${COLORS.teal}"><div class="kpi-label">Avg Utilization (implied)</div><div class="kpi-value">${fmtPct(m.avg_utilization_pct)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.amber}"><div class="kpi-label">Operating Cost</div><div class="kpi-value">${fmtUSD(m.total_operating_cost_per_day)} <small>/day</small></div></div>
    </div>
    <div class="panel">
      <h3>Factory Utilization</h3><div class="panel-sub">Implied daily output vs rated capacity</div>
      <div class="chart-wrap tall"><canvas id="chFactory"></canvas></div>
    </div>
  `);
})();

/* ---- INVENTORY ---- */
(function(){
  const i = DATA.inventory, ax = DATA.abc_xyz;
  page('inventory', `
    <div class="page-header"><p>Stock health, ABC/XYZ classification, and movement analysis across the network.</p></div>
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Working Capital in Stock</div><div class="kpi-value">${fmtUSD(i.working_capital)}</div></div>
      <div class="kpi-card" style="--accent:${i.stockout_rate_pct>5?COLORS.red:COLORS.teal}"><div class="kpi-label">Stockout Exposure</div><div class="kpi-value">${fmtPct(i.stockout_rate_pct)}</div><div class="kpi-delta">${fmtNum(i.n_stockout_skus)} SKU-locations</div></div>
      <div class="kpi-card" style="--accent:${i.excess_rate_pct>20?COLORS.amber:COLORS.teal}"><div class="kpi-label">Excess Inventory</div><div class="kpi-value">${fmtPct(i.excess_rate_pct)}</div><div class="kpi-delta">${fmtNum(i.n_excess_skus)} SKU-locations</div></div>
      <div class="kpi-card" style="--accent:${COLORS.violet}"><div class="kpi-label">Inventory Turnover</div><div class="kpi-value">${i.turnover}x</div></div>
      <div class="kpi-card" style="--accent:${COLORS.teal}"><div class="kpi-label">Fill Rate</div><div class="kpi-value">${fmtPct(i.fill_rate_pct)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.red}"><div class="kpi-label">Dead Stock SKUs</div><div class="kpi-value">${fmtNum(ax.n_dead_stock)}</div></div>
    </div>
    <div class="grid-2">
      <div class="panel"><h3>Inventory Value by Category</h3><div class="panel-sub">Top 8 categories (treemap)</div>${svgTreemap(i.value_by_category.labels.map((l,idx)=>({label:l, value:i.value_by_category.values[idx]})))}</div>
      <div class="panel"><h3>Days of Cover Distribution</h3><div class="panel-sub">SKU-location count by coverage band</div><div class="chart-wrap"><canvas id="chDoc"></canvas></div></div>
    </div>
    <div class="grid-2">
      <div class="panel"><h3>ABC Analysis</h3><div class="panel-sub">Classified by cumulative value contribution — A = top 80%, B = next 15%, C = remaining 5%</div>
        <table><thead><tr><th>Class</th><th class="num">SKUs</th><th class="num">% of Value</th></tr></thead><tbody>
        ${['A','B','C'].map(k=>ax.abc_summary[k]?`<tr><td><span class="badge ${k.toLowerCase()}">${k}</span></td><td class="num">${fmtNum(ax.abc_summary[k].count)}</td><td class="num">${fmtPct(ax.abc_summary[k].value_pct)}</td></tr>`:'').join('')}
        </tbody></table>
      </div>
      <div class="panel"><h3>XYZ Analysis</h3><div class="panel-sub">Classified by demand variability — X = stable, Y = variable, Z = erratic</div>
        <table><thead><tr><th>Class</th><th class="num">SKUs</th><th class="num">% of Value</th></tr></thead><tbody>
        ${['X','Y','Z'].map(k=>ax.xyz_summary[k]?`<tr><td><span class="badge ${k==='X'?'low':k==='Y'?'medium':'high'}">${k}</span></td><td class="num">${fmtNum(ax.xyz_summary[k].count)}</td><td class="num">${fmtPct(ax.xyz_summary[k].value_pct)}</td></tr>`:'').join('')}
        </tbody></table>
      </div>
    </div>
    <div class="grid-3">
      <div class="panel"><h3>Fast Moving</h3><div class="panel-sub">Top 10 by units sold</div>
        <div class="table-scroll" style="max-height:280px"><table><thead><tr><th>Product</th><th class="num">Sold</th></tr></thead><tbody>${ax.fast_moving.map(x=>`<tr><td>${x.product}</td><td class="num">${fmtNum(x.qty_sold)}</td></tr>`).join('')}</tbody></table></div>
      </div>
      <div class="panel"><h3>Slow Moving</h3><div class="panel-sub">Lowest units sold (excluding zero)</div>
        <div class="table-scroll" style="max-height:280px"><table><thead><tr><th>Product</th><th class="num">Sold</th></tr></thead><tbody>${ax.slow_moving.map(x=>`<tr><td>${x.product}</td><td class="num">${fmtNum(x.qty_sold)}</td></tr>`).join('')}</tbody></table></div>
      </div>
      <div class="panel"><h3>Dead Stock</h3><div class="panel-sub">On hand, zero sales in window</div>
        <div class="table-scroll" style="max-height:280px"><table><thead><tr><th>Product</th><th class="num">On Hand</th></tr></thead><tbody>${ax.dead_stock.map(x=>`<tr><td>${x.product}</td><td class="num">${fmtNum(x.on_hand)}</td></tr>`).join('')}</tbody></table></div>
      </div>
    </div>
    <div class="panel">
      <h3>Largest Excess Positions</h3><div class="panel-sub">Candidates for promotion or replenishment pause</div>
      <div class="table-scroll"><table><thead><tr><th>Product</th><th class="num">On Hand</th><th class="num">Reorder Point</th><th class="num">Value Tied Up</th></tr></thead><tbody>
      ${i.top_excess_products.map(x=>`<tr><td>${x.product}</td><td class="num">${fmtNum(x.on_hand)}</td><td class="num">${fmtNum(x.reorder_point)}</td><td class="num">${fmtUSD(x.value)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
  `);
})();

/* ---- WAREHOUSE ---- */
(function(){
  const w = DATA.warehouse;
  page('warehouse', `
    <div class="page-header"><p>Storage capacity utilization and congestion risk. Picking/dock/inbound-outbound metrics are not present in the source dataset (no WMS event log) — utilization is derived from stored volume vs. rated capacity.</p></div>
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Avg Utilization</div><div class="kpi-value">${fmtPct(w.avg_utilization_pct)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.red}"><div class="kpi-label">Sites &gt;90% Utilized</div><div class="kpi-value">${w.n_over_90pct}</div><div class="kpi-delta bad">Congestion risk</div></div>
      <div class="kpi-card" style="--accent:${COLORS.amber}"><div class="kpi-label">Sites &lt;40% Utilized</div><div class="kpi-value">${w.n_under_40pct}</div><div class="kpi-delta warn">Consolidation candidate</div></div>
      <div class="kpi-card" style="--accent:${COLORS.violet}"><div class="kpi-label">Monthly Operating Cost</div><div class="kpi-value">${fmtUSD(w.total_monthly_cost)}</div></div>
    </div>
    <div class="panel"><h3>Utilization by Warehouse</h3><div class="panel-sub">Top 15 by capacity usage — volume on hand vs max capacity (m³)</div><div class="chart-wrap tall"><canvas id="chWhUtil"></canvas></div></div>
    <div class="panel" style="margin-top:16px">
      <h3>All Warehouses</h3>
      <div class="table-scroll"><table><thead><tr><th>Warehouse</th><th>Location</th><th class="num">Utilization</th></tr></thead><tbody>
      ${w.top_utilized.map(s=>`<tr><td>${s.name}</td><td>${s.city}, ${s.country}</td><td class="num" style="color:${s.utilization_pct>=90?'var(--red)':s.utilization_pct>=70?'var(--amber)':'var(--teal)'}">${fmtPct(s.utilization_pct)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
  `);
})();

/* ---- TRANSPORTATION ---- */
(function(){
  const t = DATA.transportation, x = t.extra;
  page('transportation', `
    <div class="page-header"><p>Carrier reliability, transit mode mix, and freight cost/emissions across all active lanes.</p></div>
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${t.overall_on_time_pct>=90?COLORS.teal:COLORS.red}"><div class="kpi-label">Shipment On-Time</div><div class="kpi-value">${fmtPct(t.overall_on_time_pct)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.red}"><div class="kpi-label">Late Delivery %</div><div class="kpi-value">${fmtPct(x.late_delivery_pct)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.amber}"><div class="kpi-label">Avg Delay</div><div class="kpi-value">${t.avg_delay_days.toFixed(2)} <small>days</small></div></div>
      <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Active Lanes</div><div class="kpi-value">${fmtNum(t.n_active_lanes)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.violet}"><div class="kpi-label">Est. Freight Spend</div><div class="kpi-value">${fmtUSD(x.freight_spend_est)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.teal}"><div class="kpi-label">Avg Cost / Mile</div><div class="kpi-value">$${x.cost_per_mile_avg}</div></div>
    </div>
    <div class="grid-2">
      <div class="panel"><h3>Transit Mode Split</h3><div class="panel-sub">Active lanes by mode</div><div class="chart-wrap"><canvas id="chMode"></canvas></div></div>
      <div class="panel"><h3>Carrier On-Time Rate</h3><div class="panel-sub">Top carriers by shipment volume</div><div class="chart-wrap"><canvas id="chCarrier"></canvas></div></div>
    </div>
    <div class="panel">
      <h3>Carriers Flagged for Review</h3><div class="panel-sub">Below-SLA on-time performance, min. 10 shipments</div>
      <div class="table-scroll"><table><thead><tr><th>Carrier</th><th class="num">Shipments</th><th class="num">On-Time %</th><th class="num">Avg Delay (d)</th></tr></thead><tbody>
      ${t.worst_carriers.map(c=>`<tr><td>${c.carrier}</td><td class="num">${fmtNum(c.shipments)}</td><td class="num" style="color:${c.on_time_pct<80?'var(--red)':'var(--amber)'}">${fmtPct(c.on_time_pct)}</td><td class="num">${(c.avg_delay||0).toFixed(2)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
  `);
})();

/* ---- SUSTAINABILITY ---- */
(function(){
  const co2 = DATA.transportation.extra.co2;
  const modeEntries = Object.entries(co2.by_mode);
  page('sustainability', `
    <div class="page-header"><p>Estimated freight carbon footprint by transit mode. No telematics or fuel-consumption data exists in the source — figures use standard published emission factors.</p></div>
    <div class="data-flag">NOTE — ${co2.methodology}</div>
    <div class="kpi-grid" style="margin-top:16px">
      <div class="kpi-card" style="--accent:${COLORS.green}"><div class="kpi-label">Estimated Total CO₂</div><div class="kpi-value">${fmtNum(co2.total_tons)} <small>tons</small></div></div>
      ${modeEntries.map(([mode,val])=>`<div class="kpi-card" style="--accent:${COLORS.teal}"><div class="kpi-label">${mode} Emissions</div><div class="kpi-value">${fmtNum(val)} <small>tons</small></div></div>`).join('')}
    </div>
    <div class="panel">
      <h3>Emissions by Transit Mode</h3><div class="panel-sub">Estimated tons CO₂</div>
      <div class="chart-wrap"><canvas id="chCO2"></canvas></div>
    </div>
    <div class="panel" style="margin-top:16px">
      <h3>Lower-Emission Opportunities</h3><div class="panel-sub">Shifting road volume to rail/ocean where transit time allows can meaningfully cut freight emissions per the factors above.</div>
      <table><thead><tr><th>Mode</th><th class="num">kg CO₂ / ton-km</th><th>Relative Intensity</th></tr></thead><tbody>
        <tr><td>Air</td><td class="num">0.500</td><td><span class="badge high">Highest</span></td></tr>
        <tr><td>Road</td><td class="num">0.062</td><td><span class="badge medium">High</span></td></tr>
        <tr><td>Rail</td><td class="num">0.022</td><td><span class="badge low">Low</span></td></tr>
        <tr><td>Ocean</td><td class="num">0.010</td><td><span class="badge low">Lowest</span></td></tr>
      </tbody></table>
    </div>
  `);
})();

/* ---- SALES ---- */
(function(){
  const s = DATA.sales;
  page('sales', `
    <div class="page-header"><p>Revenue performance by product, region, and time, with contribution margin at the top line.</p></div>
    <div class="kpi-grid">
      <div class="kpi-card" style="--accent:${COLORS.blue}"><div class="kpi-label">Total Revenue</div><div class="kpi-value">${fmtUSD(s.total_revenue)}</div></div>
      <div class="kpi-card" style="--accent:${COLORS.teal}"><div class="kpi-label">Gross Margin</div><div class="kpi-value">${fmtPct(DATA.executive.gross_margin_pct)}</div></div>
    </div>
    <div class="panel"><h3>Revenue Flow</h3><div class="panel-sub">Funnel: total orders → fulfilled → on-time</div>
      ${svgFunnel([
        {label:'Sales Orders', value: DATA.executive.n_sales_orders},
        {label:'Fulfilled', value: Math.round(DATA.executive.n_sales_orders*DATA.executive.fill_rate_pct/100)},
        {label:'On-Time', value: Math.round(DATA.executive.n_sales_orders*DATA.executive.sales_on_time_pct/100)},
      ])}
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="panel"><h3>Revenue by Region</h3><div class="panel-sub">Top 10 countries</div><div class="chart-wrap"><canvas id="chRegion"></canvas></div></div>
      <div class="panel"><h3>Top Products by Revenue</h3><div class="panel-sub">Top 10 SKUs</div><div class="chart-wrap"><canvas id="chProd"></canvas></div></div>
    </div>
    <div class="panel">
      <h3>Top Customers by Revenue</h3>
      <div class="table-scroll"><table><thead><tr><th>Customer</th><th>Type</th><th>Country</th><th class="num">Revenue</th></tr></thead><tbody>
      ${s.top_customers.map(c=>`<tr data-region="${c.country}"><td>${c.name}</td><td>${c.type}</td><td>${c.country}</td><td class="num">${fmtUSD(c.revenue)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
  `);
})();

/* ---- CUSTOMER ANALYTICS ---- */
(function(){
  const s = DATA.sales, ca = DATA.customer_analytics;
  page('customer', `
    <div class="page-header"><p>Customer mix, RFM segmentation, lifetime value, and service-level performance against contracted OTIF targets.</p></div>
    <div class="grid-2">
      <div class="panel"><h3>RFM Segmentation</h3><div class="panel-sub">Recency, Frequency, Monetary — segment by revenue value</div><div class="chart-wrap"><canvas id="chRFM"></canvas></div></div>
      <div class="panel"><h3>Customer Mix</h3><div class="panel-sub">By customer type</div><div class="chart-wrap"><canvas id="chCustType"></canvas></div></div>
    </div>
    <div class="panel">
      <h3>Top Customers by Lifetime Value</h3><div class="panel-sub">Annualized CLV extrapolated from order history in the data window</div>
      <div class="table-scroll"><table><thead><tr><th>Customer</th><th>Segment</th><th>Country</th><th class="num">Orders</th><th class="num">Recency (d)</th><th class="num">Annualized CLV</th></tr></thead><tbody>
      ${ca.top_clv.map(c=>`<tr><td>${c.name}</td><td><span class="badge ${c.segment==='Champions'?'low':c.segment==='At Risk'||c.segment==='Lost'?'high':'medium'}">${c.segment}</span></td><td>${c.country}</td><td class="num">${fmtNum(c.frequency)}</td><td class="num">${c.recency_days}</td><td class="num">${fmtUSD(c.annualized_clv)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="panel"><h3>OTIF Distribution</h3><div class="panel-sub">Customer count by actual on-time-in-full rate band</div><div class="chart-wrap"><canvas id="chOtifDist"></canvas></div></div>
      <div class="panel">
        <h3>Customers Below OTIF Target</h3><div class="panel-sub">Actual on-time rate vs contracted target</div>
        <div class="table-scroll"><table><thead><tr><th>Customer</th><th class="num">Actual</th><th class="num">Target</th><th class="num">Gap</th></tr></thead><tbody>
        ${s.customers_below_otif_target.map(c=>`<tr><td>${c.name}</td><td class="num">${fmtPct(c.actual_pct)}</td><td class="num">${fmtPct(c.target_pct)}</td><td class="num" style="color:var(--red)">${c.gap.toFixed(1)}pt</td></tr>`).join('')}
        </tbody></table></div>
      </div>
    </div>
  `);
})();

/* ---- BENCHMARK ---- */
(function(){
  const b = DATA.benchmark;
  page('benchmark', `
    <div class="page-header"><p>How current performance compares to commonly cited industry benchmark ranges and best-in-class figures.</p></div>
    <div class="data-flag">NOTE — ${b.note}</div>
    <div class="panel" style="margin-top:16px">
      <h3>Your Company vs Industry vs Best-in-Class</h3>
      ${b.metrics.map(m=>{
        const maxScale = Math.max(m.you, m.industry_avg, m.best_in_class)*1.15;
        const youPct = 100*m.you/maxScale, indPct = 100*m.industry_avg/maxScale, bestPct = 100*m.best_in_class/maxScale;
        return `
        <div class="bench-row">
          <div class="bench-label"><span>${m.name}</span><span style="font-family:var(--font-mono)">You: <b style="color:var(--blue)">${m.you}</b> · Industry: ${m.industry_avg} · Best: ${m.best_in_class}</span></div>
          <div class="bench-track">
            <div class="bench-fill" style="width:${youPct}%"></div>
            <div class="bench-marker" style="left:${indPct}%; background:${COLORS.amber}"></div>
            <div class="bench-marker" style="left:${bestPct}%; background:${COLORS.teal}"></div>
          </div>
        </div>`;
      }).join('')}
      <div class="map-legend" style="margin-top:14px">
        <span><span class="legend-dot" style="background:${COLORS.blue}"></span> Your Performance</span>
        <span><span class="legend-dot" style="background:${COLORS.amber}"></span> Industry Average</span>
        <span><span class="legend-dot" style="background:${COLORS.teal}"></span> Best-in-Class</span>
      </div>
    </div>
  `);
})();

/* footer note on every page */
document.querySelectorAll('.page').forEach(p=>{
  const note = document.createElement('div');
  note.className='footer-note';
  note.innerHTML = `SUPPLYSPHERE AI · Synthesized from customers, products, suppliers, factories, warehouses, transportation, inventory, purchase orders, sales orders and shipments tables · Window ${DATA.meta.date_range} · Generated ${DATA.meta.generated}`;
  p.appendChild(note);
});

showPage('exec');
