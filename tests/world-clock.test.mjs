import test from 'node:test';
import assert from 'node:assert/strict';
import {WORLD_CLOCK_REFERENCE as reference,worldClockAt,worldClockCopy} from '../dist/src/world-clock.js';

const secondsPerAverageYear=365.25*86400;

test('population reaches both supplied UN projection baselines exactly and interpolates between them',()=>{
 assert.equal(reference.population,8231613070);assert.equal(reference.nextPopulation,8300678396);
 assert.equal(worldClockAt(reference.epoch).population,reference.population);
 assert.equal(worldClockAt(reference.nextEpoch).population,reference.nextPopulation);
 const midpoint=(reference.epoch+reference.nextEpoch)/2;
 assert.equal(worldClockAt(midpoint).population,Math.floor((reference.population+reference.nextPopulation)/2));
 // This extrapolation has its own projection anchors: it must not silently
 // replace them with the distinct 2023 births-minus-deaths observation.
 const elapsedYears=(reference.nextEpoch-reference.epoch)/1000/secondsPerAverageYear;
 assert.notEqual(reference.nextPopulation-reference.population,Math.floor(elapsedYears*(reference.births-reference.deaths)));
});

test('births and deaths accumulate monotonically from the same documented 2023 average rates',()=>{
 assert.equal(reference.rateYear,2023);assert.equal(reference.births,132110264);assert.equal(reference.deaths,61651608);
 const start=Date.UTC(2026,0,1),offsets=[0,1,30,3600,86400,180*86400];let previous=null;
 for(const seconds of offsets){
  const current=worldClockAt(start+seconds*1000);
  assert.equal(current.births,Math.floor(seconds*reference.births/secondsPerAverageYear));
  assert.equal(current.deaths,Math.floor(seconds*reference.deaths/secondsPerAverageYear));
  assert.equal(current.year,2026);
  for(const key of ['population','births','deaths']){assert.ok(Number.isSafeInteger(current[key])&&current[key]>=0);if(previous)assert.ok(current[key]>=previous[key]);}
  previous=current;
 }
});

test('the UTC year boundary resets year-to-date totals while population remains continuous',()=>{
 const boundary=Date.UTC(2026,0,1),before=worldClockAt(boundary-1000),at=worldClockAt(boundary),after=worldClockAt(boundary+1000);
 assert.equal(before.year,2025);assert.equal(at.year,2026);assert.equal(after.year,2026);
 assert.ok(before.births>120000000&&before.deaths>60000000);assert.equal(at.births,0);assert.equal(at.deaths,0);
 assert.equal(after.births,Math.floor(reference.births/secondsPerAverageYear));assert.equal(after.deaths,Math.floor(reference.deaths/secondsPerAverageYear));
 assert.ok(before.population<=at.population&&at.population<=after.population);
 assert.ok(after.population-before.population<=6,'New Year must not reset or jump the world population');
 // UTC 2026 has already started even if a western local calendar still says 2025.
 assert.deepEqual(worldClockAt(Date.parse('2025-12-31T19:00:00-05:00')),at);
});

test('invalid clocks fall back to a finite baseline instead of leaking NaN into the artwork',()=>{
 const baseline=worldClockAt(reference.epoch);
 for(const time of [NaN,Infinity,-Infinity,'not-a-time',null,{},1e20,-1e20]){
  const result=worldClockAt(time);assert.deepEqual(result,baseline,String(time));
  assert.ok(Object.values(result).every(Number.isFinite));
 }
 for(const time of [0,Date.UTC(1900,0,1),Date.UTC(2100,0,1)])assert.ok(Object.values(worldClockAt(time)).every(Number.isFinite));
});

test('all seven language captions explicitly identify realtime estimates and explain their rates',()=>{
 const meanings={en:[/LIVE DATA/],zh:[/即時數據/],es:[/TIEMPO REAL/],fr:[/DIRECT/],ja:[/リアルタイム/],ko:[/실시간/],ar:[/آنية/]};
 const digits=value=>String(value).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660));
 assert.deepEqual(Object.keys(worldClockCopy).sort(),Object.keys(meanings).sort());
 for(const [language,patterns]of Object.entries(meanings)){
  const copy=worldClockCopy[language];for(const pattern of patterns)assert.match(copy.live,pattern,language);
  for(const key of ['population','births','deaths','source','method'])assert.ok(typeof copy[key]==='string'&&copy[key].trim(),language+' '+key);
  assert.match(digits(copy.method),/2023/,language+' documents the rate observation year');assert.match(copy.method,/UTC|التوقيت العالمي/,language+' documents the reset timezone');
 }
});

test('population, birth and death references point to distinct official UN HTTPS indicators',()=>{
 const ids={populationURL:'49',birthsURL:'57',deathsURL:'60'};
 for(const [key,indicator]of Object.entries(ids)){
  const source=new URL(reference[key]);assert.equal(source.protocol,'https:');assert.equal(source.hostname,'population.un.org');
  assert.ok(source.pathname.includes('/data/indicators/'+indicator+'/locations/900/'),key+' stays a global UN indicator');
 }
 assert.equal(new Set(Object.keys(ids).map(key=>reference[key])).size,3);
});

test('fractional animation changes every frame without accelerating the underlying world rates',()=>{const t=Date.UTC(2026,11,2,12),a=worldClockAt(t,reference,{fractional:true}),b=worldClockAt(t+16,reference,{fractional:true});for(const key of ['population','births','deaths']){assert.ok(b[key]>a[key]);assert.ok(b[key]-a[key]<.1);assert.equal(Math.floor(a[key]),worldClockAt(t)[key]);}});
