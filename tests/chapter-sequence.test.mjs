import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ChapterSequence,ChapterView,CHAPTER_OUTRO_TIMING,chapterGraphemes,chapterNumber,numericToken,balancedCaption,chapterBidi} from '../dist/src/chapter-view.js';
import {chapterCopy,resolveChapterFacts} from '../dist/src/chapter-copy.js';
import {Catalogue} from '../dist/src/catalogue.js';

const payload=JSON.parse(await readFile(new URL('../dist/assets/global-facts.json',import.meta.url),'utf8')),catalogue=new Catalogue();catalogue.global=payload.cards;
const advance=(sequence,seconds)=>{let snapshot;for(let t=0;t<seconds;t+=.01)snapshot=sequence.update(Math.min(.01,seconds-t));return snapshot||sequence.snapshot();};
const scenes=['shelter','hold','space','thirst','offline','breathe'];

test('every scene types its reason before the same readable explanation and falling-number pile used at the ending',()=>{
 for(const language of Object.keys(chapterCopy))for(const scene of scenes){
  const sequence=new ChapterSequence(),text=chapterCopy[language][scene],facts=resolveChapterFacts(catalogue.cards(scene,language),scene,'intro'),t=CHAPTER_OUTRO_TIMING;
  let snapshot=sequence.startIntro({text,facts,language,scene});assert.equal(snapshot.phase,'story');assert.ok(snapshot.visibleText.length>0);assert.equal(snapshot.count,1);
  const pages=[];for(const [index,page]of sequence.pages.entries()){
   snapshot=advance(sequence,page.start+page.typingDuration+.02-sequence.elapsed);assert.equal(snapshot.visibleText,page.text);assert.equal(snapshot.fullText,page.text);assert.equal(snapshot.typeDone,true);assert.equal(snapshot.phase,'story');assert.equal(snapshot.pageIndex,index);pages.push(snapshot.visibleText);
   assert.ok(page.duration-page.typingDuration>=2.09);assert.equal(snapshot.done,false);
  }
  assert.equal(pages.join('').replace(/\s/gu,''),text.replace(/\s/gu,''),'every authored word must be shown before numbers enter');
  snapshot=advance(sequence,sequence.storyDuration-sequence.elapsed+.02);assert.equal(snapshot.phase,'label');assert.equal(snapshot.fact.id,facts[0].id);assert.equal(snapshot.count,1);
  snapshot=advance(sequence,t.label);assert.equal(snapshot.phase,'pour');assert.equal(snapshot.mode,'intro');assert.equal(snapshot.index,0);
  snapshot=advance(sequence,t.pour);assert.equal(snapshot.phase,'hold');
  snapshot=advance(sequence,t.hold);assert.equal(snapshot.phase,'drain');
  snapshot=advance(sequence,t.drain);assert.equal(snapshot.done,true);assert.equal(snapshot.progress,1);assert.equal(snapshot.count,1);
 }
});
test('the ending completes the first explanation, pour, hold and exit before revealing its second fact',()=>{
 const sequence=new ChapterSequence(),facts=resolveChapterFacts(catalogue.cards('space','en'),'space','outro'),t=CHAPTER_OUTRO_TIMING;
 let snapshot=sequence.startOutro({facts,language:'en',scene:'space'});assert.equal(snapshot.phase,'label');assert.equal(snapshot.index,0);assert.equal(snapshot.count,2);
 snapshot=advance(sequence,t.label+.02);assert.equal(snapshot.phase,'pour');assert.equal(snapshot.fact.id,facts[0].id);
 snapshot=advance(sequence,t.pour);assert.equal(snapshot.phase,'hold');
 snapshot=advance(sequence,t.hold);assert.equal(snapshot.phase,'drain');assert.equal(snapshot.index,0);
 snapshot=advance(sequence,t.drain);assert.equal(snapshot.phase,'label');assert.equal(snapshot.index,1);assert.equal(snapshot.fact.id,facts[1].id);
 snapshot=advance(sequence,20);assert.equal(snapshot.done,true);assert.equal(snapshot.index,1);assert.equal(snapshot.count,2);assert.equal(snapshot.progress,1);
});
test('pauses, invalid clocks and long stalls cannot skip reading or leave ghost time in a restarted scene',()=>{
 const sequence=new ChapterSequence();sequence.startIntro({text:chapterCopy.zh.space,facts:[{}],language:'zh'});const initial=sequence.snapshot();
 for(const dt of [0,-1,NaN,Infinity])assert.deepEqual(sequence.update(dt),initial);
 assert.ok(sequence.update(90).elapsed<=.1);sequence.reset();assert.equal(sequence.snapshot().mode,'idle');assert.equal(sequence.snapshot().done,false);
 sequence.startOutro({facts:[{id:'first'},{id:'second'},{id:'third'}]});assert.equal(sequence.snapshot().count,2);assert.equal(sequence.snapshot().elapsed,0);
});
test('numeric rain preserves full count magnitudes and the correct percentage or ratio symbols without spacing',()=>{
 for(const language of Object.keys(chapterCopy))for(const scene of scenes)for(const card of resolveChapterFacts(catalogue.cards(scene,language),scene,'outro')){
  const token=chapterNumber(card,language);assert.match(token,/\p{N}/u);assert.doesNotMatch(token,/\p{L}|≈|\s/u);
  const suffix=card.format==='percent'?'%':card.format==='ratio'?'×':'';
  assert.equal(token,new Intl.NumberFormat({en:'en-US',es:'es-ES',fr:'fr-FR',zh:'zh-TW',ja:'ja-JP',ko:'ko-KR',ar:'ar-EG'}[language],{maximumFractionDigits:2}).format(card.rawValue).replace(/\s/gu,'')+suffix);
 }
 assert.equal(numericToken('≈ ٢١٫٨٩ µg/m³'),'٢١٫٨٩');assert.equal(numericToken('2.5×'),'2.5');assert.equal(numericToken('99%'),'99');
 assert.equal(chapterNumber({value:'99%',rawValue:99,format:'percent'},'en'),'99%');assert.equal(chapterNumber({value:'≈ 708M',rawValue:708000000,format:'compact'},'fr'),'708000000');
});
test('reduced motion keeps full text and the same two sourced ending facts with explicit reading time',()=>{
 const sequence=new ChapterSequence({reducedMotion:true});let snapshot=sequence.startIntro({text:'A complete reason for this scene.',facts:[{id:'number'}]});
 assert.equal(snapshot.visibleText,'A complete reason for this scene.');assert.ok(sequence.storyDuration>=4.3);snapshot=advance(sequence,sequence.storyDuration+.62);assert.equal(snapshot.phase,'label');assert.equal(snapshot.reducedMotion,true);assert.equal(snapshot.fact.id,'number');assert.equal(snapshot.offsetY,undefined);assert.equal(snapshot.shakeX,undefined);
 snapshot=sequence.startOutro({facts:[{id:'one'},{id:'two'}]});assert.equal(snapshot.count,2);assert.ok(snapshot.duration>=20);assert.equal(advance(sequence,30).done,true);
 assert.deepEqual(chapterGraphemes('人👨‍👩‍👧‍👦a\u0301','zh'),['人','👨‍👩‍👧‍👦','a\u0301']);
});
test('source context stays readable without revealing the numeric result ahead of its explanation',()=>{
 const lines=[],ctx={save(){},restore(){},fillText(text){lines.push(text);},measureText:text=>({width:String(text).length*8})},view=Object.assign(Object.create(ChapterView.prototype),{ctx,width:1280,height:720,language:'en',foreground:'#fff',type(){}});
 assert.doesNotThrow(()=>view.paintContext({value:'≈ 708M',scope:'WORLD',year:2023,source:'ILO',estimated:true}));
 assert.ok(lines.some(line=>line.includes('WORLD')&&line.includes('2023')&&line.includes('EST.')));assert.ok(lines.includes('ILO'));assert.equal(lines.some(line=>line.includes('708')),false);
});
test('long explanations balance their lines without orphaning the unit or a separator',()=>{
 const ctx={measureText:text=>({width:[...text].length*10})},text='WOMEN OUTSIDE LABOUR FORCE DUE TO CARE · PEOPLE',lines=balancedCaption(ctx,text,310,'en');
 assert.ok(lines.length>=2&&lines.length<=4);assert.equal(lines.join(' '),text);assert.ok(lines.every(line=>ctx.measureText(line).width<=310&&!/^[·•]|[·•]$/.test(line)));assert.equal(lines.some(line=>line==='PEOPLE'),false);
});
test('scientific pollutant names and units keep their reading order inside Arabic captions',()=>{
 const text='المتوسط السنوي لـPM2.5 · µg/m³',painted=chapterBidi(text,'ar');assert.ok(painted.includes('\u2066PM2.5\u2069'));assert.ok(painted.includes('\u2066µg/m³\u2069'));assert.equal(painted.replace(/[\u2066\u2069]/g,''),text);assert.equal(chapterBidi('PM2.5 · µg/m³','en'),'PM2.5 · µg/m³');
});
