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
  calc();
}
function calc(){
  if(!R.usd||!R.xau){$("out").textContent="—";return}
  const k=+$("k").value,w=Math.max(0,+$("w").value||0),m=Math.max(0,+$("m").value||0);
  $("out").textContent=fmt(r50(gram(k)*w+m*w));
}
async function getJSON(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);
  try{const x=await fetch(u,{signal:c.signal,cache:"no-store"});if(!x.ok)throw 0;return await x.json()}finally{clearTimeout(t)}}
async function load(){
  try{const j=await getJSON("rates.json?t="+Date.now());
    if(j.usd_syp>0)R.usd=+j.usd_syp;if(j.xau_usd>0)R.xau=+j.xau_usd;R.at=Date.parse(j.updated)||null}catch(e){}
  paint();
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
