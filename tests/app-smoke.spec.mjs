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