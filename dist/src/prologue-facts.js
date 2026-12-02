// Child labour leads the introduction; Internet access follows as its second sourced observation.
// These are rounded global estimates with distinct observation years.
export const OPENING_FACTS=Object.freeze([
 {id:'child-labour-world-2024',value:138000000,year:2024,estimate:true,source:'ILO / UNICEF',url:'https://www.ilo.org/resource/other/2024-global-estimates-child-labour-frequently-asked-questions',label:{
  en:'CHILDREN AGED 5–17 ARE IN CHILD LABOUR.',es:'NIÑOS Y NIÑAS DE 5 A 17 AÑOS EN SITUACIÓN DE TRABAJO INFANTIL.',fr:'D’ENFANTS DE 5 À 17 ANS EN SITUATION DE TRAVAIL DES ENFANTS.',zh:'全球處於童工勞動的 5–17 歲兒童。',ja:'世界で児童労働に従事する5〜17歳の子ども。',ko:'전 세계에서 아동노동에 종사하는 5–17세 아동.',ar:'طفل بين ٥ و١٧ عاماً منخرطون في عمل الأطفال حول العالم.'
 }},
 {id:'offline-world-2026',value:2000000000,year:2026,estimate:true,source:'ITU',url:'https://www.itu.int/en/mediacentre/Pages/PR-2026-11-03-Facts-and-Figures.aspx',label:{
  en:'PEOPLE WORLDWIDE ARE STILL OFFLINE.',es:'PERSONAS EN EL MUNDO SIGUEN SIN USAR INTERNET.',fr:'DE PERSONNES DANS LE MONDE N’UTILISENT TOUJOURS PAS INTERNET.',zh:'全球仍未使用網路的人。',ja:'世界で、今もインターネットを利用していない人々。',ko:'전 세계에서 아직 인터넷을 사용하지 않는 사람들.',ar:'شخص حول العالم ما زالوا لا يستخدمون الإنترنت.'
 }}
]);
const estimates={en:'EST.',es:'EST.',fr:'EST.',zh:'估計',ja:'推計',ko:'추정',ar:'تقدير'};
export function openingFacts(language='en'){
 const locale=language==='zh'?'zh-Hant':language,yearFormat=new Intl.NumberFormat(locale,{useGrouping:false});
 return OPENING_FACTS.map(fact=>({...fact,label:fact.label[language]||fact.label.en,year:yearFormat.format(fact.year)+(fact.estimate?' '+(estimates[language]||estimates.en):'')}));
}

// Additional distinct global child-labour observations, ILO/UNICEF 2024.
const childSource=OPENING_FACTS[0];
const extraChildFacts=[
 {id:'child-hazardous-world-2024',value:54000000,labels:['CHILDREN IN HAZARDOUS WORK','從事危險工作的兒童','NIÑOS EN TRABAJOS PELIGROSOS','ENFANTS DANS DES TRAVAUX DANGEREUX','危険な労働に従事する子ども','위험한 노동을 하는 아동','أطفال في أعمال خطرة']},
 {id:'child-agriculture-world-2024',value:84000000,labels:['CHILDREN IN AGRICULTURAL CHILD LABOUR','從事農業童工勞動的兒童','NIÑOS EN TRABAJO INFANTIL AGRÍCOLA','ENFANTS DANS LE TRAVAIL AGRICOLE','農業の児童労働に従事する子ども','농업 아동노동에 종사하는 아동','أطفال في عمل الأطفال الزراعي']},
 {id:'child-prevalence-world-2024',value:7.8,percent:true,labels:['CHILDREN AGED 5–17 IN CHILD LABOUR','5–17歲兒童中的童工比例','NIÑOS DE 5–17 AÑOS EN TRABAJO INFANTIL','DES ENFANTS DE 5–17 ANS AU TRAVAIL','5〜17歳の子どもの児童労働率','5–17세 아동의 아동노동 비율','نسبة الأطفال من ٥ إلى ١٧ عاماً في عمل الأطفال']}
];
export function openingOverview(cards,language='en'){
 const languages=['en','zh','es','fr','ja','ko','ar'],langIndex=Math.max(0,languages.indexOf(language)),locale=language==='zh'?'zh-Hant':language;
 const initial=openingFacts(language)[0];
 const additional=extraChildFacts.map(f=>({...f,source:childSource.source,url:childSource.url,year:new Intl.NumberFormat(locale,{useGrouping:false}).format(2024),label:f.labels[langIndex],value:new Intl.NumberFormat(locale,{notation:f.percent?'standard':'compact',maximumFractionDigits:2}).format(f.value)+(f.percent?'%':'')}));
 const pool=cards.map(c=>({...c,value:c.value,label:c.label,year:c.yearText||c.year}));
 const lead=['shelter-world-heat-mortality-2000-2019','hold-world-women-excluded-2023','space-world-inadequate-housing-2026-report'];
 const ordered=[initial,...lead.map(id=>pool.find(c=>c.id===id)).filter(Boolean),...pool,...additional],seen=new Set();
 return ordered.filter(f=>{if(seen.has(f.id))return false;seen.add(f.id);return true;}).slice(0,64);
}
