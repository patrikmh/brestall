import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {engineRoom,innerLid,caliper} from '../dist/engineroom.js'
import {createSparks} from '../dist/sparks.js'

const finite=o=>{const p=o.geometry.attributes.position;assert.ok(p.count>0);for(const v of p.array)assert.ok(Number.isFinite(v));for(const v of o.geometry.attributes.normal.array)assert.ok(Number.isFinite(v))}
for(const kind of ['red','push','five','six','four','electric']){
 const w=1.2,l=.95,top=.75,parts=engineRoom({w,l,top,kind,paint:0xaa2211})
 assert.ok(parts.length<=2,kind+' costs more than two draws')
 const box=new T.Box3;for(const o of parts){finite(o);box.expandByObject(o)}
 assert.ok(box.min.x>-w/2-.05&&box.max.x<w/2+.05,kind+' is wider than the opening')
 assert.ok(box.min.z>-l-.06&&box.max.z<.06,kind+' is longer than the opening')
 assert.ok(box.max.y<=top+.06,kind+' stands up through the bonnet: '+box.max.y)
}
for(const o of innerLid({w:1.1,l:.9,paint:0x224466}))finite(o)
assert.equal(typeof caliper,'function')

const scene=new T.Scene,sparks=createSparks({scene,at:()=>0,coarse:true})
assert.equal(sparks.live,0)
sparks.burst(30,0,.4,0,4,1,0,1);assert.ok(sparks.live>0)
for(let i=0;i<20;i++)sparks.burst(200,0,.4,0,4,1,0,1)
for(let i=0;i<400;i++)sparks.update(1/60,1.8)
assert.equal(sparks.live,0,'sparks burn out')
sparks.burst(30,0,.4,0,4,1,0,1);sparks.clear();assert.equal(sparks.live,0)
console.log('PASS engine rooms fit under their bonnets, sparks burn out')
