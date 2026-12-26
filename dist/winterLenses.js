import {lensPlaces} from './lampglass.js'

// A shared set of prelit panes for the software renderer. The same geometry
// and depth test as the WebGL lamps keep the rim behind the rubber gasket.
// Three states suffice here, since only WebGL simulates filament warm-up.
const panes=new Map()
const {cos,exp,min,abs,PI}=Math
function bake(kind,level,guide){
 const width=guide?24:104,height=guide?128:56
 const data=new Uint8ClampedArray(width*height*4)
 const white=kind==='reverse',clear=white||kind==='clear',amber=kind==='turn'||kind==='clear'
 const prism=kind==='reflector'
 const filter=clear?[158,172,184]:amber?[205,81,4]:kind==='fog'?[106,4,14]:[151,5,16]
 const bulb=white?[255,235,204]:amber?[255,144,6]:[255,17,5]
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const u=(i+.5)/width,v=1-(j+.5)/height
  const x=2*u-1,y=2*v-1,edge=min(1,(1-abs(x))*9,(1-abs(y))*(guide?45:8))
  const rib=cos(32*PI*u),row=cos(16*PI*v)
  let mirror,gloss,light,heat
  if(guide){
   // u goes across the light pipe, v follows it around the hatch.
   const band=exp(-2.2*x*x),step=cos(56*PI*v)
   mirror=.42+.17*band
   gloss=24*exp(-abs(x+.73)*18)
   light=level*(.38+.96*band)*(1+.045*step)
   heat=level*level*18*exp(-6*x*x)
  }else{
   const d=1.36*x*x+y*y,ring=exp(-15*(d-.46)**2)
   const cut=1+.088*rib+.051*row+.079*rib*row
   mirror=prism?.82+.17*cos(32*PI*u+PI*v*16)*row:
    (.46+.22*v+.29*exp(-1.6*d)+.108*ring+.043*cos(17*d)*exp(-d))*cut
   gloss=34*exp(-32*abs(v-.896))+18*exp(-30*abs(v-.145))+5*(1+rib)+10*ring*(1+rib*row)
   // Colours of clear glass and the amber bulb behind it are independent.
   light=level*(.092+.69*exp(-2*d)+.55*exp(-10*d))*cut
   heat=level*level*(29*exp(-11*d)+19*exp(-44*(.35*x*x+y*y)))
  }
  // Amber behind clear plastic still needs a saturated halo when
  // the filament is hot. Strong transmission hides the silver bowl.
  if(amber)heat*=.58
  if(kind==='clear')mirror/=1+2.6*light
  const p=4*(j*width+i)
  for(let k=0;k<3;k++)data[p+k]=(.49+.51*edge)*
   (mirror*filter[k]+gloss+light*bulb[k]+heat*(k===2?.55:1))
  data[p+3]=255
 }
 return {width,height,data}
}
function pane(o,kind,guide=false){
 const key=kind+(guide?'-led':'')
 if(!panes.has(key))panes.set(key,[])
 const states=panes.get(key)
 o.userData.lens=()=>{
  const power=o.material.emissiveIntensity
  const state=kind==='reflector'||kind==='fog'?0:power>2?2:power>.5?1:0
  return states[state]??=bake(kind,state===2?1.96:state===1?.78:0,guide)
 }
}

// On a wraparound lens the middle of the *rear face*, not the middle
// of the unfolded glass, is in front of the bulb. Reserve the last part
// of the UV range for the return. The shader measures rib pitch in metres.
export function fitRearLens(glass,ctx,key,side,n){
 lensPlaces(glass,false)
 const {attributes:{uv},userData:{grid:[rows,width]}}=glass.geometry
 // The mitred or rounded edge also changes the measured *height*
 // of an optical cell. Anchor the middle station on both axes.
 const centred=(v,c)=>v<c?.5*v/c:.5+.5*(v-c)/(1-c)
 for(let i=0;i<width;i++){
  const c=uv.getY(width*((rows-1)/2)+i)
  for(let k=i;k<uv.count;k+=width)uv.setY(k,centred(uv.getY(k),c))
 }
 for(let j=0;j<rows;j++){
  const at=i=>j*width+(side<0?width-1-i:i)
  const u=i=>side<0?1-uv.getX(at(i)):uv.getX(at(i))
  const centre=u(n/2),bend=u(n)
  for(let i=0;i<width;i++){
   const t=u(i)
   const v=width===n+1||i<=n/2?centred(t,centre):
    i<=n?.5+.36*(t-centre)/(bend-centre):.86+.14*(t-bend)/(1-bend)
   uv.setX(at(i),side<0?1-v:v)
  }
 }
 if(!ctx.gpu)pane(glass,key==='turn'&&ctx.model===960?'clear':key)
}

export function fitGuideLenses({gpu,body,red,brakeChamber,backChamber,indicators}){
 if(gpu)return
 for(const o of body.children){
  if(!o.isMesh||!o.geometry.userData.grid)continue
  if(o.material===red||o.material===brakeChamber)pane(o,'red',true)
  else if(o.material===backChamber)pane(o,'reverse',true)
  else if(indicators.includes(o.material))pane(o,'clear',true)
 }
}

// The rear screen in the fallback is opaque. Put the heater print in
// the same depth-tested pane instead of drawing thin tubes over the car.
// The stations of the side glass are irregular, so v must be its height.
let screen
export function heatedScreen(o,rows){
 const {attributes:{uv},userData:{grid:[,n]}}=o.geometry
 for(let i=0;i<uv.count;i++)uv.setY(i,rows[Math.floor(i/n)])
 if(!screen){
  const width=320,height=192,data=new Uint8ClampedArray(width*height*4)
  for(let i=0;i<width*height;i++){
   const x=abs(2*(i%width+.5)/width-1),y=1-(Math.floor(i/width)+.5)/height
   const frame=min(1,(1-x)*18,y*14,(1-y)*15)
   const conductor=abs(x-.93)<.006||(x<.93&&y>.06&&y<.94&&abs(y*12-Math.round(y*12))<.075)
   const shade=frame*(.7+.3*y-.16*x*x+.19*exp(-16*(y-.66+.15*x*x)**2))
   data.set([8+18*shade+(conductor?4:0),13+31*shade,21+39*shade-(conductor?8:0),255],4*i)
  }
  screen={width,height,data}
 }
 o.userData.lens=()=>screen
}

export function fitHighStop(o){
 const uv=o.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i))
 pane(o,'red',true)
}
