const $ = id => document.getElementById(id);
let db, ad, user;
Promise.all([fetch("data/database.json").then(r => r.json()), fetch("data/admin.json").then(r => r.json())]).then(([d, a]) => {
  db = d; ad = a;
  const s = sessionStorage.getItem("user"); if (s) show(ad.users.find(x => x.username === s));
}).catch(() => { $("msg").textContent = "Could not load the database files. Use the Vercel link or a local server."; });
const sha = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
$("lf").onsubmit = async e => {
  e.preventDefault();
  if (!ad) return;
  const h = await sha($("p").value), u = ad.users.find(x => x.username === $("u").value.trim() && x.hash === h);
  if (!u) { $("msg").textContent = "Wrong username or password."; return; }
  sessionStorage.setItem("user", u.username); show(u);
};
$("logout").onclick = () => { sessionStorage.removeItem("user"); location.reload(); };
function show(u) {
  if (!u) return;
  user = u; $("login").hidden = true; $("panel").hidden = false; $("logout").hidden = false;
  $("who").textContent = `Logged in as ${u.username} (${u.role})`;
  $("adm").hidden = u.role !== "Admin";
  $("ac").innerHTML = ad.lists.incident_category.map(c => `<option>${c}</option>`).join("");
  render();
}
function render() {
  const rec = user.role === "Lawman" ? db.records.filter(r => r.is_synthetic === "No") : db.records, src = Object.fromEntries(db.sources.map(s => [s.source_id, s]));
  const n = f => rec.filter(f).length;
  $("sum").innerHTML = [["Records", rec.length], ["Real (newspaper)", n(r => r.is_synthetic === "No")], ["Demo", n(r => r.is_synthetic === "Yes")], ["Verified by admin", n(r => r.record_status === "Verified by admin")], ["Pending review", n(r => r.record_status === "New / Pending review")]].map(([a, v]) => `<div class="card"><b>${v}</b>${a}</div>`).join("");
  $("ttl").textContent = user.role === "Lawman" ? "Real reported cases (read only)" : "All records";
  const edit = user.role !== "Lawman", showNote = user.role === "Admin";
  $("tbl").innerHTML = `<tr><th>ID</th><th>Date</th><th>Area</th><th>Category</th><th>Type</th><th>Status</th><th>Source</th>${showNote ? "<th>Admin notes</th>" : ""}</tr>` + rec.map(r => {
    let opts = ad.lists.record_status.filter(s => user.role === "Admin" || s !== "Verified by admin");
    if (!opts.includes(r.record_status)) opts = [r.record_status, ...opts];
    const st = edit ? `<select data-id="${r.record_id}">${opts.map(o => `<option${o === r.record_status ? " selected" : ""}>${o}</option>`).join("")}</select>` : r.record_status;
    const s = src[r.source_id];
    return `<tr><td>${r.record_id}</td><td>${r.incident_date || "Not stated"}</td><td>${r.area}</td><td>${r.incident_category}</td><td>${r.is_synthetic === "Yes" ? "DEMO" : "Real"}</td><td>${st}</td><td>${s ? s.publisher : r.source_id}</td>${showNote ? `<td>${ad.notes[r.record_id] || ""}</td>` : ""}</tr>`;
  }).join("");
  if (showNote) $("otbl").innerHTML = "<tr><th>Username</th><th>Role</th></tr>" + ad.users.map(u => `<tr><td>${u.username}</td><td>${u.role}</td></tr>`).join("");
}
$("tbl").onchange = e => { const s = e.target.closest("select"); if (!s) return; db.records.find(r => r.record_id === s.dataset.id).record_status = s.value; render(); };
$("af").onsubmit = e => {
  e.preventDefault();
  const demo = $("at").value === "Yes";
  db.records.push({ record_id: "SS-ADMIN-" + String(db.records.length + 1).padStart(3, "0"), incident_date: null, date_precision: "Not stated", city: "Lahore", area: $("aa").value, incident_category: $("ac").value, source_type: "Admin entry", source_id: "SRC-ADMIN", record_status: "New / Pending review", is_synthetic: demo ? "Yes" : "No", public_summary: $("as").value });
  e.target.reset(); render();
};
