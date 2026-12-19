import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {registry} from '../vendor/tipcore-0.1.5/registry/products.generated.mjs';
import {registry as old} from '../vendor/tipcore-0.1.0/registry/products.generated.mjs';
import {validateRegistry} from '../vendor/tipcore-0.1.5/registry/registry.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const pin=JSON.parse(read('../vendor/tipcore-0.1.5/PIN.json'));
for(const f of pin.files){const data=readFileSync(f.path);assert.equal(createHash('sha256').update(data).digest('hex'),f.sha256);}
assert.equal(pin.tipCoreVersion,'0.1.5');assert.equal(registry.registryVersion,'1.2.0');assert.deepEqual(validateRegistry(registry),[]);
assert.deepEqual(registry.pillars.map(p=>[p.id,p.name]),[['games','TIP Games'],['studio','TIP Studio'],['tipos','TIP Training']]);
assert.equal(registry.pillars[2].offeringName,'TIPTraining');
assert.equal(registry.menuProductIds.length,7);
const baseline='2e61da64028cd82ccfc28e607dcfaa936f4ec35d';
for(const f of ['index.html','games/index.html','studio/index.html','tipos/index.html']){
 const h=read('../'+f),prev=execFileSync('git',['show',baseline+':v4-preview/'+f],{encoding:'utf8'});
 const href=s=>[...s.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(href(h),href(prev),f+' exact existing destinations including canonical and public Daily link');
 assert.ok(h.includes('TIP Training'));assert.ok(h.includes('tipcore-brand-version" content="0.1.5"'));
 assert.ok(!/\bTIPOS\b/.test(h));assert.ok(!h.includes('TIPDuel'));
}
console.log('PASS registry pin, public labels, all four existing routes, exact link and canonical parity.');
