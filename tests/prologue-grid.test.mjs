import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {prologueGridCells} from '../dist/src/prologue-view.js';
import {openingOverview} from '../dist/src/prologue-facts.js';
import {Catalogue} from '../dist/src/catalogue.js';
import {PrologueSequence,PROLOGUE_TIMING,prologueGrid} from '../dist/src/prologue.js';
const payload=JSON.parse(await readFile(new URL('../dist/assets/global-facts.json',import.meta.url)));const catalogue=new Catalogue();catalogue.global=payload.cards;
test('the one opening contains 64 distinct sourced observations in all seven languages',()=>{
 for(const language of ['en','zh','es','fr','ja','ko','ar']){const facts=openingOverview(['shelter','hold','space','thirst','offline','breathe'].flatMap(s=>catalogue.cards(s,language)),language);assert.equal(facts.length,64);assert.equal(new Set(facts.map(f=>f.id)).size,64);assert.equal(new Set(facts.map(f=>f.label)).size,64);assert.equal(facts[0].id,'child-labour-world-2024');for(const f of facts)assert.ok(f.source&&f.year&&f.url&&f.value&&f.label);const seq=new PrologueSequence();seq.start({facts,language});assert.equal(seq.phases.filter(p=>p.kind==='fact').length,1);assert.equal(seq.snapshot().gridFacts.length,64);}
});
test('successive grids retain existing fact identities and reach 1,4,16,64 without repeated cells',()=>{
 for(const from of [1,2,4]){const start=prologueGridCells({from,to:from*2,mix:0,width:1280,height:720});const end=prologueGridCells({from,to:from*2,mix:1,width:1280,height:720});assert.equal(new Set(end.map(c=>c.index)).size,from*from*4);assert.equal(new Set(end.map(c=>c.x+':'+c.y)).size,end.length);for(let i=0;i<from*from;i++){assert.equal(start[i].alpha,1);assert.ok(Number.isFinite(end[i].x));}for(const c of start.slice(from*from))assert.equal(c.alpha,0);}
 for(let level=0;level<3;level++)assert.equal(prologueGrid(PROLOGUE_TIMING.factLead+level*PROLOGUE_TIMING.splitStep+PROLOGUE_TIMING.splitDuration).gridCount,4**(level+1));
});
