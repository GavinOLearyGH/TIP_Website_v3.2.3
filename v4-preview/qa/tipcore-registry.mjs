import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {registry} from "../vendor/tipcore-0.1.0/registry/products.generated.mjs";
import {validateRegistry,destination} from "../vendor/tipcore-0.1.0/registry/registry.mjs";
const read=p=>readFileSync(new URL(p,import.meta.url),"utf8");
assert.deepEqual(validateRegistry(registry),[]);
assert.deepEqual(registry,JSON.parse(read("../vendor/tipcore-0.1.0/registry/products.json")));
const dots=registry.products.find(p=>p.id==="tipdots");
for(const p of ["../index.html","../games/index.html"]){
 const card=read(p).match(/<article class="game-card dots-card"[\s\S]*?<\/article>/)[0];
 for(const value of [dots.name,dots.descriptor,registry.statuses[dots.status],destination(dots)])assert.ok(card.includes(value),p+" missing "+value);
}
const changes=execFileSync("git",["diff","--name-only","acdb45f9a3aec03115db81477e5f21b26cd0ef5f","HEAD"],{encoding:"utf8"}).trim().split("\n");
assert.ok(changes.every(p=>p.startsWith("v4-preview/")||p===".github/workflows/tipcore-phase4.yml"));
console.log("PASS TIPDots website catalog matches pinned Master Product Registry; website preview paths only.");
