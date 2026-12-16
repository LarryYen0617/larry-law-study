(()=>{
'use strict';
const $=s=>document.querySelector(s),make=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
const {entries,subjects,resources}=window.AU_NOTES, groups={all:'全部',recent:'課堂補充',guide:'講義',chapter:'九科章節',analysis:'題目解析'}, input=$('input'),select=$('select'),list=$('#list'),more=$('#more'),params=new URLSearchParams(location.search);
const names=Object.fromEntries(Object.entries(subjects).map(([k,v])=>[v,k]));names['債編總論']='debt';
for(const [k,v] of Object.entries(subjects))select.add(new Option(v,k));
entries.unshift({id:'life-review',subject:'crime',title:'生命法益｜殺人故意與死亡後行為',law:'271,277,247',points:['先畫時間軸，標出行為、死亡與後續處置。爭點是行為當時對死亡結果的認識與意欲。','分別列出支持與反對殺人故意的事實。若僅能證明傷害故意，另檢查死亡結果的因果關係、客觀歸責及預見可能性。','死亡結果不能單獨證明殺人故意。另就死亡後的行為檢查第 247 條，避免把事後反應直接當成先前犯意。']});
const all=entries.map(n=>({...n,group:n.href?'guide':'recent'}));
resources.forEach((r,i)=>all.push({...r,id:'resource-'+i,group:'guide',subject:['','admin','admin','admin','admin','crime','crime','family','','legalenglish','property',''][i],points:[]}));
for(const s of window.LEX_PERSONAL_NOTES.subjects)for(const c of s.chapters)all.push({group:'chapter',id:c.id,title:c.title,subject:s.id,points:[c.focus,c.trap].filter(Boolean),keywords:c.text||'',href:'../essentials.html?subject='+s.id+'#'+c.id});
for(const n of window.LEX_ANALYSIS_NOTES)if(n.points?.length)all.push({group:'analysis',id:n.id,title:n.topic,subject:names[n.subject]||n.canonicalSubject,points:n.points,trap:n.trap,archive:n.archive});
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/刑總/g,'刑法總則').replace(/刑分/g,'刑法分則').replace(/民總/g,'民法總則').replace(/債總/g,'債權');
for(const n of all)n.search=norm([subjects[n.subject],n.title,n.law,n.keywords,...n.points,n.trap].join(' '));
let group=Object.hasOwn(groups,params.get('group'))?params.get('group'):'all',limit=20;
input.value=params.get('q')||'';select.value=Object.hasOwn(subjects,params.get('subject'))?params.get('subject'):'';
const counts=k=>all.filter(n=>n.group===k).length;
$('#counts').textContent=counts('recent')+' 則課堂補充　·　'+counts('guide')+' 份講義與索引　·　'+counts('chapter')+' 章筆記　·　'+counts('analysis').toLocaleString('en-US')+' 則解析';
const codes={criminalgeneral:'C0000001',crime:'C0000001',admin:'A0030055',tax:'G0340001',constitution:'A0000001'};
function card(n,open){
 const a=make('article'),d=make('details'),s=make('summary'),box=make('div');a.id=n.id;d.open=open;box.className='text';
 s.append(make('small',[(subjects[n.subject]||'綜合'),groups[n.group],n.archive?'歷次整理':''].filter(Boolean).join('　／　')),make('span',n.title));
 if(n.group!=='guide'&&n.points.length){
 const toggle=make('button','遮住筆記');toggle.type='button';toggle.onclick=()=>{toggle.textContent=box.classList.toggle('quiz')?'顯示筆記':'遮住筆記'};box.append(toggle);
 const points=n.points.filter(Boolean),last=points.length>2&&!n.trap?points.pop():n.trap;
 points.forEach((t,i)=>{const row=make('p');row.className='cue';row.append(make('b',i===0?'核心爭點是什麼？':n.group==='chapter'?'哪裡容易混淆？':i===1?'如何辨析與適用？':'還有哪些要件？'),make('span',t));box.append(row)});
 const recap=make('p');recap.className='recap';recap.append(make('b','摘要與自測'),make('span',last||String(points[0]).split('。')[0]+'。'));box.append(recap)
 }
 if(n.href){const link=make('a','開啟完整教材 →');link.href=n.href;box.append(link)}
 if(n.law)for(const num of n.law.split(',')){const l=make('a',(n.subject==='constitution'?'憲法':n.subject==='tax'?'稅捐稽徵法':n.subject==='admin'?'行政程序法':codes[n.subject]?'刑法':'民法')+' §'+num);l.href='https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+(codes[n.subject]||'B0000001')+'&flno='+num;box.append(l)}
 d.append(s,box);a.append(d);return a;
}
const buttons={};for(const [k,v] of Object.entries(groups)){const b=make('button',v);b.onclick=()=>{group=k;refresh()};buttons[k]=b;$('#tabs').append(b)}
function draw(target=''){
 for(const k in buttons)buttons[k].setAttribute('aria-pressed',String(group===k));
 const tokens=norm(input.value.trim()).split(/\s+/),hits=all.filter(n=>(group==='all'||n.group===group)&&(!select.value||n.subject===select.value)&&tokens.every(t=>n.search.includes(t)));
 const chosen=hits.find(n=>n.id===target);if(chosen)hits.unshift(...hits.splice(hits.indexOf(chosen),1));
 list.replaceChildren(...hits.slice(0,limit).map(n=>card(n,n===chosen)));more.hidden=hits.length<=limit;
 $('#status').textContent=hits.length?'找到 '+hits.length+' 筆，顯示 '+Math.min(limit,hits.length)+' 筆':'沒有符合的筆記，請試試其他關鍵字。';
}
function refresh(){limit=20;const p=new URLSearchParams();if(input.value)p.set('q',input.value);if(select.value)p.set('subject',select.value);if(group!=='all')p.set('group',group);history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));draw()}
input.oninput=select.onchange=refresh;$('form').onsubmit=e=>e.preventDefault();$('form').onreset=e=>{e.preventDefault();input.value=select.value='';group='all';refresh()};more.onclick=()=>{limit+=30;draw()};draw(location.hash.slice(1));
})();