/* All of Paparazzi's artwork, drawn as SVG strings. Used by index.html. */
self.PAP_ART = (() => {
const INK='#1a0609',RED='#c4122f',DEEP='#8f0a20',SUN='#ffe100',GOLD='#f2b400',CREAM='#fffdf6',BONE='#e3d8ca',PLUM='#5b1740',GREY='#8d7f7c';
// base, shade, lips
const SKIN=[['#f7d0b3','#e2a987','#c23a4b'],['#ebb891','#cc8f66','#b8323f'],['#cd9062','#a96d43','#a42a3a'],['#9c6540','#7a4829','#8f2434'],['#704530','#53301f','#8a2636']];
const HAIR=[['#21130f','#4b2f27'],['#4b2718','#7a4529'],['#8c3517','#bd5a2c'],['#c98d33','#ecc173'],['#b9b2ae','#e2ddd9']];
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const L=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const star=(x,y,R,r,n)=>{let p='';for(let i=0;i<n*2;i++){const a=Math.PI*i/n-Math.PI/2,q=i%2?r:R*(i%4?.72:1);p+=(x+Math.cos(a)*q).toFixed(1)+','+(y+Math.sin(a)*q).toFixed(1)+' '}return p};
const burst=(x,y,R,d)=>`<g class="burst" style="animation-delay:${d}s"><circle cx="${x}" cy="${y}" r="${R*.55}" fill="#fff" opacity=".6"/><polygon points="${star(x,y,R,R*.2,8)}" fill="#fff"/></g>`;

/* ---------- heads: origin is the middle of the face, about 76 wide and 95 tall ---------- */
const FACE='M-36,-14C-38,-54 38,-54 36,-14C36,10 31,29 18,42C10,50 5,52 0,52C-5,52 -10,50 -18,42C-31,29 -36,10 -36,-14Z';
function hair(style,[h,g]){
  const sleek='M-37,-2C-46,-62 46,-62 37,-2C35,-22 22,-36 0,-37C-22,-36 -35,-22 -37,-2Z';
  const curls=(a,f)=>a.map(p=>C(p[0],p[1],p[2],f)).join('');
  switch(style){
    case 'waves':return[P('M-34,-34C-20,-66 30,-68 42,-28C54,-2 40,18 54,46C66,72 60,104 38,122C28,112 -28,112 -40,122C-62,104 -66,72 -54,46C-42,20 -54,-4 -40,-26Z',h)+L('M48,10C44,30 60,52 54,80M-48,12C-46,32 -60,52 -54,82M44,60C52,80 46,98 38,108M-44,62C-52,80 -48,98 -40,108',g,2.6),
      P('M-13,-44C2,-20 26,-14 35,14C52,-22 34,-64 -2,-60C-38,-60 -52,-22 -36,14C-36,-12 -26,-30 -13,-44Z',h)+L('M-6,-50C10,-32 32,-26 38,-4M4,-54C22,-46 36,-34 41,-16M-20,-48C-34,-36 -40,-20 -39,-4',g,2.2)];
    case 'bun':return[C(0,-62,19,h)+L('M-11,-68C-4,-76 8,-74 12,-66M-10,-58C0,-52 8,-54 13,-60',g,2.2),P(sleek,h)+L('M-28,-26C-20,-40 -8,-46 -2,-49M28,-26C20,-40 8,-46 2,-49M-14,-36C-10,-43 -4,-47 0,-49',g,2)];
    case 'afro':return[curls([[0,-34,44],[-34,-26,28],[34,-26,28],[-46,-4,23],[46,-4,23],[-42,18,18],[42,18,18],[-20,-58,24],[20,-58,24]],h),P(sleek,h)+curls([[-28,-28,9],[-14,-36,10],[2,-38,10],[17,-35,10],[30,-26,9]],h)+L('M-36,-44q6,-8 14,-8M8,-68q9,-1 14,6M36,-30q8,2 10,10M-54,-10q-3,8 1,14',g,2.4)];
    case 'bob':return[P('M-42,-16C-50,-68 50,-68 42,-16C46,6 50,24 50,42C40,54 26,50 20,40H-20C-26,50 -40,54 -50,42C-50,24 -46,6 -42,-16Z',h),
      P('M-36,24C-46,-10 -50,-60 0,-61C50,-60 46,-10 36,24C36,4 36,-8 31,-19C12,-13 -14,-13 -31,-19C-36,-8 -36,4 -36,24Z',h)+L('M-20,-52C-26,-42 -28,-32 -28,-22M-6,-55C-10,-44 -10,-32 -10,-19M10,-55C10,-44 10,-32 9,-18M24,-50C28,-42 28,-32 27,-21M42,-8C44,10 46,24 45,36M-42,-8C-44,10 -46,24 -45,36',g,2)];
    case 'braids':return[[-46,-38,-30,30,38,46].map((x,i)=>L(`M${x*.72},-30C${x*1.1},0 ${x*1.12},50 ${x*1.06},${112-i%2*10}`,i%2?h:g,9)).join('')+[-42,-34,34,42].map(x=>L(`M${x*.8},-34C${x*1.1},0 ${x*1.1},56 ${x},108`,h,8)).join(''),
      P(sleek,h)+L('M0,-50V-38M-9,-49C-14,-44 -17,-38 -18,-33M9,-49C14,-44 17,-38 18,-33M-19,-44C-26,-38 -30,-28 -32,-20M19,-44C26,-38 30,-28 32,-20',g,2.4)];
    case 'quiff':return['',P('M-37,2C-44,-30 -36,-48 -22,-52C-6,-74 42,-70 41,-36C42,-22 39,-8 37,2C35,-12 33,-22 28,-28C10,-22 -12,-24 -27,-31C-33,-22 -35,-10 -37,2Z',h)+L('M-20,-44C-4,-60 22,-62 34,-48M-14,-38C4,-50 22,-52 35,-38M-2,-32C12,-38 24,-40 33,-32',g,2.4)];
    case 'slick':return['',P('M-37,4C-46,-62 46,-62 37,4C36,-18 24,-34 4,-39C-20,-38 -35,-20 -37,4Z',h)+L('M-28,-24C-22,-42 -6,-50 6,-52M-18,-32C-10,-44 4,-49 16,-49M30,-20C28,-34 20,-44 10,-48',g,2)];
    case 'curls':return['',P(sleek,h)+curls([[-31,-28,12],[-23,-43,14],[-7,-52,15],[11,-53,15],[26,-43,14],[33,-28,12],[-13,-37,10],[5,-39,10],[20,-35,10]],h)+L('M-27,-46q6,-7 13,-3M-4,-58q8,-5 14,1M18,-48q8,-1 10,7M-10,-41q6,-4 11,1',g,2.4)];
    case 'buzz':return['',P(sleek,h,'opacity=".86"')];
    case 'cap':return[P('M-36,-8C-40,8 -38,18 -33,24L33,24C38,18 40,8 36,-8Z',h),P('M-39,-13C-44,-64 44,-64 39,-13C14,-22 -14,-22 -39,-13Z',RED)+L('M0,-52V-20',DEEP,2)+P('M-40,-16C-14,-30 14,-30 40,-16C46,-6 44,-2 38,-3C14,-15 -14,-15 -38,-3C-44,-2 -46,-6 -40,-16Z',DEEP)+`<polygon points="${star(0,-37,8,3.6,5)}" fill="${SUN}"/>`];
    case 'beanie':return[P('M-36,-8C-42,14 -40,26 -34,32L34,32C40,26 42,14 36,-8Z',h),P('M-38,-20C-42,-70 42,-70 38,-20Z',PLUM)+P('M-41,-30C-14,-38 14,-38 41,-30L40,-12C14,-20 -14,-20 -40,-12Z','#7c2659')+L('M-26,-32V-16M-13,-34V-18M0,-35V-19M13,-34V-18M26,-32V-16',PLUM,2.4)];
  }
}
function head(o){
  const [b,s,lip]=SKIN[o.sk],H=HAIR[o.hc],[back,front]=hair(o.hair,H),f=o.fem,e=o.mood||'smile';
  const brow=H[0]===HAIR[4][0]?'#8b8480':H[0]===HAIR[3][0]?'#8a5a1e':'#21130f';
  const lift=e==='raised'?-6:e==='wow'?-5:0;
  const eye=(m)=>`<g transform="scale(${m} 1)">${e==='deadpan'
    ?P('M7,1C12,-3 20,-3 26,0C21,6 12,6 7,1Z','#fff')+C(17*1,1.5,4,'#3b2015')+P('M6,1C11,-7 21,-7 27,0C20,-1 12,-1 6,1Z',s)+L('M6,1C12,-1 20,-1 27,0',INK,2.2)
    :P('M7,2C11,-7 21,-8 27,-1C22,7 12,7 7,2Z','#fff')+C(17,-.5,5.2,'#4a2817')+C(17,-.5,2.6,'#120605')+C(m>0?19:15,-2.6,1.5,'#fff')+L(f?'M6,2C11,-8 21,-9 28,-2L31,-5':'M7,1C11,-7 21,-8 27,-1',INK,f?2.8:2)}
    ${L(f?`M7,${-13+(m>0?lift:lift*.3)}C14,${-19+(m>0?lift:lift*.3)} 23,${-19+(m>0?lift:lift*.3)} 30,${-12+(m>0?lift:lift*.3)}`:`M6,${-12+(m>0?lift:0)}C13,${-17+(m>0?lift:0)} 22,${-17+(m>0?lift:0)} 30,${-11+(m>0?lift:0)}`,brow,f?2.8:4.2)}</g>`;
  const mouth={smile:P('M-15,25C-6,28 6,28 15,25C12,38 6,41 0,41C-6,41 -12,38 -15,25Z','#5a1019')+P('M-13,26C-6,28.5 6,28.5 13,26C11,31.5 6,33 0,33C-6,33 -11,31.5 -13,26Z','#fff')+L('M-16,24.5C-7,28 7,28 16,24.5',f?lip:s,f?3.4:2)+(f?L('M-10,38C-4,42.5 4,42.5 10,38',lip,3.4):''),
    soft:f?P('M-13,30C-8,26 -3,25 0,27C3,25 8,26 14,28C8,38 -6,39 -13,30Z',lip)+L('M-12,30C-4,31 6,31 13,28.5','#7d1626',1.6):L('M-12,30C-4,33 6,33 13,28',"#7a2f2a",2.8),
    deadpan:L('M-11,32H11','#7a2f2a',3)+L('M-5,37C-2,38 2,38 5,37',s,2),
    raised:L('M-11,31C-3,30 5,31 12,28','#7a2f2a',3)+L('M-4,37C0,38 4,37 6,36',s,2),
    wow:P('M-9,30C-9,22 9,22 9,30C9,41 -9,41 -9,30Z','#5a1019')+P('M-6,37C-3,33 3,33 6,37C3,40 -3,40 -6,37Z','#c04a55')+(f?L('M-9,30C-9,22 9,22 9,30C9,41 -9,41 -9,30Z',lip,2.6):'')}[e];
  const shades=o.shades?P('M-33,-9C-24,-12 -10,-11 -3,-7C-2,8 -10,15 -19,14C-29,13 -33,4 -33,-9Z',INK)+P('M33,-9C24,-12 10,-11 3,-7C2,8 10,15 19,14C29,13 33,4 33,-9Z',INK)+L('M-5,-7C-2,-9 2,-9 5,-7M-32,-8L-37,-6M32,-8L37,-6',INK,3)+L('M-27,-3L-19,-6M-26,3L-15,-3M10,-3L18,-6M11,3L22,-3','#fff',2.2,'opacity=".55"'):'';
  const specs=o.specs?`<g fill="#fff" fill-opacity=".18" stroke="${INK}" stroke-width="3"><rect x="-31" y="-11" width="27" height="22" rx="9"/><rect x="4" y="-11" width="27" height="22" rx="9"/></g>`+L('M-4,-2C-2,-4 2,-4 4,-2M-31,-3L-37,-5M31,-3L37,-5',INK,3):'';
  const beard=o.beard?P('M-36,0C-35,22 -29,34 -18,44C-8,54 8,54 18,44C29,34 35,22 36,0C32,14 26,20 16,20C8,17 -8,17 -16,20C-26,20 -32,14 -36,0Z',H[0],`opacity="${o.beard}"`):'';
  const face=C(-36,0,7,s)+C(36,0,7,s)+(f&&o.earr?`<g fill="${o.earr}">${C(-37,12,3.4,o.earr)}${C(37,12,3.4,o.earr)}<path d="M-37,15L-33,30H-41ZM37,15L41,30H33Z"/></g>`:'')
   +P(FACE,b)+P('M36,-14C36,10 31,29 18,42C10,50 5,52 0,52C18,38 24,14 24,-12C24,-26 20,-38 14,-42C28,-40 36,-28 36,-14Z',s,'opacity=".38"')
   +(f?`<g fill="#e0555f" opacity=".22"><ellipse cx="-22" cy="16" rx="9" ry="6"/><ellipse cx="22" cy="16" rx="9" ry="6"/></g>`:'')+beard
   +L(f?'M4,2C5,9 6,13 3,16C0,18 -3,17 -5,16':'M5,0C6,8 9,13 5,17C1,19 -4,18 -6,16',s,2.4)+mouth+(o.shades?'':eye(-1)+eye(1))+shades+specs;
  return{back,front:face+front,b,s};
}
const neck=(b,s)=>P('M-15,34V66C-15,76 15,76 15,66V34Z',b)+P('M-15,38C-6,56 8,56 15,40V52C6,62 -8,60 -15,50Z',s,'opacity=".7"');

/* ---------- hands ---------- */
// open palm, wrist at 0,0, fingers up, about 40 wide and 84 tall
const palm=(b,s)=>L('M-13,-38L-20,-68',b,10)+L('M-4,-42L-6,-78',b,10.4)+L('M6,-41L9,-73',b,10)+L('M14,-36L22,-60',b,8.6)
  +P('M-13,4C-18,-8 -20,-24 -18,-40C-8,-46 12,-46 18.5,-37C20,-22 17,-8 12,4Z',b)+L('M-12,-14C-24,-20 -30,-30 -34,-44',b,10.4)
  +L('M-9,-44L-11,-54M1,-45L1,-56M10,-42L13,-52M-13,-10C-6,-16 -4,-24 -6,-34M-11,-33C-2,-28 8,-28 15,-32',s,1.8,'opacity=".75"');
// closed hand round something upright, middle of the grip at 0,0
const grip=(b,s,m=1)=>`<g transform="scale(${m} 1)">${[-14,-4.5,5,14].map((y,i)=>L(`M-13,${y+2}C-4,${y-2} 6,${y-1} 13,${y+(i==3?0:1)}`,s,11.4)+L(`M-13,${y+1}C-4,${y-3} 6,${y-2} 13,${y}`,b,9.4)).join('')}${L('M-14,16C-20,4 -18,-10 -6,-20',b,11)}${L('M-12,-14C-10,-17 -8,-19 -5,-21',s,1.6,'opacity=".6"')}</g>`;
const sleeve=(d,c,w,edge)=>L(d,edge||INK,w+5,'opacity=".28"')+L(d,c,w);

/* ---------- the cast that pops up ---------- */
const torso=(w,c,y=0)=>P(`M-20,${66+y}C-40,${80+y} ${-w+22},${80+y} ${-w},${106+y}C${-w-8},150 ${-w-2},220 ${-w+4},290H${w-4}C${w+2},220 ${w+8},150 ${w},${106+y}C${w-22},${80+y} 40,${80+y} 20,${66+y}Z`,c);
const suit=(w,c,lap,shirt,extra)=>torso(w,c)+P('M-21,64C-10,78 10,78 21,64L30,78L2,190L-2,190L-30,78Z',shirt)+extra+P('M-22,62L-40,80L-52,112L-34,118L-40,130L-1,206L-2,186Z',lap)+P('M22,62L40,80L52,112L34,118L40,130L1,206L2,186Z',lap)+L('M0,204V290',INK,2,'opacity=".4"');
const who=(r,opt={})=>{const pick=a=>a[r()*a.length|0],fem=opt.fem??r()<.5,sk=r()*5|0;const dark=sk>2;
  return{fem,sk,hc:opt.old?4:dark?pick([0,0,1]):pick([0,1,1,2,3]),hair:opt.hair||(fem?pick(dark?['afro','braids','bun','waves','bob']:['waves','waves','bun','bob']):pick(dark?['buzz','curls','quiff']:['quiff','slick','curls'])),beard:!fem&&r()<.45?pick([.28,.9]):0,...opt}};
function cast(tier,seed){ // drawn in a 400 x 400 box, cropped at the waist
  const r=rng(hash(seed+'|'+tier)),pick=a=>a[r()*a.length|0];let o,h,body='',front='';
  if(tier===1){ // photographer, not impressed
    o=who(r,{mood:'deadpan'});o.hair=pick(['cap','cap','beanie']);h=head(o);const j=pick(['#6f7a52','#59636e',PLUM]),w=o.fem?88:102,{b,s}=h;
    body=torso(w,j)+P('M-22,64C-10,82 10,82 22,64L30,80L16,290H-16L-30,80Z',CREAM)+L('M-31,80L-17,290M31,80L17,290',INK,2.5,'opacity=".35"')+P(`M${-w+14},150H-34V190H${-w+16}ZM${w-14},150H34V190H${w-16}Z`,INK,'opacity=".16"')+neck(b,s)+L('M-26,74C-44,120 -46,150 -44,172M26,74C44,120 46,150 44,172',INK,7);
    front=sleeve(`M${-w+8},118C${-w-14},170 ${-w-8},220 -84,232C-74,232 -66,222 -60,210`,j,32)+sleeve(`M${w-8},118C${w+14},170 ${w+8},220 84,232C74,232 66,222 60,210`,j,32)
      +`<g transform="translate(0 190)"><rect x="-58" y="-34" width="116" height="74" rx="12" fill="${INK}"/><path d="M-24,-34L-17,-50H17L24,-34Z" fill="${INK}"/><rect x="-20" y="-74" width="40" height="24" rx="5" fill="#33171c"/><rect x="-15" y="-70" width="30" height="13" rx="2" fill="${CREAM}"/>${C(0,4,33,'#3b1c22')}${C(0,4,26,'#0d0304')}${C(0,4,16,'#4a2a5a')}${C(-6,-3,6,'#fff','opacity=".7"')}${C(40,-22,5,RED)}</g>`
      +`<g transform="translate(-60 196) rotate(8)">${grip(b,s)}</g><g transform="translate(60 196) rotate(-8)">${grip(b,s,-1)}</g>`;
  }else if(tier===2){ // reporter with a microphone
    o=who(r,{mood:'smile',earr:GOLD});h=head(o);const w=o.fem?86:100,{b,s}=h,c=pick([PLUM,'#1f4b52','#2b3158']);
    body=suit(w,c,INK,CREAM,o.fem?'':P('M-8,80H8L5,92L12,180L0,196L-12,180L-5,92Z',RED))+neck(b,s)+(o.fem?'':P('M-22,62L0,82L-16,94L-30,76ZM22,62L0,82L16,94L30,76Z','#fff'));
    front=sleeve(`M${-w+6},116C${-w-12},170 ${-w-8},230 ${-w},300`,c,33)+sleeve(`M${w-6},118C${w+22},176 ${w+14},232 ${w-14},236C76,232 66,206 60,178`,c,33)+L('M58,176L56,166',CREAM,29)
      +`<g transform="translate(50 138) rotate(-14)"><path d="M-7,-10L-6,54H6L7,-10Z" fill="${INK}"/><ellipse cx="0" cy="-54" rx="19" ry="22" fill="#4b3a3d"/><path d="M-19,-54H19M-17,-64H17M-17,-44H17M-9,-73V-34M0,-76V-32M9,-73V-34" stroke="#8d7f7c" stroke-width="1.6"/><path d="M-21,-32H21L17,-4H-17Z" fill="${RED}"/><polygon points="${star(0,-18,10,4.4,5)}" fill="${SUN}"/><g transform="translate(0 20)">${grip(b,s,-1)}</g></g>`;
  }else if(tier===3){ // security, arms folded
    o=who(r,{mood:'raised'});h=head(o);const w=o.fem?94:112,{b,s}=h,c='#2c1a20';
    body=torso(w,c)+P('M-24,62C-14,86 14,86 24,62L30,72C16,96 -16,96 -30,72Z','#43282f')+neck(b,s)+L('M-24,78L-4,150M24,78L4,150',SUN,6)+`<g transform="rotate(-3 0 170)"><rect x="-28" y="140" width="56" height="70" rx="5" fill="${CREAM}"/><rect x="-28" y="140" width="56" height="18" rx="5" fill="${RED}"/></g>`;
    const A=o.fem?32:38;
    front=sleeve(`M${w-6},120C${w+16},168 ${w+8},206 ${w-22},220L-40,226`,c,A)+`<g transform="translate(-58 214) rotate(-80) scale(.86)">${L('M-12,2L-14,-26',b,12)}${L('M-1,2L-1,-30',b,12)}${L('M10,2L12,-26',b,12)}</g>`
      +sleeve(`M${-w+6},120C${-w-16},170 ${-w-6},228 ${-w+26},238L34,206`,c,A)+`<g transform="translate(46 202) rotate(74)">${[-15,-5,5,15].map(x=>L(`M${x},6L${x*1.05},${-26+Math.abs(x)*.3}`,s,12)+L(`M${x},6L${x*1.05},${-27+Math.abs(x)*.3}`,b,10)).join('')}${P('M-20,14C-22,0 -18,-6 0,-6C18,-6 22,0 20,14Z',b)}</g>`;
    h.front+=L('M-39,-4C-46,-72 46,-72 39,-4',INK,6)+`<rect x="-48" y="-14" width="15" height="30" rx="7" fill="${INK}"/><rect x="33" y="-14" width="15" height="30" rx="7" fill="${INK}"/>`+L('M-42,14C-40,34 -30,42 -17,40',INK,3.4)+C(-15,39,5,INK);
  }else if(tier===4){ // magazine editor on the phone
    o=who(r,{mood:'wow',specs:1,earr:CREAM,...(r()<.4?{old:1}:{})});if(o.hair==='afro')o.hair='bun';h=head(o);const w=o.fem?86:100,{b,s}=h,c=pick([RED,CREAM]),d=c===RED?DEEP:BONE;
    body=suit(w,c,d,INK,'')+neck(b,s)+(o.fem?L('M-20,72C-12,92 12,92 20,72',GOLD,4):P('M-21,62L-2,84L-14,92L-28,76ZM21,62L2,84L14,92L28,76Z','#3b1c22'));
    front=sleeve(`M${-w+6},116C${-w-12},170 ${-w-8},230 ${-w},300`,c,33,d===BONE?INK:0)+sleeve(`M${w-6},120C${w+16},180 ${w+30},206 ${w+24},176L66,62`,c,36)+L('M66,62L62,54',INK,30)
      +`<g transform="translate(50 10) rotate(-12)"><rect x="-7" y="-44" width="15" height="72" rx="5" fill="${INK}"/>${[-18,-7,4,15].map(y=>L(`M12,${y+2}L-7,${y-2}`,s,11.4)+L(`M12,${y+1}L-7,${y-3}`,b,9.6)).join('')}${P('M6,-24C20,-22 24,10 16,38L2,40C0,30 6,20 6,8Z',b)}</g>`;
  }else{ // the superstar
    o=who(r,{mood:'smile',earr:'#fff',shades:r()<.35});if(o.fem&&o.hair==='bob')o.hair='waves';h=head(o);const {b,s}=h;
    const wave=(x,y,c,w,k)=>`<g class="wave" style="transform-origin:${x}px ${y}px">${c?sleeve(`M${x},${y}L${x+22},${y-104}`,c,w):L(`M${x},${y}L${x+18},${y-100}`,b,w)}${c?L(`M${x+22},${y-106}L${x+23},${y-113}`,CREAM,w-5):`<path d="M${x+5},${y-84}L${x+29},${y-81}" stroke="#fff" stroke-width="6"/>`}<g transform="translate(${x+(c?24:19)} ${y-(c?116:104)}) rotate(7) scale(${k})">${palm(b,s)}</g></g>`;
    if(o.fem){const g=pick([RED,'#0f6b5c',PLUM,GOLD]),gd={[RED]:DEEP,'#0f6b5c':'#0a4a40',[PLUM]:'#3b0d29',[GOLD]:'#c98a00'}[g];
      body=L('M-84,112C-96,160 -96,220 -88,300',b,27)+L('M-94,130C-104,170 -104,220 -97,300',s,4,'opacity=".6"')+P('M-20,64C-36,80 -72,82 -90,100C-88,130 -74,140 -70,170L70,170C74,140 88,130 90,100C72,82 36,80 20,64Z',b)+neck(b,s)+L('M-52,88C-36,92 -22,92 -10,96M52,88C36,92 22,92 10,96',s,2.4,'opacity=".8"')
       +P('M-74,146C-62,124 -22,122 0,142C22,122 62,124 74,146C76,186 58,214 60,300H-60C-58,214 -76,186 -74,146Z',g)+L('M-66,140L-56,84M66,140L56,84',g,7)+P('M20,132C46,122 68,130 74,146C76,186 58,214 60,300H30C34,220 48,180 20,132Z',gd,'opacity=".5"')+L('M0,143C-2,190 -10,240 -14,300M-40,150C-40,200 -34,250 -36,300',gd,2.6,'opacity=".7"')
       +`<g fill="#fff">${[[-46,170],[-20,190],[14,168],[40,196],[-34,226],[6,232],[34,250],[-10,262],[-48,256]].map(p=>`<polygon points="${star(p[0],p[1],6,1.6,4)}"/>`).join('')}</g><g fill="#fff" stroke="#b9d3da" stroke-width="1">${[-26,-18,-9,0,9,18,26].map(x=>C(x,88-Math.abs(x)*.42,x?4:5.4,'#fff')).join('')}</g>`;
      front=L('M82,114C100,150 118,176 128,196',b,28)+wave(128,196,0,24,1);
    }else{const c=pick([INK,CREAM]),l=c===INK?'#4a2c33':INK;
      body=suit(100,c,l,'#fff',`${C(0,120,3,INK)}${C(0,146,3,INK)}${C(0,172,3,INK)}`)+neck(b,s)+P('M-21,62L0,80L-20,90L-31,76ZM21,62L0,80L20,90L31,76Z','#fff')+P('M0,84L-26,72V98ZM0,84L26,72V98Z',INK)+C(0,85,6,'#3b1c22')+P('M-78,136L-50,130L-54,152L-76,156Z',RED);
      front=sleeve('M-94,116C-108,170 -106,230 -98,300',c,33,GREY)+sleeve('M92,116C110,150 124,184 132,208',c,33,GREY)+wave(132,208,c,29,1.02)}
  }
  const {back,front:hf}=h;
  return `<g transform="translate(192 112) scale(1.06)">${back}${body}${`<g class="nod">${hf}</g>`}${front}</g>`;
}

/* ---------- full figures for the red carpet, about 400 tall, feet at 0,400 ---------- */
function starlet(){const h=head({fem:1,sk:1,hc:1,hair:'waves',shades:1,mood:'smile',earr:'#fff'}),{b,s}=h;const k=(p)=>`<g transform="translate(0 30) scale(.5)">${p}</g>`;
  return k(h.back)+L('M-32,82C-42,100 -50,114 -52,124L-26,150',b,11.5)+P('M-31,146C-26,142 -18,146 -17,152C-20,158 -28,158 -31,154Z',b)
   +P('M-9,62C-16,70 -30,70 -37,78C-36,90 -30,94 -28,104L28,104C30,94 36,90 37,78C30,70 16,70 9,62Z',b)+k(neck(b,s))
   +P('M-29,96C-23,86 -8,86 0,94C8,86 23,86 29,96C30,112 21,124 19,138C28,152 33,166 34,184C38,250 50,320 66,384C108,388 136,394 150,402C70,410 -40,408 -64,398C-50,320 -38,250 -34,184C-33,166 -28,152 -19,138C-21,124 -30,112 -29,96Z',CREAM)
   +L('M-27,94L-22,72M27,94L22,72',CREAM,3.4)+P('M8,90C20,86 27,90 29,96C30,112 21,124 19,138C28,152 33,166 34,184C38,250 50,320 66,384C108,388 136,394 150,402C110,407 70,407 44,406C30,330 22,240 14,180C10,150 14,120 8,90Z','#d9ccb9','opacity=".75"')
   +L('M-18,139C-6,144 8,144 19,139',GOLD,4)+L('M-8,150C-14,230 -24,320 -34,398M4,150C6,240 6,330 2,400M-22,170C-28,250 -38,330 -48,392','#d0c2ad',2)
   +L('M34,82C42,98 50,112 57,124',b,11.5)+`<g class="wave" style="transform-origin:57px 124px">${L('M57,124L68,76',b,10)}<g transform="translate(68 74) rotate(8) scale(.43)">${palm(b,s)}</g></g>`+k(`<g class="nod">${h.front}</g>`);}
function leading(){const h=head({fem:0,sk:3,hc:0,hair:'curls',shades:1,mood:'smile',beard:.35}),{b,s}=h,k=p=>`<g transform="translate(0 30) scale(.5)">${p}</g>`,c=CREAM,d='#d9ccb9';
  return P('M-31,196L-34,384H-8L1,232L10,384H36L31,196Z',INK)+L('M-20,210L-22,380M20,210L23,380','#4a2c33',2)+P('M-35,382H-8V396C-20,402 -42,402 -50,396C-48,390 -40,388 -35,382ZM36,382H10V396C22,402 44,402 52,396C50,390 42,388 36,382Z','#3b1c22')
   +P('M-10,62C-22,72 -44,72 -52,86C-46,130 -40,170 -40,216C-20,222 20,222 40,216C40,170 46,130 52,86C44,72 22,72 10,62Z',c)+P('M26,74C40,76 48,80 52,86C46,130 40,170 40,216L18,219C24,170 34,120 26,74Z',d,'opacity=".8"')+P('M-11,62C-5,70 5,70 11,62L15,72L0,134L-15,72Z','#fff')+P('M-12,61L-21,72L-24,88L-15,91L0,144L0,132ZM12,61L21,72L24,88L15,91L0,144L0,132Z',INK)+k(neck(b,s))+P('M-11,61L0,70L-10,75L-16,68ZM11,61L0,70L10,75L16,68Z','#fff')+P('M0,72L-13,66V79ZM0,72L13,66V79Z',INK)+C(0,152,2.2,INK)+C(0,170,2.2,INK)
   +sleeve('M-47,90C-58,124 -60,150 -52,170L-34,192',c,17,GREY)+sleeve('M47,90C54,106 60,124 64,136',c,17,GREY)+`<g class="wave" style="transform-origin:64px 136px">${sleeve('M64,136L75,88',c,15,GREY)}${L('M76,85L76.5,82','#fff',12)}<g transform="translate(77 80) rotate(8) scale(.47)">${palm(b,s)}</g></g>`+k(`<g class="nod">${h.front}</g>`);}

/* ---------- photographers, side on, facing right; eye level is 0,0 ---------- */
function snapper(i,delay){
  const v=[['#59636e',2,'cap'],['#f1e8db',0,'bun'],[PLUM,3,'short'],['#6f7a52',1,'beanie'],['#b98a4a',4,'afro'],['#2b3158',1,'long']][i%6],[c,sk,hr]=v,[b,s]=SKIN[sk],H=HAIR[[0,2,0,1,0,3][i%6]][0];
  const hat={cap:P('M-38,-10C-42,-52 24,-56 28,-22L30,-16L-36,-6Z',RED)+P('M16,-26C32,-28 46,-24 50,-18L26,-15Z',DEEP),
    bun:C(-36,-28,16,H)+P('M20,-32C10,-54 -40,-50 -40,-8C-40,8 -30,16 -22,18C-26,2 -18,-14 0,-18C12,-20 18,-26 20,-32Z',H),
    short:P('M22,-32C12,-54 -40,-50 -39,-8C-38,6 -32,14 -26,18L-18,4C-16,-8 -10,-16 2,-18C14,-20 20,-26 22,-32Z',H),
    beanie:P('M-36,2C-32,10 -28,16 -22,18L-14,-6Z',H)+P('M-40,-10C-42,-58 24,-60 28,-22Z',PLUM)+P('M-42,-14L28,-28L30,-16L-40,0Z','#7c2659'),
    afro:C(-14,-28,32,H)+C(-34,-8,20,H)+C(6,-38,20,H)+C(-36,-28,20,H),
    long:P('M22,-32C12,-56 -42,-52 -42,-8C-44,30 -52,50 -44,76C-30,82 -18,72 -16,50C-14,30 -20,0 0,-16C12,-20 20,-26 22,-32Z',H)}[hr];
  const dark=c==='#f1e8db'?'#cdbfad':INK,op=c==='#f1e8db'?1:.3;
  return `<g class="bob" style="animation-delay:${-delay}s">${sleeve('M14,92C44,128 74,132 88,112L104,34',c,27)}<path d="M14,92C44,128 74,132 88,112L104,34" fill="none" stroke="${INK}" stroke-width="27" stroke-linecap="round" opacity=".28"/>
   ${P('M-20,18L-22,64L16,64L10,30Z',s)}${P('M-54,112C-54,76 -30,58 -8,54C22,54 38,72 42,104C44,160 40,240 44,420H-70C-66,300 -58,190 -54,112Z',c)}${P('M-54,112C-54,76 -30,58 -8,54C-30,80 -34,130 -34,200C-34,280 -40,360 -42,420H-70C-66,300 -58,190 -54,112Z',dark,`opacity="${op}"`)}${P('M-26,48C-10,58 8,58 20,48L24,64C8,76 -14,76 -30,64Z',dark,`opacity="${op+.25>1?1:op+.25}"`)}
   ${P('M-32,-4C-36,-44 14,-50 26,-24C29,-16 29,-8 32,-2L41,12L33,16L34,24L30,28L31,36C27,45 12,46 2,40C-8,36 -30,24 -32,-4Z',b)}${P('M-32,-4C-30,24 -8,36 2,40C12,46 27,45 31,36C14,38 -6,28 -14,6Z',s,'opacity=".55"')}<ellipse cx="-9" cy="4" rx="7" ry="10" fill="${s}"/>${hat}
   <g transform="rotate(-3 60 0)"><rect x="30" y="-24" width="50" height="44" rx="7" fill="${INK}"/><rect x="42" y="-34" width="26" height="12" rx="3" fill="${INK}"/><rect x="44" y="-64" width="30" height="30" rx="4" fill="#33171c"/><rect x="69" y="-61" width="9" height="24" rx="2" fill="#fff"/><path d="M80,-18H112V-21H136V17H112V14H80Z" fill="#33171c"/><path d="M92,-18V14M104,-18V14" stroke="${INK}" stroke-width="3"/><rect x="118" y="-21" width="5" height="38" fill="${RED}"/><path d="M34,-18H76" stroke="#6d4a51" stroke-width="2"/></g>
   ${L('M88,20C96,22 108,22 116,16',b,11)}${L('M90,27C98,29 106,28 112,24',s,8)}
   ${sleeve('M-12,96C6,130 30,150 46,146C60,140 62,90 62,52',c,30)}${L('M62,46L61,40',dark==INK?CREAM:'#cdbfad',25)}
   ${P('M50,38C46,22 50,10 58,6L74,10C78,22 76,34 72,40Z',b)}${[-12,-3,6,15].map(y=>L(`M56,${y+3}C64,${y} 70,${y} 76,${y+3}`,s,10.4)+L(`M56,${y+2}C64,${y-1} 70,${y-1} 76,${y+2}`,b,8.6)).join('')}${burst(76,-50,62,delay)}</g>`;
}

/* ---------- cars, facing left ---------- */
const wheel=(x,y,r)=>`<g transform="translate(${x} ${y})">${C(0,0,r,'#120406')}${C(0,0,r*.68,'#cfc6c2')}<g class="wheel">${C(0,0,r*.6,'#8d8380')}${[0,72,144,216,288].map(a=>`<path d="M-2.6,0L-3.6,${-r*.62}H3.6L2.6,0Z" fill="#f2eeec" transform="rotate(${a})"/>`).join('')}</g>${C(0,0,r*.16,'#5c5250')}</g>`;
const glow=`<path d="M6,74L-250,52V118Z" fill="#fff6b0" opacity=".55"/>`;
function limo(){return `<ellipse cx="330" cy="134" rx="330" ry="9" fill="#000" opacity=".4"/><g class="body">
  ${P('M6,112C-2,96 0,80 12,74C44,62 96,58 138,55L188,22C202,13 222,10 244,10H532C560,10 580,24 598,51L646,58C656,64 658,92 652,112Z','#16060a')}
  ${P('M12,74C44,62 96,58 138,55H598L646,58C650,60 652,66 653,72C500,66 200,66 20,80Z','#fff','opacity=".2"')}
  ${P('M192,28C206,20 224,17 244,17H530C552,17 566,28 580,49L166,51Z','#5a3a48')}${P('M232,17L212,51H236L256,17ZM330,17L310,51H322L342,17ZM462,17L442,51H476L496,17Z','#fff','opacity=".22"')}
  ${L('M262,17V51M354,17V51M446,17V51','#16060a',7)}${L('M262,54V106M354,54V106M446,54V106M526,54C530,70 526,80 512,92','#000',1.6,'opacity=".7"')}${L('M14,88H650','#cfc6c2',3)}${L('M194,24C208,14 226,10.500 244,10.500H532','#fff',2,'opacity=".5"')}
  <rect x="332" y="63" width="15" height="4" rx="2" fill="#cfc6c2"/><rect x="424" y="63" width="15" height="4" rx="2" fill="#cfc6c2"/>
  ${P('M4,82C6,74 14,72 28,72L24,84Z','#fff6b0')}${P('M655,74L640,72V84H656Z','#ff3b4e')}${P('M2,96H34V104H4Z','#cfc6c2')}
  ${P('M64,112A40,40 0 0 1 144,112Z','#000')}${P('M518,112A40,40 0 0 1 598,112Z','#000')}
  <path d="M356,18H444V108H356Z" fill="#3b1c22"/><path d="M360,60H440V104H360Z" fill="#f2b400" opacity=".35"/><g class="door"><path d="M356,18H444V108H356Z" fill="#16060a"/><path d="M362,21H438V50H362Z" fill="#5a3a48"/><path d="M362,88H444" stroke="#cfc6c2" stroke-width="3"/></g></g>${wheel(104,112,29)}${wheel(558,112,29)}`}
function sports(){return `<ellipse cx="205" cy="112" rx="208" ry="8" fill="#000" opacity=".4"/><g class="body">
  ${P('M8,96C2,88 2,78 12,72C46,58 92,50 134,46C166,22 200,10 240,10C284,10 316,24 346,42L392,40C402,46 408,72 402,96Z',RED)}
  ${P('M12,72C46,58 92,50 134,46C200,40 290,44 400,58C404,66 404,74 404,80C300,62 150,60 8,82Z','#fff','opacity=".2"')}${P('M8,96L6,86C100,80 300,80 404,84L402,96Z',DEEP)}
  ${P('M152,45C178,26 208,17 238,17L250,46C216,43 184,43 152,45Z','#2a0d14')}${P('M246,17C276,18 300,28 322,44L260,46Z','#2a0d14')}${P('M196,25L178,44H194L216,20Z','#fff','opacity=".3"')}
  ${P('M262,58C284,56 306,58 318,64L288,80C274,76 266,68 262,58Z','#2a0d14')}${L('M150,48C146,64 150,80 158,90M254,48C262,60 262,78 252,90',DEEP,2)}${P('M340,40L396,24L404,28L372,42Z',DEEP)}<rect x="226" y="58" width="14" height="4" rx="2" fill="${DEEP}"/>
  ${P('M16,72C30,66 44,64 56,62C48,70 34,76 18,78Z','#fff6b0')}${P('M404,60L388,58V68H405Z','#ff8a94')}${P('M4,88H40L44,94H8Z','#2a0d14')}
  ${P('M42,96A37,37 0 0 1 116,96Z','#1a0206')}${P('M290,96A38,38 0 0 1 366,96Z','#1a0206')}</g>${wheel(79,94,28)}${wheel(328,94,29)}`}

const palmTree=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">${L('M0,0C-6,-60 4,-120 14,-170',c,8)}${['M14,-170C-10,-196 -40,-192 -58,-166C-38,-176 -14,-176 14,-166Z','M14,-170C38,-196 68,-190 84,-162C64,-174 40,-176 14,-166Z','M14,-170C-6,-172 -34,-160 -42,-132C-28,-150 -8,-160 14,-164Z','M14,-170C34,-172 62,-158 68,-128C54,-148 36,-160 14,-164Z','M14,-170C8,-198 22,-218 44,-222C32,-206 24,-190 18,-168Z','M14,-170C10,-196 -8,-214 -28,-214C-12,-202 2,-190 12,-168Z'].map(d=>P(d,c)).join('')}</g>`;
return{INK,RED,DEEP,SUN,GOLD,CREAM,PLUM,hash,rng,star,burst,cast,starlet,leading,snapper,limo,sports,palmTree,head,who,neck,torso,suit,L,P,C};
})();
