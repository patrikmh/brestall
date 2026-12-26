import * as T from './three.module.js'

// Number panels in this game are stamped GBG + the model code. Use the same
// strokes at both ends even if the device has no condensed number-plate font.
// Each pair is a point in the 66 × 112 die. Separate paths leave counters open.
const dies={
 G:[[66,25,66,15,51,0,16,0,0,16,0,96,16,112,51,112,66,97,66,61,38,61]],
 B:[[0,56,48,56,63,42,63,15,48,0,0,0,0,112,50,112,66,96,66,71,49,56]],
 0:[[0,18,17,0,49,0,66,18,66,94,49,112,17,112,0,94,0,17]],
 1:[[7,24,33,0,33,112],[7,112,59,112]],
 2:[[0,24,0,15,16,0,50,0,66,15,66,37,0,100,0,112,66,112]],
 3:[[0,12,15,0,54,0,66,13,66,40,51,55,24,55],[51,55,66,70,66,96,50,112,14,112,0,98]],
 4:[[50,112,50,0,43,0,0,71,0,79,71,79]],
 5:[[66,0,1,0,0,49,15,42,50,42,66,58,66,96,50,112,16,112,0,96,0,90]],
 6:[[61,9,52,0,20,0,0,22,0,96,16,112,50,112,66,96,66,67,50,51,17,51,0,68]],
 7:[[0,0,66,0,66,8,21,111]],
 8:[[16,54,1,39,1,15,17,0,49,0,65,15,65,39,50,54,16,54,0,70,0,96,16,112,50,112,66,96,66,70,50,54]],
 9:[[0,93,17,112,49,112,66,95,66,16,50,0,16,0,0,16,0,49,16,65,47,65,65,53]]
}
function numbers(c,model){
 const text='GBG'+({1036:325,1089:289,1201:190,1300:300,1079:279,1083:283,2026:'026'}[model]??model)
 c.lineJoin='round';c.lineCap='square'
 for(const [dy,width,ink] of [[3,21,'#63645e'],[-2,20,'#fffef2'],[0,18,'#11161b']]){
  c.beginPath()
  for(let i=0;i<6;i++)for(const p of dies[text[i]]){
   const x=[70,177,284,514,621,728][i],y=40+dy
   c.moveTo(x+p[0],y+p[1])
   for(let j=2;j<p.length;j+=2)c.lineTo(x+p[j],y+p[j+1])
  }
  c.strokeStyle=ink;c.lineWidth=width;c.stroke()
 }
}
// Stamp on the rear only, with a folded corner and tiny punched month.
function tag(c,model){
 const early=model===544||model<200,ink=early?'#195548':model<800?'#9c431a':'#164b6a'
 c.fillStyle='#777972';c.fillRect(389,30,87,135)
 c.fillStyle='#f9f4d8';c.fillRect(389,27,84,133)
 c.fillStyle=ink;c.fillRect(393,31,76,80)
 c.fillStyle='#fff9dc';c.font='bold 54px Arial';c.textAlign='center'
 c.fillText(early?'84':model<800?'88':'95',431,92,67)
 c.fillStyle=ink;c.fillRect(393,115,76,3)
 c.font='bold 22px Arial';c.fillText(String(model%10||10),430,144)
 for(const x of [393,454])for(let i=0;i<4;i++)c.fillRect(x,124+i*7,15,2)
 c.fillStyle='#d8d0b1';c.beginPath();c.moveTo(461,160);c.lineTo(473,147);c.lineTo(473,160);c.fill()
}
function printing(c,w,h,model,rear,offset,gpu){
 c.save();c.scale(w/864,h/192)
 const base=c.createLinearGradient(0,0,0,192)
 for(const [at,col] of [[0,'#5d6161'],[.065,'#ccccc0'],[.21,'#f4f3e7'],[.74,'#e6e5d9'],[1,'#979992']])base.addColorStop(at,col)
 c.fillStyle=base;c.fillRect(0,0,864,192)
 for(const [inset,width,col] of [[3,7,'#555b5a'],[8,5,'#fcfbed'],[13,6,'#202727']]){
  c.strokeStyle=col;c.lineWidth=width;c.strokeRect(inset,inset,864-2*inset,192-2*inset)
 }
 numbers(c,model)
 if(rear&&model!==2026)tag(c,model)
 for(const x of [35,829]){
  for(const [y,r,col] of [[98,13,'#59564c'],[96,12,'#caccc9'],[98,10,'#777c7d'],[95,8,'#e7e8e2']]){
   c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill()
  }
  c.beginPath();c.moveTo(x-4,100);c.lineTo(x+4,92);c.lineWidth=3;c.strokeStyle='#52595a';c.stroke()
 }
 // Paint only once. The seed belongs to this part, never to the world RNG.
 let seed=model
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<440;i++){
  const x=rand()*864,y=192-116*rand()**4,r=1+3*rand()
  c.fillStyle=i%3?'#3b342627':'#fffef586';c.fillRect(x,y,r,r*.75)
 }
 // The CPU path samples only the diffuse texture. Bake a milder version
 // of the pools for that path without washing out the black letters.
 if(rear&&!gpu){
  c.globalCompositeOperation='multiply'
  c.fillStyle='#b8bbc0';c.fillRect(0,0,864,192)
  c.globalCompositeOperation='screen'
  for(const s of [-1,1]){
   const x=432+s*offset*864,y=model===544?78:2
   const pool=c.createRadialGradient(x,y,0,x,y,185)
   pool.addColorStop(0,'#fff2c75c');pool.addColorStop(1,'#efbb6100')
   c.fillStyle=pool;c.fillRect(0,0,864,192)
  }
 }
 c.restore()
}

// The PV has upright lamps in the bumper guards. All other lamps point
// down from the handle or the underside of the pressed hood. Match the
// lights to the fittings in body coordinates *before* shell calibration.
// Horizontal displacement and height above the centre of the printed face.
const windows={
 544:[.283,.012],144:[.146,.070],145:[.146,.070],
 244:[.125,.084],245:[.125,.078],744:[.125,.071],745:[.125,.084],
 850:[.166,.074],855:[.166,.074],940:[.146,.072],945:[.146,.072]
}
function illuminate(m,model,offset,day,night){
 m.customProgramCacheKey=()=>'registration-v1'
 m.onBeforeCompile=shader=>{
  shader.uniforms.numberDay=day
  shader.uniforms.numberNight=night
  shader.uniforms.numberLamp={value:[offset,model===544?1:0]}
  shader.fragmentShader='uniform float numberDay,numberNight; uniform vec2 numberLamp;\n'+shader.fragmentShader
   .replace('#include <emissivemap_fragment>',`
   // Let the two cones widen towards the bottom. The alternative profile
   // shines inward from the sides of the PV's much lower number panel.
   vec2 panelUV=vec2(abs(vMapUv.x-.5),1.-vMapUv.y);
   vec2 cone=vec2((panelUV.x-numberLamp.x)/(.099+.126*panelUV.y),panelUV.y*1.35);
   vec2 sideBeam=vec2((panelUV.x-numberLamp.x)*4.65,(panelUV.y-.39)*1.57);
   vec2 throwUV=mix(cone,sideBeam,numberLamp.y);
   float pool=exp(-dot(throwUV,throwUV)*1.08);
   float edgeDistance=min((.5-panelUV.x)*4.4,min(panelUV.y,1.-panelUV.y));
   float rim=.55+.45*smoothstep(.0,.085,edgeDistance);
   float strength=(1.-.91*numberDay)*(.92+.16*numberNight);
   totalEmissiveRadiance=diffuseColor.rgb*vec3(1.,.79,.477)*strength*(.125+1.30*pool)*rim;
   `)
 }
}

// Bumper top sections from the individual shells. Leave the PV's plate
// and upright guards clear. The section rises towards the 940's tailgate.
function shoulder(model,x,rearZ){
 const a=Math.abs(x)
 if(model===544)return [.414,2.338-.18*(a-.30)**2,.013]
 if(model===144||model===145)return [.511,2.491-.0295*(a/.722)**2,.026]
 if(model===940||model===945)return [.516,rearZ-.076-.029*(a/.727)**2,.028]
 if(model===850||model===855)return [.58,rearZ-.068-.026*(a/.724)**2,.041]
 const old=model<700
 return [{244:.495,245:.501,744:.475,745:.520}[model]-.004*(Math.max(0,a-.54)/.354)**2,
  old?2.438:2.421,old?.018:.023]
}
function frost(body,model){
 const pv=model===544
 const spec=body.userData.classic
 const rearZ=spec?spec.length-spec.nose:0
 // The dark underside and crystalline crest enter the existing matte batch.
 // No transparent decal, additional shadow pass or per-frame geometry.
 const low=[],high=[]
 for(const s of [-1,1]){
  let last
  const n=pv?18:38
  for(let i=0;i<=n;i++){
   const t=i/n,x=s*(pv?.368+.28*t:.707*t)
   const [y,z,w]=shoulder(model,x,rearZ)
   const grain=Math.sin(x*256+model)*.19+Math.cos(x*93-model)*.24
   const crest=Math.max(.08,.63+.28*Math.sin(x*23+model)+grain)
   const taper=Math.max(.02,Math.min(1,(1-t)*9,pv?t*9:1))
   const height=.015*crest*taper-.003,span=w*(.62+grain*.45)*taper
   const row=[[x,y-.006,z-span*1.28],[x,y+height*.31,z-span],
    [x,y+height,z+grain*span],[x,y+.54*height,z+span],[x,y-.005,z+1.15*span]]
   if(i)for(let k=0;k<4;k++){
    const strip=k===0||k===3?low:high
    const a=last[k],b=last[k+1],c=row[k],d=row[k+1]
    strip.push(...(s>0?[a,b,c,b,d,c]:[a,c,b,b,c,d]))
   }
   last=row
  }
 }
 for(const [strip,color] of [[low,0x697786],[high,0xdbe6ee]]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(strip.flat(),3));g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.88}))
  body.add(mesh)
 }
}
export function finishRegistration({body,model,canvas,day,night,gpu}){
 const signs=body.children.filter(o=>o.geometry?.type==='PlaneGeometry'&&o.material.map&&
  o.material.map===o.material.emissiveMap&&Math.abs(o.position.z)>1.9)
 const rear=signs.find(o=>o.position.z>0),front=signs.find(o=>o.position.z<0)
 if(!rear||!front)return
 // The old trim uses one material on both plates. Split it before changing
 // the emission and keep the original transformed geometry and UVs.
 if(front.material===rear.material)front.material=rear.material.clone()
 const [dx,lampHeight]=windows[model]??[.14,.072],offset=dx/rear.geometry.parameters.width
 body.userData.plateLight=[dx,lampHeight]
 for(const sign of [front,rear]){
  const m=sign.material,back=sign===rear
  const map=canvas(back?864:432,back?192:96,(c,w,h)=>printing(c,w,h,model,back,offset,gpu))
  map.anisotropy=4;map.minFilter=T.LinearMipmapLinearFilter
  m.map=map;m.emissiveMap=null;m.emissive.set(0);m.emissiveIntensity=0
  m.metalness=.07;m.roughness=.49
  if(gpu&&back)illuminate(m,model,offset,day,night)
 }
 if(!gpu)return
 const lens=new T.MeshBasicMaterial()
 lens.color.setRGB(2.2,1.41,.63)
 for(const o of body.children){
  if(!o.isMesh||Math.abs(Math.abs(o.position.x)-dx)>.001||Math.abs(o.position.z-rear.position.z)>.08)continue
  const dy=o.position.y-rear.position.y
  if(Math.abs(dy-lampHeight)<.001)o.material=lens
 }
 if(windows[model])frost(body,model)
}
