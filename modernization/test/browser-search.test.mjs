import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, extname, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";

const site=resolve(dirname(fileURLToPath(import.meta.url)),"../../site");
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",
             ".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8"};
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://127.0.0.1");
    const path=resolve(site,"."+url.pathname.replace(/^\/larry-law-study\//,"/"));
    if(!path.startsWith(site+sep)){res.writeHead(403);res.end();return}
    const data=await readFile(path);
    res.writeHead(200,{"content-type":types[extname(path)]||"application/octet-stream"});
    res.end(data);
  }catch{res.writeHead(404);res.end("Not found")}
});
await new Promise((ok,fail)=>server.once("error",fail).listen(0,"127.0.0.1",ok));
const port=server.address().port;
const candidates=[process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/google-chrome-stable","/usr/bin/chromium","/usr/bin/chromium-browser"];
const executablePath=candidates.find(p=>p&&existsSync(p));
async function checkAccessibility(page,label){
  const audit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
  assert.deepEqual(audit.violations.map(item=>({id:item.id,impact:item.impact,targets:item.nodes.map(node=>node.target)})),[],label+" accessibility violations");
}
let browser;
try{
  assert.ok(executablePath,"Chromium/Chrome executable not found on CI runner");
  browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
  if(!process.argv.includes('--novel')){
    const portal=await browser.newContext({timezoneId:'Asia/Taipei',serviceWorkers:'block'});
    const view=await portal.newPage(), errors=[];
    view.on('pageerror',e=>errors.push(e.message));
    await view.clock.setFixedTime(new Date('2026-12-16T02:00:00Z'));
    view.setDefaultTimeout(6000);
    for(const root of ['/','/larry-law-study/']){
      const base='http://127.0.0.1:'+port+root;
      for(const width of [320,390,820,1440]){
        await view.setViewportSize({width,height:920});
        await view.goto(base+'index.html');
        assert.deepEqual(await view.locator('#news small').allTextContents(),['大事報','版本更新']);
        assert.ok(await view.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        await view.locator('#browse').click();
        assert.ok(await view.locator('#directory').isVisible());
        assert.equal(await view.locator('#directory a').count(),20);
        assert.ok(await view.locator('#directory a').evaluateAll((anchors,root)=>anchors.every(a=>a.href.startsWith(root)),base));
        assert.ok(await view.evaluate(()=>document.querySelector('#announcements').getBoundingClientRect().top<document.querySelector('.paper').getBoundingClientRect().top));
        assert.equal(view.url(),base+'index.html');
        await view.keyboard.press('Escape');
        await view.locator('header nav a[href="#calendar"]').click();
        await view.reload();
        assert.equal(view.url(),base+'index.html#calendar');
        await view.locator('[data-date="2026-12-18"]').click();
        assert.match(await view.locator('#agenda').innerText(),/預選[\s\S]*期末考/);
        await view.locator('#next').click();
        await view.locator('[data-date="2027-01-01"]').click();
        assert.match(await view.locator('#agenda').innerText(),/彈性學習/);
        await view.locator('#today').click();
        await view.locator('#news [data-type="大事報"]').click();
        assert.match(await view.locator('#agenda').innerText(),/期末考/);
        await view.locator('#news [data-type="版本更新"]').click();
        assert.ok(await view.locator('#directory').isVisible());
        await view.keyboard.press('Escape');
        await view.locator('#install').click();
        assert.ok(await view.locator('#installHelp').isVisible());
        await view.locator('#installHelp button').click();
        assert.ok(!(await view.locator('#installHelp').isVisible()));
        assert.ok(await view.locator('a[href]').evaluateAll((links,start)=>links.every(a=>a.target==='_blank'||a.href.startsWith(start)),base));
        await view.locator('input[name=q]').fill('民法');
        await view.locator('form[role=search] button').click();
        assert.ok(view.url().startsWith(base+'search-preview.html?q='));
        await view.goto(base+'class-notes/au-law.html');
        await view.locator('#list a[href*="subject=crime"]').first().click();
        await view.locator('#list a[href$="#life-review"]').click();
        assert.ok(await view.locator('#page article').isVisible());
        await view.locator('#page button').click();
        assert.ok(!(await view.locator('#page section').nth(1).isVisible()));
        await view.goBack();
        await view.locator('#pool').waitFor({state:'visible'});
        assert.equal(await view.locator('#course').inputValue(),'crime');
        await view.locator('#browse').click();
        assert.equal(await view.locator('#directory a').count(),20);
        await view.keyboard.press('Escape');
      }
    }
    // Future releases must stay hidden; both published releases retain their own destinations.
    for(const [stamp,releaseTitles] of [
      ['2026-12-15T16:00:00Z',['校園首頁與全站分類導覽']],
      ['2026-12-21T15:59:59Z',['校園首頁與全站分類導覽']],
      ['2026-12-21T16:00:00Z',['全科重點筆記去重與法源校訂','校園首頁與全站分類導覽']]
    ]){
      await view.clock.setFixedTime(new Date(stamp));
      for(const root of ['/','/larry-law-study/']){
        const base='http://127.0.0.1:'+port+root;
        await view.goto(base+'index.html');
        const updates=view.locator('#news [data-type="版本更新"]');
        assert.deepEqual(await updates.locator('b').allTextContents(),releaseTitles);
        await updates.filter({hasText:'校園首頁與全站分類導覽'}).click();
        assert.ok(await view.locator('#directory').isVisible());
        await view.keyboard.press('Escape');
        if(releaseTitles.length===2){
          await updates.filter({hasText:'全科重點筆記去重與法源校訂'}).click();
          await view.waitForURL(base+'class-notes/au-law.html');
        }
      }
    }
    assert.deepEqual(errors,[]);
    await portal.close();
    console.log('PASS: AU Law portal calendar, section anchors, curated notices and search across both site roots and four viewport sizes');
  }
  if(process.argv.includes('--novel')){
    const readerContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const reader=await readerContext.newPage();
    await reader.goto('http://127.0.0.1:'+port+'/novel.html',{waitUntil:'domcontentloaded'});
    await reader.locator('.bottom-tabs').waitFor();
    await reader.locator('.shelf-grid .cover').click();
    await reader.locator('.prose p').first().click();
    await reader.locator('.reader-dock [data-panel=toc]').click();
    assert.ok(await reader.locator('dialog .results li').count()>100);
    await reader.locator('#close-panel').click();
    await reader.locator('.reader-dock [data-panel=prefs]').click();
    const settings=reader.locator('dialog[data-view=prefs]');
    const sheet=await settings.boundingBox();
    assert.ok(sheet && sheet.y>0 && Math.abs(sheet.y+sheet.height-844)<3,'settings must sit against the viewport bottom');
    await settings.getByRole('button',{name:'跟隨系統'}).click();
    assert.equal(await settings.locator('.system-light').getAttribute('aria-pressed'),'true');
    await settings.getByRole('button',{name:'開啟護眼'}).click();
    assert.equal(await reader.locator('html').getAttribute('data-eye'),'on');
    assert.ok(await settings.locator('.panel-dock').isVisible());
    await reader.locator('[data-size="1"]').click();
    assert.equal(await reader.locator('output').innerText(),'19');
    await reader.getByText('更多設定',{exact:true}).click();
    await reader.locator('[data-space=compact]').click();
    assert.equal(await reader.locator('[data-space=compact]').getAttribute('aria-pressed'),'true');
    await reader.locator('#close-panel').click();
    await reader.locator('.reader-dock [data-panel=prefs]').click();
    await reader.locator('[data-auto-start]').click();
    await reader.waitForFunction(()=>scrollY>10);
    await reader.locator('[data-auto-speed]').press('End');
    assert.equal(await reader.locator('[data-auto-speed]').inputValue(),'5');
    await reader.evaluate(()=>scrollTo(0,document.scrollingElement.scrollHeight));
    await reader.waitForURL('**/novel.html#chapter/2');
    await reader.locator('[data-auto-stop]').click();
    assert.equal(await reader.locator('.auto-controls').count(),0);
    await readerContext.close();
  }else{
  const context=await browser.newContext({viewport:{width:1280,height:800}});
  const page=await context.newPage();
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto("http://127.0.0.1:"+port+"/search-preview.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("筆資料已載入"),null,{timeout:20000});
  const corpus=await page.evaluate(async()=>{
    const rows=(await (await fetch("search-index.json")).json()).items;
    const grouped=window.AU_NOTE_DEDUP?window.AU_NOTE_DEDUP.groupSearchResults(rows):rows;
    return {rawCount:rows.length,visibleCount:grouped.length,
      rawIds:rows.map(r=>r.id).sort(),
      reachableIds:grouped.flatMap(r=>[r.id,...(r.related||[]).map(x=>x.id)]).sort()};
  });
  const expectedCount=corpus.rawCount, expectedVisibleCount=corpus.visibleCount;
  assert.deepEqual(corpus.reachableIds,corpus.rawIds,"grouping lost source records or related links");
  const initialStatus=await page.locator("#status").innerText();
  const loadedCount=Number(initialStatus.match(/^(\d+) 筆資料已載入/)?.[1]);
  assert.ok(loadedCount>=3602,"production corpus dropped below 3602 records");
  assert.equal(loadedCount,expectedCount,"search UI silently excluded valid indexed records");
  assert.ok(await page.locator("#results article").count()>0,"no initial results");
  assert.equal(await page.getByRole("search",{name:"教材搜尋條件"}).count(),1);
  assert.equal(await page.locator("#results").getAttribute("aria-busy"),"false");
  await checkAccessibility(page,"desktop");
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.locator("#query").fill("物權");
  await page.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("找到"),null,{timeout:5000});
  assert.ok(await page.locator("#results article").count()>0,"keyword query returned no results");
  await page.selectOption("#subject","property");
  await page.selectOption("#kind","question");
  const metas=await page.locator("#results article .meta").allTextContents();
  assert.ok(metas.length>0,"subject/type filters returned no results");
  assert.ok(metas.every(x=>x.includes("物權")&&x.includes("題目")),"filtered result mismatch");
  assert.ok(page.url().includes("subject=property"),"filter not reflected in share URL");
  await page.reload({waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("筆資料已載入"),null,{timeout:20000});
  assert.equal(await page.locator("#subject").inputValue(),"property","subject not restored from share URL");
  assert.equal(await page.locator("#kind").inputValue(),"question","type not restored from share URL");
  assert.equal(await page.locator("#query").inputValue(),"物權","query not restored from share URL");
  await page.selectOption("#subject","");
  await page.selectOption("#kind","");
  await page.locator("#query").fill("");
  await page.waitForFunction(count=>document.querySelector("#status")?.textContent?.includes("目前顯示 "+count+" 筆"),expectedVisibleCount,{timeout:12000});
  const expectedPages=Math.ceil(expectedVisibleCount/20);
  await page.evaluate(()=>{
    const original=Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView=function(options){window.lastSearchScroll=options;original.call(this,options)};
  });
  await page.locator("#next").focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#results h2").first().evaluate(el=>el===document.activeElement),true,"paging lost keyboard focus");
  assert.equal(await page.locator("#page-label").innerText(),"第 2／"+expectedPages+" 頁","pagination failed");
  assert.equal(await page.evaluate(()=>window.lastSearchScroll.behavior),"instant","reduced-motion preference ignored");
  await page.locator("#previous").focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#results h2").first().evaluate(el=>el===document.activeElement),true,"previous page lost keyboard focus");
  assert.equal(await page.locator("#page-label").innerText(),"第 1／"+expectedPages+" 頁","previous page failed");
  // Direct navigation avoids hundreds of repeated taps on long mobile lists.
  await page.locator("#page-jump").fill("3");
  await page.locator("#go-page").click();
  assert.equal(await page.locator("#page-label").innerText(),"第 3／"+expectedPages+" 頁");
  assert.match(await page.locator("#status").innerText(),/目前顯示第 41–60 筆/);
  assert.ok(page.url().includes("page=3"),"direct jump must update share URL");
  await page.locator("#page-jump").fill("0");
  await page.locator("#go-page").click();
  assert.equal(await page.locator("#page-label").innerText(),"第 3／"+expectedPages+" 頁","invalid page must not navigate");
  assert.equal(await page.locator("#page-jump").inputValue(),"3","invalid page restores current value");
  await page.locator("#page-jump").fill("1");
  await page.locator("#page-jump").press("Enter");
  assert.equal(await page.locator("#page-label").innerText(),"第 1／"+expectedPages+" 頁","keyboard jump returns to first page");
  assert.equal(await page.locator("#results h2").first().evaluate(el=>el===document.activeElement),true,"keyboard jump preserves result focus");
  await page.locator("#query").fill("zzzxxyy-no-match");
  await page.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("找到 0 筆"),null,{timeout:5000});
  assert.equal(await page.locator("#results article").count(),0,"no-match query returned results");
  assert.equal(await page.locator("#pager").isHidden(),true,"pager shown for no matches");
  await page.setViewportSize({width:320,height:700});
  await page.locator("#query").fill("行政法");
  await page.selectOption("#subject","admin");
  await page.selectOption("#kind","");
  // The previous no-match query also displays "找到"; wait until the
  // debounced mobile query is actually applied before testing pager focus.
  await page.waitForFunction(()=>{
    const params=new URLSearchParams(location.search);
    return params.get("q")==="行政法" && params.get("subject")==="admin"
      && document.querySelector("#status")?.textContent?.includes("找到")
      && !document.querySelector("#pager").hidden;
  },null,{timeout:5000});
  assert.ok(await page.locator("#results article").count()>0,"mobile search returned no results");
  const width=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}));
  assert.ok(width.scroll<=width.viewport+2,"mobile horizontal overflow: "+JSON.stringify(width));
  const buttonSize=await page.locator("#next").boundingBox();
  assert.ok(buttonSize&&buttonSize.height>=44&&buttonSize.width>=44,"pager touch target too small");
  await page.locator("#next").focus();
  const beforeMobileEnter=await page.evaluate(()=>({
    activeId:document.activeElement?.id,
    pagerHidden:document.querySelector("#pager").hidden,
    nextDisabled:document.querySelector("#next").disabled,
    pageLabel:document.querySelector("#page-label").textContent,
    status:document.querySelector("#status").textContent,
    url:location.search
  }));
  // Locator.press re-establishes page focus after the mobile viewport resize,
  // while still exercising keyboard activation (not a mouse click).
  await page.locator("#next").press("Enter");
  // A pending keyword debounce must not reset pagination after an immediate filter search.
  await page.waitForTimeout(250);
  const mobilePagingState=await page.evaluate(()=>({
    focused:document.querySelector("#results h2")===document.activeElement,
    activeTag:document.activeElement?.tagName,
    activeId:document.activeElement?.id,
    pagerHidden:document.querySelector("#pager").hidden,
    nextDisabled:document.querySelector("#next").disabled,
    pageLabel:document.querySelector("#page-label").textContent,
    url:location.search
  }));
  assert.ok(mobilePagingState.pageLabel.startsWith("第 2／"),"mobile paging did not advance: "+JSON.stringify({beforeMobileEnter,mobilePagingState}));
  assert.equal(mobilePagingState.focused,true,"mobile paging lost focus: "+JSON.stringify({beforeMobileEnter,mobilePagingState}));
  const focusedBox=await page.locator("#results h2").first().boundingBox();
  assert.ok(focusedBox&&focusedBox.y>=0&&focusedBox.y+focusedBox.height<=700,"mobile paging left focused result outside viewport");
  await checkAccessibility(page,"320px mobile");
  await page.emulateMedia({colorScheme:"dark"});
  await checkAccessibility(page,"mobile dark preference");
  assert.deepEqual(errors,[],"uncaught browser errors");
  const failurePage=await browser.newPage();
  await failurePage.route("**/search-index.json",route=>route.abort("failed"));
  await failurePage.goto("http://127.0.0.1:"+port+"/search-preview.html",{waitUntil:"domcontentloaded"});
  await failurePage.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("資料載入失敗"),null,{timeout:10000});
  assert.equal(await failurePage.locator("#results").getAttribute("aria-busy"),"false","failed load left results busy");
  await failurePage.locator("#query").fill("物權");
  await failurePage.waitForTimeout(250);
  assert.match(await failurePage.locator("#status").innerText(),/資料載入失敗/,"search input erased the load error");
  assert.equal(await failurePage.locator("#retry").isVisible(),true,"retry button missing");
  await failurePage.unroute("**/search-index.json");
  await failurePage.locator("#retry").click();
  await failurePage.waitForFunction(count=>document.querySelector("#status")?.textContent?.includes(count+" 筆資料已載入"),expectedCount,{timeout:20000});
  assert.ok(await failurePage.locator("#results article").count()>0,"retry did not restore results");
  await failurePage.close();
  // Reject oversized responses before JSON.parse: both a declared length
  // and an unannounced streaming payload must fail without rendering results.
  for(const mode of ["declared","streamed"]){
    const oversized=await browser.newPage();
    await oversized.addInitScript(mode=>{
      const original=window.fetch.bind(window);
      window.fetch=(resource,options)=>{
        if(!String(resource).includes("search-index.json"))return original(resource,options);
        if(mode==="declared"){
          return Promise.resolve(new Response("{}",{
            headers:{"content-length":String(16*1024*1024+1)}
          }));
        }
        return Promise.resolve(new Response(new ReadableStream({
          start(controller){
            controller.enqueue(new Uint8Array(16*1024*1024+1));
            controller.close();
          }
        }),{headers:{"content-type":"application/json"}}));
      };
    },mode);
    await oversized.goto("http://127.0.0.1:"+port+"/search-preview.html",{waitUntil:"domcontentloaded"});
    await oversized.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("資料載入失敗"),null,{timeout:10000});
    assert.match(await oversized.locator("#status").innerText(),/超過安全大小上限/,mode+" index must be rejected");
    assert.equal(await oversized.locator("#results article").count(),0,mode+" index leaked partial results");
    assert.equal(await oversized.locator("#results").getAttribute("aria-busy"),"false",mode+" failure left results busy");
    assert.equal(await oversized.locator("#retry").isVisible(),true,mode+" failure must offer retry");
    await oversized.close();
  }

  // Regression: collapsed whitespace used to shift excerpt offsets and hide
  // the matching term from the result preview.
  const excerptPage=await browser.newPage();
  await excerptPage.route("**/search-index.json",async route=>{
    const fixture=JSON.parse(await readFile(resolve(site,"search-index.json"),"utf8"));
    fixture.items.push({
      id:"note:excerpt-offset-regression",type:"note",subject:"property",
      title:"片段位置回歸測試",body:"前".repeat(90)+" ".repeat(260)+"定位詞　ＡＢＣ 後文",
      href:"courses.html"
    });
    await route.fulfill({status:200,contentType:"application/json; charset=utf-8",body:JSON.stringify(fixture)});
  });
  await excerptPage.goto("http://127.0.0.1:"+port+"/search-preview.html",{waitUntil:"domcontentloaded"});
  await excerptPage.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("筆資料已載入"),null,{timeout:20000});
  await excerptPage.locator("#query").fill("定位詞");
  const excerptRecord=excerptPage.locator("#results article").filter({has:excerptPage.getByRole("heading",{name:"片段位置回歸測試"})});
  await excerptRecord.waitFor({timeout:5000});
  const excerptText=await excerptRecord.locator("p").innerText();
  assert.match(excerptText,/定位詞/,"search excerpt omitted the matching term after collapsed whitespace");
  assert.match(excerptText,/ABC/,"search excerpt did not normalize full-width characters");
  // Regression: first query term is in the title, second is deep in the body.
  // The snippet must show the actual body match, not the opening 220 chars.
  await excerptPage.route("**/search-index.json",async route=>{
    const fixture=JSON.parse(await readFile(resolve(site,"search-index.json"),"utf8"));
    fixture.items.push({
      id:"note:multi-term-body-match",type:"note",subject:"property",
      title:"只在標題的詞",body:"前".repeat(180)+"內容關鍵字"+"後".repeat(40),
      href:"courses.html"
    });
    await route.fulfill({status:200,contentType:"application/json; charset=utf-8",body:JSON.stringify(fixture)});
  });
  await excerptPage.reload({waitUntil:"domcontentloaded"});
  await excerptPage.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("筆資料已載入"),null,{timeout:20000});
  await excerptPage.locator("#query").fill("只在標題的詞 內容關鍵字");
  const multiTermRecord=excerptPage.locator("#results article").filter({has:excerptPage.getByRole("heading",{name:"只在標題的詞"})});
  await multiTermRecord.waitFor({timeout:5000});
  assert.match(await multiTermRecord.locator("p").innerText(),/內容關鍵字/,"multi-term excerpt omitted the body match when the first term matched only the title");
  await excerptPage.close();
  // Exercise the actual preview page with both query and source shorthand.
  // The long inserted article must never be treated as article 759-1.
  const articlePage=await browser.newPage();
  await articlePage.route("**/search-index.json",async route=>{
    const fixture=JSON.parse(await readFile(resolve(site,"search-index.json"),"utf8"));
    fixture.items.push(
      {id:"note:inserted-short-regression",type:"note",subject:"property",
       title:"插入條號簡寫回歸甲",body:"民法第759之1條 登記推定",href:"courses.html"},
      {id:"note:inserted-long-regression",type:"note",subject:"property",
       title:"插入條號簡寫回歸乙",body:"民法第759條之10 其他條文",href:"courses.html"}
    );
    await route.fulfill({status:200,contentType:"application/json; charset=utf-8",body:JSON.stringify(fixture)});
  });
  await articlePage.goto("http://127.0.0.1:"+port+"/search-preview.html",{waitUntil:"domcontentloaded"});
  await articlePage.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("筆資料已載入"),null,{timeout:20000});
  for(const query of ["第759之1條","第 ７５９ 之 １ 條","第759條之1"]){
    await articlePage.locator("#query").fill(query);
    await articlePage.waitForFunction(q=>new URLSearchParams(location.search).get("q")===q,query,{timeout:5000});
    const titles=await articlePage.locator("#results article h2").allTextContents();
    assert.ok(titles.includes("插入條號簡寫回歸甲"),"missing inserted article for "+query);
    assert.ok(!titles.includes("插入條號簡寫回歸乙"),"matched longer article for "+query);
  }
  await articlePage.close();
  // Property midterm: grades must not remain stale after changing an answer.
  const propertyQuiz=await context.newPage();
  await propertyQuiz.setViewportSize({width:320,height:800});
  await propertyQuiz.goto("http://127.0.0.1:"+port+"/property-midterm-practice.html",{waitUntil:"domcontentloaded"});
  assert.equal(await propertyQuiz.locator("#questions fieldset").count(),25,"property quiz lost questions");
  assert.ok(await propertyQuiz.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"property quiz overflows mobile viewport");
  await propertyQuiz.locator('#question-1 input[value="2"]').check();
  assert.match(await propertyQuiz.locator("#progress").innerText(),/已作答 1／25 題/,"quiz progress not updated");
  await propertyQuiz.locator('#exam button[type="submit"]').click();
  assert.match(await propertyQuiz.locator("#result").innerText(),/得分：4／100/,"correct answer not graded");
  assert.match(await propertyQuiz.locator("#question-1 .explanation").innerText(),/民法第66條/,"citation format incorrect");
  await propertyQuiz.locator('#question-1 input[value="1"]').check();
  assert.match(await propertyQuiz.locator("#result").innerText(),/原成績失效/,"stale grade remained after changing answer");
  assert.equal(await propertyQuiz.locator("#question-1 .explanation").isHidden(),true,"stale explanation not cleared");
  await propertyQuiz.locator('#exam button[type="submit"]').click();
  assert.match(await propertyQuiz.locator("#result").innerText(),/得分：0／100/,"changed answer not regraded");
  await propertyQuiz.locator("#clear").click();
  assert.match(await propertyQuiz.locator("#progress").innerText(),/已作答 0／25 題/,"reset did not clear progress");
  assert.match(await propertyQuiz.locator("#result").innerText(),/已清除答案/,"reset did not clear score");
  await checkAccessibility(propertyQuiz,"property quiz 320px");
  await propertyQuiz.close();
  const practice=await browser.newPage({viewport:{width:1280,height:800}});
  await practice.goto("http://127.0.0.1:"+port+"/practice.html",{waitUntil:"domcontentloaded"});
  await practice.waitForSelector("#practice-issue",{timeout:12000});
  for(const id of ["practice-issue","practice-rule","practice-debate","practice-application","practice-conclusion"]){
    assert.equal(await practice.locator("#"+id).count(),1,"missing dynamic practice field "+id);
  }
  await practice.close();
  const discipline=await context.newPage();
  await discipline.setViewportSize({width:320,height:800});
  await discipline.goto("http://127.0.0.1:"+port+"/class-notes/administrative-discipline-remedies.html",{waitUntil:"domcontentloaded"});
  await discipline.locator('#auShell #browse').click();
  assert.equal(await discipline.locator('#directory a[data-nav-id="au-notes"]').getAttribute('href'),'../class-notes/au-law.html');
  await discipline.keyboard.press('Escape');
  assert.equal(await discipline.getByRole("heading",{name:"實務補充｜釋字第785號",exact:true}).count(),1);
  assert.ok(await discipline.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"discipline page horizontal overflow");
  for(const region of await discipline.locator(".scroll").all()){
    assert.equal(await region.getAttribute("tabindex"),"0");
    await region.focus();await region.press("ArrowRight");
    await discipline.waitForFunction(el=>el.scrollLeft>0,await region.elementHandle(),{timeout:5000});
  }
  await checkAccessibility(discipline,"administrative discipline mobile page");
  await discipline.close();
  for(const readingWidth of [1280,320]){
    const readingContext=await browser.newContext({viewport:{width:readingWidth,height:900},reducedMotion:"reduce"});
    for(const filename of (await readdir(resolve(site,"class-notes"))).filter(name=>name.endsWith(".html"))){
      const reading=await readingContext.newPage();
      const readingStarted=Date.now();
      console.log("[reading-check] START "+filename+" width="+readingWidth);
      try{
        await reading.goto("http://127.0.0.1:"+port+"/class-notes/"+filename,{waitUntil:"domcontentloaded"});
      }catch(error){
        console.error("[reading-check] NAVIGATION FAILED "+filename+" width="+readingWidth+" elapsedMs="+(Date.now()-readingStarted)+" url="+reading.url()+" error="+String(error));
        throw error;
      }
      if(filename==="study-hub.html"){
        await reading.waitForURL("**/courses.html");
      }else{
        await reading.waitForFunction(()=>document.body.classList.contains("document-page"));
        assert.ok(await reading.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),filename+" overflows at "+readingWidth);
        await checkAccessibility(reading,filename+" at "+readingWidth);
      }
      await reading.close();
    }
    await readingContext.close();
  }
  console.log("Chromium E2E PASS: "+expectedCount+" records, filters, share URL restore, pagination, no-match, offline/retry, mobile width, visible paging focus, axe accessibility scans, essay anchors, administrative discipline keyboard tables.");
  }
}finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
