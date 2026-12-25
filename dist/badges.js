import * as T from './three.module.js'

// Raised cap lettering. Coordinates use the height of the glyph as one unit.
// Squared numbers and serifed cast letters use different dies.
const glyphs={
 '5':[[.018,1],[1.389,1],[1.389,.831],[.207,.831],[.185,.59],[1.235,.59],[1.358,.542],[1.422,.442],[1.422,.139],[1.37,.052],[1.256,0],[.167,0],[.05,.047],[0,.139],[0,.249],[.189,.249],[.197,.191],[.237,.164],[1.192,.164],[1.236,.207],[1.236,.383],[1.194,.424],[0,.424]],
 V:[[0,.99],[.61,.99],[.61,.84],[.50,.84],[.775,.339],[1.046,.84],[.925,.84],[.925,.99],[1.396,.99],[1.396,.84],[1.277,.84],[.813,.003],[.57,.003],[.121,.84],[0,.84]],
 L:[[0,1],[.73,1],[.73,.85],[.536,.85],[.536,.16],[.881,.16],[1.047,.212],[1.109,.388],[1.226,.388],[1.226,0],[0,0],[0,.16],[.147,.16],[.147,.85],[0,.85]],
 '2':[[0,.75],[.043,.938],[.144,1],[1.266,1],[1.373,.947],[1.422,.836],[1.422,.557],[1.36,.457],[1.26,.403],[.241,.403],[.184,.357],[.18,.167],[1.42,.167],[1.42,0],[0,0],[.008,.41],[.059,.519],[.182,.574],[1.182,.574],[1.242,.608],[1.242,.798],[1.18,.839],[.23,.839],[.174,.797],[.164,.75]],
 '7':[[0,1],[1.433,1],[1.433,.835],[.256,0],[.012,0],[1.152,.831],[0,.831]],
 '4':[[0,.32],[1.071,1],[1.244,1],[1.244,.312],[1.45,.312],[1.45,.152],[1.244,.152],[1.244,0],[1.061,0],[1.061,.152],[0,.152]],
 G:[[1.431,.717],[1.251,.717],[1.218,.831],[.235,.831],[.181,.791],[.181,.21],[.228,.17],[1.18,.17],[1.232,.196],[1.232,.405],[.54,.405],[.54,.574],[1.413,.574],[1.413,.127],[1.36,.03],[1.227,0],[.169,0],[.045,.047],[0,.166],[0,.828],[.057,.94],[.167,1],[1.25,1],[1.376,.952],[1.431,.85]],
 E:[[0,1],[1.29,1],[1.29,.836],[.181,.836],[.181,.583],[1.198,.583],[1.198,.423],[.181,.423],[.181,.163],[1.29,.163],[1.29,0],[0,0]],
 D:[[0,1],[1.12,1],[1.31,.93],[1.42,.79],[1.42,.21],[1.31,.07],[1.12,0],[0,0]],
 '6':[[.167,1],[1.25,1],[1.376,.952],[1.42,.85],[1.42,.735],[1.236,.735],[1.225,.798],[1.18,.835],[.235,.835],[.19,.795],[.19,.62],[1.25,.62],[1.37,.572],[1.42,.476],[1.42,.139],[1.37,.052],[1.25,0],[.166,0],[.05,.047],[0,.139],[0,.861],[.05,.953]],
 shortL:[[0,1],[.181,1],[.181,.163],[1.25,.163],[1.25,0],[0,0]]
}
function linePath(path,coords,x){
 for(const [j,p] of coords.entries())path[j?'lineTo':'moveTo'](x+p[0],p[1])
 path.closePath()
}
function oval(path,x,rx,ry){path.absellipse(x+.662,.5,rx,ry,0,Math.PI*2,false,0)}
function rectangle(path,x,w,h,r){
 let a=x+.71-w/2,b=a+w,c=.5-h/2,d=c+h
 path.moveTo(a+r,c);path.lineTo(b-r,c);path.quadraticCurveTo(b,c,b,c+r)
 path.lineTo(b,d-r);path.quadraticCurveTo(b,d,b-r,d)
 path.lineTo(a+r,d);path.quadraticCurveTo(a,d,a,d-r)
 path.lineTo(a,c+r);path.quadraticCurveTo(a,c,a+r,c)
}
export function badgeGeometry(word,width,height){
 let letters=[],offset=0
 for(let char of word){
  if(char===' '){offset+=.35;continue}
  let name=char==='L'&&word!=='VOLVO'?'shortL':char
  let shape=new T.Shape(),hole=new T.Path()
  if(char==='O'){
   oval(shape,offset,.659,.515);oval(hole,offset,.211,.357);shape.holes.push(hole)
  }else if(char==='8'){
   // The P80 badge has two rounded trapezoidal counters and a waist.
   linePath(shape,[[0,.849],[.057,.954],[.166,1],[1.25,1],[1.37,.949],[1.42,.85],
    [1.42,.619],[1.33,.512],[1.42,.409],[1.42,.139],[1.37,.052],[1.25,0],
    [.166,0],[.05,.047],[0,.139],[0,.408],[.089,.512],[0,.618]],offset)
   for(const y of [.164,.593]){
    const opening=new T.Path()
    linePath(opening,[[.193,y+.036],[.23,y],[1.19,y],[1.229,y+.036],[1.229,y+.205],
     [1.19,y+.244],[.23,y+.244],[.193,y+.205]],offset)
    shape.holes.push(opening)
   }
  }else if(char==='0'){
   rectangle(shape,offset,1.42,1,.151);rectangle(hole,offset,1.067,.662,.069);shape.holes.push(hole)
  }else{
   linePath(shape,glyphs[name],offset)
   const counter={'4':[[.324,.31],[1.061,.792],[1.061,.31]],D:[[.19,.165],[1.06,.165],[1.19,.215],[1.23,.31],[1.23,.69],[1.19,.785],[1.06,.835],[.19,.835]],'6':[[.19,.205],[.235,.165],[1.18,.165],[1.23,.205],[1.23,.415],[1.18,.455],[.19,.455]]}[char]
   if(counter){linePath(hole,counter,offset);shape.holes.push(hole)}
  }
  letters.push(shape)
  offset+=char==='O'?1.349:char==='V'?1.352:name==='L'?1.212:1.524
 }
 let g=new T.ExtrudeGeometry(letters,{curveSegments:8,depth:.094,bevelEnabled:true,bevelSize:.018,bevelThickness:.023,bevelSegments:1})
 g.computeBoundingBox()
 let scale=g.boundingBox.getSize(new T.Vector3)
 g.center();g.scale(width/scale.x,height/scale.y,.006/scale.z)
 g.clearGroups()
 return g
}

// Enamel square, iron symbol, diagonal arrow and blue lettering stripe.
export function makeMedallion(c,w,h,grey=false){
 c.fillStyle='#19202a';c.fillRect(0,0,w,h)
 let grad=c.createLinearGradient(0,0,0,h)
 for(let [i,v] of [[0,'#616877'],[.25,'#ffffff'],[.48,'#a4a8a7'],[.76,'#ebedf2'],[1,'#69727f']])grad.addColorStop(i,v)
 c.strokeStyle=grad;c.lineWidth=16
 c.strokeRect(9,9,w-18,h-18);c.beginPath();c.arc(w*.46,h*.54,w*.32,0,6.284);c.stroke()
 c.beginPath();c.moveTo(.689*w,.311*h);c.lineTo(w*.881,h*.119);c.moveTo(w*.672,h*.119);c.lineTo(w*.881,h*.119);c.lineTo(.881*w,.328*h);c.stroke()
 c.fillStyle=grad;c.fillRect(22,h*.403,w-44,h*.255)
 c.fillStyle=grey?'#27292b':'#102c54';c.fillRect(28,h*.42,w-56,h*.22)
 c.font='900 83px Georgia, serif';c.textAlign='center';c.fillStyle='#f8f6df'
 c.fillText('VOLVO',w*.5,h*.59,w*.786)
}
