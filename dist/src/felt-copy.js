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
 zh:['數據不是冰冷的。每一個數字背後，都有一個真實生活、呼吸與感受的人。','felt 希望讓理解更貼近身體。把數據變成能感受到的熱、重量、擠壓與阻力，讓我們不只看見世界的落差，也真正感受它。'],
 en:['Data is not cold. Behind every number is a real person who lives, breathes and feels.','felt brings understanding closer to the body. Data becomes heat, weight, pressure and resistance, so that we can feel the divides in our world as well as see them.'],
 es:['Los datos no son fríos. Detrás de cada cifra hay una persona real que vive, respira y siente.','felt acerca la comprensión al cuerpo. Los datos se vuelven calor, peso, presión y resistencia, para que las brechas del mundo no solo se vean, sino que también se sientan.'],
 fr:['Les données ne sont pas froides. Derrière chaque chiffre, une personne réelle vit, respire et ressent.','felt rapproche la compréhension du corps. Les données deviennent chaleur, poids, pression et résistance : les écarts du monde se font sentir autant qu’ils se donnent à voir.'],
 ja:['データは冷たいものではありません。ひとつひとつの数字の向こうには、暮らし、息をし、感じている人がいます。','felt は、理解をもっと身体の近くへ届けたい。データを熱、重さ、圧迫、抵抗へと変え、世界の隔たりをただ見るだけでなく、自分の身体で感じるための作品です。'],
 ko:['데이터는 차갑지 않습니다. 모든 숫자 뒤에는 살아가고, 숨 쉬고, 느끼는 실제 사람이 있습니다.','felt는 이해를 몸에 더 가까이 가져오고자 합니다. 데이터를 열, 무게, 압박과 저항으로 바꾸어, 세상의 격차를 보는 데서 나아가 몸으로 느끼게 합니다.'],
 ar:['البيانات ليست باردة. وراء كل رقم إنسان حقيقي يعيش ويتنفس ويشعر.','يقرّب felt الفهم من الجسد. تتحول البيانات إلى حرارة ووزن وضغط ومقاومة، كي لا نكتفي برؤية الفوارق في العالم، بل نشعر بها أيضاً.']
};
export function aboutStories(language){const lang=prologueLanguage(language),[university,course,instructor,team]=labels[lang],c=FELT_CREDITS;return [...concepts[lang],`${university}\n${course}\n\n${instructor}：${c.instructor}\n${team}：${c.members.join('、')}`];}
