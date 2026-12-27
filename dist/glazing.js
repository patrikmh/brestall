import {wipers} from './wipers.js'

// Rear glass of the eight steel-roofed winter cars. See docs/bakrutor.md.
// Estimates from rear/plan views, in mm. Widths are full clear widths,
// extrapolated to the corners. The edge of the seal is outside the opening.
// span: bottom/top width, bottom/top radius, extra half-width at mid-height.
// inset: painted return + seal along the slope, from the deck and roof.
// sweep: centre setback relative to the corner at deck/roof, longitudinal bow.
// trim: width of the gasket/black mask and the optional bright insert.
// hatch: fraction of the deck half-width at which the joint continues.
export const rearGlass={
 1036:{span:[1288,1050,19,32, 9],inset:[43,44],sweep:[148,48,13],trim:[24,0]},
 1089:{span:[1180, 960,46,69,18],inset:[78,67],sweep:[ 86,47,14],trim:[17,0],hatch:.886},
  360:{span:[1260, 992,23,46, 9],inset:[49,40],sweep:[ 70,32, 7],trim:[23,0],hatch:.925},
 1201:{span:[1270,1018,12,22, 5],inset:[50,52],sweep:[107,32, 9],trim:[17,5]},
 1300:{span:[1402,1080,35,99,21],inset:[47,55],sweep:[181,52,15],trim:[26,0]},
 1079:{span:[1384,1046,27,73, 9],inset:[32,52],sweep:[ 54,24, 6],trim:[17,6]},
 1083:{span:[1426,1124,15,23, 4],inset:[36,50],sweep:[126,36, 7],trim:[22,8]},
  960:{span:[1336,1116,21,38, 6],inset:[44,51],sweep:[109,37, 8],trim:[28,0]}
}

// Front openings. The crown is the added bow at the centre, in mm.
// Allow a wider reveal for the rubber fitted screens of the older cars.
const windscreens={
 1036:{span:[1446,1174,27,43,16],inset:[35,40],trim:[24,0],crown:32},
 1089:{span:[1450,1192,41,59,19],inset:[43,42],trim:[27,0],crown:39},
  360:{span:[1432,1162,20,29, 8],inset:[38,35],trim:[28,0],crown:18},
 1201:{span:[1444,1210,17,28, 8],inset:[44,34],trim:[20,5],crown:24},
 1300:{span:[1528,1240,39,66,21],inset:[41,45],trim:[24,0],crown:36},
 1079:{span:[1450,1186,20,36, 7],inset:[32,35],trim:[25,6],crown:15},
 1083:{span:[1560,1324,23,26,10],inset:[38,39],trim:[26,7],crown:21},
  960:{span:[1518,1220,22,32,12],inset:[41,40],trim:[25,0],crown:26}
}

const {abs,PI,sin,cos,min,max,hypot,sqrt}=Math
const mix=(a,b,t)=>a+(b-a)*t
const steps=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
// All four edges form one loop. Traverse counterclockwise as seen from
// behind. Corner samples are shared with the one transparent glass grid.
function rim(xs,ts,point){
 return [...xs.map(x=>point(x,0)),...ts.slice(1).map(t=>point(1,t)),
  ...xs.slice(0,-1).reverse().map(x=>point(x,1)),...ts.slice(0,-1).reverse().map(t=>point(-1,t))]
}

function fitPane(ctx,{strip,columns,rows,edge,deck,roof},profile,front){
 const {model,glass,paint,mould,gap,bright,rubber}=ctx
 const sign=front?-1:1
 const [foot,head,rb,rt,bow]=profile.span.map(x=>x*.001)
 const [bottom,top]=profile.inset.map(x=>x*.001)
 const [seal,chrome]=profile.trim.map(x=>x*.001)
 const base=deck(0),high=roof(0),lo=edge(0),hi=edge(1)
 const rise=high[1]-base[1],run=sign*(base[2]-high[2]),rake=hypot(rise,run)
 const length=rake-bottom-top,ny=run/rake,nz=sign*rise/rake
 // Use the entire curved edge of the deck and of the roof as boundaries.
 // The backlight no longer bulges out between two straight transverse lines.
 const surface=([u,t,d])=>{
  const [x,y,z]=edge(t)
  const sill=deck(u),rail=roof(u)
  const curve=front?profile.crown*.001*sin(t*PI)*(1-u*u):0
  return [x*u+mix(sill[0]-u*lo[0],0,t),
   y+mix(sill[1]-lo[1],rail[1]-hi[1],t)+d*ny,
   z+mix(sill[2]-lo[2],rail[2]-hi[2],t)+d*nz-curve]
 }
 // Map a rounded rectangle to the tapered screen. Work in metres along
 // the pane so the corner radii and chrome reveal survive a change of rake.
 const halfWidth=v=>mix(foot,head,v)*.5+bow*sin(PI*v)
 const uv=(u,v,offset=0,depth=0)=>{
  const w=halfWidth(v)
  // Blend the transverse and longitudinal spans independently. Each
  // stops short of the tangent so a corner retains positive area even
  // when the renderer uses the same triangle diagonal on both sides.
  const r=(v<.5?rb:rt)+offset
  const corner=q=>{
   const a=max(0,1-max(0,q)/(.98*r))
   return r*(1-sqrt(1-a*a*.5))
  }
  const dx=abs(u)*corner(min(v,1-v)*(length+2*offset))
  const dy=corner((1-abs(u))*(w+offset))
  const t=(bottom+v*length+(2*v-1)*offset+(1-2*v)*dy)/rake
  const x=(w+offset)*u-Math.sign(u)*dx
  return [x/edge(t)[0],t,depth]
 }
 const pane=(u,v,d=0)=>surface(uv(u,v,0,d))
 const xs=steps(columns,q=>-cos(PI*q)),ts=steps(rows.length-1,q=>(1-cos(PI*q))*.5)
 const parallels=front?[...ts].reverse():ts
 strip(parallels.map(t=>xs.map(u=>pane(u,t))),glass)
 // Bands meet at identical vertices, without a second sheet of opaque
 // paint behind the glass or a floating tubular outline.
 let last=rim(xs,ts,uv)
 const band=(next,m)=>{
  const rings=[next.map(surface),last.map(surface)]
  strip(front?rings.reverse():rings,m)
  last=next
 }
 const bead=(width,d,m)=>band(rim(xs,ts,(u,v)=>uv(u,v,width,d)),m)
 bead(seal*(chrome?.23:.44),.0015,gap)
 if(chrome){
  const outer=seal*.59+chrome*.5
  bead(outer-chrome,.003,rubber)
  bead(outer,.005,bright)
 }
 bead(seal,.004,mould)
 const frame=last
 const boundary=rim(xs,rows,(u,t)=>[u,t,0])
 const surround=(f,d,m)=>band(frame.map(([u,t],i)=>{
  const [x,h]=boundary[i]
  return [mix(u,x,f),mix(t,h,f),d]
 }),m)
 // The liftbacks have a second, independent shut line around the hatch.
 const hatch=profile.hatch
 surround(.18,.005,hatch&&model===360?mould:paint)
 if(hatch)surround(.56,.004,model===360?mould:paint)
 surround(.79,.002,paint)
 surround(1,0,paint)
 return {pane,halfWidth,surface,ts}
}

export function fitBacklight(ctx,frame){
 const {model,mould,rubber,gpu,std,T}=ctx,{pipe,strip}=frame
 const profile=rearGlass[model],hatch=profile.hatch
 const {pane,halfWidth,surface,ts}=fitPane(ctx,frame,profile,false)
 if(hatch){
  // The hatch opens down to the lamps. Join its two seams to the lid,
  // rather than enclosing the glass in a second rectangular outline.
  // The door seam has a larger top radius than the seal. Run the
  // long sides independently of the rounded corners at the glass foot.
  const ceiling=model===360?.983:.96
  const radius=model===360?.041:.064
  const side=s=>[
   ...steps(18,t=>[s*hatch,t*(ceiling-radius),.0053*min(1,t*16)]),
   ...steps(6,t=>[s*(hatch-radius*(1-cos(t*PI/2))),ceiling-radius*(1-sin(t*PI/2)),.0053]).slice(1)
  ]
  const upper=steps(24,t=>[(hatch-radius)*(1-2*t),ceiling,.0053])
  pipe([...side(1),...upper.slice(1,-1),...side(-1).reverse()].map(surface),.0042,mould)
 }
 if(gpu){
  const heater=std(0x51392e,.58,.13,{side:T.DoubleSide})
  for(let j=1;j<12;j++)strip(steps(24,k=>[-.0016,.0016].map(d=>pane((2*k-1)*.94,j/12+d,-.0017))),heater)
  for(const s of [-1,1])strip(ts.slice(3,-3).map(t=>[.933,.942].map(u=>pane(s*u,t,-.0017))),heater)
 }
 if(hatch){
  const ford=model===1089
  const pivot=ford?-.394:-.29,centre=ford?.319:.245
  pipe([pane(pivot,-.028,.002),pane(pivot,-.028,.019)],.021,mould)
  pipe([pane(pivot,-.028,.002),pane(pivot,-.028,.028),pane(pivot+.18,.027,.029),pane(centre,.126,.023)],.009,mould)
  const blade=(k,d)=>pane(centre+(k-.5)*(ford?.88:.81),.126+.058*(k-.5),d)
  pipe(steps(16,k=>blade(k,.008)),.006,rubber)
  pipe(steps(10,k=>blade(.09+.82*k,.021-.012*(2*k-1)**2)),.005,mould)
  if(ford)pipe([pane(0,1.05),pane(0,1.05,.014)],.012,mould)
 }
 // A fixed-width lamp stays the same physical size on a narrow hatch.
 return (x,t)=>pane(x/halfWidth(t),t)
}

// Park the blades on the glass surface. Coordinates in the blade table
// are physical distances, independent of the width and rake of the pane.
export function fitWindscreen(ctx,frame){
 const {model,mould,rubber}=ctx,{pipe}=frame
 const {pane,halfWidth}=fitPane(ctx,frame,windscreens[model],true)
 const pt=(x,v,d)=>pane(x/halfWidth(v),v,d)
 const [left,right,a,b]=wipers[model],mono=b===null
 for(const [i,pin] of (mono?[a]:[a,b]).entries()){
  const x=pin*.001,L=(i?right:left)*.001
  const gap=min(i?.076:.057,halfWidth(.10)-x-L-.03)
  const blade=(u,d)=>pt(x+gap+u*L,.042+u*.026,d)
  const spindle=d=>pt(x,-.034,d)
  pipe([spindle(0),spindle(.024)],mono?.031:.016,rubber)
  const elbow=pt(x+(mono?.153:.081),-.021,.026)
  pipe([spindle(.023),elbow,blade(.45,.028),blade(.51,.029)],.009,mould)
  if(mono)pipe([spindle(.024),elbow,blade(.19,.028)],.019,mould)
  pipe(steps(14,k=>blade(k,.006)),.006,rubber)
  pipe(steps(10,k=>blade(.09+.82*k,.023-.012*(2*k-1)**2)),.005,mould)
  pipe([blade(.457,.025),blade(.545,.025)],.01,mould)
 }
 return pane
}
