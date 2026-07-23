/* ============================================================
   SupplySphere-AI — app.js
   Core init: loads embedded dataset, sets Chart.js defaults,
   wires up sidebar navigation, ticker, and global search.
   ============================================================ */

const DATA = JSON.parse(document.getElementById('dashboard-data').textContent);

Chart.defaults.font.family = "'Space Mono', monospace";
Chart.defaults.font.size = 10.5;
Chart.defaults.color = "#9B968B";
Chart.defaults.borderColor = "rgba(52,54,59,0.8)";

const COLORS = { blue:'#2C5573', teal:'#4C8067', amber:'#B9782A', red:'#9C3A2B', violet:'#6B5B95', green:'#3E6B49', dim:'#59503E' };
const PALETTE = ['#B9782A','#2C5573','#9C3A2B','#3E6B49','#6B5B95','#8A7148','#4C8067','#7A5240'];

function fmtUSD(n){
  if(n===null||n===undefined) return '$0';
  const sign = n<0?'-':'';
  const abs = Math.abs(n);
  if(abs>=1e9) return sign+'$'+(abs/1e9).toFixed(2)+'B';
  if(abs>=1e6) return sign+'$'+(abs/1e6).toFixed(2)+'M';
  if(abs>=1e3) return sign+'$'+(abs/1e3).toFixed(1)+'K';
  return sign+'$'+Math.round(abs).toLocaleString();
}
function fmtNum(n){ return Math.round(n).toLocaleString(); }
function fmtPct(n){ return (n===null||n===undefined) ? '—' : n.toFixed(1)+'%'; }
function statusColor(s){ return s==='good'?COLORS.teal : s==='warn'?COLORS.amber : COLORS.red; }
function statusWord(s){ return s==='good'?'On Track' : s==='warn'?'Watch' : 'At Risk'; }

/* ============ NAV DEFINITION ============ */
const NAV = [
  {group:"Overview", items:[
    {id:'exec', label:'Executive Command Center', icon:'EX'},
    {id:'ai', label:'AI Decision Center', icon:'AI'},
    {id:'map', label:'Supply Chain Map', icon:'NW'},
    {id:'risk', label:'Risk Heat Map', icon:'RK'},
    {id:'forecast', label:'Forecasting', icon:'FC'},
    {id:'scenario', label:'Scenario Analysis', icon:'SC'},
  ]},
  {group:"Source & Make", items:[
    {id:'procurement', label:'Procurement', icon:'PO'},
    {id:'suppliers', label:'Supplier Analytics', icon:'SP'},
    {id:'manufacturing', label:'Manufacturing', icon:'MF'},
  ]},
  {group:"Store & Move", items:[
    {id:'inventory', label:'Inventory', icon:'IN'},
    {id:'warehouse', label:'Warehouse Analytics', icon:'WH'},
    {id:'transportation', label:'Transportation', icon:'TR'},
    {id:'sustainability', label:'Sustainability', icon:'CO'},
  ]},
  {group:"Deliver & Sell", items:[
    {id:'sales', label:'Sales Analytics', icon:'SL'},
    {id:'customer', label:'Customer Analytics', icon:'CX'},
    {id:'benchmark', label:'Benchmarking', icon:'BM'},
  ]},
];
const TITLES = {exec:'Executive Command Center', procurement:'Procurement Analytics', suppliers:'Supplier Analytics',
  manufacturing:'Manufacturing Dashboard', inventory:'Inventory Dashboard', warehouse:'Warehouse Analytics',
  transportation:'Transportation Dashboard', sustainability:'Sustainability Dashboard', sales:'Sales Analytics', customer:'Customer Analytics',
  ai:'AI Decision Center', risk:'Risk Heat Map', map:'Supply Chain Map', forecast:'Demand & Revenue Forecasting',
  scenario:'Scenario Analysis', benchmark:'Industry Benchmarking'};

const navListEl = document.getElementById('navList');
NAV.forEach(g=>{
  const label = document.createElement('div'); label.className='nav-group-label'; label.textContent=g.group;
  navListEl.appendChild(label);
  g.items.forEach(it=>{
    const el = document.createElement('div');
    el.className='nav-item'; el.dataset.page=it.id;
    el.innerHTML = `<span class="nav-icon">${it.icon}</span> ${it.label}`;
    el.onclick = ()=>{ showPage(it.id); if(window.innerWidth<=880) closeSidebarFn(); };
    navListEl.appendChild(el);
  });
});

function showPage(id){
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active', n.dataset.page===id));
  const pagesWrap = document.getElementById('pages');
  pagesWrap.style.opacity=0;
  setTimeout(()=>{
    document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active', p.id==='page-'+id));
    document.getElementById('pageTitle').textContent = TITLES[id];
    pagesWrap.style.opacity=1;
  }, 90);
}

/* ============ MOBILE SIDEBAR ============ */
function openSidebarFn(){ document.getElementById('sidebar').classList.add('open'); }
function closeSidebarFn(){ document.getElementById('sidebar').classList.remove('open'); }
document.getElementById('openSidebar').onclick = openSidebarFn;
document.getElementById('closeSidebar').onclick = closeSidebarFn;
function checkMobile(){
  const mobile = window.innerWidth<=880;
  document.getElementById('openSidebar').style.display = mobile?'flex':'none';
  document.getElementById('closeSidebar').style.display = mobile?'flex':'none';
}
checkMobile(); window.addEventListener('resize', checkMobile);

/* ============ FOOTER / RANGE ============ */
document.getElementById('dateRangeFooter').textContent = DATA.meta.date_range;
document.getElementById('generatedFooter').textContent = DATA.meta.generated;
document.getElementById('pageDateRange').textContent = 'Window: ' + DATA.meta.date_range;

/* ============ TICKER ============ */
function buildTicker(){
  const e = DATA.executive;
  const items = [
    [`Health Score <b>${DATA.health.overall}/100</b> — ${DATA.health.rating}`, DATA.health.overall>=70?'ok':'bad'],
    [`Revenue <b>${fmtUSD(e.total_revenue)}</b>`, 'ok'],
    [`Sales OTIF <b>${fmtPct(e.sales_on_time_pct)}</b>`, e.sales_on_time_pct>=90?'ok':'bad'],
    [`PO On-Time <b>${fmtPct(e.po_on_time_pct)}</b>`, e.po_on_time_pct>=90?'ok':'bad'],
    [`Shipment On-Time <b>${fmtPct(e.shipment_on_time_pct)}</b>`, e.shipment_on_time_pct>=90?'ok':'bad'],
    [`Working Capital Blocked <b>${fmtUSD(DATA.business_impact.working_capital_blocked)}</b>`, ''],
    [`Potential Savings <b>${fmtUSD(DATA.business_impact.potential_savings)}</b>`, 'ok'],
    [`${DATA.alerts[0].title}: <b>${DATA.alerts[0].detail.split('—')[0].trim()}</b>`, 'bad'],
    [`Open AI Recommendations: <b>${DATA.ai_recommendations.length}</b>`, ''],
  ];
  const html = items.map(([t,c])=>`<span class="${c}">${t}</span>`).join('');
  document.getElementById('tickerTrack').innerHTML = html + html;
}
buildTicker();

/* ============ GLOBAL SEARCH ============ */
const searchIndex = [
  ...DATA.all_suppliers.map(s=>({name:s.name, tag:'Supplier', page:'suppliers'})),
  ...DATA.all_customers.map(c=>({name:c.name, tag:'Customer', page:'customer'})),
  ...DATA.all_products.map(p=>({name:p.name, tag:'Product', page:'inventory'})),
  ...DATA.all_warehouses.map(w=>({name:w.name, tag:'Warehouse', page:'warehouse'})),
];
const searchInput = document.getElementById('globalSearch');
const searchResultsEl = document.getElementById('globalSearchResults');
searchInput.addEventListener('input', ()=>{
  const q = searchInput.value.trim().toLowerCase();
  if(q.length<2){ searchResultsEl.classList.remove('show'); searchResultsEl.innerHTML=''; return; }
  const hits = searchIndex.filter(x=>x.name.toLowerCase().includes(q)).slice(0,12);
  searchResultsEl.innerHTML = hits.length ? hits.map(h=>`<div class="search-hit" data-page="${h.page}"><b>${h.name}</b><span class="shtag">${h.tag}</span></div>`).join('') : `<div class="search-hit">No matches</div>`;
  searchResultsEl.classList.add('show');
  searchResultsEl.querySelectorAll('.search-hit[data-page]').forEach(el=>{
    el.onclick = ()=>{ showPage(el.dataset.page); searchResultsEl.classList.remove('show'); searchInput.value=''; if(window.innerWidth<=880) closeSidebarFn(); };
  });
});
