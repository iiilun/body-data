import test from 'node:test';
import assert from 'node:assert/strict';
import {BreatheFlow} from '../dist/src/breathe-flow.js';
import {BreatheSurface,concentrationCards,impactCards} from '../dist/src/breathe-renderer.js';

const setup=(width=1280,height=720,count=800)=>{const flow=new BreatheFlow();flow.resize(width,height,count);return flow;};
const hand=(x,y=360,id='right',observed=true)=>({id,x,y,open:1,observed});

test('the air is seeded immediately and its data population is conserved through motion and recycling',()=>{
 const flow=setup(640,360,400),identities=flow.particles.map(p=>p.id);let recycled=0;
 assert.equal(flow.particles.length,400);assert.ok(flow.particles.some(p=>p.x>0&&p.x<640));
 for(let frame=0;frame<900;frame++){
  const before=flow.particles.map(p=>({x:p.x,y:p.y}));flow.update(1/30,[hand(320+Math.sin(frame/25)*180,180)]);
  for(let i=0;i<flow.particles.length;i++){const p=flow.particles[i];assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.angle));if(p.wrapped){recycled++;assert.ok(before[i].x<0||before[i].x>640||before[i].y<0||before[i].y>360);}}
 }
 assert.deepEqual(flow.particles.map(p=>p.id),identities);assert.ok(recycled>0);
});
test('a resting palm adds no perpetual wind, while a sweep generates momentum that fades after release',()=>{
 const still=setup(),moving=setup();
 for(let frame=0;frame<120;frame++){still.update(1/60,[hand(640)]);moving.update(1/60,[hand(220+frame*5)]);}
 const calm=still.summary(),wind=moving.summary();assert.equal(calm.motion,0);assert.ok(wind.motion>250);assert.ok(wind.energy>calm.energy*2);
 for(let frame=0;frame<300;frame++)moving.update(1/60,[]);
 assert.equal(moving.summary().motion,0);assert.equal(moving.summary().activeHands,0);assert.ok(moving.summary().energy<wind.energy*.15);
});
test('two stable hands do not exchange identity when results are reordered, and reacquisition cannot create an impulse',()=>{
 const flow=setup();flow.update(1/60,[hand(300),hand(900,360,'left')]);
 for(let frame=0;frame<20;frame++)flow.update(1/60,frame%2?[hand(900-frame*3,360,'left'),hand(300+frame*3)]:[hand(300+frame*3),hand(900-frame*3,360,'left')]);
 assert.equal(flow.summary().activeHands,2);assert.ok(flow.tracks.get('right').vx>0);assert.ok(flow.tracks.get('left').vx<0);
 flow.update(1/60,[hand(360,360,'right',false)]);flow.update(1/60,[hand(520)]);assert.equal(flow.tracks.get('right').vx,0);assert.equal(flow.summary().motion,0);
 flow.update(1/60,[]);flow.update(1/60,[hand(1100)]);assert.equal(flow.summary().motion,0);
});
test('invalid and paused clocks cannot move the material or accumulate unobserved time',()=>{
 const flow=setup(),before=flow.particles.map(p=>[p.x,p.y]);
 for(const dt of [0,-1,NaN,Infinity])flow.update(dt,[hand(900)]);assert.deepEqual(flow.particles.map(p=>[p.x,p.y]),before);assert.equal(flow.time,0);
 flow.update(60,[hand(900)]);assert.equal(flow.time,.08);assert.ok(flow.particles.every(p=>Number.isFinite(p.x)));
 flow.update(0,[hand(300)]);flow.update(1/60,[hand(400)]);assert.equal(flow.summary().motion,0);
});
test('the same physical sweep remains comparable at 30, 60 and 120 fps',()=>{
 const run=fps=>{const flow=setup(1280,720,300);for(let frame=0;frame<fps*2;frame++){const time=frame/fps;flow.update(1/fps,[hand(240+time*280,340)]);}return flow;};
 const normal=run(60);for(const fps of [30,120]){const other=run(fps);const error=Math.sqrt(normal.particles.reduce((sum,p,i)=>sum+(p.x-other.particles[i].x)**2+(p.y-other.particles[i].y)**2,0)/normal.particles.length);assert.ok(error<18,`${fps} fps position deviation ${error}`);assert.ok(Math.abs(other.summary().energy/normal.summary().energy-1)<.20);}
});
test('mortality and concentration values do not change the artistic density or imply avoided deaths',()=>{
 const surface=new BreatheSurface();assert.equal(surface.densityFor({value:6700000}),.82);
 assert.equal(surface.densityFor({value:99,format:'percent'}),.82);assert.equal(surface.densityFor({concentrationUgM3:50}),.82);
 const total=surface.globe.particles.length;surface.globe.update(.05,1,'air');surface.reset();assert.equal(surface.globe.particles.length,total);assert.ok(surface.globe.particles.every(p=>p.lift===0));
});
test('the active flow selects meaningful global facts while keeping archived concentrations separate',()=>{
 const cards=[{id:'deaths',value:'6.7M',label:'AIR-POLLUTION DEATHS',dataRole:'global-impact'},{id:'archived',value:'12.4',label:'PM2.5',dataRole:'global-impact',archived:true,concentrationUgM3:12.4},{id:'unlabelled',dataRole:'global-impact'}];
 assert.deepEqual(impactCards(cards).map(card=>card.id),['deaths']);assert.deepEqual(concentrationCards(cards).map(card=>card.id),['archived']);
});
test('a swept palm transports material out of its wake and the conserved field gradually refills',()=>{
 const calm=setup(),swept=setup(),inside=flow=>flow.particles.filter(p=>p.x>260&&p.x<1040&&Math.abs(p.y-360)<35).length;
 for(let frame=0;frame<100;frame++){calm.update(1/60,[]);swept.update(1/60,[hand(140+frame*10)]);}
 const clear=inside(swept);assert.ok(clear<inside(calm)*.4);assert.equal(swept.particles.length,800);
 for(let frame=0;frame<420;frame++){calm.update(1/60,[]);swept.update(1/60,[]);}
 assert.ok(inside(swept)>clear*3);assert.equal(swept.particles.length,800);assert.equal(swept.wakes.length,0);
});
test('reference changes fade one statistic out before the next appears',()=>{
 const surface=new BreatheSurface();surface.references=[{id:'clean',concentrationUgM3:4.57},{id:'dense',concentrationUgM3:73.52}];
 assert.equal(surface.reference(10).current.id,'clean');assert.ok(surface.reference(10.75).opacity<1);
 assert.equal(surface.reference(11).current.id,'dense');assert.equal(surface.reference(11).opacity,0);
 assert.ok(surface.reference(11.4).opacity>0&&surface.reference(11.4).opacity<1);assert.equal(surface.reference(12).opacity,1);
});
