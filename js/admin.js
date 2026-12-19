(function(){
const OWNER="dhahab-gold",REPO="dhahab-gold.github.io",API="https://api.github.com/repos/"+OWNER+"/"+REPO+"/contents/";
const CATS=["خواتم","أساور","أطواق","سلاسل","قلادات","أطقم عرائس","أقراط","ليرات ذهبية","سبائك"];
const $=id=>document.getElementById(id);
let tok="",items=[],editing=null;
const st=(k,v)=>{try{return v===undefined?(sessionStorage.getItem(k)||localStorage.getItem(k)):v}catch(e){return null}};
function save(t,rem){try{sessionStorage.removeItem("dt");localStorage.removeItem("dt");(rem?localStorage:sessionStorage).setItem("dt",t)}catch(e){}}
function clear(){try{sessionStorage.removeItem("dt");localStorage.removeItem("dt")}catch(e){}}
async function gh(path,opt){opt=opt||{};const r=await fetch(path.startsWith("http")?path:API+path,{...opt,headers:{Authorization:"Bearer "+tok,Accept:"application/vnd.github+json",...(opt.headers||{})}});return r}
const b64=t=>{const u=new TextEncoder().encode(t);let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g,"")),c=>c.charCodeAt(0)));
async function getFile(p){const r=await gh(p+"?ref=main&t="+Date.now());if(r.status===404)return null;if(!r.ok)throw Error("read "+r.status);const j=await r.json();return{sha:j.sha,text:unb64(j.content)}}
async function putFile(p,content,msg,isB64){const old=await getFile(p).catch(()=>null);
  const r=await gh(p,{method:"PUT",body:JSON.stringify({message:msg,content:isB64?content:b64(content),branch:"main",...(old?{sha:old.sha}:{})})});
  if(!r.ok)throw Error("write "+r.status)}
const say=(id,t,bad)=>{const e=$(id);e.textContent=t;e.className=(id==="lerr"?"err":"msg")+(bad?" bad":"")};
const ar=n=>Number(n).toLocaleString("en-US");

async function login(){
  say("lerr","");const t=$("tok").value.trim();if(!t){say("lerr","الصق الرمز أولاً.",1);return}
  tok=t;try{const r=await gh("https://api.github.com/repos/"+OWNER+"/"+REPO);
    if(!r.ok)throw 0;const j=await r.json();if(!j.permissions||!j.permissions.push)throw 1;
    save(t,$("rem").checked);$("tok").value="";start()}
  catch(e){tok="";say("lerr","الرمز غير صحيح أو لا يملك صلاحية الكتابة على هذا الموقع.",1)}
}
async function start(){
  $("login").hidden=true;$("app").hidden=false;$("out").hidden=false;
  const c=$("fc");c.innerHTML="";CATS.forEach(x=>{const o=document.createElement("option");o.textContent=x;c.appendChild(o)});
  try{const r=await getFile("rates.json");if(r){const j=JSON.parse(r.text);$("curUsd").textContent=j.usd_syp;$("usd").value=j.usd_syp;$("curAt").textContent=j.updated?new Date(j.updated).toLocaleString("ar-SY"):"—"}}catch(e){}
  try{const r=await getFile("items.json");items=r?JSON.parse(r.text):[]}catch(e){items=[]}
  render();
}
async function saveUsd(){
  const v=+$("usd").value;if(!(v>0)){say("uMsg","أدخل رقماً صحيحاً.",1);return}
  $("saveUsd").disabled=true;say("uMsg","جارٍ الحفظ...");
  try{const r=await getFile("rates.json");let j={};try{j=JSON.parse(r.text)}catch(e){}
    j.usd_syp=v;j.updated=new Date().toISOString();delete j.note;
    await putFile("rates.json",JSON.stringify(j),"سعر الدولار "+v);
    $("curUsd").textContent=v;$("curAt").textContent=new Date(j.updated).toLocaleString("ar-SY");say("uMsg","تم الحفظ ✓ يظهر على الموقع خلال دقيقة أو دقيقتين.")}
  catch(e){say("uMsg","تعذّر الحفظ، تحقق من الاتصال وصلاحية الرمز.",1)}
  $("saveUsd").disabled=false}
function render(){
  const ul=$("list");ul.innerHTML="";$("empty").hidden=items.length>0;
  items.forEach(it=>{const li=document.createElement("li");
    let im;if(it.img){im=document.createElement("img");im.src="./"+it.img+"?v="+(it.v||0);im.alt=""}else{im=document.createElement("div");im.className="ph"}
    const t=document.createElement("div");t.className="t";
    const b=document.createElement("b");b.textContent=it.name;const s=document.createElement("span");
    s.textContent=it.cat+" · عيار "+it.k+" · "+it.w+" غ"+(it.m?" · مصنعية "+ar(it.m):"");
    t.append(b,s);if(!it.a){const o=document.createElement("span");o.className="off";o.textContent=" · غير متوفرة";t.appendChild(o)}
    const e=document.createElement("button");e.textContent="تعديل";e.onclick=()=>openForm(it);
    const d=document.createElement("button");d.textContent="حذف";d.className="del";d.onclick=()=>del(it);
    li.append(im,t,e,d);ul.appendChild(li)})}
function openForm(it){editing=it||null;$("f").hidden=false;$("fTitle").textContent=it?"تعديل القطعة":"قطعة جديدة";
  $("fn").value=it?it.name:"";$("fc").value=it?it.cat:CATS[0];$("fk").value=it?it.k:21;$("fw").value=it?it.w:"";$("fm").value=it?it.m||0:0;$("fa").checked=it?!!it.a:true;$("fi").value="";say("fMsg","");$("f").scrollIntoView({behavior:"smooth"})}
function resize(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const M=800,k=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.82).split(",")[1])};im.onerror=no;im.src=u})}
async function saveItem(){
  const name=$("fn").value.trim(),w=+$("fw").value;if(!name||!(w>0)){say("fMsg","اكتب الاسم والوزن.",1);return}
  $("fs").disabled=true;say("fMsg","جارٍ الحفظ...");
  try{const it=editing||{id:"i"+Date.now().toString(36)};
    Object.assign(it,{name,cat:$("fc").value,k:+$("fk").value,w,m:+$("fm").value||0,a:$("fa").checked});
    const f=$("fi").files[0];if(f){const data=await resize(f);await putFile("images/"+it.id+".jpg",data,"صورة "+name,true);it.img="images/"+it.id+".jpg";it.v=Date.now()}
    const r=await getFile("items.json");let cur=[];try{cur=JSON.parse(r.text)}catch(e){}
    const i=cur.findIndex(x=>x.id===it.id);if(i>=0)cur[i]=it;else cur.unshift(it);
    await putFile("items.json",JSON.stringify(cur,null,1),"قطعة: "+name);items=cur;render();$("f").hidden=true;editing=null;say("uMsg","")}
  catch(e){say("fMsg","تعذّر الحفظ، حاول مرة أخرى.",1)}
  $("fs").disabled=false}
async function del(it){
  if(!confirm("حذف \""+it.name+"\" ؟"))return;
  try{const r=await getFile("items.json");let cur=JSON.parse(r.text).filter(x=>x.id!==it.id);await putFile("items.json",JSON.stringify(cur,null,1),"حذف: "+it.name);items=cur;render()}catch(e){alert("تعذّر الحذف")}}
$("go").onclick=login;$("tok").addEventListener("keydown",e=>{if(e.key==="Enter")login()});
$("saveUsd").onclick=saveUsd;$("add").onclick=()=>openForm(null);$("fs").onclick=saveItem;$("fc2").onclick=()=>{$("f").hidden=true};
$("out").onclick=()=>{clear();tok="";location.reload()};
const t0=st("dt");if(t0){tok=t0;gh("https://api.github.com/repos/"+OWNER+"/"+REPO).then(r=>r.ok?start():clear()).catch(()=>{})}
})();
