import {winterModels,winterOrder} from './winterModels.js'
import {nineties} from './nineties.js'
// Swedish Volvo sales drawings. Distances in metres from the midpoint
// between axles. RSP50058 (1971) p. 19, RSP50154_2 p. 6 and
// solhem9.se/Broschyrbank_ovrigt_2013/Volvo_PV_544.pdf (B18) p. 11.
// Visual radii include snow tyres. The drivetrain uses specifications.js.
const series={width:1.735,length:4.64,nose:2.10,base:2.62,frontTrack:1.35,rearTrack:1.35,rolling:.319}
export const classicSpecs={
 144:{...series,height:1.44,engine:'B20',year:1971},
 145:{...series,height:1.44,engine:'B20',year:1971},
 544:{width:1.59,length:4.45,nose:2.04,height:1.56,base:2.60,frontTrack:1.295,rearTrack:1.315,rolling:.32,engine:'B18',year:1964,opening:[1.055,1.405],plainGlass:true}
}

// The first seven indices also identify saved paint and odometer settings.
export const models=[745,244,245,744,144,145,544,940,945,850,855]
export const allModels=[...models,...winterOrder]
export const modelName=id=>winterModels[id]?.name??'Volvo '+(id===544?'PV544':classicSpecs[id]||nineties[id]?id:id+(id>=700?' GLE':' GL'))
