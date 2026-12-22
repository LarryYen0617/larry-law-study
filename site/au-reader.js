(()=>{
'use strict';
const $=s=>document.querySelector(s),make=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
const {entries,subjects,resources}=window.AU_NOTES, groups={all:'全部',recent:'康乃爾筆記',guide:'講義',chapter:'九科章節',analysis:'題目解析'}, input=$('#find'),select=$('#course'),list=$('#list'),more=$('#more'),params=new URLSearchParams(location.search);
const names=Object.fromEntries(Object.entries(subjects).map(([k,v])=>[v,k]));names['債編總論']='debt';
for(const [k,v] of Object.entries(subjects))select.add(new Option(v,k));
const all=entries.map(n=>({...n,group:n.href?'guide':'recent'}));
resources.forEach((r,i)=>r.href!=='../courses.html'&&all.push({...r,id:'resource-'+i,group:'guide',subject:['','admin','admin','admin','admin','crime','crime','family','','legalenglish','property',''][i],points:[]}));
const chapters=window.LEX_PERSONAL_NOTES.subjects.flatMap(s=>s.chapters.map(c=>({group:'chapter',id:c.id,title:c.title,subject:s.id,points:[c.focus,c.trap],keywords:c.text||'',body:c.text,source:c.source,href:'../essentials.html?subject='+s.id+'#'+c.id})));
all.push(...chapters);
const {visible,aliases}=window.AU_NOTE_DEDUP.splitAnalysis(chapters,window.LEX_ANALYSIS_NOTES);
for(const n of visible)all.push({group:'analysis',id:n.id,title:n.topic,subject:names[n.subject]||n.canonicalSubject,points:n.points||[],trap:n.trap,table:n.table,source:n.source,sources:n.sources,archive:n.archive});
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/刑總/g,'刑法總則').replace(/刑分/g,'刑法分則').replace(/民總/g,'民法總則').replace(/債總/g,'債權');
for(const n of all)n.search=norm([subjects[n.subject],n.title,n.question,n.law,n.keywords,...(n.original||[]),...n.points,n.trap,n.table?.headers?.join(' '),n.table?.rows?.flat().join(' ')].join(' '));
const codes={criminalgeneral:'C0000001',crime:'C0000001',admin:'A0030055',tax:'G0340001',constitution:'A0000001'};
let state=new URLSearchParams(location.search);const pool=$('#pool'),page=$('#page');
let limit=30;
function link(t,url){const a=make('a',t);a.href=url;return a}
function address(changes,hash=''){
 const u=new URL(location.href);u.hash=hash;
 for(const [k,v] of Object.entries(changes))if(v)u.searchParams.set(k,v);else u.searchParams.delete(k);
 return u.href
}
function showArticle(n){
 pool.hidden=true;page.hidden=false;page.replaceChildren();
 const back=link('← '+(subjects[n.subject]||'全部筆記'),address({subject:state.get('subject')||n.subject,group:state.get('group')||n.group}));
 if(history.state?.fromList){back.textContent='← 返回目錄';back.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();history.back()}}}
 page.append(back,make('h1',n.title));document.title=n.title+'｜AU Law';
 const paper=make('article');page.append(paper);
 function row(label,value){
 if(!value)return;const section=make('section');section.append(make('h2',label),make('p',value));paper.append(section)
 }
 if(n.question){
 row('案例',n.question);
 const test=make('button','先自測');test.type='button';test.setAttribute('aria-pressed','false');
 test.onclick=()=>{const hide=paper.classList.toggle('test');test.textContent=hide?'查看解析':'先自測';test.setAttribute('aria-pressed',String(hide))};paper.append(test);
 row('涵攝',n.points[0]);row('結論',n.points[1]);
  }else if(n.group==='chapter'){
  row('核心觀念',n.points[0]);const lines=(n.body||'').split('\n');
  if(lines[0]?.trim()==='- '+n.points[0])lines.shift();
  const body=lines.join('\n').trim();if(body&&body!==n.points[0])row('章節內容',body);row('易錯處',n.points[1]);
 }else{
  if(n.table){
   const wrap=make('div');wrap.className='table-scroll';const table=make('table'),thead=make('thead'),head=make('tr'),tbody=make('tbody');
   n.table.headers.forEach(v=>{const th=make('th',v);th.scope='col';head.append(th)});thead.append(head);
   n.table.rows.forEach(values=>{const tr=make('tr');values.forEach((v,i)=>{const cell=make(i?'td':'th',v);if(!i)cell.scope='row';tr.append(cell)});tbody.append(tr)});
   table.append(thead,tbody);wrap.append(table);paper.append(wrap);
  }else n.points.forEach((t,i)=>row('解析 '+(i+1),t));
  row('易錯處',n.trap);
 }
 if(n.original?.length){const ref=make('details');ref.append(make('summary','原課堂整理'));for(const t of n.original)ref.append(make('p',t));paper.append(ref)}
 if(n.law){const refs=make('div');refs.className='refs';for(const num of n.law.split(',')){
 const law=({constitution:'憲法',tax:'稅捐稽徵法',admin:'行政程序法'})[n.subject]||(codes[n.subject]?'刑法':'民法');
 const a=link(law+' §'+num,'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+(codes[n.subject]||'B0000001')+'&flno='+num);a.target='_blank';a.rel='noopener';refs.append(a)}paper.append(refs)}
 if(n.source){const source=make('p','整理依據：'+n.source);source.className='source-note';paper.append(source)}
 if(n.sources?.length){const refs=make('div');refs.className='refs';for(const r of n.sources){try{const u=new URL(r.url);if(u.protocol!=='https:'||!u.hostname.endsWith('.gov.tw'))continue;const a=link(r.title||r.label||'官方資料',u.href);a.target='_blank';a.rel='noopener noreferrer';refs.append(a)}catch{}}if(refs.children.length)paper.append(refs)}
 if(n.href)page.append(link('開啟完整教材',n.href));
}
function view(){
 state=new URLSearchParams(location.search);
 let hash='';try{hash=decodeURIComponent(location.hash.slice(1))}catch{}
 const canonical=aliases.get(hash);
 if(canonical){history.replaceState(history.state,'',address({},canonical));hash=canonical}
 const target=all.find(n=>n.id===hash);
 if(target){showArticle(target);return}
 document.title='重點筆記｜AU Law';pool.hidden=false;page.hidden=true;
 const group=state.get('group')||'all',subject=state.get('subject')||'',query=state.get('q')||'';
 input.value=query;select.value=subject;
 const tokens=norm(query.trim()).split(/\s+/);
 const hits=all.filter(n=>(group==='all'||group===n.group)&&(!subject||subject===n.subject)&&tokens.every(t=>n.search.includes(t)));
 const shelf=!subject&&!query;
 list.replaceChildren();list.className=shelf?'shelf':'topics';more.hidden=shelf||hits.length<=limit;
 $('#tabs').replaceChildren();
 for(const [id,label] of Object.entries(groups)){
 const a=link(label,address({group:id}));if(group===id)a.setAttribute('aria-current','page');$('#tabs').append(a)}
 $('#status').textContent=hits.length?(subject?subjects[subject]+' · ':'')+hits.length+' 篇':group==='analysis'&&subject&&!query?'本科暫無獨立題目解析；已整併的內容請到章節筆記閱讀。':'查無符合的筆記';
 if(shelf){
 for(const [id,label] of Object.entries(subjects)){
 const rows=hits.filter(n=>n.subject===id);if(!rows.length)continue;
 const a=link('',address({subject:id}));a.append(make('strong',label),make('small',rows.length+' 篇'));list.append(a)}
 for(const n of hits.filter(n=>!subjects[n.subject]))list.append(link(n.title,n.href||address({},n.id)))
 }else for(const n of hits.slice(0,limit)){
 const a=link('',n.group==='guide'&&n.href?n.href:address({},n.id));
 a.append(make('small',groups[n.group]+' · '+(subjects[n.subject]||'綜合')),make('strong',n.title));
 if(n.group!=='guide')a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();history.replaceState({y:scrollY},'',location.href);history.pushState({fromList:true},'',a.href);showArticle(n);scrollTo(0,0);page.focus({preventScroll:true})};
 list.append(a)
 }
}
input.oninput=()=>{if(input.value)state.set('q',input.value);else state.delete('q');history.replaceState(null,'',address({q:input.value}));limit=30;view()};
select.onchange=()=>location.assign(address({subject:select.value}));
$('#finder').onsubmit=e=>e.preventDefault();
more.onclick=()=>{limit+=30;view()};
window.addEventListener('popstate',()=>{view();if(history.state?.y!=null)scrollTo(0,history.state.y)});
window.addEventListener('hashchange',view);view();
})();