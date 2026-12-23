import * as T from './three.module.js'
import {hazeGLSL,skyLightGLSL} from './daylight.js'
import {snowGLSL,carLightGLSL} from './snowfield.js'

// Windows with a room behind them. The pixel follows its line of sight in
// through the glass and finds shelves, tills, ceiling lamps or parked cars,
// so everything shifts as you drive past although there is only a flat pane.
// kinds: 0 supermarket, 1 grill kitchen, 2 car showroom, 3 office, 4 porch
export function createRooms({scene,uniforms,textures,coarse}){
 const p=[],n=[],a=[],f=[]
 const material=new T.ShaderMaterial({uniforms:{...uniforms,driftMap:{value:textures.drift},wearMap:{value:textures.wear}},defines:coarse?{COARSE:1}:{},
  vertexShader:`attribute vec4 room;varying vec3 at,side;varying vec4 look;varying vec3 face;varying vec2 pane;attribute vec2 uv0;
  void main(){at=position;face=normal;side=normalize(cross(vec3(0.,1.,0.),normal));look=room;pane=uv0;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 at,side,face;varying vec4 look;varying vec2 pane;
  uniform sampler2D driftMap,wearMap;uniform float day,skyGain,eve,fogDensity;uniform vec3 keyTint,shopTint;
  ${hazeGLSL}${skyLightGLSL}${snowGLSL}${carLightGLSL}
  float chance(float a,float b){return dice(ivec2(floor(vec2(a,b))),77u).x;}
  vec3 goods(vec2 u,float seed){
   // Packets, bottles and tins in rows of their own height.
   float row=floor(u.y/.36),y=fract(u.y/.36),w=.07+.10*chance(row,seed),slot=floor(u.x/w),x=fract(u.x/w);
   float kindOf=floor(slot/(3.+floor(5.*chance(row+9.,seed)))),k=chance(kindOf+row*31.,seed),tall=.5+.36*chance(kindOf+row*17.,seed+3.);
   vec3 c=.55+.45*cos(6.2832*(k+vec3(.02,.36,.63)));c=mix(c,vec3(dot(c,vec3(.33))),.28);
   c=mix(c,vec3(.9,.88,.8),step(.78,chance(kindOf+row*5.,seed+8.)));
   float body=smoothstep(.02,.1,x)*(1.-smoothstep(.88,.98,x))*step(y,tall)*step(.06,y);
   float label=step(tall*.35,y)*step(y,tall*.7);
   c=mix(c,vec3(.94,.92,.86),label*step(.45,k)*.75);
   vec3 shelf=mix(vec3(.05,.045,.04),vec3(.62,.6,.55),step(y,.06));
   shelf=mix(shelf,vec3(.95,.8,.2),step(y,.055)*step(.72,chance(floor(u.x/.31),row+seed)));
   return mix(shelf,c*(.65+.5*x),body);
  }
  // p on the glass, q pointing inwards along z. Returns linear light.
  vec3 inside(vec3 p,vec3 q,float kind,float seed,float deep,float roof){
   float t=deep/q.z;vec3 c=vec3(.0),hit=p+q*t;float lamp=1.;
   vec3 wall=kind<.5?vec3(.62,.58,.5):kind<1.5?vec3(.7,.7,.68):kind<2.5?vec3(.72,.74,.76):vec3(.5,.48,.44);
   c=wall*(.4+.4*hit.y/roof);
   if(kind<.5){
    c=mix(c,goods(vec2(hit.x,hit.y),seed+40.)*.8,step(hit.y,2.3));
    c=mix(c,vec3(.75,.2,.08),step(2.5,hit.y)*step(hit.y,3.05)*step(.3,chance(floor(hit.x/5.),2.)));
   }
   float up=q.y>0.?(roof-p.y)/q.y:(.06-p.y)/q.y;
   if(up>0.&&up<t){
    t=up;hit=p+q*t;
    if(q.y>0.){
     // Rows of tubes under a pale ceiling, brightest seen from below.
     float line=kind<.5?abs(fract(hit.z/2.6)-.5)*2.6:abs(fract(hit.x/2.2)-.5)*2.2;
     float gapAt=kind<.5?abs(fract(hit.x/1.55)-.5):abs(fract(hit.z/1.4)-.5);
     float tube=(1.-smoothstep(.05,.085,line))*(1.-smoothstep(.44,.47,gapAt));
     c=vec3(.42,.41,.38)*(.5+.5*exp(-line*2.))+tube*vec3(7.,6.3,5.1);lamp=0.;
    }else{
     float tile=max(smoothstep(.485,.497,abs(fract(hit.x/.6)-.5)),smoothstep(.485,.497,abs(fract(hit.z/.6)-.5)));
     c=vec3(.46,.44,.4)*(1.-.18*tile);
     float line=abs(fract(hit.z/2.6)-.5)*2.6;
     c+=vec3(.95,.85,.68)*exp(-line*line*5.)*pow(1.-abs(q.y),3.)*.85;
     if(kind>1.5&&kind<2.5)c=vec3(.55,.56,.58)*(1.-.12*tile)+vec3(.5)*exp(-pow(abs(fract(hit.x/2.2)-.5)*2.2,2.)*4.);
    }
   }
   if(kind<.5){
    // Aisles run away from the window behind a line of tills.
    for(int i=0;i<${coarse?3:5};i++){
     float cellAt=floor(p.x/3.3)+(q.x>0.?float(i)+1.:-float(i)),x=cellAt*3.3+(q.x>0.?-.42:.42);
     if(abs(q.x)<.001)break;
     float s=(x-p.x)/q.x;if(s<=0.||s>t)continue;
     vec3 h=p+q*s;
     if(h.z>4.6&&h.z<deep-1.6&&h.y<2.15){t=s;hit=h;c=goods(vec2(h.z,h.y),cellAt+seed)*(.75+.25*h.y);lamp=1.;break;}
    }
    for(int k=0;k<2;k++){
     // Gable ends with this week's offers, then the tills.
     float zAt=k==0?4.6:2.1,s=zAt/q.z;if(s>t)continue;
     vec3 h=p+q*s;float x=mod(h.x+1.65,3.3)-1.65,id=floor((h.x+1.65)/3.3);
     if(k==0&&abs(x)<.44&&h.y<2.15){t=s;hit=h;c=goods(h.xy*vec2(1.,1.)+id,id+seed+11.);if(h.y>1.75)c=vec3(.95,.72,.1);lamp=1.;}
     if(k==1&&abs(x-.4)<.62&&h.y<1.02){t=s;hit=h;c=mix(vec3(.12,.17,.3),vec3(.6,.6,.58),step(.86,h.y));lamp=1.;}
     if(k==1&&abs(x-.75)<.09&&h.y<2.3&&h.y>1.02){t=s;hit=h;c=h.y>2.02?vec3(1.6,1.5,1.1):vec3(.2);lamp=h.y>2.02?0.:1.;}
     // Somebody waits here and there.
     float who=chance(id,seed+20.+float(k));vec2 b=vec2(x+.55-.2*who,h.y);
     float man=step(length((b-vec2(0.,1.62))*vec2(1.,.8)),.115)+step(abs(b.x),.23-.05*abs(b.y-1.1))*step(b.y,1.48)*step(.05,b.y);
     if(k==1&&who>.52&&man>0.){t=s;hit=h;c=b.y>1.5?vec3(.42,.27,.2):b.y>.82?.12+.4*vec3(chance(id,3.),chance(id,4.),chance(id,5.)):vec3(.05,.055,.075);lamp=1.;}
    }
   }else if(kind<1.5){
    float s=1.6/q.z;vec3 h=p+q*s;
    if(s<t){
     if(h.y<1.12){t=s;c=vec3(.42,.43,.44)*(.7+.3*step(1.05,h.y));}
     else if(h.y>2.05&&h.y<2.62){t=s;float m=fract(h.x/.92);c=mix(vec3(.06),vec3(2.1,1.75,1.1)*(.5+.6*goods(vec2(h.x*1.4,h.y*1.2),seed)),step(.04,m)*step(m,.96));lamp=0.;}
     vec2 b=vec2(mod(h.x+seed,3.1)-1.2,h.y);
     float cook=step(length(b-vec2(0.,1.62)),.115)+step(abs(b.x),.22)*step(b.y,1.48);
     if(cook>0.&&h.y>1.12){t=s;c=b.y>1.5?vec3(.45,.3,.22):vec3(.75,.74,.72);lamp=1.;}
    }
   }else if(kind<2.5){
    // Cars under spotlights on a polished floor.
    float zAt=2.7,s=zAt/q.z;vec3 h=p+q*s;float x=mod(h.x+seed,5.4)-2.7,id=floor((h.x+seed)/5.4);
    float roofLine=x<-1.1?mix(.86,.72,(-1.1-x)/.95):x<-.35?mix(1.42,.9,(-.35-x)/.75):x<.8?1.44:mix(1.4,.95,(x-.8)/1.15);
    float body=step(abs(x),2.05)*step(.22,h.y)*step(h.y,roofLine);
    vec2 w1=vec2(abs(x)-1.3,h.y-.32);float wheel=step(length(w1),.32);
    if(s<t&&max(body,wheel)>0.){
     t=s;vec3 k=.25+.6*vec3(chance(id,1.),chance(id,2.),chance(id,6.));k=mix(k,vec3(dot(k,vec3(.33))),.55);
     c=wheel>0.?vec3(.05)+.3*step(length(w1),.19):h.y>.92?vec3(.05,.06,.075):k*(.5+.9*smoothstep(.25,.9,h.y));lamp=1.;
    }
   }
   float fall=1./(1.+.0065*t*t);
   return c*(lamp>.5?vec3(1.,.93,.8)*1.05:vec3(1.))*fall;
  }
  void main(){
   vec3 toEye=cameraPosition-at,v_=normalize(toEye);float d=length(toEye),facing=max(.03,dot(v_,face));
   vec3 q=vec3(-dot(v_,side),-v_.y,facing);
   float kind=floor(look.x+.5),seed=look.y,deep=look.z,level=look.w;
   vec3 c=inside(vec3(dot(at,side),at.y,0.),q,kind,seed,deep,kind<.5?3.75:kind<2.5?3.1:2.9)*level;
   // A film of condensation low down and frost flowers from the frame.
   vec4 f=texture2D(driftMap,vec2(dot(at,side),at.y)*.43);float rim=min(min(pane.x,1.-pane.x)*1.6,min(pane.y,(1.-pane.y)*1.4));
   float rime=clamp((1.-smoothstep(.0,.30,rim+f.b*.18))*smoothstep(.28,.66,f.b+f.a*.4)*.9+.05*f.b,0.,.92);
   vec3 out_=skyLight(face)*skyGain;
   c=mix(c,vec3(.8,.85,.9)*(out_*.55+dot(c,vec3(.33))*.55+headlamps(at,face,.1,day)*.5),rime);
   vec3 r=reflect(-v_,face);r.xz+=(texture2D(driftMap,at.xy*.09).xy-.5).x*.03;
   float fres=.045+.95*pow(1.-facing,5.);
   vec3 world=mix(hazeAt(r)*.9,skyLight(normalize(r+vec3(0.,.3,0.)))*skyGain*1.1,smoothstep(0.,.35,r.y));
   if(r.y<0.)world=skyLight(vec3(0.,1.,0.))*skyGain*.72+shopTint*.18;
   world*=1.-.35*step(.45,fract(at.x*.13+r.x*2.))*(1.-smoothstep(.02,.12,abs(r.y)));
   c=c*(1.-fres)*.92+world*fres;
   float fog=d*fogDensity;
   gl_FragColor=vec4(mix(c,hazeAt(-toEye),1.-exp(-fog*fog)),1.);
  }`})
 // Middle, size and heading of a pane. level is how brightly it is lit.
 function pane(x,y,z,w,h,ry,kind,{seed=x*.37+z*.11,deep=15,level=1}={}){
  const s=Math.sin(ry),c=Math.cos(ry),k=p.length/3
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x+c*i*w/2,y+j*h/2,z-s*i*w/2);n.push(s,0,c);a.push(kind,Math.abs(seed)%97,deep,level,(i+1)/2,(j+1)/2)}
  f.push(k,k+1,k+2,k,k+2,k+3)
 }
 function flush(){
  const g=new T.BufferGeometry,data=new T.InterleavedBuffer(new Float32Array(a),6)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setAttribute('room',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('uv0',new T.InterleavedBufferAttribute(data,2,4));g.setIndex(f)
  const m=new T.Mesh(g,material);m.userData.noBatch=true;m.matrixAutoUpdate=false;m.layers.enable(3);scene.add(m);return m
 }
 return {pane,flush}
}
