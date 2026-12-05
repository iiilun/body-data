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
 en:{live:'LIVE DATA',population:'WORLD POPULATION',births:'BIRTHS THIS YEAR',deaths:'DEATHS THIS YEAR',source:'UN WORLD POPULATION PROSPECTS',method:'Population extrapolates the 2025–2026 medium projection; births and deaths use the 2023 global annual average, accumulated since January 1 UTC. These are estimates, not live observations. Fractional digits animate the continuous estimate; they do not indicate measured precision or accelerated real-world events.'},
 zh:{live:'即時數據',population:'世界人口',births:'今年出生人數',deaths:'今年死亡人數',source:'聯合國世界人口展望',method:'人口以2025–2026年中位推計線性推進；出生與死亡以2023年全球年平均速率，從當年UTC一月一日起累積。皆為估算，並非即時觀測。 小數位用於呈現連續估算的快速跳動，不代表觀測精度，也未加速實際出生或死亡速率。'},
 es:{live:'DATOS EN TIEMPO REAL',population:'POBLACIÓN MUNDIAL',births:'NACIMIENTOS ESTE AÑO',deaths:'MUERTES ESTE AÑO',source:'ONU · PERSPECTIVAS DE POBLACIÓN',method:'Población extrapolada de la proyección media 2025–2026; nacimientos y muertes según el promedio mundial de 2023, acumulados desde el 1 de enero UTC. Son estimaciones, no observaciones en directo. Los decimales animan la estimación continua; no indican precisión medida ni sucesos acelerados.'},
 fr:{live:'DONNÉES EN DIRECT',population:'POPULATION MONDIALE',births:'NAISSANCES CETTE ANNÉE',deaths:'DÉCÈS CETTE ANNÉE',source:'ONU · PERSPECTIVES DE POPULATION',method:'Population extrapolée de la projection médiane 2025–2026 ; naissances et décès selon la moyenne mondiale de 2023, cumulés depuis le 1er janvier UTC. Estimations, pas observations en direct. Les décimales animent l’estimation continue, sans précision mesurée ni accélération des événements réels.'},
 ja:{live:'リアルタイムデータ',population:'世界人口',births:'今年の出生数',deaths:'今年の死亡数',source:'国連世界人口推計',method:'人口は2025〜2026年の中位推計から線形外挿。出生・死亡は2023年の世界年平均を用い、UTCの1月1日から累積。実測ではなく推計です。 小数は連続推計の動きであり、実測精度や現実の出来事の加速を示しません。'},
 ko:{live:'실시간 데이터',population:'세계 인구',births:'올해 출생자',deaths:'올해 사망자',source:'유엔 세계인구전망',method:'인구는 2025–2026년 중위 전망을 선형 추정합니다. 출생·사망은 2023년 세계 연평균을 UTC 1월 1일부터 누적한 추정치이며 실시간 관측이 아닙니다. 소수는 연속 추정의 움직임이며 실측 정밀도나 실제 사건의 가속을 뜻하지 않습니다.'},
 ar:{live:'بيانات آنية',population:'سكان العالم',births:'المواليد هذا العام',deaths:'الوفيات هذا العام',source:'الأمم المتحدة · آفاق سكان العالم',method:'يُستقرأ السكان خطياً من الإسقاط المتوسط لعامي ٢٠٢٥–٢٠٢٦؛ وتُراكم الولادات والوفيات بمتوسط عام ٢٠٢٣ منذ أول يناير بالتوقيت العالمي. تقديرات وليست رصداً مباشراً. تحرك الكسور التقدير المستمر ولا تدل على دقة مقاسة أو تسارع الأحداث الفعلية.'}
};
export function worldClockAt(time=Date.now(),reference=WORLD_CLOCK_REFERENCE,{fractional=false}={}){
 const now=Number.isFinite(time)&&Math.abs(time)<=8.64e15?time:reference.epoch,year=new Date(now).getUTCFullYear(),elapsed=Math.max(0,now-Date.UTC(year,0,1))/1000;
 const growth=(reference.nextPopulation-reference.population)/(reference.nextEpoch-reference.epoch);
 const count=value=>fractional?value:Math.floor(value);return {population:Math.max(0,count(reference.population+(now-reference.epoch)*growth)),births:count(elapsed*reference.births/yearSeconds),deaths:count(elapsed*reference.deaths/yearSeconds),year};
}
const locales={en:'en',zh:'zh-Hant',es:'es',fr:'fr',ja:'ja',ko:'ko',ar:'ar-EG'};
export class WorldClockView{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.lastBucket=-1;this.resize();}
 resize(){this.width=innerWidth;this.height=innerHeight;this.ratio=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.round(this.width*this.ratio);this.canvas.height=Math.round(this.height*this.ratio);this.lastBucket=-1;this.stripKey='';}
 draw({language='en',time=0,visible=false,now=Date.now()}={}){
  this.canvas.hidden=!visible;if(!visible)return;
  const bucket=Math.floor(time*60);if(this.lastBucket===bucket&&this.language===language)return;this.lastBucket=bucket;this.language=language;
  const ctx=this.ctx,w=this.width,h=this.height,copy=worldClockCopy[language]||worldClockCopy.en,values=worldClockAt(now,WORLD_CLOCK_REFERENCE,{fractional:true}),formatter=new Intl.NumberFormat(locales[language]||'en',{minimumFractionDigits:2,maximumFractionDigits:2});
  const size=Math.max(24,Math.min(49,h*.064)),line=size*1.02,keys=['population','births','deaths'];
  ctx.setTransform(this.ratio,0,0,this.ratio,0,0);ctx.clearRect(0,0,w,h);ctx.font=`300 ${size}px "Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans Arabic",sans-serif`;ctx.textBaseline='middle';ctx.textAlign='left';ctx.direction=language==='ar'?'rtl':'ltr';ctx.fillStyle='#1b1512';ctx.globalAlpha=.19;
  const stripKey=[language,size,this.ratio].join(':');
  if(this.stripKey!==stripKey){
   for(const strip of this.strips||[]){strip.canvas.width=strip.canvas.height=1;}this.stripKey=stripKey;
   this.strips=keys.map(key=>{const text=copy.live+' · '+copy[key]+' '+formatter.format(8888888888.88)+'  ',width=Math.ceil(ctx.measureText(text).width+size),canvas=this.canvas.ownerDocument.createElement('canvas');canvas.width=Math.ceil(width*this.ratio);canvas.height=Math.ceil(size*1.4*this.ratio);return {key,width,canvas,ctx:canvas.getContext('2d')};});
  }
  for(const strip of this.strips){const paint=strip.ctx;paint.setTransform(this.ratio,0,0,this.ratio,0,0);paint.clearRect(0,0,strip.width,size*1.4);paint.font=ctx.font;paint.fillStyle='#1b1512';paint.textBaseline='middle';paint.direction=language==='ar'?'rtl':'ltr';paint.textAlign=language==='ar'?'right':'left';paint.fillText(copy.live+' · '+copy[strip.key]+' '+formatter.format(values[strip.key]),language==='ar'?strip.width-size:0,size*.7);}
  for(let row=-1;row<Math.ceil(h/line)+1;row++){
   const strip=this.strips[((row%3)+3)%3],width=strip.width,shift=((time*(row%2?-24:24)+row*size*3)%width+width)%width;
   for(let x=-width+shift;x<w+width;x+=width)ctx.drawImage(strip.canvas,x,(row+.5)*line-size*.7+Math.sin(time*.17+row)*3,width,size*1.4);
  }

  ctx.globalAlpha=1;
 }
}
