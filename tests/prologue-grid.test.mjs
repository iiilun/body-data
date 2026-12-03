import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {prologueGridCells,prologueCellPlacement} from '../dist/src/prologue-view.js';
import {openingOverview} from '../dist/src/prologue-facts.js';
import {Catalogue} from '../dist/src/catalogue.js';
import {PrologueSequence,PROLOGUE_TIMING,prologueGrid} from '../dist/src/prologue.js';
const payload=JSON.parse(await readFile(new URL('../dist/assets/global-facts.json',import.meta.url)));const catalogue=new Catalogue();catalogue.global=payload.cards;
test('the one opening contains 64 distinct sourced observations in all seven languages',()=>{
 for(const language of ['en','zh','es','fr','ja','ko','ar']){const facts=openingOverview(['shelter','hold','space','thirst','offline','breathe'].flatMap(s=>catalogue.cards(s,language)),language);assert.equal(facts.length,64);assert.equal(new Set(facts.map(f=>f.id)).size,64);assert.equal(new Set(facts.map(f=>f.label)).size,64);assert.equal(facts[0].id,'child-labour-world-2024');for(const f of facts)assert.ok(f.source&&f.year&&f.url&&f.value&&f.label);const seq=new PrologueSequence();seq.start({facts,language});assert.equal(seq.phases.filter(p=>p.kind==='fact').length,1);assert.equal(seq.snapshot().gridFacts.length,64);}
});
test('successive grids retain existing fact identities and reach 1,4,16,64 without repeated cells',()=>{
 for(const from of [1,2,4]){const start=prologueGridCells({from,to:from*2,mix:0,width:1280,height:720});const end=prologueGridCells({from,to:from*2,mix:1,width:1280,height:720});assert.equal(new Set(end.map(c=>c.index)).size,from*from*4);assert.equal(new Set(end.map(c=>c.x+':'+c.y)).size,end.length);for(let i=0;i<from*from;i++){assert.equal(start[i].alpha,1);assert.ok(Number.isFinite(end[i].x));}assert.equal(start.length,from*from);}
 for(let level=0;level<3;level++)assert.equal(prologueGrid(PROLOGUE_TIMING.factLead+level*PROLOGUE_TIMING.splitStep+PROLOGUE_TIMING.splitDuration).gridCount,4**(level+1));
});

test('each parent divides into four children monotonically without overshoot',()=>{for(const from of [1,2,4]){const parents=prologueGridCells({from,to:from,mix:1,width:1280,height:720}),burst=prologueGridCells({from,to:from*2,mix:.55,width:1280,height:720}),end=prologueGridCells({from,to:from*2,mix:1,width:1280,height:720});assert.equal(burst.length,parents.length*4);for(let parent=0;parent<parents.length;parent++){const siblings=burst.filter(c=>c.index%parents.length===parent);assert.equal(siblings.length,4);assert.ok(siblings.every(c=>c.alpha>0));assert.ok(Math.abs(siblings.reduce((sum,c)=>sum+c.x,0)/4-parents[parent].x)<1e-6);assert.ok(Math.abs(siblings.reduce((sum,c)=>sum+c.y,0)/4-parents[parent].y)<1e-6);}assert.ok(end.every(c=>c.scale===1));}const first=prologueGridCells({from:1,to:1,mix:1,width:1280,height:720})[0];assert.equal(first.x,640);assert.equal(first.y,360);});

test('every split preserves visible original figures and never turns the whole frame black',()=>{
 for(const from of [1,2,4])for(let step=0;step<=100;step++){const cells=prologueGridCells({from,to:from*2,mix:step/100,width:1280,height:720});assert.ok(cells.filter(c=>c.index<from*from).every(c=>c.alpha===1));assert.ok(cells.some(c=>c.alpha>0));for(const c of cells){assert.ok(c.scale>=.96&&c.scale<=2);}}
});
test('each retained statistic follows a monotonic path to a regular aligned grid, without a rebound',()=>{
 for(const from of [1,2,4]){const end=prologueGridCells({from,to:from*2,mix:1,width:1280,height:720});let previous=null;for(let i=1;i<=100;i++){const cells=prologueGridCells({from,to:from*2,mix:i/100,width:1280,height:720});if(previous)for(let j=0;j<cells.length;j++){const distance=c=>Math.hypot(c.x-end[j].x,c.y-end[j].y);assert.ok(distance(cells[j])<=distance(previous[j])+1e-8);}previous=cells;}}
});

test('the primary number is centred in every tile independently of its caption or the other values',()=>{for(const width of [80,300,610])for(const height of [25,110,200]){const sprites={number:{width,height},label:{width:560,height:80},meta:{width:190,height:9}},p=prologueCellPlacement(sprites,{numberHeight:220,gap:8,labelHeight:80});assert.equal(p.number.x+width/2,0);assert.equal(p.number.y+height/2,0);assert.ok(p.label.y>=height/2+8);assert.ok(p.meta.y>=p.label.y+80+8);}
 for(const columns of [1,2,4,8]){const cells=prologueGridCells({from:columns,to:columns,width:1280,height:720});for(const c of cells){assert.equal((c.x-1280/columns/2)%(1280/columns),0);assert.equal((c.y-720/columns/2)%(720/columns),0);}}
});
