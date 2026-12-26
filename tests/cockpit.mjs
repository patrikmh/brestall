import assert from 'node:assert/strict'

// A drawing surface that takes everything and only writes down the words.
const words=[]
const context=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='fillText'?t=>words.push(t):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>{o[k]=v;return true}})
globalThis.document={createElement:()=>{const c=context();return {width:0,height:0,getContext:()=>c}}}
const T=await import('../dist/three.module.js'),{createCockpit}=await import('../dist/cockpit.js'),{allModels:models}=await import('../dist/classics.js')
const full=[],warn=console.warn;console.warn=(...a)=>full.push(a.join(' '))
const attach=m=>m,seat={}
for(const coarse of [false,true]){
 const cockpit=createCockpit({shade:{attach},around:{attach},climate:{day:{value:1}},coarse})
 const cam=new T.PerspectiveCamera(54,16/9,.16,900)
 for(const model of models)for(const [boost,diesel] of [[false,false],[true,false],...model===244||model===245?[[false,true]]:[]]){
  const body=new T.Group();body.userData.model=model;body.userData.spec={}
  // A bonnet, a tailgate and something that is hidden by a rule of its own.
  const part=z=>{const o=new T.Mesh(new T.PlaneGeometry(1,.6).rotateX(-Math.PI/2).translate(0,.8,z),new T.MeshStandardMaterial());body.add(o);return o}
  const nose=part(-1.6),tail=part(1.6);tail.layers.mask=4
  const name=model+(boost?' turbo':diesel?' diesel':'');words.length=0
  cockpit.enter(body,{color:0x803020,boost,diesel})
  const {root,needles,slides,lamps,rs,odo}=cockpit.current
  assert.equal(cockpit.current.screen.arms.length,model===1201?1:2,name+': wiper count')
  assert.equal(!!cockpit.current.display,model===2026,name+': central speed display')
  if([1036,1089,1201,1300,1079,2026,1083].includes(model))assert.ok(!words.includes('VOLVO'),name+': correct radio and wheel')
  assert.ok(words.every(w=>!/^\d+\.\d{8}/.test(w)),name+': readable dial graduations')
  assert.equal(nose.layers.mask,0);assert.equal(tail.layers.mask,0)
  assert.equal(body.children.filter(o=>o.userData.source).length,1,name+': only the bonnet is seen through the glass')
  // Nothing may be broken, and the head must have room.
  root.updateWorldMatrix(true,true);const v=new T.Vector3
  for(const mode of [1,2])for(const aspect of [16/9,.46]){
   cam.aspect=aspect;cockpit.aim(cam,.016,{mode,slide:0,side:0,push:0});let near=9
   root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);assert.ok(Number.isFinite(v.x+v.y+v.z),name);near=Math.min(near,v.distanceTo(cam.position))}})
   assert.ok(near>.17,`${name}: ${near.toFixed(3)} m from the eye, seat ${mode}`);seat[model]=Math.min(seat[model]??9,near)
  }
  const state={kmh:0,rpm:900,bar:0,hour:15.5,wheel:0,km:186244,trip:1.26,hand:false,high:false,flash:0,cold:-6,snowing:0}
  const hand=read=>needles.find(n=>n.read===read)?.arm.rotation.z??slides.find(s=>s.read===read)?.mesh.position.x
  cockpit.update(0,state);const still=hand('kmh');cockpit.update(0,{...state,kmh:100,wheel:1.3,high:true,flash:-1})
  if(model===2026)assert.ok(words.includes('100'),name+': digital speed')
  assert.notEqual(hand('kmh'),still,name+': the speedometer moves');assert.equal(rs.rotation.z,1.3)
  assert.ok(lamps.some(l=>l.on==='high'&&l.mesh.visible)&&lamps.some(l=>(l.on==='left'||l.on==='blink')&&l.mesh.visible))
  assert.ok(lamps.every(l=>l.on!=='right'||!l.mesh.visible))
  assert.deepEqual(odo.list.map(d=>d.last).sort((a,b)=>a-b),[12,186244])
  assert.equal(needles.some(n=>n.read==='bar'),boost&&model!==850&&model!==855&&model!==2026,name+': boost gauge')
  assert.equal(words.includes('Turbo'),boost&&[244,245,744,745].includes(model),name+': badge')
  cockpit.leave()
  assert.equal(nose.layers.mask,1);assert.equal(tail.layers.mask,4);assert.equal(root.visible,false)
  assert.equal(body.children.filter(o=>o.userData.source).length,0)
 }
}
console.warn=warn;assert.deepEqual(full,[],'All that is printed has room on its sheet')
console.log(`PASS driver's seat in ${models.length} cars, ${Object.values(seat).reduce((a,b)=>Math.min(a,b)).toFixed(2)} m free round the eyes`)
