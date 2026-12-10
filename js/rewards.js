/* Unlockables. Nothing here is stored: every unlock is worked out from the stars and medals,
   so unlocks travel with the progress link. `need(s)` returns [have, want]; it is unlocked once have >= want.
   s = {tot: all stars, gold: letters with 3 stars, set(kind, min): letters of upper/lower/digits with >= min stars,
        size(kind): letters in that set, medals(tier): challenges with at least that medal (1 bronze, 2 silver, 3 gold), md(id)} */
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
   0:['🪐','planet'],1:['🚀','rocket'],2:['🚂','train'],3:['🚁','helicopter'],4:['🚲','bike'],5:['⛵','boat'],6:['🚒','fire truck'],7:['🛸','flying saucer'],8:['🐙','octopus'],9:['🎈','balloon']
  },
  /* sections in the order the treasure page shows them; the first item of an equippable kind is the free default */
  kinds: [
   {k:'pen', title:'Pens', icon:'✏️'},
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

   {id:'buddy-', k:'buddy', v:'', name:'My buddy'},
   {id:'buddy-dino', k:'buddy', v:'dino', name:'Dino', how:'Get 3 stars on every number', need:every('digits',3)},
   {id:'buddy-cat', k:'buddy', v:'cat', name:'Cat', how:'Get 3 stars on every capital letter', need:every('upper',3)},
   {id:'buddy-unicorn', k:'buddy', v:'unicorn', name:'Unicorn', how:'Get 3 stars on every small letter', need:every('lower',3)},
   {id:'buddy-dragon', k:'buddy', v:'dragon', name:'Dragon', how:'Win 3 gold medals', need:s=>[s.medals(3),3]},

   {id:'dress-hat', k:'dress', slot:'head', v:'hat', name:'Party hat', how:'Get a star on every capital letter', need:every('upper',1)},
   {id:'dress-glasses', k:'dress', slot:'eyes', v:'glasses', name:'Glasses', how:'Get a star on every small letter', need:every('lower',1)},
   {id:'dress-bow', k:'dress', slot:'neck', v:'bow', name:'Bow tie', how:'Get a star on every number', need:every('digits',1)},
   {id:'dress-crown', k:'dress', slot:'head', v:'crown', name:'Crown', how:'Get 3 stars on every letter and number', need:golds(62)},

   {id:'scene-', k:'scene', v:'', name:'My background'},
   {id:'scene-sea', k:'scene', v:'sea', name:'Under the sea', how:'Win a medal', need:s=>[s.medals(1),1]},
   {id:'scene-jungle', k:'scene', v:'jungle', name:'Jungle', how:'Win a silver medal', need:s=>[s.medals(2),1]},
   {id:'scene-space', k:'scene', v:'space', name:'Space', how:'Win a gold medal', need:s=>[s.medals(3),1]},

   {id:'fx-', k:'fx', v:'', name:'Party', em:'🎉'},
   {id:'fx-fireworks', k:'fx', v:'fireworks', name:'Fireworks', em:'🎆', how:'Get 3 stars on 5 letters', need:golds(5)},
   {id:'fx-bubbles', k:'fx', v:'bubbles', name:'Bubbles', em:'🫧', how:'Get 3 stars on 15 letters', need:golds(15)},
   {id:'fx-snow', k:'fx', v:'snow', name:'Snow', em:'❄️', how:'Get 3 stars on 30 letters', need:golds(30)},

   {id:'ch-long', k:'ch', name:'Long words', em:'🍎', how:'Win a medal in Short words', need:s=>[s.md('short')?1:0,1]},
   {id:'ch-free', k:'ch', name:'On my own', em:'✍️', how:'Win 2 medals', need:s=>[s.medals(1),2]}
  ],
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
