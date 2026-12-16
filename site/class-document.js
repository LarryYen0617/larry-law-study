/* Reading layout and keyboard access shared by all classroom summaries. */
(() => {
  document.body.classList.add('document-page');
  const provenance = document.querySelector('main>section:first-of-type>p.source');
  if (provenance) {
    const details = document.createElement('details');
    details.className = 'document-provenance';
    const summary = document.createElement('summary');
    summary.textContent = '資料來源與整理範圍';
    provenance.before(details);
    details.append(summary, provenance);
  }
  for (const table of document.querySelectorAll('main table')) {
    const syncFocus=()=>{if(table.scrollWidth>table.clientWidth+1 && ['auto','scroll'].includes(getComputedStyle(table).overflowX))table.tabIndex=0;else table.removeAttribute('tabindex')};
    syncFocus();
    if(typeof ResizeObserver!=='undefined')new ResizeObserver(syncFocus).observe(table);
    let region = table.parentElement;
    if (!region.matches('.scroll,.table-scroll,.document-table-scroll') &&
        !['auto', 'scroll'].includes(getComputedStyle(region).overflowX)) {
      region = document.createElement('div');
      table.before(region);
      region.append(table);
    }
    region.classList.add('document-table-scroll');
    region.tabIndex = 0;
    if (!region.hasAttribute('role')) region.setAttribute('role', 'region');
    if (!region.hasAttribute('aria-label')) {
      const heading = table.closest('section')?.querySelector('h2,h3');
      region.setAttribute('aria-label', (heading?.textContent.trim() || '比較表') + '，可左右捲動');
    }
  }
})();

if(location.pathname.endsWith('/family-midterm-1151.html')){
 document.title='親屬法｜期中原題、解答與舊法對照｜AU Law';
 const label=document.querySelector('main header .eyebrow');
 if(label)label.textContent='AU Law / FAMILY LAW';
}
