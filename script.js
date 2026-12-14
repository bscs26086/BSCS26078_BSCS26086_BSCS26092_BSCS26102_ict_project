const names=["Reported incidents","Urgent cases","Repeat incident areas","Prevention projects"];
const labels=[["FIRs","Emergency calls","Mobile reporting"],["Waiting","Team on the way","Being handled"],["Bus stop","ATM","Market","Dark street","Parking"],["Safer lighting","CCTV","Safety alarms","Victim support"]];
const cities=[
{d:[[64,37,19],[2,3,4],[21,17,0,0,0],[1,1,1,1]],y:[150,166,152,135,120]},
{d:[[42,24,12],[1,2,2],[0,0,14,11,0],[1,0,1,0]],y:[98,108,100,88,78]},
{d:[[26,15,9],[1,1,2],[0,0,0,0,9],[1,1,0,0]],y:[62,68,63,56,50]}];
const $=id=>document.getElementById(id),add=a=>a.reduce((x,y)=>x+y,0);
let card=0;
function draw(){
 const v=$("city").value,set=v==="all"?cities:[cities[v]];
 const d=labels.map((l,i)=>l.map((_,j)=>add(set.map(c=>c.d[i][j]))));
 const y=[0,1,2,3,4].map(i=>add(set.map(c=>c.y[i])));
 const total=i=>i===2?d[i].filter(n=>n).length:add(d[i]);
 $("cards").innerHTML=names.map((n,i)=>`<button type="button" aria-pressed="${i===card}" data-i="${i}"><b>${total(i)}</b>${n}</button>`).join("");
 $("out").innerHTML=`<table><tr><th>${names[card]}</th><th>${card===3?"Projects":card===1?"Cases":"Incidents"}</th></tr>${labels[card].map((l,j)=>d[card][j]?`<tr><td>${l}</td><td>${d[card][j]}</td></tr>`:"").join("")}</table>`;
 const areas=[0,1,2,3,4].map(j=>add(set.map(c=>c.d[2][j])));
 $("risk").innerHTML=areas.map((n,j)=>{const r=n>=17?"High":n>=12?"Medium":"Low";return n?`<div class="risk ${r}"><b>${labels[2][j]}</b><br>${n} incidents, ${r} risk</div>`:""}).join("");
 const max=Math.max(...y);
 $("chart").innerHTML=y.map((n,i)=>`<div><b>${n}</b><i style="height:${n/max*200}px"></i>${2022+i}</div>`).join("");
 $("summary").textContent=`Sample data: ${y[4]} reports in 2026, about ${Math.round((1-y[4]/max)*100)}% below the highest year.`;
}
$("city").onchange=draw;
$("cards").onclick=e=>{const b=e.target.closest("button");if(b){card=+b.dataset.i;draw()}};
const t=document.querySelectorAll(".toggle button");
t.forEach((b,i)=>b.onclick=()=>{t.forEach(x=>x.setAttribute("aria-pressed",x===b));$("inc").textContent=i?15:24;$("time").textContent=(i?11:18)+" minutes"});
draw();
$("form").onsubmit=e=>{
 e.preventDefault();
 const [c,a]=$("area").value.split(",").map(Number),city=cities[c];
 city.d[0][+$("source").value]++;
 city.d[2][a]++;
 city.y[4]++;
 draw();
 $("done").textContent="Demo report added. The dashboard, risk map and graph are updated.";
};
$("theme").onclick=()=>$("theme").setAttribute("aria-pressed",document.body.classList.toggle("dark"));
