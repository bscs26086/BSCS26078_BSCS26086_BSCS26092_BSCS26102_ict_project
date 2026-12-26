const $ = id => document.getElementById(id);
const num = v => isNaN(v) ? v : Number(v).toLocaleString("en-US");
const dash = v => v || "Not stated";
let db, src = {};
const link = ids => String(ids).split(";").map(s => { const x = src[s.trim()]; return !x ? s : x.url ? `<a href="${x.url}" target="_blank" rel="noopener">${x.publisher}: ${x.article_title}</a>` : `${x.publisher}: ${x.article_title}`; }).join("; ");
const loss = r => r.estimated_loss_pkr ? `${r.loss_qualifier === "Over" ? "Over " : ""}Rs ${num(r.estimated_loss_pkr)}` : "Not supplied";

function show(i) {
  const k = real[i];
  document.querySelectorAll("#cards button").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  $("out").innerHTML = `<h3>${k.display_label}</h3><p><b>${num(k.display_value)}</b> ${k.unit}</p><p>${k.data_class}</p><p>Source: ${link(k.source_id)}</p><p><b>Warning:</b> ${k.dashboard_warning}</p>`;
}
let real = [];
function render() {
  real = db.kpis.filter(k => !k.data_class.startsWith("Fictional"));
  $("cards").innerHTML = real.map((k, i) => `<button type="button" aria-pressed="false" data-i="${i}"><b>${num(k.display_value)}</b>${k.display_label}</button>`).join("");
  $("stats").innerHTML = "<tr><th>Measure</th><th>Value</th><th>Type</th><th>Meaning</th></tr>" + db.statistics.map(s => `<tr><td>${s.metric_name}</td><td>${num(s.reported_value)} ${s.unit}</td><td>${s.data_level}</td><td>${s.interpretation}</td></tr>`).join("");
  $("caseTbl").innerHTML = "<tr><th>Area</th><th>Category</th><th>Date</th><th>Loss</th><th>Status</th><th>Source</th></tr>" + db.records.filter(r => r.is_synthetic === "No").map(r => `<tr><td>${r.area}</td><td>${r.incident_category}</td><td>${dash(r.incident_date)}<br><small>${r.date_precision}</small></td><td>${loss(r)}</td><td>${r.record_status}</td><td>${link(r.source_id)}</td></tr>`).join("");
  const demo = db.records.filter(r => r.is_synthetic === "Yes"), cats = [...new Set(demo.map(r => r.incident_category))];
  $("cat").innerHTML = `<option value="">All categories</option>` + cats.map(c => `<option>${c}</option>`).join("");
  const counts = cats.map(c => demo.filter(r => r.incident_category === c).length), max = Math.max(...counts);
  $("chart").innerHTML = cats.map((c, i) => `<div><b>${counts[i]}</b><i style="height:${counts[i] / max * 200}px"></i>${c}</div>`).join("");
  drawDemo();
}
function drawDemo() {
  const c = $("cat").value;
  $("demoTbl").innerHTML = "<tr><th>ID</th><th>Date</th><th>Area</th><th>Category</th><th>Label</th></tr>" + db.records.filter(r => r.is_synthetic === "Yes" && (!c || r.incident_category === c)).map(r => `<tr><td>${r.record_id}</td><td>${r.incident_date}</td><td>${r.area}</td><td>${r.incident_category}</td><td>DEMO</td></tr>`).join("");
}
fetch("data/database.json").then(r => r.json()).then(d => { db = d; d.sources.forEach(s => src[s.source_id] = s); render(); })
  .catch(() => { $("out").textContent = "Could not load data/database.json. Use the Vercel link or a local server."; });
$("cat").onchange = drawDemo;
$("cards").onclick = e => { const b = e.target.closest("button"); if (b) show(+b.dataset.i); };
$("theme").onclick = () => $("theme").setAttribute("aria-pressed", document.body.classList.toggle("dark"));
