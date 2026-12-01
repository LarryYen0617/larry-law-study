import {test,expect} from '@playwright/test';
const base='http://127.0.0.1:8000';
for(const [name,width,height] of [['iPhone',390,844],['Android',412,915],['iPad',820,1180],['Windows',1440,900]]){
test(name+' core navigation',async({page})=>{
 await page.setViewportSize({width,height});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const path of ['index.html','courses.html','questions.html?view=choice','reading.html','search-preview.html']){
 const response=await page.goto(base+'/'+path);expect(response.status()).toBe(200);
 await expect(page.locator('body')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 }
 expect(errors).toEqual([]);
});
}
test('homepage search and manifest',async({page,request})=>{
 await page.goto(base+'/index.html');
 await page.locator('input[name=q]').fill('民法');
 await page.locator('form[role=search] button').click();
 await expect(page).toHaveURL(/search-preview\.html\?q=/);
 const manifest=await (await request.get(base+'/app-platform.webmanifest')).json();
 expect(manifest.start_url).toBe('./index.html');
 expect(manifest.display).toBe('standalone');
});
test('PWA versioned assets use exact offline cache',async({page,context})=>{
 await page.goto(base+'/index.html');
 await page.evaluate(async()=>{
  await navigator.serviceWorker.register('app-platform-sw.js');
  await navigator.serviceWorker.ready;
 });
 await page.reload();
 await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller))).toBe(true);
 const path='app-tabs.css?v=offline-test';
 const online=await page.evaluate(async p=>{const r=await fetch(p);return {ok:r.ok,body:await r.text()};},path);
 expect(online.ok).toBe(true);
 const worker=context.serviceWorkers()[0];
 expect(worker).toBeTruthy();
 await worker.evaluate(()=>{self.fetch=()=>Promise.reject(new TypeError('Simulated network failure'));});
 await context.setOffline(true);
 try{
  const offline=await page.evaluate(async p=>{const r=await fetch(p);return {ok:r.ok,body:await r.text()};},path);
  expect(offline).toEqual(online);
  expect(await page.evaluate(async()=>{try{await fetch('app-tabs.css?v=never-cached');return false;}catch{return true;}})).toBe(true);
 }finally{await context.setOffline(false);}
});
