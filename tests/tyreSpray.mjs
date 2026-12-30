import assert from 'node:assert/strict'
import {Scene} from '../dist/three.module.js'
import {atDepot,skogen,track} from '../dist/bana.js'
import {lines} from '../dist/site.js'
import {track as round} from '../dist/ammern.js'
import {createFooting} from '../dist/footing.js'
import {makeGrains} from '../dist/grains.js'
import {throwsChips,makePowder,makeMist} from '../dist/powder.js'

export function checkTyreSpray(plan){
 if(atDepot){
  assert.equal(throwsChips(plan,null,0,0,0),false)
  return
 }
 let seed=5077
 const grip=createFooting(()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),plan)
 const points=skogen?lines[0].line:round
 let chipped=0,glazed=0
 for(const [x,z] of points){
  const chips=throwsChips(plan,grip,x,z,.005)
  if(chips)chipped++
  if(skogen&&grip.at(x,z)<-.35){glazed++;assert(!chips,'stones on frozen gravel')}
  assert(!throwsChips(plan,grip,x,z,.025),'chips through a snow blanket')
 }
 assert(chipped>points.length*.4,'no spray over bare ground')
 if(skogen){
  assert(glazed>0)
  for(const [x,z] of lines.find(l=>l.kind==='trail').line.slice(3,-3))
   if(plan.paved(x,z)>0)assert(!throwsChips(plan,grip,x,z,0),'stones on an unploughed trail')
 }else{
  assert(chipped===points.length)
  for(const [x,z] of lines.find(l=>l.kind==='street').line)
   if(plan.ice(x,z)<0)assert(!throwsChips(plan,grip,x,z,0),'ice spray on land')
 }

 // Different contact materials share one grain buffer and one white cloud
 // batch. Changing material on one tyre must leave airborne snow alone.
 const scene=new Scene(),R={setRenderTarget(){},getClearAlpha(){return 1},setClearAlpha(){},clear(){}}
 const grains=makeGrains({above:{scene},most:2})
 const mist=makePowder({R,air:{scene},coarse:true,loader:{load(){}}})
 assert.equal(scene.children.length,3,'extra grain or cloud batch')
 const [pointsBatch,white,black]=scene.children
 const sent=pointsBatch.geometry.attributes.sent
 assert.equal(sent.data.stride,8)
 grains.spawn(0,.1,0,0,1,1,.25,true)
 grains.spawn(0,.1,0,0,1,1,.125)
 grains.update(.19)
 assert.equal(sent.getW(0),-.25)
 assert.equal(sent.getW(1),.125)
 assert(pointsBatch.visible)
 grains.update(.26)
 assert(!pointsBatch.visible)
 grains.spawn(0,.1,0,0,1,1,.25)
 assert.equal(sent.getW(0),.25,'stale chip after wrap')
 mist.spawn(false,0,.1,0,0,.2,0,.3,.2,.6,4)
 mist.update(.1)
 assert(white.visible&&!black.visible)
 assert.equal(white.geometry.attributes.made.getZ(white.geometry.instanceCount-1),4)
 const cpu=makeMist({storm:{value:0},back:{value:0}})
 cpu.spawn(false,0,.1,0,0,.2,0,.3,.2,.6,4)
 cpu.update(.1,0,0,0,1,0)
 assert.equal(cpu.pool[0].shade,skogen?'#92816e':'#aed3e9')
 console.log('PASS',track,'tyre spray,',chipped,'bare contacts, snow cover and shared particle pools')
}
