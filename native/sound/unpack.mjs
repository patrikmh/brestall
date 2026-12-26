// The sound files unpacked as in a browser, for scripts and tests. Needs ffmpeg.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import * as table from '../../dist/soundbank.js'
import {bankOf} from '../../dist/sounds.js'

export const able=()=>spawnSync('ffmpeg',['-version']).status===0
export function unpack(name){
 const file=fileURLToPath(new URL('../../dist/art/'+(table.engines[name]??table[name]).file,import.meta.url))
 const {stdout,status}=spawnSync('ffmpeg',['-v','error','-i',file,'-f','f32le','-ac','1','-'],{maxBuffer:1<<28})
 if(status)throw Error('ffmpeg could not read '+file)
 return bankOf(name,new Float32Array(stdout.buffer.slice(stdout.byteOffset,stdout.byteOffset+stdout.length)),table.RATE)
}
export const recordings=()=>[...Object.keys(table.engines),'winter','around','wreck'].map(unpack)
