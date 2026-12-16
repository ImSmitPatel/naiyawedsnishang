// Draws the reception's lotus petals and leaves as SVG files: node scripts/lotus-art.mjs <folder>
// The site uses them as WebP images at twice this size (src/reception/art/).
import fs from 'node:fs'
const OUT=process.argv[2]
let s=7; const rnd=()=>{s=(s+0x6d2b79f5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}
const bt=(a,b)=>a+(b-a)*rnd(), f=n=>String(Math.round(n*10)/10), P=p=>f(p[0])+' '+f(p[1])
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
// smooth curve through points
const curve=(p,closed)=>{const n=p.length,g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d='';for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);d+=`C${P([b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6])} ${P([c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6])} ${P(c)}`}return d}
const path=(p,closed)=>'M'+P(p[0])+curve(p,closed)+(closed?'Z':'')
const DEFS=`<defs>
<linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#f3cbd3"/><stop offset=".3" stop-color="#dd9cc2"/><stop offset=".72" stop-color="#bb6c9f"/><stop offset="1" stop-color="#8c4479"/></linearGradient>
<linearGradient id="b" x2="0" y2="1"><stop offset="0" stop-color="#d98fb0"/><stop offset=".4" stop-color="#b9649a"/><stop offset="1" stop-color="#6f2f63"/></linearGradient>
<linearGradient id="c" x2="0" y2="1"><stop offset="0" stop-color="#f0bccb"/><stop offset=".35" stop-color="#dc9fca"/><stop offset=".8" stop-color="#c47fb4"/><stop offset="1" stop-color="#a05a92"/></linearGradient>
<linearGradient id="g" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe9a0"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#f3d77c"/></linearGradient>
<linearGradient id="t" x2="0" y2="1"><stop offset="0" stop-color="#fdeeb4" stop-opacity=".95"/><stop offset=".45" stop-color="#eec377" stop-opacity=".5"/><stop offset="1" stop-color="#e0ac5a" stop-opacity="0"/></linearGradient>
<linearGradient id="s" x2="1" y2="0"><stop offset="0" stop-color="#3d7467"/><stop offset=".45" stop-color="#7fb09c"/><stop offset="1" stop-color="#356a5f"/></linearGradient></defs>`
const svg=(vb,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke-linecap="round" stroke-linejoin="round">${DEFS}${body}</svg>`
// petal: base at 0,0, grows up; bend leans the tip sideways
function petal({jit=1,x=0,y=0,a=0,L,W,bend=0,fill='a',fold=1,dots=5,belly=.62}){
  a+=jit*bt(-3.5,3.5);L*=1+jit*bt(-.035,.035);bend+=jit*bt(-.05,.05)
  const N=12,c=t=>[bend*L*t*t,-L*t],w=t=>{const k=t**belly*(1-t)**.72;return W*k/0.52+ (t<.02?0:W*.1*(1-t))}
  const side=d=>Array.from({length:N+1},(_,i)=>{const t=i/N,p=c(t);return[p[0]+d*w(t),p[1]]})
  const l=side(-1),r=side(1);l[N]=r[N]=c(1.03)
  const out='M'+P(l[0])+curve(l)+'L'+P(r[N])+curve([...r].reverse())+'Z'
  const line=(k,from,to)=>{const p=[];for(let i=from;i<=to;i++)p.push(mix(l[i],r[i],k));return path(p)}
  let o=`<path d="${out}" fill="url(#${fill})"/>`
  const mid=l.map((p,i)=>mix(p,r[i],.5+.06*fold)),edge=fold>0?r:l
  o+=`<path d="M${P(mid[0])}${curve(mid)}L${P(edge[N])}${curve([...edge].reverse())}Z" fill="#6b2a63" opacity=".16"/>`
  const n=Math.max(5,Math.round(W/4.6));let dark='',pale=''
  for(let j=1;j<n;j++){const k=j/n; if(j%3==1)pale+=line(k,1,N-2-(j%2));else dark+=line(k,0,N-1-Math.floor(rnd()*3))}
  o+=`<path d="${dark}" stroke="#713066" stroke-width=".9" opacity=".6"/><path d="${pale}" stroke="#f6d3e4" stroke-width=".9" opacity=".55"/>`
  const q=9,tip='M'+P(l[q])+curve(l.slice(q))+'L'+P(r[N])+curve(r.slice(q).reverse())+'Z'
  o+=`<path d="${tip}" fill="url(#t)"/><path d="${out}" stroke="url(#g)" stroke-width="2.3"/>`
  let d='';for(let i=0;i<dots;i++){const t=bt(.15,.75),k=bt(.12,.88),j=Math.floor(t*N),p=mix(l[j],r[j],k);d+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(bt(.8,2.3))}"/>`}
  o+=`<g fill="#f6d680">${d}</g>`
  return `<g transform="translate(${f(x)} ${f(y)})rotate(${f(a)})">${o}</g>`}
const stem=(x,y,h,lean=0)=>{const p=[[x,y],[x+lean*.4,y+h*.33],[x+lean*.9,y+h*.66],[x+lean,y+h]],W=6.5,q=p.map(a=>[a[0]-W,a[1]]),r=p.map(a=>[a[0]+W,a[1]]);let d='';for(let i=0;i<h/22;i++){const k=rnd();d+=`<circle cx="${f(x+lean*k+bt(-3,3))}" cy="${f(y+h*k)}" r="${f(bt(.8,1.9))}"/>`}
 return `<path d="M${P(q[0])}${curve(q)}L${P(r[3])}${curve(r.reverse())}Z" fill="url(#s)" stroke="#e2b95c" stroke-width="1.6"/><g fill="#f6d680">${d}</g>`}
// The petals a lotus is put together from, base at 0,0 (see FLOWERS in src/reception/pond/plants.js).
// Curved ones are for the right-hand side; the left is their mirror image.
const PETALS={
 back:{L:200,W:36,fill:'b',fold:1,dots:3}, inner:{L:190,W:38,fill:'b',fold:-1,dots:4}, tall:{L:215,W:43,fill:'a',fold:1},
 side:{L:228,W:42,fill:'c',fold:1,bend:-.15}, low:{L:166,W:31,fill:'c',fold:1,bend:-.24}, mid:{L:176,W:47,fill:'c',fold:1,dots:7,bend:-.04},
 front:{L:166,W:60,fill:'c',fold:1,dots:10,belly:.48},
}
const petalSvg=p=>svg('-100 -245 200 260',petal({jit:0,...p}))
// leaf: wavy disc seen at a tilt; C is where the stalk joins
function leaf({rx,ry,cx=0,cy=0,wave,lobes,phase=0,notch=0,under,vb,rot=0,stemAt}){
 const N=72,edge=[];for(let i=0;i<N;i++){const th=i/N*Math.PI*2+phase;let k=1+wave*Math.sin(th*lobes)+wave*.5*Math.sin(th*(lobes*2+1)+1)+.012*Math.sin(th*17);if(notch){const d=Math.abs(Math.atan2(Math.sin(th-notch),Math.cos(th-notch)));k*=1-.5*Math.exp(-((d/.13)**2))}
   edge.push([rx*k*Math.cos(th),ry*k*Math.sin(th)+ry*wave*1.6*Math.cos(th*lobes+.6)])}
 const C=[cx,cy];let o=''
 const out=path(edge,true)
 if(under){const[u0,u1,ud,ux]=under,q=[[u0,0],[u0*.7+ux*.3,ud*.62],[ux,ud],[u1*.7+ux*.3,ud*.62],[u1,0]],uo='M'+P(q[0])+curve(q)+'Z';let v='';for(let i=0;i<=16;i++){const e=mix([u0,0],[u1,0],i/16);v+=`M${P([ux,ud-3])}Q${P([mix(e,[ux,ud],.45)[0]+(e[0]-ux)*.16,ud*.55])} ${P(e)}`}
  o+=`<path d="${uo}" fill="#1d5d5c"/><path d="${v}" stroke="#0f3f41" stroke-width="1.3" opacity=".8"/><path d="${uo}" stroke="url(#g)" stroke-width="2.4"/>`}
 o+=`<path d="${out}" fill="#3f7a6c"/><g>`
 const V=18,st=N/V
 for(let v=0;v<V;v++){const a=v*st,pts=[];for(let i=0;i<=st;i++)pts.push(edge[(a+i)%N])
  const tone=['#2c675d','#6aa592','#3b7669','#93c2ad','#235a52','#528f7e'][Math.floor(rnd()*6)]
  o+=`<path d="M${P(C)}L${P(pts[0])}${curve(pts)}Z" fill="${tone}" opacity="${f(bt(.5,.95))}"/>`
  const half=pts.slice(0,3);o+=`<path d="M${P(C)}L${P(half[0])}${curve(half)}Z" fill="#14483f" opacity=".28"/>`}
 // pale sheen toward the rim
 o+=`</g>`
 let dark='',gold='',thin='',rim=''
 for(let i=0;i<N;i++){const e=edge[i],m=(k,j=0)=>{const q=mix(C,e,k);return[q[0]+j*(-(e[1]-C[1]))*.02,q[1]+j*(e[0]-C[0])*.02]}
  if(i%4==0){const b=bt(-2,2);gold+=path([C,m(.35,b*.6),m(.7,b),m(1)])
    const nx=edge[(i+1)%N],pv=edge[(i+N-1)%N],k=bt(.5,.66),q=m(k,b)
    thin+=path([q,mix(mix(C,nx,.84),e,.2),nx])+path([m(k+.1,b),mix(mix(C,pv,.88),e,.2),pv])
  } else dark+=path([m(.12),m(.5,bt(-1,1)),m(bt(.86,.96))])}
 o+=`<path d="${dark}" stroke="#123f38" stroke-width="1" opacity=".55"/><path d="${thin}" stroke="#e9c869" stroke-width="1.2"/><path d="${gold}" stroke="url(#g)" stroke-width="1.9"/>`
 for(let i=0;i<N;i+=1){if(rnd()<.34){const a=edge[i],b=edge[(i+1)%N],c=edge[(i+2)%N],q=mix(b,C,bt(.05,.13));rim+=`M${P(a)}${curve([a,b,c])}Q${P(q)} ${P(a)}Z`}}
 o+=`<path d="${rim}" fill="#f7e6ad" opacity=".85"/><path d="${out}" stroke="url(#g)" stroke-width="3"/>`
 let d='';for(let i=0;i<34;i++){const q=mix(C,edge[Math.floor(rnd()*N)],bt(.3,.93));d+=`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(bt(.9,2.6))}" opacity="${f(bt(.5,1))}"/>`}
 o+=`<g fill="#fbe7a6">${d}</g><circle cx="${cx}" cy="${cy}" r="6" fill="#e08a3c"/><circle cx="${cx}" cy="${cy}" r="3" fill="#fbe9a0"/>`
 return svg(vb,rot?`<g transform="rotate(${rot})">${o}</g>`:o)}
const save=(n,x)=>{fs.writeFileSync(`${OUT}/${n}.svg`,x);console.log(n,x.length)}
for(const[n,p]of Object.entries(PETALS))save('petal-'+n,petalSvg(p))
save('leaf-round',leaf({rx:150,ry:158,wave:.035,lobes:5,vb:'-175 -185 350 370',notch:1.57,cy:8}))
save('leaf-wide',leaf({rx:212,ry:72,wave:.12,lobes:4,phase:.3,cy:-22,under:[-120,118,150,0],vb:'-260 -110 520 270'}))
save('leaf-fold',leaf({rx:225,ry:92,wave:.14,lobes:3,phase:1.1,cx:110,cy:-12,under:[-20,200,168,112],rot:-13,vb:'-290 -165 580 340'}))
