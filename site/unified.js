(()=>{
 if(typeof MutationObserver==='undefined')return;
 const version='20261027-architecture',esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const descriptions={criminalgeneral:'犯罪成立 · 違法與罪責',civilgeneral:'法律行為 · 意思表示',constitution:'基本權 · 權力分立',crime:'個別犯罪 · 要件辨析',family:'婚姻 · 親子與財產',debt:'契約 · 給付與責任',property:'所有權 · 物權變動',admin:'行政行為 · 權利救濟',tax:'租稅法定 · 納稅保障'};
 const legacyNames=[['criminalgeneral','刑法總則'],['civilgeneral','民法總則'],['constitution','憲法'],['crime','刑法分則'],['family','親屬法'],['debt','債權'],['property','物權'],['admin','行政法'],['tax','租稅法']];
 const names=(window.LEX_COURSE_CATALOG?.courses||legacyNames.map(([id,name])=>({id,name,description:descriptions[id],reading:'essentials.html?subject='+id}))).map(c=>[c.id,c.name,c.reading,c.description]);
 function surface(){
  const rootPrefix=location.pathname.includes('/class-notes/')?'../':'';const brand=document.querySelector('.brand,.sidebar-brand');if(brand){brand.classList.add('sidebar-brand');brand.innerHTML='<b>AU Law</b><span>法律與閱讀</span>';}
  document.querySelectorAll('main>footer').forEach(f=>f.innerHTML=`<span>AU Law · 閱讀、理解、練習。</span><a href="${rootPrefix}coverage.html?v=${version}">資料來源</a><a href="${rootPrefix}settings.html?v=${version}">資料與備份</a>`);
  const mainApp=document.getElementById('mainNav');
  if(!mainApp){try{const pref=JSON.parse(localStorage.getItem('larry-law-midterm-v1')||'{}');document.body.classList.toggle('dark',pref.dark===true);}catch{}}
  if(mainApp&&typeof page!=='undefined'&&page==='dashboard'&&!query){
   document.getElementById('crumb').textContent='我的學習';
   document.getElementById('title').textContent='學習總覽';
   document.getElementById('intro').textContent='查看進度或接續練習。公告與行事曆請由「首頁」進入。';
  }
 }
 const main=document.querySelector('main');if(main){const tools=document.createElement('div');tools.className='page-reading-tools';const focus=document.createElement('button');focus.className='focus-toggle';focus.type='button';focus.textContent='專注模式';focus.setAttribute('aria-pressed','false');focus.onclick=()=>{const active=document.body.classList.toggle('focus-reading');focus.textContent=active?'離開專注模式':'專注模式';focus.setAttribute('aria-pressed',String(active));};tools.append(focus);main.prepend(tools);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('focus-reading'))focus.click();});}
 if(document.getElementById('mainNav')&&typeof render==='function'){const previous=render;render=function(){previous();surface();};}
 document.addEventListener('submit',e=>{if(e.target.id==='homeSearch'){e.preventDefault();location.href='search-preview.html?q='+encodeURIComponent(document.getElementById('homeSearchQuery').value.trim());}});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.target.closest('input,textarea,[contenteditable=true]')){e.preventDefault();const input=document.getElementById('homeSearchQuery')||document.getElementById('discoverQuery');if(input)input.focus();else location.href=(location.pathname.includes('/class-notes/')?'../':'')+'search-preview.html';}});
 surface();
})();
