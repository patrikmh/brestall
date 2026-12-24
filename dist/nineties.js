// Nominal dimensions in metres. Ride height and tyre radii are tuned
// for the snow surface, with both axles centred around the origin.
const p80={fwd:true,base:2.664,width:1.761,frontTrack:1.52,rearTrack:1.47,rolling:.31,year:1995,engine:'B5254',bPost:.31}
const nine={fwd:false,base:2.77,width:1.75,frontTrack:1.47,rearTrack:1.46,rolling:.317,year:1995,engine:'B230',bPost:.242}
export const nineties={
 940:{...nine,length:4.87,height:1.41,opening:[.924,1.36],paint:14,km:276940,
  tip:'Styr in och ge ett kort gaspådrag. Fånga bakänden med lite motstyrning och håll sedan jämn gas.'},
 945:{...nine,length:4.85,height:1.435,opening:[.924,1.385],paint:13,km:352945,
  tip:'Den tunga kombin behöver lite fart in i svängen. Styr emot tidigt och låt bakänden pendla tillbaka.'},
 850:{...p80,length:4.66,height:1.415,opening:[.946,1.365],paint:15,km:189850,
  tip:'Lätta på gasen när du styr in. Dra handbromsen kort och ge lite gas när du släpper den så att framhjulen drar bilen ur sladden.'},
 855:{...p80,length:4.71,height:1.445,opening:[.946,1.395],paint:12,km:246855,
  tip:'Sväng in och dra handbromsen kort. Släpp när bakänden börjar rotera. Styr mot utgången och låt framhjulen dra kombin rak.'}
}

// A satin five-spoke wheel on the 850 and a brighter dished multi-spoke
// on the 940. The spokes widen into the outer lip above a recessed disc.
export function alloyWheel({fwd,s,wheel,loft,tor,rim,bright,mould,alloy,std}){
 const count=fwd?5:10
 const face=std(fwd?0x686f76:0xb6b9b9,.32,.49)
 const edge=std(fwd?0x38414a:0x787f84,.44,.37)
 const disc=std(0x515254,.55,.49)
 rim(.149,.009,disc,.112)
 tor(.139,.0025,alloy,.117)
 tor(.187,.008,edge,.119)
 tor(.196,.004,bright,.123)
 for(let i=0;i<count;i++){
  const theta=(i+.5)*2*Math.PI/count
  // Each cross section folds down into a dark bevel on both sides.
  const rows=[[.052,.142,.031],[.082,.141,.024],[.137,.134,.021],[.174,.132,.025],[.194,.118,.032]].map(([r,d,w])=>{
   const width=w*(fwd?1:.52)
   return [[-1,-.018],[-.92,-.004],[-.72,0],[.72,0],[.92,-.004],[1,-.018]].map(([u,k])=>{
    const a=theta+u*width/r
    return [s*(d+k),r*Math.sin(a),r*Math.cos(a)]
   })
  })
  loft(wheel,s<0?rows.reverse():rows,face)
 }
 rim(.084,.026,face,.127)
 tor(.08,.003,face,.14)
 rim(.044,.018,mould,.139)
 tor(.041,.003,bright,.147)
 rim(.037,.011,face,.148)
}
