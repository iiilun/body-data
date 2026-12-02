export const PROLOGUE_LOCALES={en:'en',es:'es',fr:'fr',zh:'zh-Hant',ja:'ja',ko:'ko',ar:'ar'};

export const prologueCopy={
 en:{title:'WHY',continue:'ENTER',stories:[
  'The world keeps moving forward, yet still leaves so many people without even the bare essentials of life.',
  'We are used to understanding this world through data, yet can so easily forget the human warmth these numbers came from.',
  'In this work, data lands directly on your senses: becoming heat, becoming weight, becoming resistance, and becoming the distance between you and others.',
  'Step into the image, and feel these divides with your own body.',
  'If a number stays with you when you leave, you will also carry the memory of the real person behind it.'
 ]},
 es:{title:'POR QUÉ',continue:'ENTRAR',stories:[
  'El mundo sigue avanzando, pero aún deja a tantas personas al margen de las condiciones más básicas de vida.',
  'Estamos acostumbrados a comprender este mundo a través de los datos, pero es muy fácil olvidar que estas cifras nacen del calor de vidas reales.',
  'En esta obra, los datos llegan directamente a tus sentidos: se vuelven calor, se vuelven peso, se vuelven resistencia y también se vuelven la distancia entre tú y los demás.',
  'Entra en la imagen y siente estas brechas con tu propio cuerpo.',
  'Si al salir una cifra permanece en tu corazón, recordarás también a la persona real que hay detrás.'
 ]},
 fr:{title:'POURQUOI',continue:'ENTRER',stories:[
  'Le monde continue d’avancer, mais laisse encore tant de personnes à l’écart des conditions les plus élémentaires de la vie.',
  'Nous avons l’habitude de comprendre ce monde à travers les données, mais il est si facile d’oublier la chaleur humaine dont ces chiffres sont issus.',
  'Dans cette œuvre, les données viennent toucher directement tes sens : elles deviennent chaleur, deviennent poids, deviennent résistance, et aussi la distance entre toi et les autres.',
  'Entre dans l’image et ressens ces écarts avec ton propre corps.',
  'Si un chiffre reste dans ton cœur quand tu pars, tu emporteras aussi le souvenir de la personne bien réelle qu’il représente.'
 ]},
 zh:{title:'為什麼',continue:'進入',stories:[
  '世界不斷往前，卻還是把許多人留在了最基本的生活線之外。',
  '我們習慣用數據來理解這個世界，卻很容易忘了，這些數字原本是有溫度的。',
  '在這件作品中，數據會直接落到你的感官上：變成熱能、變成重量、變成阻力，也變成你與他人的距離。',
  '走進畫面裡吧，用自己的身體去感受這些落差。',
  '離開時，若心裡還留著一個數字，你同時記住的也將是背後那個真實存在的人。'
 ]},
 ja:{title:'なぜ',continue:'入る',stories:[
  '世界は前へ進み続けている。それでも、多くの人は、生きるための最低限の条件さえ得られないまま、取り残されている。',
  '私たちは、データを通してこの世界を理解することに慣れている。けれど、その数字には、もともと人の温もりがあったことを、いとも簡単に忘れてしまう。',
  'この作品では、データがあなたの感覚に直接降りかかる。熱となり、重さとなり、抵抗となり、そして、あなたとほかの人との距離にもなる。',
  '画面の中へ入って、自分の体で、こうした隔たりを感じてみてほしい。',
  'ここを離れるとき、心にひとつの数字が残っていたなら、その向こうに実在するひとりの人も、あなたの記憶に残っているはず。'
 ]},
 ko:{title:'왜',continue:'입장',stories:[
  '세상은 끊임없이 앞으로 나아가지만, 여전히 많은 사람을 가장 기본적인 삶의 조건 밖에 남겨 둡니다.',
  '우리는 데이터로 이 세상을 이해하는 데 익숙하지만, 그 숫자들이 본래 온기를 지니고 있었다는 사실은 너무도 쉽게 잊습니다.',
  '이 작품에서 데이터는 당신의 감각 위로 직접 내려앉습니다. 열이 되고, 무게가 되고, 저항이 되고, 당신과 다른 사람 사이의 거리가 되기도 합니다.',
  '화면 안으로 들어와 자신의 몸으로 이 격차를 느껴 보세요.',
  '떠날 때 마음속에 숫자 하나가 남아 있다면, 그 뒤에 실제로 존재하는 한 사람도 함께 기억하게 될 것입니다.'
 ]},
 ar:{title:'لماذا',continue:'ادخل',stories:[
  'يمضي العالم إلى الأمام باستمرار، لكنه لا يزال يترك كثيرين خارج أبسط مقومات الحياة.',
  'اعتدنا أن نفهم هذا العالم من خلال البيانات، لكن من السهل جداً أن ننسى أن هذه الأرقام كانت، في الأصل، تحمل دفئاً إنسانياً.',
  'في هذا العمل، تهبط البيانات مباشرة على حواسك: تصبح حرارة، وتصبح وزناً، وتصبح مقاومة، وتصبح أيضاً المسافة بينك وبين الآخرين.',
  'ادخل إلى المشهد، واشعر بهذه الفوارق بجسدك.',
  'إن بقي رقم واحد في قلبك عندما تغادر، فسيبقى في ذاكرتك أيضاً ذلك الإنسان الحقيقي الذي يقف وراءه.'
 ]}
};

export function prologueLanguage(language){return Object.hasOwn(prologueCopy,language)?language:'en';}
