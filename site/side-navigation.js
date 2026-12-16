/* Shared, data-driven navigation. All destinations stay within this site. */
(()=>{
 const version='20261027-architecture',subjects=['crime','family','debt','property','admin','tax','criminalgeneral','civilgeneral','constitution'];
 const groups=[
 ['課程與講義',[['courses','課程內容與重點','courses.html',''],['guide','講義與索引','class-notes/au-law.html?group=guide',''],['science','光電科技','photonics.html','']]],
 ['筆記與法源',[['au-notes','重點筆記','class-notes/au-law.html',''],['notes','筆記與法條','essentials.html',''],['official','官方法源','study-toolkit.html','#sources']]],
 ['考試練習',[['exams','考試資料','exams.html',''],['questions','選擇題','questions.html?view=choice',''],['essay','申論題','questions.html?view=essay',''],['wrong','錯題','questions.html?view=wrong','']]],
 ['晨報與閱讀',[['daily','每日導讀','workspace.html','#/daily'],['reading','閱讀','reading.html',''],['novel','小說','novel.html',''],]],['語言學習',[['german','德文學習','deutsch.html',''],['english','法學英文','legal-english.html','']]],
 ['個人服務',[['progress','學習進度','workspace.html','progress'],['saved','收藏與複習','discover.html','#view=saved'],['admin','管理中心','admin-center.html',''],['search','搜尋','search-preview.html',''],['home','首頁','index.html','']]]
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
  return `<div class="side-intro"><a href="${esc(destination('index.html','#announcements'))}">最新公告</a>　<a href="${esc(destination('index.html','#calendar'))}">行事曆</a></div>${last?`<a class="sidebar-resume" href="${esc(last)}"><small>接續上次閱讀 →</small><span>${esc(ctx.last.title||'我的重點筆記')}</span></a>`:''}${groups.map(([label,items])=>`<section class="sidebar-group"><h2>${label}</h2>${items.map(([id,label,file,target])=>`<a class="sidebar-link" data-nav-id="${id}" href="${esc(destination(file,target,ctx.subject,ctx.file))}" ${ctx.active===id?'aria-current="page"':''}><span class="sidebar-marker" aria-hidden="true"></span>${label}</a>`).join('')}</section>`).join('')}<a class="sidebar-link" href="${esc(destination('settings.html',''))}">資料與備份</a>`;
 }
 window.LEX_NAVIGATION={groups,destination,resume,markup,version};
})();
