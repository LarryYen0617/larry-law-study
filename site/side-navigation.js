/* Shared, data-driven navigation. All destinations stay within this site. */
(()=>{
 const version='20261027-architecture',subjects=['crime','family','debt','property','admin','tax','criminalgeneral','civilgeneral','constitution'];
 const groups=[
 ['主要功能',[['home','首頁','index.html',''],['search','搜尋','search-preview.html',''],['courses','課程內容與重點','courses.html',''],['questions','模擬試題','questions.html?view=choice',''],['reading','閱讀','reading.html','']]],
 ['課程資源',[['notes','筆記與法條','essentials.html',''],['english','法學英文','legal-english.html',''],['science','光電科技','photonics.html','']]],
 ['練習與閱讀',[['exams','考試資料','exams.html',''],['saved','收藏與複習','discover.html','#view=saved'],['daily','每日導讀','workspace.html','#/daily'],['novel','小說','novel.html','']]],
 ['個人工具',[['progress','學習進度','workspace.html','progress'],['materials','個人教材','workspace.html','materials'],['coverage','來源與校訂','coverage.html',''],['official','官方法源','study-toolkit.html','#sources'],['settings','備份與設定','settings.html','']]]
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
  return `<div class="side-intro"><span>YOUR WORKSPACE</span><p>研習工作室</p></div>${last?`<a class="sidebar-resume" href="${esc(last)}"><small>接續上次閱讀 →</small><span>${esc(ctx.last.title||'我的重點筆記')}</span></a>`:''}${groups.map(([label,items])=>`<section class="sidebar-group"><h2>${label}</h2>${items.map(([id,label,file,target])=>`<a class="sidebar-link" data-nav-id="${id}" href="${esc(destination(file,target,ctx.subject,ctx.file))}" ${ctx.active===id?'aria-current="page"':''}><span class="sidebar-marker" aria-hidden="true"></span>${label}</a>`).join('')}</section>`).join('')}<p class="sidebar-local">個人筆記與紀錄保存在此瀏覽器<br>換裝置前請先備份。</p>`;
 }
 window.LEX_NAVIGATION={groups,destination,resume,markup,version};
})();
