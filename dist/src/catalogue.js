import {offlineCopy} from './offline-copy.js?v=5.21.0';
import {dictionary,number,compact,countryName} from './i18n.js?v=5.18.1';
import {copy} from './experience.js?v=5.18.1';
import {extraLabels,scopes} from './extra-labels.js?v=5.18.1';
import {sceneWords} from './scene-copy.js?v=5.21.0';
export const words={
 en:{thirst:'THIRST',offline:'OFFLINE',vacant:'VACANT',thirstTopic:'ACCESS TO WATER',offlineTopic:'DIGITAL ACCESS',vacantTopic:'EMPTY HOMES',turn:'MOVE AN OPEN HAND TO TURN',grip:'CLOSE YOUR FIST TO ENTER',preview:'DRAG TO TURN · SPACE TO GRIP',align:'MATCH THE OUTLINE',holdPose:'HOLD THE POSE',reading:'THE DATA',thirstAction:'CUP YOUR HANDS. CATCH THE FLOW.',offlineAction:'RAISE BOTH HANDS. RECONNECT.',vacantAction:'REACH OUT. TRY TO OCCUPY THE ROOM.',thirstNote:'Gather the flow. Access arrives in interruptions.',offlineNote:'Sweep across the missing image to reconnect its pieces.',vacantNote:'The room exists. Reaching it does not make it yours.',safeWater:'SAFELY MANAGED WATER',withoutWater:'WITHOUT SAFELY MANAGED WATER',online:'USING THE INTERNET',offlinePeople:'NOT USING THE INTERNET',coverage:'COVERAGE',selected:'SELECTED CENSUSES',homes:'HOMES',careRatio:'CARE TIME GAP',womenHours:'WOMEN · CARE HOURS / DAY',menHours:'MEN · CARE HOURS / DAY',gapHours:'DAILY CARE TIME GAP',housingShare:'URBAN RESIDENTS IN SLUMS',housingPeople:'SLUM RESIDENTS',mortgage:'MORTGAGE / INCOME',housePrice:'HOME PRICE / ANNUAL INCOME',waterSupply:'PUBLIC WATER COVERAGE',field:'MAKE ROOM WITH YOUR BODY',reconnect:'SWEEP TO RECONNECT',cup:'BRING YOUR HANDS TOGETHER',reach:'REACH INTO THE EMPTY ROOMS'},
 zh:{thirst:'飲水',offline:'離線',vacant:'空屋',thirstTopic:'飲水的取得',offlineTopic:'數位落差',vacantTopic:'空置的住宅',turn:'張開手掌，移動以轉動方塊',grip:'握拳，進入正面的議題',preview:'拖曳轉動・空白鍵模擬握拳',align:'將身體對齊輪廓',holdPose:'維持這個姿勢',reading:'這些數據',thirstAction:'雙手靠攏，接住水流。',offlineAction:'舉起雙手，重新連結。',vacantAction:'伸出雙手，嘗試進入空屋。',thirstNote:'用雙手匯集水流，供給卻時有中斷。',offlineNote:'揮過缺失的影像，讓片段重新同步。',vacantNote:'住宅存在，卻不代表能夠入住。',safeWater:'安全管理飲水服務比例',withoutWater:'缺乏安全管理飲水服務的人數',online:'使用網路的人口比例',offlinePeople:'未使用網路的人數',coverage:'涵蓋範圍',selected:'各地住宅普查',homes:'住宅',careRatio:'男女無酬照顧時數差距',womenHours:'女性・每日照顧時數',menHours:'男性・每日照顧時數',gapHours:'每日照顧時數差',housingShare:'都市人口居住於貧民窟的比例',housingPeople:'居住於貧民窟的人數',mortgage:'房貸還款／可支配所得',housePrice:'房價／家戶年所得',waterSupply:'自來水普及率',field:'移動身體，留出居住的空間',reconnect:'揮手，讓影像重新連結',cup:'雙手靠攏，匯集水流',reach:'伸手，嘗試進入空置的房間'},
 es:{thirst:'SED',offline:'SIN RED',vacant:'VACÍO',thirstTopic:'ACCESO AL AGUA',offlineTopic:'BRECHA DIGITAL',vacantTopic:'VIVIENDAS VACÍAS',turn:'MUEVE LA MANO ABIERTA PARA GIRAR',grip:'CIERRA EL PUÑO PARA ENTRAR',preview:'ARRASTRA · ESPACIO PARA ELEGIR',align:'ALINEA TU CUERPO',holdPose:'MANTÉN LA POSTURA',reading:'LOS DATOS',thirstAction:'JUNTA LAS MANOS. RECOGE EL AGUA.',offlineAction:'LEVANTA LAS MANOS. RECONECTA.',vacantAction:'EXTIENDE LAS MANOS HACIA LA VIVIENDA.',thirstNote:'Recoge el flujo. El acceso se interrumpe.',offlineNote:'Barre la imagen perdida para reconectarla.',vacantNote:'La vivienda existe. Llegar no significa poder habitarla.',safeWater:'AGUA GESTIONADA DE FORMA SEGURA',withoutWater:'SIN AGUA GESTIONADA DE FORMA SEGURA',online:'USO DE INTERNET',offlinePeople:'PERSONAS SIN INTERNET',coverage:'COBERTURA',selected:'CENSOS SELECCIONADOS',homes:'VIVIENDAS',careRatio:'BRECHA DE TIEMPO DE CUIDADOS',womenHours:'MUJERES · HORAS DE CUIDADOS / DÍA',menHours:'HOMBRES · HORAS DE CUIDADOS / DÍA',gapHours:'BRECHA DIARIA DE CUIDADOS',housingShare:'RESIDENTES URBANOS EN ASENTAMIENTOS',housingPeople:'RESIDENTES EN ASENTAMIENTOS',mortgage:'HIPOTECA / INGRESOS',housePrice:'VIVIENDA / INGRESO ANUAL',waterSupply:'COBERTURA DE AGUA CORRIENTE',field:'HAZ ESPACIO CON TU CUERPO',reconnect:'BARRE PARA RECONECTAR',cup:'JUNTA LAS MANOS',reach:'ALCANZA LAS HABITACIONES VACÍAS'},
 fr:{thirst:'SOIF',offline:'HORS LIGNE',vacant:'VACANT',thirstTopic:'ACCÈS À L’EAU',offlineTopic:'FRACTURE NUMÉRIQUE',vacantTopic:'LOGEMENTS VIDES',turn:'DÉPLACE TA MAIN OUVERTE POUR TOURNER',grip:'FERME LE POING POUR ENTRER',preview:'GLISSE · ESPACE POUR CHOISIR',align:'ALIGNE TON CORPS',holdPose:'GARDE LA POSTURE',reading:'LES DONNÉES',thirstAction:'RAPPROCHE TES MAINS. RECUEILLE L’EAU.',offlineAction:'LÈVE LES MAINS. RECONNECTE.',vacantAction:'TENDS LES MAINS VERS LE LOGEMENT.',thirstNote:'Recueille le flux. L’accès s’interrompt.',offlineNote:'Balaie l’image manquante pour la reconnecter.',vacantNote:'Le logement existe. L’atteindre ne permet pas d’y habiter.',safeWater:'EAU GÉRÉE EN TOUTE SÉCURITÉ',withoutWater:'SANS EAU GÉRÉE EN TOUTE SÉCURITÉ',online:'UTILISATION D’INTERNET',offlinePeople:'PERSONNES HORS LIGNE',coverage:'COUVERTURE',selected:'RECENSEMENTS SÉLECTIONNÉS',homes:'LOGEMENTS',careRatio:'ÉCART DE TEMPS DE SOIN',womenHours:'FEMMES · HEURES DE SOIN / JOUR',menHours:'HOMMES · HEURES DE SOIN / JOUR',gapHours:'ÉCART QUOTIDIEN DE SOIN',housingShare:'CITADINS EN HABITAT INFORMEL',housingPeople:'HABITANTS EN HABITAT INFORMEL',mortgage:'PRÊT / REVENU',housePrice:'LOGEMENT / REVENU ANNUEL',waterSupply:'COUVERTURE EN EAU COURANTE',field:'FAIS DE LA PLACE AVEC TON CORPS',reconnect:'BALAIE POUR RECONNECTER',cup:'RAPPROCHE TES MAINS',reach:'ATTEINS LES PIÈCES VIDES'},
 ja:{thirst:'水',offline:'オフライン',vacant:'空き家',thirstTopic:'水へのアクセス',offlineTopic:'デジタル格差',vacantTopic:'空き家',turn:'開いた手を動かして回す',grip:'握って正面のテーマへ',preview:'ドラッグで回す・スペースで選択',align:'輪郭に体を合わせる',holdPose:'この姿勢を保つ',reading:'このデータ',thirstAction:'両手を寄せて水を受け止める。',offlineAction:'両手を上げ、つなぎ直す。',vacantAction:'手を伸ばして空き家へ。',thirstNote:'水を集めても、供給は途切れる。',offlineNote:'欠けた映像を手でなぞり、つなぎ直す。',vacantNote:'住宅があっても、住めるとは限らない。',safeWater:'安全に管理された飲料水',withoutWater:'安全に管理された飲料水がない人々',online:'インターネット利用率',offlinePeople:'インターネット非利用者',coverage:'対象範囲',selected:'各地の住宅調査',homes:'住宅',careRatio:'無償ケア時間の男女差',womenHours:'女性・一日のケア時間',menHours:'男性・一日のケア時間',gapHours:'一日のケア時間の差',housingShare:'スラムに住む都市人口の割合',housingPeople:'スラムに住む人々',mortgage:'住宅ローン／所得',housePrice:'住宅価格／年間所得',waterSupply:'水道普及率',field:'体を動かして居場所をつくる',reconnect:'手を振ってつなぎ直す',cup:'両手を寄せる',reach:'空き部屋に手を伸ばす'},
 ko:{thirst:'물',offline:'오프라인',vacant:'빈집',thirstTopic:'물에 대한 접근',offlineTopic:'디지털 격차',vacantTopic:'비어 있는 집',turn:'편 손을 움직여 돌리세요',grip:'주먹을 쥐어 들어가세요',preview:'드래그로 회전 · 스페이스로 선택',align:'몸을 윤곽에 맞추세요',holdPose:'자세를 유지하세요',reading:'이 데이터',thirstAction:'두 손을 모아 물을 받으세요.',offlineAction:'두 손을 들어 다시 연결하세요.',vacantAction:'빈집을 향해 손을 뻗으세요.',thirstNote:'물을 모아도 공급은 끊깁니다.',offlineNote:'빠진 영상을 손으로 쓸어 다시 연결하세요.',vacantNote:'집이 있어도 들어가 살 수 있는 것은 아닙니다.',safeWater:'안전하게 관리되는 식수',withoutWater:'안전한 식수 서비스가 없는 인구',online:'인터넷 이용률',offlinePeople:'인터넷 미이용 인구',coverage:'포괄 범위',selected:'지역별 주택조사',homes:'주택',careRatio:'무급 돌봄 시간 격차',womenHours:'여성 · 하루 돌봄 시간',menHours:'남성 · 하루 돌봄 시간',gapHours:'하루 돌봄 시간 차이',housingShare:'빈민가 거주 도시 인구 비율',housingPeople:'빈민가 거주 인구',mortgage:'주택대출 / 소득',housePrice:'주택가격 / 연 소득',waterSupply:'상수도 보급률',field:'몸을 움직여 공간을 만드세요',reconnect:'손을 움직여 다시 연결하세요',cup:'두 손을 모으세요',reach:'빈 방으로 손을 뻗으세요'},
 ar:{thirst:'عطش',offline:'خارج الشبكة',vacant:'شاغر',thirstTopic:'الوصول إلى المياه',offlineTopic:'الفجوة الرقمية',vacantTopic:'مساكن شاغرة',turn:'حرّك يدك المفتوحة لتدوير المكعب',grip:'أغلق قبضتك للدخول',preview:'اسحب للتدوير · مسافة للاختيار',align:'طابق جسمك مع الإطار',holdPose:'حافظ على الوضعية',reading:'البيانات',thirstAction:'ضم يديك والتقط الماء.',offlineAction:'ارفع يديك وأعد الاتصال.',vacantAction:'مد يديك نحو المسكن.',thirstNote:'اجمع التدفق. الوصول ينقطع.',offlineNote:'امسح الأجزاء المفقودة لإعادة وصل الصورة.',vacantNote:'وجود المسكن لا يعني القدرة على السكن فيه.',safeWater:'مياه شرب مدارة بأمان',withoutWater:'دون مياه شرب مدارة بأمان',online:'استخدام الإنترنت',offlinePeople:'أشخاص لا يستخدمون الإنترنت',coverage:'التغطية',selected:'تعدادات مختارة',homes:'مساكن',careRatio:'فجوة وقت الرعاية',womenHours:'النساء · ساعات الرعاية يوميًا',menHours:'الرجال · ساعات الرعاية يوميًا',gapHours:'فجوة الرعاية اليومية',housingShare:'سكان المدن في أحياء فقيرة',housingPeople:'سكان الأحياء الفقيرة',mortgage:'الرهن / الدخل',housePrice:'المسكن / الدخل السنوي',waterSupply:'تغطية المياه العامة',field:'أفسح مكانًا بجسمك',reconnect:'امسح لإعادة الاتصال',cup:'ضم يديك',reach:'مد يديك إلى الغرف الفارغة'}
};
export function scopeName(scope,lang){if(scope==='World'||scope==='WORLD'||scope==='global')return dictionary(lang).scopes.en===dictionary(lang).scopes[lang]?dictionary(lang).scopes[lang]:({zh:'全球',es:'MUNDO',fr:'MONDE',ja:'世界',ko:'전 세계',ar:'العالم'})[lang]||'WORLD';if(scope==='Taiwan'||scope==='TW')return lang==='zh'?'臺灣':countryName('TW',lang);return /^[A-Z]{2}$/.test(scope||'')?countryName(scope,lang):scope;}
export class Catalogue{
 async load(){
  const response=await fetch('./assets/global-facts.json?v=5.18.1');if(!response.ok)throw Error('Global data unavailable');
  const payload=await response.json();this.global=payload.cards;this.archived=payload.archiveCards||[];this.retrievedAt=payload.retrievedAt;this.rules=payload.interactionRules;
 }
 format(c,lang){
  const w=words[lang],iso={'Japan':'JP','Spain':'ES','United States':'US','Republic of Korea':'KR'}[c.scope],unit=typeof c.unit==='object'?c.unit[lang]:c.unit;
  let value=c.value;
  if(typeof value!=='string'){
   const prefix=c.estimated?'≈ ':'';
   value=prefix+(c.format==='percent'?number(value,lang,2)+'%':c.format==='hours'?number(value,lang,2)+' '+copy[lang].hour:c.format==='ratio'?number(value,lang,2)+'×':c.format==='decimal'?number(value,lang,2)+(unit?' '+unit:''):compact(value,lang));
  }
  const yearText=c.yearLabels?.[lang]||(c.year==='WHO guidance'?({en:'WHO GUIDANCE',zh:'WHO指引',es:'GUÍA OMS',fr:'DIRECTIVES OMS',ja:'WHO指針',ko:'WHO지침',ar:'إرشادات منظمة الصحة العالمية'})[lang]:String(c.year).replace(/\d/g,d=>number(Number(d),lang,0)));
  return {...c,value,yearText,unitText:unit||'',label:c.labels?.[lang]||w[c.labelKey]||extraLabels[lang]?.[c.labelKey]||extraLabels.en[c.labelKey]||c.label||c.labelKey,scope:c.scopeLabels?.[lang]||scopes[lang]?.[c.scope]||scopeName(iso||c.scope,lang)};
 }
 primary(scene,lang){
  let cards=this.cards(scene,lang);if(!cards.length)return null;
  const c=cards[0],w=words[lang],d=dictionary(lang);
  return {title:w[scene+'Topic']||copy[lang][scene+'Topic'],short:c.value,value:c.rawValue??0,rawValue:c.rawValue??0,unit:c.label,scope:scopeName('World',lang),year:c.year,source:c.source,url:c.url,estimated:c.estimated,raw:{},label:scene,ratio:2.5,housingPressure:.25,action:sceneWords[lang][scene+'Action'],note:sceneWords[lang][scene+'Note']};
 }
 cards(scene,lang,m){
  if(this.global)return this.global.filter(c=>c.scene===scene).map(c=>({...this.format({...c,rawValue:c.value},lang),scopeCode:c.scope,label:c.labels[lang],format:c.format,definition:c.definition}));
  const out=[],d=dictionary(lang),w=words[lang];
  const add=(value,format,labelKey,scope,year,source,url,extra={})=>out.push(this.format({value,rawValue:value,format,labelKey,scope,year,source,url,...extra},lang));
  if(m&&scene==='hold'&&lang!=='zh'){
   add(m.rawValue,m.label==='careRatio'?'ratio':'hours',m.label==='careRatio'?'careRatio':'womenHours',m.scope,m.year,m.source,m.url);
   if(m.male!=null){add(m.male,'hours','menHours',m.scope,m.year,m.source,m.url);add(m.rawValue-m.male,'hours','gapHours',m.scope,m.year,m.source,m.url,{estimated:true});}
   for(const row of m.raw.countryDetails||[])if(row.femaleHoursDay!=null){add(row.femaleHoursDay,'hours','womenHours',row.iso2,row.surveyYear,m.source,m.url);if(row.maleHoursDay!=null)add(row.maleHoursDay,'hours','menHours',row.iso2,row.surveyYear,m.source,m.url);}
  }
  if(m&&scene==='space'&&lang!=='zh'){
   add(m.rawValue,'percent',m.label==='mortgage'?'mortgage':'housingShare',m.scope,m.year,m.source,m.url,{estimated:m.estimated});
   if(m.raw.reportedPeople||m.raw.estimated&&m.raw.value)add(m.raw.reportedPeople||m.raw.value,'compact','housingPeople',m.scope,m.year,m.source,m.url,{estimated:!m.raw.reportedPeople});
   for(const r of m.raw.countryDetails||[])if(r.value!=null&&/^[A-Z]{2}$/.test(r.iso2))add(r.value,'percent','housingShare',r.iso2,r.year||m.year,m.source,m.url);
  }
  const regional=this.regional[lang]?.[scene];
  if(regional){
   const label=scene==='thirst'?'withoutWater':'offlinePeople',served=scene==='thirst'?'safeWater':'online';
   const scope=regional.countries?.length===1?regional.countries[0].iso2:d.scopes[lang];
   add(regional.peopleWithout,'compact',label,scope,regional.year,scene==='thirst'?'WHO / UNICEF JMP · World Bank':'ITU · World Bank',scene==='thirst'?'https://data.worldbank.org/indicator/SH.H2O.SMDW.ZS':'https://data.worldbank.org/indicator/IT.NET.USER.ZS',{estimated:true,partial:regional.partial,coverage:regional.coverage});
   add(regional.percentCovered,'percent',served,scope,regional.year,out[0].source,out[0].url,{estimated:true});
   for(const c of regional.countries||[])add(c.percent,'percent',served,c.iso2,c.year,out[0].source,out[0].url);
  }
  for(const c of this.extra.filter(c=>!regional&&c.scene===scene&&(c.locale===lang||Array.isArray(c.locales)&&c.locales.includes(lang))))out.push(this.format({...c,rawValue:c.value},lang));
  const seen=new Set();return out.filter(c=>{const key=[c.value,c.label,c.scope,c.year].join('|');if(seen.has(key))return false;seen.add(key);return true;});
 }
 archiveCards(scene,lang='en'){
  return (this.archived||[]).filter(c=>!scene||c.scene===scene).map(c=>({...this.format({...c,rawValue:c.value},lang),scopeCode:c.scope,archived:true}));
 }
 allCards(scene,lang='en'){
  const active=scene?this.cards(scene,lang):(this.global||[]).map(c=>({...this.format({...c,rawValue:c.value},lang),scopeCode:c.scope}));
  return [...active,...this.archiveCards(scene,lang)];
 }
}
const yearWords={en:'MULTIPLE DATA YEARS',zh:'多個資料年份',es:'DIFERENTES AÑOS',fr:'ANNÉES DIFFÉRENTES',ja:'複数のデータ年',ko:'여러 자료 연도',ar:'سنوات بيانات مختلفة'};
for(const lang of Object.keys(words))words[lang].variousYears=yearWords[lang];
words.en.careRatio="WOMEN’S CARE TIME / MEN’S";words.zh.careRatio='女性／男性・無酬照顧時數';
export const vacantDefinitions={en:'National definitions differ. Japan includes homes for rent or sale and secondary homes. Spain uses census electricity-use classification. France excludes Mayotte. US rates refer to rental or homeowner inventory, not all homes. These observations are not added together.',zh:'空閒住宅指無經常居住者，包含偶爾自住與目前未使用的住宅。子類與總計不可再相加。',es:'El censo clasifica las viviendas vacías a partir del consumo eléctrico. Es una observación de España, no una suma de todos los países hispanohablantes.',fr:'Logements vacants selon l’Insee, France hors Mayotte. Observation nationale, pas un total francophone.',ja:'空き家総数には賃貸用・売却用・二次的住宅も含む。長期放置された家だけを指さない。',ko:'조사 기준일 거주자가 없는 주택입니다. 법률상 장기간 방치된 빈집과 범위가 다릅니다.',ar:'مساكن شاغرة في المناطق الحضرية بالمغرب فقط، ولا تشمل المساكن الثانوية والموسمية.'};
const roomHints={en:'PUT BOTH HANDS IN ONE ROOM · HOLD TO APPEAR',zh:'將雙手放入同一間房間，停留使影像出現',es:'PON LAS DOS MANOS EN UNA HABITACIÓN Y MANTÉNLAS',fr:'PLACE TES DEUX MAINS DANS UNE PIÈCE ET MAINTIENS',ja:'同じ部屋に両手を入れ、そのまま保つ',ko:'한 방에 두 손을 넣고 유지하세요',ar:'ضع يديك في غرفة واحدة وثبّتهما لتظهر'};
for(const lang of Object.keys(words))words[lang].reach=roomHints[lang];

for(const lang of Object.keys(words)){words[lang].turn=sceneWords[lang].turn;words[lang].grip=sceneWords[lang].grip;}

const previews={en:'POINT TO HIGHLIGHT · DRAG TO TURN · SPACE TO SELECT',zh:'指向變白・拖曳轉動・空白鍵選擇',es:'APUNTA · ARRASTRA PARA GIRAR · ESPACIO PARA ELEGIR',fr:'POINTE · GLISSE POUR TOURNER · ESPACE POUR CHOISIR',ja:'指して白くする・ドラッグで回す・スペースで決定',ko:'가리켜 강조 · 드래그로 회전 · 스페이스로 선택',ar:'أشر للتحديد · اسحب للتدوير · مسافة للاختيار'};
for(const lang of Object.keys(words))words[lang].preview=previews[lang];

const breatheWords={
 en:{breathe:'BREATHE',breatheTopic:'AIR WE SHARE',breatheAction:'OPEN A PALM. MOVE SLOWLY.',breatheNote:'Let your hand lead the current. The air slowly flows back.'},
 zh:{breathe:'呼吸',breatheTopic:'共用的空氣',breatheAction:'張開手掌，緩慢移動。',breatheNote:'讓手帶動氣流，空氣會緩慢流回。'},
 es:{breathe:'RESPIRA',breatheTopic:'EL AIRE QUE COMPARTIMOS',breatheAction:'ABRE UNA MANO. MUÉVELA DESPACIO.',breatheNote:'Guía la corriente con la mano. El aire vuelve lentamente.'},
 fr:{breathe:'RESPIRER',breatheTopic:'L’AIR EN COMMUN',breatheAction:'OUVRE UNE MAIN. BOUGE DOUCEMENT.',breatheNote:'Guide le courant avec ta main. L’air revient lentement.'},
 ja:{breathe:'呼吸',breatheTopic:'ともに吸う空気',breatheAction:'手のひらを開き、ゆっくり動かす。',breatheNote:'手で空気の流れを導く。空気はゆっくり戻ってくる。'},
 ko:{breathe:'호흡',breatheTopic:'함께 마시는 공기',breatheAction:'손바닥을 펴고 천천히 움직이세요.',breatheNote:'손으로 공기의 흐름을 이끄세요. 공기는 천천히 돌아옵니다.'},
 ar:{breathe:'تنفّس',breatheTopic:'الهواء الذي نتشاركه',breatheAction:'افتح راحة يدك وحرّكها ببطء.',breatheNote:'وجّه التيار بيدك. يعود الهواء ببطء.'}
};
for(const [lang,values]of Object.entries(breatheWords))Object.assign(words[lang],values);

for(const [lang,c]of Object.entries(offlineCopy))Object.assign(words[lang],{offlineAction:c.action,offlineNote:c.note});
