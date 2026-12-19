(function(){
const $=id=>document.getElementById(id);
const OZ=31.1035, STALE_H=36;
let R={usd:null,xau:null,at:null,live:false};
const fmt=n=>Math.round(n).toLocaleString("en-US");
const r50=n=>Math.round(n/50)*50;
function gram(p){return R.xau/OZ*R.usd*p}
function ago(t){const m=Math.max(0,Math.round((Date.now()-t)/60000));
  if(m<2)return"الآن";if(m<60)return"قبل "+m+" دقيقة";const h=Math.round(m/60);if(h<24)return"قبل "+h+" ساعة";return"قبل "+Math.round(h/24)+" يوم"}
function paint(){
  const tag=$("liveTag"),txt=$("liveTxt");
  if(!R.usd||!R.xau){txt.textContent="تعذّر التحديث";tag.className="live off";return}
  $("p24").textContent=fmt(r50(gram(1)));
  $("p21").textContent=fmt(r50(gram(.875)));
  $("p18").textContent=fmt(r50(gram(.75)));
  $("usd").textContent=Number(R.usd).toLocaleString("en-US",{maximumFractionDigits:2});
  $("xau").textContent=fmt(R.xau);
  const old=R.at&&(Date.now()-R.at)>STALE_H*3600e3;
  tag.className="live"+(old?" old":"");
  txt.textContent=old?"أسعار قديمة، يتم التحديث":"أسعار محدّثة";
  $("stamp").textContent=R.at?("آخر تحديث لسعر الدولار: "+ago(R.at)):"";
  calc();cat();
}
function calc(){
  if(!R.usd||!R.xau){$("out").textContent="—";return}
  const k=+$("k").value,w=Math.max(0,+$("w").value||0),m=Math.max(0,+$("m").value||0);
  $("out").textContent=fmt(r50(gram(k)*w+m*w));
}
let IT=[],FILT="الكل";
function cat(){
  const sec=$("catalog");if(!IT.length||!R.usd||!R.xau){sec.hidden=!IT.length;return}
  sec.hidden=false;$("navCat").hidden=false;
  const cats=["الكل",...new Set(IT.map(i=>i.cat))],ch=$("chips");ch.innerHTML="";
  cats.forEach(c=>{const b=document.createElement("button");b.textContent=c;b.className=c===FILT?"on":"";b.onclick=()=>{FILT=c;cat()};ch.appendChild(b)});
  const box=$("cards");box.innerHTML="";
  IT.filter(i=>FILT==="الكل"||i.cat===FILT).forEach(i=>{
    const c=document.createElement("article");c.className="card"+(i.a?"":" sold");
    const m=document.createElement("div");m.className="ph";
    if(i.img){const im=document.createElement("img");im.src=i.img+"?v="+(i.v||0);im.alt=i.name;im.loading="lazy";m.appendChild(im)}
    const n=document.createElement("h3");n.textContent=i.name;
    const t=document.createElement("p");t.className="meta";t.textContent=i.cat+" · عيار "+i.k+" · "+i.w+" غ";
    const pr=document.createElement("p");pr.className="pr";
    pr.textContent=i.a?fmt(r50(gram(i.k/24)*i.w+(i.m||0)*i.w))+" ل.س":"غير متوفرة";
    c.append(m,n,t,pr);box.appendChild(c)})
}
async function getJSON(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);
  try{const x=await fetch(u,{signal:c.signal,cache:"no-store"});if(!x.ok)throw 0;return await x.json()}finally{clearTimeout(t)}}
async function load(){
  try{const j=await getJSON("rates.json?t="+Date.now());
    if(j.usd_syp>0)R.usd=+j.usd_syp;if(j.xau_usd>0)R.xau=+j.xau_usd;R.at=Date.parse(j.updated)||null}catch(e){}
  paint();
  try{const j=await getJSON("items.json?t="+Date.now());if(Array.isArray(j)){IT=j;cat()}}catch(e){}
  /* سعر الأونصة الحي (إن توفّر) يتفوّق على القيمة المحفوظة */
  try{const g=await getJSON("https://api.gold-api.com/price/XAU");if(g&&g.price>500&&g.price<20000){R.xau=+g.price;paint()}}catch(e){}
}
["k","w","m"].forEach(i=>$(i).addEventListener("input",calc));
load();setInterval(load,10*60*1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});
/* بيانات المحل */
if(typeof SHOP!=="undefined"){
  if(SHOP.address){$("addr").textContent=SHOP.address;$("rowAddr").hidden=false}
  if(SHOP.phone){const p=SHOP.phone.replace(/\D/g,"");$("tel").textContent="+"+p;$("rowTel").hidden=false;const a=$("wa");a.href="https://wa.me/"+p;a.hidden=false}
  if(SHOP.hours){$("hours").textContent=SHOP.hours;$("rowHours").hidden=false}
}
})();
