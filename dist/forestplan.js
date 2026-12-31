// Which of the places in the woods the game builds from. Everything that asks
// about the woods asks here, so none of it has to know that there are two.
import {folkrace} from './bana.js?v=72'
import * as ulrika from './ulrika.js?v=71'
import * as kisa from './kisa.js?v=72'
const own=folkrace?kisa:{loop:'Ulrikarundan',posts:[],...ulrika}
export const {at,site,loop,roads,stops,glades,lakes,mouths,yards,halls,coats,doorways,station,masts,shelters,flagpoles,hedges,trucks,planters,poles,guards,bollards,shopRails,streetLamps,heaps,mooseSpots,goat,angler,gnome,wreck,hares,bales,timber,tower,jetty,rocks,portals,fences,walls,zones,snowmen,ring,signs,letterboxes,visitors,posts,gantry,chevrons,barriers,finish,groves=[]}=own
