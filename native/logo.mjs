// The name of the game, drawn as boxes on wheels. Run node native/logo.mjs from
// the root of the project to write the outlines that the game, the page and the
// icons share: dist/logotype.js, dist/art/logo.svg, dist/art/icon.svg and the
// symbol in dist/index.html.
//
// Every letter is a polygon with a radius on each corner, in units of a
// hundredth of its height. The word leans like a car that has stepped out. The
// dots over the Ä are a pair of extra lamps on a roof.
import fs from 'node:fs'
const H=100,STEM=28,BAR=19.5,ROUND=14,INNER=3.4,EDGE=2,LEAN=15,GAP=7
const inner=(x0,y0,x1,y1,r=INNER)=>[[x0,y0,r],[x0,y1,r],[x1,y1,r],[x1,y0,r]]
const V=STEM,T=BAR,R=ROUND,I=INNER,s=EDGE
const letters={
 B(w=92,m=52.5){return {w,body:[[0,0,s],[0,H,s],[w-4,H,R],[w-4,m+3.4,3],[w-9.5,m-.4,1.6],[w,m-5.4,3],[w,0,R]],holes:[inner(V,T,w-V+1.5,m-T/2+1.2),inner(V,m+T/2+1.2,w-V-2.5,H-T)]}},
 R(w=93,m=43){return {w,body:[[0,0,s],[0,H,s],[w-2,H,R],[w-2,m-3,R*.8],[w-14,m-7.5,2.4],[w+2.5,0,s],[w-V-3.5,0,s],[w-V-14.5,m-T/2,2.4],[V,m-T/2,I],[V,0,s]],holes:[inner(V,m+T/2,w-V-.5,H-T)]}},
 E(w=80){return {w,body:[[0,0,s],[0,H,s],[w,H,s],[w,H-T,s],[V,H-T,I],[V,H/2+T/2+1,I],[w-8,H/2+T/2+1,s],[w-8,H/2-T/2+1,s],[V,H/2-T/2+1,I],[V,T,I],[w,T,s],[w,0,s]]}},
 '’'(w=22){return {w,body:[[1,H,s],[w+5,H,s],[w-3,H-37,s],[-1,H-37,s]]}},
 S(w=89){return {w,body:[[0,0,s],[0,T,s],[w-V,T,I],[w-V,H/2-T/2+1,I],[0,H/2-T/2+1,R],[0,H,R],[w-1,H,s],[w-1,H-T,s],[V,H-T,I],[V,H/2+T/2+1,I],[w,H/2+T/2+1,R],[w,0,R]]}},
 T(w=85){return {w,body:[[w/2-V/2,0,s],[w/2-V/2,H-T,3],[0,H-T,s],[0,H,s],[w,H,s],[w,H-T,s],[w/2+V/2,H-T,3],[w/2+V/2,0,s]]}},
 'Ä'(w=106,top=.68){
  // Seen from the front: roof, windscreen, bonnet and two wheels.
  const a=w*(1-top)/2,e=y=>y*a/H,W=V+.6,low=19,sill=42.5,lamp={w:28,h:17.5,gap:11,up:8.5,r:4.2}
  return {w,body:[[0,0,s],[a,H,R*.8],[w-a,H,R*.8],[w,0,s],[w-W,0,s],[w-W-e(low),low,3],[W+e(low),low,3],[W,0,s]],
   holes:[[[W+e(sill)-1,sill,I],[W+e(H-T)-1,H-T,I],[w-W-e(H-T)+1,H-T,I],[w-W-e(sill)+1,sill,I]]],
   lamps:[-1,1].map(q=>{const c=w/2+q*(lamp.gap+lamp.w)/2,y=H+lamp.up;return [[c-lamp.w/2,y,lamp.r],[c-lamp.w/2,y+lamp.h,lamp.r],[c+lamp.w/2,y+lamp.h,lamp.r],[c+lamp.w/2,y,lamp.r]]})}
 },
 L(w=71){return {w,body:[[0,0,s],[0,H,s],[V,H,s],[V,T,I],[w,T,s],[w,0,s]]}}
}
// Corners a little squarer than a circle, as in pressed steel.
function outline(points,place){
 const n=points.length,K=.62,seg=points.map((b,i)=>{
  const a=points[(i+n-1)%n],c=points[(i+1)%n],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lv=Math.hypot(...v)
  const half=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(lu*lv))))/2,d=Math.min(b[2]/Math.tan(half),lu/2,lv/2)
  const p=[b[0]+u[0]/lu*d,b[1]+u[1]/lu*d],q=[b[0]+v[0]/lv*d,b[1]+v[1]/lv*d],pull=e=>[e[0]+(b[0]-e[0])*K,e[1]+(b[1]-e[1])*K]
  return [p,pull(p),pull(q),q].map(place)
 })
 return seg.flatMap(([p,a,b,q],i)=>[[i?'L':'M',...p],['C',...a,...b,...q]]).concat([['Z']])
}
function write(text,{lean=LEAN,gap=GAP,kern={}}={}){
 const t=Math.tan(lean*Math.PI/180);let x=0
 const parts=[...text].map((name,i)=>{
  const g=letters[name](),at=x,place=([a,b])=>[+(a+at+b*t).toFixed(2),+b.toFixed(2)]
  x+=g.w+gap+(kern[text.slice(i,i+2)]??0)
  return {name,body:[g.body,...g.holes??[]].map(p=>outline(p,place)),lamps:(g.lamps??[]).map(p=>outline(p,place))}
 })
 return {parts,width:+(x-gap).toFixed(2)}
}
const kern={'E’':-1,'TÄ':-17,'ÄL':-2}
const word=write('BRE’STÄLL',{kern}),single=write('Ä',{lean:0})
// As a path for a page, where y goes down.
export const draw=(cmds,scale=1,x=0,y=0)=>cmds.map(c=>c.map(([op,...a])=>op+a.map((v,i)=>+((i%2?y-v*scale:x+v*scale).toFixed(1))).join(' ')).join('')).join('')
const xs=w=>w.parts.flatMap(p=>[...p.body,...p.lamps]).flat().flatMap(([,...a])=>a.filter((_,i)=>i%2===0)),ys=w=>w.parts.flatMap(p=>[...p.body,...p.lamps]).flat().flatMap(([,...a])=>a.filter((_,i)=>i%2))
const right=Math.max(...xs(word)),tall=Math.max(...ys(word)),view=[Math.ceil(right),Math.ceil(tall)]
const middle=c=>{const v=c.flat().flatMap(([,...a])=>a.filter((_,i)=>i%2===0));return +((Math.min(...v)+Math.max(...v))/2).toFixed(1)}
const steel=draw(word.parts.flatMap(p=>p.body),1,0,view[1]),lamps=draw(word.parts.flatMap(p=>p.lamps),1,0,view[1])
const out=new URL('../dist/',import.meta.url)
fs.writeFileSync(new URL('logotype.js',out),`// Written by native/logo.mjs. Each letter as closed curves, y up, a hundred high.
export const height=${H},size=${JSON.stringify([right,tall])}
export const letters=${JSON.stringify(word.parts)}
// The same word as paths for a page, in a box of this size.
export const page=${JSON.stringify({width:view[0],height:view[1],lampX:middle(word.parts.flatMap(p=>p.lamps)),steel,lamps})}
`)
fs.writeFileSync(new URL('art/logo.svg',out),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${view.join(' ')}" role="img" aria-label="Bre’ställ"><path fill="#fff" fill-rule="evenodd" d="${steel}"/><path fill="#ffbe50" d="${lamps}"/></svg>\n`)
// The page has it inside, so that the curtain has a logo before anything else.
const page=new URL('index.html',out),html=fs.readFileSync(page,'utf8'),symbol=/<symbol id="word"[^>]*>.*?<\/symbol>/s
if(!symbol.test(html))throw new Error('index.html has no place for the logo')
fs.writeFileSync(page,html.replace(symbol,`<symbol id="word" viewBox="0 0 ${view.join(' ')}"><path class="steel" fill-rule="evenodd" d="${steel}"/><path class="lamps" d="${lamps}"/></symbol>`))
const k=2.62,ox=256-single.parts[0].body[0][0][1]*0-single.width*k/2
const body=draw(single.parts[0].body,k,ox,424),eyes=draw(single.parts[0].lamps,k,ox,424)
fs.writeFileSync(new URL('art/icon.svg',out),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#16223c"/><stop offset=".62" stop-color="#40406b"/><stop offset="1" stop-color="#b96a72"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="url(#a)"/><path fill="#fff" fill-rule="evenodd" d="${body}"/><path fill="#ffc45a" d="${eyes}"/></svg>\n`)
console.log('The word is',view.join(' × '),'and',steel.length+lamps.length,'characters long')
