import test from 'node:test';import assert from 'node:assert/strict';
import {shadeAt,shelterOccluders} from '../dist/src/scene-models.js';
import {ChapterSequence} from '../dist/src/chapter-view.js';import {PrologueSequence} from '../dist/src/prologue.js';
const fact={value:'99%',label:'Observation',source:'WHO',year:2024,url:'https://www.who.int/'};
test('rounded hand shadows have a curved onset and cannot shelter distant columns',()=>{
 const blockers=[{x:400,y:150,radius:40}],s=(x,y)=>shadeAt({x,y},blockers,1000,700);
 assert.equal(s(400,300),1);assert.equal(s(650,300),0);assert.equal(s(400,80),0);
 assert.ok(s(400,115)>s(435,115));const values=[430,435,440,445,450].map(x=>s(x,300));assert.ok(values.some(v=>v>0&&v<1));for(let i=1;i<values.length;i++)assert.ok(values[i]<=values[i-1]);
});
test('a sloping and a vertical arm block only rays beneath their rounded contours',()=>{
 for(const limb of [{a:{x:200,y:250},b:{x:400,y:100},radius:18},{a:{x:300,y:120},b:{x:300,y:300},radius:18}]){assert.equal(shadeAt({x:300,y:500},[limb],1000,700),1);assert.equal(shadeAt({x:600,y:500},[limb],1000,700),0);}
 const pose=Array.from({length:33},()=>({visibility:0}));pose[11]={x:300,y:200};pose[13]={x:250,y:300};pose[15]={x:200,y:400};assert.equal(shelterOccluders(pose,[],700).length,2);
});
test('chapter Skip bypasses all narrative pages but preserves the complete opening statistic sequence',()=>{
 const s=new ChapterSequence();s.startIntro({text:'A story. Another sentence.',facts:[fact]});assert.equal(s.snapshot().phase,'story');const next=s.skipStory();assert.equal(next.phase,'label');assert.equal(next.fact.value,'99%');assert.equal(next.done,false);const time=s.elapsed;s.skipStory();assert.equal(s.elapsed,time);
 s.startOutro({facts:[fact]});s.skipStory();assert.equal(s.elapsed,0);
});
test('prologue Skip is available only for narrative and leads to ready without skipping opening facts',()=>{
 const s=new PrologueSequence();s.start({facts:[fact]});s.skipStory();assert.equal(s.elapsed,0);while(s.snapshot().phase==='fact')s.update(.1);assert.equal(s.skipStory().ready,true);assert.equal(s.skipStory().ready,true);
});
