(()=>{
'use strict';
const $=s=>document.querySelector(s),make=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
const {entries,subjects,resources}=window.AU_NOTES, groups={all:'全部',recent:'康乃爾筆記',guide:'講義',chapter:'九科章節',analysis:'題目解析'}, input=$('input'),select=$('select'),list=$('#list'),more=$('#more'),params=new URLSearchParams(location.search);
const names=Object.fromEntries(Object.entries(subjects).map(([k,v])=>[v,k]));names['債編總論']='debt';
for(const [k,v] of Object.entries(subjects))select.add(new Option(v,k));
entries.unshift({id:'life-review',subject:'crime',title:'生命法益｜殺人故意與死亡後行為',law:'271,277,247',points:['先畫時間軸，標出行為、死亡與後續處置。爭點是行為當時對死亡結果的認識與意欲。','分別列出支持與反對殺人故意的事實。若僅能證明傷害故意，另檢查死亡結果的因果關係、客觀歸責及預見可能性。','死亡結果不能單獨證明殺人故意。另就死亡後的行為檢查第 247 條，避免把事後反應直接當成先前犯意。']});
const lessons={"life-review":["死亡能證明殺人故意嗎？","甲傷人後才知對方死亡。先回到行為時，列出甲認識的風險，再查他是否容任死亡。","先判斷主觀犯意，再處理死亡歸責。死亡後的行為另行評價。"],"dec-1":["祖母在家就代表有人接手嗎？","祖母雖在場卻已無力照顧。把母親離開、祖母求援與實際接手的時間排開，找出保護中斷的區間。","親屬在場只是線索，須查實際照護能力、義務來源與必要扶助。"],"dec-2":["強盜既遂後才起殺意，還有關聯嗎？","比較離場前為滅口而殺人，與多日後因私人糾紛殺人。前者須檢查前後行為是否仍有密切關聯。","既遂時點不能單獨決定結合犯。分別檢驗兩罪，再論結合與競合。"],"dec-3":["取物前，誰實際控制財物？","受託保管後據為己有與趁人不備拿走財物，持有起點不同。若取物後才使用暴力，另標出目的與時點。","先分持有與破壞持有，再依取物方式及後續行為辨別罪名。"],"dec-4":["密碼正確等於有權提款嗎？","把卡片來源、授權範圍、提款及事後處分分成四格。獲准代領後私吞，與一開始就無權操作，爭點不同。","機器驗證成功只能說明輸入有效，授權仍須獨立認定。"],"dec-5":["結果沒發生就一定是未遂嗎？","甲已有犯罪計畫卻未著手，與已著手後主動防止結果，應各自定位於不同階段。","先辨故意與過失，再核對著手、結果及未遂處罰依據。"],"dec-6":["預見結果後，行為人怎麼想？","甲預見可能出事，仍相信具體防範措施能避免。檢查措施是否存在，以及甲是否真的信賴它。","容任與確信不發生的差異，須用行為當時的證據說明。"],"dec-7":["危險來自侵害還是其他原因？","同樣損壞物品，阻止正在發生的非法侵害與躲避天災所需的利益衡量不同。","先定位侵害或危難，再判斷必要程度及是否過當。"],"dec-8":["在場者何時加入共同計畫？","甲事前參與分工，乙事後才得知經過。逐人記下認識內容與實際貢獻。","共同犯意、分工與身分要件須分別證明。"],"dec-9":["成立數罪就要宣告數刑嗎？","先列出可能成立的罪名，排除法條競合後，再比較一行為觸犯數罪與數個獨立行為。","罪名成立、處斷及定執行刑是三個不同問題。"],"general-0":["阻卻違法與欠缺罪責差在哪？","甲主張遭侵害，乙主張欠缺辨識能力。把兩項抗辯各放回違法性與罪責層次。","先涵攝構成要件，再依次處理正當化與個人可責性。"],"general-1":["認錯物品與誤認有權有何差異？","拿錯同款外套與明知屬於他人卻誤認法律允許取走，錯誤指向的對象不同。","先寫行為人相信的事實，再判斷錯誤影響故意或違法性認識。"],"general-2":["有因果關係就要負責嗎？","結果發生前介入另一獨立事件。先做條件關係檢驗，再追問實現的是誰創設的風險。","因果關係之後仍有客觀歸責，加重結果另查預見可能性。"],"general-3":["行為與裁判間修法怎麼選？","列出行為時、中間及裁判時法，依同一案件事實比較各版本適用結果。","先認定有無法律變更，再依適用規則比較，避免拼湊各版本。"],"dec-10":["價目表上的早餐賣完就違約嗎？","比較印刷菜單與櫃上標價的特定商品。先問顧客表示購買後，店家是否仍保留決定權。","先判斷要約與承諾，再處理履行問題。"],"dec-11":["寫明數量和價格就能直接承諾嗎？","農夫寄出樣品與報價，買方回電接受。從措辭和交易情境看，農夫有無表示願立即受拘束？","報價的具體程度與受拘束意思必須分開論證。"],"dec-12":["答應送書能否請求履行？","對照無條件贈書與以完成指定工作換書。確認對方行為是否為承諾人所要求的交換。","普通法的約因問題與臺灣贈與規範須分開處理。"],"dec-13":["誰要對他人的侵權負責？","未成年人在工作中造成損害，分別畫出法定代理與僱用關係，逐一檢查免責事由。","先定責任主體，再討論連帶責任、免責與衡平救濟。"],"dec-14":["救濟期間過後還有哪些途徑？","處分確定後才找到新證據。分別檢查申請重開程序的條件與機關職權撤銷的限制。","職權撤銷與程序重開的發動方式、期間和法律效果不同。"],"dec-15":["是爭執核定還是請求退稅？","將核定送達、繳納期限及實際付款分列。比較不服核定與事後發現重複繳款兩種情境。","先辨認請求目的，再依各自規範計算期限。"],"dec-16":["帳冊不足，估算就一定正確嗎？","機關採同業資料估算時，逐項比對業種、規模與期間，再提出可核對的實際交易紀錄。","能否推計與推計方法是否合理，必須分兩步審查。"],"dec-17":["臨時集會來不及申請怎麼辦？","突發事件引起即時集會。比較全面禁止與較小範圍交通管制，各自對表意時效的影響。","說明限制目的及替代措施，再權衡公共利益與自由損失。"],"dec-18":["中央能因政策不同而介入嗎？","同一地方措施，先查屬自治還是委辦事項，再找具體監督依據。","先辨權限分配，再區分違法監督與政策判斷。"],"dec-19":["分割前能單獨處分某筆遺產嗎？","三人共同繼承一棟房屋。先區分對整體遺產的應繼分，與特定房屋的權利狀態。","應繼分不能直接當成各筆遺產的分別共有比例。"],"real-0":["私人契約能創造新物權嗎？","雙方約定永久使用土地，先查能否歸入法定或習慣承認的物權，再論契約效力。","債權約定與對世的物權效力須分開。"],"real-1":["付清房款就取得所有權嗎？","買方已付款並入住，但尚未過戶。把買賣契約、物權合意、登記排成時間軸。","因法律行為移轉不動產物權，查書面及登記。"],"real-2":["繼承房屋何時取得權利？","繼承人尚未辦理登記即想移轉房屋。分開回答何時取得、何時能處分。","非因法律行為取得與後續處分適用不同登記規則。"],"real-3":["登記錯誤時誰受保護？","名義人與真正權利人有爭議，第三人又信賴登記交易。分別檢查信賴、善意及移轉登記。","登記推定與善意第三人保護是兩層問題。"],"real-4":["動產沒搬動也能完成交付嗎？","比較買方原已借用、賣方繼續租用與第三人保管三種情況，畫出交易前後占有關係。","先找直接占有人，再判斷交付方式。"]};
for(const n of entries){const lesson=lessons[n.id];if(!lesson)continue;const [question,caseText,summary]=lesson;n.question=question;n.points=[n.points[0],caseText,...n.points.slice(1),summary]}
const all=entries.map(n=>({...n,group:n.href?'guide':'recent'}));
resources.forEach((r,i)=>all.push({...r,id:'resource-'+i,group:'guide',subject:['','admin','admin','admin','admin','crime','crime','family','','legalenglish','property',''][i],points:[]}));
for(const s of window.LEX_PERSONAL_NOTES.subjects)for(const c of s.chapters)all.push({group:'chapter',id:c.id,title:c.title,subject:s.id,points:[c.focus,c.trap].filter(Boolean),keywords:c.text||'',href:'../essentials.html?subject='+s.id+'#'+c.id});
for(const n of window.LEX_ANALYSIS_NOTES)if(n.points?.length)all.push({group:'analysis',id:n.id,title:n.topic,subject:names[n.subject]||n.canonicalSubject,points:n.points,trap:n.trap,archive:n.archive});
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/刑總/g,'刑法總則').replace(/刑分/g,'刑法分則').replace(/民總/g,'民法總則').replace(/債總/g,'債權');
for(const n of all)n.search=norm([subjects[n.subject],n.title,n.question,n.law,n.keywords,...n.points,n.trap].join(' '));
let group=(!params.has('group')&&!params.has('q')&&!location.hash&&!params.has('subject'))?'recent':Object.hasOwn(groups,params.get('group'))?params.get('group'):'all',limit=20;
input.value=params.get('q')||'';select.value=Object.hasOwn(subjects,params.get('subject'))?params.get('subject'):'';
const counts=k=>all.filter(n=>n.group===k).length;
$('#counts').textContent=counts('recent')+' 則康乃爾筆記　·　'+counts('guide')+' 份講義與索引　·　'+counts('chapter')+' 章筆記　·　'+counts('analysis').toLocaleString('en-US')+' 則解析';
const codes={criminalgeneral:'C0000001',crime:'C0000001',admin:'A0030055',tax:'G0340001',constitution:'A0000001'};
function card(n,open){
 const a=make('article'),d=make('details'),s=make('summary'),box=make('div');a.id=n.id;d.open=open;box.className='text';
 s.append(make('small',[(subjects[n.subject]||'綜合'),groups[n.group],n.archive?'歷次整理':''].filter(Boolean).join('　／　')),make('span',n.title));
 if(n.group!=='guide'&&n.points.length){
 const toggle=make('button','遮住筆記');toggle.type='button';toggle.onclick=()=>{toggle.textContent=box.classList.toggle('quiz')?'顯示筆記':'遮住筆記'};box.append(toggle);
 const points=n.points.filter(Boolean),last=points.length>2&&!n.trap?points.pop():n.trap;
 points.forEach((t,i)=>{const row=make('p');row.className='cue';row.append(make('b',n.question?([n.question,'案例練習','涵攝與比較','考場提醒'][i]||'延伸辨析'):i===0?'核心爭點是什麼？':n.group==='chapter'?'哪裡容易混淆？':i===1?'如何辨析與適用？':'還有哪些要件？'),make('span',t));box.append(row)});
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
function refresh(){limit=20;const p=new URLSearchParams();if(input.value)p.set('q',input.value);if(select.value)p.set('subject',select.value);p.set('group',group);history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));draw()}
input.oninput=select.onchange=refresh;$('form').onsubmit=e=>e.preventDefault();$('form').onreset=e=>{e.preventDefault();input.value=select.value='';group='all';refresh()};more.onclick=()=>{limit+=30;draw()};draw(location.hash.slice(1));
})();