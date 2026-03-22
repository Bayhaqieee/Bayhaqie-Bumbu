/* eslint-disable */
// @ts-nocheck
/*
 * Harimau Sumatra, dipindahkan dari pembuka bayhaqie-treasury (Rangkiang).
 * macan() menggambar, bagian() mengumpulkan bagian yang bergerak, aum() membuka mulut 0..1.
 */
const dua=h=>h+`<g transform="matrix(-1 0 0 1 .5 0)">${h}</g>`,TC={i:'#141414',k:'#f8f3e0',g:'#ffa62e',c:'#ff6d42',v:'#75709c',d:'#2b2b28'};
const acak=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
/* bayangan titik: f mengembalikan kepadatan 0..1 */
const titik=(x,y,w,h,n,f,c,r=2,s=7)=>{const R=acak(s);let d='';for(let i=0;i<n;i++){const a=x+R()*w,b=y+R()*h;if(R()<f((a-x)/w,(b-y)/h))d+=`M${a.toFixed(1)} ${b.toFixed(1)}h.01`}return`<path d="${d}" stroke="${c}" stroke-width="${r}" stroke-linecap="round" fill="none"/>`};
/* surai bergerigi: ujung luar dan lekuk dalam di sepanjang busur */
const surai=(a0,a1,n,R,r,sk,cx=40,cy=-10)=>{let o=[],p=(a,q)=>{a*=Math.PI/180;return`${(cx+q*Math.cos(a)).toFixed(1)} ${(cy+q*Math.sin(a)*1.12).toFixed(1)}`};for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,w=(a1-a0)/n;o.push(p(a,r(i/n)),p(a+w*sk,R(i/n)))}return`M${p(a0,30)}L${o.join('L')}L${p(a1,r(1))}L${p(a1,30)}Z`};
const ikal=(x,y,s,t)=>{const P=[],bd=[];for(let i=0;i<=40;i++){const q=i/40,a=-2.2+q*8.2,r=7+32*(1-q)**.9;P.push([x+Math.cos(a)*r*s,y+Math.sin(a)*r*s]);if(i<24&&i%2===0)bd.push([x+Math.cos(a)*(r+11)*s,y+Math.sin(a)*(r+11)*s,(5.6-i*.1)*s])}
return`${bd.map(b=>`<circle class="or" cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${b[2].toFixed(1)}" fill="${TC.c}"/>`).join('')}<path class="gr" pathLength="1" d="M${P.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${TC.g}" stroke-width="${11*s}" stroke-linecap="round" stroke-linejoin="round"/><path class="gr" pathLength="1" d="M${P[0].map(v=>v.toFixed(1)).join(' ')}q${-8*s} ${t*30*s} ${-62*s} ${t*34*s}" fill="none" stroke="${TC.g}" stroke-width="${8*s}" stroke-linecap="round"/>`};
const macan=()=>{const{i,k,g,c,v}=TC;return`<g class="sr s3">${dua(`<path d="${surai(-34,88,11,t=>214+16*Math.sin(t*3),t=>166+8*Math.sin(t*3),.62)}" fill="${k}"/>`+titik(120,-110,130,330,900,(a,b)=>Math.max(0,a*1.5-.75),i,2.1,11))}</g>
<g class="sr s2">${dua(`<path d="${surai(-24,86,9,t=>178,t=>138,.66)}" fill="${i}"/><path d="${surai(14,84,6,t=>160,t=>126,.64)}" fill="${v}"/>`)}</g>
<g class="sr s1">${dua(`<path d="${surai(-18,84,9,t=>147,t=>112,.66)}" fill="${k}"/><path d="${surai(2,58,5,t=>122,t=>94,.66)}" fill="${g}"/>`)}</g>
<g class="kup">${dua(`<g class="kp"><path d="M106 -138C116 -190 160 -226 196 -214C230 -202 226 -142 196 -96L160 -74Z" fill="${v}"/><path d="M104 -134C120 -180 158 -206 186 -196C214 -186 210 -138 184 -98L150 -78Z" fill="${k}"/><path d="M132 -112C146 -150 172 -176 188 -168C204 -160 198 -122 176 -92Z" fill="${g}"/>${[0,1,2,3,4].map(n=>`<path d="M${122+n*13} ${-132-n*9}q${12-n} ${8} ${9-n*.5} ${34-n*2}q-13 -10 -17 -27Z" fill="${k}"/>`).join('')}<path d="M100 -146q12 -26 34 -42l10 8q-20 18 -28 42Z" fill="${g}"/><path d="M108 -150l10 -13 12 8 -9 13ZM122 -168l11 -11 10 9 -10 10Z" fill="${i}"/></g>`)}</g>
<g class="atas">${dua(`<path d="M0 -214C54 -212 106 -190 138 -152C172 -112 188 -54 182 0C178 44 158 84 122 112L84 92L60 40L0 30Z" fill="${g}"/>
<path d="M134 -126C166 -80 168 -14 138 30C126 48 120 62 126 84C100 70 84 46 92 24L120 -8C140 -40 142 -84 124 -118Z" fill="${k}"/>
<path d="M150 -122C188 -70 184 10 138 62C152 18 156 -8 152 -34C150 -66 148 -92 134 -116Z" fill="${i}"/><path d="M176 -32C180 12 160 58 126 96C122 80 126 68 136 56C156 34 168 6 176 -32Z" fill="${i}"/>
<path d="M130 -134C142 -152 156 -160 172 -164C162 -150 160 -138 166 -124C152 -128 142 -130 130 -134Z" fill="${i}"/>
<path d="M36 -52C54 -44 80 -34 102 -44C130 -58 142 -92 128 -122C152 -84 150 -34 122 -10C96 6 62 2 40 18Z" fill="${c}"/>
<path d="M128 -102C134 -66 112 -38 78 -36C102 -26 134 -42 138 -76C139 -88 134 -98 128 -102Z" fill="${i}"/>
<path d="M0 -206C6 -186 14 -172 34 -166C62 -158 88 -160 112 -168C126 -156 134 -144 138 -130C104 -142 66 -134 40 -138C18 -142 6 -154 0 -170Z" fill="${i}"/>
<path d="M22 -205C28 -190 44 -184 62 -184C76 -184 88 -186 98 -184C72 -172 34 -174 22 -205Z" fill="${c}"/><path d="M52 -203C66 -198 86 -192 106 -176C92 -182 64 -186 52 -203Z" fill="${i}"/>
<path d="M8 -148C22 -130 56 -130 84 -130C104 -130 118 -124 126 -112C100 -118 72 -112 48 -114C26 -116 12 -128 8 -148Z" fill="${c}"/><path d="M0 -146C8 -124 22 -110 50 -108L38 -98C18 -100 6 -108 0 -118Z" fill="${i}"/>
<path d="M0 -118C14 -104 46 -102 48 -70C50 -52 46 -40 40 -30C38 -52 30 -64 16 -76C8 -82 2 -88 0 -94Z" fill="${i}"/>
<path d="M0 -84C10 -74 18 -62 14 -48C10 -38 4 -32 0 -26Z" fill="${i}"/>
<path d="M36 -26C22 -22 14 -8 18 6C20 14 18 20 12 26C28 20 32 8 28 -4C26 -12 30 -18 36 -26Z" fill="${i}"/>`)}
${titik(-46,0,92,42,620,(a,b)=>Math.max(0,b*1.5-.4)*(1-Math.abs(a-.5)*1.3),i,1.9,5)}
${dua(`<g class="mt"><path d="M44 -46C56 -78 92 -98 130 -84C132 -60 108 -40 82 -40C66 -40 54 -42 44 -46Z" fill="${i}"/><path d="M54 -50C68 -74 92 -82 116 -78C116 -60 100 -48 82 -47C70 -47 62 -48 54 -50Z" fill="${k}"/><circle cx="86" cy="-64" r="17" fill="${c}"/><circle cx="86" cy="-64" r="12.5" fill="${g}"/><ellipse class="pp" cx="85" cy="-64" rx="7" ry="11" fill="${i}"/><circle cx="90" cy="-70" r="2.6" fill="${k}"/><path class="kl" d="M40 -44C50 -82 92 -108 136 -90L130 -80C96 -92 66 -74 48 -46Z" fill="${i}"/></g>
<g class="al"><path d="M42 -54C42 -78 54 -82 56 -100C58 -122 78 -134 98 -128C120 -122 128 -104 120 -88C104 -98 84 -94 70 -80C58 -68 52 -60 42 -54Z" fill="${k}"/><path d="M70 -86C76 -92 78 -98 76 -106C72 -120 88 -126 100 -120C112 -114 112 -100 102 -98C104 -106 98 -112 90 -110C84 -108 90 -98 84 -92C80 -88 76 -86 70 -86Z" fill="${i}"/></g>`)}</g>
<path class="rg" fill="${i}"/>
<g class="rb"><g class="ld">${dua(`<path d="M0 124C10 114 40 116 42 138C44 158 38 178 34 186H0Z" fill="${c}"/>`)}<path d="M0 124V166" stroke="${i}" stroke-width="2.5"/>${titik(-36,122,72,62,380,(a,b)=>1-b*1.1,i,1.7,9)}</g>
${dua(`<path d="M0 186V178L5 186L14 160Q19 154 23 162L29 186L36 164Q41 158 45 168L47 150Q50 134 60 136Q66 150 66 188H0Z" fill="${k}"/>`)}
<path class="dg" stroke="${i}" stroke-width="9" paint-order="stroke" d="M-72 196H72V214C70 234 54 244 22 246C14 248 6 252 0 260C-6 252 -14 248 -22 246C-54 244 -70 234 -72 214Z" fill="${k}"/><rect x="-52" y="202" width="104" height="18" rx="9" fill="${g}"/>${titik(-46,220,92,16,240,(a,b)=>1-b,'#c9781a',1.8,3)}</g>
<g class="bb">${dua(`<path d="M94 64C88 88 92 112 106 132C114 146 108 158 98 150C92 120 74 100 84 64Z" fill="${v}"/>`)}</g>
<g class="ga">${dua(`<path d="M0 58H76V64C74 92 66 116 50 130C50 104 48 88 42 72L34 84L26 72L17 84L9 72L0 84Z" fill="${k}"/>`)}</g>
<g class="mc">${dua(`<path d="M10 52C14 34 30 8 62 -2C98 -10 122 8 124 34C124 48 108 58 86 58H8Z" fill="${i}"/><path d="M14 50C24 40 34 26 46 8C62 -10 100 -8 112 14C120 34 108 50 84 51Z" fill="${k}"/>${[[34,38],[48,33],[62,36],[42,46],[56,44],[72,42],[72,28],[58,23]].map((p,n)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${n<6?3:3.8}" fill="${i}"/>`).join('')}`)}
<path d="M-50 2C-44 -10 -22 -4 0 8C22 -4 44 -10 50 2C54 16 40 24 26 24C16 28 10 34 9 54H-9C-10 34 -16 28 -26 24C-40 24 -54 16 -50 2Z" fill="${i}"/><ellipse cx="-26" cy="11" rx="10" ry="6" fill="#33313f"/><ellipse cx="26" cy="11" rx="10" ry="6" fill="#33313f"/></g>
<g class="ks">${dua(`<path d="M58 18C92 -12 150 -18 196 24M68 28C106 10 152 12 188 60M76 38C112 30 142 44 164 92" fill="none" stroke="${v}" stroke-width="2.6" stroke-linecap="round"/>`)}</g>`};
/* o: mulut 0..1. w: waktu untuk getar halus */
const bagian=el=>{const q=s=>[...el.querySelectorAll(s)];return{sr:['.s1','.s2','.s3'].map(s=>q(s)[0]),kp:q('.kp'),at:q('.atas')[0],kup:q('.kup')[0],mt:q('.kl'),al:q('.al'),pp:q('.pp'),rg:q('.rg')[0],rb:q('.rb')[0],ld:q('.ld')[0],bb:q('.bb')[0],ga:q('.ga')[0],mc:q('.mc')[0],ks:q('.ks')[0]}};
const aum=(b,o,w=0)=>{const T=(e,t)=>e.setAttribute('transform',t),n=o*o*(3-2*o),u=-9*n,m=-9*n+1.5*Math.sin(w*1.7);
b.sr.forEach((e,i)=>T(e,`translate(0 ${u*.5}) scale(${1+(.035+.03*i)*n+.012*Math.sin(w*2.2-i*.9)+.012*n*Math.sin(w*31-i*1.4)})`));
T(b.at,`translate(0 ${u})`);T(b.kup,`translate(0 ${u})`);b.kp.forEach(e=>T(e,`rotate(${15*n+1.5*Math.sin(w*1.9)} 128 -112)`));b.al.forEach(e=>T(e,`rotate(${9*n} 92 -88) translate(0 ${5*n})`));b.mt.forEach(e=>T(e,`translate(0 ${4*n})`));b.pp.forEach(e=>T(e,`translate(85 -64) scale(${1-.45*n} 1) translate(-85 64)`));
T(b.mc,`translate(0 ${m})`);T(b.ks,`translate(0 ${m}) rotate(${0})`);T(b.ga,`translate(0 ${m+50*(1-n)}) scale(1 ${Math.max(.01,n)}) translate(0 ${-50*(1-n)})`);b.ga.setAttribute('visibility',n<.04?'hidden':'visible');
const j=-138*(1-n);b.ld.setAttribute('opacity',Math.min(1,n*5));T(b.rb,`translate(0 ${j})`);T(b.ld,`translate(0 ${16*(1-n)}) `);T(b.bb,`translate(0 ${m}) scale(1 ${.2+.8*n})`);b.rg.setAttribute('d',`M-92 46H92C98 ${80+30*n} 88 ${100+80*n} 78 ${214+j}H-78C-88 ${100+80*n} -98 ${80+30*n} -92 46Z`)};
export { macan, bagian, aum, ikal, titik };
