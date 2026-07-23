/* ============================================================
   SupplySphere-AI — chatbot.js
   Rule-based AI chat assistant. Runs entirely over the
   embedded DATA object — no external API calls.
   ============================================================ */

/* ============ AI CHAT ASSISTANT (rule-based, runs entirely over embedded DATA — no external calls) ============ */
const chatBtn = document.getElementById('chatBtn');
const chatPanel = document.getElementById('chatPanel');
const chatBody = document.getElementById('chatBody');
const chatSuggestions = document.getElementById('chatSuggestions');
const chatInput = document.getElementById('chatInput');

chatBtn.onclick = ()=>{ chatPanel.classList.toggle('open'); if(chatPanel.classList.contains('open') && chatBody.children.length===0) initChat(); };
document.getElementById('chatClose').onclick = ()=> chatPanel.classList.remove('open');

function addChatMsg(text, who){
  const d = document.createElement('div');
  d.className = 'chat-msg '+who;
  d.innerHTML = text;
  chatBody.appendChild(d);
  chatBody.scrollTop = chatBody.scrollHeight;
}

const SUGGESTIONS = ["Why is inventory high?", "Which supplier is riskiest?", "Forecast next 90 days", "Show delayed shipments", "What's our health score?", "Which customers are at risk?"];
function initChat(){
  addChatMsg("Hi — I'm your supply chain analyst. I answer using the live numbers already loaded in this dashboard (no external API call). Try one of the questions below, or type your own.", 'bot');
  chatSuggestions.innerHTML = SUGGESTIONS.map(s=>`<div class="chat-chip">${s}</div>`).join('');
  chatSuggestions.querySelectorAll('.chat-chip').forEach(c=> c.onclick = ()=>{ chatInput.value=c.textContent; sendChat(); });
}

function answerQuery(q){
  const s = q.toLowerCase();
  const e = DATA.executive;
  if(/inventory/.test(s) && /(high|excess|why)/.test(s)){
    const top = DATA.inventory.top_excess_products[0];
    return `Excess inventory sits at <b>${fmtPct(DATA.inventory.excess_rate_pct)}</b> of SKU-locations, worth <b>${fmtUSD(DATA.business_impact.working_capital_blocked)}</b> in working capital. The single largest position is <b>${top.product}</b> at ${fmtUSD(top.value)} above its reorder point. Recommend promotions or a replenishment pause — see the AI Decision Center for the full list.`;
  }
  if(/suppl/.test(s) && /(risk|worst|bad)/.test(s)){
    const w = DATA.procurement.worst_reliability_suppliers[0];
    return `The riskiest supplier is <b>${w.name}</b> — reliability at just ${fmtPct(w.reliability_pct)}, averaging ${w.avg_delay} days of delay, with ${fmtUSD(w.spend)} in exposed spend. Consider dual-sourcing or renegotiating SLAs.`;
  }
  if(/forecast/.test(s) || /next.*(days|month)/.test(s)){
    const f = DATA.forecast.revenue;
    return `Revenue trend is ${f.slope>=0?'rising':'declining'} at roughly ${fmtUSD(Math.abs(f.slope))}/month. Projected revenue: 30d ${fmtUSD(f.forecast['30'])}, 60d ${fmtUSD(f.forecast['60'])}, 90d ${fmtUSD(f.forecast['90'])}. Full detail is on the Forecasting page.`;
  }
  if(/delay|late|shipment/.test(s)){
    const c = DATA.transportation.worst_carriers[0];
    return `Shipment on-time rate is <b>${fmtPct(e.shipment_on_time_pct)}</b> overall. Worst-performing carrier: <b>${c.carrier}</b> at ${fmtPct(c.on_time_pct)} on-time across ${fmtNum(c.shipments)} shipments, averaging ${c.avg_delay} days late.`;
  }
  if(/health/.test(s) && /score/.test(s)){
    return `Overall Supply Chain Health Score is <b>${DATA.health.overall}/100</b> (${DATA.health.rating}). Weakest domain: <b>${Object.entries(DATA.health.domains).sort((a,b)=>a[1]-b[1])[0][0]}</b>. See the Executive Command Center for the full breakdown.`;
  }
  if(/customer/.test(s) && /(risk|late|churn)/.test(s)){
    const c = DATA.customer_analytics.segments.find(x=>x.segment==='At Risk') || DATA.customer_analytics.segments[0];
    return `<b>${c.count}</b> customers fall in the "At Risk" RFM segment, representing ${fmtUSD(c.value)} in historical revenue. See Customer Analytics for the full segmentation and OTIF gap list.`;
  }
  if(/revenue|sales/.test(s)){
    return `Total revenue across the data window is <b>${fmtUSD(e.total_revenue)}</b> with a gross margin of ${fmtPct(e.gross_margin_pct)}. Top product: ${DATA.sales.top_products[0].name} (${fmtUSD(DATA.sales.top_products[0].revenue)}).`;
  }
  if(/warehouse|capacity/.test(s)){
    const w = DATA.warehouse.top_utilized[0];
    return `Average warehouse utilization is <b>${fmtPct(DATA.warehouse.avg_utilization_pct)}</b>. Most utilized site: ${w.name} at ${fmtPct(w.utilization_pct)}.`;
  }
  if(/co2|emission|carbon|sustainab/.test(s)){
    const c = DATA.transportation.extra.co2;
    return `Estimated freight emissions total <b>${fmtNum(c.total_tons)} tons CO₂</b> across the window (methodology: standard emission factors by transit mode — see Sustainability page for details).`;
  }
  return `I can answer questions about inventory, suppliers, forecasts, shipments, customers, revenue, warehouses, and sustainability using the numbers already in this dashboard. Try: "${SUGGESTIONS[Math.floor(Math.random()*SUGGESTIONS.length)]}"`;
}

function sendChat(){
  const val = chatInput.value.trim();
  if(!val) return;
  addChatMsg(val, 'user');
  chatInput.value='';
  setTimeout(()=> addChatMsg(answerQuery(val), 'bot'), 260);
}
document.getElementById('chatSend').onclick = sendChat;
chatInput.addEventListener('keydown', e=>{ if(e.key==='Enter') sendChat(); });
