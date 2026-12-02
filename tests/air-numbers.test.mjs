import test from 'node:test';
import assert from 'node:assert/strict';
import {airNumber,admitAirNumbers} from '../dist/src/breathe-renderer.js';

test('air particles contain only the localized numeral from the main statistic',()=>{
 for(const [value,expected] of [['6.7M','6.7'],['670萬','670'],['99%','99'],['2 000','2000'],['٢٦٫٣٣٪','٢٦٫٣٣'],['6\u202f700\u202f000','6700000']])assert.equal(airNumber({value}),expected);
 assert.equal(airNumber(null),'0');
});
test('a new statistic labels only left-side arrivals and never relabels existing visible material',()=>{
 const old={x:640,factId:'old',admitted:true},waiting={x:-200,factId:'old',admitted:false},entering={x:-20,factId:'old',admitted:false},right={x:1290,factId:'old',admitted:true};
 const particles=[old,waiting,entering,right];admitAirNumbers(particles,{id:'new'},1280);assert.equal(old.factId,'old');assert.equal(waiting.factId,'old');assert.equal(entering.factId,'new');assert.equal(right.factId,'old');
 old.x=8;admitAirNumbers(particles,{id:'third'},1280);assert.equal(old.factId,'old');assert.equal(entering.factId,'new');
 waiting.x=-30;admitAirNumbers(particles,{id:'third'},1280);assert.equal(waiting.factId,'third');
});
test('a naturally recycled numeral can acquire a later fact only after returning at the left edge',()=>{
 const p={x:-230,wrapped:true,entrySide:'left',factId:'old',admitted:true};admitAirNumbers([p],{id:'new'},1280);assert.equal(p.factId,'old');assert.equal(p.admitted,false);
 p.wrapped=false;p.x=-35;admitAirNumbers([p],{id:'new'},1280);assert.equal(p.factId,'new');assert.equal(p.admitted,true);
});
