/* Shared, data-driven navigation. All destinations stay within this site. */
(()=>{
 const version='20261027-architecture',subjects=['crime','family','debt','property','admin','tax','criminalgeneral','civilgeneral','constitution'];
 const groups=[
 [
  "課程",
  [
   [
    "courses",
    "課程目錄",
    "courses.html",
    ""
   ],
   [
    "guide",
    "教材講義",
    "class-notes/au-law.html?group=guide",
    ""
   ],
   [
    "science",
    "光電科技",
    "photonics.html",
    ""
   ]
  ]
 ],
 [
  "筆記",
  [
   [
    "au-notes",
    "重點筆記",
    "class-notes/au-law.html",
    ""
   ],
   [
    "notes",
    "章節筆記",
    "class-notes/au-law.html?group=chapter",
    ""
   ],
   [
    "official",
    "法源查詢",
    "study-toolkit.html",
    "#sources"
   ]
  ]
 ],
 [
  "考試",
  [
   [
    "exams",
    "歷屆試題",
    "exams.html",
    ""
   ],
   [
    "questions",
    "選擇題",
    "questions.html?view=choice",
    ""
   ],
   [
    "essay",
    "申論題",
    "questions.html?view=essay",
    ""
   ],
   [
    "wrong",
    "錯題",
    "questions.html?view=wrong",
    ""
   ]
  ]
 ],
 [
  "閱讀",
  [
   [
    "daily",
    "每日晨報",
    "workspace.html",
    "#/daily"
   ],
   [
    "reading",
    "閱讀書房",
    "reading.html",
    ""
   ],
   [
    "novel",
    "諸天萬界",
    "novel.html",
    ""
   ]
  ]
 ],
 [
  "語言",
  [
   [
    "english",
    "法學英文",
    "legal-english.html",
    ""
   ],
   [
    "german",
    "德文",
    "deutsch.html",
    ""
   ]
  ]
 ],
 [
  "個人",
  [
   [
    "progress",
    "學習進度",
    "workspace.html",
    "progress"
   ],
   [
    "saved",
    "收藏",
    "discover.html",
    "#view=saved"
   ],
   [
    "due",
    "今日複習",
    "discover.html",
    "#view=due"
   ],
   [
    "backup",
    "資料備份",
    "settings.html",
    ""
   ],
   [
    "admin",
    "管理中心",
    "admin-center.html",
    ""
   ]
  ]
 ]
];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function destination(file,target,subject='crime',current=''){
  const id=subjects.includes(subject)?subject:'crime';let hash=target;
  if(target&&!target.startsWith('#'))hash=`#/${id}/${target}/0`;
  const prefix=typeof location!=='undefined'&&/\/class-notes\//.test(location.pathname||'')?'../':'';return prefix+(file==='index.html'&&current==='index.html'?'':`${file}${file.includes("?")?"&":"?"}v=${version}`)+hash;
 }
 function resume(last){const prefix=typeof location!=='undefined'&&/\/class-notes\//.test(location.pathname||'')?'../':'';return last&&subjects.includes(last.subject)&&/^personal-[a-z0-9-]+$/.test(last.chapter)?`${prefix}essentials.html?v=${version}&subject=${last.subject}#${last.chapter}`:null;}
 function markup(ctx={}){
  const last=resume(ctx.last);
  return `<div class="side-intro"><a href="${esc(destination('index.html','#announcements'))}">最新公告</a>　<a href="${esc(destination('index.html','#calendar'))}">行事曆</a></div>${last?`<a class="sidebar-resume" href="${esc(last)}"><small>接續上次閱讀 →</small><span>${esc(ctx.last.title||'我的重點筆記')}</span></a>`:''}${groups.map(([label,items])=>`<section class="sidebar-group"><h2>${label}</h2>${items.map(([id,label,file,target])=>`<a class="sidebar-link" data-nav-id="${id}" href="${esc(destination(file,target,ctx.subject,ctx.file))}" ${ctx.active===id?'aria-current="page"':''}><span class="sidebar-marker" aria-hidden="true"></span>${label}</a>`).join('')}</section>`).join('')}`;
 }
 window.LEX_NAVIGATION={groups,destination,resume,markup,version};
})();

(()=>{
 if(typeof document==='undefined'||!document.body||window.self!==window.top||document.getElementById('auShell'))return;
 const home=!!document.getElementById('browse'),prefix=location.pathname.includes('/class-notes/')?'../':'';
 const root=document.createElement('div');root.id='auShell';
 const siteBase=new URL(prefix+'./',location.href);
 const normalizeLink=a=>{
  const url=new URL(a.href,location.href);
  const base=url.hostname==='larryyen0617.github.io'?'/larry-law-study/':url.hostname==='larry-law-study.onrender.com'?'/':null;
  if(!base||!url.pathname.startsWith(base))return;
  const path=url.pathname.slice(base.length).replace(/^\/+/, '')||'index.html';
  const local=new URL('./'+path+url.search+url.hash,siteBase);
  if(local.origin===siteBase.origin&&local.pathname.startsWith(siteBase.pathname)&&local.href!==url.href)a.href=local.href;
 };
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&!a.hasAttribute('download'))normalizeLink(a)},true);
 document.addEventListener('auxclick',e=>{const a=e.target.closest('a[href]');if(a)normalizeLink(a)},true);
 
 const style=document.createElement('style');
 style.textContent=`
 @media(prefers-reduced-motion:no-preference){#page:not([hidden]),#pool:not([hidden]),#auShell dialog[open]{animation:auAppear .14s ease-out}@keyframes auAppear{from{opacity:.65}to{opacity:1}}}
 @media(prefers-reduced-motion:reduce){::view-transition-group(root){animation:none}}
 #auShell{font:16px/1.55 system-ui;color:#103c37;box-sizing:border-box}
 #auShell .auBar{background:#073e39;color:white;display:flex;align-items:center;gap:18px;padding:14px max(14px,calc((100vw - 1120px)/2));flex-wrap:wrap}
 #auShell a,#auShell button{font:inherit;color:inherit;text-decoration:none;letter-spacing:normal;cursor:pointer;background:none;border:0;padding:6px 0;margin:0;border-radius:0;box-shadow:none;width:auto}
 #auShell .auBar a:first-child{font:bold 24px Georgia,serif;margin-right:auto;color:white}
 #auShell a:hover,#auShell button:hover{text-decoration:underline}
 #auShell dialog{margin:auto;position:fixed;inset:0;box-sizing:border-box;width:min(820px,94vw);max-height:82dvh;padding:20px;background:#fff;color:#153c36;border:0;border-top:4px solid #bd9855;border-radius:10px;overscroll-behavior:contain}
 #auShell dialog::backdrop{background:#031e1c99}
 #auShell .auMenu{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
 #auShell .auMenu a{display:block;line-height:1.6}
 #auShell .auTitle{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
 #auShell strong{display:block;color:#75541d;border-bottom:1px solid #d3dfdc;padding-bottom:6px}
 body:has(#auShell dialog[open]){overflow:hidden}
 body:has(#auShell)>.lex-app-tabs,body:has(#auShell)>.site-sidebar{display:none!important}
 body.auWorkspace>aside{display:none!important}body.auWorkspace{display:block!important;padding:0!important;margin:0!important}body.auWorkspace>.shell{margin:0!important;width:100%!important}
 @media(max-width:640px){#auShell .auMenu{grid-template-columns:1fr 1fr;gap:15px}#auShell .auBar{gap:12px;font-size:14px}#auShell .auBar .wide{display:none}}
 `;
 style.textContent+=`
 #auShell .auBar{border-bottom:3px solid #c3a161;min-height:65px;box-sizing:border-box}
 #auShell .auMenu a{padding:10px 8px;border-bottom:1px solid #e5ebe6;font-size:16px}
 #auShell .auMenu a:hover,#auShell .auMenu a[aria-current]{background:#eaf2ed;color:#073e39;text-decoration:none}
 #auShell .auTitle b{font:700 24px Georgia,"Noto Serif TC",serif}
 #auShell .auMenu strong{font-size:17px;padding-left:8px}
 #auShell .auBar [aria-current]{box-shadow:inset 0 -2px #e9cf95;color:#fff4d9}
 @media(max-width:640px){#auShell .auBar{gap:10px;padding:10px 12px;font-size:14px}#auShell .auMenu a{padding:9px 2px;font-size:15px}#auShell dialog{padding:16px}}
 `;
 document.head.append(style);
 if(!home)root.innerHTML='<div class="auBar" role="navigation" aria-label="主要導覽"><a href="'+prefix+'index.html">AU Law</a><button id="browse" type="button" aria-haspopup="dialog">分類導覽 ▾</button><a class="wide" href="'+prefix+'courses.html">課程</a><a href="'+prefix+'class-notes/au-law.html">筆記</a><a href="'+prefix+'questions.html?view=choice">考試</a><a class="wide" href="'+prefix+'reading.html">閱讀</a><a href="'+prefix+'search-preview.html">搜尋</a></div>';
 root.insertAdjacentHTML('beforeend','<dialog id="directory" aria-labelledby="dirTitle"><div class="auTitle"><b id="dirTitle">分類導覽</b><button id="closeMenu" type="button">關閉 ×</button></div><div class="auMenu"></div></dialog>');
 document.body.prepend(root);
 for(const a of root.querySelectorAll('.auBar a'))if(new URL(a.href).pathname===location.pathname)a.setAttribute('aria-current','page');
 const menu=root.querySelector('dialog'),open=document.getElementById('browse');
 for(const [title,items] of window.LEX_NAVIGATION.groups){
 const section=document.createElement('div'),heading=document.createElement('strong');heading.textContent=title;section.append(heading);
 for(const [id,label,file,hash] of items){const a=document.createElement('a');a.href=prefix+file+(hash==='progress'?'#/crime/progress/0':hash);a.textContent=label;a.dataset.navId=id;
 if(a.href===location.href)a.setAttribute('aria-current','page');a.onclick=e=>{if(a.href===location.href){e.preventDefault();menu.close()}}
 section.append(a)}
 root.querySelector('.auMenu').append(section)}
 open.onclick=()=>menu.showModal();root.querySelector('#closeMenu').onclick=()=>menu.close();
 menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.close();else if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()}});
 if(location.pathname.endsWith('/workspace.html')||document.getElementById('mainNav'))document.body.classList.add('auWorkspace');
})();