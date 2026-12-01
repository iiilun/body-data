import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {ChapterPile} from '../dist/src/chapter-pile.js';

const context={module:{exports:{}},exports:{},console};vm.runInNewContext(await readFile(new URL('../dist/vendor/matter.min.js',import.meta.url),'utf8'),context);const Matter=context.module.exports;
const options={width:1280,height:720,value:'99%',label:'PEOPLE ABOVE THE GUIDELINE',labelLines:['PEOPLE ABOVE','THE GUIDELINE'],labelWidth:600,labelFontSize:30,lineHeight:38,fontSize:72,measure:()=>140};
const setup=(config={})=>new ChapterPile(Matter).reset({...options,...config});
const run=(pile,seconds,{fps=60,...mode}={})=>{for(let i=0;i<Math.round(seconds*fps);i++)pile.update(1/fps,mode);return pile;};

test('the centred caption stays supported until a real falling number strikes it',()=>{
 const pile=setup(),initial=pile.caption.position.y;run(pile,2,{pour:false});assert.equal(pile.caption.position.y,initial);assert.equal(pile.summary().labelStruck,false);assert.equal(pile.bodies.length,1);
 run(pile,1.3,{pour:true});assert.equal(pile.summary().labelStruck,true);assert.ok(pile.caption.position.y>initial+100);assert.equal(pile.caption.isStatic,false);
});
test('a bounded population fills the upper viewport with a varied planar heap',()=>{
 const pile=run(setup(),5.2,{pour:true}),summary=pile.summary();assert.ok(summary.fill>=.85);assert.equal(summary.spawned,summary.target);assert.ok(summary.numbers<=180);assert.equal(pile.items.filter(item=>item.kind==='label').length,1);
 assert.ok(pile.items.some(item=>item.kind==='number'&&item.y>=0&&item.y<720*.2));
 for(const item of pile.items){assert.ok(Number.isFinite(item.x)&&Number.isFinite(item.y)&&Number.isFinite(item.angle));if(item.kind==='number')assert.equal(item.text,'99%');}
 const numbers=pile.bodies.filter(body=>body.plugin.kind==='number');assert.ok(numbers.every(body=>body.bounds.max.x>=0&&body.bounds.min.x<=1280));
 assert.ok(numbers.every(body=>Number.isFinite(body.inertia)));
 run(pile,1.5,{pour:false});const visible=pile.bodies.filter(body=>body.plugin.kind==='number'&&body.bounds.min.y<720&&body.bounds.max.y>0),tilted=visible.filter(body=>Math.abs(Math.atan2(Math.sin(body.angle),Math.cos(body.angle)))>.2);
 assert.ok(tilted.length>visible.length*.25,'the held heap must retain diagonals rather than return to upright rows');
});
test('release opens the floor and all existing material drops out without replacement',()=>{
 const pile=run(setup(),5.2,{pour:true}),spawned=pile.spawned,identities=pile.items.map(item=>item.id),positions=pile.items.map(item=>[item.x,item.y]);pile.update(0,{release:true});assert.equal(pile.boundaries.length,0);assert.equal(pile.released,true);assert.deepEqual(pile.items.map(item=>item.id),identities);assert.deepEqual(pile.items.map(item=>[item.x,item.y]),positions);
 assert.ok(pile.bodies.every(body=>body.velocity.y>=20&&Math.abs(body.angularVelocity)>=.05));assert.ok(pile.bodies.some(body=>body.velocity.x<0)&&pile.bodies.some(body=>body.velocity.x>0));
 run(pile,1.8,{pour:true,release:true});assert.equal(pile.spawned,spawned);assert.equal(pile.bodies.length,0);assert.equal(pile.summary().fill,0);
});
test('fixed physical time makes thirty and sixty frame rendering comparable',()=>{
 const a=run(setup(),4,{fps:30,pour:true}),b=run(setup(),4,{fps:60,pour:true});assert.equal(a.spawned,b.spawned);assert.equal(a.summary().labelStruck,b.summary().labelStruck);
 const byId=new Map(b.items.map(item=>[item.id,item]));for(const item of a.items){const other=byId.get(item.id);assert.ok(Math.hypot(item.x-other.x,item.y-other.y)<.001);}
});
test('paused and invalid clocks cannot accumulate spawn work or skip into a completed pile',()=>{
 const pile=setup(),before=pile.items;for(const dt of [0,-1,NaN,Infinity])pile.update(dt,{pour:true});assert.equal(pile.spawned,0);assert.deepEqual(pile.items,before);
 pile.update(60,{pour:true});assert.ok(pile.clock<=.101);assert.ok(pile.spawned<pile.target/10);assert.ok(pile.items.every(item=>Number.isFinite(item.y)));
});
test('different viewport shapes and long numeric values stay bounded and reset completely',()=>{
 for(const [width,height,value,measure]of [[640,360,'708,000,000',()=>370],[390,844,'5',()=>42],[1920,1080,'٢٫١',()=>180]]){
  const pile=setup({width,height,value,measure});run(pile,5.2,{pour:true});assert.ok(pile.summary().numbers<=180);assert.ok(pile.items.every(item=>Number.isFinite(item.x)&&Number.isFinite(item.y)));run(pile,1.5,{pour:false});run(pile,1.8,{release:true,pour:false});assert.equal(pile.bodies.length,0);
  pile.reset({...options,width,height,value,measure});assert.equal(pile.spawned,0);assert.equal(pile.released,false);assert.equal(pile.labelStruck,false);assert.equal(pile.bodies.length,1);
 }
});
test('long values use tightly inset glyph colliders and broad spawn positions instead of fixed lanes',()=>{
 const pile=setup({value:'3,400,000,000',fontSize:72,measure:()=>460});assert.equal(pile.columns,2);
 const textWidth=460*pile.fontSize/72,laneWidth=1280/pile.columns;assert.ok(textWidth/laneWidth>=.92);assert.ok(textWidth/laneWidth<=.97);
 assert.ok(pile.numberWidth<textWidth);assert.ok(pile.numberHeight<=pile.fontSize*.74);
 for(let i=0;i<12;i++)pile.spawn();const xPositions=pile.items.filter(item=>item.kind==='number').map(item=>item.x);assert.equal(new Set(xPositions.map(x=>Math.round(x/20))).size>5,true);
 assert.ok(pile.items.some(item=>item.kind==='number'&&item.angle<-.25)&&pile.items.some(item=>item.kind==='number'&&item.angle>.25));
 assert.ok(pile.bodies.filter(body=>body.plugin.kind==='number').every(body=>Math.abs(body.angularVelocity)>.01));
 run(pile,5.2,{pour:true});assert.ok(pile.summary().fill>=.85);assert.ok(pile.summary().numbers<=180);
});
test('disposing a chapter clears its world, event handlers and material before the menu returns',()=>{
 const pile=run(setup(),2,{pour:true}),engine=pile.engine;assert.ok(engine.world.bodies.length>4);pile.dispose();
 assert.equal(engine.world.bodies.length,0);assert.equal(Object.keys(engine.events||{}).length,0);assert.equal(pile.engine,null);assert.equal(pile.bodies.length,0);assert.equal(pile.boundaries.length,0);assert.equal(pile.spawned,0);assert.deepEqual(pile.update(1),[]);
 pile.reset(options);assert.ok(pile.engine);assert.equal(pile.bodies.length,1);assert.equal(pile.labelStruck,false);
});
