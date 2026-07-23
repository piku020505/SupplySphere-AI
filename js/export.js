/* ============================================================
   SupplySphere-AI — export.js
   CSV / Excel / PDF export helpers for dashboard data.
   ============================================================ */

/* ============ EXPORTS ============ */
function downloadBlob(content, filename, type){
  const blob = new Blob([content], {type});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download=filename; a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('btnCSV').onclick = ()=>{
  const rows = [["Metric","Value"]];
  const e = DATA.executive;
  rows.push(["Total Revenue", e.total_revenue]);
  rows.push(["Procurement Spend", e.total_procurement_cost]);
  rows.push(["Sales On-Time %", e.sales_on_time_pct]);
  rows.push(["PO On-Time %", e.po_on_time_pct]);
  rows.push(["Shipment On-Time %", e.shipment_on_time_pct]);
  rows.push(["Inventory Value", e.total_inventory_value]);
  rows.push(["Health Score", DATA.health.overall]);
  rows.push([]);
  rows.push(["Top Suppliers by Spend"]);
  rows.push(["Supplier","Spend","Reliability %","On-Time %"]);
  DATA.procurement.top_suppliers.forEach(s=> rows.push([s.name, s.spend, s.reliability_pct, s.on_time_pct]));
  rows.push([]);
  rows.push(["AI Recommendations"]);
  rows.push(["Category","Priority","Title","Impact","Confidence %"]);
  DATA.ai_recommendations.forEach(r=> rows.push([r.category, r.priority, r.title, r.impact, r.confidence]));
  const csv = rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(",")).join("\n");
  downloadBlob(csv, "supplysphere_export.csv", "text/csv");
};

document.getElementById('btnXLSX').onclick = ()=>{
  const wb = XLSX.utils.book_new();
  const execSheet = XLSX.utils.json_to_sheet([{
    Metric:"Revenue", Value: DATA.executive.total_revenue
  },{ Metric:"Health Score", Value: DATA.health.overall },
  { Metric:"Sales On-Time %", Value: DATA.executive.sales_on_time_pct },
  { Metric:"Inventory Value", Value: DATA.executive.total_inventory_value }]);
  XLSX.utils.book_append_sheet(wb, execSheet, "Executive");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(DATA.procurement.top_suppliers), "Suppliers");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(DATA.sales.top_customers), "Customers");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(DATA.sales.top_products), "Products");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(DATA.ai_recommendations), "AI Recommendations");
  XLSX.writeFile(wb, "supplysphere_export.xlsx");
};

document.getElementById('btnPDF').onclick = ()=>{
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 18;
  doc.setFontSize(16); doc.text("SupplySphere AI — Executive Summary", 14, y); y+=8;
  doc.setFontSize(9); doc.text(`Data window: ${DATA.meta.date_range}  ·  Generated ${DATA.meta.generated}`, 14, y); y+=10;
  doc.setFontSize(12); doc.text(`Supply Chain Health Score: ${DATA.health.overall}/100 (${DATA.health.rating})`, 14, y); y+=8;
  doc.setFontSize(10);
  const e = DATA.executive;
  [`Total Revenue: ${fmtUSD(e.total_revenue)}`,
   `Working Capital Blocked: ${fmtUSD(DATA.business_impact.working_capital_blocked)}`,
   `Potential Savings: ${fmtUSD(DATA.business_impact.potential_savings)}`,
   `Sales On-Time: ${fmtPct(e.sales_on_time_pct)}   PO On-Time: ${fmtPct(e.po_on_time_pct)}   Shipment On-Time: ${fmtPct(e.shipment_on_time_pct)}`,
  ].forEach(line=>{ doc.text(line, 14, y); y+=7; });
  y+=4; doc.setFontSize(12); doc.text("Top Executive Alerts", 14, y); y+=7; doc.setFontSize(9);
  DATA.alerts.forEach(a=>{ doc.text(`• [${a.severity.toUpperCase()}] ${a.title}: ${a.detail}`, 14, y, {maxWidth:180}); y+=10; });
  y+=4; doc.setFontSize(12); doc.text("Top AI Recommendations", 14, y); y+=7; doc.setFontSize(9);
  DATA.ai_recommendations.slice(0,6).forEach(r=>{ doc.text(`• [${r.priority}] ${r.title} — ${r.impact}`, 14, y, {maxWidth:180}); y+=10; });
  doc.save("supplysphere_executive_summary.pdf");
};

document.getElementById('btnPrint').onclick = ()=> window.print();

document.getElementById('btnShare').onclick = async ()=>{
  const summary = `SupplySphere AI — Supply Chain Health ${DATA.health.overall}/100 (${DATA.health.rating}). Revenue ${fmtUSD(DATA.executive.total_revenue)}. Sales OTIF ${fmtPct(DATA.executive.sales_on_time_pct)}. Working capital blocked ${fmtUSD(DATA.business_impact.working_capital_blocked)}.`;
  try{
    await navigator.clipboard.writeText(summary);
    const btn = document.getElementById('btnShare');
    const orig = btn.innerHTML; btn.innerHTML = '✓ Copied';
    setTimeout(()=> btn.innerHTML = orig, 1600);
  }catch(e){ alert(summary); }
};
