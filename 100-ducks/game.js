'use strict';
/* 100 Ducks. Five of six games a day, 20 ducks each. Everyone gets the same show on the same date. */
const app=document.getElementById('app'),live=document.getElementById('live'),LINK='https://thejimbros.github.io/paparazzi/100-ducks/';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const shuf=(l,r)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/ł/g,'l').replace(/&/g,'and').replace(/^the /,'').replace(/[^a-z0-9]+/g,'');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,250):ms));
const plural=(n,w)=>n+' '+w+(n===1?'':'s');

/* the date on the player's own clock; day 1 is 25 December 2026 */
const FIRST=Date.UTC(2026,11,25);
const today=()=>{const d=new Date();return Math.max(1,Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-FIRST)/864e5)+1)};

let mem={days:{},mute:false};
try{const m=JSON.parse(localStorage.getItem('100ducks.v1'));if(m&&m.days)mem=m}catch(e){}
const save=()=>{try{localStorage.setItem('100ducks.v1',JSON.stringify(mem))}catch(e){}};
const sum=l=>l.reduce((a,b)=>a+b,0);
function stats(){const t=today(),full=Object.keys(mem.days).map(Number).filter(d=>mem.days[d].length===5),s=full.map(d=>sum(mem.days[d]));
  let k=mem.days[t]&&mem.days[t].length===5?t:t-1,streak=0;while(full.includes(k)){streak++;k--}
  return{n:full.length,best:Math.max(0,...s),avg:s.length?Math.round(sum(s)/s.length):0,streak,life:sum(Object.values(mem.days).map(sum))}}

/* ---------- what's on today ---------- */
const GAMES={
  doors:['Sitting Ducks','Spread your ducks over the trapdoors. Wrong doors open. One door has to stay empty.'],
  stones:['Stepping Stones','Ten quick picks, ten seconds each. Every right stone gets two ducks across.'],
  tide:['High Tide','Put your ducks as close to the number as you can. The further off you are, the more get wet.'],
  row:['Ducks in a Row','Tap the five in the right order.'],
  goose:['Duck, Duck, Goose','Find the ten ducks hiding here. Tap a goose and it scares two ducks off. Stop whenever you like.'],
  name:['Fly South','Name as many as you can in 45 seconds. Each one flies two ducks home. Ten gets them all there.']};
const KEYS=Object.keys(GAMES),yr=v=>v<0?-v+' BC':v<1000?'AD '+v:String(v);
const kg=v=>v<1?Math.round(v*1000)+' g':v>=1000?+(v/1000).toPrecision(3)+' tonnes':+v.toPrecision(3)+' kg';
const FACT={
  film:['Which film came out first?','Put these films in order, oldest first',yr,'y'],tv:['Which show started first?','Put these shows in order, oldest first',yr,'y'],
  game:['Which game came out first?','Put these games in order, oldest first',yr,'y'],brand:['Which brand is older?','Put these brands in order, oldest first',yr,'b'],
  person:['Who was born first?','Put these people in order, born earliest first',yr,'p'],weight:['Which weighs more?','Put these animals in order, lightest first',kg,'w'],
  people:['Which country has more people?','Put these countries in order, fewest people first',v=>v>=1e9?+(v/1e9).toFixed(2)+' billion':+(v/1e6).toFixed(v<1e7?1:0)+' million','r'],
  area:['Which country is bigger?','Put these countries in order, smallest first',v=>Math.round(v).toLocaleString('en')+' km²','r']};
const facts={};for(const k in BANK.facts)facts[k]=BANK.facts[k].split(';').map(x=>{const i=x.lastIndexOf(':');return{n:x.slice(0,i),v:+x.slice(i+1)}});
/* walk through a shuffled list so nothing repeats until all of it has been used */
const turn=(list,key,i)=>{const c=Math.floor(i/list.length);return shuf(list,rng(hash(key+c)))[i%list.length]};
const gapOf=(k,a,b)=>/[yb p]/.test(k)?Math.abs(a-b):Math.max(a,b)/Math.min(a,b);
const LADDER={y:[18,15,12,10,8,7,6,5,4,3],b:[60,45,35,28,22,18,14,11,8,6],p:[90,70,50,40,30,24,18,14,10,7],r:[7,5.5,4.5,3.8,3.2,2.7,2.3,2,1.7,1.5],w:[60,40,25,16,12,9,7,5,4,3]};
function pairs(theme,seed){const r=rng(hash(seed)),L=facts[theme],k=FACT[theme][3],used=new Set(),out=[];
  for(const g of LADDER[k]){for(let t=0;t<400;t++){const a=L[Math.floor(r()*L.length)];if(used.has(a.n))continue;
    const c=L.filter(b=>{if(used.has(b.n)||b===a)return false;const d=gapOf(k,a.v,b.v);return d>=g&&d<=g*(k==='r'||k==='w'?1.8:2)});if(!c.length)continue;
    const b=c[Math.floor(r()*c.length)];used.add(a.n);used.add(b.n);out.push(r()<.5?[a,b]:[b,a]);break}}
  return out}
function five(theme,seed){const r=rng(hash(seed)),L=facts[theme],k=FACT[theme][3],g={y:4,b:12,p:20,r:1.6,w:3.2}[k];
  for(let t=0;t<5000;t++){const p=shuf(L,r).slice(0,5),s=p.slice().sort((a,b)=>a.v-b.v);if(s.every((x,i)=>!i||gapOf(k,x.v,s[i-1].v)>=g))return p}}
function showFor(d){
  const r=rng(hash('show'+d)),rest=turn(KEYS,'rest',d-1),games=shuf(KEYS.filter(k=>k!==rest),r),T=Object.keys(FACT),a=turn(T,'theme',d-1),b=T[(T.indexOf(a)+3+d%3)%T.length];
  const q=s=>{const p=s.split('|');return{q:p[0],right:p[1],opts:shuf(p.slice(1),r)}},t=s=>{const p=s.split('|');return{q:p[0],v:+p[1],lo:+p[2],hi:+p[3],u:p[4]||''}};
  const g=turn(BANK.goose,'goose',d-1).split('|'),n=turn(BANK.name,'name',d-1).split('|'),ducks=shuf(g[1].split(';'),r).slice(0,10),geese=shuf(g[2].split(';'),r).slice(0,6);
  return{games,doors:[0,1].map(i=>q(turn(BANK.quiz,'quiz',2*(d-1)+i))),tide:[0,1].map(i=>t(turn(BANK.tide,'tide',2*(d-1)+i))),
    stones:{theme:a,p:pairs(a,'stones'+d)},row:{theme:b,p:five(b,'row'+d)},goose:{q:g[0],cards:shuf([...ducks.map(n=>({n,duck:true})),...geese.map(n=>({n}))],r)},name:{q:n[0],list:n[1].split(';').map(x=>x.split('='))}}}

/* ---------- little pieces ---------- */
const HATS=[[100,'<path d="M21 4l7-13 6 13Z" fill="#cf3a24" stroke="#0e323b" stroke-width="2"/>'],[250,'<path d="M20 4v-9l4 4 3.500-6 3.500 6 4-4v9Z" fill="#ffb300" stroke="#0e323b" stroke-width="2"/>'],[500,'<path d="M17 4h20M21 3v-12h12V3Z" fill="#0e323b" stroke="#0e323b" stroke-width="2.500"/>'],[1000,'<path d="M16 4c6-14 16-14 22 0-8 2-14 2-22 0Z" fill="#1d7a3c" stroke="#0e323b" stroke-width="2"/>'],[2000,'<path d="M15 2c4-10 20-10 24 0-4-3-7 2-12 2s-8-5-12-2Z" fill="#7b2d8b" stroke="#0e323b" stroke-width="2"/>']];
const duck=(w=30,hat='',id='duck')=>`<svg class="duck" width="${w}" height="${Math.round(w*.86)}" viewBox="0 0 42 36" aria-hidden="true"><use href="#${id}"/>${hat}</svg>`;
const host='<svg class="host" viewBox="0 0 190 180" aria-hidden="true"><use href="#host"/></svg>';
let ac;function noise(f,g,len=.13){if(mem.mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),b=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime;
  o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+len);b.type='bandpass';b.frequency.value=1100;b.Q.value=2.5;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.16,t+.02);v.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(b);b.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+len+.02)}catch(e){}}
const quack=()=>noise(420,260),honk=()=>noise(230,150,.28),splash=()=>noise(140,60,.22);
const tell=s=>{live.textContent='';setTimeout(()=>live.textContent=s,40)};

let flock;
function makeFlock(el){
  el.className='flock';el.innerHTML=`<svg class="bg" viewBox="0 0 400 118" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V44H0Z" fill="#d6f3fb"/><path d="M0 66H132l10 10v42H0Z" fill="#c98f4e"/><path d="M0 66H132l10 10H0Z" fill="#e9b872"/><path d="M268 118c0-40 14-58 40-62s60-2 92-6v68Z" fill="#69bd63"/></svg><span class="n l"></span><span class="n r"></span>`;
  const H=()=>el.clientHeight/118,spot=(z,i)=>z==='wait'?[2.5+(i%7)*3.9+(i/7|0)*1.6,(46-(i/7|0)*13)*H()]:z==='home'?[91-(i%7)*3.7-(i/7|0)*1.2,(50-(i/7|0)*15)*H()]:[37+(i*7.3%25),(6+(i*11%30))*H()];
  const d=Array.from({length:20},(_,i)=>{const e=document.createElement('div');e.className='d';e.innerHTML=duck(30);el.append(e);return{e,z:'wait'}});
  const put=()=>{const c={wait:0,home:0,lost:0};d.forEach(k=>{const p=spot(k.z,c[k.z]++);k.e.style.left=p[0]+'%';k.e.style.bottom=p[1]+'px';k.e.style.zIndex=100-Math.round(p[1]);k.e.classList.toggle('lost',k.z==='lost');k.e.style.animationDelay=-(d.indexOf(k)*.23)+'s'});
    el.querySelector('.l').textContent=c.wait?c.wait+' waiting':'All gone';el.querySelector('.r').textContent=c.home+' home'};
  put();
  const f={move(z,n){let m=n;for(let i=d.length-1;i>=0&&m;i--)if(d[i].z==='wait'){d[i].z=z;m--}put();if(n)z==='home'?quack():splash()},back(n){for(const k of d)if(n&&k.z==='home'){k.z='lost';n--}for(let i=d.length-1;i>=0&&n;i--)if(d[i].z==='wait'){d[i].z='lost';n--}put();honk()},home:()=>d.filter(k=>k.z==='home').length,rest(){const n=d.filter(k=>k.z==='wait').length;f.move('lost',n)}};
  return f}

/* ---------- screens ---------- */
let show,day,stop=()=>{};
const clear=()=>{stop();stop=()=>{}};
const bar5=i=>`<div class="top"><b class="fat" style="font-size:22px">100 Ducks</b><span class="sp"></span><span class="pips" role="img" aria-label="Game ${i+1} of 5">${[0,1,2,3,4].map(k=>`<i class="${k<i?'on':k===i?'now':''}"></i>`).join('')}</span><button class="ico" id="snd" aria-label="Sound" aria-pressed="${!mem.mute}">${sndIcon()}</button></div>`;
const sndIcon=()=>`<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#0e323b" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v6h4l6 5V5l-6 5Z" fill="#0e323b"/>${mem.mute?'<path d="M18 10l5 6M23 10l-5 6"/>':'<path d="M18 9.500c2 2 2 5 0 7M21 7c3.500 3.500 3.500 8.500 0 12"/>'}</svg>`;
function sound(){const b=document.getElementById('snd');if(b)b.onclick=()=>{mem.mute=!mem.mute;save();b.innerHTML=sndIcon();b.setAttribute('aria-pressed',!mem.mute);if(!mem.mute)quack()}}
const crowd=(n,seed,area)=>{const r=rng(hash(seed)),out=[];for(let i=0;i<n;i++){const y=area[1]+(area[3]-area[1])*Math.sqrt(r()),x=area[0]+(area[2]-area[0])*r(),h=HATS.filter(q=>area[4]>=q[0]);
  out.push([y,`<div class="d" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;z-index:${Math.round(y)};animation-delay:-${(r()*2.6).toFixed(2)}s">${duck(Math.round(24+y*.24),h.length&&r()<.34?h[Math.floor(r()*h.length)][1]:'')}</div>`])}return out.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')};

function home(){
  clear();day=today();show=showFor(day);const s=stats(),got=mem.days[day]||[],done=got.length===5;
  app.innerHTML=`<div class="home"><h1><span>100</span> Ducks</h1><p class="say">Five quick games about what you know. How many ducks can you get home?</p>
    <button class="go" id="play">${done?'See today’s result':got.length?'Carry on with game '+(got.length+1):'Start today’s show'}</button>
    ${s.n?`<div class="stats"><div><b>${s.streak}</b>day streak</div><div><b>${s.best}</b>best</div><div><b>${s.avg}</b>average</div><div><b>${s.life}</b>in your pond</div></div>`:''}
    <div class="pond" aria-hidden="true"><svg class="land" viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M0 104c70-26 130-30 200-16s140 8 200-10v222H0Z" fill="#69bd63"/><path d="M0 142c80-18 140-10 210-14s130-10 190 4v168H0Z" fill="#17849a"/><path d="M0 238c90-14 150 8 230 0s120-10 170-4v66H0Z" fill="#126f83"/></svg>${host}<div class="rip"></div>${crowd(100,'home',[-1,46,95,88,0])}</div>
    <section class="under"><h2>On today’s show</h2><ul>${show.games.map(g=>`<li><b>${GAMES[g][0]}.</b> ${GAMES[g][1]}</li>`).join('')}</ul></section></div>`;
  document.getElementById('play').onclick=()=>done?end():intro(got.length);scrollTo(0,0)}

function intro(i){
  clear();const g=show.games[i];
  app.innerHTML=bar5(i)+`<section class="panel intro">${host}<h2 tabindex="-1">${GAMES[g][0]}</h2><p>${GAMES[g][1]}</p><button class="go" id="go">Let’s go</button></section>`;
  sound();app.querySelector('.host').classList.add('talk');honk();scrollTo(0,0);
  const b=document.getElementById('go');b.focus({preventScroll:true});b.onclick=()=>play(i)}

function play(i){
  clear();const g=show.games[i];app.innerHTML=bar5(i)+'<div id="fl"></div><section class="panel" id="p"></section>';sound();flock=makeFlock(document.getElementById('fl'));scrollTo(0,0);
  RUN[g](document.getElementById('p'),show[g],note=>finish(i,note))}

function finish(i,note){
  clear();flock.rest();const n=flock.home(),g=show.games[i],days=mem.days[day]||[];if(days.length===i){mem.days[day]=[...days,n];save()}
  const p=document.getElementById('p'),line=n===20?'All 20 made it':n>=14?'Nice flying':n>=8?'Could be worse':n?'A few made it':'Nobody made it';
  const box=document.createElement('div');box.className='res';box.innerHTML=`<div class="fat">${n} of 20 home</div><p>${line}. ${note||''}</p><div class="btns"><button class="go" id="nx">${i<4?'Next: '+GAMES[show.games[i+1]][0]:'See your score'}</button></div>`;
  const f=p.querySelector('.foot');f?f.replaceWith(box):p.append(box);tell(`${n} of 20 ducks home`);
  const b=document.getElementById('nx');b.onclick=()=>i<4?intro(i+1):end();b.focus({preventScroll:true});box.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}

const RUN={
  doors(p,qs,done){let k=0;
    const ask=()=>{const q=qs[k],n=[0,0,0,0];let busy=false;
      p.innerHTML=`<h2 class="q" style="font-family:inherit">${esc(q.q)}</h2><div class="doors">${q.opts.map((o,j)=>`<div class="door"><div class="lid"><strong>${esc(o)}</strong><div class="on"></div><div class="c"><button data-j="${j}" data-a="-1" aria-label="Take one off ${esc(o)}">−</button><button data-j="${j}" data-a="1" aria-label="Put one on ${esc(o)}">+</button><button data-j="${j}" data-a="9" aria-label="Put the rest on ${esc(o)}">All</button></div></div></div>`).join('')}</div><div class="foot"><p class="msg" id="m"></p><button class="go" id="ok">Open the doors</button></div>`;
      const ds=[...p.querySelectorAll('.door')],m=p.querySelector('#m'),ok=p.querySelector('#ok');
      const draw=()=>{const left=10-sum(n),full=n.filter(Boolean).length;ds.forEach((d,j)=>{const on=d.querySelector('.on'),w=n[j]>6?20:26;if(on.childElementCount!==n[j]||on.dataset.w!=w){on.innerHTML=Array.from({length:n[j]},()=>duck(w)).join('');on.dataset.w=w}
          const b=d.querySelectorAll('button'),shut=!n[j]&&full>=3;b[0].disabled=!n[j];b[1].disabled=b[2].disabled=!left||shut});
        m.textContent=left?plural(left,'duck')+' to place'+(full>=3?'. The last door stays empty.':''):'Ready when you are.';ok.disabled=!!left};
      draw();p.querySelectorAll('.c button').forEach(b=>b.onclick=()=>{if(busy)return;const j=+b.dataset.j,a=+b.dataset.a;n[j]+=a===9?10-sum(n):a;draw()});
      ok.onclick=async()=>{busy=true;ok.disabled=true;p.querySelectorAll('.c button').forEach(b=>b.disabled=true);m.textContent='…';const r=q.opts.indexOf(q.right);
        for(const j of shuf([0,1,2,3].filter(j=>j!==r),Math.random).sort((a,b)=>n[a]-n[b])){await wait(520);ds[j].classList.add('open');splash();if(n[j])flock.move('lost',n[j])}
        await wait(650);ds[r].classList.add('win');if(n[r])flock.move('home',n[r]);m.textContent=q.right+'. '+(n[r]?plural(n[r],'duck')+' safe.':'No ducks on that one.');tell(m.textContent);await wait(500);
        if(++k<qs.length){ok.textContent='Next question';ok.disabled=false;ok.onclick=ask;ok.focus({preventScroll:true})}else done('')}};
    ask()},

  stones(p,s,done){const F=FACT[s.theme],big=/[rw]/.test(F[3]),res=[];let t0,tm;
    const ask=()=>{const k=res.length,[a,b]=s.p[k],win=(a.v>b.v)===big?0:1;
      p.innerHTML=`<div class="steps" aria-hidden="true">${s.p.map((_,j)=>`<i class="${res[j]===true?'y':res[j]===false?'n':''}"></i>`).join('')}</div><h2 class="q" style="font-family:inherit">${F[0]}</h2><div class="bar"><i></i></div><div class="two">${[a,b].map(x=>`<button class="opt">${esc(x.n)}</button>`).join('')}</div><div class="foot"><p class="msg" id="m">Pair ${k+1} of ${s.p.length}</p></div>`;
      const bar=p.querySelector('.bar i'),o=[...p.querySelectorAll('.opt')];t0=Date.now();tm=setInterval(()=>{const l=1-(Date.now()-t0)/1e4;bar.style.width=Math.max(0,l*100)+'%';if(l<=0)pick(-1)},100);stop=()=>clearInterval(tm);
      const pick=async j=>{if(res.length>k)return;clearInterval(tm);const ok=j===win;res.push(ok);[a,b].forEach((x,i)=>{o[i].disabled=true;o[i].classList.add(i===win?'yes':'no');o[i].insertAdjacentHTML('beforeend',`<small>${F[2](x.v)}</small>`)});
        flock.move(ok?'home':'lost',2);const m=p.querySelector('#m');m.textContent=ok?'Right. Two ducks across.':j<0?'Too slow. Two in the water.':'Wrong stone. Two in the water.';tell(m.textContent);
        p.querySelectorAll('.steps i')[k].className=ok?'y':'n';await wait(ok?1250:1900);if(!p.isConnected)return;res.length<s.p.length?ask():done(`You got ${res.filter(Boolean).length} of ${s.p.length} right.`)};
      o.forEach((x,j)=>x.onclick=()=>pick(j))};
    ask()},

  tide(p,qs,done){let k=0;
    const ask=()=>{const q=qs[k],st=q.v%1||q.hi-q.lo<20&&/billion/.test(q.u)?.1:1,f=v=>q.u||q.hi<1200||q.hi>2100?(+v).toLocaleString('en',{maximumFractionDigits:1}):String(v),u=q.u?` <small>${esc(q.u)}</small>`:'',pc=v=>(v-q.lo)/(q.hi-q.lo)*100,edge=v=>Math.max(5,Math.min(95,pc(v)));let v,z=rng(hash(q.q));do v=Math.round((q.lo+(q.hi-q.lo)*(.1+.8*z()))/st)*st;while(Math.abs(v-q.v)<(q.hi-q.lo)*.15);
      p.innerHTML=`<h2 class="q" style="font-family:inherit">${esc(q.q)}</h2><div class="tide"><div class="big" id="v"></div><div class="beach" style="margin-top:12px"><div class="sea"></div><div class="me">${duck(46)}</div></div><input type="range" id="r" min="${q.lo}" max="${q.hi}" step="${st}" value="${v}" aria-label="${esc(q.q)}"><div class="nudge"><button class="plain" data-n="-1" aria-label="A little less">−</button><span class="hint">${f(q.lo)} to ${f(q.hi)}</span><button class="plain" data-n="1" aria-label="A little more">+</button></div></div><div class="foot"><p class="msg" id="m">Ten ducks on this one.</p><button class="go" id="ok">Lock it in</button></div>`;
      const r=p.querySelector('#r'),me=p.querySelector('.me'),ok=p.querySelector('#ok'),m=p.querySelector('#m');const draw=()=>{v=+r.value;p.querySelector('#v').innerHTML=f(+v.toFixed(1))+u;me.style.left=edge(v)+'%';r.setAttribute('aria-valuetext',f(+v.toFixed(1))+' '+q.u)};draw();r.oninput=draw;
      p.querySelectorAll('.nudge button').forEach(b=>b.onclick=()=>{r.value=v+st*+b.dataset.n;draw()});
      ok.onclick=async()=>{ok.disabled=r.disabled=true;p.querySelectorAll('.nudge button').forEach(b=>b.disabled=true);const e=Math.abs(v-q.v)/(q.hi-q.lo),n=Math.round(v===q.v?10:Math.max(0,Math.min(10,10*(.36-e)/.35))),sea=p.querySelector('.sea'),a=edge(Math.min(v,q.v)),b=edge(Math.max(v,q.v));
        await wait(300);p.querySelector('.beach').insertAdjacentHTML('beforeend',`<div class="flag ${q.v>(q.lo+q.hi)/2?'left':''}" style="left:${edge(q.v)}%"></div>`);sea.style.left=edge(q.v)+'%';sea.offsetWidth;sea.style.left=a+'%';sea.style.width=(b-a)+'%';await wait(900);
        flock.move('home',n);if(n<10)flock.move('lost',10-n);m.textContent=(v===q.v?'Spot on: ':'It’s ')+f(q.v)+(q.u?' '+q.u:'')+'. '+plural(n,'duck')+' stayed dry.';tell(m.textContent);await wait(500);
        if(++k<qs.length){ok.textContent='Next question';ok.disabled=false;ok.onclick=ask;ok.focus({preventScroll:true})}else done(`The last answer was ${f(q.v)}${q.u?' '+esc(q.u):''}.`)}};
    ask()},

  row(p,s,done){const F=FACT[s.theme],pick=[];
    p.innerHTML=`<h2 class="q" style="font-family:inherit">${F[1]}</h2><p class="hint">Every pair in the right order saves two ducks. Tap again to undo.</p><div class="list">${s.p.map((x,j)=>`<button class="opt" data-j="${j}"><i></i><span>${esc(x.n)}</span></button>`).join('')}</div><div class="foot"><p class="msg" id="m"></p><button class="go" id="ok" disabled>That’s my order</button></div>`;
    const o=[...p.querySelectorAll('.opt')],ok=p.querySelector('#ok'),draw=()=>{o.forEach((b,j)=>{const at=pick.indexOf(j);b.querySelector('i').textContent=at<0?'':at+1;b.classList.toggle('on',at>=0);b.setAttribute('aria-label',s.p[j].n+(at<0?'':', number '+(at+1)))});ok.disabled=pick.length<5};
    o.forEach((b,j)=>b.onclick=()=>{const at=pick.indexOf(j);at<0?pick.push(j):pick.splice(at,1);if(pick.length===4&&at<0){pick.push([0,1,2,3,4].find(q=>!pick.includes(q)))}draw()});draw();
    ok.onclick=async()=>{ok.disabled=true;const v=pick.map(j=>s.p[j].v),sorted=s.p.slice().sort((a,b)=>a.v-b.v);let good=0;for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(v[i]<v[j])good++;
      p.querySelector('.list').innerHTML=sorted.map((x,i)=>{const mine=pick.indexOf(s.p.indexOf(x));return`<div class="opt ${mine===i?'yes':'no'}"><i>${i+1}</i><span>${esc(x.n)}</span><small>${F[2](x.v)}${mine===i?'':`<br>you said ${mine+1}`}</small></div>`}).join('');
      p.querySelector('.hint').textContent='The right order.';await wait(400);for(let i=0;i<good;i++){flock.move('home',2);await wait(130)}await wait(300);done(`${good} of the 10 pairs were the right way round.`)}},

  goose(p,g,done){let found=0,bad=0,over=false;
    p.innerHTML=`<h2 class="q" style="font-family:inherit">${esc(g.q)}</h2><p class="hint">Ten ducks, six geese.</p><div class="grid" lang="en">${g.cards.map(c=>`<button class="opt">${esc(c.n)}</button>`).join('')}</div><div class="foot"><p class="msg" id="m">0 of 10 found</p><button class="go" id="ok">I’m done</button></div>`;
    const o=[...p.querySelectorAll('.opt')],m=p.querySelector('#m');
    const fin=async()=>{if(over)return;over=true;o.forEach((b,j)=>{if(!b.disabled){b.disabled=true;b.classList.add(g.cards[j].duck?'d1':'g1','late');b.insertAdjacentHTML('afterbegin',duck(26,'',g.cards[j].duck?'duck':'goose'))}});await wait(500);done(`${found} ducks found, ${plural(bad,'goose').replace('gooses','geese')} disturbed.`)};
    o.forEach((b,j)=>b.onclick=()=>{if(over||b.disabled)return;b.disabled=true;const d=g.cards[j].duck;b.classList.add(d?'d1':'g1');b.insertAdjacentHTML('afterbegin',duck(26,'',d?'duck':'goose'));
      if(d){found++;flock.move('home',2)}else{bad++;flock.back(2)}m.textContent=(d?'':'Honk! ')+found+' of 10 found';tell(g.cards[j].n+(d?', duck':', goose'));if(found===10)fin()});
    p.querySelector('#ok').onclick=fin},

  name(p,g,done){const said=new Set(),ix=new Map();g.list.forEach((e,i)=>e.forEach(n=>ix.set(norm(n),i)));let over=false,n=0;
    p.innerHTML=`<div style="display:flex;gap:14px;align-items:start;justify-content:space-between"><h2 class="q" style="font-family:inherit">${esc(g.q)}</h2><span class="clock" id="c">45</span></div><div class="bar"><i></i></div><form class="say1"><input id="t" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="${esc(g.q)}" placeholder="Type one, press Enter"><button class="plain">Add</button></form><ul class="said"></ul><div class="foot"><p class="msg" id="m">The clock starts when you type.</p><button class="go" id="ok">I’m done</button></div>`;
    const t=p.querySelector('#t'),m=p.querySelector('#m'),c=p.querySelector('#c'),bar=p.querySelector('.bar i'),ul=p.querySelector('.said');let t0=0,tm;t.focus({preventScroll:true});
    const start=()=>{if(t0||over)return;t0=Date.now();m.textContent='';tm=setInterval(()=>{const l=45-(Date.now()-t0)/1000;c.textContent=Math.max(0,Math.ceil(l));bar.style.width=Math.max(0,l/45*100)+'%';if(l<=0){if(t.value.trim())add();fin()}},100);stop=()=>clearInterval(tm)};
    const fin=()=>{if(over)return;over=true;clearInterval(tm);t.disabled=true;p.querySelector('.say1').remove();const miss=shuf(g.list.filter((_,i)=>!said.has(i)),Math.random).slice(0,6);if(miss.length)ul.insertAdjacentHTML('beforeend',miss.map(x=>`<li class="miss">${esc(x[0])}</li>`).join(''));done(`You named ${n}.${miss.length?' The grey ones are a few you could have had.':''}`)};
    const add=()=>{const v=t.value.trim();if(!v||over)return;const i=find(norm(v),ix);
      if(i<0){m.textContent=`“${v.slice(0,40)}” isn’t on the list.`;t.select();return}t.value='';
      if(said.has(i)){m.textContent='You’ve said that one.';return}said.add(i);n++;ul.insertAdjacentHTML('beforeend',`<li>${esc(g.list[i][0])}</li>`);m.textContent=n<10?`${10-n} to go`:'';flock.move('home',2);if(n===10)fin()};
    t.oninput=start;p.querySelector('form').onsubmit=e=>{e.preventDefault();start();add();if(!over)t.focus({preventScroll:true})};p.querySelector('#ok').onclick=fin}};

/* spelling help: exact, then without a plural s, then one or two slips if only one answer is that close */
function find(k,ix){if(!k)return-1;if(ix.has(k))return ix.get(k);if(k.endsWith('s')&&ix.has(k.slice(0,-1)))return ix.get(k.slice(0,-1));if(ix.has(k+'s'))return ix.get(k+'s');
  if(k.length<5)return-1;const max=k.length<8?1:2;let best=9,at=-1,tie=false;for(const[n,i]of ix){if(Math.abs(n.length-k.length)>max||n.length<5)continue;const d=dist(k,n);if(d<=max){if(d<best){best=d;at=i;tie=false}else if(d===best&&i!==at)tie=true}}return tie?-1:at}
function dist(a,b){let p=null,q=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const r=[i];for(let j=1;j<=b.length;j++){r[j]=Math.min(q[j]+1,r[j-1]+1,q[j-1]+(a[i-1]!==b[j-1]));if(p&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])r[j]=Math.min(r[j],p[j-2]+1)}p=q;q=r}return q[b.length]}

function end(){
  clear();const s=mem.days[day],n=sum(s),st=stats(),next=HATS.find(h=>st.life<h[0]),line=n===100?'Every single duck made it home.':n>=80?'ducks made it home. Show-off.':n>=60?'ducks made it home. Strong flock.':n>=40?'ducks made it home.':n>=20?'ducks made it home. The rest are swimming.':'ducks made it home. Tomorrow’s another pond.';
  app.innerHTML=`<div class="top"><b class="fat" style="font-size:22px">100 Ducks</b><span class="sp"></span><span>Day ${day}</span></div><section class="panel end"><div class="fat num">${n}</div><p class="fat ln">${line}</p><ul class="rows">${show.games.map((g,i)=>`<li>${GAMES[g][0]}<span><i style="width:${s[i]*5}%"></i></span><em>${s[i]}/20</em></li>`).join('')}</ul>
    <div class="btns"><button class="go" id="sh">Challenge a friend</button><button class="plain" id="cp">Copy result</button></div><p class="hint" id="m" role="status" style="min-height:1.5em"></p>
    <div class="stats"><div><b>${st.streak}</b>day streak</div><div><b>${st.best}</b>best</div><div><b>${st.avg}</b>average</div></div></section>
    <div class="mypond"><div class="cap">${plural(st.life,'duck')} in your pond${next?`. New hat at ${next[0]}.`:''}</div><div aria-hidden="true">${crowd(Math.min(120,st.life),'pond'+day,[0,22,93,84,st.life])}</div></div>
    <p style="text-align:center;font-weight:700;margin:18px 0 6px;color:#fff;background:var(--deep);border-radius:14px;padding:12px">Next show in <span id="cd"></span></p><div class="btns"><button class="plain" id="hm">Back to the front</button></div>`;
  scrollTo(0,0);const m=document.getElementById('m'),text=`I got ${n} of 100 ducks home (day ${day}).\n${show.games.map((g,i)=>`${s[i]>=14?'🟡':s[i]>=7?'🟠':'🔵'} ${GAMES[g][0]} ${s[i]}/20`).join('\n')}\nBeat me: ${LINK}`;
  const copy=async()=>{try{await navigator.clipboard.writeText(text);m.textContent='Copied. Paste it to a friend.'}catch(e){const a=document.createElement('textarea');a.value=text;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();m.textContent=ok?'Copied. Paste it to a friend.':'Copying is blocked in this browser.'}};
  document.getElementById('cp').onclick=copy;document.getElementById('sh').onclick=async()=>{if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text})}catch(e){if(e.name!=='AbortError')copy()}}else copy()};
  document.getElementById('hm').onclick=home;
  const cd=()=>{const d=new Date(),x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d,h=x/36e5|0,q=Math.ceil(x%36e5/6e4);document.getElementById('cd').textContent=(h?plural(h,'hour')+' ':'')+plural(q,'minute');if(today()!==day)home()};cd();const t=setInterval(cd,2e4);stop=()=>clearInterval(t)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==day&&(!mem.days[day]||mem.days[day].length===5||!document.getElementById('p')))home()});
home();
