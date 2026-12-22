/* Canonical note presentation. Keep source records and saved IDs intact. */
(function(root){
 'use strict';
 const titleKey=value=>String(value??'').normalize('NFKC').replace(/[\s，。、：；,.!！？?「」『』（）()·｜|]/g,'').toLowerCase();
 const subjectKey=value=>({'債編總論':'debt','債權':'debt','繼承法':'inheritance'})[value]||value||'';
 const rank={note:0,card:1,archive:2,lesson:3};
 function canonicalCandidate(r){
  if(r.type==='note')return /^note:personal-/.test(r.id);
  if(r.type==='card')return /^card:[a-z]+-[0-9a-f]{12}$/.test(r.id);
  if(r.type==='archive')return /^archive:note-\d+$/.test(r.id);
  if(r.type==='lesson')return /^lesson:[a-z]+-\d+$/.test(r.id);
  return false;
 }
 // Group only matching topic titles in the known replicated note datasets.
 // Questions, teacher originals, exams, distinct same-type records and readings are never merged.
 function groupSearchResults(rows){
  const groups=new Map(),out=[];
  for(const row of rows){
   if(!canonicalCandidate(row)){out.push(row);continue}
   const k=subjectKey(row.subject)+'|'+titleKey(row.title);
   let group=groups.get(k);
   if(!group){group=[];groups.set(k,group);out.push(group)}
   group.push(row);
  }
  return out.flatMap(group=>{
   if(!Array.isArray(group))return [group];
   if(group.length<2||new Set(group.map(r=>r.type)).size===1)return group;
   const sorted=group.slice().sort((a,b)=>rank[a.type]-rank[b.type]);
   const primary=sorted[0],related=sorted.filter(r=>r!==primary&&r.type!==primary.type);
   return [{...primary,related},...sorted.filter(r=>r!==primary&&r.type===primary.type)];
  });
 }
 function splitAnalysis(chapters,analysis){
  const byId=new Map(chapters.map(n=>[n.id,n])),aliases=new Map(),visible=[];
  for(const n of analysis){
   // Only the build-time content-checked alias may collapse into a chapter.
   const chapter=byId.get(n.canonicalChapter);
   if(chapter&&chapter.subject===n.canonicalSubject){aliases.set(n.id,chapter.id);continue}
   if(n.points?.length||n.table?.headers?.length)visible.push(n);
  }
  return {visible,aliases};
 }
 const api={titleKey,groupSearchResults,splitAnalysis};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.AU_NOTE_DEDUP=api;
})(typeof window!=='undefined'?window:globalThis);
