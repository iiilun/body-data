import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const payload=JSON.parse(await readFile(new URL('../dist/assets/global-facts.json',import.meta.url),'utf8'));
const cards=payload.cards.filter(card=>card.scene==='breathe');
const languages=['en','zh','es','fr','ja','ko','ar'];

test('BREATHE replaces the active vacancy cards without duplicating the six-scene data collection',()=>{
 assert.equal(payload.cards.length,144);assert.equal(cards.length,24);assert.equal(payload.sceneCounts.breathe,24);
 assert.equal(payload.cards.some(card=>card.scene==='vacant'),false);assert.equal(Object.keys(payload.sceneCounts).length,6);
 assert.equal(new Set(payload.cards.map(card=>card.id)).size,payload.cards.length);
 for(const card of cards){assert.ok(Number.isFinite(card.value));assert.ok(card.source&&card.definition&&card.year);assert.match(card.url,/^https:\/\//);for(const language of languages)assert.ok(card.labels[language]);}
});
test('the WHO exposure and guideline retain their distinct reference years and statistical meaning',()=>{
 assert.equal(cards[0].id,'breathe-world-exposure-2019');assert.equal(cards[0].value,99);assert.equal(cards[0].year,2019);assert.equal(cards[0].format,'percent');
 const guideline=cards.find(card=>card.measureType==='health-guideline');assert.equal(guideline.value,5);assert.equal(guideline.year,2021);assert.equal(guideline.unit,'µg/m³');assert.equal(guideline.averagingTime,'annual');
 assert.equal(cards[0].concentrationUgM3,undefined);assert.equal(guideline.concentrationUgM3,undefined);assert.equal(payload.interactionRules.breathe.guidelineAnnualUgM3,5);
});
test('the density observations form one coherent annual population-weighted comparison instead of mixed AQI values',()=>{
 const concentration=cards.filter(card=>card.concentrationUgM3!==undefined),rules=payload.interactionRules.breathe;
 assert.equal(concentration.length,22);assert.equal(new Set(concentration.map(card=>card.scope)).size,22);
 for(const card of concentration){assert.equal(card.year,2023);assert.equal(card.averagingTime,'annual');assert.equal(card.pollutant,'PM2.5');assert.equal(card.measureType,'population-weighted-exposure');assert.equal(card.unit,'µg/m³');assert.equal(card.indicator,'EN.ATM.PM25.MC.M3');assert.equal(card.value,card.concentrationUgM3);assert.ok(card.estimated);assert.ok(card.value>0&&card.value<150);}
 assert.deepEqual(rules.concentrationCardIds,concentration.map(card=>card.id));assert.equal(rules.concentrationYear,2023);assert.deepEqual(rules.concentrationRangeUgM3,[4.57,73.52]);
 assert.ok(concentration.some(card=>card.value<rules.guidelineAnnualUgM3));assert.ok(concentration.some(card=>card.value>rules.guidelineAnnualUgM3*10));
});
