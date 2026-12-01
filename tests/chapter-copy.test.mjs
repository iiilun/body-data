import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chapterCopy,CHAPTER_FACT_IDS,resolveChapterFacts} from '../dist/src/chapter-copy.js';
import {Catalogue} from '../dist/src/catalogue.js';

const source=JSON.parse(await readFile(new URL('../dist/assets/global-facts.json',import.meta.url),'utf8'));
const scenes=['shelter','hold','space','thirst','offline','breathe'],languages=['en','zh','es','fr','ja','ko','ar'];

test('each scene has a short rationale in all seven languages without invented numerical claims',()=>{
 for(const language of languages){
  assert.deepEqual(Object.keys(chapterCopy[language]).sort(),[...scenes].sort());
  assert.equal(new Set(Object.values(chapterCopy[language])).size,6);
  for(const scene of scenes){const copy=chapterCopy[language][scene];assert.ok(copy.length>15&&copy.length<220,`${language}/${scene}`);assert.doesNotMatch(copy,/\d/);}
 }
});

test('the opening and two closing facts retain source provenance and complete translated labels',()=>{
 for(const scene of scenes){
  assert.equal(CHAPTER_FACT_IDS[scene].intro.length,1);assert.equal(CHAPTER_FACT_IDS[scene].outro.length,2);assert.equal(new Set(CHAPTER_FACT_IDS[scene].outro).size,2);
  for(const id of new Set([...CHAPTER_FACT_IDS[scene].intro,...CHAPTER_FACT_IDS[scene].outro])){
   const card=source.cards.find(card=>card.id===id);assert.ok(card,id);assert.equal(card.scene,scene);assert.ok(Number.isFinite(card.value)&&card.value>0);assert.ok(card.year&&card.source&&card.definition);assert.match(card.url,/^https:\/\//);
   assert.ok(card.unit||['percent','ratio','hours'].includes(card.format),id);for(const language of languages)assert.ok(card.labels[language]);
  }
 }
 assert.deepEqual(CHAPTER_FACT_IDS.shelter.intro,['shelter-world-heat-mortality-2000-2019']);assert.deepEqual(CHAPTER_FACT_IDS.shelter.outro,['shelter-world-heat-mortality-2000-2019','shelter-world-heat-injuries-2020']);
 const air=CHAPTER_FACT_IDS.breathe.outro.map(id=>source.cards.find(card=>card.id===id));assert.equal(air[0].measureType,'attributable-deaths');assert.equal(air[0].value,6700000);assert.equal(air[0].year,2019);assert.equal(air[1].measureType,'child-attributable-deaths');assert.equal(air[1].year,2021);assert.equal(air[1].value,309000);
});

test('selection uses the same observations across languages without stripping their localized identity',()=>{
 const catalogue=new Catalogue();catalogue.global=source.cards;
 for(const language of languages)for(const scene of scenes){
  const cards=catalogue.cards(scene,language),before=cards.map(card=>card.id);
  for(const [phase,count]of [['intro',1],['outro',2]]){
   const selected=resolveChapterFacts(cards,scene,phase);assert.equal(selected.length,count);assert.deepEqual(selected.map(card=>card.id),CHAPTER_FACT_IDS[scene][phase]);
   for(const card of selected){assert.ok(cards.includes(card));assert.ok(card.value&&card.label&&card.scope&&card.yearText&&card.source);}
  }
  assert.deepEqual(cards.map(card=>card.id),before);
 }
});

test('fallback keeps existing nonzero facts unique and never borrows another topic or fabricates sparse data',()=>{
 const a={id:'a',scene:'thirst',value:12},b={id:'b',scene:'thirst',value:'≈ ١٠٦ مليون'},zero={id:'zero',scene:'thirst',value:'0%',rawValue:0},other={id:'other',scene:'hold',value:55};
 assert.deepEqual(resolveChapterFacts([zero,a,a,other,b],'thirst','outro'),[a,b]);
 assert.deepEqual(resolveChapterFacts([other,zero],'thirst','outro'),[]);
 assert.deepEqual(resolveChapterFacts([a],'thirst','outro'),[a]);assert.deepEqual(resolveChapterFacts(null,'thirst'),[]);
});
