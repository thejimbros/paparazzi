'use strict';
/* Wild Goose Chase. Everyone gets the same questions on the same date. A dare link carries the friend's run in the address itself. */
const $=i=>document.getElementById(i),LINK='https://thejimbros.github.io/paparazzi/goose-chase/';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,FIRST=Date.UTC(2026,11,25);
const today=()=>{const d=new Date();return Math.max(1,Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-FIRST)/864e5)+1)};
let mem={days:{},best:0,name:''};try{const m=JSON.parse(localStorage.getItem('goosechase.v1'));if(m&&m.days)mem=m}catch(e){}
const save=()=>{try{localStorage.setItem('goosechase.v1',JSON.stringify(mem))}catch(e){}};

/* ---------- questions: two names, one tap ---------- */
const yr=v=>v<0?-v+' BC':String(v),KINDS={
  film:['Which film came first?',yr,0,'y'],tv:['Which show came first?',yr,0,'y'],game:['Which game came first?',yr,0,'y'],brand:['Which brand is older?',yr,0,'b'],person:['Who was born first?',yr,0,'p'],
  weight:['Which is heavier?',v=>v<1?Math.round(v*1000)+' g':v>=1000?+(v/1000).toPrecision(3)+' t':+v.toPrecision(3)+' kg',1,'w'],people:['Which has more people?',v=>v>=1e9?+(v/1e9).toFixed(2)+'bn':+(v/1e6).toFixed(v<1e7?1:0)+'m',1,'r'],area:['Which country is bigger?',v=>Math.round(v).toLocaleString('en')+' km²',1,'r']};
const L={};for(const k in FACTS)L[k]=FACTS[k].split(';').map(x=>{const i=x.lastIndexOf(':');return{n:x.slice(0,i),v:+x.slice(i+1)}});
const far={y:[22,15,11,8,6,4],b:[70,50,35,25,16,10],p:[120,80,50,32,20,12],r:[7,5,3.8,3,2.3,1.8],w:[60,30,16,10,6,4]};
function questions(seed){
  const r=rng(hash(seed)),keys=Object.keys(KINDS),out=[];let bag=[];
  for(let leg=0;leg<30;leg++){if(!bag.length)bag=keys.slice().sort(()=>r()-.5);const k=bag.pop(),K=KINDS[k],g=far[K[3]][Math.min(5,leg/1.5|0)],ratio=/[rw]/.test(K[3]),used=new Set();
    for(let i=0;i<6;i++)for(let t=0;t<300;t++){const a=L[k][r()*L[k].length|0],b=L[k][r()*L[k].length|0];if(a===b||used.has(a.n)||used.has(b.n))continue;const d=ratio?Math.max(a.v,b.v)/Math.min(a.v,b.v):Math.abs(a.v-b.v);
      if(d<g||d>g*(ratio?2.6:2.8))continue;used.add(a.n);used.add(b.n);out.push({k,a,b,win:(a.v>b.v)===!!K[2]?0:1,first:i===0});break}}
  return out}

/* ---------- the chase itself, no drawing here ---------- */
const fresh=()=>({t:0,x:0,gap:13,push:0,streak:0,trip:0,lunge:0,right:0,dead:false,log:[0]});
function step(s,dt){
  if(s.dead)return;s.t+=dt;const p=Math.min(s.push,dt*(6+s.push*1.6));s.push-=p;const v=s.trip>0?.6:3.1;s.trip=Math.max(0,s.trip-dt);
  const l=Math.min(s.lunge,dt*5);s.lunge-=l;const goose=3.7+.044*s.t+Math.max(0,s.gap-13)*.11,go=v*dt+p;s.x+=go;s.gap=Math.min(24,s.gap+go-goose*dt-l);
  while(s.log.length<=Math.floor(s.t))s.log.push(Math.round(s.x));if(s.gap<=0){s.gap=0;s.dead=true}}
function answer(s,ok){if(ok){s.streak++;s.right++;s.push+=3.7+Math.min(10,s.streak)*.13}else{s.streak=0;s.trip=.75;s.lunge+=1.7}}

/* a dare: day, name, then metres run in each second */
const enc=(d,n,log,x)=>`#${d}.${encodeURIComponent(n||'').replace(/\./g,'%2E')}.${x.toString(36)}.${log.slice(1).map((v,i)=>Math.max(0,Math.min(35,v-log[i])).toString(36)).join('')}`;
function dec(h){const p=h.replace(/^#/,'').split('.');if(p.length!==4||!/^\d{1,5}$/.test(p[0])||!/^[0-9a-z]{1,4}$/.test(p[2])||!/^[0-9a-z]{0,600}$/.test(p[3]))return null;let n='';try{n=decodeURIComponent(p[1]).slice(0,14)}catch(e){}const log=[0];for(const c of p[3])log.push(log[log.length-1]+parseInt(c,36));return{day:+p[0],name:n||'Your friend',log,x:parseInt(p[2],36)}}
const ghostAt=(g,t)=>{const i=Math.floor(t);return i+1<g.log.length?g.log[i]+(g.log[i+1]-g.log[i])*(t-i):Math.min(g.x,g.log[g.log.length-1]+(t-g.log.length+1)*5)};

/* ---------- sound ---------- */
let ac;function snd(f,g,len,vol=.14,type='sawtooth'){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),b=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+len);b.type='bandpass';b.frequency.value=1000;b.Q.value=2;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.015);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(b);b.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+len+.02)}catch(e){}}

/* ---------- drawing ---------- */
const cv=$('c'),cx=cv.getContext('2d');let W=0,H=0,bits=[];const INK='#12303a';
function fit(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
const P=(f,fill,lw=3)=>{cx.beginPath();f();if(fill){cx.fillStyle=fill;cx.fill()}if(lw){cx.lineWidth=lw;cx.strokeStyle=INK;cx.stroke()}};
function legs(t,y,l,c){for(const o of[0,Math.PI]){const a=Math.sin(t+o)*.9;cx.beginPath();cx.moveTo(o?4:-6,y);cx.lineTo((o?4:-6)+Math.sin(a)*l,y+Math.cos(a)*l);cx.lineTo((o?4:-6)+Math.sin(a)*l+7,y+Math.cos(a)*l);cx.lineWidth=4;cx.lineCap='round';cx.strokeStyle=c;cx.stroke()}}
function duck(x,y,s,t,o){cx.save();cx.translate(x,y-Math.abs(Math.sin(t))*5*s);cx.scale(s,s);if(o.trip)cx.rotate(.5);if(o.ghost)cx.globalAlpha=.6;cx.lineJoin='round';const f=o.ghost?'#dff1f7':'#ffe14a';
  legs(t,-13,13,'#f47b20');P(()=>{cx.moveTo(-26,-34);cx.quadraticCurveTo(-30,-11,-4,-10);cx.quadraticCurveTo(24,-10,21,-32);cx.quadraticCurveTo(6,-26,-6,-31);cx.quadraticCurveTo(-18,-30,-26,-34);cx.closePath()},f);
  P(()=>cx.arc(15,-44,14,0,7),f);cx.beginPath();cx.ellipse(12,-31,9,5,.2,0,7);cx.fillStyle=f;cx.fill();P(()=>{cx.moveTo(27,-49);cx.lineTo(40,-43);cx.lineTo(27,-38);cx.closePath()},'#f47b20');
  cx.beginPath();cx.arc(20,-47,o.scared?3.6:2.8,0,7);cx.fillStyle=INK;cx.fill();const w=Math.sin(t*1.7)*(o.fast?13:5);P(()=>{cx.moveTo(-14,-28);cx.quadraticCurveTo(-10,-14-w,-26,-22-w);cx.quadraticCurveTo(-20,-30,2,-28);cx.closePath()},o.ghost?'#bfe0ea':'#f5bd00',2.500);cx.restore()}
function goose(x,y,s,t,open){cx.save();cx.translate(x,y-Math.abs(Math.sin(t))*6*s);cx.scale(s,s);cx.lineJoin='round';legs(t,-20,20,'#f47b20');
  P(()=>{cx.moveTo(-62,-62);cx.quadraticCurveTo(-54,-18,-10,-17);cx.quadraticCurveTo(26,-18,30,-46);cx.quadraticCurveTo(38,-70,58,-78);cx.arc(66,-90,15,2.1,5.900,false);cx.quadraticCurveTo(88,-78,72,-72);cx.quadraticCurveTo(52,-60,48,-40);cx.quadraticCurveTo(40,-52,10,-58);cx.quadraticCurveTo(-30,-64,-62,-62);cx.closePath()},'#fff',4);
  cx.beginPath();cx.ellipse(66,-86,13,12,0,0,7);cx.fillStyle='#fff';cx.fill();P(()=>cx.arc(66,-88,15,2.6,6.900),null,4);
  const m=4+open*13;P(()=>{cx.moveTo(79,-95);cx.lineTo(108,-91-m*.5);cx.lineTo(80,-85);cx.closePath()},'#f47b20',3);P(()=>{cx.moveTo(80,-85);cx.lineTo(104,-82+m);cx.lineTo(75,-77);cx.closePath()},'#f47b20',3);
  cx.beginPath();cx.arc(72,-91,3.400,0,7);cx.fillStyle=INK;cx.fill();cx.beginPath();cx.moveTo(62,-101);cx.lineTo(78,-95);cx.lineWidth=4;cx.lineCap='round';cx.stroke();
  const w=Math.sin(t*1.300)*26;P(()=>{cx.moveTo(8,-50);cx.quadraticCurveTo(-14,-70-w,-46,-74-w);cx.quadraticCurveTo(-34,-52-w*.4,-24,-38);cx.closePath()},'#eef4f5',4);cx.restore()}
function hill(o,h,a,c,y){cx.beginPath();cx.moveTo(0,H);for(let i=0;i<=W+20;i+=14)cx.lineTo(i,y-h*(.5+.5*Math.sin((i+o)*a)+.3*Math.sin((i+o)*a*2.300+1)));cx.lineTo(W,H);cx.closePath();cx.fillStyle=c;cx.fill()}
function draw(s,time,G,o={}){
  const near=Math.max(0,1-s.gap/9),px=Math.min(30,W*.55/20),off=s.x*px,ground=H*.83,k=Math.max(.72,Math.min(1.500,H/330)),sh=calm||s.dead||o.idle?0:near*4;cx.save();cx.clearRect(0,0,W,H);cx.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
  cx.fillStyle='#ffd24d';cx.fillRect(-9,-9,W+18,H+18);cx.beginPath();cx.arc(W*.76,H*.34,H*.12,0,7);cx.fillStyle='#fff3c4';cx.fill();hill(off*.12,H*.17,.006,'#f2a541',H*.66);hill(off*.3+400,H*.12,.009,'#76bd6c',H*.74);
  cx.fillStyle='#4a9f58';cx.fillRect(-9,H*.72,W+18,H);cx.fillStyle='#e9c28b';cx.fillRect(-9,ground-H*.05,W+18,H*.13);
  for(let i=Math.floor(off*.6/150)-1;i<(off*.6+W)/150+1;i++){const r=rng(i*77+5),x=i*150+r()*90-off*.6,h=(34+r()*26)*k;P(()=>cx.rect(x-3*k,H*.75-h*.4,6*k,h*.5),'#9a6638',2);P(()=>cx.arc(x,H*.75-h*.75,h*.46,0,7),r()<.5?'#2f8650':'#3f9b4f',2.500)}
  const dx=W*.7;for(let m=Math.floor((s.x-22)/25)*25;m<s.x+20;m+=25)if(m>0){const x=dx+(m-s.x)*px;P(()=>cx.rect(x-23,ground+H*.028,46,20),'#fff',2);cx.fillStyle=INK;cx.font='800 13px Figtree,sans-serif';cx.textAlign='center';cx.fillText(m+' m',x,ground+H*.028+15)}
  if(o.best&&!G){const x=dx+(o.best-s.x)*px;P(()=>{cx.moveTo(x,ground);cx.lineTo(x,ground-90*k)},null,4);P(()=>{cx.moveTo(x,ground-90*k);cx.lineTo(x+44*k,ground-76*k);cx.lineTo(x,ground-60*k)},'#cf3a24',2);cx.fillStyle=INK;cx.textAlign='center';cx.fillText('Your best',x,ground-98*k)}
  if(G){const gx=ghostAt(G,s.t),x=dx+(gx-s.x)*px;if(x>-60&&x<W+60){duck(x,ground-H*.03,k*.95,time*13+1,{ghost:true});cx.fillStyle=INK;cx.font='800 15px Figtree,sans-serif';cx.textAlign='center';cx.fillText(G.name,x,ground-H*.03-70*k)}}
  const gxp=dx-34*k-s.gap*px-(o.idle?0:62*k);goose(gxp,ground+H*.02,k*1.150,time*(11+near*5),o.idle?.5+.5*Math.sin(time*5):Math.max(near,s.lunge>0?1:0));
  if(!s.dead)duck(dx,ground+H*.015,k*1.100,time*(s.push>1?22:14),{trip:s.trip>.1,scared:near>.2,fast:s.push>1});
  bits=bits.filter(b=>b.l>0);for(const b of bits){cx.save();cx.globalAlpha=Math.min(1,b.l*2);cx.translate(b.x,b.y);cx.rotate(b.r);P(()=>cx.ellipse(0,0,b.s,b.s*.38,0,0,7),b.c,1.500);cx.restore()}
  cx.restore();if(near>0&&!o.idle){const g=cx.createLinearGradient(0,0,W*.6,0);g.addColorStop(0,`rgba(207,58,36,${near*.55})`);g.addColorStop(1,'rgba(207,58,36,0)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}}
const burst=(n,c,x,y,v=1)=>{for(let i=0;i<n;i++)bits.push({x,y,vx:(Math.random()-.7)*260*v,vy:-Math.random()*300*v,r:Math.random()*6,s:5+Math.random()*8,c,l:.6+Math.random()*.9})};
const fly=dt=>bits.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=420*dt;b.vx*=.98;b.r+=dt*5;b.l-=dt});

/* ---------- playing ---------- */
let raf,mode='home',S,Q,qi,G,dare=dec(location.hash),real,day,busy,lost,honkAt;
const loop=f=>{cancelAnimationFrame(raf);let t0=performance.now();const go=t=>{const dt=Math.min(4,(t-t0)/1000);t0=t;fly(Math.min(.05,dt));if(f(dt,t/1000)!==false)raf=requestAnimationFrame(go)};raf=requestAnimationFrame(go)};

function home(){
  mode='home';day=today();$('hud').hidden=$('ask').hidden=$('end').hidden=true;$('home').hidden=false;const got=mem.days[day],old=dare&&dare.day!==day;let k=got!=null?day:day-1,st=0;while(mem.days[k]!=null){st++;k--}
  $('home').innerHTML=`<h1>Wild Goose Chase</h1><p>A goose is after you. Right answers make you run. Wrong ones trip you up.</p>${dare?`<div class="dare">${esc(dare.name)} got ${dare.x} m. Can you get further?</div>`:''}
   <button class="go" id="s">${dare?'Race '+esc(dare.name):got==null?'Start running':'Practice run'}</button>${got!=null||mem.best?`<div class="st">${got!=null?`<div><b>${got} m</b>today</div>`:''}<div><b>${mem.best} m</b>best</div>${st?`<div><b>${st}</b>day streak</div>`:''}</div>`:''}`;
  $('s').onclick=()=>dare?run(dare.day,dare,!old&&got==null):run(day,null,got==null);
  fit();const s=fresh();s.gap=7;loop((dt,t)=>{s.x+=Math.min(.05,dt)*5;s.gap=Math.min(7,W/75);draw(s,t,null,{idle:true})})}

function run(d,ghost,counts){
  real=counts;G=ghost;Q=questions(counts||ghost?'day'+d:'practice'+Math.random());S=fresh();S.d=d;qi=0;lost=[];busy=true;bits=[];honkAt=3;mode='run';$('home').hidden=$('end').hidden=true;$('hud').hidden=$('ask').hidden=false;$('last').textContent='Tap the right one. Arrow keys work too.';fit();put();snd(230,150,.35,.2);setTimeout(()=>busy=false,250);
  loop((dt,t)=>{for(let l=dt;l>0;l-=.02)step(S,Math.min(.02,l));$('m').textContent=Math.floor(S.x)+' m';$('k').textContent=S.streak>2?S.streak+' in a row':'';
    if(G){const df=Math.floor(S.x)-Math.floor(ghostAt(G,S.t));$('gh').textContent=df>=0?`${df} m ahead of ${G.name}`:`${-df} m behind ${G.name}`}else $('gh').textContent='';
    if(S.t>honkAt){const n=Math.max(0,1-S.gap/12);snd(240+n*90,150,.16+n*.1,.05+n*.13);honkAt=S.t+2.200-n*1.700}
    draw(S,t,G,{best:mem.best});if(S.dead){caught(t);return false}})}
function put(){const q=Q[qi%Q.length];$('q').textContent=KINDS[q.k][0];[q.a,q.b].forEach((x,i)=>{const b=$('a'+i);b.textContent=x.n;b.className='a'})}
function tap(i){if(mode!=='run'||busy||S.dead)return;const q=Q[qi%Q.length],ok=i===q.win,f=KINDS[q.k][1];busy=true;answer(S,ok);$('a'+i).classList.add(ok?'y':'n');if(!ok){$('a'+(1-i)).classList.add('y');lost.push(q)}
  $('last').textContent=`${q.a.n} ${f(q.a.v)}, ${q.b.n} ${f(q.b.v)}`;ok?snd(420+Math.min(10,S.streak)*28,520+Math.min(10,S.streak)*28,.09,.11):(snd(160,70,.3,.2),navigator.vibrate&&navigator.vibrate(60));if(ok)burst(3,'#e9c28b',W*.66,H*.82,.5);
  setTimeout(()=>{qi++;busy=false;if(!S.dead)put()},ok?110:750)}
$('a0').onpointerdown=()=>tap(0);$('a1').onpointerdown=()=>tap(1);['a0','a1'].forEach((b,i)=>$(b).onclick=e=>{if(!e.detail)tap(i)});
addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='ArrowLeft')tap(0);if(e.key==='ArrowRight')tap(1)});

function caught(){
  mode='end';const x=Math.floor(S.x),was=mem.best;if(real)mem.days[S.d]=x;if(x>was)mem.best=x;save();burst(34,'#ffe14a',W*.7,H*.7,1.3);burst(12,'#fff',W*.66,H*.66);snd(300,120,.5,.3);setTimeout(()=>snd(260,110,.4,.25),260);if(navigator.vibrate)navigator.vibrate([80,40,140]);
  let z=0;loop((dt,t)=>{z+=dt;draw(S,t,G,{best:0});if(z>1.300&&$('end').hidden)over(x,was);return z<3})}
function over(x,was){
  $('ask').hidden=$('hud').hidden=true;$('end').hidden=false;const f=q=>KINDS[q.k][1],d=G?x-G.x:0,head=G?(d>0?`You beat ${esc(G.name)} by ${d} m`:d<0?`${esc(G.name)} beat you by ${-d} m`:`Dead level with ${esc(G.name)}`):x>was&&was?'Your best run yet':real?'Caught. That’s today’s run':'Caught';
  $('end').innerHTML=`<div class="card"><div class="fat d">${x} m</div><p class="fat" style="font-size:26px;margin:8px 0 0">${head}</p><p style="margin:8px 0 0">${S.right} right, ${lost.length} wrong, ${Math.round(S.t)} seconds.</p>
   <label class="nm">Your name <input id="nm" maxlength="14" value="${esc(mem.name)}" placeholder="for the dare" autocomplete="off"></label><div class="bt"><button class="go" id="dr">${G&&d>0?'Dare them back':'Dare a friend'}</button><button class="pl" id="ag">Practice run</button></div><p id="ms" role="status" style="min-height:1.4em;margin:10px 0 0"></p>
   ${lost.length?`<p style="font-weight:800;margin:10px 0 0;text-align:left">What tripped you up</p><ul class="miss">${lost.slice(-6).map(q=>`<li>${[q.a,q.b].map(o=>`${esc(o.n)} <b>${f(q)(o.v)}</b>`).join(' · ')}</li>`).join('')}</ul>`:''}<div class="bt"><button class="pl" id="hm">Back to the front</button></div></div>`;
  $('end').scrollTop=0;const same=real||G,url=()=>LINK+enc(S.d,mem.name,S.log,x),say=()=>`I outran the goose for ${x} m. Race my ghost: ${url()}`;
  $('nm').oninput=e=>{mem.name=e.target.value.trim();save()};$('ag').onclick=()=>run(today(),null,false);$('hm').onclick=()=>{dare=null;history.replaceState(null,'',location.pathname);home()};
  if(!same){$('dr').hidden=true;$('nm').closest('label').hidden=true}
  $('dr').onclick=async()=>{const m=$('ms');if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:say()});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(say());m.textContent='Copied. Send it to someone.'}catch(e){m.textContent=url()}}}
if(self.ResizeObserver)new ResizeObserver(fit).observe(cv);addEventListener('resize',fit);addEventListener('pagehide',()=>{if(mode==='run'&&real&&mem.days[S.d]==null){mem.days[S.d]=Math.floor(S.x);save()}});addEventListener('hashchange',()=>{const d=dec(location.hash);if(d){dare=d;if(mode!=='run')home()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='home')home()});home();
