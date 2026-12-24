import {nineties} from '../dist/nineties.js'
import assert from 'node:assert/strict'
import {models,modelName,classicSpecs} from '../dist/classics.js'
import {openGarage} from '../dist/garage.js'

assert.deepEqual(models,[745,244,245,744,144,145,544,940,945,850,855])
assert.equal(modelName(544),'Volvo PV544')
assert.equal(new Set(models.map(modelName)).size,11)

// Simulate an existing player's four paint slots. A car becomes available
// only after its first selection. Re-opening the garage must preserve all eleven.
let saved=JSON.stringify({colors:[11,8,7,9],mode:1,tach:true})
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
 getItem:()=>saved,setItem:(key,s)=>{assert.equal(key,'brestall-settings-1');saved=s}
}})
function element(){
 return {children:[],dataset:{},style:{setProperty(){}},focus(){},setAttribute(k,v){this[k]=v},appendChild(b){this.children.push(b);this.lastChild=b}}
}
const build=()=>({paint:{color:{setHex(v){this.hex=v}}}})
function open(){
 const elements={},get=name=>elements[name]??=element()
 globalThis.document={getElementById:get,querySelector(){},createElement:element}
 const cars=models.map(id=>classicSpecs[id]||nineties[id]?null:build())
 let i=0
 const garage=openGarage({cars,choice:()=>i,pick:visit,onPause(){},onSky(){},onCamera(){},onMotion(){},setPigment(p,m){p.metallic=m}})
 assert.equal(get('hud').dataset.mode,'rpm')
 function visit(n){
  i=n;cars[i]??=build();garage.sync()
  const label=get('driftModel').textContent
  assert(label.startsWith(modelName(models[n])))
  assert(!label.includes('undefined'))
  if(n>=4)assert(label.includes((classicSpecs[models[n]]||nineties[models[n]]).engine))
  assert.equal(get('rwdTip').hidden,!!nineties[models[n]]?.fwd)
  assert.equal(get('paintList').children.filter(b=>b['aria-pressed']).length,1)
  assert(Number.isFinite(cars[i].paint.metallic))
  return cars[i].paint.color.hex
 }
 return {get,visit}
}
const first=open()
assert.deepEqual([0,1,2,3].map(first.visit),[0x247988,0xe43224,0x12161a,0xbb5421])
assert.deepEqual([6,5,4].map(first.visit),[0xf3eddd,0x124b3e,0xe43224])
first.get('paintList').children[2].onclick()
assert.deepEqual([5,4,0,6].map(open().visit),[0x124b3e,0x83bada,0x247988,0xf3eddd])
assert.deepEqual(JSON.parse(saved).colors,[11,8,7,9,2,5,4,14,13,15,12])
const menu=open()
const list=menu.get('carList')
assert.equal(list.children.length,models.length)
assert.deepEqual(list.children.slice(0,4).map(b=>b.textContent),['Volvo 940','Volvo 945','Volvo 850','Volvo 855'])
for(const b of list.children){
 menu.get('carName').onclick()
 assert.equal(list.hidden,false)
 assert.equal(menu.get('conditions').hidden,true)
 b.onclick()
 assert.equal(menu.get('glass').hidden,true)
 assert.equal(b['aria-pressed'],true)
 assert.equal(list.children.filter(b=>b['aria-pressed']).length,1)
}
for(const i of [7,8,9,10]){
 menu.visit(i)
 menu.get('paintList').children[i].onclick()
}
assert.deepEqual(JSON.parse(saved).colors,[11,8,7,9,2,5,4,7,8,9,10])
assert.deepEqual([7,8,9,10].map(open().visit),[0x12161a,0xe43224,0xbb5421,0xb59b75])
console.log('PASS classic garage, lazy car selection, saved paint and instrument settings')
