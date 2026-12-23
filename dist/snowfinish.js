// Marks made by traffic before the most recent snowfall. A packed mask:
// r = old tracks, g = compacted snow, b = pushed up snow on their edges.
// One texel on this map covers 6.25 cm. Fine breakup is shaded in world space.
export function previousTraffic(c){
 let seed=145721
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 c.save()
 c.setTransform(16,0,0,-16,1024,1024)
 c.globalCompositeOperation='lighter'
 c.lineCap=c.lineJoin='round'
 function trace(x,y,ax,ay,bx,by,X,Y,amount){
  // Offset each trail along the local normal, including on tight turns.
  const path=[]
  for(let j=0;j<=138;j++){
   const t=j/138,k=1-t,P=t*t*t,Q=k*k*k
   const u=Q*x+3*t*k*k*ax+3*t*t*k*bx+P*X,v=Q*y+3*t*k*k*ay+3*t*t*k*by+P*Y
   const dx=k*k*(ax-x)+2*k*t*(bx-ax)+t*t*(X-bx)
   const dy=k*k*(ay-y)+2*k*t*(by-ay)+t*t*(Y-by)
   const len=Math.max(.001,Math.hypot(dx,dy))
   path.push([u,v,dy/len,-dx/len])
  }
  for(const s of [-1,1]){
   function wheel(offset,w,a,color){
    c.globalAlpha=amount*a
    c.strokeStyle=color;c.lineWidth=w
    c.beginPath()
    for(const [u,v,dx,dy] of path)c.lineTo(u+dx*(s*.76+offset),v+dy*(s*.76+offset))
    c.stroke()
   }
   wheel(0,.72,.093,'#00ff00');wheel(0,.35,.27,'#00ff00')
   wheel(0,.181,.49,'#00ff00')
   for(const d of [-1,1]){
    wheel(.068*d,.04,.34,'#00ff00')
    wheel(.183*d,.116,.42,'#0000ff')
    wheel(.204*d,.042,.32,'#0000ff')
   }
  }
 }
 for(const p of [
  [-64,9,-30,3,18,14,64,2,.64],
  [-64,6,-13,4,36,13,64,1,.28],
  [27,64,22,32,28,5,4,-32,.5],
  [43,64,10,26,-32,23,-60,-5,.56],
  [31,-64,21,-40,15,-18,8,2,.41],
  [8,2,2,14,-4,23,-25,26,.41],
  [64,-11,32,-5,12,-36,-13,-6,.43],
  [-57,-64,-38,-19,10,-10,32,-18,.41],
  [-18,-64,-27,-32,-11,2,-52,64,.61],
  [18,-64,34,-23,-21,16,30,36,.57],
  [-64,-43,-37,-43,32,-38,64,-45,.63],
  [-64,-46,-22,-48,32,-40,64,-45,.38]
 ])trace(...p)
 // Snow mixed by boots in front of each trolley station, interrupted by
 // narrower, paired caster tracks. UVs are flipped once by CanvasTexture.
 for(const x of [-35,4]){
  for(let k=0;k<4;k++){
   let start=x+rand()*2-1,drift=(rand()-.5)*.81
   for(let j=0;j<20;j++){
    const u=start+.115*(j%2?1:-1)+drift*j*.5,v=-54+j*.58+rand()*.19
    c.save();c.translate(u,v);c.rotate(-drift+(j%2?.13:-.13))
    c.fillStyle='#00ff00';c.globalAlpha=.43+rand()*.4;c.fillRect(-.065,-.14,.136,.29)
    c.fillStyle='#0000ff';c.globalAlpha=.45;c.fillRect(-.074,.167,.16,.09)
    c.restore()
   }
  }
  for(const d of [-1,1]){
   c.lineWidth=.059;c.globalAlpha=.57;c.strokeStyle='#00ff00';c.beginPath()
   c.moveTo(x+.24*d,-54);c.quadraticCurveTo(x+.24*d,-51,x+6,-46+.24*d);c.stroke()
  }
 }
 c.restore()
}

export const windCrust=`
 // Roughness, broken edges and ridges are attached to the physical snow
 // coverage. Slopes bend both moonlight and the near headlight footprint.
 vec3 displaced=texture2D(firn,cut*.111+vec2(.093,.269)).rgb-.5;
 vec3 broken=texture2D(firn,vec2(p.x*.031+p.y*.014,p.y*.072-p.x*.036)).rgb-.5;
 float crumbs=displaced.b*.71+broken.b*.61;
 vec2 tilt=mat2(.8,-.6,.6,.8)*displaced.rg+broken.rg*.58;
 float rolled=smoothstep(.03,.85,travel.g+travel.r*.41);
 float driftEdge=travel.b*smoothstep(-.36,.25,crumbs+.12);
 float raised=smoothstep(.027,.134,depth);
 float schist=grit*.53+flakes*.39+crumbs*.41;
 float gritBreak=(grit-.38)*.31+crumbs*.52+(gritField-.48)*.26;
 float fresh=smoothstep(.28,.65,n+gritBreak*.47+f*.15+.034);
 float litter=smoothstep(-.23,.29,gritBreak+.14);
 s=max(.79*fresh+.19*s,.97*smoothstep(.008,.061,depth+gritBreak*.016));
 s=clamp(s-rolled*(.42+.2*litter)*(1.-.86*raised)+driftEdge*.29,.0,1.);
 normal+=tilt*mix(.068,.27,s);
`

export const snowRelief=`
 float occlusion=clamp(lee*.92,0.,.133);
 float shoulder=abs(slope.x)+abs(slope.y);
 vec2 lightAxis=mix(vec2(-.76,-.55),raySun.xz,day);
 vec2 bedNormal=tilt*.23+normal*.38;
 // A broad wrapped diffuse term, leaving reflected sky on the lee side.
 float band=clamp(-dot(lightAxis,slope),-.41,.42);
 float debris=clamp(.24+1.35*crumbs,0.,1.);
 float blown=(.47+.53*s)*(.41+.59*focus);
 float relief=dot(bedNormal,lightAxis)*(.46+.58*day*(1.-cloudCover));
 float chipShade=clamp(relief+crumbs*.39+broken.b*.09,-.22,.192);
 c*=1.-occlusion-.036*rise+.48*band*s;
 c+=vec3(.118,.14,.164)*max(0.,-band)*s;
 c+=blown*(chipShade+dot(tilt,vec2(-.048,.039)))*(.61+rise*.33+driftEdge*.43);
 c+=vec3(.082,.091,.11)*driftEdge*(1.-rise)*(.84+.86*crumbs);
 c-=rolled*vec3(.108,.113,.11)*(.73+.34*schist)*(1.-rise*.82);
 c+=.038*debris*debris*(.52+s);
 c+=s*rise*(crust-.64)*.126;
`

