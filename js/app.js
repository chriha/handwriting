{
const G=window.GLYPHS,SETS={upper:G.upper,lower:G.lower,digits:G.digits};
const ALL=[...Object.keys(G.upper),...Object.keys(G.digits),...Object.keys(G.lower)];/* order is part of the progress link: append only */
const strokesOf=c=>G.upper[c]||G.lower[c]||G.digits[c];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,NS='http://www.w3.org/2000/svg';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- saved settings and progress (this browser only) ---------- */
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const S=Object.assign({kid:null,labels:'icons',sound:'on',voice:'on',rating:'normal',level:'trace',name:'',auto:'on',lang:'en'},load('wa-settings',{}));
/* ---------- language (js/i18n.js): English first, German second; missing keys fall back to English ---------- */
const I18N=window.I18N;if(!I18N[S.lang])S.lang='en';
const t=(k,...a)=>{const L=I18N[S.lang],v=k in L?L[k]:I18N.en[k];return typeof v==='function'?v(...a):v};
const de=()=>S.lang==='de'?I18N.de:null;
const rName=r=>(de()&&de().items[r.id]||[r.name])[0];
const rHow=r=>(de()&&de().items[r.id]||[0,r.how])[1];
const stk=c=>(de()?de().stickerSet:window.REWARDS.stickers)[c];
let stars=load('wa-stars',{}),medals=load('wa-medals',{});
const saveS=()=>save('wa-settings',S),saveStars=()=>save('wa-stars',stars),saveMedals=()=>save('wa-medals',medals);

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
 fanfare(){if(S.sound!=='on')return;[523,523,659,784,659,784,1047].forEach((f,i)=>tone(f,i*.13,.3,'square',.07))},
 soft(){if(S.sound==='on'){tone(392,0,.25);tone(330,.18,.35)}}};
/* a voice for the current language: only voices of that language are used, so speech never drifts to English */
const vTag=v=>v.lang.replace('_','-');
function voiceFor(tag){const base=tag.slice(0,2).toLowerCase(),
  m=speechSynthesis.getVoices().filter(v=>vTag(v).toLowerCase().split('-')[0]===base),ex=m.filter(v=>vTag(v)===tag),pool=ex.length?ex:m;
 return pool.find(v=>v.localService&&v.default)||pool.find(v=>v.localService)||pool.find(v=>v.default)||pool[0]||null}
if(window.speechSynthesis){speechSynthesis.getVoices();speechSynthesis.addEventListener?.('voiceschanged',()=>speechSynthesis.getVoices())}
/* speaking straight after cancel() can make some browsers ignore the chosen voice, so a cut-off line waits a moment */
let sayT=0;
function say(text){if(S.voice!=='on'||!window.speechSynthesis||!text)return;clearTimeout(sayT);
 try{const busy=speechSynthesis.speaking||speechSynthesis.pending,tag=t('voice');speechSynthesis.cancel();
  const go=()=>{try{const u=new SpeechSynthesisUtterance(text),v=voiceFor(tag);u.lang=tag;if(v)u.voice=v;u.rate=.9;u.pitch=1.15;speechSynthesis.speak(u)}catch(e){}};
  if(busy)sayT=setTimeout(go,80);else go()}catch(e){}}
const sayChar=c=>say(c in G.digits?t('sayNumber',c):c in G.lower?t('saySmall',c):t('sayBig',c));

/* ---------- confetti ---------- */
const fx=$('#fx'),fc=fx.getContext('2d');let parts=[],fxRaf=0;
/* styles: '' party (default), fireworks, bubbles, snow; the last three are unlockable */
function confetti(n,ox,oy,style){
 if(reduce)return;const d=devicePixelRatio||1,W=innerWidth,H=innerHeight;fx.width=W*d;fx.height=H*d;fc.setTransform(d,0,0,d,0,0);
 const girl=root.dataset.kid==='girl',cols=girl?['#ff5fa2','#a35de0','#ffc93c','#ff9ecb','#7fd6ff']:['#1769d1','#19b36b','#ffb020','#ff5a4e','#6ff0ff'];
 const shapes=girl?['heart','heart','dot']:['star','star','sq'],st=style===undefined?eq('fx'):style;
 const P=o=>parts.push(Object.assign({r:0,vr:0,g:.28,dx:.99,dy:1,wob:0,ph:0,life:0,max:180},o));
 if(st==='fireworks')for(let b=0;b<3;b++){const cx=W*(.2+Math.random()*.6),cy=H*(.15+Math.random()*.3),col=pick(cols);
  for(let i=0;i<n/3;i++){const a=Math.random()*Math.PI*2,sp=2+Math.random()*5;P({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:.05,dx:.97,dy:.97,s:4+Math.random()*3,c:i%4?col:'#fff',k:'dot',life:-b*22,max:110,fade:1})}}
 else if(st==='bubbles')for(let i=0;i<n*.6;i++)P({x:Math.random()*W,y:H+20+Math.random()*H*.5,vx:0,vy:-(1.5+Math.random()*2.5),g:0,dx:1,wob:1.2,ph:Math.random()*6,s:12+Math.random()*18,c:pick(cols),k:'bubble',max:420})
 else if(st==='snow')for(let i=0;i<n*.7;i++)P({x:Math.random()*W,y:-20-Math.random()*H*.6,vx:0,vy:1+Math.random()*1.8,g:0,dx:1,wob:1,ph:Math.random()*6,r:Math.random()*6,vr:.02,s:9+Math.random()*10,c:pick(['#9fd3ff','#c9b8ff','#7fc4ff']),k:'flake',max:520})
 else for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,sp=6+Math.random()*9;
  P({x:ox,y:oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:Math.random()*6,vr:(Math.random()-.5)*.3,s:7+Math.random()*9,c:pick(cols),k:pick(shapes)})}
 cancelAnimationFrame(fxRaf);fxRaf=requestAnimationFrame(tick);
}
function drawPart(p){fc.save();fc.translate(p.x,p.y);fc.rotate(p.r);fc.fillStyle=fc.strokeStyle=p.c;const s=p.s;fc.beginPath();
 if(p.fade)fc.globalAlpha=Math.max(0,1-p.life/p.max);
 if(p.k==='bubble'){fc.lineWidth=2;fc.arc(0,0,s/2,0,7);fc.stroke();fc.beginPath();fc.fillStyle='rgba(255,255,255,.8)';fc.arc(-s*.18,-s*.18,s*.09,0,7);fc.fill();fc.restore();return}
 if(p.k==='flake'){fc.lineWidth=2;fc.lineCap='round';for(let i=0;i<3;i++){const a=i*Math.PI/3;fc.moveTo(Math.cos(a)*s/2,Math.sin(a)*s/2);fc.lineTo(-Math.cos(a)*s/2,-Math.sin(a)*s/2)}fc.stroke();fc.restore();return}
 if(p.k==='heart'){fc.moveTo(0,s*.35);fc.bezierCurveTo(-s*.8,-s*.1,-s*.4,-s*.75,0,-s*.25);fc.bezierCurveTo(s*.4,-s*.75,s*.8,-s*.1,0,s*.35)}
 else if(p.k==='star'){for(let i=0;i<10;i++){const r=i%2?s*.25:s*.6,a=i*Math.PI/5-Math.PI/2;fc.lineTo(Math.cos(a)*r,Math.sin(a)*r)}}
 else if(p.k==='sq')fc.rect(-s/3,-s/3,s*.66,s*.66);else fc.arc(0,0,s/3,0,7);
 fc.fill();fc.restore()}
function tick(){fc.clearRect(0,0,innerWidth,innerHeight);
 parts=parts.filter(p=>p.life<p.max&&!(p.vy>=0&&p.y>innerHeight+40)&&!(p.vy<0&&p.y<-60));
 for(const p of parts){p.life++;if(p.life<0)continue;p.vy=(p.vy+p.g)*p.dy;p.vx*=p.dx;p.x+=p.vx+(p.wob?Math.sin(p.life*.05+p.ph)*p.wob:0);p.y+=p.vy;p.r+=p.vr;drawPart(p)}
 if(parts.length)fxRaf=requestAnimationFrame(tick);else fc.clearRect(0,0,innerWidth,innerHeight)}
const burst=(el,n)=>{const r=el.getBoundingClientRect();confetti(n,r.left+r.width/2,r.top+Math.min(r.height*.3,240))};

/* ---------- unlockables (js/rewards.js): worked out from stars and medals, never stored ---------- */
const RW=window.REWARDS,REAL=RW.items.filter(r=>r.need),item=id=>RW.items.find(r=>r.id===id);
const stats=()=>{const v=ALL.map(c=>stars[c]||0),m=Object.values(medals);
 return{tot:v.reduce((a,b)=>a+b,0),gold:v.filter(x=>x===3).length,set:(k,min)=>Object.keys(SETS[k]).filter(c=>(stars[c]||0)>=min).length,
  size:k=>Object.keys(SETS[k]).length,medals:t=>m.filter(x=>x>=t).length,md:id=>medals[id]||0}};
const has=(r,st)=>!r.need||(([h,w])=>h>=w)(r.need(st||stats()));
const unl=id=>has(item(id));
const hint=(r,st)=>{const[h,w]=r.need(st||stats());return t('hint',rHow(r),h,w)};
/* what is in use: the saved choice, or the default if it is (no longer) unlocked */
const eq=k=>{const v=S[k]||'';return v&&unl(k+'-'+v)?v:''};
const dressOn=slot=>{const v=(S.dress||{})[slot]||'';return v&&unl('dress-'+v)?v:''};
const buddyOf=()=>eq('buddy')||(S.kid==='girl'?'bunny':'robot');
const buddyArt=b=>$('.buddy svg.'+b).innerHTML;
const dressSvg=(b,vs)=>vs.map(v=>`<g transform="translate(0 ${(RW.fit[b]||{})[RW.items.find(r=>r.k==='dress'&&r.v===v).slot]||0})">${RW.dress[v]}</g>`).join('');
const dressNow=()=>['head','eyes','neck'].map(dressOn).filter(Boolean);
let penFx='';
function applyRewards(kidView){
 const pen=item('pen-'+eq('pen'));penFx=pen.v;
 if(pen.col)root.style.setProperty('--kpen',pen.col);else root.style.removeProperty('--kpen');
 const b=buddyOf();root.dataset.buddy=b;$('#acc').innerHTML=dressSvg(b,dressNow());
 const sc=eq('scene');if(kidView&&sc)root.dataset.scene=sc;else delete root.dataset.scene}
/* what was already unlocked when unlocks were first seen is not announced again */
let seen=load('wa-seen',null);
const markSeen=()=>{const st=stats();REAL.forEach(r=>{if(has(r,st))seen[r.id]=1});save('wa-seen',seen)};
if(!seen){seen={};markSeen()}
let unlockQ=[];
function noteUnlocks(){const st=stats(),n=REAL.filter(r=>!seen[r.id]&&has(r,st));if(!n.length)return;n.forEach(r=>seen[r.id]=1);save('wa-seen',seen);unlockQ.push(...n)}
function flushUnlocks(ms){if(!unlockQ.length)return;setTimeout(()=>{
 if(!unlockQ.length||$$('.sheet').some(x=>!x.hidden))return;/* waits for the open sheet; closing it calls this again */
 const list=unlockQ;unlockQ=[];
 $('#unTitle').textContent=list.length>1?t('newTreasures',list.length):t('newTreasure');
 $('#unList').innerHTML=list.map(r=>`<div class="tile">${tileArt(r)}<span class="tn">${esc(rName(r))}</span></div>`).join('');
 openSheet('#unlockSheet');sfx.fanfare();setTimeout(()=>confetti(160,innerWidth/2,innerHeight*.35),150);
 say(list.length>1?t('unlockedMany'):t('unlockedOne',rName(list[0])))},ms)}
let toastT=0;
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;t.classList.remove('in');void t.offsetWidth;t.classList.add('in');clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3600);say(m)}

/* ---------- drawing pad, shared by every view; points kept in the view's own units so ink survives resizes ---------- */
let penSeen=false;
function pad(cv,box,lw,onStart,onEnd,inkFx){
 const ctx=cv.getContext('2d');let strokes=[],cur=null;
 const fit=()=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width)return;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);redraw()};
 const seg=(a,b,i=0)=>{const f=inkFx&&inkFx();if(f==='rainbow')ctx.strokeStyle=`hsl(${(i*5)%360} 85% 55%)`;
  ctx.lineWidth=lw*(.55+b[2]*.9);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  if(f==='glitter'){const h=Math.abs(Math.sin(b[0]*12.9898+b[1]*78.233)*43758.5453)%1;/* same sparkles on every redraw */
   if(h<.22){ctx.fillStyle=h<.11?'#fff':'#fff3a0';ctx.beginPath();ctx.arc(b[0]+((h*40)%1-.5)*lw,b[1]+((h*70)%1-.5)*lw,lw*.28,0,7);ctx.fill()}}};
 const style=()=>{ctx.strokeStyle=getComputedStyle(cv).color;ctx.lineCap=ctx.lineJoin='round'};
 function redraw(){const b=box(),sx=cv.width/b.w,sy=cv.height/b.h;ctx.setTransform(sx,0,0,sy,-b.x*sx,-b.y*sy);ctx.clearRect(b.x,b.y,b.w,b.h);style();
  for(const s of strokes){if(s.length===1)seg(s[0],s[0]);for(let i=1;i<s.length;i++)seg(s[i-1],s[i],i)}}
 const pt=e=>{const r=cv.getBoundingClientRect(),b=box();return[b.x+(e.clientX-r.left)/r.width*b.w,b.y+(e.clientY-r.top)/r.height*b.h,e.pointerType==='pen'?(e.pressure||.5):.5]};
 cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='pen'&&!penSeen){penSeen=true;$('#penNote').dataset.t='penFound';$('#penNote').textContent=t('penFound')}
  if(penSeen&&e.pointerType==='touch')return;
  e.preventDefault();cv.setPointerCapture(e.pointerId);onStart&&onStart();style();cur=[pt(e)];strokes.push(cur);seg(cur[0],cur[0])});
 cv.addEventListener('pointermove',e=>{if(!cur||(penSeen&&e.pointerType==='touch'))return;e.preventDefault();
  const ce=e.getCoalescedEvents&&e.getCoalescedEvents();for(const c of(ce&&ce.length?ce:[e])){const p=pt(c),l=cur[cur.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<.2)continue;cur.push(p);seg(l,p,cur.length-1)}});
 const end=()=>{if(!cur)return;cur=null;onEnd&&onEnd()};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 const ro=new ResizeObserver(fit);ro.observe(cv);
 return{get strokes(){return strokes},set strokes(v){strokes=v;redraw()},clear(){strokes=[];redraw()},undo(){strokes.pop();redraw()},redraw,fit};
}

/* ---------- glyph geometry: measured once per character, in letter units ---------- */
const meas=document.createElementNS(NS,'svg');meas.setAttribute('style','position:absolute;width:0;height:0;visibility:hidden');document.body.append(meas);
const mp=document.createElementNS(NS,'path');meas.append(mp);
const cache={};
function geo(c){
 if(cache[c])return cache[c];
 const strokes=strokesOf(c).map(d=>{mp.setAttribute('d',d);const len=mp.getTotalLength(),pts=[];
  for(let l=0;l<=len;l+=1.5){const q=mp.getPointAtLength(l);pts.push([q.x,q.y])}
  const e=mp.getPointAtLength(len);pts.push([e.x,e.y]);
  const s=mp.getPointAtLength(0),s2=mp.getPointAtLength(Math.min(3,len)),al=Math.min(len*.4,20),a=mp.getPointAtLength(al),b=mp.getPointAtLength(al+2);
  return{d,len,pts,start:[s.x,s.y],dir:[s2.x-s.x,s2.y-s.y],arrow:[a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI]}});
 const all=strokes.flatMap(s=>s.pts),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 return cache[c]={strokes,pts:all,starts:strokes.map(s=>s.start),len:strokes.reduce((a,s)=>a+s.len,0),x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)};
}
const shiftD=(d,dx,dy,k=1)=>d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,(m,x,y)=>`${+(x*k+dx).toFixed(2)} ${+(y*k+dy).toFixed(2)}`);
const moved=(g,dx,dy)=>({pts:g.pts.map(p=>[p[0]+dx,p[1]+dy]),starts:g.starts.map(p=>[p[0]+dx,p[1]+dy]),len:g.len,n:g.strokes.length,x0:g.x0+dx,x1:g.x1+dx,y0:g.y0+dy,y1:g.y1+dy});

/* ---------- rating ----------
   tol: how far ink may stray from the letter's centre line (letter units; the grey track is 10 wide).
   Stars need BOTH coverage (the letter's path was drawn) and accuracy (the ink stayed on the letter),
   so scribbling over everything or drawing a different shape no longer scores. */
const RATING={
 gentle:{tol:10,three:[.78,.72],two:[.6,.55],one:[.35,.35],order:false,ink:2.4},
 normal:{tol:6.5,three:[.9,.88],two:[.75,.75],one:[.5,.55],order:true,ink:1.6},
 strict:{tol:5,three:[.94,.93],two:[.82,.82],one:[.6,.65],order:true,ink:1.4}};
function grade(us,g,align){
 const R=RATING[S.rating]||RATING.normal,tol=R.tol;
 let U=us.map(s=>s.map(p=>[p[0],p[1]]));
 if(align&&U.length){/* copied (untraced) letters: compare shape, not exact position or size */
  const f=U.flat(),xs=f.map(p=>p[0]),ys=f.map(p=>p[1]),ux=(Math.min(...xs)+Math.max(...xs))/2,uy=(Math.min(...ys)+Math.max(...ys))/2,uh=Math.max(...ys)-Math.min(...ys);
  const gx=(g.x0+g.x1)/2,gy=(g.y0+g.y1)/2,gh=g.y1-g.y0,k=uh>6?Math.min(1.6,Math.max(.6,gh/uh)):1;
  U=U.map(s=>s.map(p=>[gx+(p[0]-ux)*k,gy+(p[1]-uy)*k]))}
 const f=U.flat();
 if(!f.length)return{n:0,missed:g.pts,outside:[],cov:0,acc:0,countOk:false,ord:0};
 const near=(p,arr)=>{for(const q of arr)if(Math.abs(p[0]-q[0])<tol&&Math.abs(p[1]-q[1])<tol&&Math.hypot(p[0]-q[0],p[1]-q[1])<tol)return true;return false};
 const missed=g.pts.filter(q=>!near(q,f)),cov=1-missed.length/g.pts.length;
 const outIdx=[];f.forEach((p,i)=>{if(!near(p,g.pts))outIdx.push(i)});const acc=1-outIdx.length/f.length;
 let ok=0;g.starts.forEach((st,i)=>{if(U[i]&&Math.hypot(U[i][0][0]-st[0],U[i][0][1]-st[1])<tol*2)ok++});
 const ord=ok/g.starts.length,countOk=U.length===g.starts.length;
 let ink=0;U.forEach(s=>{for(let i=1;i<s.length;i++)ink+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1])});const ratio=ink/Math.max(g.len,1);
 const pass=t=>cov>=t[0]&&acc>=t[1];
 let n=pass(R.three)&&(!R.order||(ord===1&&countOk))&&ratio<R.ink?3:pass(R.two)&&ratio<R.ink+.3?2:pass(R.one)?1:0;
 const orig=us.flat();
 return{n,cov,acc,ord,countOk,ratio,missed,outside:align?[]:outIdx.map(i=>orig[i])};
}
const tipFor=(r,c)=>{
 if(r.n===3)return '';
 if(r.acc<.75)return t('tipInside');
 if(r.cov<.75)return t('tipMissing');
 if(!r.countOk)return t('tipLines',c,strokesOf(c).length);
 if(r.ord<1)return t('tipOrder');
 return t('tipNeater')};

/* ---------- Kids: practise one character ---------- */
const ghost=$('#ghost'),ghostLine=$('#ghostLine'),anim=$('#anim'),marks=$('#marks'),miss=$('#miss'),fbText=$('#fbText'),board=$('#board'),buddy=$('#buddy');
let set='upper',cur='A',guideOn=true,raf=0,kidsReady=false;
const BOX={x:-12.5,y:0,w:125,h:125};
const stopAnim=()=>{cancelAnimationFrame(raf);raf=0;anim.innerHTML=''};
const clearStars=()=>$$('#stars svg').forEach(s=>s.classList.remove('on'));
/* feedback text is kept as a function so it can be shown again in another language */
let fbFn=()=>'';const say0=f=>{fbFn=f;fbText.textContent=f()};
/* after a check with at least 1 star: Next appears beside the star button and goes on in the current set (Clear writes it again) */
const nextOf=c=>{const ks=Object.keys(SETS[set]),i=ks.indexOf(c);return ks[(i+1)%ks.length]};
const after=$('#nextChar');
function showAfter(n){if(n<1)return hideAfter();const nx=nextOf(cur);$('#nextC').textContent=nx;$('#nextChar').setAttribute('aria-label',t('nextAria',nx));
 after.hidden=false;after.classList.toggle('nudge',n===3)}
function hideAfter(){after.hidden=true;after.classList.remove('nudge')}
/* auto-check: once the child pauses after drawing enough of the letter, check it without pressing the star */
let autoT=0;const cancelAuto=()=>{clearTimeout(autoT);autoT=0;$$('.btn.check').forEach(b=>b.classList.remove('soon'))};
const armAuto=(btn,ms,ready,run)=>{cancelAuto();if(S.auto!=='on'||!ready())return;btn.classList.add('soon');autoT=setTimeout(()=>{cancelAuto();run()},ms)};
const kp=pad($('#ink'),()=>BOX,4,()=>{cancelAuto();stopAnim();miss.innerHTML='';clearStars();hideAfter();$('#check').classList.remove('nudge')},
 ()=>armAuto($('#check'),900,()=>{const s=kp.strokes,g=geo(cur);return s.length>=g.strokes.length||grade(s,moved(g,0,0),false).cov>=.92},check),()=>penFx);
const ease=p=>p<.5?2*p*p:1-((-2*p+2)**2)/2;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

function renderKeys(){
 $('#keys').innerHTML=Object.keys(SETS[set]).map(c=>`<button class="key${c===cur?' on':''}${stars[c]===3?' gold':''}" data-c="${c}" aria-label="${esc(t('practiseC',c))}">${c}<i>${'★'.repeat(stars[c]||0)}</i></button>`).join('');
}
/* numbered start badges; two strokes starting at one spot get their numbers on the side each stroke heads to */
function badges(g,dx=0,dy=0){
 const bs=[];
 g.strokes.forEach(s=>{const n=Math.hypot(...s.dir)||1,ux=s.dir[0]/n,uy=s.dir[1]/n,sx=s.start[0]+dx,sy=s.start[1]+dy;
  const me={x:clamp(sx-ux*7,-8+dx,108+dx),y:clamp(sy-uy*7,4+dy,121+dy),sx,ux};
  for(const o of bs)if(Math.hypot(o.x-me.x,o.y-me.y)<7.5){const sg=me.ux>=o.ux?1:-1;me.x=me.sx+sg*6;o.x=o.sx-sg*6}
  bs.push(me)});
 return bs;
}
function build(){
 const g=geo(cur);
 ghost.innerHTML=g.strokes.map(s=>`<path d="${s.d}"/>`).join('');ghostLine.innerHTML=ghost.innerHTML;
 marks.innerHTML=g.strokes.map(s=>`<circle class="dot" cx="${s.start[0]}" cy="${s.start[1]}" r="1.6"/><path class="arr" transform="translate(${s.arrow[0]} ${s.arrow[1]}) rotate(${s.arrow[2]})" d="M2.6 0 L-1.8 -2.2 L-1.8 2.2 Z"/>`).join('')
  +badges(g).map((o,i)=>`<circle class="num" cx="${o.x}" cy="${o.y}" r="3.6"/><text x="${o.x}" y="${o.y}">${i+1}</text>`).join('');
}
function play(){
 stopAnim();miss.innerHTML='';
 const ps=geo(cur).strokes;
 anim.innerHTML=ps.map(p=>`<path d="${p.d}" stroke-dasharray="${p.len} ${p.len+2}" stroke-dashoffset="${reduce?0:p.len}"/>`).join('')+'<g class="sparks"></g><circle class="tip" r="2.6" visibility="hidden"/>';
 if(reduce)return;
 const els=[...anim.querySelectorAll('path')],tip=anim.querySelector('.tip'),sparks=anim.querySelector('.sparks');
 const durs=ps.map(p=>Math.max(500,p.len*15)),gap=380,total=durs.reduce((a,b)=>a+b+gap,0),t0=performance.now();let last=0;
 const step=now=>{let t=now-t0,pos=null;
  ps.forEach((p,i)=>{const e=ease(Math.min(1,Math.max(0,t/durs[i])));els[i].style.strokeDashoffset=p.len*(1-e);if(t>=0&&t<=durs[i]+gap*.5){els[i].getTotalLength&&(pos=els[i].getPointAtLength(p.len*e))}t-=durs[i]+gap});
  if(pos){tip.setAttribute('cx',pos.x);tip.setAttribute('cy',pos.y);tip.setAttribute('visibility','visible');
   if(now-last>70){last=now;const c=document.createElementNS(NS,'circle');c.setAttribute('class','spark');c.setAttribute('cx',pos.x+(Math.random()-.5)*4);c.setAttribute('cy',pos.y+(Math.random()-.5)*4);c.setAttribute('r',.6+Math.random()*.9);sparks.append(c);setTimeout(()=>c.remove(),700)}}
  else tip.setAttribute('visibility','hidden');
  if(now-t0<total)raf=requestAnimationFrame(step);else{raf=0;setTimeout(()=>{if(!kp.strokes.length&&!raf)anim.innerHTML=''},900)}};
 raf=requestAnimationFrame(step);
}
function choose(c,speak){
 cancelAuto();cur=c;kp.clear();build();renderKeys();clearStars();hideAfter();
 say0(()=>t('watch',c));
 board.classList.remove('pop');void board.offsetWidth;board.classList.add('pop');
 if(speak)sayChar(c);
 play();
}
function react(cls){buddy.classList.remove('cheer','hmm');void buddy.offsetWidth;buddy.classList.add(cls);setTimeout(()=>buddy.classList.remove(cls),1800)}
/* praise is picked by position, so the same cheer is shown again after switching language */
const praise=(n,i)=>{const a=t('praise')[n];return a[i%a.length]};
function check(){
 cancelAuto();const s=kp.strokes;miss.innerHTML='';clearStars();
 if(!s.length){const c=cur;say0(()=>t('writeFirst',c));react('hmm');sfx.soft();return}
 const r=grade(s,moved(geo(cur),0,0),false),n=r.n;
 miss.innerHTML=r.missed.filter((_,i)=>i%2===0).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.1"/>`).join('')
  +r.outside.filter((_,i)=>i%3===0).map(p=>`<circle class="out" cx="${p[0]}" cy="${p[1]}" r="1.3"/>`).join('');
 $$('#stars svg').forEach((el,i)=>{if(i<n){el.style.animationDelay=i*.18+'s';el.classList.add('on')}});
 const c=cur;let sticker=false;
 if(n>(stars[cur]||0)){stars[cur]=n;saveStars();renderKeys();if(n===3){const k=$(`.key[data-c="${cur}"]`);k&&k.classList.add('shine');sticker=true}
  noteUnlocks();flushUnlocks(n===3?2000:1300)}
 const pi=Math.floor(Math.random()*4),msg=praise(n,pi);
 say0(()=>praise(n,pi)+(n===3?t('looksLike',c)+(sticker?t('newSticker',stk(c)[0]):''):tipFor(r,c)));
 showAfter(n);
 if(n>=2){react('cheer');sfx.win(n);burst(board,n===3?150:60);if(n===3){board.classList.remove('win');void board.offsetWidth;board.classList.add('win')}}
 else{react('hmm');sfx.soft();if(n===0)$('#play').classList.add('nudge')}
 say(n>=2?msg:n===1?(r.acc<.75?t('sayInside'):t('sayAgain')):t('sayWatch'));
}
$('#keys').addEventListener('click',e=>{const b=e.target.closest('.key');if(b){sfx.tap();choose(b.dataset.c,true)}});
$$('#setSeg button').forEach(b=>b.onclick=()=>{sfx.tap();set=b.dataset.s;$$('#setSeg button').forEach(x=>x.setAttribute('aria-pressed',x===b));choose(Object.keys(SETS[set])[0],true)});
$('#play').onclick=()=>{$('#play').classList.remove('nudge');kp.clear();clearStars();hideAfter();play()};
$('#tgl').onclick=()=>{guideOn=!guideOn;$('#tgl').setAttribute('aria-pressed',guideOn);for(const g of[ghost,ghostLine,marks])g.classList.toggle('off',!guideOn)};
$('#undo').onclick=()=>{cancelAuto();kp.undo();miss.innerHTML='';hideAfter()};
$('#clear').onclick=()=>{cancelAuto();kp.clear();miss.innerHTML='';clearStars();hideAfter()};
$('#nextChar').onclick=()=>{sfx.tap();choose(nextOf(cur),true)};
$('#check').onclick=check;
$$('.face').forEach(b=>b.onclick=()=>{S.kid=b.dataset.kid;saveS();sfx.win(1);show()});

/* ---------- Kids: challenges, laid out like an exercise book ---------- */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const CH=[
 {id:'row',lbl:'chRow',prev:()=>cur+' '+cur+' '+cur,gen:()=>({repeat:cur})},
 {id:'upper',lbl:'chUpper',prev:()=>'ABC',gen:()=>[Object.keys(G.upper).join(' ')]},
 {id:'lower',lbl:'chLower',prev:()=>'abc',gen:()=>[Object.keys(G.lower).join(' ')]},
 {id:'count',lbl:'chCount',prev:()=>'123',gen:()=>['1 2 3 4 5 6 7 8 9 10']},
 {id:'short',lbl:'chShort',prev:()=>t('short')[0].join(' '),gen:()=>[shuffle(t('short')).slice(0,4).map(w=>w.join(' ')).join(' ')]},
 {id:'long',lbl:'chLong',prev:()=>t('long')[0].join(' '),gen:()=>[shuffle(t('long')).slice(0,3).map(w=>w.join(' ')).join(' ')]},
 {id:'big',lbl:'chBig',prev:()=>'305',gen:()=>[[rnd(10,99),rnd(10,99),rnd(100,999),rnd(1000,2099)].join('  ')]},
 {id:'name',lbl:'chName',prev:()=>S.name||'',gen:()=>[S.name+' '+S.name]}];
const MEDAL=['none','bronze','silver','gold'];
const CH_LOCK={long:'ch-long'};
const chLocked=id=>CH_LOCK[id]&&!unl(CH_LOCK[id]);
const levelNow=()=>S.level==='free'&&!unl('ch-free')?'copy':S.level;
function renderCards(){
 $('#cards').innerHTML=CH.map(c=>{const m=medals[c.id]||0,p=c.prev(),lk=chLocked(c.id);
  return`<button class="card${lk?' locked':''}" data-id="${c.id}" aria-label="${esc(t(c.lbl))}${lk?t('locked'):''}">${lk?'<svg class="lk"><use href="#i-lock"/></svg>':''}<span class="pv">${p?esc(p):`<svg class="fc"><use href="#f-${S.kid==='girl'?'girl':'boy'}"/></svg>`}</span><span class="lbl">${esc(t(c.lbl))}</span>${m?`<svg class="md ${MEDAL[m]}" aria-label="${esc(t('medal',m))}"><use href="#i-medal"/></svg>`:''}</button>`}).join('');
}
const GAP=16,WORD=48,PIC=86,MARGIN=22;
let bk=null;/* current challenge: {ch, rows, pages, page, W, results, inks} */
const page=$('#page'),pageSvg=$('#pageSvg');
let bkFn=()=>'';const bkSay=f=>{bkFn=f;$('#bkFb').textContent=f()};
const bp=pad($('#ink3'),()=>bk?{x:0,y:0,w:bk.W,h:bk.H}:{x:0,y:0,w:100,h:100},4,()=>{cancelAuto();$('#bkMiss')&&($('#bkMiss').innerHTML='')},
 ()=>bk&&!bk.checked&&armAuto($('#bkCheck'),1500,()=>{const gs=groupInk();return bk.cells.every((c,i)=>gs[i].length>=c.g.n||grade(gs[i],c.g,c.mode!=='trace').cov>=.92)},checkPage),()=>penFx);
/* hand each stroke to the nearest letter cell on its row */
function groupInk(){
 const groups=bk.cells.map(()=>[]);
 for(const s of bp.strokes){const cx=s.reduce((a,p)=>a+p[0],0)/s.length,cy=s.reduce((a,p)=>a+p[1],0)/s.length;
  let best=-1,bd=1e9;bk.cells.forEach((c,i)=>{if(cy<c.y0||cy>=c.y1)return;const d=cx<c.x0?c.x0-cx:cx>c.x1?cx-c.x1:0;if(d<bd){bd=d;best=i}});
  if(best>=0&&bd<60)groups[best].push(s)}
 return groups}
function wrapRows(content,W){
 const rows=[];let row=[],x=MARGIN;
 const push=()=>{if(row.length)rows.push(row);row=[];x=MARGIN};
 if(content.repeat){const g=geo(content.repeat),w=g.x1-g.x0;
  for(let r=0;r<2;r++){while(x+w<=W-MARGIN){row.push({t:'g',ch:content.repeat,dx:x-g.x0});x+=w+WORD*.8}push()}return rows}
 for(const line of content){
  const items=[];let pic=null;
  for(const tok of line.split(/\s+/).filter(Boolean)){
   const chars=[...tok].filter(c=>strokesOf(c));
   if(!chars.length){pic=tok;continue}
   items.push({pic,chars});pic=null}
  for(const it of items){
   const ws=it.chars.map(c=>{const g=geo(c);return g.x1-g.x0}),width=(it.pic?PIC:0)+ws.reduce((a,b)=>a+b,0)+GAP*(ws.length-1);
   if(x>MARGIN&&x+width>W-MARGIN)push();
   if(it.pic){row.push({t:'p',s:it.pic,x});x+=PIC}
   it.chars.forEach((c,i)=>{const g=geo(c);if(x>MARGIN&&x+ws[i]>W-MARGIN)push();row.push({t:'g',ch:c,dx:x-g.x0});x+=ws[i]+GAP});
   x+=WORD-GAP}
  push()}
 return rows;
}
const RH={trace:135,copy:135,free:185};
function startChallenge(id){
 const ch=CH.find(c=>c.id===id);
 if(chLocked(id)){toast(hint(item(CH_LOCK[id])));return}
 if(id==='name'&&!S.name.trim()){openSettings();setTimeout(()=>$('#kidName').focus(),50);return}
 $('#chList').hidden=true;$('#book').hidden=false;
 const pw=$('#book').clientWidth,W=Math.round(clamp(pw/1.6,300,900));
 const rows=wrapRows(ch.gen(),W),lv=levelNow();
 const all=lv==='copy'?rows.flatMap(r=>[{items:r,mode:'trace'},{items:r,mode:'copy'}]):rows.map(r=>({items:r,mode:lv}));
 const scale=pw/W,avail=Math.max(260,innerHeight-$('#page').getBoundingClientRect().top-90);
 let per=clamp(Math.floor(avail/(RH[lv]*scale)),1,5);if(lv==='copy'&&per>1)per-=per%2;
 const pages=[];for(let i=0;i<all.length;i+=per)pages.push(all.slice(i,i+per));
 bk={ch,W,pages,page:0,results:[],H:100};
 syncLevel();renderPage();say(t(ch.lbl));
}
function renderPage(){
 const rows=bk.pages[bk.page],W=bk.W;let y=0,svg='';bk.cells=[];
 for(const r of rows){
  const band=r.mode==='free'?50:0,oy=y+band+5;
  if(band){/* model to copy, drawn small above the line */
   const k=.38;for(const it of r.items){if(it.t==='p')svg+=`<text class="pic" x="${MARGIN+(it.x-MARGIN)*k}" y="${y+38}" font-size="26">${esc(it.s)}</text>`;
    else svg+=strokesOf(it.ch).map(d=>`<path class="model" d="${shiftD(d,MARGIN+(it.dx-MARGIN)*k,y+4,k)}"/>`).join('')}}
  svg+=`<line class="gl" x1="0" x2="${W}" y1="${oy+10}" y2="${oy+10}"/><line class="gl mid" x1="0" x2="${W}" y1="${oy+50}" y2="${oy+50}"/><line class="gl base" x1="0" x2="${W}" y1="${oy+90}" y2="${oy+90}"/><line class="gl desc" x1="0" x2="${W}" y1="${oy+115}" y2="${oy+115}"/>`;
  let first=true;
  for(const it of r.items){
   if(it.t==='p'){svg+=`<text class="pic" x="${it.x}" y="${oy+86}" font-size="64">${esc(it.s)}</text>`;continue}
   const g=geo(it.ch),m=moved(g,it.dx,oy);
   if(r.mode==='trace'){
    svg+=`<g class="gh">${g.strokes.map(s=>`<path d="${shiftD(s.d,it.dx,oy)}"/>`).join('')}</g><g class="gl2">${g.strokes.map(s=>`<path d="${shiftD(s.d,it.dx,oy)}"/>`).join('')}</g>`;
    svg+=m.starts.map(p=>`<circle class="st" cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join('');
    if(first)svg+=badges(g,it.dx,oy).map((o,i)=>`<circle class="num" cx="${o.x}" cy="${o.y}" r="7"/><text class="numt" x="${o.x}" y="${o.y}">${i+1}</text>`).join('');
   }else svg+=`<circle class="hint" cx="${m.starts[0][0]}" cy="${m.starts[0][1]}" r="3"/>`;
   first=false;
   bk.cells.push({ch:it.ch,g:m,mode:r.mode,x0:m.x0-GAP/2-4,x1:m.x1+GAP/2+4,y0:y,y1:y+RH[r.mode]});
  }
  y+=RH[r.mode];
 }
 bk.H=y+8;
 pageSvg.setAttribute('viewBox',`0 0 ${W} ${bk.H}`);page.style.aspectRatio=`${W} / ${bk.H}`;
 pageSvg.innerHTML=svg+'<g id="bkMiss"></g><g id="bkStars"></g>';
 $('#pgDots').innerHTML=bk.pages.map((_,i)=>`<i class="${i<bk.page?'done':i===bk.page?'on':''}"></i>`).join('');
 $('#bkNext').hidden=true;$('#bkCheck').hidden=false;{const p=bk.page+1,n=bk.pages.length;bkSay(()=>n>1?t('pageOf',p,n):'')}
 bk.checked=false;bp.clear();bp.fit();
}
function checkPage(){
 cancelAuto();
 if(!bp.strokes.length){bkSay(()=>t('writeLines'));sfx.soft();return}
 if(bk.done)return;/* the last page is already finishing */
 const groups=groupInk();bk.checked=true;
 let got=0,ms='',st='';
 bk.cells.forEach((c,i)=>{const r=grade(groups[i],c.g,c.mode!=='trace');got+=r.n;
  if(c.mode==='trace'||!groups[i].length)ms+=r.missed.filter((_,j)=>j%3===0).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.8"/>`).join('');
  ms+=r.outside.filter((_,j)=>j%4===0).map(p=>`<circle class="out" cx="${p[0]}" cy="${p[1]}" r="2"/>`).join('');
  st+=`<text class="cst s${r.n}" x="${(c.g.x0+c.g.x1)/2}" y="${c.y0+(c.mode==='free'?50:0)+9}">${'★'.repeat(r.n)+'☆'.repeat(3-r.n)}</text>`});
 $('#bkMiss').innerHTML=ms;$('#bkStars').innerHTML=st;
 const max=bk.cells.length*3,ratio=got/max;bk.results[bk.page]={got,max};
 const n=ratio>=.85?3:ratio>=.6?2:ratio>=.35?1:0,pi=Math.floor(Math.random()*4),msg=praise(n,pi);
 bkSay(()=>t('pageStars',praise(n,pi),got,max));
 if(n>=2){sfx.win(n);burst(page,n===3?120:50)}else sfx.soft();
 say(msg);
 const last=bk.page===bk.pages.length-1;
 if(last){bk.done=true;setTimeout(finish,n>=2?1300:700)}else{$('#bkNext').hidden=false;$('#bkNext').classList.add('nudge')}
}
function finish(){
 const got=bk.results.reduce((a,r)=>a+(r?r.got:0),0),max=bk.pages.reduce((a,p,i)=>a+(bk.results[i]?bk.results[i].max:0),0)||1,ratio=got/max;
 const tier=ratio>=.85?3:ratio>=.65?2:ratio>=.4?1:0;
 bk.done=false;
 if(tier>(medals[bk.ch.id]||0)){medals[bk.ch.id]=tier;saveMedals();noteUnlocks()}
 const bm=$('#bigMedal');bm.setAttribute('class','bigmedal '+MEDAL[tier]);
 $('#medTitle').textContent=tier?t('medalTitle',tier):t('keepGoing');
 $('#medSum').textContent=t('youGot',got,max);
 openSheet('#medalSheet');
 if(tier){sfx.fanfare();setTimeout(()=>{confetti(tier===3?220:110,innerWidth/2,innerHeight*.35)},150);say(t('wonMedal',tier))}else{sfx.soft();say(t('goodWork'))}
}
function syncLevel(){const lv=levelNow(),lk=!unl('ch-free');$$('#lv button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.l===lv);b.classList.toggle('locked',b.dataset.l==='free'&&lk)})}
$('#cards').addEventListener('click',e=>{const b=e.target.closest('.card');if(b){sfx.tap();startChallenge(b.dataset.id)}});
$('#lv').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!bk)return;if(b.classList.contains('locked')){toast(hint(item('ch-free')));return}S.level=b.dataset.l;saveS();sfx.tap();startChallenge(bk.ch.id)});
$('#bkBack').onclick=()=>{cancelAuto();bk=null;$('#book').hidden=true;$('#chList').hidden=false;renderCards()};
$('#bkUndo').onclick=()=>{cancelAuto();if(bk)bk.checked=false;bp.undo();$('#bkMiss').innerHTML='';$('#bkStars').innerHTML=''};
$('#bkClear').onclick=()=>{cancelAuto();if(bk)bk.checked=false;bp.clear();$('#bkMiss').innerHTML='';$('#bkStars').innerHTML=''};
$('#bkCheck').onclick=checkPage;
$('#bkNext').onclick=()=>{$('#bkNext').classList.remove('nudge');bk.page++;renderPage();sfx.tap()};
$('#medAgain').onclick=()=>{const id=bk&&bk.ch.id;closeSheet($('#medalSheet'));id&&startChallenge(id)};
$('#medDone').addEventListener('click',()=>$('#bkBack').click());

/* ---------- Kids: treasures ---------- */
const STK=[...Object.keys(G.upper),...Object.keys(G.lower),...Object.keys(G.digits)];
function tileArt(r){
 if(r.k==='pen'){const c=r.v==='rainbow'?'url(#rbw)':r.col||'var(--pen)';
  return`<svg class="ta" viewBox="0 0 60 40"><path d="M7 29c7-22 14-22 18-6s11 17 16-2 9-13 12-9" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>${r.v==='glitter'?'<g fill="#fff"><circle cx="17" cy="15" r="1.6"/><circle cx="33" cy="31" r="1.4"/><circle cx="47" cy="17" r="1.6"/></g>':''}</svg>`}
 if(r.k==='buddy'){const b=r.v||(S.kid==='girl'?'bunny':'robot');return`<svg class="ta" viewBox="0 0 120 120">${buddyArt(b)}</svg>`}
 if(r.k==='dress'){const b=buddyOf();return`<svg class="ta" viewBox="0 0 120 120">${buddyArt(b)}${dressSvg(b,[r.v])}</svg>`}
 if(r.k==='scene')return`<span class="ta sc" data-sc="${r.v||(S.kid==='girl'?'girl':'boy')}"></span>`;
 return`<span class="ta em">${r.em}</span>`}
function tile(r,st){
 const ok=has(r,st),on=ok&&r.k!=='ch'&&(r.k==='dress'?dressOn(r.slot)===r.v:eq(r.k)===r.v),[h,w]=r.need?r.need(st):[1,1];
 return`<button class="tile${ok?'':' locked'}" data-id="${r.id}"${ok&&r.k!=='ch'?` aria-pressed="${on}"`:''} aria-label="${esc(rName(r))}${ok?'':t('locked')}">${tileArt(r)}<span class="tn">${esc(rName(r))}</span>`
  +(ok?'':`<span class="pg"><i style="width:${Math.min(100,h/w*100)}%"></i></span><svg class="lk"><use href="#i-lock"/></svg>`)+'</button>'}
function renderTreasure(){
 const st=stats(),b=buddyOf(),got=STK.filter(c=>stars[c]===3).length;
 let h=`<div class="me"><svg viewBox="0 0 120 120">${buddyArt(b)}${dressSvg(b,dressNow())}</svg><div><b>${st.tot}</b> <svg class="ic"><use href="#i-star"/></svg><br><b>${got}</b> / ${STK.length} 🌟</div></div>`;
 h+=`<section><h2><span aria-hidden="true">🌟</span> ${t('stickers')} <small>${t('xOfY',got,STK.length)}</small></h2><div class="stk">`
  +STK.map(c=>{const g=stars[c]===3,[e,w]=stk(c);return`<button class="sk${g?' got':''}" data-c="${c}" aria-label="${esc(g?`${c}: ${w}`:t('notWon',c))}"><span class="e">${g?e:''}</span><b>${c}</b></button>`}).join('')+'</div></section>';
 for(const kd of RW.kinds)h+=`<section><h2><span aria-hidden="true">${kd.icon}</span> ${esc(de()?de().kinds[kd.k]:kd.title)}</h2><div class="tiles">${RW.items.filter(r=>r.k===kd.k).map(r=>tile(r,st)).join('')}</div></section>`;
 $('#tr').innerHTML=h}
$('#tr').addEventListener('click',e=>{
 const sk=e.target.closest('.sk');
 if(sk){const c=sk.dataset.c;sfx.tap();
  if(stars[c]===3){const w=stk(c)[1];say(c in G.digits?`${c}. ${w}!`:t('isFor',c,w));sk.classList.remove('wig');void sk.offsetWidth;sk.classList.add('wig')}
  else{/* go and practise that one */set=c in G.digits?'digits':c in G.lower?'lower':'upper';$$('#setSeg button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===set));
   cur=c;const ready=kidsReady;location.hash='kids';if(ready)choose(c,true)}
  return}
 const t=e.target.closest('.tile');if(!t)return;const r=item(t.dataset.id),st=stats();sfx.tap();
 if(!has(r,st)){toast(hint(r,st));return}
 if(r.k==='ch'){toast(t('isOpen',rName(r)));return}
 if(r.k==='dress'){S.dress=Object.assign({},S.dress);S.dress[r.slot]=dressOn(r.slot)===r.v?'':r.v}else S[r.k]=r.v;
 saveS();apply();renderTreasure();
 if(r.k==='fx')confetti(140,innerWidth/2,innerHeight*.4);else say(rName(r));
});
$('#unGo').onclick=()=>{closeSheet($('#unlockSheet'));location.hash='treasure'};

/* ---------- Grown-ups ---------- */
const paper=$('#paper'),lines=$('#lines'),mc=document.createElement('canvas').getContext('2d');
let ageo={x:0,y:0,w:1000,h:600};
const ap=pad($('#ink2'),()=>ageo,4);
/* sentence list in the current language; the last option is the person's own text */
function fillPhrases(){const sel=$('#phrase'),i=sel.selectedIndex,own=i>=0&&i===sel.options.length-1,ps=t('phrases');
 sel.innerHTML=ps.map(p=>`<option>${esc(p)}</option>`).join('')+`<option value="">${esc(t('ownOpt'))}</option>`;
 sel.selectedIndex=own?ps.length:Math.max(0,Math.min(i,ps.length-1));
 if(!$('#own').dataset.edited)$('#own').value=t('ownDefault')}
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
 lines.innerHTML=g;ageo={x:0,y:0,w:1000,h:1000*H/W};ap.fit();
}
const relayout=()=>{const f=$('#font').value;document.fonts.load(`40px "${f}"`).then(layout,layout)};
$('#font').onchange=relayout;$('#phrase').onchange=()=>{ap.clear();relayout()};$('#own').oninput=()=>{$('#own').dataset.edited=1;layout()};
$('#undo2').onclick=()=>ap.undo();$('#clear2').onclick=()=>ap.clear();
const pro=new ResizeObserver(()=>layout());pro.observe(paper);

/* ---------- progress link and QR code ----------
   p-{look}{labels}{rating}{62 star digits}-{medal digits}; older 36-digit links still load. */
const encode=()=>'p-'+(S.kid==='girl'?'g':S.kid==='boy'?'b':'n')+(S.labels==='text'?'t':'i')+S.rating[0]+ALL.map(c=>stars[c]||0).join('')+'-'+CH.map(c=>medals[c.id]||0).join('');
const decode=h=>{const m=/^p-([gbn])([it])([gns]?)([0-3]{36}|[0-3]{62})(?:-([0-3]{1,20}))?$/.exec(h);if(!m)return null;
 const st={};ALL.forEach((c,i)=>{const v=+(m[4][i]||0);if(v)st[c]=v});const md={};(m[5]||'').split('').forEach((v,i)=>{if(CH[i]&&+v)md[CH[i].id]=+v});
 return{kid:{g:'girl',b:'boy',n:null}[m[1]],labels:m[2]==='t'?'text':'icons',rating:{g:'gentle',n:'normal',s:'strict'}[m[3]]||S.rating,stars:st,medals:md}};
const summary=(st,md)=>{const v=Object.values(st),done=v.filter(x=>x===3).length,tot=v.reduce((a,b)=>a+b,0),mc=Object.values(md||{}).filter(Boolean).length;
 return(tot?t('sumStars',tot,ALL.length*3,done,ALL.length):t('noStars'))+(mc?t('sumMedals',mc):'')};
const linkFor=()=>location.href.split('#')[0]+'#'+encode();
function refreshProgress(){
 const url=linkFor();$('#link').value=url;$('#progSum').textContent=summary(stars,medals);
 const q=$('#qr');
 if(window.qrcode){try{const g=qrcode(0,'M');g.addData(url);g.make();q.innerHTML=g.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){q.textContent=t('qrNone')}}
 else q.textContent=t('qrNet');
}

/* ---------- sheets and settings ---------- */
let lastFocus=null;
function openSheet(id){lastFocus=document.activeElement;const s=$(id);s.hidden=false;s.querySelector('.panel').focus()}
function closeSheet(s){s.hidden=true;$('#resetAsk').hidden=true;$('#resetBtn').hidden=false;lastFocus&&lastFocus.focus&&lastFocus.focus();flushUnlocks(400)}
$$('.sheet').forEach(s=>{s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-close]'))closeSheet(s)})});
addEventListener('keydown',e=>{if(e.key==='Escape'){const s=$$('.sheet').find(x=>!x.hidden);s&&closeSheet(s)}});
function syncOpts(){$$('.opt').forEach(o=>{const k=o.dataset.set;o.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',S[k]===b.dataset.v))})}
$$('.opt').forEach(o=>o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S[o.dataset.set]=b.dataset.v;saveS();apply();syncOpts();refreshProgress();sfx.tap();if(document.body.dataset.view==='kidpick'&&S.kid)show();if(document.body.dataset.view==='treasure')renderTreasure()}));
function openSettings(){syncOpts();refreshProgress();$('#kidName').value=S.name;if(navigator.share)$('#shareLink').hidden=false;openSheet('#settings')}
$('#setBtn').onclick=openSettings;
$('#kidName').oninput=e=>{S.name=e.target.value.slice(0,16);saveS();if(!bk&&document.body.dataset.view==='challenges')renderCards()};
$('#copyLink').onclick=async()=>{const i=$('#link');try{await navigator.clipboard.writeText(i.value);$('#copyTxt').textContent=t('copied')}catch(e){i.select();$('#copyTxt').textContent=t('copySel')}setTimeout(()=>$('#copyTxt').textContent=t('copyLink'),2200)};
$('#shareLink').onclick=()=>{navigator.share({title:t('shareTitle'),url:$('#link').value}).catch(()=>{})};
$('#resetBtn').onclick=()=>{$('#resetAsk').hidden=false;$('#resetBtn').hidden=true};
$('#resetNo').onclick=()=>{$('#resetAsk').hidden=true;$('#resetBtn').hidden=false};
$('#resetYes').onclick=()=>{stars={};medals={};saveStars();saveMedals();seen={};save('wa-seen',seen);unlockQ=[];renderKeys();renderCards();refreshProgress();apply();$('#resetAsk').hidden=true;$('#resetBtn').hidden=false};

let pending=null;
$('#impYes').onclick=()=>{if(pending){stars=pending.stars;medals=pending.medals;saveStars();saveMedals();markSeen();if(pending.kid)S.kid=pending.kid;S.labels=pending.labels;S.rating=pending.rating;saveS();renderKeys();apply()}pending=null;closeSheet($('#importSheet'));location.hash='kids'};

/* ---------- fullscreen ---------- */
const onLang=[];/* run after every language change */
const fsEl=root,fsReq=fsEl.requestFullscreen||fsEl.webkitRequestFullscreen,fsExit=document.exitFullscreen||document.webkitExitFullscreen;
const isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
if(fsReq){$('#fsBtn').hidden=false;
 $('#fsBtn').onclick=()=>{try{const p=isFs()?fsExit.call(document):fsReq.call(fsEl);p&&p.catch&&p.catch(()=>{})}catch(e){}};
 const sync=()=>{$('#fsBtn use').setAttribute('href',isFs()?'#i-shrink':'#i-full');$('#fsBtn').setAttribute('aria-label',isFs()?t('leaveFs'):t('fullscreen'))};
 document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);onLang.push(sync)}

/* ---------- language switch: static text carries data-t (text), data-ta (aria-label) or data-tp (placeholder) ---------- */
let langNow=null;
function applyLang(){if(langNow===S.lang)return;const first=langNow===null;langNow=S.lang;root.lang=S.lang;
 $$('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));$$('[data-ta]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.ta)));$$('[data-tp]').forEach(e=>e.placeholder=t(e.dataset.tp));
 fillPhrases();onLang.forEach(f=>f());if(first)return;
 fbText.textContent=fbFn();$('#bkFb').textContent=bkFn();if(!after.hidden)$('#nextChar').setAttribute('aria-label',t('nextAria',nextOf(cur)));
 if(kidsReady)renderKeys();if(!bk)renderCards();if(document.body.dataset.view==='treasure')renderTreasure();if(document.body.dataset.view==='grown-ups')relayout();
 if(window.speechSynthesis)speechSynthesis.cancel()}

/* ---------- views ---------- */
function apply(){applyLang();root.dataset.labels=S.labels;const v=document.body.dataset.view;
 const kidView=(v==='kids'||v==='challenges'||v==='treasure')&&S.kid;
 if(kidView)root.dataset.kid=S.kid;else delete root.dataset.kid;
 applyRewards(kidView);
 if(v==='grown-ups')root.dataset.mocha='';else delete root.dataset.mocha;
 const m=$('meta[name=theme-color]');m&&m.setAttribute('content',v==='grown-ups'?'#11111b':{girl:'#d9468a',boy:'#1769d1'}[root.dataset.kid]||'#1f3a93');
 $$('.mode a').forEach(a=>a.setAttribute('aria-current',a.dataset.m===v?'page':'false'));
 if(kidsReady)requestAnimationFrame(()=>kp.redraw());if(bk)requestAnimationFrame(()=>bp.redraw())}
function show(){
 let h=location.hash.slice(1);
 if(h.startsWith('p-')){pending=decode(h);try{history.replaceState(null,'',location.href.split('#')[0]+'#home')}catch(e){}h='home';
  if(pending){$('#impSum').textContent=summary(pending.stars,pending.medals);setTimeout(()=>openSheet('#importSheet'))}}
 const kidsView=h==='kids'||h==='challenges'||h==='treasure';
 const v=kidsView?(S.kid?h:'kidpick'):h==='grown-ups'?'grown-ups':'home';
 document.body.dataset.view=v;if(v==='kidpick')syncOpts();
 $$('main.view').forEach(m=>m.hidden=m.id!=='v-'+v);
 apply();
 if(v==='kids'&&!kidsReady){kidsReady=true;renderKeys();choose(cur,false)}
 if(v==='challenges'&&!bk){$('#book').hidden=true;$('#chList').hidden=false;renderCards()}
 if(v==='treasure')renderTreasure();
 if(v==='grown-ups')relayout();
 scrollTo(0,0);
}
$('#homeBtn').onclick=()=>{location.hash='home'};
addEventListener('hashchange',show);
(document.fonts?document.fonts.ready:Promise.resolve()).then(show,show);
}
