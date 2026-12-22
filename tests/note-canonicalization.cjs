const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const D=require('../site/note-dedup.js');
const ctx=vm.createContext({window:{}});
for(const p of ['site/au-notes.js','site/personal-notes-data.js','site/analysis-notes-data.js'])vm.runInContext(read(p),ctx,{filename:p});
const {AU_NOTES,LEX_PERSONAL_NOTES,LEX_ANALYSIS_NOTES}=ctx.window;
const chapters=LEX_PERSONAL_NOTES.subjects.flatMap(s=>s.chapters.map(c=>({...c,subject:s.id})));
assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length);
assert.equal(new Set(LEX_ANALYSIS_NOTES.map(c=>c.id)).size,LEX_ANALYSIS_NOTES.length);
const {visible,aliases}=D.splitAnalysis(chapters,LEX_ANALYSIS_NOTES);
for(const row of LEX_ANALYSIS_NOTES){
 if(row.canonicalChapter){assert.equal(aliases.get(row.id),row.canonicalChapter);assert(!visible.some(v=>v.id===row.id));}
 else if(row.points?.length||row.table?.headers?.length)assert(visible.some(v=>v.id===row.id));
}
assert.equal(aliases.size,LEX_ANALYSIS_NOTES.filter(r=>r.canonicalChapter).length);
assert.equal(visible.filter(r=>r.table).length,LEX_ANALYSIS_NOTES.filter(r=>r.table).length);
assert.equal(LEX_ANALYSIS_NOTES.filter(r=>r.subject==='刑法分則'&&r.canonicalChapter).length,3);
const sample=[
 {id:'archive:note-0',type:'archive',subject:'crime',title:'竊盜：破壞與建立占有',href:'archive'},
 {id:'question:crime-1',type:'question',subject:'crime',title:'竊盜：破壞與建立占有',href:'question'},
 {id:'card:crime-8ee01c57fbed',type:'card',subject:'crime',title:'竊盜：破壞與建立占有',href:'card'},
 {id:'note:personal-crime-8ee01c57fbed',type:'note',subject:'crime',title:'竊盜：破壞與建立占有',href:'chapter'},
 {id:'lesson:crime-0',type:'lesson',subject:'crime',title:'竊盜：破壞與建立占有',href:'lesson'},
 {id:'card:exam-crime-0',type:'card',subject:'crime',title:'竊盜：破壞與建立占有',href:'exam'},
 {id:'note:personal-crime-other',type:'note',subject:'crime',title:'竊盜：破壞與建立占有',href:'other-chapter'}];
const results=D.groupSearchResults(sample);
assert.equal(results.length,4);
assert.equal(results[0].href,'chapter');
assert.equal(results[0].related.length,3);
assert(results.some(r=>r.href==='question')&&results.some(r=>r.href==='exam')&&results.some(r=>r.href==='other-chapter'));
assert.equal(sample.length,7,'original index must remain unchanged');
assert(D.splitAnalysis([],[{id:'unresolved',canonicalChapter:'missing',canonicalSubject:'crime',points:['keep']}]).visible.length===1);
const crime=AU_NOTES.entries.find(x=>x.id==='dec-4');
assert(crime.original[0].includes('第339-2條是自動付款設備詐欺')&&crime.law.includes('335'));
assert(AU_NOTES.entries.find(x=>x.id==='dec-3').original[2].includes('難以抗拒'));
assert(read('site/class-notes/criminal-property-offenses.html').includes('業務侵占'));
console.log('Canonical notes: '+chapters.length+' chapters, '+aliases.size+' redirected aliases, '+visible.length+' independent analyses including tables. All assertions passed.');
