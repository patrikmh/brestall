import * as T from './three.module.js'
import {casterMesh} from './occlusion.js'
import {mergeGeometries} from './geometry.js'
// A shared sheet keeps the parked cars' Fresnel ridges, amber corners,
// rear prisms, grille insert and wheel centres in one batch per car.
let fleetSheet
function optics(canvas){
 if(fleetSheet)return fleetSheet
 const sheet=canvas(1024,512,c=>{
  for(let i=0;i<4;i++){
   c.save();c.translate(i%2*512,Math.floor(i/2)*216)
   const colors=[['#293746','#d8e6eb','#8392a5','#344357','#ccd8dc'],['#622906','#ffc35b','#ea8418','#8e3809','#ffaf3d'],['#290615','#de3637','#a2091b','#4a0712','#e53c3e'],['#15232c','#eaf3fb','#8998ac','#131923','#7d9bb8']][i]
   const b=c.createLinearGradient(0,0,0,216)
   colors.forEach((v,j)=>b.addColorStop([0,.17,.42,.74,1][j],v))
   c.fillStyle=b;c.fillRect(0,0,512,216)
   for(let cx of [132,368]){
    const bulb=c.createRadialGradient(cx,104,2,cx,104,104)
    bulb.addColorStop(0,'#ffffecaa');bulb.addColorStop(.14,'#f8ead244');bulb.addColorStop(.64,'#acbecc00');bulb.addColorStop(.87,'#e1eef23d');bulb.addColorStop(1,'#0f20342b')
    c.fillStyle=bulb;c.fillRect(cx-105,0,212,214)
   }
   for(let j=0;j<512;j+=i===0?10:14){
    c.fillStyle='#0c152745';c.fillRect(j,0,4,216);c.fillStyle='#fffef15d';c.fillRect(j+4,0,2,216)
   }
   for(let j=0;j<216;j+=i===0?54:15){
    c.fillStyle='#1d102340';c.fillRect(0,j,512,4);c.fillStyle='#ffffff3d';c.fillRect(0,j+4,512,2)
   }
   c.strokeStyle='#18202a';c.lineWidth=13;c.strokeRect(0,0,512,216);c.restore()
  }
  c.fillStyle='#09121d';c.fillRect(0,432,1024,80)
  for(let x=0;x<780;x+=18){c.fillStyle='#586572';c.fillRect(x,433,5,80);c.fillStyle='#101a25';c.fillRect(x+5,433,7,80)}
  for(const [x,name] of [[820,'SAAB'],[900,'T'],[980,'4WD']]){
   c.fillStyle='#142336';c.fillRect(x-40,433,80,78)
   c.strokeStyle='#b9cddd';c.lineWidth=3;c.beginPath();c.arc(x,472,36,0,2*Math.PI);c.stroke()
   c.fillStyle='#f0f3f5';c.font=name==='T'?'bold 49px sans-serif':'bold 20px sans-serif';c.textAlign='center';c.fillText(name,x,name==='T'?488:480)
  }
 })
 sheet.anisotropy=4
 return fleetSheet=new T.MeshStandardMaterial({map:sheet,emissiveMap:sheet,emissive:0x595760,roughness:.27,metalness:.18})
}

// Outline curves. Monotone between the measured points, with an open crease
// wherever two pressings really meet at an angle (cowl, header, tailgate).
function outline(points,creases){
 const cuts=[points[0][0],...creases,points.at(-1)[0]],runs=[]
 for(let i=1;i<cuts.length;i++)runs.push(points.filter(p=>p[0]>=cuts[i-1]-1e-6&&p[0]<=cuts[i]+1e-6))
 const slopes=runs.map(run=>run.map((p,i)=>p.slice(1).map((v,k)=>{
  const back=i?(v-run[i-1][k+1])/(p[0]-run[i-1][0]):null,on=i<run.length-1?(run[i+1][k+1]-v)/(run[i+1][0]-p[0]):null
  return back===null?on:on===null?back:back*on<=0?0:2/(1/back+1/on)})))
 return z=>{
  const r=Math.max(0,runs.findIndex(run=>z<=run.at(-1)[0])),run=runs[z>points.at(-1)[0]?runs.length-1:r],m=slopes[runs.indexOf(run)]
  z=Math.max(run[0][0],Math.min(run.at(-1)[0],z))
  const i=Math.max(1,run.findIndex(p=>p[0]>=z)),a=run[i-1],b=run[i],h=b[0]-a[0],t=(z-a[0])/h,u=t*t,v=u*t
  return a.slice(1).map((y,k)=>(2*v-3*u+1)*y+(v-2*u+t)*h*m[i-1][k]+(3*u-2*v)*b[k+1]+(v-u)*h*m[i][k])
 }
}
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),mix=(a,b,t)=>a+(b-a)*t
const ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const span=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n))

// Wind-packed snow on a car that has not moved since morning.
let blanket
function snowCap(firn){
 if(blanket)return blanket
 const m=blanket=new T.MeshStandardMaterial({color:0xdde7f1,roughness:.93,metalness:0,side:T.DoubleSide,envMapIntensity:.9})
 m.userData.shared=true
 m.customProgramCacheKey=()=>'snowcap'
 m.onBeforeCompile=shader=>{
  shader.uniforms.crustMap={value:firn}
  shader.vertexShader='varying vec3 cap;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncap=position;')
  shader.fragmentShader='varying vec3 cap;uniform sampler2D crustMap;\n'+shader.fragmentShader
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 coarse=texture2D(crustMap,cap.xz*.83).rgb,fine=texture2D(crustMap,cap.xz*3.1+.4).rgb;
 vec2 tilt=(coarse.rg-.505)*.55+(fine.rg-.505)*.5;
 normal=normalize(normal+(viewMatrix*vec4(tilt.x,0.,tilt.y,0.)).xyz);
 diffuseColor.rgb*=.84+.27*coarse.b;`)
   .replace('#include <opaque_fragment>',`
 vec3 cell=floor(cap*340.);
 float glitter=fract(sin(dot(cell,vec3(12.99,78.23,37.72)))*43758.55);
 outgoingLight+=vec3(.55,.63,.75)*step(.9935,glitter)*pow(max(0.,dot(normalize(vViewPosition),normal)),6.)*.5*(1.-smoothstep(.004,.02,length(fwidth(cap))));
 #include <opaque_fragment>`)
 }
 return m
}

// Parked cars. The four outlines, their lamps and their trim are kept as short
// tables; the panels are drawn from them as continuous surfaces with rounded
// corners, open wheel arches, real window openings and a furnished cabin.
// Positive Z is the front, in metres.
export function parked({g,type,x,col,metallic=0,weather,finish,std,flat,mesh,tube,cyl,box,loft,rounded,label,canvas,fuse,alloy,bright,mould,rubber,tyreShape,firn,shade,R,isTouch}){
 const {abs,sin,cos,sqrt,PI}=Math,saab=type==='Saab',lc=type==='Toyota',ev=type==='Tesla',van=type==='Van'
 const half=saab?.849:van?.985:.934,ax=lc?1.365:saab?1.268:van?1.67:1.438,tyre=lc?.394:van?.35:ev?.339:.318,f=lc?2.264:saab?2.253:van?2.7:2.324
 const gpu=!!R.isWebGLRenderer,fine=gpu&&!isTouch
 const base=gpu?new T.MeshPhysicalMaterial({color:col,specularIntensity:.4,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:1.4,side:T.DoubleSide}):std(col,ev?.213:.362,.25,{side:T.DoubleSide})
 base.userData.metallic=metallic
 const outlineOf={sill:lc?1.1:van?1.12:.9,header:lc?1.8:van?2.08:1.36}
 const coat=weather(base,false,ax,outlineOf),glass=weather(std(0x243849,.166,.61,{side:T.DoubleSide,transparent:gpu,depthWrite:!gpu}),true,ax,outlineOf)
 if(gpu)glass.forceSinglePass=true
 const red=std(0xa01113,.24,.25),ice=gpu?snowCap(firn):std(0xd8e6ee,.77,.02,{side:T.DoubleSide}),orange=std(0xe78416,.3),smoke=std(0x354053,.25,.5),head=std(0xbcced3,.14,.56),chrome=std(0xcfd4d8,.22,.59),shadow=std(0x0b121a,.7,.04,{side:T.DoubleSide})
 // Nobody parks quite straight.
 g.rotation.y+=sin(x)*.05
 // Station, belt, roofline and half width at the drip rail.
 const points=lc?[[-f,.985,1.12,.84],[-2.192,1.08,1.31,.84],[-2.133,1.09,1.789,.775],[-2.052,1.09,1.852,.77],[-1.95,1.09,1.87,.77],[.54,1.09,1.87,.77],[.699,1.09,1.841,.76],[1.179,1.088,1.126,.805],[2.125,1.064,1.124,.788],[f,1.006,1.067,.742]]:
 van?[[-f,1.06,2.0,.86],[-2.64,1.1,2.09,.865],[-2.45,1.11,2.13,.87],[-.6,1.12,2.155,.875],[1.05,1.12,2.14,.87],[1.34,1.115,2.075,.86],[2.17,1.09,1.17,.88],[2.42,1.03,1.09,.86],[f,.9,.94,.8]]:
 saab?[[-f,.76,.852,.68],[-2.08,.827,.948,.72],[-1.76,.856,1.043,.717],[-1.34,.88,1.236,.672],[-.906,.897,1.396,.674],[-.724,.901,1.432,.669],[-.4,.903,1.449,.665],[.26,.905,1.436,.66],[.457,.901,1.386,.667],[.836,.89,.953,.721],[1.053,.869,.935,.743],[1.89,.81,.875,.733],[2.12,.757,.835,.71],[f,.715,.788,.645]]:
 [[-f,.845,.943,.675],[-2.188,.929,1.023,.713],[-1.924,.964,1.059,.717],[-1.609,.978,1.122,.722],[-1.175,.959,1.295,.706],[-.704,.93,1.421,.675],[-.349,.901,1.462,.667],[.022,.88,1.462,.659],[.291,.874,1.432,.653],[.559,.86,1.335,.679],[1.072,.819,.934,.779],[1.27,.787,.855,.804],[1.66,.765,.813,.772],[1.997,.701,.758,.708],[2.205,.645,.704,.652],[f,.559,.605,.535]]
 const profile=outline(points,lc?[-2.133,.699,1.179]:van?[1.34,2.17]:saab?[.457,.836]:[1.072])
 const cabin=lc?[-2.133,1.179]:van?[-2.64,2.17]:saab?[-1.76,.836]:[-1.924,1.072]
 // Glazed length of the side, the front edge of the roof and its rear edge.
 const roof=lc?[-2.06,.69]:van?[-2.5,1.33]:saab?[-.86,.45]:[-.62,.33]
 const radius=tyre+(lc?.076:van?.06:.042),corner=lc?.11:van?.15:saab?.1:.35,shoulder=.055
 const plan=z=>half-(ev?.231:.083)*Math.max(0,(abs(z)-1.77)/(f-1.77))**2*(ev&&abs(z)>f-corner?0:1)-(ev?.026*ease(1.7,f-corner,abs(z)):0)+(ev?.012*cos(4*z)*(1-ease(1.4,1.9,abs(z))):0)
 const sill=lc?.358:van?.29:ev?.176:.232,skirt=lc?.42:van?.33:ev?.156:.262
 const arch=z=>{const d=abs(abs(z)-ax);return d>radius?mix(sill,skirt,ease(ax+radius,f-corner,abs(z))):tyre+sqrt(Math.max(0,radius**2-d**2))}
 const swell=ev?[[[.152,.049],[.175,.105],[.244,.113],[.346,.115],[.429,.088],[.529,.041],[.561,.028],[.585,.009],[.605,-.004]],[[.155,.017],[.19,.084],[.288,.114],[.338,.124],[.452,.138],[.491,.125],[.533,.076],[.683,.045],[.819,.035],[.91,.02],[.936,-.004]]]:null
 const bulge=(y,front)=>{
  if(!ev)return .012*(1-((y-.62)/.4)**2)
  const t=swell[front?0:1];if(y<=t[0][0])return t[0][1];if(y>=t.at(-1)[0])return t.at(-1)[1]
  const i=t.findIndex(p=>p[0]>=y),[a,b]=[t[i-1],t[i]];return mix(a[1],b[1],ease(a[0],b[0],y))}
 // Walk around the car: tail, rear corner, flank, front corner, nose.
 const wide=plan(f-corner),face=wide-corner,bow=ev?.033:.02
 const wraps=fine?8:5,across=fine?6:4,ends=e=>{
  const list=span(0,face,across).map(u=>({x:u,z:e*(f-bow*(u/face)**2),nx:0,nz:e,w:1})).slice(0,-1)
  for(const t of span(0,1,wraps)){const a=PI*.5*(1-t);list.push({x:face+corner*cos(a),z:e*(f-corner-bow+(corner)*sin(a)),nx:cos(a),nz:e*sin(a),w:sin(a)**2})}
  return list}
 const flank=new Set(span(-f+corner+bow,f-corner-bow,fine?46:28).slice(1,-1).filter(z=>abs(abs(z)-ax)>radius+.03))
 for(const s of [-1,1]){for(const t of span(0,PI,fine?26:16))flank.add(s*ax-radius*cos(t));for(const e of [-1,1])flank.add(s*ax+e*(radius+.0012))}
 for(const z of [...cabin,...roof])if(abs(z)<f-corner-bow)flank.add(z)
 const ring=[...ends(-1),...[...flank].sort((a,b)=>a-b).map(z=>({x:plan(z),z,nx:1,nz:0,w:0})),...ends(1).reverse()]
 // Height of the hood, deck or roof at any point, crowned across the car.
 const edgeX=z=>{const c=f-corner-bow,a=abs(z);if(a<=c)return plan(z)-shoulder;const k=clamp((a-c)/(corner-shoulder));return face+(corner-shoulder)*sqrt(Math.max(0,1-k*k))}
 const crown=(z,u)=>{
  const [h,t,q]=profile(clamp(z,-f,f)),X=Math.max(face,edgeX(z)),n=Math.min(q,X-.03),x=abs(u)*X
  if(x<=n){const k=x/n;return t+.021*(1-k*k)-.021*k**7}
  const k=(x-n)/(X-n),y0=t-.021;return mix(y0,h+.008,k*k*(3-2*k)*.45+k*.55)}
 // Sill to waist. Over a tall arch the same rows are simply packed closer.
 const levels=(low,top)=>{const k=clamp((top-low)/.27,.05);return [[-.062,low],[-.03,low+.003*k],[-.011,low+.014*k],[-.002,low+.036*k],...span(low+.085*k,top-.105*k,fine?6:3).map(y=>[-.005*((y-.62)/.22)**2+.004,y]),[-.001,top-.072*k],[-.006,top-.046*k],[-.0155,top-.024*k],[-.03,top-.005*k],[-.045,top+.005],[-shoulder,top+.008]]}
 const shell=ring.map(p=>{
  const tail=abs(p.z)>f-corner,low=tail?skirt:arch(p.z),zt=p.z-p.nz*shoulder,top=(p.w===1&&p.nx===0?crown(zt,p.x/face):profile(zt)[0]+.008)-.008
  return levels(low,Math.max(top,low+.02)).map(([d,y],i)=>{const o=d*(i>5&&p.z<0&&(lc||van)?1-p.w:1)+p.w*bulge(y,p.z>0);return [p.x+p.nx*o,y,p.z+p.nz*o]})})
 const skins=[]
 for(const s of [-1,1])skins.push(loft(g,(s>0?shell:[...shell].reverse()).map(row=>row.map(([x,y,z])=>[s*x,y,z])),coat))
 // Hood and deck meet the last row of the shell exactly.
 const us=span(-1,1,fine?20:12)
 for(const [a,b] of [[-f+shoulder,cabin[0]],[cabin[1],f-shoulder]]){
  const nose=b>0,lo=nose?a:a+bow,hi=nose?b-bow:b
  const rows=[...new Set([...span(lo,hi,fine?16:9),...points.map(p=>p[0]).filter(z=>z>lo&&z<hi)])].sort((p,q)=>p-q).map(z=>us.map(u=>[u*edgeX(z),crown(z,u),z]))
  // The last row bows out with the front (or tail) panel below it.
  const e=nose?1:-1,last=us.map(u=>{const z=e*(f-shoulder-bow*u*u);return [u*face,crown(z,u),z]})
  nose?rows.push(last):rows.unshift(last)
  skins.push(loft(g,rows,coat))
 }

 // Greenhouse. The glass sits a little inside the frames around it.
 const frame=(s,z,k,out=0)=>{const [h,t,q]=profile(z),b=plan(z);return [s*(mix(b-.066,q+.006,k)+.011*sin(PI*k)+out),mix(h+.012,t-.026,k),z]}
 const stations=[...new Set([...span(cabin[0],cabin[1],fine?34:20),...points.map(p=>p[0]).filter(z=>z>=cabin[0]&&z<=cabin[1]),...roof])].sort((a,b)=>a-b)
 const ks=[0,.2,.4,.6,.8,1]
 // Bands: paths over the side of the cabin with a flat, softly edged section.
 const band=(s,path,w,m,lift=.004)=>loft(g,path.map(([z,k])=>[[-.5,-.01],[-.46,lift],[-.2,lift+.003],[.2,lift+.003],[.46,lift],[.5,-.01]].map(([u,o])=>{const zz=clamp(z+u*w,cabin[0],cabin[1]);return frame(s,zz,k,o)})),m)
 const rail=(s,zs,k,section,m)=>loft(g,zs.map(z=>{const p=frame(s,z,k);return section.map(([a,b])=>[p[0]+s*a,p[1]+b,p[2]])}),m)
 const pillars=lc?[[1.17,.71,.085,coat],[.19,.17,.1,coat],[-.817,-.78,.1,coat],[-2.05,-2.03,.13,coat]]:van?[[2.15,1.36,.1,coat],[.47,.45,.09,coat]]:
  saab?[[.834,.454,.075,coat],[-.468,-.385,.09,mould],[-1.6,-.93,.17,coat]]:[[1.07,.35,.08,coat],[.027,-.13,.075,mould],[-1.79,-.98,.1,coat]]
 for(const s of [-1,1]){
  if(van){
   const cargo=stations.filter(z=>z<=.47)
   skins.push(loft(g,cargo.map(z=>ks.map(k=>frame(s,z,k,.006))),coat))
   loft(g,[.47,...stations.filter(z=>z>.47)].map(z=>ks.map(k=>frame(s,z,k))),glass)
   // Pressed panel with a raised field and the runner for the sliding door.
   for(const [a,b] of [[-2.38,-1.02],[-.92,.38]]){
    const lip=(i,o)=>[[a+i,.12+i],[b-i,.12+i],[b-i,.9-i],[a+i,.9-i]].map(([z,k])=>frame(s,z,k,o))
    loft(g,[lip(0,.0065),lip(.012,.013),lip(.016,.0135),lip(.046,.0135),lip(.05,.013),lip(.062,.008),lip(.066,.0075),lip(.3,.0075)].map(r=>[...r,r[0]]),coat)
   }
   rail(s,span(-2.3,-.98,6),.045,[[.007,-.018],[.018,-.016],[.018,.012],[.007,.016]],mould)
  }else loft(g,stations.map(z=>ks.map(k=>frame(s,z,k))),glass)
  // Waist seal and the rolled rail over the doors.
  rail(s,stations,0,[[-.012,.008],[.007,.01],[.013,.004],[.013,-.008],[.004,-.012]],ev?chrome:mould)
  rail(s,stations.filter(z=>z<=roof[1]+.02),1,[[.004,-.03],[.011,-.024],[.013,-.004],[.006,.015],[-.012,.0265],[-.034,.0285]],coat)
  rail(s,stations.filter(z=>z>=roof[1]-.02),1,[[.002,-.05],[.01,-.04],[.012,-.006],[.005,.012],[-.018,.0235],[-.046,.0255]],coat)
  rail(s,stations.filter(z=>z<=roof[1]),1,[[.012,-.032],[.0155,-.028],[.0155,-.021],[.011,-.018]],ev?chrome:mould)
  for(const [a,b,w,m] of pillars)band(s,span(0,1,7).map(k=>[mix(a,b,k),k]),w,m)
  if(gpu){
   // Weather strip on both sides of every post.
   for(const [i,[a,b,w]] of pillars.entries())for(const e of lc&&i===3?[1]:[-1,1])tube(g,span(.04,.94,4).map(k=>frame(s,clamp(mix(a,b,k)+e*(w*.5+.004),cabin[0]+.01,cabin[1]-.01),k,.003)),.0062,rubber)
   const end=cabin[1],zp=lc?1.157:saab?.799:van?2.12:.974,hp=profile(zp)[1]+.016
   tube(g,[[s*.063,hp,zp],[s*.17,hp+.009,zp-.009],[s*.619,hp-.019,zp+.009]],.011,rubber)
   tube(g,[[s*.549,hp-.009,zp+.022],[s*.369,hp+.018,zp],[s*.307,hp+.012,zp-.003]],.008,rubber)
  }
  // Shut lines run down the flank and follow the arch behind them.
  const side=(y,z)=>{const top=profile(z)[0],row=levels(arch(z),top),i=clamp(row.findIndex(r=>r[1]>=y),1,row.length-1),[a,b]=[row[i-1],row[i]];return plan(z)+mix(a[0],b[0],clamp((y-a[1])/(b[1]-a[1])))}
  const cut=(z0,to=z0)=>{const top=profile(z0)[0]+.004,low=arch(to)+.02;tube(g,span(0,1,8).map(t=>{const y=mix(top,low,t),z=mix(z0,to,ease(.35,1,t));return [s*(side(y,z)+.0006),y,z]}),.0042,shadow)}
  const front=lc?1.14:saab?.8:van?1.27:1.03
  for(const z of lc?[front,.19,[-.817,-.86]]:saab?[front,-.45]:van?[front,.47]:[front,.03,[-.98,-.93]])Array.isArray(z)?cut(...z):cut(z)
  const handles=saab?[-.315]:lc?[.303,-.648]:van?[.62,-.86]:[.185,-.849]
  for(const a of handles){
   const y=profile(a)[0]-.094
   rounded(g,s*(side(y,a)+.002),y,a,.026,ev?.022:.048,ev?.214:.15,ev?chrome:mould,.01,2)
   if(!ev)rounded(g,s*(side(y,a)+.017),y+.009,a,.014,.017,.122,lc?chrome:alloy,.006,2)
  }
  // Mirror: shell, stem and silvered glass facing the driver.
  const m=lc?.991:saab?.648:van?1.9:.914,my=profile(m)[0]+(van?.22:.109),mh=van?.3:lc?.21:.122
  rounded(g,s*(half+.052),my,m,.188,mh,.15,ev?coat:mould,.045,3)
  rounded(g,s*(half-.05),my-.045,m,.12,.055,.08,mould,.02,2)
  rounded(g,s*(half+.054),my,m-.076,.155,mh-.036,.012,bright,.005,2)
  if(!ev){
   const y=lc?.6:van?.56:.5,a=-ax+radius+.012,b=ax-radius-.012
   rounded(g,s*(half+.004),y,(a+b)/2,.03,.092,b-a,mould,.012,2)
   rounded(g,s*(half+.0195),y+.027,(a+b)/2,.006,.011,b-a,lc?0xc0ad62:alloy,.003)
  }
  rounded(g,s*(half-.06),(lc?.3:van?.25:ev?.17:.2),0,.12,.1,2*(ax-radius)-.02,lc?alloy:mould,.03,2)
  for(const e of [-1,1]){
   // Arch liner, rolled lip and, on the off-roader, a moulded flare.
   const z=ax*e,ringAt=(r,t)=>[tyre+r*sin(t),z+r*cos(t)]
   const arcs=span(0,PI,fine?26:16)
   loft(g,arcs.map(t=>[[half-.34,radius+.012],[half-.05,radius+.006],[half-.012,radius]].map(([X,r])=>{const [y,q]=ringAt(r,t);return [s*Math.min(X,plan(q)-.008),y,q]})),shadow)
   cyl(g,s*(half-.33),tyre+.02,z,radius+.01,.05,shadow,24).rotation.z=PI*.5
   const flare=lc?.034:saab?.014:van?.012:.008,wideLip=lc?.074:.034
   loft(g,arcs.map(t=>[[-.004,-.012],[-.002,flare*.7],[.006,flare],[wideLip*.6,flare*.86],[wideLip,-.003]].map(([d,o])=>{const [y,q]=ringAt(radius+d,t);return [s*(side(y,q)+o),y,q]})),lc?mould:coat)
   // Tyre with the same blocks as the driven cars, and a rim per make.
   const hub=new T.Group();hub.position.set(s*(half-(lc?.098:van?.12:.105)),tyre,z);hub.rotation.x=.4*e+s;hub.updateMatrix()
   const put=o=>{o.updateMatrix();o.matrix.premultiply(hub.matrix);o.matrix.decompose(o.position,o.quaternion,o.scale);g.add(o);return o}
   const k=tyre/.3275
   if(tyreShape){const t=new T.Mesh(tyreShape,rubber);t.scale.set(lc?1.05:van?.92:.94,k,k);put(t)}
   else put(cylinder(tyre,.21,rubber,24))
   const r0=tyre*(ev?.735:lc?.6:.61),depth=lc?.1:.098
   const dish=(profile,m)=>{const l=new T.Mesh(new T.LatheGeometry(profile.map(([r,d])=>new T.Vector2(r,d)),fine?40:26),m);l.rotation.z=-s*PI/2;return put(l)}
   if(gpu){
    dish([[r0+.004,depth-.004],[r0+.002,depth+.008],[r0-.006,depth+.01],[r0-.014,depth],[r0-.022,depth-.03],[r0-.03,.02]],alloy)
    dish([[r0-.026,.03],[.03,.03]],shadow)
    // Ventilated disc behind the spokes.
    dish([[r0*.8,.036],[r0*.8,.05],[r0*.44,.05],[r0*.42,.066],[.0,.066]],smoke)
   }else put(cylinder(r0,.216,alloy,18))
   const n=ev?10:saab?3:van?0:6,metal=ev?smoke:chrome
   for(let i=0;i<n;i++){
    const a=2*PI*i/n+.3,w0=ev?.02:saab?.05:.026,w1=ev?.026:saab?.074:.034,twist=ev?.1:saab?.16:0
    const spoke=[[.05,w0*1.25,depth+.004],[r0*.34,w0,depth+.012],[r0*.68,(w0+w1)*.5,depth+.008],[r0-.012,w1,depth-.004]].map(([r,w,d],j)=>[[-w,d-.028],[-w,d-.004],[-w*.72,d],[w*.72,d],[w,d-.004],[w,d-.028]].map(([o,q])=>{
     const b=a+twist*(r/r0)**2;return [s*q,r*cos(b)-o*sin(b),r*sin(b)+o*cos(b)]}))
    const m=loft(g,spoke,metal);g.remove(m);put(m)
   }
   if(van&&gpu){
    dish([[r0-.022,depth-.008],[r0*.8,depth-.01],[r0*.74,depth+.006],[r0*.5,depth+.018],[r0*.4,depth+.012],[.05,depth+.014],[0,depth+.015]],std(0x8f959b,.4,.45))
    for(let i=0;i<8;i++){const a=i*PI/4;const h=new T.Mesh(new T.CylinderGeometry(.014,.014,.006,10),shadow);h.position.set(s*(depth+.004),r0*.68*cos(a),r0*.68*sin(a));h.rotation.z=PI/2;put(h)}
   }
   const cap=new T.Mesh(new T.CylinderGeometry(saab?.062:.04,saab?.066:.045,.02,20),ev?smoke:chrome);cap.position.x=s*(depth+.012);cap.rotation.z=-s*PI/2;put(cap)
   for(let i=0;i<(saab?4:5);i++){const a=i*2*PI/(saab?4:5),b=new T.Mesh(new T.CylinderGeometry(.0085,.0085,.016,6),alloy);b.position.set(s*(depth+.014),.055*cos(a),.055*sin(a));b.rotation.z=PI/2;put(b)}
  }
 }
 function cylinder(r,d,m,n){const o=new T.Mesh(new T.CylinderGeometry(r,r,d,n),m);o.rotation.z=PI/2;return o}

 // Roof, windscreen and backlight as three separate pressings.
 const tailR=corner,nip=z=>lc||van?tailR-sqrt(Math.max(0,tailR**2-Math.max(0,(lc?cabin[0]:-f)+tailR-z)**2)):0
 const over=(z,u,lift=0)=>{const [,t,q]=profile(z),k=abs(u);return [u*(q+.004-nip(z)),t+.021*(1-k*k)-.026*k**8+lift,z]}
 const zone=(a,b,n)=>[...new Set([...span(a,b,n),...points.map(p=>p[0]).filter(z=>z>a&&z<b)])].sort((p,q)=>p-q)
 skins.push(loft(g,zone(lc?cabin[0]:roof[0],roof[1],fine?16:9).map(z=>us.map(u=>over(z,u))),ev?glass:coat))
 loft(g,zone(roof[1],cabin[1],fine?10:6).map(z=>us.map(u=>over(z,u))),glass)
 if(!lc&&!van)loft(g,zone(cabin[0],roof[0],fine?10:6).map(z=>us.map(u=>over(z,u))),glass)
 if(van)skins.push(loft(g,zone(-f,roof[0],4).map(z=>us.map(u=>over(z,u))),coat))
 // Rubber and a black ceramic edge around the bonded screens.
 const seams=[[roof[1],1],[cabin[1],-1],...(lc||van?[]:[[roof[0],-1],[cabin[0],1]])]
 for(const [z,d] of seams)loft(g,[0,.006,.03].map((o,i)=>us.map(u=>over(z+d*o,u,[.002,.005,.0025][i]))),rubber)
 let tailZ
 if(lc||van){
  // Upright tail: cap from the roof down to the belt.
  const zt=lc?-f:-f,tailTop=lc?profile(cabin[0])[1]:profile(-f)[1],belt=profile(-f)[0]
  const w=y=>lc?mix(.868,.781,clamp((y-1.05)/.74)):mix(.921,.868,clamp((y-1.06)/.94))
  const zAt=y=>lc?mix(-f+.02,cabin[0],clamp((y-1.12)/.67)**1.6):-f-.004+.02*clamp((y-1.06)/.94)**2
  tailZ=y=>zAt(y)
  const levelsUp=[...span(belt-.02,tailTop-.035,fine?12:7).map(y=>[y,0]),[tailTop-.012,.006],[tailTop+.006,.02],[tailTop+.016,.05]]
  const walk=[...span(0,1,fine?6:4).map(t=>[0,t]),...span(0,1,fine?7:4).map(t=>[1,t])]
  for(const s of [-1,1])skins.push(loft(g,levelsUp.map(([y,d])=>walk.map(([part,t])=>{
   const X=w(y)-d*.6,Z=zAt(y)+d,c=PI*.5*t
   return part?t<1?[s*(X-tailR+tailR*sin(c)),y,Z+tailR-tailR*cos(c)]:[s*X,y,Math.max(cabin[0]+.045,Z+tailR+.02)]:[s*(X-tailR)*t,y,Z]})),coat))
 }

 // Interior: dark tub up to the waist, seats, dashboard and a wheel.
 if(gpu){
  const cloth=std(saab?0x4a3a34:lc?0x555049:van?0x2a2e36:0x24262b,.93,0),trim=std(0x15171b,.62,.02)
  const waist=profile(0)[0],rows=van?[1.0]:lc?[.32,-.62]:saab?[-.02,-.86]:[.12,-.82],roofIn=profile(0)[1]-.05
  const zs=[cabin[0]+(saab||ev?.35:.12),van?.38:cabin[0]+.7,.2,cabin[1]-.22]
  loft(g,(van?[.36,.8,1.4,cabin[1]-.2]:zs).map(z=>span(-1,1,6).map(u=>[u*(plan(z)-.09),profile(z)[0]-.05-.12*(1-u**6),z])),trim)
  if(van)rounded(g,0,(waist+roofIn)*.5-.06,.36,2*half-.24,roofIn-waist+.3,.03,trim,.01)
  for(const z of rows)for(const s of [-1,1]){
   const x=s*half*.43,h=waist+.02
   rounded(g,x,h,z,.5,.5,.14,cloth,.055,2).rotation.x=-.24
   rounded(g,x,h+.27,z-.1,.27,.17,.09,cloth,.04,2).rotation.x=-.16
   for(const e of [-1,1])cyl(g,x+e*.06,h+.18,z-.08,.007,.1,alloy,6)
  }
  const zd=cabin[1]-(van?.32:.3),yd=profile(cabin[1])[1]-.05
  loft(g,span(-1,1,8).map(u=>[[yd+.012,cabin[1]-.05],[yd+.03,zd+.12],[yd+.024,zd+.03],[yd-.01,zd],[yd-.17,zd+.03]].map(([y,z])=>[u*(half-.13),y-.012*u**4,z])),trim)
  const hx=half*.43,wheel=mesh(g,new T.TorusGeometry(.18,.0145,8,30),trim,hx,yd+.02,zd-.14);wheel.rotation.x=.42
  rounded(g,hx,yd+.05,zd+.04,.34,.09,.14,trim,.035,2)
  tube(g,[[hx,yd-.02,zd],[hx,yd+.015,zd-.12]],.03,trim)
  rounded(g,0,profile(roof[1])[1]-.07,roof[1]-.05,.22,.06,.03,trim,.02,2)
 }
 // Panels under the car and the lower valances.
 rounded(g,0,lc?.4:van?.34:.27,0,half*1.72,.16,f*1.84,shadow,.05)
 const bumper=(e,rows,m,back)=>{
  const c=ends(e),path=[...c,...span(f-corner,back,4).slice(1).map(z=>({x:plan(z),z:e*z,nx:1,nz:0,w:0}))]
  const full=[...[...path].reverse().map(p=>({...p,x:-p.x,nx:-p.nx})),...path.slice(1)]
  loft(g,(e<0?full:full.reverse()).map((p,i,all)=>{const k=ease(0,.06,Math.min(i,all.length-1-i)/all.length);return rows.map(([d,y])=>[p.x+p.nx*(d*(.35+.65*k)),y,p.z+p.nz*(d*(.35+.65*k))])}),m)
 }
 if(ev)for(const e of [-1,1])bumper(e,[[.0,.128],[.05,.13],[.062,.142],[.06,.16],[.045,.17]],mould,ax+radius+.05)
 else{
  const y=lc?.322:van?.36:.268,h=lc?.17:van?.21:.165,back=ax+radius+(lc?.02:.06),m=lc?chrome:mould
  const section=[[-.05,y-.002],[.026,y],[.05,y+.012],[.064,y+.035],[.067,y+h*.45],[.062,y+h*.52],[.062,y+h*.62],[.068,y+h*.7],[.062,y+h-.018],[.045,y+h-.004],[.012,y+h],[-.05,y+h]]
  for(const e of [-1,1]){
   bumper(e,section,m,back)
   if(saab||van)bumper(e,[[.062,y+h*.5],[.0665,y+h*.53],[.0665,y+h*.6],[.062,y+h*.64]],van?mould:alloy,back+.02)
  }
 }
 // Lamp that turns the corner on the panel itself. from/to count along the
 // walk around the car: 0 is the first point of the corner, 1 the last.
 const wrap=(s,e,y0,y1,from,to,m,lift=.008)=>{
  const at=t=>{
   if(t<=1){const a=PI*.5*(1-t);return [face+corner*cos(a),f-corner-(1-t)*0+corner*sin(a)-bow,cos(a),sin(a)]}
   const z=f-corner-bow-(t-1)*.3;return [plan(z),z,1,0]}
  const rows=[[0,-.006],[.05,lift*.8],[.14,lift],[.86,lift],[.95,lift*.8],[1,-.006]]
  return loft(g,span(from,to,9).map((t,i)=>{const [X,Z,nx,nz]=at(t),end=i===0||i===9?-.006-lift:0
   return rows.map(([v,d])=>{const y=mix(y0,y1,v),o=d+end+nz*nz*bulge(y,e>0);return [s*(X+nx*o),y,e*(Z+nz*o)]})}),m)
 }
 // Snow left on the flat panels, thinner towards every edge.
 if(gpu){
  const seedy=(a,b)=>.5+.22*sin(a*5.1+x)+.17*sin(b*4.3-x*2.1+a*2.7)+.11*sin(a*11.7+b*9.1)
  const cover=(a,b,at,lift,rim=.09)=>{
   const n=fine?22:13,m=fine?18:11
   loft(g,span(0,1,n).map(v=>span(-1,1,m).map(u=>{
    const z=mix(a,b,v),e=Math.min((1-abs(u))*.75,v*abs(b-a),(1-v)*abs(b-a)),p=at(z,u*.95),k=ease(-.004,rim,e-.03*seedy(u*3,z*2))
    return [p[0],p[1]-.004+lift*sqrt(k)*(.72+.5*seedy(u,z)),p[2]]})),ice)
  }
  const top=(z,u)=>[u*edgeX(z)*.93,crown(z,u*.93),z]
  if(!ev)cover(cabin[1]+.09,f-(van?.1:.22),top,.03)
  if(!van&&!lc)cover(-f+.09,cabin[0]-.02,top,.028,.05)
  cover(lc?-1.98:van?-2.48:ev?-.52:roof[0]+.03,roof[1]-.05,(z,u)=>over(z,u*.94),lc||van?.052:.04)
 }else{
  // Flat frost panels for the software renderer.
  loft(g,span(cabin[1]+.1,f-.25,3).map(z=>us.map(u=>[u*edgeX(z)*.85,crown(z,u*.85)+.012,z])),ice)
  loft(g,span(roof[0]+.05,roof[1]-.06,4).map(z=>us.map(u=>over(z,u*.94,.012))),ice)
 }
 // Put a lamp or an emblem on the panel in front of it.
 const ray=new T.Raycaster(),aim=new T.Vector3()
 for(const m of skins)m.updateMatrixWorld()
 const locals=skins.map(m=>{const c=new T.Mesh(m.geometry,m.material);c.updateMatrixWorld();return c})
 function seat(px,py,e){
  ray.set(aim.set(px,py,e*(f+1)),new T.Vector3(0,0,-e))
  const hit=ray.intersectObjects(locals,false)[0]
  return hit?hit.point.z:e*f
 }

 // Everything from here on sits on the finished panels: wipers, grille,
 // lamps, badges and number plates.
 const dressing=g.children.length
 if(gpu){
  for(let k of [-1,1]){
   const y=lc?1.121:van?1.18:saab?.939:.927,z=lc?1.165:van?2.17:saab?.844:1.074
   const dy=lc||van?.063:saab?.039:.024,dx=lc||van?.302:.279
   const stem=k*dx
   tube(g,[[stem-.152,y+.012,z],[stem+.07,y+dy+.006,z-.031],[stem+.178,y+dy+.03,z-.051]],.009,mould)
   tube(g,[[stem-.272,y+dy-.018,z-.018],[stem+.009,y+dy+.015,z-.034],[stem+.268,y+dy+.048,z-.058]],.0075,rubber)
   // Shut lines along the bonnet and the boot lid.
   for(const [a,b] of [[cabin[1]+.03,f-.13],...(lc||van||ev?[]:[[-f+.16,cabin[0]-.03]])])tube(g,span(a,b,12).map(z=>{const u=k*(ev?.78:.86);return [u*edgeX(z),crown(z,u)+.0022,z]}),.0036,shadow)
  }
 }
 if(!ev&&!van){
  for(let k of [-1,1]){
   const y=lc?.855:.645,zz=lc?1.84:1.919
   rounded(g,k*(plan(zz)+.002),y,zz,.016,.05,.118,orange,.006,2)
   rounded(g,k*(lc?.66:.56),lc?.36:.315,-f-.066,.1,.036,.012,red,.005,2)
  }
 }
 if(lc){
  rounded(g,0,.79,f+.016,1.688,.386,.079,mould,.026,2)
  for(let n=-2;n<=2;n++)rounded(g,0,.768+.067*n,f+.061,1.053,.019,.016,chrome,.005)
  label(g,0,.783,f+.0745,.557,.131,'TOYOTA','#f6f7ee','#17202a')
  for(let s of [-1,1]){
   for(let h of [.617,.833]){
    rounded(g,s*.688,h,f+.058,.263,.173,.045,chrome,.016,2)
    rounded(g,s*.688,h,f+.076,.231,.142,.023,head,.012,2)
   }
   rounded(g,s*.689,.407,f+.068,.261,.07,.014,orange,.006)
   wrap(s,1,.7,.812,.45,1.62,orange)
   for(let j=0;j<3;j++)rounded(g,s*.733,.63+.147*j,-f-.018,.195,.133,.05,[red,head,orange][j],.01,2)
   tube(g,[[s*.7,1.862,-2],[s*.7,1.96,-1.97],[s*.7,1.967,-1.9],[s*.7,1.967,.28],[s*.7,1.96,.35],[s*.7,1.862,.38]],.017,alloy)
   rounded(g,0,1.967,s*.921-.789,1.42,.036,.09,mould,.014,2)
  }
  // Tailgate glass in its own recess, spare wheel on a swing-away bracket.
  const paneAt=(lo,hi,w,r,d)=>[0,.02,.07,.2,.5,.8,.93,.98,1].map(v=>{const y=mix(lo,hi,v),e=Math.min(y-lo,hi-y),c=e<r?r-sqrt(Math.max(0,r*r-(r-e)**2)):0
   return us.map(u=>[u*(w-c),y,tailZ(y)-d])})
  loft(g,paneAt(1.225,1.725,.7,.09,.0035),shadow);loft(g,paneAt(1.245,1.705,.68,.08,.0085),glass)
  rounded(g,.606,1.0,-f-.045,.34,.07,.07,mould,.02,2)
  if(tyreShape){
   const spare=new T.Mesh(tyreShape,rubber),k=tyre/.3275;spare.scale.set(1.05,k,k);spare.position.set(.5,1.06,-f-.17);spare.rotation.y=PI/2;g.add(spare)
   const plate=new T.Mesh(new T.LatheGeometry([[0,-.1],[.09,-.1],[.1,-.074],[.2,-.07],[.222,-.106],[.236,-.108],[.232,-.1]].map(([r,d])=>new T.Vector2(r,d)),30),alloy);plate.rotation.x=PI/2;plate.position.set(.5,1.06,-f-.17);g.add(plate)
  }else{cyl(g,.5,1.06,-f-.12,.393,.229,rubber,30).rotation.x=PI/2;cyl(g,.5,1.06,-f-.24,.21,.05,alloy).rotation.x=PI/2}
  label(g,-.33,.93,-f-.022,.5,.088,'LAND CRUISER','#f7f2e3','#292d35').rotation.y=PI
  if(gpu)tube(g,[[-.62,1.262],[-.36,1.3],[-.02,1.312]].map(([a,b])=>[a,b,tailZ(b)-.02]),.0085,mould)
 }else if(saab){
  rounded(g,0,.627,f+.029,.774,.227,.072,mould,.027,2)
  for(let i=-3;i<=3;i++)rounded(g,0,.634+.025*i,f+.0695,.727,.008,.01,chrome,.003)
  for(let s of [-1,1]){
   rounded(g,s*.538,.625,f+.028,.308,.21,.068,head,.018,2)
   rounded(g,s*.725,.62,f+.027,.087,.208,.063,orange,.012,2)
   rounded(g,s*.528,.568,f+.066,.24,.017,.021,rubber,.006)
   for(let i=0;i<3;i++)rounded(g,s*(.35+.158*i),.641,-f-.022,.154,.172,.051,[head,red,orange][i],.012,2)
   rounded(g,s*.51,.51,-f-.026,.481,.081,.047,red,.012,2)
   rounded(g,s*.382,.633,f+.0735,.012,.22,.02,chrome,.004)
  }
  loft(g,span(-1,1,14).map(u=>[[-1.95,-.002],[-1.97,.03],[-2.05,.045],[-2.15,.05],[-2.17,.04],[-2.16,.026],[-2.06,.012]].map(([z,y])=>[u*.77,1.0+y-.02*u**6,z+.02*u**4])),mould)
  label(g,.552,.812,-f-.012,.29,.073,'SAAB','#ede2da','#26232c').rotation.y=PI
  label(g,-.529,.812,-f-.012,.325,.067,'900 turbo','#ede2da','#26232c').rotation.y=PI
  if(gpu){
   rounded(g,0,.631,f+.077,.019,.176,.015,mould,.005)
   rounded(g,0,.839,-f-.02,.228,.029,.04,mould,.01)
   tube(g,[[.06,1.062,-1.757],[.081,1.128,-1.626],[.437,1.184,-1.501]],.011,rubber)
   cyl(g,-.597,.2,-f+.02,.031,.2,chrome,18).rotation.x=PI*.5
   cyl(g,-.597,.2,-f-.081,.026,.004,shadow,18).rotation.x=PI*.5
  }
 }else if(van){
  // Plain delivery van without a maker's name.
  rounded(g,0,.735,f+.004,1.02,.2,.05,mould,.03,2)
  for(let i=-2;i<=2;i++)rounded(g,0,.735+.034*i,f+.032,.94,.009,.01,smoke,.004)
  for(let s of [-1,1]){
   rounded(g,s*.675,.742,f-.004,.31,.2,.05,chrome,.03,3)
   rounded(g,s*.675,.742,f+.017,.28,.17,.024,head,.024,3)
   wrap(s,1,.65,.82,.12,1.45,orange)
   for(let i=0;i<3;i++)wrap(s,-1,.62+.125*i,.739+.125*i,.06,1.0,[red,head,orange][i])
   // Rear doors with separate windows.
   rounded(g,s*.41,1.56,-f+.002,.66,.6,.024,shadow,.05,3)
   loft(g,span(1.28,1.84,4).map(y=>span(-1,1,6).map(u=>[s*.41+u*.31,y,tailZ(y)-.017])),glass)
   rounded(g,s*.06,1.06,-f-.022,.03,.15,.03,mould,.008,2)
   for(const h of [.86,1.3,1.86])rounded(g,s*.752,h,-f-.012,.04,.07,.03,coat,.012,2)
  }
  box(g,0,1.4,-f-.012,.008,1.42,.006,shadow)
 }else{
  const graphite=std(0x151d27,.287,.36,{side:T.DoubleSide}),reflector=std(0x94091a,.193,.18,{side:T.DoubleSide}),crystal=std(0x536579,.18,.52,{side:T.DoubleSide})
  rounded(g,0,.258,f+.111,1.046,.101,.039,graphite,.032,2)
  // Lamps follow the panel they are set into. Every point is projected on it.
  const on=(px,py,e,lift)=>[px,py,seat(px,py,e)+e*lift]
  for(const s of [-1,1]){
   const strip=[[.355,.561,.024],[.42,.594,.066],[.485,.625,.105],[.582,.669,.144],[.671,.699,.143],[.745,.713,.1],[.79,.723,.062],[.842,.727,.012]]
   const optic=strip.map(([x,y,h])=>[[s*x,y,.003],[s*(x+.002),y-h*.12,.009],[s*(x+.004),y-h*.5,.011],[s*(x+.003),y-h*.9,.008],[s*(x+.002),y-h,.001]].map(([a,b,l])=>on(a,b,1,l)))
   loft(g,optic,graphite)
   tube(g,optic.map(k=>k[0]),.0042,alloy);tube(g,optic.map(k=>k[4]),.0042,mould)
   tube(g,strip.map(([x,y,h])=>on(s*x,y-h*.17,1,.012)),.0062,head)
   for(let [x,y] of [[.572,.582],[.672,.618]]){
    const [,,z]=on(s*x,y,1,.004)
    cyl(g,s*x,y,z,.036,.03,alloy,20).rotation.x=PI/2
    cyl(g,s*x,y,z+.014,.029,.006,graphite,20).rotation.x=PI/2
    cyl(g,s*x,y+.003,z+.018,.02,.004,head,16).rotation.x=PI/2
   }
   tube(g,[[.589,.275],[.65,.28],[.71,.293],[.765,.32]].map(([x,y])=>on(s*x,y,1,.004)),.019,graphite)
   tube(g,[[.631,.293],[.69,.3],[.735,.312]].map(([x,y])=>on(s*x,y,1,.02)),.005,chrome)
   const tail=[[.256,.856,.056],[.412,.851,.094],[.59,.861,.145],[.686,.864,.147],[.767,.868,.124],[.835,.868,.075],[.868,.868,.02]]
   const path=(h,off)=>tail.map(([x,y,height])=>on(s*x,y-h*height,-1,.003+off))
   loft(g,[path(0,-.002),path(.12,.008),path(.5,.012),path(.88,.009),path(1,-.002)],reflector)
   tube(g,path(0,.001),.0042,mould);tube(g,path(1,.001),.0042,rubber)
   tube(g,path(.2,.012),.0062,red);tube(g,path(.6,.0135).slice(1,-1),.0055,crystal)
   tube(g,[[.6,.8],[.604,.711],[.59,.552],[.518,.523],[.26,.522],[0,.522]].map(([x,y])=>on(s*x,y,-1,.0006)),.0036,shadow)
   tube(g,[[.432,.343],[.52,.344],[.603,.346],[.701,.36]].map(([x,y])=>on(s*x,y,-1,.003)),.014,reflector)
   for(const [e,y] of [[1,.524],[-1,.835]]){
    tube(g,[[0,y],[s*.049,y+.006],[s*.081,y+.006]].map(([a,b])=>on(a,b,e,.004)),.008,chrome)
    tube(g,[[0,y-.062],[s*.012,y-.015],[s*.059,y-.01]].map(([a,b])=>on(a,b,e,.004)),.006,chrome)
   }
  }
 }
 if(gpu){
  const lenses=optics(canvas)
  function detail(x,y,z,width,height,i,yaw=0){
   const disc=i>4
   const geo=disc?new T.CircleGeometry(width/2,16):new T.PlaneGeometry(width,height)
   const uv=geo.attributes.uv
   const [u,v,du,dv]=disc?[782+80*(i-5),434,76,76]:i===4?[4,436,765,72]:[512*(i%2)+3,Math.floor(i/2)*216+3,506,210]
   for(let j=0;j<uv.count;j++)uv.setXY(j,(u+uv.getX(j)*du)/1024,1-(v+(1-uv.getY(j))*dv)/512)
   const piece=mesh(g,geo,lenses,x,y,z)
   piece.rotation.y=yaw
   return piece
  }
  for(let s of [-1,1]){
   if(!van)for(let t of [-1,1])detail(s*(half+(lc?.0265:.0165)),tyre,t*ax,.072,.072,saab?5:ev?6:7,s*PI*.5)
   if(saab){
    detail(s*.538,.625,f+.063,.292,.197,0)
    detail(s*.724,.622,f+.0595,.083,.198,1)
    wrap(s,1,.523,.716,.12,1.5,orange)
    for(let i=0;i<3;i++)detail(s*(.35+.158*i),.641,-f-.0485,.144,.158,[0,2,1][i],PI)
    detail(s*.51,.51,-f-.0505,.471,.075,2,PI)
    tube(g,[[s*.42,.57,f+.078],[s*.493,.555,f+.078],[s*.559,.559,f+.079]],.007,alloy)
   }else if(lc){
    for(const ht of [.617,.833])detail(s*.688,ht,f+.0885,.228,.139,0)
    detail(s*.689,.407,f+.0757,.24,.06,1)
    for(let i=0;i<3;i++)detail(s*.733,.63+.147*i,-f-.0435,.181,.126,[2,0,1][i],PI)
   }else if(van){
    detail(s*.675,.742,f+.0298,.262,.154,0)
   }
  }
  if(saab){
   detail(0,.633,f+.066,.743,.2,4)
   for(let ht of [.524,.744])rounded(g,0,ht,f+.074,.772,.012,.014,chrome,.004)
   detail(0,crown(f-.085,0)+.003,f-.085,.07,.07,5).rotation.x=-1.291
  }
  if(ev)detail(0,.258,f+.132,1.009,.079,4)
 }
 const number=({'-65':'BRG 164','-61':'CJT 900','-43':'BKL 361','-28':'MTP 883','-24':'LWX 24B','9':'BSE 85P','22':'JDN 49S','29':'CRT 628','1.6':'ATJ 073'})[x]||'KDL 516'
 for(let s of [-1,1]){
  const y=s===1?(lc?.396:ev?.402:van?.455:.349):(lc?.6:ev?.633:van?.78:.6)
  const a=lc&&s<0?-.36:0
  const z=s>0&&!ev?f+(van?.075:.076):seat(a,y,s)+s*.014
  rounded(g,a,y,z,.533,.122,.022,mould,.008,2)
  label(g,a,y,z+s*.0125,.498,.108,number,'#09111c','#e1e6e3').rotation.y=s<0?PI:0
 }
 for(const m of locals)m.geometry=null
 // Panes of one car go into one draw, like every other finish.
 if(gpu){
  const panes=g.children.filter(o=>o.material===glass)
  const rest=rests[type]??={geometry:casterMesh(g).geometry,scale:new T.Vector3(1,1,1),size:[2*half,profile(0)[1]+(lc?.16:.04),2*f+.1],wheels:[-1,1].flatMap(s=>[-1,1].map(e=>[s*(half-.1),e*ax,tyre]))}
  g.updateMatrixWorld(true)
  const seen=shade.stand(rest,g.matrixWorld)
  shade.attach(coat,seen);shade.attach(glass,seen)
  const pane=mergeGeometries(panes.map(o=>{o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();return q.applyMatrix4(o.matrix)}))
  for(const o of panes)g.remove(o)
  mesh(g,pane,glass)
  fuse(g);finish(g,{parked:ax,seen})
 }else fuse(g)
}
const rests={}
