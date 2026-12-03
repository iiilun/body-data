import {offlineCopy} from './offline-copy.js?v=5.21.0';
export const poseInstructions={
 en:{shelter:'RAISE BOTH HANDS ABOVE YOUR HEAD.',hold:'OPEN BOTH ARMS AT SHOULDER HEIGHT.',space:'OPEN YOUR ARMS. LEAVE ROOM TO MOVE.',thirst:'SHOW BOTH OPEN PALMS IN FRONT OF YOU.',offline:'RAISE BOTH HANDS BESIDE YOUR HEAD.',vacant:'REACH OUT WITH BOTH ARMS.'},
 zh:{shelter:'將雙手舉到頭頂上方。',hold:'雙臂完整張開，與肩膀同高。',space:'張開雙臂，為移動保留空間。',thirst:'在身體前方，張開雙手手掌。',offline:'將雙手舉到頭部兩側。',vacant:'向兩側伸出雙臂。'},
 es:{shelter:'LEVANTA AMBAS MANOS SOBRE LA CABEZA.',hold:'ABRE LOS BRAZOS A LA ALTURA DE LOS HOMBROS.',space:'ABRE LOS BRAZOS. DEJA ESPACIO PARA MOVERTE.',thirst:'MUESTRA LAS DOS PALMAS ABIERTAS DELANTE DE TI.',offline:'LEVANTA LAS MANOS JUNTO A LA CABEZA.',vacant:'EXTIENDE AMBOS BRAZOS HACIA LOS LADOS.'},
 fr:{shelter:'LÈVE LES DEUX MAINS AU-DESSUS DE LA TÊTE.',hold:'OUVRE LES BRAS À HAUTEUR DES ÉPAULES.',space:'OUVRE LES BRAS. GARDE DE LA PLACE POUR BOUGER.',thirst:'MONTRE TES DEUX PAUMES OUVERTES DEVANT TOI.',offline:'LÈVE LES MAINS DE CHAQUE CÔTÉ DE LA TÊTE.',vacant:'TENDS LES DEUX BRAS VERS LES CÔTÉS.'},
 ja:{shelter:'両手を頭の上に上げてください。',hold:'両腕を肩の高さで大きく開いてください。',space:'両腕を開き、動ける空間をつくってください。',thirst:'両方の手のひらを体の前で開いてください。',offline:'頭の両側に手を上げてください。',vacant:'両腕を左右に伸ばしてください。'},
 ko:{shelter:'두 손을 머리 위로 올리세요.',hold:'두 팔을 어깨 높이로 활짝 펴세요.',space:'두 팔을 펴고 움직일 공간을 확보하세요.',thirst:'몸 앞에서 두 손바닥을 펼쳐 보여주세요.',offline:'머리 양옆으로 두 손을 올리세요.',vacant:'두 팔을 양옆으로 뻗으세요.'},
 ar:{shelter:'ارفع كلتا يديك فوق رأسك.',hold:'افتح ذراعيك على مستوى الكتفين.',space:'افتح ذراعيك واترك مساحة للحركة.',thirst:'أظهر راحتي يديك مفتوحتين أمامك.',offline:'ارفع يديك بجانب رأسك.',vacant:'مدّ ذراعيك إلى الجانبين.'}
};
export const guideLabels={en:'THE MOVEMENT',zh:'動作示範',es:'EL MOVIMIENTO',fr:'LE MOUVEMENT',ja:'動きのガイド',ko:'동작 안내',ar:'دليل الحركة'};
export const alignmentTitles={en:'MAKE THE MOVEMENT',zh:'擺出示範姿勢',es:'HAZ EL MOVIMIENTO',fr:'REPRODUIS LE MOUVEMENT',ja:'同じポーズをとってください',ko:'안내 동작을 따라 하세요',ar:'اتّخذ الوضعية الموضّحة'};
export const alignmentHints={en:'KEEP YOUR HEAD, ELBOWS AND HANDS IN VIEW.',zh:'讓頭部、手肘與雙手完整入鏡。',es:'MANTÉN LA CABEZA, LOS CODOS Y LAS MANOS EN PANTALLA.',fr:'GARDE LA TÊTE, LES COUDES ET LES MAINS DANS LE CADRE.',ja:'頭・ひじ・両手が画面に入るようにしてください。',ko:'머리, 팔꿈치와 두 손이 화면에 들어오게 하세요.',ar:'أبقِ رأسك ومرفقيك ويديك داخل الإطار.'};

const breathePoses={en:'OPEN ONE PALM IN FRONT OF THE CAMERA.',zh:'在鏡頭前，張開一隻手掌。',es:'MUESTRA UNA PALMA ABIERTA A LA CÁMARA.',fr:'MONTRE UNE PAUME OUVERTE À LA CAMÉRA.',ja:'カメラの前で、片方の手のひらを開いてください。',ko:'카메라 앞에 한 손바닥을 펼쳐 보여 주세요.',ar:'أظهر راحة يد واحدة مفتوحة أمام الكاميرا.'};
for(const [lang,value]of Object.entries(breathePoses))poseInstructions[lang].breathe=value;
export const handAlignmentTitles={en:'SHOW AN OPEN PALM',zh:'讓張開的手掌入鏡',es:'MUESTRA UNA PALMA ABIERTA',fr:'MONTRE UNE PAUME OUVERTE',ja:'開いた手のひらを見せてください',ko:'펼친 손바닥을 보여 주세요',ar:'أظهر راحة يد مفتوحة'};
export const handAlignmentHints={en:'ONE OPEN PALM IS ENOUGH. KEEP IT IN VIEW.',zh:'一隻張開的手掌即可，讓它保持在鏡頭內。',es:'BASTA UNA MANO ABIERTA. MANTÉNLA EN PANTALLA.',fr:'UNE SEULE MAIN OUVERTE SUFFIT. GARDE-LA DANS LE CADRE.',ja:'開いた手のひらが一つあれば始められます。そのまま画面内に。',ko:'펼친 손바닥 하나면 충분합니다. 화면 안에 유지하세요.',ar:'تكفي راحة يد واحدة مفتوحة. أبقها داخل الإطار.'};

for(const [lang,c]of Object.entries(offlineCopy))poseInstructions[lang].offline=c.pose;
