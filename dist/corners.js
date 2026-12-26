// The glass, gasket, rolled edge and return of the wing are cut from
// the same stations. Dimensions here are in metres, before coachwork.js.
const mix=(a,b,t)=>a+(b-a)*t, sq=x=>x*x, clamp=x=>Math.max(0,Math.min(x,1))
export function insert(body,loft,rows,m,flip,uv=false){
 const obj=loft(body,rows,m),g=obj.geometry,idx=g.index.array
 if(flip){
  for(let n=0;n<idx.length;n+=3){const i=idx[n];idx[n]=idx[n+1];idx[n+1]=i}
  g.computeVertexNormals()
 }
 // Uniform pitch across the face and the radius, including the side return.
 if(uv){
  let j=0
  for(const row of rows){
   const lengths=[0]
   for(let i=1;i<row.length;i++){
    const [x,y,z]=row[i-1],[a,b,c]=row[i]
    lengths.push(lengths[i-1]+Math.hypot(a-x,b-y,c-z))
   }
   for(const u of lengths)g.attributes.uv.setXY(j++,u/lengths.at(-1),uv[rows.indexOf(row)])
  }
 }
 return obj
}
export function flankWidth(old,z,h){
 return (old?.884:.895)-(old?.028:.018)*sq((h-.649)*3.1)
     +.007*Math.sin((z+.41)*1.39)-.006*sq(Math.cos(z*2.27))
}
function fillet(dist,r){
 const t=clamp(1-dist/r)
 return r*(1-Math.sqrt(1-t*t))
}
export function gateLine(old,y){
 const k=clamp((y-.489)/.423)
 return (old?.739:.724)+(old?.016:.006)*k-(old?.051:.008)*sq(1-k)
}
// u increases outwards across each lamp. The outermost edge leans back with
// the bonnet on the front and returns into the pressed quarter on the rear.
export function corner({body,loft,old,wagon=false,s,front=false,x0,lo,hi,paint,rubber,gap,bright,mould,gpu}){
 const dir=front?-1:1,flip=dir*s<0,sedan=!front&&!wagon
 const span=hi-lo,tail=front?-2.163:2.178
 const thickness=front?.012:.015
 function section(y,d=0){
  const t=clamp((y-lo)/span),h=y-.652
  const dx=fillet(Math.min(y-lo,hi-y),front?.014:.016)
  const end=front?2.227+(old?.053:.045)*t+dx:
   wagon?(old?2.274:2.284)+.01*t+dx:(old?2.284:2.274)+.006*t+dx
  const tip=front?(old?2.403:2.407)-(old?.036:.028)*t:
   (wagon?2.37:2.368)-.007*sq(h*5)-.002*t
  const x=flankWidth(old,dir*end,Math.min(y,.897))-(front?.005+.009*t:sedan?.007+.009*sq(1-t):.004+.005*sq(t))
  const r=front?(old?.067:.06):sedan?(old?.05:.044):(old?.057:.046)
  const begin=front?x0:wagon?gateLine(old,y)+.006:x0
  const r0=front?.006:sedan?.006:.012
  const l=begin+fillet(Math.min(y-lo,hi-y),r0)
  const edges=sedan?(old?[l,.486,.641]:[l,.487,.659]):[l]
  const pts=edges.map(a=>[s*a,y,dir*(tip+d-.008*sq(a))])
  // All points are offset along the local outward normal, not scaled
  // radially from the car. A seal stays the same width around a bend.
  const cz=tip-.008*sq(x-r)-r
  for(const a of [0,.16,.36,.61,.88,1.14,1.39,Math.PI*.5]){
   pts.push([s*(x-r+Math.sin(a)*(r+d)),y,dir*(cz+Math.cos(a)*(r+d))])
  }
  pts.push([s*(x+d),y,dir*end])
  return pts
 }
 const heights=[lo,lo+.002,lo+.006,lo+.014,lo+.034,lo+.39*span,lo+.62*span,hi-.038,hi-.016,hi-.006,hi-.002,hi]
 const strip=(pairs,m)=>insert(body,loft,pairs.map(([h,d])=>section(h,d)),m,flip)
 const rim=(bottom,top,d,m)=>strip([[bottom,d],[top,d]],m)
 // Rubber under the glass also shows through the narrow joints.
 strip(heights.map(y=>[y,-.0048]),gap)
 for(const edge of [0,-1]){
  const ext=edge===0?-s*.004:0
  const rows=heights.map(h=>{
   const line=d=>section(h,d).at(edge)
   const [x,y,z]=line(-.001)
   return [line(-thickness),line(-.002),[x+ext,y,z-(edge===0?0:dir*.0035)],line(-.005)]
  })
  insert(body,loft,rows,rubber,edge===0?!flip:flip)
 }
 // Painted lip between the end of the lens and the uncut wing.
 const returns=heights.map(h=>{
  let [x,y,z]=section(h).at(-1)
  let a=flankWidth(old,tail,y)
  return [[x-s*.01,y,z-dir*.0028],[x-s*.003,y,z-dir*.0037],[x+s*.0004,y,z-dir*.0064],
     [x+s*.0014,y,z-dir*.011],[s*mix(Math.abs(x)+.001,a,.67),y,mix(z,tail,.6)],[s*(a-.0002),y,tail]]
 })
 insert(body,loft,returns,paint,flip)
 // Bevel only the exposed edge. UV remains continuous across the wrap.
 function pane(low,high,m,i=0,end=0){
  const dh=high-low
  const bevel=Math.min(front?.0027:.0035,dh*.1)
  let cuts=gpu?[0,bevel,dh*.27,dh*.6,dh-bevel,dh]:[0,dh*.5,dh]
  const rows=cuts.map((h,k)=>{
   const w=Math.min(dh-h,h)
   const line=section(low+h,w<.001?-.0026:-.00085+(front?.00085:.00245)*Math.sin(h*Math.PI/dh))
   let piece=end?line.slice(i,end+1):line.slice(i)
   const inset=(idx,sgn)=>{
    const p=piece[idx],q=piece[idx+sgn],delta=Math.hypot(p[0]-q[0],p[2]-q[2])
    if(delta>.009){let v=.00115/delta;p[0]=mix(p[0],q[0],v);p[2]=mix(p[2],q[2],v)}
   }
   inset(0,1);inset(piece.length-1,-1)
   if(!front){
    // Bow the flat part of each lens up to the quarter's tangent.
    // Leave the corner radius and all seal coordinates alone.
    const [a,b]=piece
    const crown=(sedan?.0038:.0026)*Math.sin(Math.PI*h/dh)
    const fractions=gpu?[.035,.22,.5,.78,.965]:[.5]
    piece.splice(1,0,...fractions.map(u=>[mix(a[0],b[0],u),a[1],
     mix(a[2],b[2],u)+crown*4*u*(1-u)]))
   }
   return piece
  })
  return insert(body,loft,rows,m,flip,cuts.map(t=>t/dh))
 }
 return {section,rim,strip,pane,flip,returns}
}

// In the software renderer the same UVs feed small prelit images.
// Store off/on states once, shared by every car. A blinking bulb only
// switches image pointers and still uses the body's inverse-depth test.
const panes=new Map()
export function softwarePane(mesh,kind,wrapped,on){
 const key=kind+'_'+wrapped
 let images=panes.get(key)
 if(!images){
  const front=kind==='head',round=kind==='spot',white=front||round||kind==='clear'||kind==='back'
  const orange=kind==='amber',running=kind==='tail'||kind==='running'
  const w=front?128:wrapped?100:64,h=front?80:round?64:48
  const filter=white?[157,171,187]:orange?[211,92,16]:[146,15,28]
  const tint=white?[255,235,195]:orange?[255,152,24]:[255,26,10]
  function bake(lit){
   const data=new Uint8ClampedArray(w*h*4)
   const level=front?(lit?1.34:.72):running?(lit?1.84:.699):lit?(white?1.07:1.75):0
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=(i+.5)/w,v=1-(j+.5)/h
    const a=(u-(wrapped?.288:.5))*(wrapped?3.79:2.1),b=2*(v-(running&&wrapped?.602:.5))
    const d=a*a+b*b
    const rib=Math.cos((front?40:wrapped?27:16)*Math.PI*u)
    const row=Math.cos((front?8:17)*Math.PI*v)
    const fleck=1+rib*.098+row*(front?.068:.072)+row*rib*.104
    const parabolic=Math.exp(-((Math.sqrt(d)-.67)**2)*51)
    const mirror=.515+.205*v+.23*Math.exp(-d*1.6)+.14*Math.cos(d*15)*Math.exp(-2*d)+.107*parabolic
    const edge=round?1:Math.min(1,.50+Math.min(u,1-u,v,1-v)*10)
    const glint=41*Math.exp(-Math.abs(v-.888)*33)+24*Math.exp(-Math.abs(v-.15)*24)+6*(1+rib)+18*parabolic*(1+rib*row)
    const lensEdge=!front&&!round&&((running&&wrapped&&v<.226)||v<.063||v>.958)
    const core=Math.exp(-d*23),bowl=Math.exp(-d*3)
    const light=level*(.048+.74*bowl+.53*core)
    const p=(j*w+i)*4
    for(let k=0;k<3;k++){
     data[p+k]=edge*(fleck*(filter[k]*mirror+tint[k]*light)+glint+core*level*(white?95:38))*(lensEdge?.63:1)
    }
    data[p+3]=255
   }
   return {width:w,height:h,data}
  }
  images=[bake(false),null]
  images[1]=on?bake(true):images[0]
  panes.set(key,images)
 }
 mesh.userData.lens=on?()=>images[+!!on()]:()=>images[0]
}
