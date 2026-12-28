import assert from 'node:assert/strict'

// A drawing surface that takes everything and only writes down the words.
const words=[]
const context=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='fillText'?t=>words.push(t):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>{o[k]=v;return true}})
globalThis.document={createElement:()=>{const c=context();return {width:0,height:0,getContext:()=>c}}}
const T=await import('../dist/three.module.js'),{createCockpit}=await import('../dist/cockpit.js'),{allModels:models}=await import('../dist/classics.js')
// Outside rim, both rubber blades in mm and motor travel in degrees.
const parts={544:[420,305,305,112],144:[430,400,400,113],244:[375,410,410,112],
 744:[375,450,450,111],940:[385,510,510,110],850:[374,530,510,109],
 1036:[392,530,500,109],1089:[406,500,500,109],360:[406,450,450,109],
 1201:[418,600,0,166],1300:[406,475,475,110],1079:[396,450,450,109],
 2026:[380,650,500,104],1083:[406,450,450,111],960:[406,530,530,109]}
const close=(a,b,name)=>assert.ok(Math.abs(a-b)<.01, name+' '+a+' vs '+b)
const {exteriorSteering}=await import('../dist/winterSteering.js')
const {winterOrder}=await import('../dist/winterModels.js')
const {seatDriver}=await import('../dist/cabin.js')

// Compare the two real steering assemblies in body space. The mock
// driver omits torso and sleeve surfaces but keeps every rounded part,
// including both mittens, with the positions and rotations from the game.
function checkSteering(model,rs,rim){
 const body=new T.Group(),gloves=[]
 const put=(o,p,x=0,y=0,z=0)=>{o.add(p);p.position.set(x,y,z);return p}
 const mesh=(o,g,m,...p)=>put(o,new T.Mesh(g,m),...p)
 const cyl=(o,x,y,z,r,h,m)=>mesh(o,new T.CylinderGeometry(r,r,h,12),m,x,y,z)
 const rounded=(o,x,y,z,w,h,d,m)=>{
  const part=mesh(o,new T.BoxGeometry(w,h,d),m,x,y,z)
  if(m.color.getHex()===0x15161a)gloves.push(part)
  return part
 }
 const ctx={body,model,mesh,cyl,rounded,std:color=>new T.MeshStandardMaterial({color})}
 exteriorSteering(ctx,body)
 seatDriver({...ctx,group:o=>put(o,new T.Group()),b:.3,dark:ctx.std(0),loft(){},tube(){}})
 body.updateMatrixWorld(true)
 const outer=body.userData.rs,range=new T.Box3().setFromObject(outer,true)
 close((range.max.x-range.min.x)*1000,rim,model+' exterior wheel diameter')
 const axis=q=>q.getWorldQuaternion(new T.Quaternion())
 const centre=q=>q.getWorldPosition(new T.Vector3())
 close(centre(rs).distanceTo(centre(outer))*1000,0,model+' wheel centre')
 close(axis(rs).angleTo(axis(outer)),0,model+' wheel tilt')
 assert.equal(gloves.length,2,model+' left and right grips')
 const normal=new T.Vector3(0,0,1).applyQuaternion(axis(outer))
 const ring=outer.children.find(o=>o.geometry?.type==='TorusGeometry'||o.geometry?.type==='TubeGeometry')
 for(const angle of [0,.6,-1.2,Math.PI/2,Math.PI]){
  outer.rotation.z=angle;body.updateMatrixWorld(true)
  for(const glove of gloves){
   // A line through the palm must enter the grip in front of the
   // centre of the hand and leave it behind the hand, at any lock.
   const point=centre(glove)
   for(const side of [-1,1]){
    const ray=new T.Raycaster(point.clone().addScaledVector(normal,.04*side),normal.clone().multiplyScalar(-side),0,.04)
    assert.ok(ray.intersectObject(ring).length,model+' lost grip at '+angle)
   }
  }
 }
}
const full=[],warn=console.warn;console.warn=(...a)=>full.push(a.join(' '))
const attach=m=>m,seat={}
for(const coarse of [false,true]){
 const day={value:1},cockpit=createCockpit({shade:{attach},around:{attach},climate:{day},coarse})
 const cam=new T.PerspectiveCamera(54,16/9,.16,900)
 for(const model of models)for(const [boost,diesel] of [[false,false],[true,false],...model===244||model===245?[[false,true]]:[]]){
  const body=new T.Group();body.userData.model=model;body.userData.spec={}
  // Match the mould widths in coachwork.js.
  if(model===244||model===245)body.scale.x=1.71/1.825
  if(model===744||model===745)body.scale.x=1.75/1.825
  // A bonnet, a tailgate and something that is hidden by a rule of its own.
  const part=z=>{const o=new T.Mesh(new T.PlaneGeometry(1,.6).rotateX(-Math.PI/2).translate(0,.8,z),new T.MeshStandardMaterial());body.add(o);return o}
  const nose=part(-1.6),tail=part(1.6);tail.layers.mask=4
  const name=model+(boost?' turbo':diesel?' diesel':'');words.length=0
  cockpit.enter(body,{color:0x803020,boost,diesel})
  const {root,needles,slides,lamps,rs,odo,screen,selector,lcd,stalks,glass,spill,glow}=cockpit.current
  assert.equal(screen.arms.length,model===1201?1:2,name+': wiper count')
  assert.equal(!!cockpit.current.display,model===2026,name+': central speed display')
  if([1036,1089,1201,1300,1079,2026,1083].includes(model))assert.ok(!words.includes('VOLVO'),name+': correct radio and wheel')
  const badge={1036:'BMW',1089:'Ford',360:'VOLVO',1201:'BECKER',1300:'OPEL',1079:'BLAUPUNKT',2026:'T E S L A',1083:'Ford',960:'VOLVO'}[model]
  if(badge)assert.ok(words.includes(badge),name+' missing '+badge)
  assert.ok(words.every(w=>!/^\d+\.\d{8}/.test(w)),name+': readable dial graduations')
  assert.ok(glass.material.transparent&&!glass.material.depthWrite&&glass.material.opacity<.1)
  assert.equal(glass.parent,root)
  assert.equal(nose.layers.mask,0);assert.equal(tail.layers.mask,0)
  assert.equal(body.children.filter(o=>o.userData.source).length,1,name+': only the bonnet is seen through the glass')
  // Nothing may be broken, and the head must have room.
  root.updateWorldMatrix(true,true);const v=new T.Vector3
  const [rim,left,right,travel]=parts[model]??parts[model-1]??parts[model-5]
  close(root.getWorldScale(v).x,1,name+' world scale')
  const box=new T.Box3().setFromObject(rs,true)
  close((box.max.x-box.min.x)*1000,rim,name+' steering wheel diameter')
  if(!boost&&!diesel&&winterOrder.includes(model))checkSteering(model,rs,rim)
  for(const [i,arm] of screen.arms.entries()){
   // The rubber lip lies nearest the windscreen, in local blade space.
   let a=Infinity,b=-Infinity
   for(const part of arm.children){
    const p=part.geometry.attributes.position
    for(let j=0;j<p.count;j++)if(p.getZ(j)>-.0015){
     a=Math.min(a,p.getX(j));b=Math.max(b,p.getX(j))
    }
   }
   close(1000*(b-a),i?right:left,name+' wiper '+i)
  }
  for(const mode of [1,2])for(const aspect of [16/9,.46]){
   cam.aspect=aspect;cockpit.aim(cam,.016,{mode,slide:0,side:0,push:0});let near=9
   root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);assert.ok(Number.isFinite(v.x+v.y+v.z),name);near=Math.min(near,v.distanceTo(cam.position))}})
   // With the wheel straight the rim, shroud and stalks must leave
   // the main speed scale, signals and the VDO clock visible.
   if(mode===1&&!boost&&!diesel){
    const ray=new T.Raycaster();ray.layers.set(1)
    const clear=(point,label)=>{
     const dir=point.clone().sub(cam.position)
     ray.far=dir.length()-.002;ray.set(cam.position,dir.normalize())
     // Only the new transparent instrument cover may lie in this path.
     const hit=ray.intersectObject(root,true).find(hit=>hit.object!==glass)
     assert.ok(!hit,name+' '+aspect+' seat view obscures '+label)
    }
    for(const l of lamps.filter(l=>['left','right','blink','high','hand'].includes(l.on))){
     l.g.computeBoundingBox()
     clear(l.mesh.localToWorld(l.g.boundingBox.getCenter(v)),l.on)
    }
    if(model===144||model===145){
     const q=slides.find(q=>q.read==='selector140')
     for(const pos of [1,3])clear(q.group.localToWorld(v.set(q.from+.006+pos*.013,q.y,.0034)),'PRNDL')
    }
    for(const n of needles.filter(q=>['rpm','temp','fuel','kmh','minutes'].includes(q.read))){
     for(const a of [n.from,(n.from+n.to)/2,n.to]){
      const u=a*Math.PI/180
      clear(n.group.localToWorld(v.set(Math.sin(u)*n.len,Math.cos(u)*n.len,0)),n.read+' '+a)
     }
    }
    const speed=needles.find(n=>n.read==='kmh')
    if(!speed){
     const band=slides.find(q=>q.read==='kmh')
     clear(band.group.localToWorld(v.set((band.from+band.to)/2,band.y-.0095,.0026)),'band')
    }else{
     clear(speed.group.localToWorld(v.set(0,speed.len,0)),'speed')
     if(lcd)clear(speed.group.localToWorld(v.set(.001,-.0655,-.0029)),'clock')
    }
   }
   assert.ok(near>.17,`${name}: ${near.toFixed(3)} m from the eye, seat ${mode}`);seat[model]=Math.min(seat[model]??9,near)
  }
  const state={kmh:0,rpm:900,bar:0,hour:15.5,wheel:0,km:186244,trip:1.26,hand:false,high:false,flash:0,cold:-6,snowing:0}
  const hand=read=>needles.find(n=>n.read===read)?.arm.rotation.z??slides.find(s=>s.read===read)?.mesh.position.x
  assert.equal(cockpit.current.warm,.02,name+' starts with its own cold engine')
  assert.equal(screen.sweep,0,name+' starts with parked wipers')
  assert.equal(!!stalks.wiper,model>200&&![544,1201,2026].includes(model),name+' wiper stalk')
  for(const [radio,modelsWithRadio] of [['CR-308',[244,245]],['CR-814',[940,945]],['SC-710',[850,855]]]){
   assert.equal(words.includes(radio),modelsWithRadio.includes(model),name+' '+radio)
  }
  cockpit.update(0,state)
  const daylight=glow.map(m=>m.emissiveIntensity),reflection=glass.material.opacity
  assert.ok(reflection<.04,name+' dials stay black under a bright sky')
  assert.equal(spill.value.getHex(),0)
  day.value=0;cockpit.update(0,state)
  assert.ok(glow.every((m,i)=>m.emissiveIntensity>daylight[i]))
  assert.ok(spill.value.getHex()>0&&glass.material.opacity<reflection)
  day.value=1;cockpit.update(0,state)
  assert.equal(spill.value.getHex(),0)
  assert.equal(glass.material.opacity,reflection)
  const still=hand('kmh'),band=slides.find(q=>q.read==='kmh'&&q.shape==='band')
  assert.equal(!!band,[544,144,145].includes(model))
  if(band){
   assert.equal(band.mesh.visible,false)
   cockpit.update(0,{...state,kmh:999})
   assert.equal(band.mesh.visible,true)
   close(1000*band.mesh.scale.x,1000*(band.to-band.from),name+' band stops at end of scale')
  }
  const before=words.length
  cockpit.update(0,{...state,kmh:100,wheel:1.3,high:true,signal:-1,flash:-1})
  if(model===2026)assert.ok(words.slice(before).includes('100'),name+': digital speed')
  assert.notEqual(hand('kmh'),still,name+': the speedometer moves');assert.equal(rs.rotation.z,1.3)
  assert.ok(lamps.some(l=>l.on==='high'&&l.mesh.visible)&&lamps.some(l=>(l.on==='left'||l.on==='blink')&&l.mesh.visible))
  assert.ok(lamps.every(l=>l.on!=='right'||!l.mesh.visible))
  const lever=stalks.signal.lever,latched=lever.rotation.z
  assert.ok(latched>0)
  cockpit.update(.35,{...state,signal:-1,flash:0})
  assert.equal(lever.rotation.z,latched,name+' lever holds between flashes')
  assert.ok(lamps.every(l=>!['blink','left','right'].includes(l.on)||!l.mesh.visible))
  cockpit.update(.35,{...state,signal:1,flash:1})
  assert.ok(lever.rotation.z<0)
  assert.ok(lamps.some(l=>['blink','right'].includes(l.on)&&l.mesh.visible))
  cockpit.update(.35,state)
  close(lever.rotation.z,0,name+' lever released')
  assert.deepEqual(odo.list.map(d=>d.last).sort((a,b)=>a-b),[12,186244])
  assert.equal(needles.some(n=>n.read==='bar'),boost&&model!==850&&model!==855&&model!==2026,name+': boost gauge')
  assert.equal(words.includes('Turbo'),boost&&[244,245,744,745].includes(model),name+': badge')
  const drive=selector?.handle.position.z,brackets=slides.filter(s=>s.read==='selector140')
  assert.equal(!!selector,[244,245,744,745,850,855,940,945,960].includes(model)&&!diesel,name+' floor automatic')
  assert.equal(brackets.length,model===144||model===145?2:0)
  const pos=brackets.map(q=>q.mesh.position.x)
  assert.equal(!!lcd,model===850||model===855)
  if(lcd)assert.equal(lcd.minute,930)
  const revision=odo.maps[0].version
  cockpit.update(0,{...state,reverse:true,hour:15.501})
  assert.equal(odo.maps[0].version,revision,'No redraw in the same minute')
  if(selector)assert.ok(selector.handle.position.z<drive)
  brackets.forEach((q,i)=>close(1000*(pos[i]-q.mesh.position.x),26,'D to R'))
  cockpit.update(0,{...state,hour:23.999})
  cockpit.update(.625,{...state,hour:24,snowing:1})
  if(stalks.wiper)close(stalks.wiper.lever.rotation.z,-.12,'wiper lever engaged')
  if(lcd)assert.equal(lcd.minute,0)
  if(selector)assert.equal(selector.handle.position.z,drive)
  for(const n of needles)if(['hours','minutes'].includes(n.read))close(n.arm.rotation.z,0,'midnight')
  for(const g of screen.arms)close((g.rotation.z-screen.start)*180/Math.PI,travel,'full sweep')
  cockpit.update(.625,state)
  for(const g of screen.arms)close(g.rotation.z,screen.start,'wipers parked')
  if(stalks.wiper)close(stalks.wiper.lever.rotation.z,0,'wiper lever released')
  // Leave one car mid-stroke. Its neighbour must start with the blades down.
  cockpit.update(.25,{...state,snowing:2})
  assert.ok(screen.sweep>0&&cockpit.current.warm>.02)
  if(stalks.wiper)close(stalks.wiper.lever.rotation.z,-.22,'wiper lever fast')
  cockpit.leave()
  assert.equal(nose.layers.mask,1);assert.equal(tail.layers.mask,4);assert.equal(root.visible,false)
  assert.equal(body.children.filter(o=>o.userData.source).length,0)
 }
}
console.warn=warn;assert.deepEqual(full,[],'All that is printed has room on its sheet')
console.log(`PASS driver's seat in ${models.length} cars, ${Object.values(seat).reduce((a,b)=>Math.min(a,b)).toFixed(2)} m free round the eyes`)

// Revisit one car out of order, then park another long enough for eviction.
for(const coarse of [true,false]){
 const cockpit=createCockpit({shade:{attach},around:{attach},climate:{day:{value:1}},coarse})
 const options={color:0x803020,boost:false,diesel:false}
 const enter=body=>{cockpit.enter(body,options);return cockpit.current}
 const [a,b,c,d]=[144,745,850,940].map(model=>{
  const body=new T.Group();body.userData.model=model
  if(model===745)body.scale.x=1.75/1.825
  return body
 })
 const nose=new T.Mesh(new T.PlaneGeometry(1,.6).rotateX(-Math.PI/2).translate(0,.8,-1.6),new T.MeshStandardMaterial())
 b.add(nose)
 for(const resource of [nose.geometry,nose.material])resource.addEventListener('dispose',()=>assert.fail('The body owns the bonnet'))
 const first=enter(a),second=enter(b)
 const cut=b.children.find(o=>o.userData.source===nose)
 assert.equal(cut.geometry.attributes.position,nose.geometry.attributes.position)
 let removed=0
 cut.geometry.addEventListener('dispose',()=>{
  assert.ok(cut.geometry.index,'Release the private index')
  assert.deepEqual(Object.keys(cut.geometry.attributes),[],'Leave shared buffers on the body')
  removed++
 })
 const disposals=new Map()
 second.root.traverse(o=>{
  for(const item of [o.geometry,o.material,o.material?.map,o.material?.emissiveMap]){
   if(!item||disposals.has(item))continue
   disposals.set(item,0)
   item.addEventListener('dispose',()=>disposals.set(item,disposals.get(item)+1))
  }
 })
 cockpit.update(.25,{kmh:45,rpm:2000,hour:12,wheel:0,km:50,trip:5,cold:-6,snowing:2})
 assert.equal(enter(a),first)
 assert.equal(removed,1)
 if(!coarse)enter(c)
 assert.equal(second.root.parent,b)
 enter(d)
 assert.equal(first.root.parent,a,'Revisiting a car keeps it cached')
 assert.equal(second.root.parent,null,'The least recently used car gets evicted')
 for(const count of disposals.values())assert.equal(count,1,'Dispose shared resources once')
 const back=enter(b)
 assert.notEqual(back.root,second.root)
 assert.equal(back.warm,second.warm)
 assert.equal(back.screen.sweep,second.screen.sweep)
 cockpit.enter(b,{...options,boost:true})
 assert.equal(back.root.parent,null)
 assert.equal(cockpit.current.boost,true)
 assert.equal(cockpit.current.warm,back.warm)
 cockpit.leave()
}
{
 // The blades say when they turn, at rest and at the far end, so that they can
 // be heard. They finish the stroke when it stops snowing, and then fall silent.
 const cockpit=createCockpit({shade:{attach},around:{attach},climate:{day:{value:1}},coarse:true}),body=new T.Group();body.userData.model=745
 const turns=(snowing,seconds)=>{let n=0;for(let i=0;i<seconds*60;i++)n+=!!cockpit.update(1/60,{kmh:45,rpm:2000,hour:12,wheel:0,km:50,trip:5,cold:-6,snowing});return n}
 assert.equal(cockpit.update(1/60,{snowing:1}),undefined,'Nobody sits here yet')
 cockpit.enter(body,{color:0x803020,boost:false,diesel:false})
 assert.equal(turns(0,3),0);const light=turns(1,10.1);assert.ok(Math.abs(light-16)<=1,light+' turns in light snow')
 assert.ok(turns(0,3)<=1);assert.equal(cockpit.current.screen.sweep,0);assert.equal(turns(0,3),0)
 const storm=turns(2,10.1);assert.ok(Math.abs(storm-23)<=1,storm+' turns in a storm')
 cockpit.leave()
}
console.log('PASS cabin cache limits, resource ownership, trim changes, wiper position after eviction and when the blades turn')
