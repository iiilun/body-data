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
 assert.ok(pile.bodies.filter(body=>body.plugin.kind==='number').every(body=>Math.abs(body.angularVelocity)>.003));
 run(pile,5.2,{pour:true});assert.ok(pile.summary().fill>=.85);assert.ok(pile.summary().numbers<=180);
});
test('disposing a chapter clears its world, event handlers and material before the menu returns',()=>{
 const pile=run(setup(),2,{pour:true}),engine=pile.engine;assert.ok(engine.world.bodies.length>4);pile.dispose();
 assert.equal(engine.world.bodies.length,0);assert.equal(Object.keys(engine.events||{}).length,0);assert.equal(pile.engine,null);assert.equal(pile.bodies.length,0);assert.equal(pile.boundaries.length,0);assert.equal(pile.spawned,0);assert.deepEqual(pile.update(1),[]);
 pile.reset(options);assert.ok(pile.engine);assert.equal(pile.bodies.length,1);assert.equal(pile.labelStruck,false);
});
test('short and long values enter without deep intersections and settle without persistent subpixel kicks',()=>{
 const percentile=(values,q)=>values.sort((a,b)=>a-b)[Math.floor((values.length-1)*q)]||0;
 for(const [value,measure]of [['3,400,000,000',()=>460],['708000000',()=>370],['99%',()=>140]]){
  const pile=setup({value,measure}),birthDepths=[],original=pile.spawn.bind(pile);pile.spawn=()=>{
   const count=pile.spawned,result=original();if(pile.spawned>count){const body=pile.bodies.at(-1);birthDepths.push(Math.max(0,...pile.bodies.filter(other=>other!==body&&other.plugin.kind==='number').map(other=>Matter.Collision.collides(body,other)?.depth||0)));}return result;
  };
  run(pile,5.2,{pour:true});assert.equal(pile.spawned,pile.target);assert.ok(Math.max(...birthDepths)<.05,value+' cannot be born inside an existing number');assert.ok(pile.summary().fill>=.85);
  const movements=[],last=new Map();for(let frame=0;frame<90;frame++){
   pile.update(1/60,{pour:false});for(const body of pile.bodies){if(body.plugin.kind!=='number'||body.bounds.min.y>720||body.bounds.max.y<0)continue;const previous=last.get(body.plugin.id);if(previous)movements.push(Math.hypot(body.position.x-previous.x,body.position.y-previous.y));last.set(body.plugin.id,{x:body.position.x,y:body.position.y});}
  }
  assert.ok(percentile(movements,.95)<.20,value+' must settle instead of visibly rocking');assert.ok(pile.bodies.filter(body=>body.plugin.kind==='number'&&body.isSleeping).length>pile.target*.7);
 }
});
test('render poses interpolate fixed steps while raw physics and paused frames remain unchanged',()=>{
 const pile=setup();pile.spawn();const initial=pile.items.find(item=>item.kind==='number');pile.update(1/120,{pour:false});const current=pile.items.find(item=>item.kind==='number'),lagged=pile.renderItems.find(item=>item.kind==='number');
 assert.ok(Math.hypot(current.x-initial.x,current.y-initial.y)>0);assert.ok(Math.abs(lagged.x-initial.x)<1e-7&&Math.abs(lagged.y-initial.y)<1e-7);
 pile.update(1/240,{pour:false});const middle=pile.renderItems.find(item=>item.kind==='number');assert.ok(Math.abs(middle.x-(initial.x+current.x)/2)<1e-7);assert.ok(Math.abs(middle.y-(initial.y+current.y)/2)<1e-7);assert.deepEqual(pile.items.find(item=>item.kind==='number'),current);
 const frozen=pile.renderItems;for(const dt of [0,-1,NaN,Infinity])pile.update(dt,{pour:false});assert.deepEqual(pile.renderItems,frozen);assert.deepEqual(pile.items.map(item=>item.id),pile.renderItems.map(item=>item.id));
 pile.dispose();assert.equal(pile.previous.size,0);assert.deepEqual(pile.renderItems,[]);
});
