// Published review routes only. Test the isolated fictional event, never live Springhaven.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const web='https://gavinolearygh.github.io/TIP_Website_v3.2.3/v4-preview/';
const base='https://gavinolearygh.github.io/TIPDailyPlatform/';
const showcase=web+'golf/partnerships/showcase/';
await mkdir('qa-artifacts',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const assertReady=async (dataset,expected)=>{
  const attr='data-'+dataset.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
  await p.locator('html['+attr+'="'+expected+'"],html['+attr+'="error"]').waitFor({state:'attached',timeout:120000});
  assert.equal(await p.evaluate(k=>document.documentElement.dataset[k],dataset),expected,await p.locator('body').innerText());
 };
 const noDev=async()=>assert.equal(await p.locator('a[href]').evaluateAll(a=>a.filter(x=>x.getClientRects().length&&/configure\.html|organiser\.html|commercial-partnership|course-development|marketing-partnerships|estate-back-nine/.test(x.href)).length),0);
 await p.goto(web+'golf/partnerships/');assert.equal(await p.locator('meta[name=tip-website-version]').getAttribute('content'),'4.9.4');
 await p.locator('.solution-hero-actions a[href="events/"]').click();assert.ok(p.url().endsWith('/golf/partnerships/events/'));
 await p.getByRole('link',{name:'Try the event demo'}).click();await assertReady('eventState','ready');
 assert.equal(p.url(),base+'partner-event/public.html');await noDev();
 assert.equal(await p.locator('#remaining').innerText(),'5');
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await p.screenshot({path:'qa-artifacts/public-event-mobile.png',fullPage:true});
 await p.locator('#enter').click();await assertReady('labState','playing');
 assert.ok(p.url().endsWith('/partner-event/play-public.html'));
 assert.equal(await p.locator('#technical').isVisible(),false);
 assert.equal(await p.locator('#event-attempt').innerText(),'Attempt 1 of 5');
 assert.ok(await p.locator('#course-view').isVisible());
 await p.screenshot({path:'qa-artifacts/public-event-gameplay.png'});
 // Use the real keyboard swing rather than developer shot injection.
 await p.locator('#course-view').focus();await p.keyboard.down('Space');await p.waitForTimeout(850);await p.keyboard.up('Space');
 await p.waitForURL('**/partner-event/public.html#player',{timeout:120000});await assertReady('eventState','result');
 assert.equal(await p.locator('#remaining').innerText(),'4');
 assert.equal(await p.locator('#attempt-list li').count(),1);
 assert.ok(await p.evaluate(()=>Object.keys(sessionStorage).some(k=>k.startsWith('tip.public-partnership.v1:'))&&!Object.keys(sessionStorage).some(k=>k.startsWith('tip.partner-event.'))));
 await p.locator('#finish').click();await assertReady('eventState','finished');
 await p.screenshot({path:'qa-artifacts/public-event-result.png',fullPage:true});
 await p.getByRole('link',{name:'Back to showcase'}).first().click();
 await p.waitForURL(showcase);
 await p.locator('.showcase-card a[href="../course/"]').click();assert.ok(p.url().endsWith('/golf/partnerships/course/'));
 await p.getByRole('link',{name:'View an example virtual course'}).click();
 await assertReady('terrainState','ready');assert.equal(p.url(),base+'estate-vegetation/public.html');await noDev();
 assert.equal(await p.locator('#export-plan').isVisible(),false);assert.equal(await p.locator('.routing-study').isVisible(),false);
 assert.ok(await p.locator('#map').isVisible());
 await p.screenshot({path:'qa-artifacts/public-course-map.png',fullPage:true});
 await p.locator('#aerial').click();await p.locator('#stage[data-view="aerial"]').waitFor({state:'visible',timeout:120000});
 assert.ok(await p.locator('#world').isVisible());
 await p.waitForTimeout(1200);await p.screenshot({path:'qa-artifacts/public-course-aerial.png',fullPage:true});
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 await p.getByRole('link',{name:'Back to showcase'}).click();await p.waitForURL(showcase);
 console.log('PASS PUBLIC PARTNERSHIP: TIPPartnerships → event solution → free event → real tee shot → result → showcase → course solution → interactive course map/aerial → showcase. Fixed session scope, hidden internal controls, no page errors.');
 await ctx.close();
}finally{await browser.close()}
