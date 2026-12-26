// Preview-only, non-mutating Chromium verification for TIP Design System 1.1.0.
import { chromium, webkit } from 'playwright';
import fs from 'node:fs/promises';
const origin='http://127.0.0.1:8765/v4-preview/';
const viewports=[[320,568],[375,667],[390,844],[430,932],[768,1024],[1363,936],[390,600],[667,375]];
const routes={home:'',golf:'golf/',partners:'golf/partnerships/',partnerEvents:'golf/partnerships/events/',partnerCourse:'golf/partnerships/course/',showcase:'golf/partnerships/showcase/',games:'games/',studio:'studio/',tipos:'tipos/'};
const clubhouse='https://gavinolearygh.github.io/TIPClubhouse/';
const products={
 TIPLinks:['Virtual Links Course','Playable Preview','Play TIPLinks','https://gavinolearygh.github.io/TIPDailyPlatform/tiplinks-estate-vegetation/'],
 'TIPDaily Springhaven':['Daily Challenge','Live','Play Now','https://www.theirishpar.com/DailyChallenge/'],
 TIPWars:['Golf Strategy Simulation','Playable Preview','Play TIPWars','https://gavinolearygh.github.io/TIPWars/'],
 TIPDots:['The Card Table','Playable Preview','Play TIPDots','https://gavinolearygh.github.io/TIPDots/'],
 TIPPuzzle:['Golf Logic Puzzles','Playable Preview','Play TIPPuzzle','https://gavinolearygh.github.io/TIPPuzzle/'],
 TIPStudio:['Build the Bag','Product Preview','Explore TIPStudio','https://gavinolearygh.github.io/TIPStudio/'],
 TIPCoach:['Tell · Ask · Explore','Product Preview','Explore TIPCoach','https://gavinolearygh.github.io/TIPOS_V3.0/'],
 TIP7:['Stretch & Strength','Product Preview','Explore TIP7','https://gavinolearygh.github.io/TIP7_v0.1/'],
 TIP9:['Swing & Skill','Product Preview','Explore TIP9','https://gavinolearygh.github.io/TIP9_v0.1/']
};
// Reproduce the reported issue away from the top of each page. The sticky
// header and document height/scroll offset must not change when the menu opens.
async function scrolledMenuChecks(page){
 const button=page.locator('.menu-toggle'),nav=page.locator('#navigation');
 // Locator.click() scrolls a sticky element's normal-flow location into view.
 // Use viewport coordinates for the already-visible header, like a real tap.
 const tap=async locator=>{const b=await locator.boundingBox();if(!b)throw Error('Header control missing');await page.mouse.click(b.x+b.width/2,b.y+b.height/2);};
 const geometry=()=>page.evaluate(()=>{
  const header=document.querySelector('.header').getBoundingClientRect();
  const menu=document.querySelector('#navigation').getBoundingClientRect();
  const first=document.querySelector('#navigation a').getBoundingClientRect();
  const last=document.querySelector('#navigation .nav-play').getBoundingClientRect();
  return {y:scrollY,docHeight:document.documentElement.scrollHeight,headerTop:header.top,headerBottom:header.bottom,headerHeight:header.height,navTop:menu.top,navBottom:menu.bottom,firstTop:first.top,firstBottom:first.bottom,lastTop:last.top,lastBottom:last.bottom,viewport:innerHeight};
 });
 await page.evaluate(()=>window.scrollTo({top:Math.min(900,document.documentElement.scrollHeight-innerHeight-10),behavior:'instant'}));
 const before=await geometry();
 await tap(button);
 const opened=await geometry();
 const samePosition=g=>Math.abs(g.y-before.y)<=1&&Math.abs(g.docHeight-before.docHeight)<=1&&Math.abs(g.headerHeight-before.headerHeight)<=1;
 const anchored=before.y>100&&Math.abs(before.headerTop)<=1&&await button.getAttribute('aria-expanded')==='true'&&await nav.isVisible()&&Math.abs(opened.navTop-opened.headerBottom)<=2&&opened.navBottom<=opened.viewport+1&&opened.firstTop>=opened.navTop-1&&opened.firstBottom<=opened.navBottom+1&&samePosition(opened);
 await nav.evaluate(el=>{el.scrollTop=el.scrollHeight});
 const bottom=await geometry();
 const reachable=bottom.lastTop>=bottom.navTop-1&&bottom.lastBottom<=bottom.navBottom+1&&samePosition(bottom);
 await page.keyboard.press('Escape');
 const escape=await button.getAttribute('aria-expanded')==='false'&&await button.evaluate(el=>el===document.activeElement)&&samePosition(await geometry());
 await tap(button);
 const reopened=await geometry();
 const reset=await nav.evaluate(el=>el.scrollTop===0)&&samePosition(reopened);
 await tap(button);
 const closed=await button.getAttribute('aria-expanded')==='false'&&samePosition(await geometry());
 await tap(button);
 const switcher=page.locator('.tip-app-header__menu');await tap(switcher);
 const exclusive=await button.getAttribute('aria-expanded')==='false'&&await switcher.getAttribute('aria-expanded')==='true'&&samePosition(await geometry());
 await page.keyboard.press('Escape');
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 const result={scrolledMenuAnchored:anchored,scrolledMenuLastLinkReachable:reachable,scrolledMenuEscape:escape,scrolledMenuReopen:reset,scrolledMenuToggleClose:closed,scrolledMenuProductSwitcher:exclusive};if(!Object.values(result).every(Boolean))console.log("SCROLLED MENU DIAGNOSTIC "+JSON.stringify({url:page.url(),before,opened,bottom,reopened,result}));return result;
}
// Check actual animation behaviour, isolation, timing and reduced-motion fallback.
async function livePulseChecks(engine){
 const page=await engine.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
 await page.goto(origin);
 const normal=await page.evaluate(async()=>{
  const dot=document.querySelector('.quick-play .availability.live>span'),badge=dot.parentElement;
  const style=getComputedStyle(dot),other=[...document.querySelectorAll('.availability>span')].filter(d=>d!==dot);
  const animation=dot.getAnimations().find(a=>a.animationName==='tip-live-pulse');
  const duration=style.animationDuration,repeat=style.animationIterationCount,color=style.backgroundColor;
  const before=dot.getBoundingClientRect(),badgeBefore=badge.getBoundingClientRect();
  if(!animation)return {pass:false,reason:'missing pulse'};
  animation.pause();await animation.ready;
  animation.currentTime=0;const start=getComputedStyle(dot).boxShadow;
  animation.currentTime=1000;const middle=getComputedStyle(dot).boxShadow;
  animation.currentTime=1900;const end=getComputedStyle(dot).boxShadow;
  const after=dot.getBoundingClientRect(),badgeAfter=badge.getBoundingClientRect();
  const stable=(a,b)=>['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<.1);
  const result={duration,repeat,start,middle,end,pass:duration==='3s'&&repeat==='infinite'&&start!==middle&&middle!==end&&stable(before,after)&&stable(badgeBefore,badgeAfter)&&getComputedStyle(dot).opacity==='1'&&getComputedStyle(dot).backgroundColor===color&&other.every(d=>getComputedStyle(d).animationName==='none')};
  return result;
 });
 await page.close();
 // Inspect motion preference changes on a fresh page with an untouched CSS
 // animation. Programmatic WAAPI pause/seek/play changes animation ownership
 // in Chromium and is not a visitor behaviour.
 const motionPage=await engine.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
 await motionPage.goto(origin);
 const running=await motionPage.evaluate(()=>getComputedStyle(document.querySelector('.quick-play .availability.live>span')).animationName==='tip-live-pulse');
 await motionPage.emulateMedia({reducedMotion:'reduce'});
 // Media changes and animation cancellation may be applied on the next rendering frame.
 const reducedState=()=>{const dot=document.querySelector('.quick-play .availability.live>span'),s=getComputedStyle(dot);return {preference:matchMedia('(prefers-reduced-motion:reduce)').matches,animation:s.animationName,shadow:s.boxShadow,opacity:s.opacity,active:dot.getAnimations().filter(a=>a.playState!=='idle').length}};
 await motionPage.waitForFunction(()=>{const d=document.querySelector('.quick-play .availability.live>span'),s=getComputedStyle(d);return matchMedia('(prefers-reduced-motion:reduce)').matches&&s.animationName==='none'&&s.boxShadow==='none'&&d.getAnimations().every(a=>a.playState==='idle')},null,{timeout:4000}).catch(()=>{});
 const state=await motionPage.evaluate(reducedState);
 const reduced=running&&state.preference&&state.animation==='none'&&state.shadow==='none'&&state.opacity==='1'&&state.active===0;
 await motionPage.close();return {normal,reduced,state,pass:normal.pass&&reduced};
}
await fs.mkdir('qa-artifacts',{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
const report=[];let failed=0;
for(const [width,height] of viewports){
 for(const [route,path] of Object.entries(routes)){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  try{
   await page.goto(origin+path,{waitUntil:'load'});
   await page.evaluate(async()=>{await document.fonts.ready;for(const i of document.images){i.loading='eager';try{await i.decode()}catch{}}});
   const result=await page.evaluate(({products,route,path,clubhouse})=>{
    const checks={};const root=document.documentElement;
    checks.noOverflow=root.scrollWidth<=root.clientWidth+1;
    checks.images=[...document.images].every(i=>i.complete&&i.naturalWidth>0&&i.hasAttribute('alt'));
    checks.metadata=document.querySelector('meta[name="robots"]').content==='noindex,nofollow'&&document.querySelector('meta[name="tip-design-system"]').content==='1.1.0'&&document.querySelector('meta[name="tip-website-version"]').content==='4.9.6'&&document.querySelector('link[rel="canonical"]').href==='https://www.theirishpar.com/'+path;
    const expected={home:Object.keys(products),golf:['TIPLinks','TIPDaily Springhaven'],games:['TIPWars','TIPDots','TIPPuzzle'],tipos:['TIPCoach','TIP7','TIP9'],studio:['TIPStudio'],partners:[],partnerEvents:[],partnerCourse:[],showcase:[]}[route];
    const cards=[...document.querySelectorAll('[data-product]')];
    checks.brand=document.querySelector('meta[name="tipcore-brand-version"]').content==='0.4.0'&&document.querySelector('meta[name="tipcore-registry-version"]').content==='2.0.0'&&[...document.querySelectorAll('#navigation a,footer nav a')].filter(a=>a.textContent.trim()==='TIPTraining').length===2&&!/\bTIPOS\b/.test(document.body.innerText)&&![...document.querySelectorAll('[alt],[aria-label],meta[name="description"],meta[property="og:title"],meta[name="twitter:title"]')].some(e=>/\bTIPOS\b/.test(e.alt||e.getAttribute('aria-label')||e.content||''));
    checks.cards=cards.length===expected.length&&cards.every((c,i)=>{
     const n=c.dataset.product,[d,s,a,h]=products[n];return (route==='home'&&n==='TIPStudio'?!c.querySelector('img,.product-shot'):c.querySelector('img')?.naturalWidth>0)&& expected[i]===n&&c.querySelector('h3').textContent===n&&(route==='home'&&n==='TIPStudio'?document.querySelector('#studio h2').textContent===d+'.':c.querySelector('.product-tag')?.textContent===d)&&c.querySelector('.availability').textContent.trim()===s&&c.querySelector('.btn').textContent.trim().startsWith(route==='home'&&n==='TIPDaily Springhaven'?"Play today's challenge":a)&&c.querySelector('.btn').href===h;
    });
    checks.clubhouse=[...document.querySelectorAll('#navigation a,footer nav a')].filter(a=>a.href===clubhouse).length===2&&(route!=='home'||document.querySelector('.master-actions a[href="'+clubhouse+'"]')&&document.querySelector('#clubhouse a[href="'+clubhouse+'"]')&&document.querySelector('#clubhouse img')?.naturalWidth>0);
    checks.targets=[...document.querySelectorAll('.btn,.menu-toggle,#navigation a,.brand,.tip-app-header__menu')].filter(a=>a.getClientRects().length).every(a=>{const b=a.getBoundingClientRect();return b.width>=47.5&&b.height>=47.5});
    checks.internalAnchors=[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(decodeURIComponent(a.hash.slice(1))));
    checks.availabilityGeometry=cards.every(c=>{const b=c.querySelector('.availability').getBoundingClientRect();return b.height>=29.5&&b.width<=c.getBoundingClientRect().width});
    checks.partnerNav=document.querySelector('#navigation .nav-partners')?.href.endsWith('/golf/partnerships/')&&document.querySelector('#navigation .nav-partners').textContent.trim()==='TIPPartnerships'&&[...document.querySelectorAll('footer nav a')].some(a=>a.href.endsWith('/golf/partnerships/')&&a.textContent.trim()==='TIPPartnerships');
    const navLabels=sel=>[...document.querySelectorAll(sel)].map(a=>a.textContent.trim().replace(/\s+↗$/,'')).join('|');
    checks.mainNavOrder=navLabels('#navigation a')==='TIPGolf|TIPPartnerships|TIPGames|TIPStudio|TIPTraining|Our Story|TIPClubhouse|Play Now';
    checks.footerNavOrder=navLabels('footer nav a')==='TIPGolf|TIPPartnerships|TIPGames|TIPStudio|TIPTraining|TIPClubhouse|Contact';
    if(route==='home'){
     const club=document.querySelector('#clubhouse'),showcase=club.querySelector('.clubhouse-showcase'),panels=[...showcase.querySelectorAll('.clubhouse-panel')],sb=showcase.getBoundingClientRect(),pb=panels.map(p=>p.getBoundingClientRect());
     checks.clubhouseCopy=club.querySelector('h2').textContent==='Did you touch golf today?'&&club.querySelector('.lead').textContent==='Play a little. Learn something new. Work on your game. Make golf part of every day, wherever you are.'&&club.querySelector('.availability').textContent.trim()==='Product Preview'&&club.querySelectorAll('a').length===1&&club.querySelector('a').href===clubhouse&&club.querySelector('a').textContent.trim().startsWith('Open TIPClubhouse');
     const frames=panels.map(p=>p.querySelector('.clubhouse-panel-image').getBoundingClientRect());
     checks.clubhouseComposition=panels.length===4&&panels.map(p=>p.querySelector('figcaption').textContent).join('|')==='Play a hole.|Play a game.|Learn something.|Work on your game.'&&panels.map(p=>p.querySelector('img').getAttribute('src')).join('|')==='media/tiplinks-hole6-flyover-v48.jpg|media/tipdots-v44.webp|media/tipstudio-education-v45.webp|media/tip7-v44.webp'&&panels.every(p=>p.querySelector('img').naturalWidth>0&&p.querySelector('img').alt&&!p.querySelector('a,button,.availability'))&&sb.width>sb.height&&sb.left>=0&&sb.right<=innerWidth+1&&pb.every(b=>b.left>=sb.left&&b.right<=sb.right&&b.top>=sb.top&&b.bottom<=sb.bottom&&Math.abs(b.width-pb[0].width)<=1)&&Math.abs(pb[0].top-pb[1].top)<=1&&Math.abs(pb[2].top-pb[3].top)<=1&&pb[2].top>=Math.max(pb[0].bottom,pb[1].bottom)&&Math.abs(pb[0].left-pb[2].left)<=1&&Math.abs(pb[1].left-pb[3].left)<=1&&pb[1].left>=pb[0].right-1&&frames.every(b=>Math.abs(b.width/b.height-16/9)<.035)&&!club.querySelector('.clubhouse-shot');
     checks.clubhouseCaptions=panels.every(p=>{const c=p.querySelector('figcaption');return c.scrollWidth<=c.clientWidth+1&&getComputedStyle(c).fontSize.replace('px','')>=12});
     checks.liveReducedMotion=getComputedStyle(document.querySelector('.quick-play .availability.live>span')).animationName==='none';
     const studio=document.querySelector('#studio'),workshop=studio.querySelector('.home-workshop'),digital=studio.querySelector('[data-product="TIPStudio"]'),photo=studio.querySelector('.workshop-photo'),offerings=studio.querySelector('.studio-offerings');
     const wb=workshop.getBoundingClientRect(),db=digital.getBoundingClientRect(),pbPhoto=photo.getBoundingClientRect(),ob=offerings.getBoundingClientRect();
     checks.workshopFirst=workshop.parentElement===offerings&&digital.parentElement===offerings&&wb.bottom<db.top&&Math.abs(wb.left-db.left)<=1&&workshop.querySelector('h3').textContent==='The Workshop'&&workshop.querySelector('.availability').textContent.trim()==='In Operation'&&workshop.querySelector('.availability').classList.contains('service')&&!workshop.querySelector('.availability.live')&&!workshop.hasAttribute('data-product');
     checks.studioSimplified=studio.querySelectorAll('a').length===2&&studio.querySelectorAll('img').length===1&&studio.querySelectorAll('.studio-offering').length===2&&studio.querySelector('h2').textContent==='Build the Bag.'&&!studio.querySelector('.studio-digital-heading,figcaption,.section-head p:not(.eyebrow),.product-tag')&&photo.parentElement===offerings.parentElement&&photo.nextElementSibling===offerings;
     const content=digital.querySelector('.game-content').getBoundingClientRect(),workshopContent=workshop.querySelector('.game-content').getBoundingClientRect();
     const comparable=['backgroundColor','borderColor','borderRadius','borderWidth','display'],contentProps=['paddingTop','paddingRight','paddingBottom','paddingLeft','gap','fontFamily'],buttonProps=['backgroundColor','borderColor','borderRadius','fontSize','fontWeight','minHeight'];
     const matching=(a,b,props)=>props.every(prop=>getComputedStyle(a)[prop]===getComputedStyle(b)[prop]);
     checks.studioOfferingAlignment=Math.abs(wb.width-db.width)<=1&&Math.abs(wb.height-db.height)<=1&&matching(workshop,digital,comparable)&&matching(workshop.querySelector('.game-content'),digital.querySelector('.game-content'),contentProps)&&matching(workshop.querySelector('h3'),digital.querySelector('h3'),['fontFamily','fontWeight','fontSize','color'])&&matching(workshop.querySelector('.btn'),digital.querySelector('.btn'),buttonProps)&&getComputedStyle(workshop).backgroundColor==='rgb(255, 255, 255)'&&workshop.querySelector('.btn-outline')&&digital.querySelector('.btn-outline')&&Math.abs(workshop.querySelector('.availability').getBoundingClientRect().height-digital.querySelector('.availability').getBoundingClientRect().height)<=1;
     checks.studioTextOnly=![...offerings.querySelectorAll('img,.product-shot,.studio-shot')].length&&Math.abs(content.width-(db.width-2))<=2&&Math.abs(content.left-db.left)<=2&&Math.abs(workshopContent.width-(wb.width-2))<=2&&Math.abs(workshopContent.left-wb.left)<=2&&digital.querySelector('h3').textContent==='TIPStudio';
     checks.workshopPhotoCrop=photo.src.endsWith('/media/tipstudio-workshop-v491.webp')&&photo.naturalWidth===1536&&pbPhoto.width>0&&Math.abs(pbPhoto.width/pbPhoto.height-16/9)<.05&&(innerWidth<=900?pbPhoto.bottom<ob.top&&Math.abs(pbPhoto.width-ob.width)<=1:pbPhoto.right<ob.left);
     checks.workshopActions=workshop.querySelector('.btn').href.endsWith('/studio/#craft')&&workshop.querySelectorAll('a').length===1&&digital.querySelectorAll('a').length===1;
     checks.workshopTransition=getComputedStyle(document.querySelector('#studio')).backgroundColor!==getComputedStyle(document.querySelector('#games')).backgroundColor&&getComputedStyle(document.querySelector('#studio')).backgroundColor!==getComputedStyle(document.querySelector('#tipos')).backgroundColor;
     checks.digitalSupport=digital.innerText.includes('My Bag')&&digital.querySelector('.availability').textContent.trim()==='Product Preview'&&!document.querySelector('main').innerText.includes('My Bag is a future capability');
     const homepageSections=[...document.querySelectorAll('main>section[id]')].map(el=>el.id).filter(id=>id!=='pillars');
     checks.homeSectionOrder=JSON.stringify(homepageSections)===JSON.stringify(['golf','partnerships','games','studio','tipos','clubhouse','story','contact']);
     checks.golfPlayerOnly=document.querySelectorAll('#golf [data-product]').length===2&&!document.querySelector('main .community-card,main .partnership-feature')&&!/Special Events|TIP Golf News/.test(document.querySelector('main').innerText);
     checks.partnerInvitation=document.querySelector('#partnerships h2')?.textContent==='Engage your golfers. Connect your community.'&&document.querySelector('#partnerships .btn')?.href.endsWith('/golf/partnerships/')&&document.querySelector('#partnerships .home-partnership-copy p:last-child')?.textContent==='Give your members, players and supporters new ways to enjoy golf through virtual courses, signature-hole challenges and bespoke events.'&&[...document.querySelectorAll('#partnerships li')].map(el=>el.textContent).join('|')==='Golf clubs|Charities|Event organisers';
     const quick=document.querySelector('.quick-play a');checks.quickPlay=quick.href==='https://www.theirishpar.com/DailyChallenge/';
     if(innerWidth<=430&&innerHeight>=568)checks.quickPlayInFirstViewport=quick.getBoundingClientRect().bottom<=innerHeight+1;
     if(innerWidth<=760){const pillars=[...document.querySelectorAll('.pillar')];checks.compactPillars=pillars[0].getBoundingClientRect().top===pillars[1].getBoundingClientRect().top&&pillars[2].getBoundingClientRect().top===pillars[3].getBoundingClientRect().top;}
    }
    if(route==='home'||route==='golf')checks.currentTIPLinksImage=document.querySelector('[data-product="TIPLinks"] img')?.src.endsWith('/media/tiplinks-hole6-flyover-v48.jpg');
    if(route==='studio'){
     const craft=document.querySelector('#craft'),services=document.querySelector('#services'),enquiry=document.querySelector('#enquiry'),app=document.querySelector('#tipstudio');
     checks.workshopFirst=craft.getBoundingClientRect().top<services.getBoundingClientRect().top&&services.getBoundingClientRect().top<enquiry.getBoundingClientRect().top&&enquiry.getBoundingClientRect().bottom<app.getBoundingClientRect().top&&!craft.querySelector('.availability')&&craft.querySelector('img').src.endsWith('/media/tipstudio-workshop-v491.webp')&&craft.querySelector('img').naturalWidth===1536&&!craft.querySelector('figcaption');
     checks.workshopServices=[...services.querySelectorAll('h3')].map(x=>x.textContent).join('|')==='Club building|Equipment checks|Repairs & restoration|Personalisation';
     checks.studioEnquiry=enquiry.querySelector('.btn-green').href==='mailto:theirishpar@gmail.com?subject=The%20Irish%20Par%20Studio%20Enquiry'&&enquiry.querySelector('.btn-outline').href==='https://www.instagram.com/theirishpar/';
     checks.digitalSupport=app.querySelector('.availability').textContent.trim()==='Product Preview'&&!!app.querySelector('a[href="https://gavinolearygh.github.io/TIPStudio/#/understand"]')&&!!app.querySelector('a[href="https://gavinolearygh.github.io/TIPStudio/#/bag"]')&&!app.innerText.includes('future capability');
    }
    if(route==='golf')checks.supportingDestinations=['events','tgn','partnerships'].every(id=>document.getElementById(id));
    if(route==='partners'){
     checks.partnerContent=['opportunities','showcase','process','enquire'].every(id=>document.getElementById(id))&&document.querySelectorAll('.solution-card').length===2;
     checks.conversionHeadline=document.querySelector('.solutions-hero h1').textContent==='Give your golfers more reasons to play.';
     const solutions=[...document.querySelectorAll('.solution-card')];
     checks.solutionCards=solutions.map(c=>c.querySelector('h2').textContent).join('|')==='Virtual Golf Events|Your Virtual Golf Course'&&solutions[0].querySelector('.btn').href.endsWith('/golf/partnerships/events/')&&solutions[1].querySelector('.btn').href.endsWith('/golf/partnerships/course/');
     const heroActions=[...document.querySelectorAll('.solution-hero-actions .btn')];
     checks.solutionActions=heroActions.length===2&&heroActions[0].href.endsWith('/golf/partnerships/events/')&&heroActions[1].href.endsWith('/golf/partnerships/course/');
     if(innerWidth<=430&&innerHeight>=568)checks.bothSolutionsInFirstViewport=heroActions.every(a=>a.getBoundingClientRect().bottom<=innerHeight+1);
     checks.scopeLater=!/permissions|suitability|agreed scope/.test(document.querySelector('.partner-hero').innerText+' '+document.getElementById('opportunities').innerText)&&document.getElementById('process').innerText.includes('permissions');
     checks.proofStatus=[...document.querySelectorAll('.solution-proof-card .availability')].map(a=>a.textContent.trim()).join('|')==='Live|Playable Preview';
     checks.proofRoutes=document.querySelector('.solution-proof-card a').href==='https://www.theirishpar.com/DailyChallenge/'&&document.querySelectorAll('.solution-proof-card a')[1].href.endsWith('/golf/partnerships/showcase/');
     checks.enquiry=document.querySelector('#enquire .btn').href.startsWith('mailto:theirishpar@gmail.com?subject=TIPGolf%20Partnership%20Enquiry&body=');
    }
    if(route==='partnerEvents'||route==='partnerCourse'){
     const event=route==='partnerEvents';
     checks.solutionContent=['formats','demo','process','enquire'].every(id=>document.getElementById(id))&&document.querySelectorAll('.solution-format-grid article').length===3;
     const heroCTA=document.querySelector('.solution-hero-actions .btn');checks.enquiryAction=heroCTA.hash==='#enquire';
     if(innerWidth<=430&&innerHeight>=568)checks.enquiryInFirstViewport=heroCTA.getBoundingClientRect().bottom<=innerHeight+1;
     checks.solutionHeadline=document.querySelector('h1').textContent===(event?'Bring your golfing community together.':'Bring your own course into the digital world.');
     const demo=document.querySelector('#demo .solution-evidence-copy .btn');
     checks.focusedDemo=demo.href==='https://gavinolearygh.github.io/TIPDailyPlatform/'+(event?'partner-event/public.html':'estate-vegetation/public.html')&&document.querySelector('#demo .availability').textContent.trim()==='Playable Preview'&&!!document.querySelector('.solution-evidence-art img')?.naturalWidth;
     const mail=new URL(document.querySelector('#enquire .btn').href);
     checks.tailoredEnquiry=mail.protocol==='mailto:'&&mail.pathname==='theirishpar@gmail.com'&&mail.searchParams.get('subject')==='TIPGolf Partnership Enquiry - '+(event?'Virtual Golf Event':'Virtual Course')&&mail.searchParams.get('body').includes(event?'Event date or target period:':'Course location:')&&mail.searchParams.get('body').includes(event?'Intended participants / audience:':'Preferred scope');
     checks.demoDisclosure=event?document.querySelector('#demo').innerText.includes('Fictional event. No actual donation, prize or live leaderboard.'):document.querySelector('figcaption').textContent.includes('not a partner-course replica')&&document.querySelector('.partner-proof .availability').textContent.trim()==='Live';
     checks.solutionCrossLinks=!!document.querySelector('#enquire a[href="../'+(event?'course':'events')+'/"]')&&!!document.querySelector('#enquire a[href="../"]');
     checks.scopeLater=!/permissions|suitability/.test(document.querySelector('.solutions-hero').innerText)&&document.getElementById('process').innerText.includes('permissions');
    }
    if(route==='showcase'){checks.solutionReturnLinks=!!document.querySelector('.showcase-card a[href="../events/"]')&&!!document.querySelector('.showcase-card a[href="../course/"]');checks.showcaseCards=document.querySelectorAll('.showcase-card').length===2;checks.publicDemos=[...document.querySelectorAll('.showcase-card .btn')].map(a=>a.href).join('|')==='https://gavinolearygh.github.io/TIPDailyPlatform/partner-event/public.html|https://gavinolearygh.github.io/TIPDailyPlatform/estate-vegetation/public.html';checks.noDeveloperLinks=![...document.querySelectorAll('a[href]')].some(a=>/configure\.html|organiser\.html|commercial-partnership|course-development|marketing-partnerships/.test(a.href));checks.enquiry=document.querySelector('#enquire .btn').href.startsWith('mailto:theirishpar@gmail.com?subject=TIPGolf%20Partnership%20Enquiry');}
    return {checks,width:innerWidth,height:innerHeight,header:document.querySelector('.header').getBoundingClientRect().height,scrollWidth:root.scrollWidth,clientWidth:root.clientWidth,cardCount:cards.length};
   },{products,route,path,clubhouse});
   if(width<=1200){
    const button=page.locator('.menu-toggle');await button.click();
    result.checks.menuOpened=await button.getAttribute('aria-expanded')==='true'&&await page.locator('#navigation').isVisible();
    result.checks.menuVisualOrder=await page.evaluate(()=>{const a=[...document.querySelectorAll('#navigation a')].map(a=>a.getBoundingClientRect());return a.every((r,i)=>i===0||r.top>=a[i-1].bottom-1)});
    if(route==='home'&&width===390&&height===844)await page.screenshot({path:'qa-artifacts/home-mobile-navigation.png',animations:'disabled'});
    await page.keyboard.press('Escape');
    result.checks.menuEscape=await button.getAttribute('aria-expanded')==='false'&&await button.evaluate(el=>el===document.activeElement);
    Object.assign(result.checks,await scrolledMenuChecks(page));
   }else{
    result.checks.desktopNavigation=await page.locator('#navigation').isVisible();
    result.checks.menuVisualOrder=await page.evaluate(()=>{const a=[...document.querySelectorAll('#navigation a')].map(a=>a.getBoundingClientRect());return a.every((r,i)=>i===0||r.left>=a[i-1].right-1)});
   }
   const switcher=page.locator('.tip-app-header__menu');const panel=page.locator('.tip-product-nav');
   if(width<=1200)result.checks.mobileMenuLabels=await page.locator('.menu-toggle .menu-word').isVisible()&&await switcher.locator('.switcher-label').isVisible();
   await switcher.click();
   result.checks.switcherOpen=await panel.isVisible()&&await switcher.getAttribute('aria-expanded')==='true';
   result.checks.switcherGroups=JSON.stringify(await panel.locator('h3').allTextContents())===JSON.stringify(['TIPGolf · Play the Course','TIPGames · Play the Game','TIPStudio · Build the Bag','TIPTraining · Build the Player']);
   result.checks.switcherRows=await panel.locator('a[data-tip-external]').count()===9&&await panel.locator('.tip-switcher-home').getAttribute('href')===clubhouse;
   result.checks.switcherDestinations=await panel.locator('a[data-tip-external]').evaluateAll((rows,products)=>rows.every((row,i)=>row.querySelector('span').childNodes[0].textContent===Object.keys(products)[i]&&row.href===Object.values(products)[i][3]&&row.querySelector('.tip-product-nav__status').textContent===Object.values(products)[i][1]),products);
   result.checks.switcherGeometry=await panel.evaluate(p=>{const b=p.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1&&[...p.querySelectorAll('a,button')].every(a=>a.getBoundingClientRect().height>=47.5&&a.getBoundingClientRect().width>=47.5)});
   await page.keyboard.press('Escape');result.checks.switcherEscape=await switcher.getAttribute('aria-expanded')==='false'&&await switcher.evaluate(el=>el===document.activeElement);
   await switcher.click();await panel.locator('.tip-product-nav__close').click();
   result.checks.switcherClose=await switcher.getAttribute('aria-expanded')==='false'&&await switcher.evaluate(el=>el===document.activeElement);
   if((['home','studio','partners','partnerEvents','partnerCourse','showcase'].includes(route))&&(width===390&&height===844||width===1363)){
    await page.screenshot({path:'qa-artifacts/'+route+'-'+width+'x'+height+'.png',fullPage:true,animations:'disabled'}); await page.screenshot({path:'qa-artifacts/'+route+'-hero-'+width+'x'+height+'.png',animations:'disabled'});
    if(route==='partners')await page.locator('#opportunities').screenshot({path:'qa-artifacts/partners-offers-'+width+'x'+height+'.png',animations:'disabled'});
    if(route==='home')await page.locator('#clubhouse').screenshot({path:'qa-artifacts/home-clubhouse-'+width+'x'+height+'.png',animations:'disabled'});
    if(route==='home')await page.locator('#studio').screenshot({path:'qa-artifacts/home-workshop-'+width+'x'+height+'.png',animations:'disabled'});
    if(route==='home')await page.locator('#partnerships').screenshot({path:'qa-artifacts/home-partnerships-'+width+'x'+height+'.png',animations:'disabled'});
    if(route==='home'&&width===1363)for(const name of Object.keys(products))await page.locator('[data-product="'+name+'"]').screenshot({path:'qa-artifacts/card-'+name+'.png',animations:'disabled'});
   }
   result.checks.noConsoleOrLocalNetworkErrors=errors.length===0;
   const pass=Object.values(result.checks).every(Boolean);if(!pass)failed++;
   report.push({route,...result,errors,result:pass?'PASS':'CHECK'});
   console.log(JSON.stringify(report.at(-1)));
  }catch(e){failed++;report.push({route,width,height,result:'NOT TESTED',error:e.message});console.error(e.message)}
  await page.close();
 }
}
// V4.9.6 preserves homepage geometry above Studio and the relative geometry after Studio.
const baselineComparisons=[];
if(process.env.TIP_BASELINE_ORIGIN){
 for(const [width,height] of [[320,568],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  const measure=async url=>{
   await page.goto(url,{waitUntil:'load'});await page.evaluate(async()=>{await document.fonts.ready;for(const img of document.images){img.loading='eager';try{await img.decode()}catch{}}});
   return page.evaluate(()=>({documentHeight:document.documentElement.scrollHeight,firstLiveActionBottom:Math.round(document.querySelector('main a[href="https://www.theirishpar.com/DailyChallenge/"]').getBoundingClientRect().bottom),heroHeight:Math.round(document.querySelector('.master-hero').getBoundingClientRect().height),gamesOffset:Math.round(document.querySelector('#games').getBoundingClientRect().top),studioOffset:Math.round(document.querySelector('#studio').getBoundingClientRect().top),photoHeight:Math.round(document.querySelector('#studio .workshop-photo').getBoundingClientRect().height),workshopHeight:Math.round(document.querySelector('#studio .home-workshop').getBoundingClientRect().height),digitalHeight:Math.round(document.querySelector('#studio .studio-digital').getBoundingClientRect().height),trainingOffset:Math.round(document.querySelector('#tipos').getBoundingClientRect().top),clubhouseOffset:Math.round(document.querySelector('#clubhouse').getBoundingClientRect().top),clubhouseHeight:Math.round(document.querySelector('#clubhouse').getBoundingClientRect().height)}));
  };
  const before=await measure(process.env.TIP_BASELINE_ORIGIN),after=await measure(origin);
  const comparison={width,height,before,after,reductionPercent:Math.round(100*(before.documentHeight-after.documentHeight)/before.documentHeight),studioReductionPercent:Math.round(100*((before.trainingOffset-before.studioOffset)-(after.trainingOffset-after.studioOffset))/(before.trainingOffset-before.studioOffset)),pass:after.clubhouseOffset-after.trainingOffset===before.clubhouseOffset-before.trainingOffset&&after.clubhouseHeight===before.clubhouseHeight&&after.photoHeight===before.photoHeight&&after.studioOffset===before.studioOffset&&after.heroHeight===before.heroHeight&&after.gamesOffset===before.gamesOffset&&after.firstLiveActionBottom===before.firstLiveActionBottom&&after.firstLiveActionBottom<=height+1};
  baselineComparisons.push(comparison);console.log('MOBILE_COMPARISON '+JSON.stringify(comparison));if(!comparison.pass)failed++;
  await page.close();
 }
}
// Exercise both conversion paths, legacy entry points and focused showcase return links.
const journey=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
await journey.goto(origin);await journey.locator('.menu-toggle').click();await journey.locator('#navigation .nav-partners').click();
const navPass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/');
await journey.locator('.solution-hero-actions a[href="events/"]').click();
const eventPass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/events/');
await journey.locator('.solution-hero-actions a[href="#enquire"]').click();
const eventEnquire=new URL(journey.url()).hash==='#enquire'&&await journey.locator('#enquire .btn').getAttribute('href').then(h=>h.includes('TIPGolf%20Partnership%20Enquiry%20-%20Virtual%20Golf%20Event'));
await journey.locator('#enquire a[href="../course/"]').click();
const coursePass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/course/');
await journey.locator('.solution-hero-actions a[href="#enquire"]').click();
const courseEnquire=new URL(journey.url()).hash==='#enquire'&&await journey.locator('#enquire .btn').getAttribute('href').then(h=>h.includes('TIPGolf%20Partnership%20Enquiry%20-%20Virtual%20Course'));
await journey.locator('#enquire a[href="../"]').click();
const backPass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/');
await journey.goto(origin);await journey.locator('#partnerships .btn').click();
const homePass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/')&&await journey.locator('h1').textContent()==='Give your golfers more reasons to play.';
await journey.locator('.solution-hero-actions a[href="course/"]').click();
const directCoursePass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/course/');
await journey.goto(origin+'golf/#partnerships');await journey.locator('#partnerships .btn').click();
const legacyPass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/');
await journey.locator('#showcase a[href="showcase/"]').click();
const showcasePass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/showcase/');
await journey.locator('.showcase-card a[href="../events/"]').click();
const returnEventPass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/events/');
await journey.goto(origin+'golf/partnerships/showcase/');await journey.locator('.showcase-card a[href="../course/"]').click();
const returnCoursePass=new URL(journey.url()).pathname.endsWith('/golf/partnerships/course/');
await journey.goto(origin);await journey.locator('.home-workshop .btn').click();
const workshopPass=new URL(journey.url()).pathname.endsWith('/studio/')&&new URL(journey.url()).hash==='#craft'&&await journey.locator('#craft').isVisible();
const workshopEnquire=await journey.locator('#enquiry .btn-green').isVisible()&&await journey.locator('#enquiry .btn-green').getAttribute('href').then(h=>h.startsWith('mailto:theirishpar@gmail.com?subject=The%20Irish%20Par%20Studio%20Enquiry'));
const journeyChecks={workshopPass,workshopEnquire,navPass,eventPass,eventEnquire,coursePass,courseEnquire,backPass,homePass,directCoursePass,legacyPass,showcasePass,returnEventPass,returnCoursePass};const journeyPass=Object.values(journeyChecks).every(Boolean);
console.log('PARTNER_JOURNEY '+JSON.stringify({...journeyChecks,journeyPass}));if(!journeyPass)failed++;await journey.close();

// Verify external destination reachability with read-only GETs, no game actions or data writes.
const external=[];
if(!process.env.TIP_BRAND_ISOLATED)for(const [name,[,,,url]] of [...Object.entries(products),['TIPClubhouse',['','','',clubhouse]]]){
 try{const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});await page.waitForTimeout(1000);const title=await page.title();const status=response?.status();external.push({name,url,status,title,result:status>=200&&status<400?'REACHABLE':'CHECK'});if(name!=='TIPDaily Springhaven'&&status>=200&&status<400){const body=(await page.locator('body').innerText()).slice(0,1200);const header=(await page.locator('header').first().innerText().catch(()=>''));const image=await page.screenshot({path:'qa-artifacts/product-reference-'+name+'.jpg',type:'jpeg',quality:70,animations:'disabled'});console.log('PRODUCT_REFERENCE '+JSON.stringify({name,title,header,body:body.slice(0,500),length:image.length}));}await page.close()}
 catch(e){external.push({name,url,result:'NOT TESTED',error:e.message})}
}
const projectionContext=await browser.newContext();
await projectionContext.route('https://gavinolearygh.github.io/TIP_Website_v3.2.3/**',async route=>{
 const original=new URL(route.request().url());const target='http://127.0.0.1:8765'+original.pathname.replace('/TIP_Website_v3.2.3','')+original.search;const response=await route.fetch({url:target});await route.fulfill({response});
});
const projectedPage=await projectionContext.newPage();
await projectedPage.goto('https://gavinolearygh.github.io/TIP_Website_v3.2.3/v4-preview/');
await projectedPage.locator('.tip-app-header__menu').click();
const projectedRow=projectedPage.locator('.tip-product-nav a[data-tip-external]').filter({hasText:'TIPDaily Springhaven'});
const projectionPass=await projectedRow.getAttribute('href')==='https://gavinolearygh.github.io/TIPOS_V3.0/daily-challenge/'&&await projectedRow.locator('.tip-product-nav__status').textContent()==='Playable Preview'&&await projectedPage.locator('[data-product="TIPDaily Springhaven"] .btn').getAttribute('href')==='https://www.theirishpar.com/DailyChallenge/';
console.log('PAGES PROJECTION: '+(projectionPass?'PASS':'FAIL'));if(!projectionPass)failed++;
await projectionContext.close();
const linkAudit=[]; const ctx=await browser.newContext();const p=await ctx.newPage();const urls=new Set();for(const path of Object.values(routes)){await p.goto(origin+path);for(const href of await p.locator('a[href]').evaluateAll(a=>a.map(x=>x.href)))urls.add(href)}for(const href of urls){if(href.startsWith('mailto:')){linkAudit.push({href,result:'MAILTO PRESERVED — not sent'});continue}try{const u=new URL(href);if(u.origin===new URL(origin).origin){const r=await p.goto(href);const exists=!u.hash||await p.evaluate(()=>!!document.getElementById(decodeURIComponent(location.hash.slice(1))));linkAudit.push({href,status:r?.status()??200,fragment:exists,result:exists&&(r?.ok()??true)?'PASS':'CHECK'})}else if(!process.env.TIP_BRAND_ISOLATED&&href!==clubhouse&&!Object.values(products).some(x=>x[3]===href)){const r=await ctx.request.get(href,{timeout:12000,maxRedirects:6});linkAudit.push({href,status:r.status(),result:r.ok()?'REACHABLE':'CHECK'})}}catch(e){linkAudit.push({href,result:'NOT TESTED',error:e.message})}}await ctx.close();console.log('URL_AUDIT '+JSON.stringify(linkAudit));console.log('EXTERNAL '+JSON.stringify(external));
const livePulse=await livePulseChecks(browser);console.log('LIVE_PULSE CHROMIUM '+JSON.stringify(livePulse));if(!livePulse.pass)process.exitCode=1;
await fs.writeFile('qa-artifacts/results.json',JSON.stringify({websiteVersion:'4.9.6',designVersion:'1.1.0',report,livePulse,projectionPass,baselineComparisons,journeyPass,external,linkAudit},null,2));
await browser.close();console.log('RESPONSIVE SUMMARY: '+(report.length-failed)+'/'+report.length+' passing route/viewport combinations');if(failed||linkAudit.some(x=>x.result==='CHECK'||x.result==='NOT TESTED'))process.exitCode=1;

if(process.env.TIP_TEST_WEBKIT==='1'){
 const safari=await webkit.launch({headless:true});
 for(const route of ['','golf/partnerships/','golf/partnerships/events/','golf/partnerships/course/','golf/partnerships/showcase/','studio/'])for(const [width,height] of [[320,568],[390,844],[1363,936],[667,375]]){
  const page=await safari.newPage({viewport:{width,height},reducedMotion:'reduce'});
  await page.goto(origin+route);
  const scrolled=width<=1200?await scrolledMenuChecks(page):{};const scrolledPass=Object.values(scrolled).every(Boolean);
  const toggle=page.locator('.tip-app-header__menu');await toggle.click();
  const studioTextOnly=route!==''||await page.evaluate(()=>{const w=document.querySelector('#studio .home-workshop'),c=document.querySelector('#studio .studio-digital'),photo=document.querySelector('#studio .workshop-photo'),b=c.getBoundingClientRect(),wb=w.getBoundingClientRect(),p=photo.getBoundingClientRect(),d=c.querySelector('.game-content').getBoundingClientRect(),u=w.querySelector('.game-content').getBoundingClientRect();return !c.querySelector('img,.product-shot')&&!w.querySelector('img,.product-shot')&&Math.abs(d.width-(b.width-2))<=2&&Math.abs(u.width-(wb.width-2))<=2&&Math.abs(d.left-b.left)<=2&&Math.abs(u.left-wb.left)<=2&&Math.abs(wb.width-b.width)<=1&&Math.abs(wb.height-b.height)<=1&&wb.bottom<b.top&&w.querySelector('.availability').textContent.trim()==='In Operation'&&c.querySelector('.availability').textContent.trim()==='Product Preview'&&getComputedStyle(w).backgroundColor===getComputedStyle(c).backgroundColor&&(innerWidth<=900?p.bottom<wb.top:p.right<wb.left)});
  const menuOrder=await page.evaluate(()=>[...document.querySelectorAll('#navigation a')].map(a=>a.textContent.trim().replace(/\s+↗$/,'')).join('|')==='TIPGolf|TIPPartnerships|TIPGames|TIPStudio|TIPTraining|Our Story|TIPClubhouse|Play Now');
  const clubhouseLayout=route!==''||await page.evaluate(async()=>{const frame=document.querySelector('.clubhouse-showcase'),images=[...frame.querySelectorAll('img')];for(const img of images){img.loading='eager';try{await img.decode()}catch{}}const r=frame.getBoundingClientRect(),p=[...frame.querySelectorAll('figure')].map(p=>p.getBoundingClientRect());return images.length===4&&images.every(i=>i.naturalWidth>0&&i.alt)&&r.width>r.height&&r.right<=innerWidth+1&&p.every(b=>b.left>=r.left&&b.right<=r.right&&Math.abs(b.width-p[0].width)<=1)&&Math.abs(p[0].top-p[1].top)<=1&&Math.abs(p[2].top-p[3].top)<=1&&p[2].top>=Math.max(p[0].bottom,p[1].bottom)&&Math.abs(p[0].left-p[2].left)<=1&&Math.abs(p[1].left-p[3].left)<=1&&getComputedStyle(document.querySelector('.quick-play .availability.live>span')).animationName==='none';});
  const pass=menuOrder&&studioTextOnly&&clubhouseLayout&&await page.locator('.tip-product-nav a[data-tip-external]').count()===9&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.tip-product-nav').getBoundingClientRect().bottom<=innerHeight+1);
  await page.keyboard.press('Escape');const focus=await toggle.evaluate(el=>el===document.activeElement&&el.getAttribute('aria-expanded')==='false');
  console.log('WEBKIT '+(route||'home')+' '+width+'x'+height+' '+(pass&&focus&&scrolledPass?'PASS':'FAIL')+' '+JSON.stringify(scrolled));if(!pass||!focus||!scrolledPass)process.exitCode=1;await page.close();
 }
 const webkitPulse=await livePulseChecks(safari);console.log('LIVE_PULSE WEBKIT '+JSON.stringify(webkitPulse));if(!webkitPulse.pass)process.exitCode=1;
 await safari.close();
}
