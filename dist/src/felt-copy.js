import {prologueCopy,prologueLanguage} from './prologue-copy.js?v=6.0.0';

// Preserve the author's five original passages across four opening screens.
export function openingStories(language){const lang=prologueLanguage(language),s=prologueCopy[lang].stories;return [s[0],s[1],s[2],s[3]+(/^(zh|ja|ko)$/.test(lang)?'':' ')+s[4]];}
export const FELT_CREDITS=Object.freeze({university:'國立臺灣藝術大學',course:'進階使用者介面設計',instructor:'林昱萱',members:['洪翊倫','蘇楨祐','鄭又寧','許鈞瑋']});
const labels={
 en:['National Taiwan University of Arts','Advanced User Interface Design · Course project','Instructor','Team'],
 zh:['國立臺灣藝術大學','進階使用者介面設計 · 課程作品','指導老師','組員'],
 es:['Universidad Nacional de Artes de Taiwán','Diseño avanzado de interfaces de usuario · Proyecto de curso','Profesora','Equipo'],
 fr:['Université nationale des arts de Taïwan','Conception avancée d’interfaces utilisateur · Projet de cours','Enseignante','Équipe'],
 ja:['国立台湾芸術大学','上級ユーザーインターフェースデザイン · 授業作品','指導教員','メンバー'],
 ko:['국립타이완예술대학교','고급 사용자 인터페이스 디자인 · 수업 작품','지도교수','팀원'],
 ar:['جامعة تايوان الوطنية للفنون','تصميم واجهات المستخدم المتقدم · مشروع دراسي','الأستاذة المشرفة','الفريق']
};
const concepts={
 "zh": [
  "統計數據能精確描述世界，卻也容易讓人對數字背後的處境無感。當居住、資源與生存落差被壓縮成圖表，理解往往停留在視覺表層。",
  "《FELT》將五組全球社會與環境數據，轉譯為 SHELTER、HOLD、SPACE、THIRST與 BREATHE 五個互動關卡。觀者必須透過身體，實際的去介入、維持或抵抗系統，在空間壓縮與感官剝奪中，直接承受數據背後真實的代價。"
 ],
 "en": [
  "Statistics can describe the world precisely, yet they can also leave us numb to the circumstances behind the numbers. When disparities in housing, resources and survival are compressed into charts, understanding often remains at a purely visual level.",
  "FELT translates five sets of global social and environmental data into five interactive chapters: SHELTER, HOLD, SPACE, THIRST and BREATHE. Visitors must use their bodies to intervene in, sustain or resist the system. Through spatial compression and sensory deprivation, they directly bear the real costs behind the data."
 ],
 "es": [
  "Las estadísticas pueden describir el mundo con precisión, pero también pueden volvernos insensibles a las situaciones detrás de las cifras. Cuando las desigualdades en vivienda, recursos y supervivencia se comprimen en gráficos, la comprensión suele quedarse en el plano visual.",
  "FELT transforma cinco conjuntos de datos sociales y ambientales globales en cinco experiencias interactivas: SHELTER, HOLD, SPACE, THIRST y BREATHE. El público debe usar su cuerpo para intervenir, sostener o resistir el sistema. A través de la compresión del espacio y la privación sensorial, asume directamente el coste real que hay detrás de los datos."
 ],
 "fr": [
  "Les statistiques peuvent décrire le monde avec précision, mais aussi nous rendre insensibles aux situations qui se cachent derrière les chiffres. Lorsque les inégalités de logement, de ressources et de survie sont réduites à des graphiques, la compréhension reste souvent à la surface du visible.",
  "FELT transpose cinq ensembles de données sociales et environnementales mondiales en cinq expériences interactives : SHELTER, HOLD, SPACE, THIRST et BREATHE. Le public doit engager son corps pour intervenir dans le système, le soutenir ou lui résister. À travers la compression de l’espace et la privation sensorielle, il subit directement le coût réel qui se cache derrière les données."
 ],
 "ja": [
  "統計データは世界を正確に描く一方で、数字の背後にある状況への感覚を鈍らせることもあります。住まい、資源、生存をめぐる格差がグラフに圧縮されると、理解は視覚的な表層にとどまりがちです。",
  "《FELT》は、世界の社会と環境に関する五つのデータ群を、SHELTER、HOLD、SPACE、THIRST、BREATHEという五つのインタラクティブな体験へと変換します。鑑賞者は自分の身体でシステムに介入し、支え、あるいは抵抗しなければなりません。空間の圧縮と感覚の剝奪を通して、データの背後にある現実の代償を直接引き受けます。"
 ],
 "ko": [
  "통계 데이터는 세상을 정확하게 묘사하지만, 숫자 뒤의 상황에 무감각해지게 만들기도 합니다. 주거, 자원과 생존의 격차가 도표로 압축되면 이해는 시각적 표면에 머무르기 쉽습니다.",
  "《FELT》는 다섯 묶음의 전 세계 사회·환경 데이터를 SHELTER, HOLD, SPACE, THIRST, BREATHE라는 다섯 가지 인터랙티브 체험으로 옮깁니다. 관객은 몸으로 시스템에 개입하고, 유지하거나 저항해야 합니다. 공간의 압축과 감각의 박탈 속에서 데이터 뒤에 있는 현실의 대가를 직접 감당합니다."
 ],
 "ar": [
  "تستطيع الإحصاءات وصف العالم بدقة، لكنها قد تجعلنا غير مبالين بالظروف الكامنة وراء الأرقام. وعندما تُختزل الفوارق في السكن والموارد والبقاء في رسوم بيانية، يبقى الفهم غالباً عند سطح بصري.",
  "يحوّل FELT خمس مجموعات من البيانات الاجتماعية والبيئية العالمية إلى خمس تجارب تفاعلية: SHELTER وHOLD وSPACE وTHIRST وBREATHE. على الزوار استخدام أجسادهم للتدخل في النظام أو دعمه أو مقاومته. ومن خلال انضغاط المكان والحرمان الحسي، يتحملون مباشرة الكلفة الحقيقية الكامنة وراء البيانات."
 ]
};
export function aboutStories(language){const lang=prologueLanguage(language),[university,course,instructor,team]=labels[lang],c=FELT_CREDITS;return [...concepts[lang],`${university}\n${course}\n\n${instructor}：${c.instructor}\n${team}：${c.members.join('、')}`];}
