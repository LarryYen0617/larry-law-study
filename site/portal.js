(()=>{
'use strict';
const $=id=>document.getElementById(id),el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e};
const source=document.querySelector('.official').href;
const events=[
 ['2026-09-07','2026-09-14','第一學期開學及加退選'],
 ['2026-12-04','','停修申請截止'],
 ['2026-12-14','2026-12-18','新學期課程預選'],
 ['2026-12-17','','本學期休、退學申請截止'],
 ['2026-12-18','2026-12-24','第一學期期末考'],
 ['2026-12-21','','第二學期就學貸款開始辦理'],
 ['2026-12-25','','行憲紀念日放假'],
 ['2026-12-27','2027-01-09','彈性學習，依各課程大綱辦理'],
 ['2027-01-01','','開國紀念日放假'],
 ['2027-01-10','2027-02-21','寒假'],
 ['2027-01-11','','住宿生最後離宿日'],
 ['2027-01-18','','學期成績繳交截止'],
 ['2027-01-27','','寄發學期成績通知'],
 ['2027-01-31','','第一學期結束'],
 ['2027-02-12','','各學制學生繳費截止'],
 ['2027-02-22','','第二學期開學、開始上課'],
 ['2027-02-22','2027-03-02','全校加退選'],
 ['2027-03-03','2027-03-04','校際選課（外校生至本校）'],
 ['2027-04-11','2027-04-17','第二學期期中考'],
 ['2027-06-01','','休、退學申請截止'],
 ['2027-06-02','','期末考提前辦理日'],
 ['2027-06-06','2027-06-08','第二學期期末考'],
 ['2027-06-10','2027-06-12','第二學期期末考']
];
const posts=[
 ['2026-12-16','教材','生命法益｜殺人故意與死亡後行為','class-notes/au-law.html#life-review'],
 ['2026-12-16','站務','網站使用規範','portal-rules.html'],
 ['2026-12-15','教材','刑法分則｜遺棄罪與照護義務的判斷','class-notes/au-law.html#dec-1'],
 ['2026-12-15','教材','刑法總則｜三階層與第 20 至 24 條校正','class-notes/au-law.html#general-0'],
 ['2026-12-15','教材','民法與法學英文｜要約、要約引誘與契約成立','class-notes/au-law.html#dec-10'],
 ['2026-12-15','站務','學習紀錄備份','settings.html']
];
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const pad=n=>String(n).padStart(2,'0'),short=d=>d.slice(5).replace('-','/'), range=(a,b)=>short(a)+(b?'–'+short(b):'');
let [year,month]=today.split('-').map(Number),selected=today;
const menu=$('directory');
$('browse').onclick=()=>menu.showModal();
$('closeMenu').onclick=()=>menu.close();
menu.onclick=e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()}};
if(['#directory','#study','#exam','#services','#read'].includes(location.hash))menu.showModal();
$('stamp').textContent=today;
function front(data){
 const rows=(data?.news||[]).filter(n=>n.title&&/^https:\/\//i.test(n.url)).sort((a,b)=>String(b.publishedAt).localeCompare(String(a.publishedAt))).slice(0,4);
 const story=data?.editorial?.article;
 if(data?.plan?.topicTitle){let slot=$('rotation');if(!slot){slot=el('a','');slot.id='rotation';slot.href='workspace.html#/daily';$('feature').parentElement.append(slot)}slot.textContent='輪讀 · '+data.plan.topicTitle}
 if(story?.title)$('feature').textContent=story.date+' · '+story.title;
 if(!rows.length){if(data?.plan?.topicTitle){$('headline').replaceChildren(el('small','本期輪讀 · '+data.editionDate),el('h1',data.plan.topicTitle));$('briefs').textContent=data.plan.courseName;return}$('headline').replaceChildren(el('h1','每日頭條'),el('p','目前沒有可顯示的新聞。'));$('briefs').textContent='';return}
 $('briefs').replaceChildren();
 rows.forEach((n,i)=>{
 const a=el('a','');a.href=n.url;a.target='_blank';a.rel='noopener';
 const date=new Date(n.publishedAt).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'});
 a.append(el('small',n.source+' · '+date),el(i?'span':'h1',n.title));
 if(i)$('briefs').append(a);else $('headline').replaceChildren(a,el('p',String(n.excerpt||'').slice(0,115)+(n.excerpt?.length>115?'…':'')))
 })
}
front(window.LAW_DAILY_SNAPSHOT);
async function refreshNews(){try{
 const r=await fetch(location.hostname==='larry-law-study.onrender.com'?'https://larryyen0617.github.io/larry-law-study/updates/daily.json':'updates/daily.json',{cache:'no-store',credentials:'omit'});
 if(r.ok)front(await r.json())
}catch{}}
refreshNews();setInterval(refreshNews,900000);
const onDate=d=>events.filter(([a,b])=>a<=d&&d<=(b||a));
function calendar(){
 const first=year+'-'+pad(month)+'-',count=new Date(year,month,0).getDate();
 $('month').textContent=year+' 年 '+month+' 月';
 const grid=$('days');grid.replaceChildren();
 for(const x of '日一二三四五六')grid.append(el('span',x));
 for(let i=0;i<new Date(year,month-1,1).getDay();i++)grid.append(el('i',''));
 for(let n=1;n<=count;n++){
  const d=first+pad(n),btn=el('button',n),matches=onDate(d);
  btn.dataset.date=d;btn.setAttribute('aria-label',d+' '+matches.map(e=>e[2]).join('、'));
  if(d===today)btn.setAttribute('aria-current','date');
  if(matches.length)btn.className='event';
  btn.setAttribute('aria-pressed',String(selected===d));
  btn.onclick=()=>{selected=selected===d?'':d;calendar();grid.querySelector('[data-date="'+d+'"]').focus({preventScroll:true})};
  grid.append(btn);
 }
 const list=$('agenda');list.replaceChildren();
 const rows=selected?onDate(selected):events.filter(([a,b])=>a<=first+pad(count)&&(b||a)>=first+'01');
 list.append(el('b',selected?short(selected)+' 校務事項':'本月校務事項'));
 if(!rows.length)list.append(el('p','目前無收錄事項，完整日期請查閱校曆。'));
 for(const [a,b,title] of rows){const row=el('p','');row.append(el('strong',range(a,b)),title);list.append(row)}
 if(selected){let all=el('button','查看整月');all.style.cssText='text-decoration:underline;padding:6px 0;color:#17544a';all.onclick=()=>{selected='';calendar();$('month').tabIndex=-1;$('month').focus({preventScroll:true})};list.append(all)}
}
function jump(d){[year,month]=d.split('-').map(Number);selected=d;calendar()}
function shift(n){let x=new Date(year,month-1+n,1);year=x.getFullYear();month=x.getMonth()+1;selected='';calendar()}
$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);$('today').onclick=()=>jump(today);calendar();
const schoolRows=()=>events.filter(([a,b])=>(b||a)>=today).map(([a,b,t])=>[a,'校務',t+(b?'（'+range(a,b)+'）':''),'#calendar']);
function show(type){
 const school=schoolRows();
 for(const b of $('filters').children)b.setAttribute('aria-pressed',String(b.textContent===type));
 const rows=type==='全部'?[...school.slice(0,3),...posts.slice(0,3)]:type==='校務'?school.slice(0,8):posts.filter(p=>p[1]===type);
 $('news').replaceChildren();
 if(!rows.length){let l=el('a','目前沒有後續事項，請查閱校曆 ↗');l.href=source;l.target='_blank';l.rel='noopener';$('news').append(l)}
 for(const [d,k,title,url] of rows){
  const a=el('a',''),dt=el('time',short(d));a.className='notice';a.dataset.type=k;dt.dateTime=d;dt.title=d;a.href=url;
  a.append(dt,el('small',k),el('b',title),el('i',k==='校務'?'↓':'→'));
  if(k==='校務')a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;jump(d);$('calendar').tabIndex=-1;$('calendar').focus({preventScroll:true})};
  $('news').append(a)
 }
}
for(const name of ['全部','校務','教材','站務']){const b=el('button',name);b.onclick=()=>show(name);$('filters').append(b)}show('全部');
if(['larryyen0617.github.io','larry-law-study.onrender.com'].includes(location.hostname))
fetch('https://larryyen0617.github.io/larry-law-study/au-calendar.json',{cache:'no-store',credentials:'omit'}).then(r=>r.json()).then(data=>{
 for(const row of events){const pair=data[row[2]];if(Array.isArray(pair)&&pair.length===2&&pair.every((v,i)=>i&&v===''||typeof v==='string'&&v.slice(0,7)===row[0].slice(0,7)&&v.length===10&&Number.isFinite(Date.parse(v))))[row[0],row[1]]=pair}
 events.sort((a,b)=>a[0].localeCompare(b[0]));calendar();show($('filters').querySelector('[aria-pressed=true]').textContent)
}).catch(()=>{});
let promptEvent;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e});
const install=$('install');
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)install.style.display='none';
window.addEventListener('appinstalled',()=>install.style.display='none');
install.onclick=async e=>{e.preventDefault();if(promptEvent){const ev=promptEvent;promptEvent=null;try{await ev.prompt();return}catch{}}$('installHelp').showModal()};
if('serviceWorker' in navigator)navigator.serviceWorker.register('app-platform-sw.js').catch(()=>{});
})();
