import assert from 'node:assert/strict'
import {atDepot,track} from '../dist/bana.js'
import {wheelTracks} from '../dist/tracks.js'

// Submit a pair of curved, interleaved paths, then a locked wheel and reverse.
// Inspect the actual buffers handed to Three at both atlas resolutions.
export function checkTrackPrints(){
 const close=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} vs ${b}`)
 for(const coarse of [true,false]){
  let stamp,draws=0
  const renderer={autoClear:true,setRenderTarget(){},clear(){},getClearAlpha:()=>1,getClearColor(){},setClearColor(){},
   render(scene){stamp=scene.children[0];draws++}}
  const tracks=wheelTracks(renderer,coarse)
  tracks.add(0,2,2,2.25,2,.19,.95,.1,3,0,.4,'friction')
  tracks.add(3,2,3,2.25,3,.19,.4,.1,7,0,0,'ice')
  tracks.update(2,2)
  assert.equal(draws,2)
  assert.equal(stamp.geometry.instanceCount,2)
  const {press,twist}=stamp.geometry.attributes
  assert.deepEqual(Object.keys(stamp.geometry.attributes),['position','ends','press','twist'])
  close(press.getX(0),.19)
  close(press.getX(1),atDepot?.19:2.19)
  const first=press.getW(0),second=press.getW(1)
  tracks.add(0,2.25,2,2.55,2.1,.19,.95,.2,3.54,.2,.4,'friction')
  tracks.add(3,2.25,3,2.55,3.1,.19,.4,1,7,.6,0,'ice')
  tracks.add(3,2.55,3.1,2.25,3,.19,.4,.1,6.74,0,0,'ice')
  tracks.update(2,2)
  assert.equal(draws,4)
  close(twist.getW(0),-Math.atan2(.1,.30))
  close(twist.getW(2),0)
  if(atDepot)close(twist.getX(0),3.54*3.1)
  else{
   close(press.getW(0)-twist.getX(0),first)
   close(press.getW(1)-twist.getX(1),second)
   close(twist.getX(1),0)
   close(twist.getX(2),-.26)
  }
  tracks.clear()
  tracks.add(3,2.25,3,2.25,3.3,.19,.91,.1,34,0,.2,'studded')
  tracks.update(2,2)
  close(press.getX(0),atDepot?.19:1.19)
  close(twist.getX(0),atDepot?34*3.1:.30)
  close(twist.getW(0),0)
  tracks.texture.dispose()
 }
 console.log('PASS',track,'tyre prints, independent roll, lock, reverse and atlas reset')
}
