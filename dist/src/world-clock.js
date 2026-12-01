const yearSeconds=365.25*86400;
// UN WPP 2024 medium projection. The clock is a transparent extrapolation,
// never a claim that births or deaths are being individually observed live.
export const WORLD_CLOCK_REFERENCE=Object.freeze({
 population:8231613070,nextPopulation:8300678396,epoch:Date.UTC(2025,6,1),nextEpoch:Date.UTC(2026,6,1),
 births:132110264,deaths:61651608,rateYear:2023,
 populationURL:'https://population.un.org/dataportal/data/indicators/49/locations/900/start/2025/end/2026/table',
 birthsURL:'https://population.un.org/dataportal/data/indicators/57/locations/900/start/2018/end/2025/table/pivotbylocation',
 deathsURL:'https://population.un.org/dataportal/data/indicators/60/locations/900/start/2015/end/2023/table/pivotbyindicator'
});
export const worldClockCopy={
 en:{live:'REALTIME · EST.',population:'WORLD POPULATION',births:'BIRTHS THIS YEAR',deaths:'DEATHS THIS YEAR',source:'UN WORLD POPULATION PROSPECTS',method:'Population extrapolates the 2025–2026 medium projection; births and deaths use the 2023 global annual average, accumulated since January 1 UTC. These are estimates, not live observations.'},
 zh:{live:'即時估算',population:'世界人口',births:'今年出生人數',deaths:'今年死亡人數',source:'聯合國世界人口展望',method:'人口以2025–2026年中位推計線性推進；出生與死亡以2023年全球年平均速率，從當年UTC一月一日起累積。皆為估算，並非即時觀測。'},
 es:{live:'TIEMPO REAL · EST.',population:'POBLACIÓN MUNDIAL',births:'NACIMIENTOS ESTE AÑO',deaths:'MUERTES ESTE AÑO',source:'ONU · PERSPECTIVAS DE POBLACIÓN',method:'Población extrapolada de la proyección media 2025–2026; nacimientos y muertes según el promedio mundial de 2023, acumulados desde el 1 de enero UTC. Son estimaciones, no observaciones en directo.'},
 fr:{live:'TEMPS RÉEL · EST.',population:'POPULATION MONDIALE',births:'NAISSANCES CETTE ANNÉE',deaths:'DÉCÈS CETTE ANNÉE',source:'ONU · PERSPECTIVES DE POPULATION',method:'Population extrapolée de la projection médiane 2025–2026 ; naissances et décès selon la moyenne mondiale de 2023, cumulés depuis le 1er janvier UTC. Estimations, pas observations en direct.'},
 ja:{live:'リアルタイム推計',population:'世界人口',births:'今年の出生数',deaths:'今年の死亡数',source:'国連世界人口推計',method:'人口は2025〜2026年の中位推計から線形外挿。出生・死亡は2023年の世界年平均を用い、UTCの1月1日から累積。実測ではなく推計です。'},
 ko:{live:'실시간 추정',population:'세계 인구',births:'올해 출생자',deaths:'올해 사망자',source:'유엔 세계인구전망',method:'인구는 2025–2026년 중위 전망을 선형 추정합니다. 출생·사망은 2023년 세계 연평균을 UTC 1월 1일부터 누적한 추정치이며 실시간 관측이 아닙니다.'},
 ar:{live:'تقدير آني',population:'سكان العالم',births:'المواليد هذا العام',deaths:'الوفيات هذا العام',source:'الأمم المتحدة · آفاق سكان العالم',method:'يُستقرأ السكان خطياً من الإسقاط المتوسط لعامي ٢٠٢٥–٢٠٢٦؛ وتُراكم الولادات والوفيات بمتوسط عام ٢٠٢٣ منذ أول يناير بالتوقيت العالمي. تقديرات وليست رصداً مباشراً.'}
};
export function worldClockAt(time=Date.now(),reference=WORLD_CLOCK_REFERENCE){
 const now=Number.isFinite(time)&&Math.abs(time)<=8.64e15?time:reference.epoch,year=new Date(now).getUTCFullYear(),elapsed=Math.max(0,now-Date.UTC(year,0,1))/1000;
 const growth=(reference.nextPopulation-reference.population)/(reference.nextEpoch-reference.epoch);
 return {population:Math.max(0,Math.floor(reference.population+(now-reference.epoch)*growth)),births:Math.floor(elapsed*reference.births/yearSeconds),deaths:Math.floor(elapsed*reference.deaths/yearSeconds),year};
}
const locales={en:'en',zh:'zh-Hant',es:'es',fr:'fr',ja:'ja',ko:'ko',ar:'ar-EG'};
export class WorldClockView{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.lastBucket=-1;this.resize();}
 resize(){this.width=innerWidth;this.height=innerHeight;this.ratio=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.round(this.width*this.ratio);this.canvas.height=Math.round(this.height*this.ratio);this.lastBucket=-1;}
 draw({language='en',time=0,visible=false,now=Date.now()}={}){
  this.canvas.hidden=!visible;if(!visible)return;
  const bucket=Math.floor(time*15);if(this.lastBucket===bucket&&this.language===language)return;this.lastBucket=bucket;this.language=language;
  const ctx=this.ctx,w=this.width,h=this.height,copy=worldClockCopy[language]||worldClockCopy.en,values=worldClockAt(now),formatter=new Intl.NumberFormat(locales[language]||'en');
  const size=Math.max(18,Math.min(33,h*.042)),line=size*1.65,keys=['population','births','deaths'];
  ctx.setTransform(this.ratio,0,0,this.ratio,0,0);ctx.clearRect(0,0,w,h);ctx.font=`300 ${size}px "Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans Arabic",sans-serif`;ctx.textBaseline='middle';ctx.textAlign='left';ctx.direction=language==='ar'?'rtl':'ltr';ctx.fillStyle='#fff';ctx.globalAlpha=.19;
  for(let row=-1;row<Math.ceil(h/line)+1;row++){
   const key=keys[((row%3)+3)%3],text=copy.live+' · '+copy[key]+' '+formatter.format(values[key])+'  ',width=ctx.measureText(text).width+size,shift=((time*(row%2?-8:8)+row*size*3)%width+width)%width;
   for(let x=-width+shift;x<w+width;x+=width)ctx.fillText(text,language==='ar'?x+width:x,(row+.5)*line+Math.sin(time*.17+row)*3);
  }
  ctx.globalAlpha=1;
 }
}
