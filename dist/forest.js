import * as T from './three.module.js'
import {letGo} from './release.js'
import {pass} from './film.js'
import {updatePrefix} from './yardkit.js'
import {CAST} from './yardlight.js'
import {skogen,atLake} from './bana.js'
import {hazeGLSL,skyLightGLSL,keyGLSL} from './daylight.js'
import {carLightGLSL} from './snowfield.js'
import {site,cell as grain,lampSites,country,wooded,upon,limit,halls} from './site.js'
import {villages,plain as openness} from './roxen.js'
// On the large lake every tree is drawn out to this distance, and beyond it only
// the long pictures of whole stands along the shore.
const AFAR=430

// Spruces and pines under snow, birches in hoar frost, bushes in the fields and
// reeds by the lake. Close by they are built from branches. Further off every
// tree is a flat picture of the same model, photographed once when the game
// starts. Beyond the map whole stands of them share one picture.
const {sin,cos,PI,max,min,abs,hypot,sqrt,floor}=Math
let k=4177;const rand=()=>((k=(k*9301+49297)%233280)/233280)
// Four pictures on one sheet: a spruce bough under snow, a spray of twigs, a
// tuft of reeds and a cushion of pine needles.
// Red is how pale a spot is, green the snow that lies on top and blue the
// needles below it, so that a bough can be seen from both sides.
export function treeArt(big){
 const art=document.createElement('canvas');art.width=2048*big;art.height=512*big
 const c=art.getContext('2d');c.scale(big,big);c.lineCap='round'
 const line=(x,y,a,l,w,g)=>{c.strokeStyle='rgb('+g+',0,255)';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a)*l,y+sin(a)*l);c.stroke()}
 // A twig bends towards the tip of the bough and is set with needles.
 function twig(x,y,a,l,bend,long){
  const path=[];let d=0
  for(;d<l;d+=2.1){
   const t=d/l;path.push([x,y,a,t]);x+=cos(a)*2.1;y+=sin(a)*2.1;a+=bend*2.1/l
   for(const s of [-1,1])if(rand()<.86)line(x,y,a+s*(.42+.6*rand()),long*(.6+.6*rand())*(1-.4*t),1.1+.7*rand(),floor(14+96*rand()**2))
  }
  for(let i=1;i<path.length;i++)line(path[i-1][0],path[i-1][1],path[i-1][2],2.4,2.1,22)
  return path
 }
 const paths=[],n=25;paths.push(twig(256,508,-PI/2-.03,486,.06,10))
 for(let i=0;i<n;i++)for(const s of [-1,1]){
  const t=(i+rand())/n,l=232*min(1,.3+t*3.1)*(1-t)**.7*(.5+.62*rand())+9,a=-PI/2+s*(1.12-.35*t+.3*(rand()-.5)),main=twig(256,508-486*t,a,l,-s*(.32+.3*rand()),9)
  paths.push(main)
  for(let j=7+floor(rand()*5);j<main.length-6;j+=8+floor(rand()*6))for(const q of [-1,1])if(rand()<.8){const [x,y,b,u]=main[j];paths.push(twig(x,y,b+q*(.62+.3*rand()),(1-u)*l*.42*(.6+.6*rand())+7,-q*.3,8))}
 }
 // Snow gathers in cushions. They are added, so needles still show in them.
 c.globalCompositeOperation='lighter'
 const cushion=(x,y,r)=>{for(let i=0;i<6;i++){const a=rand()*7,d=r*.7*sqrt(rand()),q=r*(.3+.45*rand());c.fillStyle='rgba('+floor(35+85*rand())+',235,0,.2)';c.beginPath();c.ellipse(x+cos(a)*d,y+sin(a)*d,q,q*(.6+.4*rand()),a,0,7);c.fill()}}
 for(const [i,path] of paths.entries()){
  if(i&&rand()<.3)continue
  const from=i?.02+.35*rand():.03,to=i?.5+.4*rand():.9,wide=i?6+5*rand():12
  for(let j=floor(path.length*from);j<path.length*to;j+=4){const [x,y,,t]=path[j];if(rand()<.9)cushion(x+4*(rand()-.5),y+4*(rand()-.5),wide*(1-.6*t)*(.55+.7*rand()))}
 }
 c.globalCompositeOperation='source-over'
 // Bare twigs under hoar frost. None may reach the edge of the picture.
 function spray(x,y,a,l,w){
  if(l<11)return
  const x1=x+cos(a)*l,y1=y+sin(a)*l,g=floor(80+120*rand())
  if(abs(x1-768)>240||y1<10||y1>511)return spray(x,y,a+(x1>768?-.35:.35)*(y1<10?2:1),l*.6,w)
  c.strokeStyle='rgb('+g+','+g+','+g+')';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x1)/2+l*.09*(rand()-.5),(y+y1)/2,x1,y1);c.stroke()
  const n=l>60?3:2;for(let i=0;i<n;i++)spray(x+(x1-x)*(.45+.55*(i+1)/n),y+(y1-y)*(.45+.55*(i+1)/n),a+(rand()-.5)*1.1+(i%2?.2:-.2),l*(.56+.2*rand()),max(1.2,w*.66))
 }
 for(let i=0;i<6;i++)spray(768+(i-2.5)*8,508,-PI/2+(i-2.5)*.15+(rand()-.5)*.12,126+30*rand(),4.2)
 // Reeds: straight pale straws, some of them broken, with ragged plumes.
 for(let i=0;i<30;i++){
  const x=1280+(rand()-.5)*300,lean=(rand()-.5)*.24+(x-1280)*.0007,l=250+215*rand(),broken=rand()<.2,g=floor(120+110*rand()),y=511
  const at=t=>[x+sin(lean)*l*t+lean*46*t*t,y-l*t];c.strokeStyle=`rgb(${g},${floor(g*.2*rand())},255)`;c.lineWidth=2.1+1.5*rand();c.beginPath();c.moveTo(x,y)
  const top=broken?.45+.25*rand():1;for(let k=1;k<=8;k++)c.lineTo(...at(top*k/8));c.stroke()
  const [u,v]=at(top);if(broken){c.beginPath();c.moveTo(u,v);c.lineTo(u+(rand()<.5?-1:1)*(40+60*rand()),v+30+60*rand());c.stroke();continue}
  for(let k=0;k<3;k++){const [a,b]=at(.15+.5*rand()),d=rand()<.5?-1:1;c.lineWidth=2.4;c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+d*22,b-26,a+d*(44+22*rand()),b+4+24*rand());c.stroke()}
  if(rand()<.8)for(let k=0;k<26;k++){const t=k/26,[a,b]=[u+sin(lean)*46*t,v-46*t],w=(1-t*.7)*(7+5*rand());c.lineWidth=2;c.beginPath();c.moveTo(a,b);c.lineTo(a+(rand()-.35)*w*1.6,b-5-7*rand());c.stroke()}
 }
 // Pine: shoots like bottle brushes, seen from the end in the middle and from
 // the side along the rim. Those further down stand in front, and the snow lies
 // in small mounds on top of each bunch. The cards are low and wide, so it is
 // painted taller than it is.
 c.save();c.translate(1792,509);c.scale(1,-1.8)
 const brush=(x,y,a,l,g)=>{
  for(let d=0;d<l;d+=1.6){const t=d/l;for(const s of [-1,1])line(x+cos(a)*d,y+sin(a)*d,a+s*(.24+.76*rand())*(1-.45*t),(14+8*rand())*(1-.15*t),.8+.5*rand(),floor(g*(.2+rand()**1.5)))}
 }
 const mound=(x,y,w,h)=>{
  for(let i=0,n=w*2.4;i<n;i++){const u=rand()*2-1,v=sqrt(rand()),r=2.2+3.4*rand()*(1-abs(u)*.5);c.fillStyle=`rgba(${floor(45+75*v+75*rand())},240,255,.72)`;c.beginPath();c.ellipse(x+u*w,y+h*(1-u*u)*v,r*1.35,r*.8,.5*(rand()-.5),0,7);c.fill()}
 }
 const bunches=[];for(const [far,n] of [[.24,4],[.48,8],[.70,12],[.88,15]])for(let i=0;i<n;i++){const b=((i+.5)/n-.5)*2.95+.16*(rand()-.5),r=far*(.93+.14*rand());bunches.push([sin(b)*222*r,20+cos(b)*226*r+(i%3?0:-14*rand()),b,r])}
 c.strokeStyle='rgb(14,0,255)';for(const [x,y] of bunches){c.lineWidth=1.7;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(x*.66,y*.30,x,y-6);c.stroke()}
 for(const [x,y,b,r] of bunches.sort((a,b)=>b[1]-a[1])){
  const out=PI/2-b*.78,wide=2.5-1.55*r,g=(70+75*rand())*(.62+.45*r)
  for(let j=0;j<8;j++){const a=out+((j+rand())/8-.5)*2*wide;brush(x-cos(a)*5,y-sin(a)*5,a,(13+15*rand())*(.55+.55*r),g*.72)}
  if(rand()<.84)mound(x+6*(rand()-.5),y+5+5*rand(),13+11*rand(),7+7*rand())
  for(let j=0;j<4;j++){const a=out+((j+rand())/4-.5)*1.7*wide;brush(x+10*(rand()-.5),y-9-5*rand(),a,(11+12*rand())*(.6+.5*r),g*1.15)}
 }
 c.restore()
 return art
}

// Keep the cards in front-to-back order without sorting the entire
// forest on every camera move. Each radial bin contains a short list
// in exact distance order. The bins never quantise a tree's distance.
export function treeOrder(trees,limit=Infinity){
 const bins=4096,head=new Int32Array(bins),next=new Int32Array(trees.length)
 const ranked=new Array(trees.length),cut=limit*limit
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
 for(const t of trees){
  x0=min(x0,t.x);x1=max(x1,t.x);z0=min(z0,t.z);z1=max(z1,t.z)
 }
 return (x,z)=>{
  head.fill(-1)
  const radius=min(limit,hypot(max(abs(x-x0),abs(x-x1)),max(abs(z-z0),abs(z-z1))))
  const scale=(bins-1)/max(1,radius)
  for(let i=trees.length-1;i>=0;i--){
   const t=trees[i],dx=t.x-x,dz=t.z-z,d2=dx*dx+dz*dz
   if(d2>cut)continue
   const d=t.d=sqrt(d2),bucket=min(bins-1,floor(d*scale))
   let j=head[bucket],prev=-1
   while(j>=0&&trees[j].d<d){prev=j;j=next[j]}
   next[i]=j
   if(prev<0)head[bucket]=i
   else next[prev]=i
  }
  let n=0
  for(let i=0;i<bins;i++)for(let j=head[i];j>=0;j=next[j])ranked[n++]=trees[j]
  ranked.length=n
  return ranked
 }
}

export function forest({R,scene,uniforms,trees,at,coarse}){
 const art=treeArt(coarse?1:2),sheet=letGo(new T.CanvasTexture(art));Object.assign(sheet,{colorSpace:T.NoColorSpace,premultiplyAlpha:true,anisotropy:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 // part: 0 bark, 1 spruce needles, 2 twigs, 3 birch bark, 4 lichen, 5 pine bark, 6 reeds
 // and 7 pine needles
 function model(build){
  const p=[],n=[],u=[],q=[],f=[]
  const vert=(x,y,z,nx,ny,nz,a,b,part)=>{p.push(x,y,z);n.push(nx,ny,nz);u.push(a,b);q.push(part);return p.length/3-1}
  const stem=(a,b,r0,r1,part,m=5)=>{
   const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize()
   // A plumb trunk has no horizontal heading. Pick a radius along X
   // instead of crossing two vertical vectors and losing the whole stem.
   const s=d.x||d.z?new T.Vector3(d.z,.1,-d.x).cross(d).normalize():new T.Vector3(1,0,0)
   const t=d.clone().cross(s),start=p.length/3
   for(let i=0;i<=m;i++){const w=i/m*2*PI,x=s.clone().multiplyScalar(cos(w)).addScaledVector(t,sin(w));vert(...A.clone().addScaledVector(x,r0).toArray(),...x.toArray(),i/m,a[1],part);vert(...B.clone().addScaledVector(x,r1).toArray(),...x.toArray(),i/m,b[1],part);if(i){const o=start+i*2;f.push(o-2,o,o-1,o-1,o,o+1)}}
  }
  // A card that grows from a and bends down on its way to b. A bough has a
  // ridge, and its side shoots hang down from there like a comb.
  const card=(a,b,w,sag,part,rows=2,roll=0,hang=0)=>{
   const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),axis=d.clone().normalize()
   // Lichen hangs straight down. Its roll still sets the width direction.
   const s=d.x||d.z?new T.Vector3(-d.z,0,d.x).normalize():new T.Vector3(1,0,0),up=s.clone().cross(d).normalize()
   if(up.y<0)up.negate()
   s.applyAxisAngle(axis,roll);up.applyAxisAngle(axis,roll)
   const start=p.length/3,o=part===1?1/8:part===6?5/8:3/8,sides=hang?[-1,0,1]:[-1,1],m=sides.length
   for(let j=0;j<=rows;j++){
    const t=j/rows,c=A.clone().addScaledVector(d,t);c.y-=sag*t*t
    sides.forEach((k,i)=>{
     const e=c.clone().addScaledVector(s,k*w/2),h=hang*w*abs(k)
     vert(e.x,e.y-h,e.z,up.x+d.x*.25+s.x*k*hang*1.6,up.y+s.y*k*hang*1.6,up.z+d.z*.25+s.z*k*hang*1.6,o+k*.1215,.012+.97*t,part)
     if(j&&i){const q=start+j*m+i;f.push(q-m-1,q-m,q-1,q-m,q,q-1)}
    })
   }
  }
  // A cushion of pine needles: fans that stand across each other and others that
  // lie flat around the middle. It takes light like a dome that sits on the
  // larger dome of the crown.
  const tuft=([x,y,z],q,turn,flat)=>{
   const l=hypot(x,z)+.01,tipX=.34*x/l+.62*(rand()-.5),tipZ=.34*z/l+.62*(rand()-.5),quad=rows=>{
    // None of them lies quite level: most lean outwards.
    for(const r of rows){const a=r[0]-x,b=r[1]-y,c=r[2]-z;r[0]+=b*tipX;r[2]+=b*tipZ;r[1]-=(a*tipX+c*tipZ)*.8}
    const a=p.length/3;rows.forEach(([X,Y,Z],i)=>{const e=[(X-x)/q*.75+x/l*.55,(Y-y)/q*.75+.5,(Z-z)/q*.75+z/l*.55],m=hypot(...e);vert(X,Y,Z,e[0]/m,e[1]/m,e[2]/m,7/8+(i%2*2-1)*.1215,i<2?.012:.982,7)});f.push(a,a+1,a+2,a+2,a+1,a+3)
   }
   for(let i=0;i<3;i++){const b=turn+i*PI/3,w=q*(.82+.36*rand()),c=cos(b)*w,s=sin(b)*w,k=.3*q*(rand()-.5),h=y-(.30+.22*rand())*q,t=y+(.62+.30*rand())*q;quad([[x-c,h,z-s],[x+c,h,z+s],[x-c-s*k/q,t,z-s+c*k/q],[x+c-s*k/q,t,z+s+c*k/q]])}
   for(let i=0;i<flat;i++){const b=turn+i*2*PI/flat,c=cos(b),s=sin(b),w=.72*q,d=1.04*q,t=y+(.02+.2*rand())*q;quad([[x+s*w,y-.05*q,z-c*w],[x-s*w,y-.05*q,z+c*w],[x+c*d+s*w,t,z+s*d-c*w],[x+c*d-s*w,t,z+s*d+c*w]])}
  }
  build({stem,card,tuft})
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('part',new T.Float32BufferAttribute(q,1));g.setIndex(f);return g
 }
 // Boughs wind up the stem. The low ones hang under their load, the young
 // ones at the top still point at the sky. Shoots hang down from each bough
 // like a curtain, so that the tree is closed from the side as well.
 const spruce=v=>model(({stem,card})=>{
  stem([0,-.03,0],[0,.97,0],.016,.002,0,6)
  const n=coarse?84:148
  for(let i=0;i<n;i++){
   const t=i/(n-1),y=.045+.915*t**.95,a=i*2.39996+v+.6*(rand()-.5),r=(.205*(1-t)**.82+.016)*(.62+.56*rand()),lift=-.46+1.25*t**1.6+.26*(rand()-.5),sag=r*(.2+.18*rand())*(1-t*.8)
   card([0,y,0],[cos(a)*r,y+r*lift*.62,sin(a)*r],r*(.62+.2*rand())+.012,sag,1,2,(i%2?1:-1)*(.1+.35*rand()),.34-.16*t)
   if(t>.86)continue
   // Beard lichen on the low boughs of old trees.
   if(skogen&&t<.6&&i%(coarse?4:2)===0){const q=.55+.4*rand(),l=.035+.05*rand(),f=[cos(a)*r*q,y+r*lift*.62*q-sag*q*q,sin(a)*r*q];card(f,[f[0],f[1]-l,f[2]],l*.5,0,4,1,rand()*PI)}
   const many=coarse?2:4,young=min(1,max(0,(t-.3)/.5))
   for(let j=0;j<many;j++){
    const q=.30+.62*(j+rand())/many,b=a+.42*(rand()-.5),from=[cos(b)*r*q,y+r*lift*.62*q-sag*q*q,sin(b)*r*q],long=(r*(.40+.30*rand())*(1-.35*q)+.008)*(1-.62*young),out=.12+.35*rand()
    card(from,[from[0]+cos(b)*long*out,from[1]-long,from[2]+sin(b)*long*out],long*(.62+.3*rand()),0,1,1,rand()*PI)
   }
  }
  for(let j=0;j<3;j++){const a=j*PI/3+.4;card([0,.945,0],[cos(a)*.004,1.03,sin(a)*.004],.026,0,1,1,j)}
 })
 // A spruce in a net, the way it is sold: every bough is folded up along the
 // stem and tied down.
 const bundle=()=>model(({stem,card})=>{
  const wide=t=>(.106*max(0,1-t)**.62+.010)*min(1,.45+t*7)
  stem([0,-.085,0],[0,.96,0],.018,.003,0,8)
  const n=coarse?96:170
  for(let i=0;i<n;i++){
   const t=i/(n-1),y=-.01+.88*t,a=i*2.39996+.5*rand(),e=y+.10+.06*rand(),o=wide(min(1,e))*(.86+.3*rand())
   card([cos(a)*.012,y,sin(a)*.012],[cos(a)*o,e,sin(a)*o],.085*(1-.45*t),-.012,1,2,(rand()-.5)*.5,.12)
  }
  for(const s of [-1,1])for(let j=0;j<4;j++){
   let old=null
   for(let i=0;i<=15;i++){const t=.02+.9*i/15,a=j*PI/2+s*t*8.5,q=wide(t)+.007,at=[cos(a)*q,t,sin(a)*q];if(old)stem(old,at,.0011,.0011,3,3);old=at}
  }
 })
 const birch=v=>model(({stem,card})=>{
  const lean=.03*(rand()-.5);let x=0,z=0,y=-.02,r=.0135
  const pts=[];for(let i=0;i<=5;i++){pts.push([x,y,z,r]);x+=lean+.018*(rand()-.5);z+=.018*(rand()-.5);y+=i<5?.175:.1;r*=.74}
  for(let i=0;i<5;i++)stem(pts[i].slice(0,3),pts[i+1].slice(0,3),pts[i][3],pts[i+1][3],3,i<2?7:5)
  const m=coarse?13:20
  for(let i=0;i<m;i++){
   const t=.28+.66*i/m,q=t*5*1.02,a=min(4,floor(q)),w=q-a,A=pts[a],B=pts[a+1]??A,o=[0,1,2].map(k=>A[k]+(B[k]-A[k])*w),turn=i*2.4+v,l=.23*(1.05-t)**.6*(.7+.6*rand()),up=.55+.5*t
   const e=[o[0]+cos(turn)*l*.8,o[1]+l*up,o[2]+sin(turn)*l*.8];stem(o,e,.0042*(1.2-t),.0014,3,4)
   for(let j=0;j<3;j++){const h=.35+.32*j,s=[0,1,2].map(k=>o[k]+(e[k]-o[k])*h),b=turn+(j-1)*.8+.5*(rand()-.5),n=l*(.95+.4*rand());card(s,[s[0]+cos(b)*n*.72,s[1]+n*(.75-.3*rand()),s[2]+sin(b)*n*.72],n*1.05,n*.18,2,1,rand()*3)}
  }
 })
 const bush=v=>model(({stem,card})=>{for(let i=0;i<9;i++){const a=i*2.4+v,l=.75+.35*rand(),t=.35+.5*rand();card([.08*cos(a),-.05,.08*sin(a)],[cos(a)*l*t,l*.9,sin(a)*l*t],l*.9,l*.12,2,1,rand()*3)}})
 // A pine carries its crown high: rounded cushions of needles at the ends of
 // crooked branches, and only dry stubs further down.
 const pine=v=>model(({stem,tuft})=>{
  let x=0,z=0,y=-.02,r=.0165;const pts=[]
  for(let i=0;i<=6;i++){pts.push([x,y,z,r]);x+=.012*(rand()-.5)+(i>3?.012*(rand()-.5):0);z+=.012*(rand()-.5);y+=i<6?.158:.03;r*=i<4?.88:.7}
  for(let i=0;i<6;i++)stem(pts[i].slice(0,3),pts[i+1].slice(0,3),pts[i][3],pts[i+1][3],5,i<3?7:5)
  const on=t=>{const q=(t+.02)/.158,a=max(0,min(5,floor(q))),w=q-a;return [0,1,2].map(k=>pts[a][k]+(pts[a+1][k]-pts[a][k])*w)}
  for(let i=0;i<9;i++){const t=.2+.3*rand(),o=on(t),a=rand()*7,l=.02+.05*rand();stem(o,[o[0]+cos(a)*l,o[1]+l*(.2-.5*rand()),o[2]+sin(a)*l],.0035,.001,0,3)}
  // The old one is bare up to half its height, the young one has kept more.
  const from=v?.41:.54,n=coarse?12:18
  for(let i=0;i<n;i++){
   const u=i/(n-1),o=on(from+(.95-from)*u**.92),a=i*2.39996+v+.7*(rand()-.5),l=(.158*sin(PI*min(1,.27+u*.79))**.8+.012)*(.66+.55*rand()),rise=-.04+.78*u+.3*(rand()-.5),thick=1.25-u
   const m=[o[0]+cos(a)*l*.5,o[1]+l*(rise*.5-.07),o[2]+sin(a)*l*.5],e=[o[0]+cos(a)*l,o[1]+l*rise,o[2]+sin(a)*l],b=a+(i%2?1:-1)*(.6+.5*rand()),d=l*(.42+.2*rand()),side=[m[0]+cos(b)*d,m[1]+d*(rise+.12),m[2]+sin(b)*d],q=(.036+.032*rand())*(1-.2*u)
   stem(o,m,.0052*thick,.0036*thick,5,4);stem(m,e,.0036*thick,.0014,5,4);stem(m,side,.0028*thick,.0012,5,3)
   tuft(e,q,a,coarse?2:3);tuft(side,q*(.6+.4*rand()),b,2)
   // Smaller ones fill in along the way.
   if(!coarse)for(let j=0;j<(l>.09?2:1);j++){const h=.15+.55*rand(),w=.030*(rand()-.5);tuft([m[0]+(e[0]-m[0])*h-sin(a)*w,m[1]+(e[1]-m[1])*h+.012*rand(),m[2]+(e[2]-m[2])*h+cos(a)*w],q*(.42+.3*rand()),b+j,2)}
  }
  const top=on(.962);tuft([top[0],top[1]+.018,top[2]],.040,v,3);for(let j=0;j<3;j++){const b=j*2.1+v;tuft([top[0]+cos(b)*.034,top[1]-.006,top[2]+sin(b)*.034],.036,b,2)}
 })
 // A tree that died a hundred years ago and has not noticed. The stem winds, the
 // branches are crooked, and beard lichen hangs from all of them.
 const troll=v=>model(({stem,card})=>{
  let x=0,z=0,y=-.03,r=.034;const pts=[],turn=v*2.1
  for(let i=0;i<=9;i++){pts.push([x,y,z,r]);x+=.034*sin(i*1.25+turn)+.012*(rand()-.5);z+=.030*cos(i*1.05+turn*1.7)+.012*(rand()-.5);y+=.108-.004*i;r*=.80}
  for(let i=0;i<9;i++)stem(pts[i].slice(0,3),pts[i+1].slice(0,3),pts[i][3],pts[i+1][3],0,i<4?8:5)
  // Roots that grip the ground like fingers.
  for(let i=0;i<7;i++){const a=i*.9+v,l=.075+.06*rand(),m=[cos(a)*.040,.030,sin(a)*.040];stem(m,[cos(a+.2)*l,.012,sin(a+.2)*l],.017,.010,0,5);stem([cos(a+.2)*l,.012,sin(a+.2)*l],[cos(a+.5)*l*1.7,-.03,sin(a+.5)*l*1.7],.010,.003,0,4)}
  const hang=(p,l)=>card(p,[p[0]+.01*(rand()-.5),p[1]-l,p[2]+.01*(rand()-.5)],l*.55,0,4,1,rand()*PI)
  const n=coarse?9:14
  for(let i=0;i<n;i++){
   const q=2.2+6.6*i/n,a=min(8,floor(q)),w=q-a,o=[0,1,2].map(k=>pts[a][k]+(pts[a+1][k]-pts[a][k])*w),b=i*2.4+v,l=(.24-.018*q)*(.7+.6*rand()),up=-.25+.9*rand()
   // Out, then sharply up or down, like an elbow.
   const e=[o[0]+cos(b)*l*.55,o[1]+l*.18*up,o[2]+sin(b)*l*.55],c=b+(rand()<.5?-1:1)*(.5+.6*rand()),t=[e[0]+cos(c)*l*.5,e[1]+l*(up>.2?.42:-.22),e[2]+sin(c)*l*.5]
   stem(o,e,.0095*(1.15-i/n),.0062*(1.1-i/n),0,5);stem(e,t,.0062*(1.1-i/n),.0016,0,4)
   const d=[t[0]+cos(c-.9)*l*.22,t[1]+l*.12,t[2]+sin(c-.9)*l*.22];stem([0,1,2].map(k=>(e[k]+t[k])/2),d,.003,.0008,0,3)
   for(const [p,f] of [[o,0],[e,1],[t,.6],[d,.4]].slice(1))hang(p,.05+.09*rand()*f+.02)
   if(!coarse)hang([0,1,2].map(k=>(o[k]+e[k])/2),.06+.07*rand())
  }
 })
 const reed=v=>model(({card})=>{for(let i=0;i<5;i++){const a=i*1.257+v,q=.16*rand(),x=cos(a*2.3)*q,z=sin(a*2.3)*q;card([x,-.06,z],[x+cos(a)*.10,.78+.26*rand(),z+sin(a)*.10],.72,.03,6,2,rand()*.6)}})
 const kinds=[spruce(0),spruce(3),birch(0),birch(2),bush(0),bush(5),pine(0),pine(3),reed(0),reed(2),...skogen?[troll(0),troll(1.3)]:[]]
 // Which of them let the sky through, and which are photographed from closer up.
 const airy=k=>k>1&&k<6||k>7,low=k=>k>3&&k<6||k===8||k===9
 const lit=`uniform sampler2D sheet;uniform float day,skyGain,fogDensity;uniform vec3 lampTint;
 ${hazeGLSL}${skyLightGLSL}${keyGLSL}${carLightGLSL}
 vec3 shine(vec3 albedo,vec3 n,vec3 w,float open,float lamp,float thin){
  float shade=yardShade(w,vec3(0.,1.,0.)),face=dot(n,keyDir);
  vec3 l=skyLight(n)*skyGain*open+keyTint*(max(0.,face*.8+.2)+thin*max(0.,-face)*.35)*shade+lampTint*lamp*(.62+.38*max(0.,n.y))+headlamps(w,n,.35,day)+blaze(w,n);
  return albedo*l;
 }
 vec3 misted(vec3 c,vec3 w){vec3 r=w-cameraPosition;float f=length(r)*fogDensity;return mix(c,hazeAt(r),1.-exp(-f*f));}`
 // Colour of each part. Boughs carry their snow on top and are dark below.
 const skin=`
 float speck(vec2 p){
  vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
  vec4 h=fract(sin(vec4(dot(i,vec2(12.9898,78.233)),dot(i+vec2(1.,0.),vec2(12.9898,78.233)),dot(i+vec2(0.,1.),vec2(12.9898,78.233)),dot(i+1.,vec2(12.9898,78.233))))*43758.5453);
  return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
 }
 vec4 bark(float part,vec2 uv,vec3 n,vec3 w,bool top,float seed){
  float a=1.;vec3 c;
  if(part<.5){
   ${skogen||atLake?`
   // Long grooves in the bark. The raised plates catch blown snow on
   // the same side of the tree as the rime on birch and pine.
   float plate=speck(vec2(uv.x*13.+seed,uv.y*22.)),split=speck(vec2(uv.x*34.,uv.y*83.)+seed);
   float grain=.7*plate+.3*split;
   c=mix(vec3(.022,.016,.013),vec3(.122,.091,.064),grain*grain);
   c=mix(c,vec3(.53,.60,.65),.56*smoothstep(.72,1.14,-n.x*.80-n.z*.3+.82*(grain-.5)));
   `:`c=vec3(.052,.036,.026)*(.6+.8*fract(sin(dot(floor(vec2(uv.x*9.,uv.y*160.)),vec2(12.9,78.2)))*437.5));`}
  }
  else if(part<1.5){
   // Green needles with paler tips. From below the snow only shines through.
   vec4 t=texture2D(sheet,uv);float full=max(.05,t.a),pale=t.r/full,white=t.g/full;
   vec3 green=mix(vec3(.007,.018,.012),vec3(.050,.092,.046),min(1.,pale*2.2));
   // It stays on the boughs and slides off the shoots that hang from them.
   float load=smoothstep(.16,.62,white*(.75+.6*n.y)+.42*n.y-.21+.16*sin(w.x*2.3+w.y*1.7)*sin(w.z*2.1-w.y*1.1));
   if(top){a=t.a;c=mix(green,vec3(.75,.80,.86)*(.50+.62*pale),load);}
   else{a=t.b;c=mix(green*.9,vec3(.15,.18,.22),white*.22);}
  }
  else if(part<2.5){vec4 t=texture2D(sheet,uv);a=t.a;c=mix(vec3(.10,.072,.066),vec3(.56,.60,.66),t.r/max(.05,t.a)*.92);}
  else if(part>3.5&&part<4.5){
   // Reuse the strokes in the birch twig atlas. The sheltered roots
   // are olive, with a silvery bloom towards the wet ends.
   vec4 t=texture2D(sheet,uv);a=t.a;
   c=mix(vec3(.055,.067,.039),vec3(.38,.41,.30),uv.y*t.r/max(.05,t.a));
  }
  else if(part>6.5){
   // Long grey-green needles. The snow lies on top of the cushions, out of
   // sight for anyone below them.
   vec4 t=texture2D(sheet,uv);float full=max(.05,t.a),pale=t.r/full,hidden=0.;
   #ifdef PLAIN
   c=vec3(.62+.38*smoothstep(-.6,.5,n.z));
   #else
   c=vec3(1.);hidden=.62*smoothstep(.1,.7,normalize(w-cameraPosition).y);
   #endif
   a=t.a;c*=mix(vec3(.009,.021,.016),vec3(.085,.132,.084),min(1.,pale*1.8))*(.5+.5*smoothstep(.02,.5,uv.y));
   c=mix(c,vec3(.75,.80,.86)*(.60+.5*pale),smoothstep(.2,.62,t.g/full*(.5+.8*max(0.,n.y))*(1.-hidden)));
  }
  else if(part>5.5){
   vec4 t=texture2D(sheet,uv);a=t.a;c=mix(vec3(.16,.115,.062),vec3(.62,.54,.40),t.r/max(.05,t.a))*(.45+.75*smoothstep(0.,.4,uv.y));
  }
  else if(part>4.5){
   // Grey plates at the foot of a pine and thin copper-coloured bark above.
   float plate=speck(vec2(uv.x*11.+seed,uv.y*46.)),crack=speck(vec2(uv.x*26.,uv.y*120.)+seed);
   c=mix(vec3(.115,.082,.062)*(.45+1.1*plate),vec3(.30,.128,.052)*(.72+.5*crack),smoothstep(.26,.56,uv.y+.12*(plate-.5)));
   c=mix(c,vec3(.75,.79,.84),smoothstep(.45,.95,-n.x*.8-n.z*.3+.3*plate)*.55);
  }
  else{
   // White bark with dark lens-shaped scars, coarse and split at the root.
   float grit=speck(vec2(uv.x*22.,uv.y*240.)+seed),low=1.-smoothstep(.01,.16,uv.y+.05*speck(vec2(uv.x*6.+seed,uv.y*18.)));
   c=vec3(.60,.59,.56)*(.86+.2*grit);
   for(int i=0;i<2;i++){
    vec2 q=vec2(uv.x*(i==0?2.:3.),uv.y*(i==0?24.:70.)+seed*3.7+float(i)*.37),cell=floor(q),r=fract(sin(vec2(dot(cell,vec2(12.9898,78.233)),dot(cell,vec2(39.35,11.135))))*43758.5453),f=(fract(q)-.5-(r-.5)*vec2(0.,.4))*vec2(2.3-r.x,i==0?5.8-3.*r.y:3.4);
    float soft=max(.09,fwidth(q.y)*3.),lens=abs(f.y)+f.x*f.x*.5+.34*(speck(vec2(uv.x*17.,uv.y*95.)+r*9.)-.5);
    c=mix(c,vec3(.05,.045,.043),step(i==0?.45:.6,r.x)*(1.-smoothstep(.36-soft,.36+soft,lens)));
   }
   c=mix(c,vec3(.055,.048,.045)*(.7+.7*grit),low*smoothstep(.12,.55,low*.75+.6*speck(vec2(uv.x*9.,uv.y*52.)+3.)-.35));
   c=mix(c,vec3(.75,.79,.84),smoothstep(.2,.8,-n.x*.8-n.z*.3)*.5);
  }
  return vec4(c,a);
 }`
 // Up close the edge of every needle is sharp. Bare twigs that are finer than
 // a pixel let through as much of the sky as there is between them.
 const edge=`float cover(float a,float fine){
  float crisp=clamp((a-.34)/max(fwidth(a),.06)+.5,0.,1.),grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5;
  return clamp(mix(crisp,min(1.,a*1.12)+grain*${coarse?'.42':'.22'}*step(.03,a),fine),0.,1.);
 }`
 const shared={...uniforms,sheet:{value:sheet}}
 const near=new T.ShaderMaterial({uniforms:shared,side:T.DoubleSide,alphaToCoverage:true,
  vertexShader:`uniform float own;attribute float part;attribute vec4 instInfo;varying vec3 w,n;varying vec2 uv_;varying float part_,lamp,seed,hollow;uniform float seconds,storm;
  void main(){
   vec3 p=position,localN=normal;
   #ifdef USE_INSTANCING
   mat4 m=modelMatrix*instanceMatrix;lamp=instInfo.x;seed=instInfo.y;
   // The instance stretches in X and Z. Account for the inverse scale
   // of the normals before rotating into the lighting frame.
   localN.y*=instInfo.z;
   #else
   mat4 m=modelMatrix;seed=3.;
   #ifdef LOOSE
   lamp=own;
   #else
   lamp=0.;
   #endif
   #endif
   vec4 q=m*vec4(p,1.);float sway=(.012+.05*storm)*p.y*p.y*length(m[1].xyz)*.12;
   q.x+=sway*sin(seconds*(1.1+.2*seed)+seed+q.x*.2)+sway*1.6*storm;q.z+=sway*.6*sin(seconds*1.7+seed*2.+q.z*.3);
   w=q.xyz;n=normalize(mat3(m)*localN);uv_=uv;part_=part;hollow=clamp(length(p.xz)*4.+.25,0.,1.);
   gl_Position=projectionMatrix*viewMatrix*q;
  }`,
  fragmentShader:`varying vec3 w,n;varying vec2 uv_;varying float part_,lamp,seed,hollow;
  #ifdef PLAIN
  uniform sampler2D sheet;
  #else
  ${lit}
  #endif
  ${skin}${edge}
  void main(){
   vec3 m=normalize(n)*(gl_FrontFacing||part_>6.5?1.:-1.);bool top=m.y>0.;
   vec4 c=bark(floor(part_+.5),uv_,m,w,top,seed);
   bool leafy=part_>.5&&part_<2.5||part_>3.5&&part_<4.5||part_>5.5;
   if(leafy)c.a=cover(c.a,part_>1.5?smoothstep(.6,2.2,length(fwidth(uv_))*${art.width}.)*(part_>6.5?.6:1.):0.);
   if(c.a<.08)discard;
   #ifdef PLAIN
   c.rgb*=mix(1.,.42,smoothstep(1.,13.,-w.z));
   gl_FragColor=BARE==1?vec4(sqrt(c.rgb)*c.a,c.a):vec4(sqrt(c.rgb),1.);
   #else
   m=normalize(m+vec3(0.,.35,0.));
   gl_FragColor=vec4(misted(shine(c.rgb,m,w,.35+.65*hollow,lamp,leafy?1.:0.),w),c.a);
   #endif
  }`})
 // The pictures are taken with several samples to a pixel, and those take four
 // times the room of the picture. Move it over and give them back.
 function develop(film){
  const {width,height,texture:t}=film,print=new T.WebGLRenderTarget(width,height,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:t.wrapS,wrapT:t.wrapT,anisotropy:t.anisotropy})
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{film:{value:t}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D film;void main(){gl_FragColor=texelFetch(film,ivec2(gl_FragCoord.xy),0);}'})
  pass(R,m,print);film.dispose();m.dispose();return print
 }
 // Photograph every model from the side, without light.
 const cell=coarse?[192,384]:[256,512];let shots=new T.WebGLRenderTarget(cell[0]*kinds.length,cell[1],{generateMipmaps:false,anisotropy:4,samples:4})
 {
  const cam=new T.OrthographicCamera(-.275,.275,1.06,-.04,.1,10),studio=new T.Scene;cam.position.z=5
  const old=R.getClearColor(new T.Color),alpha=R.getClearAlpha();R.setClearColor(0x101010,0)
  // Twigs are laid over one another, so the picture keeps the sky between them.
  const plain=[0,1].map(bare=>{
   const m=near.clone();m.defines={PLAIN:1,BARE:bare};m.uniforms={sheet:shared.sheet,seconds:{value:0},storm:{value:0}}
   return bare?Object.assign(m,{alphaToCoverage:false,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}):m
  })
  R.setRenderTarget(shots);R.clear();const auto=R.autoClear;R.autoClear=false
  kinds.forEach((g,i)=>{const m=new T.Mesh(g,plain[+airy(i)]);if(low(i))m.scale.setScalar(.62);studio.clear();studio.add(m);shots.viewport.set(i*cell[0],0,...cell);shots.scissor.set(i*cell[0],0,...cell);shots.scissorTest=true;R.setRenderTarget(shots);R.render(studio,cam)})
  shots.scissorTest=false;shots.viewport.set(0,0,shots.width,shots.height)
  R.autoClear=auto;R.setClearColor(old,alpha);R.setRenderTarget(null);for(const m of plain)m.dispose()
  shots=develop(shots)
 }
 // Trees beyond the map stand along the ridges, closest together near the bank.
 const all=trees.map(([x,z,h,type,solid,up=0],i)=>({x,z,y:(skogen?at(x,z)-min(.5,at(x,z)*.4):upon(at,x,z,.6))-.05+up,h,kind:type*2+i%2,own:true,solid,lean:null}))
 const cx=site.x0+site.w/2,cz=site.z0+site.h/2
 for(let i=0,n=grain>1?0:coarse?620:1500,tries=0;i<n&&tries<n*9;tries++){
  const a=rand()*2*PI,d=3+190*rand()**1.7,c=cos(a),q=sin(a),k=min((site.w/2)/max(.001,abs(c)),(site.h/2)/max(.001,abs(q))),x=cx+c*(k+d),z=cz+q*(k+d)
  if(rand()>wooded(x,z)+.03||wooded(x,z)<.02)continue
  const u=rand();i++;all.push({x,z,y:country(x,z)-.35,h:9+9*rand(),kind:(u<.5?0:u<.74?6:2)+i%2})
 }
 const lampAt=(x,z)=>{let e=0;for(const [a,h,b,w] of lampSites){const d2=(a-x)**2+(b-z)**2+(h-3)**2;if(d2<2200)e+=w*min(1.6,h*h/d2)*.55*(1-d2/2200)}return e}
 const N=all.length,spot=new Float32Array(N*4),info=new Float32Array(N*4),reach=coarse?38:64
 for(const t of all){
  t.lamp=lampAt(t.x,t.z);t.turn=rand()*7;t.flip=rand();t.size=low(t.kind)?.62:1;t.near=reach*min(1,.34+t.h/9)
  // Tall narrow and spreading crowns share a model. Keep this width
  // through the switch to a picture, including the cast shadow.
  t.spread=skogen||atLake?1+(abs(2*t.flip-1)-.5)*(low(t.kind)?.42:.26):1
 }
 const flat=new T.InstancedBufferGeometry,quad=new T.PlaneGeometry(1,1);flat.index=quad.index;flat.setAttribute('position',quad.attributes.position);flat.setAttribute('uv',quad.attributes.uv)
 const spots=new T.InstancedBufferAttribute(spot,4).setUsage(T.DynamicDrawUsage),infos=new T.InstancedBufferAttribute(info,4).setUsage(T.DynamicDrawUsage)
 flat.setAttribute('spot',spots);flat.setAttribute('info',infos);flat.instanceCount=0
 const cards=new T.Mesh(flat,new T.ShaderMaterial({uniforms:{...shared,shots:{value:shots.texture}},alphaToCoverage:true,
  vertexShader:`attribute vec4 spot,info;varying vec3 w,side;varying vec2 uv_;varying float lamp,across,bare;
  void main(){
   vec2 q=cameraPosition.xz-spot.xz;float d=length(q);vec2 f=q/max(d,.01);side=vec3(f.y,0.,-f.x);
   // Mirror the photo, not the plane. A negative width reverses the
   // winding and the renderer culls half of the distant trees.
   float k=spot.w/abs(info.w);vec3 p=spot.xyz+side*(position.x*.55*k*info.z)+vec3(0.,(position.y+.5)*1.1*k-.04*k,0.);
   w=p;across=position.x*2.;lamp=info.x;bare=info.y>7.5||(info.y>1.5&&info.y<5.5)?1.:0.;uv_=vec2(((info.w>0.?uv.x:1.-uv.x)+info.y)/${kinds.length}.,uv.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`varying vec3 w,side;varying vec2 uv_;varying float lamp,across,bare;uniform sampler2D shots;${lit}${edge}
  void main(){
   vec4 t=texture2D(shots,uv_);t.rgb/=max(t.a,.12);t.a=cover(t.a,bare);if(t.a<.08)discard;
   vec3 v=normalize(cameraPosition-w),n=normalize(side*across*.8+v*.55+vec3(0.,.45,0.));
   gl_FragColor=vec4(misted(shine(t.rgb*t.rgb,n,w,.72,lamp,.6),w),t.a);
  }`}))
 cards.frustumCulled=false;cards.userData.noBatch=true;cards.matrixAutoUpdate=false;scene.add(cards)
 stands()
 // The closest trees. The lists are filled again as the car moves.
 const crew=kinds.map((g,kind)=>{
  const some=all.filter(t=>t.kind===kind).length,m=new T.InstancedMesh(g,near,max(1,min(some,low(kind)?(coarse?26:60):coarse?34:90))),d=new Float32Array(m.instanceMatrix.count*4)
  g.setAttribute('instInfo',new T.InstancedBufferAttribute(d,4).setUsage(T.DynamicDrawUsage));m.count=0;m.frustumCulled=false;m.userData.noBatch=true;m.matrixAutoUpdate=false;scene.add(m);return {m,d}
 })
 const M=new T.Matrix4,Q=new T.Quaternion,P=new T.Vector3,S=new T.Vector3,Y=new T.Vector3(0,1,0)
 const ranked=treeOrder(all,grain>1?(coarse?AFAR+60:AFAR+160):skogen?(coarse?190:260):Infinity)
 let ox=1e9,oz=1e9,stale=false
 // Nearest first: the closest ones are built from branches as far as there is
 // room for them, and the pictures behind are hidden before they are shaded.
 function update(cam){
  const {x,z}=cam.position;if(!stale&&hypot(x-ox,z-oz)<1.2)return
  stale=false
  ox=x;oz=z
  for(const c of crew)c.m.count=0
  let n=0
  for(const t of ranked(x,z)){
   const {m,d}=crew[t.kind]
   if(t.d<t.near&&m.count<m.instanceMatrix.count){
    d[m.count*4]=t.lamp;d[m.count*4+1]=t.turn;d[m.count*4+2]=t.spread*t.spread
    Q.setFromAxisAngle(Y,t.turn);if(t.lean)Q.premultiply(t.lean)
    m.setMatrixAt(m.count++,M.compose(P.set(t.x,t.y,t.z),Q,S.set(t.h*t.spread,t.h,t.h*t.spread)))
   }
   // The pictures stand upright, so one that has fallen is left out.
   else if(!t.down){spot[n*4]=t.x;spot[n*4+1]=t.y;spot[n*4+2]=t.z;spot[n*4+3]=t.h;info[n*4]=t.lamp;info[n*4+1]=t.kind;info[n*4+2]=t.spread;info[n*4+3]=(t.flip>.5?1:-1)*t.size;n++}
  }
  for(const {m} of crew){m.visible=m.count>0;updatePrefix(m.instanceMatrix,m.count);updatePrefix(m.geometry.attributes.instInfo,m.count)}
  flat.instanceCount=n;updatePrefix(spots,n);updatePrefix(infos,n)
 }
 // Whole stands of trees, one behind the other up the hills. All of them share
 // two long pictures that join up with themselves at the ends.
 function stands(){
  const long=80,high=20,size=coarse?[1024,256]:[2048,512];let strip=new T.WebGLRenderTarget(size[0],size[1]*2,{generateMipmaps:false,wrapS:T.RepeatWrapping,anisotropy:4,samples:4})
  const cam=new T.OrthographicCamera(-long/2,long/2,high,0,.1,60),studio=new T.Scene,plain=[0,1].map(bare=>{
   const m=near.clone();m.defines={PLAIN:1,BARE:bare};m.uniforms={sheet:shared.sheet,seconds:{value:0},storm:{value:0}}
   return bare?Object.assign(m,{alphaToCoverage:false,transparent:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}):m
  })
  cam.position.z=20
  const old=R.getClearColor(new T.Color),alpha=R.getClearAlpha(),auto=R.autoClear;R.setClearColor(0x101010,0);R.setRenderTarget(strip);R.clear();R.autoClear=false
  for(let row=0;row<2;row++){
   studio.clear()
   for(let i=0;i<(coarse?44:62);i++){
    const u=rand(),kind=(u<(row?.40:.66)?0:u<(row?.62:.90)?6:2)+i%2,x=((i*.618034+.02*rand())%1-.5)*long,z=-13*rand(),h=(kind===2||kind===3?9:11)+6.5*rand()
    for(const w of abs(x)>long/2-6?[x,x-Math.sign(x)*long]:[x]){const m=new T.Mesh(kinds[kind],plain[+airy(kind)]);m.position.set(w,-.3,z);m.scale.setScalar(h);m.rotation.y=i*2.4;studio.add(m)}
   }
   for(const f of ['viewport','scissor'])strip[f].set(0,row*size[1],...size);strip.scissorTest=true;R.setRenderTarget(strip);R.render(studio,cam)
  }
  strip.scissorTest=false;strip.viewport.set(0,0,strip.width,strip.height);R.autoClear=auto;R.setClearColor(old,alpha);R.setRenderTarget(null);for(const m of plain)m.dispose()
  strip=develop(strip)
  const p=[],n=[],u=[],f=[],rims=[]
  // A row of stands ends up here: places along a line, with nothing where it is
  // open. The first rows by the large lake are only there for the far shore.
  const put=(row,ring,middle)=>row.forEach((here,i)=>{
   if(!here)return
   const {x,z}=here,a=p.length/3,v=(ring%2)*.5,e=middle(x,z,i),inner=i===0||i===row.length-1||row[i-1]&&row[i+1]?1:0
   for(const k of [0,1]){p.push(x,here.y+k*here.h*1.147*(inner?1:.42),z);n.push(e[0],k,e[1]);u.push(here.s/long*(ring%3===1?-1:1)+ring*.37,v+.004+k*.478);rims.push(inner+(here.front?2:0))}
   if(i&&row[i-1])f.push(a-2,a,a-1,a-1,a,a+1)
  })
  if(grain>1){
   const homes=Object.values(halls).filter(([x])=>x<8000),count=limit.length,every=2
   for(const [ring,D] of (coarse?[7,20,42,74,118,176]:[6,16,30,50,76,108,148,196]).entries()){
    const row=[],side=[];let s0=rand()*long
    for(let i=0;i<=count;i+=every){
     const [a,b]=limit[(i+count-3)%count],[c,d]=limit[(i+3)%count],[u_,v_]=limit[i%count],l=hypot(c-a,d-b)||1,o=D+5*sin(i*1.7+ring*2),x=u_+(d-b)/l*o,z=v_-(c-a)/l*o,open=openness(x,z)
     side.push([-(d-b)/l,(c-a)/l]);s0+=hypot(c-a,d-b)/6*every*(1+.12*sin(i))
     // Closed woods up the fault, and only groves out on the plain.
     const thick=(1-open)+open*(.62*wooded(x,z)+.25*sin(i*.21+ring*1.3)),clear=villages.some(([q,w,r])=>hypot(q-x,w-z)<r*.92)||homes.some(([q,w,m,k])=>abs(q-x)<m+20&&abs(w-z)<k+20)
     row.push(thick>.34&&!clear?{x,z,y:upon(at,x,z,.6)+country(x,z)-.8,h:(12.2+3.4*sin(i*.53+ring*1.9)+2*sin(i*1.31+ring))*(.62+.42*min(1,thick)),s:s0,front:D<62}:null)
    }
    put(row,ring,(x,z,i)=>side[i])
   }
  }else  for(const [ring,D] of (coarse?[9,30,64,118,200,310]:[7,20,38,62,94,136,190,260,350]).entries()){
   // Along the sides of the map and round its corners.
   const W=site.w/2,H=site.h/2,bow=D*PI/2,step=coarse?26:19,count=Math.round(4*(W+H+bow)/step),row=[];let s0=rand()*long
   for(let i=0;i<=count;i++){
    let q=(i%count)/count*4*(W+H+bow),x,z;const legs=[[W*2,k=>[-W+k,-H-D]],[bow,k=>[W+D*sin(k/D),-H-D*cos(k/D)]],[H*2,k=>[W+D,-H+k]],[bow,k=>[W+D*cos(k/D),H+D*sin(k/D)]],[W*2,k=>[W-k,H+D]],[bow,k=>[-W-D*sin(k/D),H+D*cos(k/D)]],[H*2,k=>[-W-D,H-k]],[bow,k=>[-W-D*cos(k/D),-H-D*sin(k/D)]]]
    for(const [l,go] of legs){if(q<=l){[x,z]=go(q);break}q-=l}
    if(x===undefined)[x,z]=legs[0][1](0)
    // Wavy lines, so that the rows never look planted.
    x+=cx+4.5*sin(i*1.7+ring*2);z+=cz+4.5*cos(i*1.3+ring)
    const thick=wooded(x,z),here=thick>.36?{x,z,y:country(x,z)-.9,h:(12.5+3.5*sin(i*.53+ring*1.9)+2*sin(i*1.31+ring))*(.74+.3*thick),s:s0+=step*(1+.12*sin(i))}:null
    row.push(here)
   }
   // Where a stand ends the trees are young, and thin out into the open.
   put(row,ring,(x,z)=>{const l=hypot(x-cx,z-cz);return [-(x-cx)/l,-(z-cz)/l]})
  }
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('inner',new T.Float32BufferAttribute(rims,1));g.setIndex(f)
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...shared,strip:{value:strip.texture}},side:T.DoubleSide,alphaToCoverage:true,
   vertexShader:'attribute float inner;varying float deep,seen;varying vec3 w,face;varying vec2 uv_;void main(){deep=mod(inner,2.);seen=inner>1.5?smoothstep('+(AFAR-70)+'.,'+AFAR+'.,distance(position.xz,cameraPosition.xz)):1.;w=position;face=normal;uv_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
   fragmentShader:`varying float deep,seen;varying vec3 w,face;varying vec2 uv_;uniform sampler2D strip;${lit}${edge}
   void main(){
    // No tree reaches the top of the picture. In the small copies the foot of
    // the other row shows there, as specks in the sky.
    vec4 t=texture2D(strip,uv_);t.a*=1.-smoothstep(.885,.915,mod(uv_.y,.5)/.478);t.rgb/=max(t.a,.12);t.a=cover(t.a*seen*smoothstep(.0,.55,deep+.25*sin(uv_.x*151.)*sin(uv_.x*67.)),.35);if(t.a<.08)discard;
    float up=clamp(face.y,0.,1.),lump=sin(uv_.x*47.)*.5+sin(uv_.x*113.+2.)*.4;
    vec3 v=normalize(vec3(face.x,0.,face.z)),n=normalize(v*.6+vec3(v.z,0.,-v.x)*lump*.55+vec3(0.,.25+.45*up,0.));
    gl_FragColor=vec4(misted(shine(t.rgb*t.rgb,n,w,.26+.6*up,0.,.55),w),t.a);
   }`}))
  m.frustumCulled=false;m.userData.noBatch=true;m.matrixAutoUpdate=false;scene.add(m)
 }
 // Simple shapes stand in for the crowns when shadows are traced.
 const solid=new T.MeshBasicMaterial,inMap=t=>abs(t.x-cx)<site.w/2&&abs(t.z-cz)<site.h/2,birchy=t=>t.kind===2||t.kind===3,piny=t=>t.kind===6||t.kind===7
 const groups=[[new T.ConeGeometry(.19,.86,7).translate(0,.55,0),t=>t.kind<2],[new T.CylinderGeometry(.006,.014,.62,5).translate(0,.3,0),birchy],[new T.IcosahedronGeometry(.17,0).scale(1,1.5,1).translate(0,.7,0),t=>birchy(t)&&t.h>8],
  [new T.CylinderGeometry(.009,.016,.62,5).translate(0,.3,0),piny],[new T.IcosahedronGeometry(.17,0).scale(1,1.3,1).translate(0,.77,0),piny],[new T.CylinderGeometry(.014,.034,.9,5).translate(0,.42,0),t=>t.kind>9]]
 for(const [g,test] of groups){
  // On the large lake they are kept in squares, so that only those near the car
  // have to be drawn when its shadows are.
  const tiles=new Map;for(const t of all)if(test(t)&&inMap(t)){const key=grain>1?Math.floor(t.x/256)*64+Math.floor(t.z/256):0;tiles.has(key)?tiles.get(key).push(t):tiles.set(key,[t])}
  for(const mine of tiles.values()){
   const m=new T.InstancedMesh(g,solid,mine.length)
   mine.forEach((t,i)=>m.setMatrixAt(i,M.compose(P.set(t.x,t.y,t.z),Q.setFromAxisAngle(Y,t.turn),S.set(t.h*t.spread,t.h,t.h*t.spread))))
   m.layers.set(CAST);m.userData.noBatch=true;m.matrixAutoUpdate=false;scene.add(m)
  }
 }
 // A tree of its own that can be put anywhere, standing or tied up in a net.
 // place tells it where in the light of the lamps it is.
 function loose(tied){
  const own={value:0},m=new T.ShaderMaterial({uniforms:{...shared,own},defines:{LOOSE:1},side:T.DoubleSide,alphaToCoverage:true,vertexShader:near.vertexShader,fragmentShader:near.fragmentShader})
  const mesh=new T.Mesh(tied?bundle():spruce(1.3),m);mesh.userData.noBatch=true
  return Object.assign(mesh,{place(x,z){own.value=lampAt(x,z)}})
 }
 // Where the bark is on each model, low enough for a car, for the marks on it.
 const stems=crew.map(({m})=>{const g=m.geometry.attributes,idx=m.geometry.index.array,list=[];for(let i=0;i<idx.length;i+=3){const a=idx[i],part=g.part.array[a];if((part===0||part===3||part===5)&&min(...[0,1,2].map(j=>g.position.array[idx[i+j]*3+1]))<.14&&hypot(g.position.array[a*3],g.position.array[a*3+2])<.03)list.push(idx[i],idx[i+1],idx[i+2])}return {m,list}}).filter(s=>s.list.length)
 const places=new Map(all.filter(t=>t.own).map(t=>[t.x+' '+t.z,t])),tip=new T.Vector3
 // Lean a tree over, as far along x and z as given.
 function bend(t,x,z){const a=hypot(x,z);t.lean=a>1e-4?(t.lean??new T.Quaternion).setFromAxisAngle(tip.set(z/a,0,-x/a),a):null;t.down=a>.35;stale=true}
 return {update,loose,all,stems,bend,near:(x,z)=>places.get(x+' '+z)}
}
