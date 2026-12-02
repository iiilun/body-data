const locales={en:'en',es:'es',fr:'fr',zh:'zh-Hant',ja:'ja',ko:'ko',ar:'ar'};
const limits={en:260,es:260,fr:260,zh:70,ja:95,ko:140,ar:220};
const languageOf=language=>Object.hasOwn(locales,language)?language:'en';
const textOf=text=>typeof text==='string'?text:'';
export function readingGraphemes(text,language='en'){
 const value=textOf(text),locale=locales[languageOf(language)];
 if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter(locale,{granularity:'grapheme'}).segment(value)].map(part=>part.segment);
 const units=[];let join=false;for(const unit of Array.from(value)){const previous=units[units.length-1],flagPair=/^[\u{1f1e6}-\u{1f1ff}]$/u.test(unit)&&/^[\u{1f1e6}-\u{1f1ff}]$/u.test(previous||'');if(units.length&&(join||/[\p{Mark}\p{Emoji_Modifier}\uFE0E\uFE0F]/u.test(unit)||unit==='\u200d'||flagPair))units[units.length-1]+=unit;else units.push(unit);join=unit==='\u200d';}return units;
}
function sentences(text,language){
 if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter(locales[language],{granularity:'sentence'}).segment(text)].map(part=>part.segment);
 return text.match(/[^。！？.!?]+[。！？.!?]+\s*|[^。！？.!?]+$/gu)||[text];
}
export function readingPages(text,language='en'){
 const value=textOf(text);if(!value.trim())return [''];const lang=languageOf(language),limit=limits[lang],pages=[];let page='';
 const length=value=>readingGraphemes(value,lang).length;
 const push=()=>{if(page.trim())pages.push(page.trim());page='';};
 const append=piece=>{if(page&&length(page+piece)>limit)push();page+=piece;};
 for(const sentence of sentences(value,lang)){
  if(length(sentence)<=limit){append(sentence);continue;}
  // A long sentence breaks at word boundaries; a single oversized word or a
  // CJK run can still wrap at complete graphemes without losing any material.
  for(const word of sentence.match(/\S+\s*|\s+/gu)||[]){
   if(length(word)<=limit){append(word);continue;}
   for(const unit of readingGraphemes(word,lang)){if(page&&length(page+unit)>limit)push();page+=unit;}
  }
 }
 push();return pages.length?pages:[''];
}
export function readingTiming(text,language='en',{reducedMotion=false}={}){
 const value=textOf(text),lang=languageOf(language),characters=readingGraphemes(value,lang).length;
 const typingRate={zh:14,ja:16,ko:22,ar:24}[lang]||29,typing=Math.max(2.4,characters/typingRate);
 const perSecond={zh:6.5,ja:8,ko:11}[lang];let reading;
 if(perSecond)reading=characters/perSecond;
 else{const words=value.trim().split(/\s+/u).filter(Boolean).length;reading=words/(lang==='ar'?200:230)*60;}
 return {typingDuration:reducedMotion?0:typing,duration:Math.max(4.5,typing+2.1,reading+1.8)};
}
