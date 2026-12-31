// Original winter interpretation of the folkrace venue in Kisa. Coordinates
// in metres, north up. The timing line is 24 m ahead of the first grid slot.
import * as woods from './ulrika.js?v=54'
import {kisa} from './bana.js?v=70'
export * from './ulrika.js?v=54'

const loop=[
 [-90,80,14],[-90,56,14],[-90,30,13],[-90,-4,12],[-87,-32,12],
 [-74,-49,13],[-52,-54,13],[-32,-47,12],[-26,-30,11],[-33,-12,10],
 [-49,6,10],[-52,22,11],[-42,33,12],[-24,32,11],[-7,17,10.5],
 [5,-6,10],[21,-16,11],[47,-18,11],[67,-34,11],[85,-37,12],
 [103,-25,13],[108,-5,12],[101,19,11],[80,40,11],[57,46,10],
 [38,39,11],[20,42,12],[14,58,12],[25,71,11],[57,77,11],
 [78,88,11],[81,104,12],[67,118,12],[39,120,11],[10,111,10],
 [-13,104,11],[-39,109,11],[-63,118,12],[-83,113,13],[-90,98,14],[-90,80,14]]
const pit=[[-90,100,6],[-104,88,6],[-114,68,7],[-114,20,7],[-106,8,6],[-90,-6,6]]
const paddock=[[-131,12],[-110,12],[-106,25],[-106,72],[-114,81],[-131,81]]
export const barriers=[[-99,20,68],[-81,16,93],[-134,9,82]]
export const loopName=kisa?'Kisarundan':'Ulrikarundan'
// Use the same surrounding forest and winter effects as Ulrika. Keep all
// objects specific to the race ground outside the other track's data.
export const {roads,zones,glades,yards,stops,mouths,portals,signs,walls,rocks,timber,heaps,
 fences,bales,streetLamps,tower,gnome,wreck,letterboxes,visitors,snowmen,ring,halls,mooseSpots,hares}=kisa?{
 roads:[{name:loopName,kind:'street',verge:5,pts:loop},{name:'Depå',kind:'lane',verge:2,pts:pit}],
 zones:[{name:'Startplattan',at:[-90,80,0]},{name:'Depån',at:[-114,65,0]},{name:'Hårnålen',at:[-52,-54,-1.47]}],
 glades:[{name:'Motorstadion',kind:'falt',line:[[-139,-68],[121,-68],[126,134],[-137,139]]},
  {kind:'glanta',line:[[-65,162],[52,162],[40,200],[-60,213]]}],
 yards:[paddock],stops:[],mouths:[],portals:[],signs:[],walls:[],rocks:[],timber:[],
 heaps:[[-127,4,4,3,1.8],[-124,91,5,3,2],[-61,65,4,3,1.6],[102,65,5,4,2.1],[35,-43,5,3,1.8]],
 fences:[[-135,8,-135,85],[-66,134,70,134],[118,-41,118,48]],
 bales:[[-74,-37],[-72,-35],[-38,-30],[-39,-28],[90,-14],[91,-12],[65,96],[63,97],[32,26],[34,27],[-20,19],[-21,17]].map(([x,z])=>[x,z,0,0]),
 streetLamps:[-101,-79].flatMap(x=>[21,52,81].map(z=>[x,z,x< -90?1:-1,0])),
 tower:[-104,49],gnome:[126,56,.2],wreck:[115,98,.3],letterboxes:[-136,87,-1],
 visitors:woods.visitors.slice(0,5).map((v,i)=>({...v,at:[-124,22+12*i,-1.57]})),
 snowmen:woods.snowmen.map((v,i)=>[-65+i*1.6,130+2*(i%2),...v.slice(2)]),
 ring:{x:46,z:3,r:9},halls:woods.halls,
 mooseSpots:[[135,15,1.2],[-135,-65,-1]],hares:[[-137,105,1.2],[16,142,0]]
}:woods
