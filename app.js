const $ = s => document.querySelector(s);
const days = [{id:"sat",n:"ش",name:"شنبه"},{id:"sun",n:"ی",name:"یکشنبه"},{id:"mon",n:"د",name:"دوشنبه"},{id:"tue",n:"س",name:"سه‌شنبه"},{id:"wed",n:"چ",name:"چهارشنبه"},{id:"thu",n:"پ",name:"پنجشنبه"},{id:"fri",n:"ج",name:"جمعه"}];
const key="daneshyar-v1";
let data=JSON.parse(localStorage.getItem(key)||'{"classes":[],"sites":[],"referrals":[]}');
let selectedDay=days[(new Date().getDay()+1)%7].id;
const fa = n => String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
function save(){localStorage.setItem(key,JSON.stringify(data));render()}
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function render(){
  $("#weekStrip").innerHTML=days.map(d=>`<button class="day ${d.id===selectedDay?"selected":""}" data-day="${d.id}">${d.n}<b>${d.name.slice(0,2)}</b></button>`).join("");
  const list=data.classes.filter(c=>c.day===selectedDay).sort((a,b)=>a.time.localeCompare(b.time));
  $("#classList").innerHTML=list.length?list.map(c=>`<article class="class-card"><div class="class-main"><span class="time-pill">${c.time}</span><div><strong>${esc(c.title)}</strong><small>${days.find(d=>d.id===c.day).name}${c.date?" · "+c.date:""}</small></div></div><button class="text-btn" data-delete-class="${c.id}">حذف</button></article>`).join(""):`<div class="empty">برای این روز کلاسی ثبت نشده است.</div>`;
  $("#siteList").innerHTML=data.sites.length?data.sites.map(s=>`<article class="site-card"><div class="site-icon">◎</div><div class="site-info"><strong>${esc(s.name)}</strong><small>${esc(s.url)}</small></div><div class="site-actions"><button data-open-site="${s.id}">ورود</button><button class="remove" data-delete-site="${s.id}">×</button></div></article>`).join(""):`<div class="empty">هنوز سامانه‌ای اضافه نکرده‌ای.</div>`;
  $("#todayCount").textContent=fa(data.classes.filter(c=>c.day===selectedDay).length);$("#siteCount").textContent=fa(data.sites.length);
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
document.addEventListener("click",e=>{
  const day=e.target.closest("[data-day]");if(day){selectedDay=day.dataset.day;render()}
  const open=e.target.closest("[data-open]");if(open)$("#"+open.dataset.open).showModal();
  const dc=e.target.closest("[data-delete-class]");if(dc){data.classes=data.classes.filter(x=>x.id!==dc.dataset.deleteClass);save();toast("کلاس حذف شد")}
  const ds=e.target.closest("[data-delete-site]");if(ds){data.sites=data.sites.filter(x=>x.id!==ds.dataset.deleteSite);save();toast("سامانه حذف شد")}
  const os=e.target.closest("[data-open-site]");if(os){const s=data.sites.find(x=>x.id===os.dataset.openSite);if(s)window.open(s.url,"_blank","noopener,noreferrer")}
  if(e.target.classList.contains("close"))e.target.closest("dialog").close();
});
$("#scheduleForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);data.classes.push({id:crypto.randomUUID(),title:f.get("title"),day:f.get("day"),time:f.get("time"),date:f.get("date"),url:f.get("url")});selectedDay=f.get("day");save();$("#scheduleModal").close();e.target.reset();toast("کلاس ذخیره شد")});
$("#siteForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);let url=f.get("url").trim();if(!/^https?:\/\//i.test(url)){toast("آدرس باید با https:// یا http:// شروع شود");return}data.sites.push({id:crypto.randomUUID(),name:f.get("name"),url});save();$("#siteModal").close();e.target.reset();toast("سامانه ذخیره شد")});
$("#settingsBtn").onclick=()=>$("#settingsModal").showModal();$("#profileBtn").onclick=()=>$("#profileModal").showModal();
$("#phoneBtn").onclick=()=>toast("اتصال پیامک در مرحله راه‌اندازی سرور فعال می‌شود.");
$("#redeemBtn").onclick=()=>{const code=$("#refCode").value.trim();if(!code){toast("کد معرف را وارد کن");return}toast("اعتبارسنجی کد معرف پس از اتصال سرور فعال می‌شود.");};
$("#clearBtn").onclick=()=>{if(confirm("تمام کلاس‌ها و سامانه‌های ذخیره‌شده از این دستگاه پاک شوند؟")){data={classes:[],sites:[],referrals:[]};save();$("#settingsModal").close();toast("اطلاعات محلی پاک شد")}};
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));
render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
