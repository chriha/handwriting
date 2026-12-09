{
/* Stroke paths on a 100×100 board: top line y=10, midline y=50, baseline y=90. One string per stroke, in writing order. */
const L={A:['M50 10 L18 90','M50 10 L82 90','M30 62 L70 62'],B:['M25 10 L25 90','M25 10 L58 10 C78 10 78 50 58 50 L25 50','M25 50 L62 50 C84 50 84 90 62 90 L25 90'],C:['M78 24 C66 6 36 6 26 22 C14 40 14 62 26 78 C38 96 66 94 78 76'],D:['M25 10 L25 90','M25 10 L48 10 C88 10 88 90 48 90 L25 90'],E:['M28 10 L28 90','M28 10 L72 10','M28 50 L64 50','M28 90 L72 90'],F:['M28 10 L28 90','M28 10 L72 10','M28 50 L62 50'],G:['M78 24 C66 6 36 6 26 22 C14 40 14 62 26 78 C38 96 70 94 78 74 L78 56 L56 56'],H:['M25 10 L25 90','M75 10 L75 90','M25 50 L75 50'],I:['M50 10 L50 90','M32 10 L68 10','M32 90 L68 90'],J:['M66 10 L66 70 C66 94 30 96 26 72'],K:['M28 10 L28 90','M74 10 L28 56','M42 44 L76 90'],L:['M28 10 L28 90 L72 90'],M:['M18 90 L18 10 L50 62 L82 10 L82 90'],N:['M24 90 L24 10 L76 90 L76 10'],O:['M50 10 C28 10 16 30 16 50 C16 72 30 90 50 90 C70 90 84 72 84 50 C84 28 72 10 50 10'],P:['M26 10 L26 90','M26 10 L56 10 C80 10 80 52 56 52 L26 52'],Q:['M50 10 C28 10 16 30 16 50 C16 72 30 90 50 90 C70 90 84 72 84 50 C84 28 72 10 50 10','M58 70 L82 94'],R:['M26 10 L26 90','M26 10 L56 10 C80 10 80 52 56 52 L26 52','M50 52 L76 90'],S:['M76 22 C68 8 30 6 26 26 C22 44 76 46 76 70 C76 94 30 96 22 78'],T:['M50 10 L50 90','M20 10 L80 10'],U:['M24 10 L24 64 C24 96 76 96 76 64 L76 10'],V:['M18 10 L50 90 L82 10'],W:['M12 10 L32 90 L50 30 L68 90 L88 10'],X:['M22 10 L78 90','M78 10 L22 90'],Y:['M20 10 L50 50','M80 10 L50 50 L50 90'],Z:['M22 10 L78 10 L22 90 L78 90']};
const D={0:['M50 10 C28 10 20 32 20 50 C20 68 28 90 50 90 C72 90 80 68 80 50 C80 32 72 10 50 10'],1:['M34 24 L54 10 L54 90'],2:['M24 28 C26 6 74 4 76 30 C78 50 40 66 22 90 L80 90'],3:['M26 20 C40 4 76 6 74 30 C72 46 56 50 44 50 C60 50 78 56 78 72 C78 96 34 98 22 80'],4:['M56 10 L22 62 L82 62','M64 34 L64 90'],5:['M30 10 L28 46 C46 36 78 40 78 66 C78 96 34 96 22 80','M30 10 L76 10'],6:['M72 14 C52 4 22 16 22 56 C22 82 36 90 50 90 C68 90 78 78 78 66 C78 52 66 44 50 44 C36 44 24 52 22 62'],7:['M22 10 L78 10 L40 90'],8:['M74 24 C72 6 28 6 26 24 C24 42 76 52 76 70 C76 94 24 94 24 70 C24 52 76 42 74 24'],9:['M76 36 C76 18 64 10 50 10 C34 10 24 20 24 34 C24 50 38 58 50 58 C64 58 76 50 76 36 L76 90']};
const ALL=[...Object.keys(L),...Object.keys(D)];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,NS='http://www.w3.org/2000/svg';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- saved settings and progress (this browser only) ---------- */
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const S=Object.assign({kid:null,labels:'icons',sound:'on',voice:'on'},load('wa-settings',{}));
let stars=load('wa-stars',{});
const saveS=()=>save('wa-settings',S),saveStars=()=>save('wa-stars',stars);

/* ---------- sound and voice ---------- */
let ac=null;
function tone(f,at,dur,type='triangle',g=.16){
 try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const t=ac.currentTime+at,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.02);v.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(v).connect(ac.destination);o.start(t);o.stop(t+dur+.05)}catch(e){}}
const sfx={
 tap(){if(S.sound==='on')tone(880,0,.08,'sine',.08)},
 win(n){if(S.sound!=='on')return;[523,659,784,1047,1319].slice(0,n+2).forEach((f,i)=>tone(f,i*.11,.35));if(n===3)[1568,2093].forEach((f,i)=>tone(f,.6+i*.09,.4,'sine',.1))},
 soft(){if(S.sound==='on'){tone(392,0,.25);tone(330,.18,.35)}}};
function say(t){if(S.voice!=='on'||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.9;u.pitch=1.15;speechSynthesis.speak(u)}catch(e){}}

/* ---------- confetti ---------- */
const fx=$('#fx'),fc=fx.getContext('2d');let parts=[],fxRaf=0;
function confetti(n,ox,oy){
 if(reduce)return;const d=devicePixelRatio||1;fx.width=innerWidth*d;fx.height=innerHeight*d;fc.setTransform(d,0,0,d,0,0);
 const girl=root.dataset.kid==='girl',cols=girl?['#ff5fa2','#a35de0','#ffc93c','#ff9ecb','#7fd6ff']:['#1769d1','#19b36b','#ffb020','#ff5a4e','#6ff0ff'];
 const shapes=girl?['heart','heart','dot']:['star','star','sq'];
 for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,sp=6+Math.random()*9;
  parts.push({x:ox,y:oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:Math.random()*6,vr:(Math.random()-.5)*.3,s:7+Math.random()*9,c:pick(cols),k:pick(shapes),life:0})}
 cancelAnimationFrame(fxRaf);fxRaf=requestAnimationFrame(tick);
}
function shape(p){fc.save();fc.translate(p.x,p.y);fc.rotate(p.r);fc.fillStyle=p.c;const s=p.s;fc.beginPath();
 if(p.k==='heart'){fc.moveTo(0,s*.35);fc.bezierCurveTo(-s*.8,-s*.1,-s*.4,-s*.75,0,-s*.25);fc.bezierCurveTo(s*.4,-s*.75,s*.8,-s*.1,0,s*.35)}
 else if(p.k==='star'){for(let i=0;i<10;i++){const r=i%2?s*.25:s*.6,a=i*Math.PI/5-Math.PI/2;fc.lineTo(Math.cos(a)*r,Math.sin(a)*r)}}
 else if(p.k==='sq')fc.rect(-s/3,-s/3,s*.66,s*.66);else fc.arc(0,0,s/3,0,7);
 fc.fill();fc.restore()}
function tick(){fc.clearRect(0,0,innerWidth,innerHeight);
 parts=parts.filter(p=>p.y<innerHeight+40&&p.life<180);
 for(const p of parts){p.vy+=.28;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.life++;shape(p)}
 if(parts.length)fxRaf=requestAnimationFrame(tick);else fc.clearRect(0,0,innerWidth,innerHeight)}

/* ---------- drawing pad, shared by both views; points kept in board units so ink survives resizes ---------- */
let penSeen=false;
function pad(cv,box,lw,onStart){
 const ctx=cv.getContext('2d');let strokes=[],cur=null;
 const fit=()=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width)return;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);redraw()};
 const seg=(a,b)=>{ctx.lineWidth=lw*(.55+b[2]*.9);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()};
 const style=()=>{ctx.strokeStyle=getComputedStyle(cv).color;ctx.lineCap=ctx.lineJoin='round'};
 function redraw(){const b=box();ctx.setTransform(cv.width/b.w,0,0,cv.height/b.h,0,0);ctx.clearRect(0,0,b.w,b.h);style();
  for(const s of strokes){if(s.length===1)seg(s[0],s[0]);for(let i=1;i<s.length;i++)seg(s[i-1],s[i])}}
 const pt=e=>{const r=cv.getBoundingClientRect(),b=box();return[(e.clientX-r.left)/r.width*b.w,(e.clientY-r.top)/r.height*b.h,e.pointerType==='pen'?(e.pressure||.5):.5]};
 cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='pen'&&!penSeen){penSeen=true;$('#penNote').textContent='Apple Pencil found: finger touches are now ignored while you write.'}
  if(penSeen&&e.pointerType==='touch')return;
  e.preventDefault();cv.setPointerCapture(e.pointerId);onStart&&onStart();style();cur=[pt(e)];strokes.push(cur);seg(cur[0],cur[0])});
 cv.addEventListener('pointermove',e=>{if(!cur||(penSeen&&e.pointerType==='touch'))return;e.preventDefault();
  const ce=e.getCoalescedEvents&&e.getCoalescedEvents();for(const c of(ce&&ce.length?ce:[e])){const p=pt(c),l=cur[cur.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<.15)continue;cur.push(p);seg(l,p)}});
 const end=()=>{cur=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 const ro=new ResizeObserver(fit);ro.observe(cv);
 return{get strokes(){return strokes},clear(){strokes=[];redraw()},undo(){strokes.pop();redraw()},redraw,fit};
}

/* ---------- Kids ---------- */
const ghost=$('#ghost'),ghostLine=$('#ghostLine'),anim=$('#anim'),marks=$('#marks'),miss=$('#miss'),fbText=$('#fbText'),board=$('#board'),buddy=$('#buddy');
let set='ABC',cur='A',guideOn=true,gpts=[],starts=[],raf=0,kidsReady=false;
const stopAnim=()=>{cancelAnimationFrame(raf);anim.innerHTML=''};
const clearStars=()=>$$('#stars svg').forEach(s=>s.classList.remove('on'));
const kp=pad($('#ink'),()=>({w:100,h:100}),3.6,()=>{stopAnim();miss.innerHTML='';clearStars();$('#check').classList.remove('nudge')});
const strokesOf=c=>L[c]||D[c];
const ease=p=>p<.5?2*p*p:1-((-2*p+2)**2)/2;
const isNum=c=>c in D;

function renderKeys(){
 const cs=set==='ABC'?Object.keys(L):Object.keys(D);
 $('#keys').innerHTML=cs.map(c=>`<button class="key${c===cur?' on':''}${stars[c]===3?' gold':''}" data-c="${c}" aria-label="Practise ${c}">${c}<i>${'★'.repeat(stars[c]||0)}</i></button>`).join('');
}
function build(){
 ghost.innerHTML=strokesOf(cur).map(d=>`<path d="${d}"/>`).join('');ghostLine.innerHTML=ghost.innerHTML;
 gpts=[];starts=[];let m='';const bs=[];
 [...ghost.children].forEach((p,i)=>{
  const len=p.getTotalLength(),s=p.getPointAtLength(0),al=Math.min(len*.4,20),a=p.getPointAtLength(al),b=p.getPointAtLength(al+2),s2=p.getPointAtLength(Math.min(3,len));
  let dx=s2.x-s.x,dy=s2.y-s.y;const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;
  const bx=Math.min(95,Math.max(5,s.x-dx*7)),by=Math.min(95,Math.max(5,s.y-dy*7)),ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  const me={x:bx,y:by,sx:s.x,dx};
  /* two strokes starting at the same spot: put each number on the side its stroke heads to */
  for(const o of bs)if(Math.hypot(o.x-me.x,o.y-me.y)<7.5){const sg=me.dx>=o.dx?1:-1;me.x=Math.min(95,Math.max(5,me.sx+sg*6));o.x=Math.min(95,Math.max(5,o.sx-sg*6))}
  bs.push(me);
  m+=`<circle class="dot" cx="${s.x}" cy="${s.y}" r="1.6"/><path class="arr" transform="translate(${a.x} ${a.y}) rotate(${ang})" d="M2.6 0 L-1.8 -2.2 L-1.8 2.2 Z"/>`;
  starts.push([s.x,s.y]);
  for(let l=0;l<=len;l+=2){const q=p.getPointAtLength(l);gpts.push([q.x,q.y])}
 });
 marks.innerHTML=m+bs.map((o,i)=>`<circle class="num" cx="${o.x}" cy="${o.y}" r="3.6"/><text x="${o.x}" y="${o.y}">${i+1}</text>`).join('');
}
function play(){
 stopAnim();miss.innerHTML='';
 const ps=[...ghost.children].map(p=>({d:p.getAttribute('d'),len:p.getTotalLength(),el:p}));
 anim.innerHTML=ps.map(p=>`<path d="${p.d}" stroke-dasharray="${p.len} ${p.len+2}" stroke-dashoffset="${reduce?0:p.len}"/>`).join('')+'<g class="sparks"></g><circle class="tip" r="2.6" visibility="hidden"/>';
 if(reduce)return;
 const els=[...anim.querySelectorAll('path')],tip=anim.querySelector('.tip'),sparks=anim.querySelector('.sparks');
 const durs=ps.map(p=>Math.max(700,p.len*15)),gap=380,total=durs.reduce((a,b)=>a+b+gap,0),t0=performance.now();let last=0;
 const step=now=>{let t=now-t0,pos=null;
  ps.forEach((p,i)=>{const e=ease(Math.min(1,Math.max(0,t/durs[i])));els[i].style.strokeDashoffset=p.len*(1-e);if(t>=0&&t<=durs[i]+gap*.5)pos=p.el.getPointAtLength(p.len*e);t-=durs[i]+gap});
  if(pos){tip.setAttribute('cx',pos.x);tip.setAttribute('cy',pos.y);tip.setAttribute('visibility','visible');
   if(now-last>70){last=now;const c=document.createElementNS(NS,'circle');c.setAttribute('class','spark');c.setAttribute('cx',pos.x+(Math.random()-.5)*4);c.setAttribute('cy',pos.y+(Math.random()-.5)*4);c.setAttribute('r',.6+Math.random()*.9);sparks.append(c);setTimeout(()=>c.remove(),700)}}
  else tip.setAttribute('visibility','hidden');
  if(now-t0<total)raf=requestAnimationFrame(step);else setTimeout(()=>{if(!kp.strokes.length&&!raf)anim.innerHTML=''},900),raf=0};
 raf=requestAnimationFrame(step);
}
function choose(c,speak){
 cur=c;kp.clear();build();renderKeys();clearStars();
 fbText.textContent=`Watch how ${c} is written, then trace it. Start at the green 1.`;
 board.classList.remove('pop');void board.offsetWidth;board.classList.add('pop');
 if(speak)say(isNum(c)?`Number ${c}`:`Letter ${c}`);
 play();
}
function react(cls){buddy.classList.remove('cheer','hmm');void buddy.offsetWidth;buddy.classList.add(cls);setTimeout(()=>buddy.classList.remove(cls),1800)}
function check(){
 const s=kp.strokes;miss.innerHTML='';clearStars();
 if(!s.length){fbText.textContent=`Write ${cur} on the board first, then press the star.`;react('hmm');sfx.soft();return}
 const u=s.flat(),tol=9,near=(p,arr)=>arr.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<tol);
 const missed=gpts.filter(g=>!near(g,u)),cov=1-missed.length/gpts.length,acc=u.filter(p=>near(p,gpts)).length/u.length;
 let ok=0;starts.forEach((st,i)=>{if(s[i]&&Math.hypot(s[i][0][0]-st[0],s[i][0][1]-st[1])<15)ok++});
 const ord=ok/starts.length,score=.45*cov+.35*acc+.2*ord-(s.length!==starts.length?.1:0);
 const n=score>=.85?3:score>=.65?2:score>=.4?1:0;
 miss.innerHTML=missed.filter((_,i)=>i%2===0).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.1"/>`).join('');
 $$('#stars svg').forEach((el,i)=>{if(i<n){el.style.animationDelay=i*.18+'s';el.classList.add('on')}});
 const better=n>(stars[cur]||0);
 if(better){stars[cur]=n;saveStars();renderKeys();if(n===3){const k=$(`.key[data-c="${cur}"]`);k&&k.classList.add('shine')}}
 const lines=starts.length===1?'1 line':`${starts.length} lines`;
 let msg=n===3?pick(['Wonderful!','Super star!','Amazing!','Perfect!']):n===2?pick(['Great job!','Well done!','So good!']):n===1?'Good try!':"Let's try together.";
 let tip=n===3?` That looks just like ${cur}.`:cov<.7?' The red dots show the parts still missing.':acc<.7?' Keep your pencil on the grey path.':' Now make it even neater.';
 if(n<3&&s.length!==starts.length)tip+=` ${cur} has ${lines}; you drew ${s.length}.`;else if(n<3&&ord<1)tip+=' Start each line at its green number.';
 fbText.textContent=msg+tip;
 const r=board.getBoundingClientRect();
 if(n>=2){react('cheer');sfx.win(n);confetti(n===3?150:60,r.left+r.width/2,r.top+r.height*.3);if(n===3){board.classList.remove('win');void board.offsetWidth;board.classList.add('win')}}
 else{react('hmm');sfx.soft();if(n===0)$('#play').classList.add('nudge')}
 say(n>=2?msg:n===1?'Good try! Try again.':"Let's try together. Watch me first.");
}
$('#keys').addEventListener('click',e=>{const b=e.target.closest('.key');if(b){sfx.tap();choose(b.dataset.c,true)}});
$$('#setSeg button').forEach(b=>b.onclick=()=>{sfx.tap();set=b.dataset.s;$$('#setSeg button').forEach(x=>x.setAttribute('aria-pressed',x===b));choose(Object.keys(set==='ABC'?L:D)[0],true)});
$('#play').onclick=()=>{$('#play').classList.remove('nudge');kp.clear();clearStars();play()};
$('#tgl').onclick=()=>{guideOn=!guideOn;$('#tgl').setAttribute('aria-pressed',guideOn);for(const g of[ghost,ghostLine,marks])g.classList.toggle('off',!guideOn)};
$('#undo').onclick=()=>{kp.undo();miss.innerHTML=''};
$('#clear').onclick=()=>{kp.clear();miss.innerHTML='';clearStars()};
$('#check').onclick=check;
$$('.face').forEach(b=>b.onclick=()=>{S.kid=b.dataset.kid;saveS();sfx.win(1);show()});

/* ---------- Grown-ups ---------- */
const paper=$('#paper'),lines=$('#lines'),mc=document.createElement('canvas').getContext('2d');
let geo={w:1000,h:600};
const ap=pad($('#ink2'),()=>geo,4);
function phrase(){const v=$('#phrase').value;$('#ownWrap').hidden=v!=='';return v||$('#own').value||' '}
function layout(){
 const W=paper.clientWidth;if(!W)return;
 const rowH=Math.max(84,Math.min(124,W/8)),rows=6,H=rowH*rows,fs=rowH*.42,font=$('#font').value,px=W<500?16:28;
 paper.style.height=H+'px';lines.setAttribute('viewBox',`0 0 ${W} ${H}`);
 mc.font=`${fs}px "${font}"`;
 const out=[];let ln='';for(const w of phrase().split(/\s+/)){const t=ln?ln+' '+w:w;if(ln&&mc.measureText(t).width>W-px*2){out.push(ln);ln=w}else ln=t}out.push(ln);
 let g='';
 for(let r=0;r<rows;r++){const base=r*rowH+rowH*.72;
  g+=`<line class="gl" x1="0" x2="${W}" y1="${base-fs*1.05}" y2="${base-fs*1.05}" stroke-width="1"/><line class="gl mid" x1="0" x2="${W}" y1="${base-fs*.5}" y2="${base-fs*.5}" stroke-dasharray="6 6" stroke-width="1"/><line class="gl base" x1="0" x2="${W}" y1="${base}" y2="${base}" stroke-width="1.5"/>`;
  const k=r>>1;if(r%2===0&&out[k]!==undefined){const t=document.createElementNS(NS,'text');t.setAttribute('class','t');t.setAttribute('x',px);t.setAttribute('y',base);t.setAttribute('font-family',`"${font}", cursive`);t.setAttribute('font-size',fs);t.textContent=out[k];g+=t.outerHTML}}
 lines.innerHTML=g;geo={w:1000,h:1000*H/W};ap.fit();
}
const relayout=()=>{const f=$('#font').value;document.fonts.load(`40px "${f}"`).then(layout,layout)};
$('#font').onchange=relayout;$('#phrase').onchange=()=>{ap.clear();relayout()};$('#own').oninput=()=>layout();
$('#undo2').onclick=()=>ap.undo();$('#clear2').onclick=()=>ap.clear();
const pro=new ResizeObserver(()=>layout());pro.observe(paper);

/* ---------- progress link and QR code ---------- */
const encode=()=>'p-'+(S.kid==='girl'?'g':S.kid==='boy'?'b':'n')+(S.labels==='text'?'t':'i')+ALL.map(c=>stars[c]||0).join('');
const decode=h=>{const m=/^p-([gbn])([it])([0-3]{36})$/.exec(h);if(!m)return null;
 const st={};ALL.forEach((c,i)=>{const v=+m[3][i];if(v)st[c]=v});return{kid:{g:'girl',b:'boy',n:null}[m[1]],labels:m[2]==='t'?'text':'icons',stars:st}};
const summary=st=>{const v=Object.values(st),done=v.filter(x=>x===3).length,tot=v.reduce((a,b)=>a+b,0);
 return tot?`${tot} of ${ALL.length*3} stars, ${done} of ${ALL.length} letters and numbers with all 3 stars.`:'No stars yet.'};
const linkFor=()=>location.href.split('#')[0]+'#'+encode();
function refreshProgress(){
 const url=linkFor();$('#link').value=url;$('#progSum').textContent=summary(stars);
 const q=$('#qr');
 if(window.qrcode){try{const g=qrcode(0,'M');g.addData(url);g.make();q.innerHTML=g.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){q.textContent='QR code unavailable'}}
 else q.textContent='QR code needs an internet connection';
}

/* ---------- settings sheet ---------- */
let lastFocus=null;
function openSheet(id){lastFocus=document.activeElement;const s=$(id);s.hidden=false;s.querySelector('.panel').focus()}
function closeSheet(s){s.hidden=true;$('#resetAsk').hidden=true;$('#resetBtn').hidden=false;lastFocus&&lastFocus.focus&&lastFocus.focus()}
$$('.sheet').forEach(s=>{s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-close]'))closeSheet(s)})});
addEventListener('keydown',e=>{if(e.key==='Escape'){const s=$$('.sheet').find(x=>!x.hidden);s&&closeSheet(s)}});
function syncOpts(){$$('.opt').forEach(o=>{const k=o.dataset.set;o.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',S[k]===b.dataset.v))})}
$$('.opt').forEach(o=>o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S[o.dataset.set]=b.dataset.v;saveS();apply();syncOpts();refreshProgress();sfx.tap();if(document.body.dataset.view==='kidpick'&&S.kid)show()}));
$('#setBtn').onclick=()=>{syncOpts();refreshProgress();if(navigator.share)$('#shareLink').hidden=false;openSheet('#settings')};
$('#copyLink').onclick=async()=>{const i=$('#link');try{await navigator.clipboard.writeText(i.value);$('#copyTxt').textContent='Copied!'}catch(e){i.select();$('#copyTxt').textContent='Press Copy on the selection'}setTimeout(()=>$('#copyTxt').textContent='Copy link',2200)};
$('#shareLink').onclick=()=>{navigator.share({title:'My Write Along progress',url:$('#link').value}).catch(()=>{})};
$('#resetBtn').onclick=()=>{$('#resetAsk').hidden=false;$('#resetBtn').hidden=true};
$('#resetNo').onclick=()=>{$('#resetAsk').hidden=true;$('#resetBtn').hidden=false};
$('#resetYes').onclick=()=>{stars={};saveStars();renderKeys();refreshProgress();$('#resetAsk').hidden=true;$('#resetBtn').hidden=false};

let pending=null;
$('#impYes').onclick=()=>{if(pending){stars=pending.stars;saveStars();if(pending.kid)S.kid=pending.kid;S.labels=pending.labels;saveS();renderKeys();apply()}pending=null;closeSheet($('#importSheet'));location.hash='kids'};

/* ---------- views ---------- */
function apply(){root.dataset.labels=S.labels;const v=document.body.dataset.view;if(v==='kids'&&S.kid)root.dataset.kid=S.kid;else delete root.dataset.kid;
 const m=document.querySelector('meta[name=theme-color]');m&&m.setAttribute('content',{girl:'#d9468a',boy:'#1769d1'}[root.dataset.kid]||'#1f3a93');
 if(kidsReady)requestAnimationFrame(()=>{kp.redraw()})}
function show(){
 let h=location.hash.slice(1);
 if(h.startsWith('p-')){pending=decode(h);try{history.replaceState(null,'',location.href.split('#')[0]+'#home')}catch(e){}h='home';
  if(pending){$('#impSum').textContent=summary(pending.stars);setTimeout(()=>openSheet('#importSheet'))}}
 let v=h==='kids'?(S.kid?'kids':'kidpick'):h==='grown-ups'?'grown-ups':'home';
 document.body.dataset.view=v;
 $$('main.view').forEach(m=>m.hidden=m.id!=='v-'+v);
 apply();
 if(v==='kids'&&!kidsReady){kidsReady=true;renderKeys();choose(cur,false)}
 if(v==='grown-ups')relayout();
 scrollTo(0,0);
}
$('#homeBtn').onclick=()=>{location.hash='home'};
addEventListener('hashchange',show);
(document.fonts?document.fonts.ready:Promise.resolve()).then(show,show);
}
