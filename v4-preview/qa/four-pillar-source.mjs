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
const pageFiles=['index.html','golf/index.html','golf/partnerships/index.html','golf/partnerships/showcase/index.html','games/index.html','studio/index.html','tipos/index.html'];
for(const f of pageFiles){
 const h=read('../'+f);for(const p of names)assert.ok(h.includes('>'+p+'</a>'),f+' missing '+p);
 assert.ok(h.includes('name="tip-website-version" content="4.8.2"'));assert.ok(h.includes('noindex,nofollow'));assert.ok(!/\bTIPOS\b/.test(h));assert.ok(!/commercial-partnership\/|course-development\/|developer tools|TIPDuel|My TIP/.test(h));
 const canonical=f==='index.html'?'https://www.theirishpar.com/':'https://www.theirishpar.com/'+f.replace('index.html','');assert.ok(h.includes('rel="canonical" href="'+canonical+'"'));
 assert.ok(h.includes('https://www.theirishpar.com/DailyChallenge/'));
 assert.ok(h.includes('class="nav-partners"'));assert.equal([...h.matchAll(/>TIPPartnerships<\/a>/g)].length,2,f+' partnership navigation label');
}
const h=read('../index.html');const products=registry.menuProductIds.map(id=>registry.products.find(p=>p.id===id));assert.deepEqual([...h.matchAll(/data-product="([^"]+)"/g)].map(m=>m[1]),products.map(p=>p.name));
for(const id of ['hole-in-one','three-holes','play-nine-card','play-eighteen-card','leaderboards','tgn'])assert.ok(read('../golf/index.html').includes('/DailyChallenge/#'+id));
for(const id of ['events','tgn']){assert.ok(read('../games/index.html').includes('id="'+id+'"'));assert.ok(read('../games/index.html').includes('../golf/#'+id));}
assert.ok(read('../golf/index.html').includes('mailto:theirishpar@gmail.com?subject=TIPGolf%20Partnership%20Enquiry'));
assert.ok(read('../studio/index.html').includes('My Bag is a future capability.'));
console.log('PASS: pinned TIPCore 0.4.0 and registry 2.0.0; nine product IDs, preview projection, four pillars, canonical URLs, old anchors and contact routes.');

const partner=read('../golf/partnerships/index.html');
for(const name of ['The Signature Hole','The Event Experience','The Virtual Course','See it. Play it. Imagine it at your club.','From idea to experience.','partnership enquiry'])assert.ok(partner.includes(name),name);
assert.ok(partner.includes('Your course. Your community. <em>More ways to play.</em>'));
assert.ok(partner.includes('Give your members, golfers and supporters new ways to experience golf, wherever they are.'));
for(const benefit of ['Make your most memorable hole playable anywhere.','Give your event another dimension.','Keep your golfers connected beyond the clubhouse.']) assert.ok(partner.includes(benefit));
const opening=partner.split('<main id="main">')[1].split('id="process"')[0];
assert.ok(!/permissions|suitability|agreed scope|Choose a starting point for a conversation/.test(opening));
assert.ok(partner.includes('permissions and practical scope'));
assert.equal([...partner.matchAll(/href="showcase\/"[^>]*>Experience the Showcase/g)].length,2);
assert.ok(partner.includes("href=\"#enquire\">Let's discuss your club or event"));
assert.ok(partner.indexOf('id="opportunities"')<partner.indexOf('id="showcase"')&&partner.indexOf('id="showcase"')<partner.indexOf('id="process"')&&partner.indexOf('id="process"')<partner.indexOf('id="enquire"'));
console.log('PASS: audience-led headline, three commercial benefits, early showcase and enquiry CTAs, later scope discussion.');
assert.ok(partner.includes('TIPDailyPlatform/tiplinks-estate-vegetation/'));
assert.ok(partner.includes('mailto:theirishpar@gmail.com?subject=TIPGolf%20Partnership%20Enquiry'));
assert.ok(read('../golf/index.html').includes('id="partnerships"'));
assert.ok(read('../golf/index.html').includes('href="partnerships/"'));
assert.ok(h.includes('class="quick-play"')&&h.includes("Play today"));
assert.ok(!h.includes('My Bag'));
console.log('PASS: dedicated partnership pathway, approved demonstration, enquiry route, preserved legacy anchor, early live action and no future My Bag copy on homepage.');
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
console.log('PASS V4.8.2: preserved V4.8.1 partnership positioning and player-first homepage order, two TIPGolf products, supporting destinations preserved, dedicated TIPPartnerships and current coastal capture.');

const showcase=read('../golf/partnerships/showcase/index.html');
assert.ok(partner.includes('href="showcase/"'));
for(const path of ['partner-event/public.html','estate-vegetation/public.html','tiplinks-estate-vegetation/'])assert.ok(showcase.includes('https://gavinolearygh.github.io/TIPDailyPlatform/'+path));
assert.ok(showcase.includes('id="enquire"'));
assert.ok(!/href="[^"]*(?:configure\.html|organiser\.html|marketing-partnerships|course-development|commercial-partnership)/.test(showcase));
console.log('PASS: partner-facing showcase and isolated public demo routes; no developer destination.');
