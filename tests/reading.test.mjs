import test from 'node:test';
import assert from 'node:assert/strict';
import {readingGraphemes,readingPages,readingTiming} from '../dist/src/reading.js';

const compact=value=>value.replace(/\s/gu,'');
const sentences={
 en:'Every number belongs to a person whose life deserves safety and care. ',
 es:'Detrás de cada cifra hay una persona cuya vida merece cuidado y tiempo. ',
 fr:'Derrière chaque chiffre, une personne mérite du temps et de la sécurité. ',
 zh:'每個數字的背後，都有一個正在生活、值得被理解的人。',
 ja:'数字の向こうには、それぞれの暮らしと大切にされるべき人生がある。',
 ko:'숫자 뒤에는 서로 다른 삶을 살아가며 안전과 돌봄을 받아야 할 사람들이 있습니다. ',
 ar:'وراء كل رقم إنسان يستحق وقتاً آمناً ورعاية عادلة ومجتمعاً يهتم بحياته. '
};

test('long introductions preserve every word and character in all seven languages',()=>{
 for(const [language,sentence]of Object.entries(sentences)){
  const text=sentence.repeat(16),pages=readingPages(text,language);
  assert.ok(pages.length>1,language+' must have more than one readable page');
  assert.ok(pages.every(page=>typeof page==='string'&&page.trim()),language+' must not have blank intermediate pages');
  assert.equal(compact(pages.join('')),compact(text),language+' may not lose, repeat or reorder content');
  assert.ok(pages.every(page=>readingGraphemes(page,language).length<readingGraphemes(text,language).length/2),language+' must not leave the long remainder on one page');
 }
});

test('complete sentences remain together when each sentence fits on a reading page',()=>{
 for(const [language,sentence]of Object.entries(sentences)){
  const pages=readingPages(sentence.repeat(10),language);
  for(const page of pages)assert.match(page,/[。.!?؟]$/u,language+' should finish at a sentence boundary');
 }
});

test('a long Arabic sentence wraps between words instead of splitting ordinary Arabic words',()=>{
 const words='تستحق المجتمعات مساحة عادلة وحياة آمنة وفرصة للتعلم والرعاية والراحة'.split(' '),text=Array.from({length:18},()=>words.join(' ')).join(' ')+'، ونستطيع أن نرى الناس خلف الأرقام.';
 const pages=readingPages(text,'ar'),knownWords=new Set(text.split(/\s+/u));
 assert.ok(pages.length>1);assert.equal(compact(pages.join('')),compact(text));
 for(const page of pages)for(const word of page.split(/\s+/u))assert.ok(knownWords.has(word),'ordinary Arabic word was broken: '+word);
});

test('emoji sequences, flags and combining marks stay whole at page boundaries',()=>{
 const emoji='👩🏽‍🚒',accent='e\u0301',flag='🇹🇼',text=emoji.repeat(280)+accent.repeat(150)+flag.repeat(80),units=[...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(text)].map(part=>part.segment);
 const allowed=new Set([0]);let offset=0;for(const unit of units){offset+=unit.length;allowed.add(offset);}
 const pages=readingPages(text,'en');assert.ok(pages.length>1);assert.equal(pages.join(''),text);
 offset=0;for(const page of pages){offset+=page.length;assert.ok(allowed.has(offset),'page boundary split a visible character');}
 assert.deepEqual(readingGraphemes(emoji+accent+flag,'en'),[emoji,accent,flag]);
});

test('an oversized English word can span pages without overflowing a whole introduction',()=>{
 const text='Pneumonoultramicroscopicsilicovolcanoconiosis'.repeat(40),pages=readingPages(text,'en');
 assert.ok(pages.length>2);assert.equal(pages.join(''),text);assert.ok(pages.every(page=>page.length<text.length/2));
});

test('long text receives full typing and reading time without the old fixed typing ceiling',()=>{
 for(const [language,sentence]of Object.entries(sentences)){
  const short=readingTiming(sentence,language),long=readingTiming(sentence.repeat(12),language);
  assert.ok(long.typingDuration>7.5,language+' must not clip long typing to the old ceiling');
  assert.ok(long.typingDuration>short.typingDuration*3,language+' typing must grow with the complete text');
  assert.ok(long.duration>=long.typingDuration+2.1,language+' needs reading time after the final character');
  assert.ok(long.duration>short.duration*3,language+' must not reuse a short-page timeout for a long story');
 }
});

test('reduced motion reveals the complete text while retaining the same reading time',()=>{
 for(const [language,sentence]of Object.entries(sentences))for(const text of [sentence,sentence.repeat(8)]){
  const normal=readingTiming(text,language),reduced=readingTiming(text,language,{reducedMotion:true});
  assert.equal(reduced.typingDuration,0);assert.equal(reduced.duration,normal.duration);assert.ok(reduced.duration>=normal.typingDuration+2.1);
 }
});

test('empty and invalid text stay safe, and unsupported languages use a readable fallback',()=>{
 for(const text of ['', ' \n\t ',null,undefined,NaN,{},42]){
  const pages=readingPages(text,'zh'),timing=readingTiming(text,'zh');assert.ok(Array.isArray(pages));assert.equal(compact(pages.join('')),'');
  assert.deepEqual(readingGraphemes(text,'zh').filter(unit=>unit.trim()),[]);
  assert.ok(Number.isFinite(timing.typingDuration)&&timing.typingDuration>=0);assert.ok(Number.isFinite(timing.duration)&&timing.duration>=timing.typingDuration+2.1);
 }
 const text=sentences.en.repeat(12);assert.deepEqual(readingPages(text,'unknown'),readingPages(text,'en'));assert.deepEqual(readingTiming(text,'unknown'),readingTiming(text,'en'));
});

test('fallback segmentation preserves combining accents and ZWJ family sequences',()=>{
 const original=Intl.Segmenter;Intl.Segmenter=undefined;
 try{
  const accent='e\u0301',family='👨‍👩‍👧‍👦',text=(accent+family).repeat(200),pages=readingPages(text,'en');
  assert.deepEqual(readingGraphemes(accent+family,'en'),[accent,family]);assert.equal(pages.join(''),text);
  for(const page of pages)assert.ok(!/^\p{Mark}|^\u200d|\u200d$/u.test(page));
 }finally{Intl.Segmenter=original;}
});
