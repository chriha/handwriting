/* Unlockables. Nothing here is stored: every unlock is worked out from the stars and medals,
   so unlocks travel with the progress link. `need(s)` returns [have, want]; it is unlocked once have >= want.
   s = {tot: all stars, gold: letters with 3 stars, set(kind, min): letters of upper/lower/digits/bonus with >= min stars,
        size(kind): letters in that set, medals(tier): challenges with at least that medal (1 bronze, 2 silver, 3 gold), md(id),
        name(): [letters of the child's name with 3 stars, letters in the name]}
   An item with `lang` is only shown (and announced) in that language. */
window.REWARDS = (() => {
 const stars = (n) => s => [s.tot, n];
 const golds = (n) => s => [s.gold, n];
 const every = (k, min) => s => [s.set(k, min), s.size(k)];
 return {
  /* a sticker for every letter with 3 stars: [picture, word] */
  stickers: {
   A:['🐜','ant'],B:['🐻','bear'],C:['🐱','cat'],D:['🐶','dog'],E:['🐘','elephant'],F:['🐸','frog'],G:['🦒','giraffe'],H:['🐴','horse'],I:['🍦','ice cream'],
   J:['🪼','jellyfish'],K:['🐨','koala'],L:['🦁','lion'],M:['🐵','monkey'],N:['🪺','nest'],O:['🦉','owl'],P:['🐧','penguin'],Q:['👸','queen'],R:['🐰','rabbit'],
   S:['🐍','snake'],T:['🐯','tiger'],U:['🦄','unicorn'],V:['🌋','volcano'],W:['🐳','whale'],X:['🩻','x-ray'],Y:['🪀','yo-yo'],Z:['🦓','zebra'],
   a:['🍎','apple'],b:['🍌','banana'],c:['🍰','cake'],d:['🍩','donut'],e:['🥚','egg'],f:['🍟','fries'],g:['🍇','grapes'],h:['🍯','honey'],i:['🧊','ice'],
   j:['🧃','juice'],k:['🥝','kiwi'],l:['🍋','lemon'],m:['🍄','mushroom'],n:['🍜','noodles'],o:['🍊','orange'],p:['🍕','pizza'],q:['🦆','quack'],r:['🌈','rainbow'],
   s:['🍓','strawberry'],t:['🍅','tomato'],u:['☂️','umbrella'],v:['🎻','violin'],w:['🍉','watermelon'],x:['📦','box'],y:['🧶','yarn'],z:['⚡','zap'],
   0:['🪐','planet'],1:['🚀','rocket'],2:['🚂','train'],3:['🚁','helicopter'],4:['🚲','bike'],5:['⛵','boat'],6:['🚒','fire truck'],7:['🛸','flying saucer'],8:['🐙','octopus'],9:['🎈','balloon'],
   'Ä':['🍏','apples'],'Ö':['🛢️','oil'],'Ü':['🎁','surprise'],'ä':['🐻','bear'],'ö':['🦁','lion'],'ü':['🔑','key'],'ß':['⚽','football']
  },
  /* sections in the order the treasure page shows them; the first item of an equippable kind is the free default */
  kinds: [
   {k:'make', title:'Things to make', icon:'🎨'},
   {k:'pen', title:'Pens', icon:'✏️'},
   {k:'trail', title:'Pen trails', icon:'✨'},
   {k:'paper', title:'Paper', icon:'📄'},
   {k:'buddy', title:'Buddies', icon:'🧸'},
   {k:'dress', title:'Dress up', icon:'🎩'},
   {k:'scene', title:'Backgrounds', icon:'🖼️'},
   {k:'fx', title:'Confetti', icon:'🎉'},
   {k:'ch', title:'Challenges', icon:'🏆'}
  ],
  items: [
   {id:'pen-', k:'pen', v:'', name:'My pen'},
   {id:'pen-red', k:'pen', v:'red', name:'Red pen', col:'#e5484d', how:'Get 10 stars', need:stars(10)},
   {id:'pen-green', k:'pen', v:'green', name:'Green pen', col:'#19a35b', how:'Get 25 stars', need:stars(25)},
   {id:'pen-purple', k:'pen', v:'purple', name:'Purple pen', col:'#8b4fd8', how:'Get 50 stars', need:stars(50)},
   {id:'pen-rainbow', k:'pen', v:'rainbow', name:'Rainbow pen', how:'Get 100 stars', need:stars(100)},
   {id:'pen-glitter', k:'pen', v:'glitter', name:'Glitter pen', col:'#d4a017', how:'Get 150 stars', need:stars(150)},

   {id:'trail-', k:'trail', v:'', name:'No trail', em:'✏️'},
   {id:'trail-sparkle', k:'trail', v:'sparkle', name:'Sparkles', em:'✨', how:'Get 20 stars', need:stars(20)},
   {id:'trail-hearts', k:'trail', v:'hearts', name:'Little hearts', em:'💖', how:'Get 3 stars on 20 letters', need:golds(20)},
   {id:'trail-feet', k:'trail', v:'feet', name:'Footprints', em:'👣', how:'Win 5 medals', need:s=>[s.medals(1),5]},

   {id:'paper-', k:'paper', v:'', name:'Plain paper'},
   {id:'paper-squared', k:'paper', v:'squared', name:'Maths paper', how:'Get 3 stars on 10 letters', need:golds(10)},
   {id:'paper-beach', k:'paper', v:'beach', name:'Sandy beach', how:'Win 3 medals', need:s=>[s.medals(1),3]},
   {id:'paper-chalk', k:'paper', v:'chalk', name:'Chalkboard', how:'Get 75 stars', need:stars(75)},
   {id:'paper-night', k:'paper', v:'night', name:'Starry night', how:'Win 2 gold medals', need:s=>[s.medals(3),2]},

   {id:'buddy-', k:'buddy', v:'', name:'My buddy'},
   {id:'buddy-dino', k:'buddy', v:'dino', name:'Dino', how:'Get 3 stars on every number', need:every('digits',3)},
   {id:'buddy-cat', k:'buddy', v:'cat', name:'Cat', how:'Get 3 stars on every capital letter', need:every('upper',3)},
   {id:'buddy-unicorn', k:'buddy', v:'unicorn', name:'Unicorn', how:'Get 3 stars on every small letter', need:every('lower',3)},
   {id:'buddy-dragon', k:'buddy', v:'dragon', name:'Dragon', how:'Win 3 gold medals', need:s=>[s.medals(3),3]},

   {id:'dress-hat', k:'dress', slot:'head', v:'hat', name:'Party hat', how:'Get a star on every capital letter', need:every('upper',1)},
   {id:'dress-glasses', k:'dress', slot:'eyes', v:'glasses', name:'Glasses', how:'Get a star on every small letter', need:every('lower',1)},
   {id:'dress-bow', k:'dress', slot:'neck', v:'bow', name:'Bow tie', how:'Get a star on every number', need:every('digits',1)},
   {id:'dress-crown', k:'dress', slot:'head', v:'crown', name:'Crown', how:'Get 3 stars on every letter and number', need:s=>[s.set('upper',3)+s.set('lower',3)+s.set('digits',3),62]},

   {id:'scene-', k:'scene', v:'', name:'My background'},
   {id:'scene-sea', k:'scene', v:'sea', name:'Under the sea', how:'Win a medal', need:s=>[s.medals(1),1]},
   {id:'scene-jungle', k:'scene', v:'jungle', name:'Jungle', how:'Win a silver medal', need:s=>[s.medals(2),1]},
   {id:'scene-space', k:'scene', v:'space', name:'Space', how:'Win a gold medal', need:s=>[s.medals(3),1]},

   {id:'fx-', k:'fx', v:'', name:'Party', em:'🎉'},
   {id:'fx-fireworks', k:'fx', v:'fireworks', name:'Fireworks', em:'🎆', how:'Get 3 stars on 5 letters', need:golds(5)},
   {id:'fx-bubbles', k:'fx', v:'bubbles', name:'Bubbles', em:'🫧', how:'Get 3 stars on 15 letters', need:golds(15)},
   {id:'fx-snow', k:'fx', v:'snow', name:'Snow', em:'❄️', how:'Get 3 stars on 30 letters', need:golds(30)},

   {id:'ch-long', k:'ch', name:'Long words', em:'🍎', how:'Win a medal in Short words', need:s=>[s.md('short')?1:0,1]},
   {id:'ch-free', k:'ch', name:'On my own', em:'✍️', how:'Win 2 medals', need:s=>[s.medals(1),2]},
   {id:'ch-bonus', k:'ch', lang:'de', name:'Ä Ö Ü ß', em:'🥨', how:'Get a star on every letter, A to Z and a to z', need:s=>[s.set('upper',1)+s.set('lower',1),52]},

   {id:'make-farm', k:'make', v:'farm', name:'Farm', how:'Win your first sticker', need:golds(1)},
   {id:'make-sea', k:'make', v:'sea', name:'Seaside', how:'Win 10 stickers', need:golds(10)},
   {id:'make-space', k:'make', v:'space', name:'Outer space', how:'Win 25 stickers', need:golds(25)},
   {id:'make-name', k:'make', v:'name', name:'My name card', em:'📜', how:'Get 3 stars on every letter of your name', need:s=>s.name()}
  ],
  /* sticker scenes: pictures to drag stickers onto (viewBox 160 x 100, flat colours so copies can share the page) */
  boards: {
   farm:'<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice"><rect width="160" height="100" fill="#bfe6ff"/><circle cx="136" cy="18" r="10" fill="#ffd84a"/><g fill="#fff"><ellipse cx="30" cy="16" rx="12" ry="5"/><ellipse cx="38" cy="13" rx="8" ry="5"/><ellipse cx="94" cy="24" rx="10" ry="4"/></g><path d="M0 60Q40 38 80 56T160 50V100H0z" fill="#8fd16a"/><path d="M0 72Q50 58 100 70T160 66V100H0z" fill="#6cc04a"/><path d="M104 38l14-10 14 10v24h-28z" fill="#e5484d"/><path d="M100 40l18-13 18 13" fill="none" stroke="#fff" stroke-width="2"/><rect x="113" y="48" width="10" height="14" fill="#fff"/><path d="M113 48l10 14M123 48l-10 14" stroke="#e5484d" stroke-width="1.2"/><g stroke="#a36a3c" stroke-width="1.6"><path d="M6 78h52M6 84h52"/><path d="M10 74v14M22 74v14M34 74v14M46 74v14M58 74v14"/></g></svg>',
   sea:'<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice"><rect width="160" height="100" fill="#5cc3ea"/><rect width="160" height="40" fill="#86d6f2"/><rect width="160" height="14" fill="#b4e6f8"/><g fill="#fff" fill-opacity=".35"><path d="M20 0h10l-24 100h-6zM70 0h8l-14 100h-8zM120 0h10l6 100h-8z"/></g><path d="M0 84Q40 76 80 84T160 82V100H0z" fill="#f4dca0"/><g fill="none" stroke="#2fae62" stroke-width="3" stroke-linecap="round"><path d="M18 92q-6-10 0-20 6-10 0-20"/><path d="M28 94q6-8 0-16"/><path d="M142 92q6-12 0-24 -6-10 0-18"/></g><g fill="none" stroke="#fff" stroke-opacity=".7"><circle cx="134" cy="40" r="3"/><circle cx="138" cy="30" r="2"/><circle cx="133" cy="22" r="1.4"/></g><path d="M88 90l4-4 4 4-4 4z" fill="#ff9a7a"/></svg>',
   space:'<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice"><rect width="160" height="100" fill="#151b45"/><g fill="#fff"><circle cx="12" cy="14" r=".9"/><circle cx="40" cy="30" r=".7"/><circle cx="70" cy="10" r="1"/><circle cx="98" cy="40" r=".7"/><circle cx="150" cy="70" r="1"/><circle cx="20" cy="60" r=".8"/><circle cx="60" cy="80" r=".7"/><circle cx="110" cy="88" r=".9"/><circle cx="84" cy="62" r=".6"/><circle cx="146" cy="12" r=".8"/></g><circle cx="126" cy="30" r="14" fill="#ffb36b"/><ellipse cx="126" cy="30" rx="24" ry="5" fill="none" stroke="#c8b8ff" stroke-width="2.4"/><circle cx="26" cy="88" r="22" fill="#c7ccdc"/><g fill="#a9afc4"><circle cx="20" cy="80" r="4"/><circle cx="34" cy="90" r="3"/><circle cx="14" cy="94" r="2.5"/></g></svg>'
  },
  /* buddy dress-up, drawn for a head centred at (60,70), r34; `fit` moves each slot to suit a buddy */
  dress: {
   hat:'<path d="M47 39 60 9l13 30z" fill="#ffb020"/><path d="M51 30h18M55 21h10" stroke="#ff5fa2" stroke-width="3"/><circle cx="60" cy="9" r="4.5" fill="#ff5fa2"/>',
   crown:'<path d="M43 41V22l9 8 8-12 8 12 9-8v19z" fill="#ffc93c" stroke="#d99a00" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="33" r="3" fill="#e5484d"/><circle cx="49" cy="35" r="2.2" fill="#1769d1"/><circle cx="71" cy="35" r="2.2" fill="#19b36b"/>',
   glasses:'<circle cx="47" cy="66" r="9" fill="#fff" fill-opacity=".25" stroke="#2b2b3a" stroke-width="3"/><circle cx="73" cy="66" r="9" fill="#fff" fill-opacity=".25" stroke="#2b2b3a" stroke-width="3"/><path d="M56 65q4-3 8 0" fill="none" stroke="#2b2b3a" stroke-width="3"/>',
   bow:'<path d="M60 104 47 96v16zM60 104l13-8v16z" fill="#e5484d"/><circle cx="60" cy="104" r="4" fill="#b3262b"/>'
  },
  fit: {bunny:{head:3,eyes:4,neck:4},robot:{head:-8,eyes:-8,neck:-8},cat:{},dino:{eyes:-3},unicorn:{},dragon:{eyes:-2}}
 };
})();
