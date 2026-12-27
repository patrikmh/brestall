// The sound files unpacked as in a browser, for scripts and tests. Needs ffmpeg.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import * as table from '../../dist/soundbank.js'
import {bankOf} from '../../dist/sounds.js'
import {placeFile} from '../../dist/around.js'

export const able=()=>spawnSync('ffmpeg',['-version']).status===0
export function unpack(name){
 const file=fileURLToPath(new URL('../../dist/art/'+(table.engines[name]??table[name]).file,import.meta.url))
 const {stdout,status}=spawnSync('ffmpeg',['-v','error','-i',file,'-f','f32le','-ac','1','-'],{maxBuffer:1<<28})
 if(status)throw Error('ffmpeg could not read '+file)
 return bankOf(name,new Float32Array(stdout.buffer.slice(stdout.byteOffset,stdout.byteOffset+stdout.length)),table.RATE)
}
// What every car has with it on this track, and the files of the other tracks.
// BANA=skogen or BANA=ammern in the environment chooses the track.
export const shared=['winter','wreck',placeFile,'elbil'],elsewhere=['around','skogen','ammern'].filter(n=>n!==placeFile)
export const recordings=()=>[...Object.keys(table.engines),...shared].map(unpack)
