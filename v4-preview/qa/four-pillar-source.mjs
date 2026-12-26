import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registry} from '../vendor/tipcore-0.4.0/registry/products.generated.mjs';
import {validateRegistry, destination, menuModel} from '../vendor/tipcore-0.4.0/registry/registry.mjs';
import {registryForHost} from '../vendor/tipcore-0.4.0/registry/preview-routing.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const pin=JSON.parse(read('../vendor/tipcore-0.4.0/PIN.json'));
assert.equal(pin.sourceCommit,'9585a2d2288be939eb9cf908695692afd55deae7');
for(const f of pin.files){const data=readFileSync(new URL('../vendor/tipcore-0.4.0/'+f.path,import.meta.url));assert.equal(createHash('sha256').update(data).digest('hex'),f.sha256);}
assert.equal(pin.tipCoreVersion,'0.4.0');assert.equal(registry.registryVersion,'2.0.0');assert.deepEqual(validateRegistry(registry),[]);
assert.deepEqual(registry,JSON.parse(read('../vendor/tipcore-0.4.0/registry/products.json')));
const names=['TIPGolf','TIPGames','TIPStudio','TIPTraining'];
assert.deepEqual(registry.pillars.map(p=>p.name),names);
assert.deepEqual(registry.menuProductIds,['tiplinks','tipdaily','tipwars','tipdots','tippuzzle','tipstudio','tipcoach','tip7','tip9']);
const projection=registryForHost(registry,'gavinolearygh.github.io');assert.deepEqual(validateRegistry(projection),[]);
for(const p of registry.products){const projected=projection.products.find(q=>q.id===p.id);if(p.id==='tipdaily'){assert.equal(destination(p),'https://www.theirishpar.com/DailyChallenge/');assert.equal(destination(projected),p.previewUrl);assert.equal(projected.status,'playable-preview');}else assert.deepEqual(projected,p);}
const menu=menuModel(projection,'theirishpar');assert.deepEqual(menu.groups.map(g=>g.name),names);assert.equal(menu.groups.flatMap(g=>g.products).length,9);
const pageFiles=['index.html','golf/index.html','golf/partnerships/index.html','golf/partnerships/events/index.html','golf/partnerships/course/index.html','golf/partnerships/showcase/index.html','games/index.html','studio/index.html','tipos/index.html'];
for(const f of pageFiles){
 const h=read('../'+f);for(const p of names)assert.ok(h.includes('>'+p+'</a>'),f+' missing '+p);
 assert.ok(h.includes('name="tip-website-version" content="4.9.3"'));assert.ok(h.includes('noindex,nofollow'));assert.ok(!/\bTIPOS\b/.test(h));assert.ok(!/commercial-partnership\/|course-development\/|developer tools|TIPDuel|My TIP/.test(h));
 const canonical=f==='index.html'?'https://www.theirishpar.com/':'https://www.theirishpar.com/'+f.replace('index.html','');assert.ok(h.includes('rel="canonical" href="'+canonical+'"'));
 assert.ok(h.includes('https://www.theirishpar.com/DailyChallenge/'));
 assert.ok(h.includes('class="nav-partners"'));assert.equal([...h.matchAll(/>TIPPartnerships<\/a>/g)].length,2,f+' partnership navigation label');
 const labels=nav=>[...nav.matchAll(/<a\b[^>]*>(.*?)<\/a>/gs)].map(m=>m[1].replace(/<[^>]+>/g,'').trim().replace(/\s+↗$/,''));
 assert.deepEqual(labels(h.match(/<nav id="navigation"[^>]*>(.*?)<\/nav>/s)[1]),['TIPGolf','TIPPartnerships','TIPGames','TIPStudio','TIPTraining','Our Story','TIPClubhouse','Play Now'],f+' header order');
 assert.deepEqual(labels(h.match(/<nav aria-label="Footer navigation"[^>]*>(.*?)<\/nav>/s)[1]),['TIPGolf','TIPPartnerships','TIPGames','TIPStudio','TIPTraining','TIPClubhouse','Contact'],f+' footer order');

}
console.log('PASS: exact header and footer navigation order on all nine routes; TIPPartnerships immediately follows TIPGolf.');
const h=read('../index.html');const products=registry.menuProductIds.map(id=>registry.products.find(p=>p.id===id));assert.deepEqual([...h.matchAll(/data-product="([^"]+)"/g)].map(m=>m[1]),products.map(p=>p.name));
for(const id of ['hole-in-one','three-holes','play-nine-card','play-eighteen-card','leaderboards','tgn'])assert.ok(read('../golf/index.html').includes('/DailyChallenge/#'+id));
for(const id of ['events','tgn']){assert.ok(read('../games/index.html').includes('id="'+id+'"'));assert.ok(read('../games/index.html').includes('../golf/#'+id));}
assert.ok(read('../golf/index.html').includes('mailto:theirishpar@gmail.com?subject=TIPGolf%20Partnership%20Enquiry'));
const studio=read('../studio/index.html');
assert.ok(studio.indexOf('id="craft"')<studio.indexOf('id="services"')&&studio.indexOf('id="services"')<studio.indexOf('id="enquiry"')&&studio.indexOf('id="enquiry"')<studio.indexOf('id="tipstudio"'));
for(const text of ['Club building','Equipment checks','Repairs &amp; restoration','Personalisation','tipstudio-workshop-v491.webp','TIPStudio/#/understand','TIPStudio/#/bag','mailto:theirishpar@gmail.com?subject=The%20Irish%20Par%20Studio%20Enquiry','https://www.instagram.com/theirishpar/'])assert.ok(studio.includes(text),text);
assert.ok(!studio.includes('My Bag is a future capability'));
assert.ok(h.indexOf('class="home-workshop"')<h.indexOf('data-product="TIPStudio"'));
const homeStudio=h.split('id="studio"')[1].split('id="tipos"')[0];
assert.ok(homeStudio.includes('href="studio/#craft"')&&!homeStudio.includes('href="studio/#enquiry"')&&homeStudio.includes('tipstudio-workshop-v491.webp')&&homeStudio.includes('My Bag'));
assert.equal([...homeStudio.matchAll(/<a\s/g)].length,2);
const homeDigital=homeStudio.split('data-product="TIPStudio"')[1].split('</article>')[0];
assert.ok(!/<img\b|product-shot|studio-shot/.test(homeDigital));
assert.ok(homeDigital.includes('Product Preview')&&homeDigital.includes('Understand your equipment and manage your clubs with My Bag.')&&homeDigital.includes('https://gavinolearygh.github.io/TIPStudio/'));
assert.ok(studio.includes('tipstudio-education-v45.webp'),'Dedicated page retains digital screenshot');
assert.ok(!/studio-digital-heading|Workshop illustration|<figcaption>|class="product-tag"/.test(homeStudio));
assert.ok(readFileSync(new URL('../media/tipstudio-workshop-v491.webp',import.meta.url)).subarray(8,12).toString()==='WEBP');
assert.ok(read('../styles.css').includes('.page-home .home-studio{background:var(--deep)'));
console.log('PASS: operating Workshop first, existing enquiry, digital preview and working My Bag separated.');
console.log('PASS: pinned TIPCore 0.4.0 and registry 2.0.0; nine product IDs, preview projection, four pillars, canonical URLs, old anchors and contact routes.');

const partner=read('../golf/partnerships/index.html');
const event=read('../golf/partnerships/events/index.html');
const course=read('../golf/partnerships/course/index.html');
assert.ok(partner.includes('Give your golfers <em>more reasons to play.</em>'));
assert.ok(partner.includes('Engage your members, connect your community and extend the value of your club'));
assert.equal([...partner.matchAll(/class="solution-card"/g)].length,2);
for(const t of ['Virtual Golf Events','Your Virtual Golf Course','Signature-hole challenges','Year-round engagement','Club-branded golf experiences'])assert.ok(partner.includes(t),t);
const solutionHero=partner.split('class="partner-hero solutions-hero"')[1].split('</section>')[0];
assert.ok(solutionHero.includes('href="events/">Plan your event')&&solutionHero.includes('href="course/">Discuss your virtual course'));
assert.ok(!/showcase\/|TIPLinks|Springhaven|permissions|suitability/.test(solutionHero));
const opening=partner.split('<main id="main">')[1].split('id="process"')[0];
assert.ok(!/permissions|suitability|agreed scope|Choose a starting point for a conversation/.test(opening));
assert.ok(partner.includes('permissions, suitability and practical requirements'));
assert.ok(partner.includes('mailto:theirishpar@gmail.com?subject=TIPGolf%20Partnership%20Enquiry&amp;body='));
assert.ok(partner.indexOf('id="opportunities"')<partner.indexOf('id="showcase"')&&partner.indexOf('id="showcase"')<partner.indexOf('id="process"')&&partner.indexOf('id="process"')<partner.indexOf('id="enquire"'));
const publicEvent='https://gavinolearygh.github.io/TIPDailyPlatform/partner-event/public.html',publicCourse='https://gavinolearygh.github.io/TIPDailyPlatform/estate-vegetation/public.html';
for(const [page,subject,expected,excluded,other] of [[event,'Virtual%20Golf%20Event',publicEvent,publicCourse,'../course/'],[course,'Virtual%20Course',publicCourse,publicEvent,'../events/']]){
 assert.ok(page.includes('href="#enquire"')&&page.includes('href="#demo"')&&page.includes('href="'+expected+'"')&&!page.includes(excluded));
 assert.ok(page.includes('mailto:theirishpar@gmail.com?subject=TIPGolf%20Partnership%20Enquiry%20-%20'+subject));
 assert.ok(page.includes('href="'+other+'"')&&page.includes('href="../"'));
 for(const id of ['formats','demo','process','enquire'])assert.ok(page.includes('id="'+id+'"'));
 assert.ok(!/href="[^"]*(?:configure\.html|organiser\.html|marketing-partnerships|course-development|commercial-partnership)/.test(page));
}
assert.ok(event.includes('Event%20date%20or%20target%20period')&&course.includes('Course%20location')&&course.includes('Preferred%20scope'));
assert.ok(event.includes('Fictional event. No actual donation, prize or live leaderboard.'));
assert.ok(course.includes('not a partner-course replica.'));
assert.ok(course.includes('TIPDaily Springhaven.')&&partner.includes('TIPDaily Springhaven'));
console.log('PASS: two goal-led solution pathways, focused public demos, tailored enquiries, existing generic enquiry and legacy anchors, scope discussion after benefits.');
assert.ok(read('../golf/index.html').includes('id="partnerships"'));
assert.ok(read('../golf/index.html').includes('href="partnerships/"'));
assert.ok(h.includes('class="quick-play"')&&h.includes("Play today"));
assert.ok(!h.includes('My Bag is a future capability'));
console.log('PASS: dedicated partnership pathway, approved demonstration, enquiry route, preserved legacy anchor, early live action and no incorrect future My Bag claim on homepage.');
const homepageMain=h.split('<main id="main">')[1].split('</main>')[0];
const expectedOrder=['golf','partnerships','games','studio','tipos','clubhouse','story','contact'];
const actualOrder=[...homepageMain.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m=>m[1]).filter(id=>expectedOrder.includes(id));
assert.deepEqual(actualOrder,expectedOrder);
const golfSection=homepageMain.split('id="golf"')[1].split('id="partnerships"')[0];
assert.equal([...golfSection.matchAll(/data-product=/g)].length,2);
assert.ok(!/community-card|partnership-feature|Special Events|TIP Golf News/.test(homepageMain));
assert.ok(homepageMain.includes('Engage your golfers. Connect your community.')&&homepageMain.includes('Give your members, players and supporters new ways to enjoy golf through virtual courses, signature-hole challenges and bespoke events.')&&homepageMain.includes('Explore TIPPartnerships'));
for(const path of ['index.html','golf/index.html'])assert.ok(read('../'+path).includes('tiplinks-hole6-flyover-v48.jpg'));
assert.ok(read('../golf/index.html').includes('id="events"')&&read('../golf/index.html').includes('id="tgn"'));
console.log('PASS V4.9.3: preserved V4.8.1 partnership positioning and player-first homepage order, two TIPGolf products, supporting destinations preserved, dedicated TIPPartnerships and current coastal capture.');

const showcase=read('../golf/partnerships/showcase/index.html');
assert.ok(partner.includes('href="showcase/"'));
assert.ok(showcase.includes('href="../events/"')&&showcase.includes('href="../course/"'));
for(const path of ['partner-event/public.html','estate-vegetation/public.html','tiplinks-estate-vegetation/'])assert.ok(showcase.includes('https://gavinolearygh.github.io/TIPDailyPlatform/'+path));
assert.ok(showcase.includes('id="enquire"'));
assert.ok(!/href="[^"]*(?:configure\.html|organiser\.html|marketing-partnerships|course-development|commercial-partnership)/.test(showcase));
console.log('PASS: partner-facing showcase and isolated public demo routes; no developer destination.');
