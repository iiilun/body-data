import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Catalogue} from '../dist/src/catalogue.js';
const payload=JSON.parse(await readFile(new URL('../dist/assets/global-facts.json',import.meta.url),'utf8'));
const cards=payload.cards.filter(card=>card.scene==='breathe');
const languages=['en','zh','es','fr','ja','ko','ar'];

test('all six active chapters use distinct sourced global observations, with country comparisons archived',()=>{
 assert.equal(Object.keys(payload.sceneCounts).length,6);
 assert.equal(new Set(payload.cards.map(card=>card.id)).size,payload.cards.length);
 for(const [scene,count] of Object.entries(payload.sceneCounts)){
  assert.ok(count>=8&&count<=12,scene);assert.equal(payload.cards.filter(card=>card.scene===scene).length,count);
 }
 for(const card of payload.cards){
  assert.equal(card.scope,'World',card.id);assert.equal(card.dataRole,'global-impact');assert.ok(Number.isFinite(card.value));
  assert.ok(card.source&&card.definition&&card.year&&card.unit);assert.match(card.url,/^https:\/\//);
  for(const language of languages)assert.ok(card.labels[language],card.id+' '+language);
 }
 assert.ok(payload.archiveCards.some(card=>card.concentrationUgM3));
 assert.ok(payload.archiveCards.some(card=>card.scope==='TW'));
 const activeIds=new Set(payload.cards.map(card=>card.id));for(const card of payload.archiveCards)assert.ok(!activeIds.has(card.id));
});
test('SHELTER leads with a global period-average heat burden rather than presenting a historical average as a current count',()=>{
 const heat=payload.cards.find(card=>card.scene==='shelter');assert.equal(heat.id,'shelter-world-heat-mortality-2000-2019');
 assert.equal(heat.value,489000);assert.equal(heat.year,'2000–2019');assert.equal(heat.measureType,'period-average-deaths');assert.equal(heat.periodStart,2000);assert.equal(heat.periodEnd,2019);
 assert.match(heat.labels.en,/PERIOD AVERAGE/);assert.match(heat.labels.zh,/每年平均/);assert.match(heat.definition,/not a current annual counter/);
 assert.ok(payload.cards.some(card=>card.id==='shelter-world-heat-deaths-2020'&&card.value===18970));
});
test('BREATHE centres attributed deaths and disease burden without relabelling them PM2.5 or lung-cancer counts',()=>{
 assert.equal(cards[0].id,'breathe-world-air-deaths-2019');assert.equal(cards[0].value,6700000);assert.equal(cards[0].year,2019);
 assert.equal(cards[0].measureType,'attributable-deaths');assert.match(cards[0].definition,/joint effects/);
 assert.ok(cards.every(card=>card.concentrationUgM3===undefined));assert.equal(payload.interactionRules.breathe.concentrationCardIds,undefined);
 const child=cards.find(card=>card.id==='breathe-world-child-household-deaths-2021');assert.equal(child.value,309000);assert.equal(child.year,2021);
 const cancer=cards.find(card=>card.id==='breathe-world-outdoor-lung-cancer-share-2019');assert.equal(cancer.value,4);assert.equal(cancer.format,'percent');assert.match(cancer.definition,/not the share of all disease cases/);
 assert.match(payload.interactionRules.breathe.nonAdditivity,/Never add/);
});
test('water-only and combined WASH deaths retain distinct scopes and observation year',()=>{
 const water=payload.cards.find(c=>c.id==='thirst-world-drinking-water-deaths-2019'),wash=payload.cards.find(c=>c.id==='thirst-world-wash-deaths-2019');
 assert.equal(water.value,505000);assert.equal(wash.value,1400000);assert.equal(water.year,2019);assert.equal(wash.year,2019);
 assert.match(water.definition,/overlaps/);assert.match(wash.definition,/Not deaths from drinking water alone/);
});
test('archive observations remain readable in seven languages without entering active scenes',()=>{
 const catalogue=new Catalogue();catalogue.global=payload.cards;catalogue.archived=payload.archiveCards;
 for(const language of languages){
  const active=catalogue.cards('breathe',language),archived=catalogue.archiveCards('breathe',language);
  assert.equal(active.length,12);assert.ok(archived.some(c=>c.concentrationUgM3));
  for(const card of archived){assert.ok(card.archived&&card.label&&card.scope&&card.yearText&&card.source);assert.ok(Number.isFinite(card.rawValue));}
  assert.equal(catalogue.allCards('breathe',language).length,active.length+archived.length);
  for(const card of catalogue.cards('space',language).filter(c=>c.projected)){assert.ok(card.yearText);assert.notEqual(card.yearText,String(card.year));}
 }
 assert.equal(catalogue.allCards().length,payload.cards.length+payload.archiveCards.length);
});
