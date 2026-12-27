import * as T from './three.module.js'
import {hazeGLSL,skyLightGLSL} from './daylight.js'
import {snowGLSL,carLightGLSL} from './snowfield.js'
import {atLake} from './bana.js'

// A gable window can be many metres above the ice. Trace the cottage in
// metres from its own sill instead of using the elevation of the village.
const cottage=atLake?`
  vec3 cottageRoom(vec3 q,float seed,float deep,bool loft){
   vec2 p=(pane-.5)*(loft?vec2(.80,.95):vec2(1.10,1.22));
   p.y+=loft?1.24:1.62;
   float roof=loft?2.16:2.68,side=loft?1.63:2.32;
   float back=deep/q.z,wall=(side-sign(q.x)*p.x)/max(.001,abs(q.x));
   float level=(q.y>0.?roof-p.y:p.y)/max(.001,abs(q.y)),t=min(back,min(wall,level));
   vec2 hit=p+t*q.xy;
   float pick=fract(seed*.317),lampX=(pick-.5)*1.44;
   vec3 tint=mix(vec3(.63,.28,.11),vec3(.84,.55,.31),pick);
   float height=hit.y/roof;
   vec3 c=tint*(.48+.38*height)*(wall<back?.67:1.);
   if(level<t+.001)c=tint*(q.y>0.?1.18:.27);
   else {
    // Painted panelling, a dado and the dark edge of the sideboard.
    float u=wall<back?t*q.z:hit.x;
    if(hit.y<.89)c*=.44+.05*cos(u*34.);
    if(abs(hit.y-.89)<.04)c*=.32;
    if(wall>=back){
     vec2 frame=vec2(hit.x+lampX,hit.y-1.52);
     if(abs(frame.x)<1.07&&hit.y<1.01)c=tint*(hit.y>.96?.49:.13);
     if(abs(frame.x)<.52&&abs(frame.y)<.34){
      c=vec3(.14,.059,.023);
      if(abs(frame.x)<.47&&abs(frame.y)<.29){
       c=tint*mix(vec3(.20,.25,.31),vec3(.88,.96,1.31),step(.055*cos(12.*frame.x+seed),frame.y));
      }
     }
    }
    c*=.64+.36*smoothstep(.0,.32,roof-hit.y);
   }
   // The cord and spun shade move in front of the room as you pass.
   float shade=(loft?1.15:1.68)/q.z;
   vec2 d=p+q.xy*shade-vec2(lampX,roof-.63);
   if(shade<t){
    if(abs(d.x)<.009&&d.y>.14)c*=.16;
    if(abs(d.x)<.204-.43*d.y&&abs(d.y)<.146)c=vec3(2.4,1.36,.52)*(1.-2.4*d.y)*(.9+.10*cos(d.x*119.));
    if(abs(d.x)<.27&&abs(d.y+.14)<.01)c=tint*.20;
    c+=vec3(.45,.19,.052)/(1.+12.*dot(d,d));
   }
   // Side curtains are close enough to mask the far wall at a grazing angle.
   float edge=abs(p.x+.09*q.x/q.z)/(loft?.40:.55);
   float draw=.77-.18*pick-.41*abs(pane.y-.34);
   float pleat=(.74+.18*cos(min(1.2,edge)*32.))*(1.-.56*smoothstep(draw,1.,edge));
   vec3 cloth=mix(vec3(.31,.059,.028),vec3(.94,.65,.36),step(.46,pick));
   return mix(c,cloth*pleat,smoothstep(draw,draw+.045,edge))*(.62+.59*eve);
  }
`:''

// Windows with a room behind them. The pixel follows its line of sight in
// through the glass and finds shelves, tills, ceiling lamps or parked cars,
// so everything shifts as you drive past although there is only a flat pane.
// kinds: 0 supermarket, 1 grill kitchen, 2 car showroom, 3 office, 4 furniture,
// 5 sportswear, 6 cottage, 7 loft
export function createRooms({scene,uniforms,textures,coarse}){
 const p=[],n=[],a=[],f=[],list=[]
 let blows=null
 const material=new T.ShaderMaterial({uniforms:{...uniforms,driftMap:{value:textures.drift},wearMap:{value:textures.wear}},defines:coarse?{COARSE:1}:{},
  vertexShader:`attribute vec4 room,blow;varying vec4 hit_;varying vec3 at,side;varying vec4 look;varying vec3 face;varying vec2 pane;attribute vec2 uv0;
  void main(){at=position;face=normal;side=normalize(cross(vec3(0.,1.,0.),normal));look=room;pane=uv0;hit_=blow;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 at,side,face;varying vec4 look,hit_;varying vec2 pane;
  uniform sampler2D driftMap,wearMap;uniform float day,skyGain,eve,fogDensity;uniform vec3 keyTint,shopTint;
  ${hazeGLSL}${skyLightGLSL}${snowGLSL}${carLightGLSL}
  float chance(float a,float b){return dice(ivec2(floor(vec2(a,b))),77u).x;}
  const vec3 packs[10]=vec3[10](vec3(.60,.045,.035),vec3(.80,.52,.05),vec3(.045,.13,.42),vec3(.80,.79,.74),vec3(.07,.27,.09),vec3(.27,.14,.065),vec3(.74,.25,.035),vec3(.10,.10,.115),vec3(.34,.55,.62),vec3(.46,.07,.17));
  const vec3 coats[6]=vec3[6](vec3(.035,.045,.08),vec3(.055,.05,.05),vec3(.20,.03,.035),vec3(.10,.11,.065),vec3(.33,.27,.20),vec3(.05,.12,.16));
  // Somebody in winter clothes. b is metres from the middle of the feet.
  // Alpha is zero beside the figure.
  vec4 person(vec2 b,float who){
   float x=abs(b.x),y=b.y,tall=.93+.12*fract(who*9.7);y/=tall;
   if(x>.36||y>1.80||y<0.)return vec4(0.);
   vec2 h=vec2(b.x,y-1.605)/vec2(.088,.118);
   float head=step(length(h),1.),cap=step(length((vec2(b.x,y)-vec2(0.,1.65))/vec2(.107,.118)),1.)*step(1.63+.02*sin(who*40.),y);
   float w=mix(.215,.175,smoothstep(.82,1.12,y))+.028*smoothstep(1.12,1.34,y);w*=sqrt(max(0.,1.-pow(max(0.,y-1.33)/.135,2.)));
   float coat=step(x,w)*step(.80,y)*step(y,1.465),neck=step(x,.05)*step(1.42,y)*step(y,1.53);
   float reach=.232+.045*(1.36-y),arm=step(abs(x-reach),.05-.012*(1.36-y))*step(.84,y)*step(y,1.37),leg=step(abs(x-.088-.02*(.8-y)),.072-.018*(.8-y))*step(y,.81);
   vec3 cloth=coats[int(fract(who*17.3)*5.99)],skin=mix(vec3(.46,.29,.21),vec3(.62,.43,.33),fract(who*5.3)),c=vec3(0.);float a=0.;
   if(leg>0.){c=mix(vec3(.03,.034,.05),vec3(.07,.075,.10),fract(who*3.1))*(1.1-.5*step(y,.09));a=1.;}
   if(arm>0.){c=y<.90?skin:cloth*.75;a=1.;}
   if(coat>0.){c=cloth*(1.15-.5*x/w)*(1.-.35*step(x,.012));a=1.;}
   if(neck>0.){c=mix(cloth*1.6,vec3(.45,.09,.07),step(.5,fract(who*23.)));a=1.;}
   if(head>0.){c=skin*(1.-.25*abs(h.x))*(y<1.50?.8:1.);a=1.;}
   if(cap>0.){c=fract(who*11.9)<.55?mix(vec3(.05,.03,.02),vec3(.30,.19,.09),fract(who*31.)):cloth*1.9;a=1.;}
   return vec4(c,a);
  }
  vec3 goods(vec2 u,float seed){
   // Packets, bottles and tins in rows of their own height.
   float row=floor(u.y/.36),y=fract(u.y/.36),w=.07+.10*chance(row,seed),slot=floor(u.x/w),x=fract(u.x/w);
   float kindOf=floor(slot/(3.+floor(5.*chance(row+9.,seed)))),k=chance(kindOf+row*31.,seed),tall=.5+.36*chance(kindOf+row*17.,seed+3.);
   vec3 c=packs[int(k*9.99)]*(.8+.4*chance(kindOf,row+seed));
   c=mix(c,vec3(.82,.80,.74),step(.74,chance(kindOf+row*5.,seed+8.)));
   float body=smoothstep(.02,.1,x)*(1.-smoothstep(.88,.98,x))*step(y,tall)*step(.06,y);
   float label=step(tall*.35,y)*step(y,tall*.7);
   c=mix(c,mix(vec3(.86,.84,.78),packs[int(fract(k*7.3)*9.99)],step(.5,fract(k*13.7))),label*step(.35,fract(k*5.1))*.8);
   vec3 shelf=mix(vec3(.05,.045,.04),vec3(.62,.6,.55),step(y,.06));
   shelf=mix(shelf,vec3(.95,.8,.2),step(y,.055)*step(.72,chance(floor(u.x/.31),row+seed)));
   return mix(shelf,c*(.65+.5*x),body);
  }
  ${cottage}
  // p on the glass, q pointing inwards along z. Returns linear light.
  vec3 inside(vec3 p,vec3 q,float kind,float seed,float deep,float roof){
   ${atLake?'if(kind>5.5)return cottageRoom(q,seed,deep,kind>6.5);':''}
   float t=deep/q.z;vec3 c=vec3(.0),hit=p+q*t;float lamp=1.;
   vec3 wall=kind<.5?vec3(.62,.58,.5):kind<1.5?vec3(.7,.7,.68):kind<2.5?vec3(.72,.74,.76):kind<3.5?vec3(.5,.48,.44):vec3(.66,.60,.52);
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
     float who=chance(id,seed+20.+float(k));vec4 man=person(vec2(x+.62-.3*who,h.y),who);
     if(who>(k==1?.46:.7)&&man.a>0.){t=s;hit=h;c=man.rgb;lamp=1.;}
    }
   }else if(kind<1.5){
    float s=1.6/q.z;vec3 h=p+q*s;
    if(s<t){
     if(h.y<1.12){t=s;c=vec3(.42,.43,.44)*(.7+.3*step(1.05,h.y));}
     else if(h.y>2.05&&h.y<2.62){t=s;float m=fract(h.x/.92);c=mix(vec3(.06),vec3(2.1,1.75,1.1)*(.5+.6*goods(vec2(h.x*1.4,h.y*1.2),seed)),step(.04,m)*step(m,.96));lamp=0.;}
     float who=chance(floor((h.x+seed)/3.1),seed);vec4 cook=person(vec2(mod(h.x+seed,3.1)-1.2,h.y),who);
     if(cook.a>0.&&h.y>1.12){t=s;c=h.y<1.44?vec3(.72,.71,.68)*(.8+.4*cook.r):cook.rgb;lamp=1.;}
    }
   }else if(kind<2.5){
    // Cars under spotlights on a polished floor.
    float zAt=2.7,s=zAt/q.z;vec3 h=p+q*s;float x=mod(h.x+seed,5.4)-2.7,id=floor((h.x+seed)/5.4);
    float hood=.93-.16*(1.-smoothstep(-2.05,-1.,x))-.05*smoothstep(1.4,2.05,x),roofLine=max(hood,.92+.54*sqrt(max(0.,1.-pow(abs(x-.28)/(x<.28?1.22:1.42),2.6))));
    float body=step(abs(x),2.05)*step(.22,h.y)*step(h.y,roofLine);
    vec2 w1=vec2(abs(x)-1.3,h.y-.32);float wheel=step(length(w1),.32);
    if(s<t&&max(body,wheel)>0.){
     t=s;vec3 k=packs[int(chance(id,6.)*9.99)];k=mix(k,vec3(dot(k,vec3(.4))),.5)*.8;
     float glassy=step(.93,h.y)*step(h.y,roofLine-.05)*step(.035,abs(x+.18))*step(abs(x-.18),1.32),shine=exp(-pow((h.y-.80)/.05,2.))*.5+exp(-pow((h.y-roofLine+.03)/.03,2.))*.7;
     c=wheel>0.?vec3(.035)+vec3(.34)*step(length(w1),.20)*(.6+.4*step(.5,fract(atan(w1.y,w1.x)*.8))):glassy>0.?vec3(.05,.06,.075)+.10*smoothstep(.9,1.4,h.y):k*(.35+.75*smoothstep(.25,.9,h.y))*(1.-.8*step(h.y,.30))+shine;
     c*=1.-.6*step(abs(abs(x)-.62),.006)*step(.3,h.y);lamp=1.;
    }
   }
   else if(kind>4.5){
    // Team Sportia. Two freestanding rails of quilted jackets. Their spacing
    // stays in world metres as the view slides across the glazing bars.
    c=mix(c,vec3(.62,.018,.028),step(2.15,hit.y)*step(hit.y,2.52));
    for(int k=0;k<2;k++){
     float zAt=1.38+2.35*float(k),s=zAt/q.z;
     if(s>=t)break;
     vec3 h=p+q*s;
     float u=h.x+.73*float(k),bay=mod(u,3.2)-1.6;
     if(abs(bay)>1.36)continue;
     float slot=floor(u/.64),x=abs(mod(u,.64)-.32),pick=chance(slot,k==0?4.:8.);
     float y=1.92-h.y;
     if(abs(y)<.024||abs(bay)>1.32&&y>0.){
      c=vec3(.28,.31,.34);t=s;break;
     }
     if(y<.19||y>1.08+.14*pick||x>.26-.15*(1.-smoothstep(.19,.34,y)))continue;
     vec3 cloth=coats[int(pick*5.99)];
     if(pick>.77)cloth=vec3(.74,.033,.026);
     if(pick<.2)cloth=vec3(.78,.63,.24);
     float baffle=sin(54.*y)*.12+.87,zip=1.-step(.009,x);
     c=cloth*baffle*(1.3-.46*y)*(.78+.3*smoothstep(.18,.22,x))+vec3(.38)*zip;
     if(y>.35&&y<.49&&x>.074&&x<.138)c=vec3(.91,.83,.68);
     t=s;lamp=1.;break;
    }
   }
   else if(kind>3.5){
    // Sofas and tables on the floor, shaded lamps above them.
    for(int k=0;k<3;k++){
     float s=(1.5+float(k)*2.4)/q.z;if(s>t)break;
     vec3 h=p+q*s;float at_=h.x+seed+float(k)*1.37,id=floor(at_/3.1),x=mod(at_,3.1)-1.55,pick=chance(id,seed+float(k)*7.),e=abs(x);
     vec3 cloth=mix(packs[int(fract(pick*9.1)*9.99)],vec3(.42,.38,.33),.45);
     float thing=0.;vec3 col=cloth;
     if(pick<.62){
      // A sofa: arms, back with cushions and short legs.
      float back_=step(e,1.02)*step(.12,h.y)*step(h.y,.86-.05*pow(e/1.02,6.)),seat=step(e,.98)*step(h.y,.45);
      thing=back_;col=cloth*(seat>0.?1.05:.72+.35*smoothstep(.45,.85,h.y))*(1.-.45*step(abs(e-.49),.008)*step(e,.86));if(e>.84)col=cloth*(h.y<.62?1.15:0.);if(e>.84&&h.y>.62)thing=0.;
      if(h.y<.12){thing=step(abs(e-.86),.03);col=vec3(.12,.08,.05);}
     }else{
      thing=step(e,.82)*step(abs(h.y-.72),.03)+step(abs(e-.7),.03)*step(h.y,.72)+step(abs(e-.02),.2)*step(h.y,.9-.0)*step(.74,h.y)*step(abs(h.y-.8),.09);col=vec3(.34,.21,.11);
     }
     vec2 shade=vec2(x-.1,h.y-2.12);float lamp_=step(abs(shade.y),.14)*step(abs(shade.x),.17+shade.y*-.35),cord=step(abs(shade.x),.008)*step(.14,shade.y);
     if(lamp_>0.&&fract(pick*5.7)<.8){t=s;hit=h;c=vec3(3.,2.1,1.15)*(.8+.4*step(shade.y,-.09));lamp=0.;break;}
     if(max(thing,cord)>0.){t=s;hit=h;c=thing>0.?col:vec3(.05);lamp=1.;break;}
    }
   }
   float fall=1./(1.+.0065*t*t);
   return c*(lamp>.5?vec3(1.,.93,.8)*1.05:vec3(1.))*fall;
  }
  // Broken glass: x is one where it has fallen out, y how much of a crack or an
  // edge there is, and z how the pieces that are left lean.
  vec3 broken(vec2 p,vec4 h,float pix){
   if(h.z<=0.)return vec3(0.);
   vec2 b=p-h.xy;float l=length(b),n=17.,a=(atan(b.y,b.x)/6.28318+.5)*n,i=floor(a),f=a-i;
   float s0=chance(i,h.w),s1=chance(mod(i+1.,n),h.w),far=h.z*mix(.62+.55*s0,.62+.55*s1,f)*(1.-.34*sin(3.14159*f)*chance(i,h.w+3.));
   float gone=1.-smoothstep(far-pix,far+pix,l),rim=(1.-smoothstep(.010,.034+pix,abs(l-far)))*step(far*.94,l);
   // Cracks run out from the hole, and rings between them.
   float bend=.16*sin(l*7.+i*2.3),line=min(abs(f-.5-bend)*6.28318*l/n,1.),reach=h.z*(1.5+1.7*chance(i,h.w+7.));
   float crack=(1.-smoothstep(.004,.010+pix,line))*step(l,reach);
   for(int k=0;k<3;k++){float r=h.z*(1.12+.42*float(k))*(.88+.24*chance(i,h.w+float(k)*5.));crack=max(crack,(1.-smoothstep(.003,.006+pix,abs(l-r-(f-.5)*.09)))*step(chance(i,float(k)+h.w),.62)*step(l,reach));}
   // Next to the hole the glass is crushed white, in small pieces.
   vec2 g=p*23.;float bit=chance(floor(g.x+.7*sin(g.y)),floor(g.y+.7*sin(g.x*1.3))+h.w),craze=(1.-smoothstep(far*1.02,far*1.02+h.z*.55,l))*(.30+.55*bit);
   return vec3(gone,max(max(rim*1.25,crack*.9),craze)*(1.-gone),(chance(i,h.w+11.)-.5)*step(l,reach)*(1.-gone));
  }
  void main(){
   vec3 toEye=cameraPosition-at,v_=normalize(toEye);float d=length(toEye),facing=max(.03,dot(v_,face));
   vec3 q=vec3(-dot(v_,side),-v_.y,facing);
   float kind=floor(look.x+.5),seed=look.y,deep=look.z,level=look.w;
   vec3 c=inside(vec3(dot(at,side),at.y,0.),q,kind,seed,deep,(kind<.5||kind>4.5)?3.75:kind<2.5?3.1:2.9)*level,bare=c;
   // A film of condensation low down and frost flowers from the frame.
   vec4 f=texture2D(driftMap,vec2(dot(at,side),at.y)*.43);float rim=min(min(pane.x,1.-pane.x)*1.6,min(pane.y,(1.-pane.y)*1.4));
   float rime=clamp((1.-smoothstep(.0,.30,rim+f.b*.18))*smoothstep(.28,.66,f.b+f.a*.4)*.9+.05*f.b,0.,.92);
   vec3 out_=skyLight(face)*skyGain;
   c=mix(c,vec3(.8,.85,.9)*(out_*.55+dot(c,vec3(.33))*.55+headlamps(at,face,.1,day)*.5),rime);
   vec3 smashed=broken(vec2(dot(at,side),at.y),hit_,length(fwidth(at))*.6);
   vec3 r=reflect(-v_,normalize(face+side*smashed.z*.35+vec3(0.,smashed.z*.2,0.)));r.xz+=(texture2D(driftMap,at.xy*.09).xy-.5).x*.03;
   float fres=.045+.95*pow(1.-facing,5.);
   vec3 world=mix(hazeAt(r)*.9,skyLight(normalize(r+vec3(0.,.3,0.)))*skyGain*1.1,smoothstep(0.,.35,r.y));
   if(r.y<0.)world=skyLight(vec3(0.,1.,0.))*skyGain*.72+shopTint*.18;
   world*=1.-.35*step(.45,fract(at.x*.13+r.x*2.))*(1.-smoothstep(.02,.12,abs(r.y)));
   c=c*(1.-fres)*.92+world*fres;
   c=mix(c,vec3(.72,.80,.82)*(out_*.8+dot(bare,vec3(.33))*.9+headlamps(at,face,.3,day)*.6),min(1.,smashed.y*.85));c=mix(c,bare,smashed.x);
   float fog=d*fogDensity;
   gl_FragColor=vec4(mix(c,hazeAt(-toEye),1.-exp(-fog*fog)),1.);
  }`})
 // Middle, size and heading of a pane. level is how brightly it is lit.
 function pane(x,y,z,w,h,ry,kind,{seed=x*.37+z*.11,deep=15,level=1}={}){
  const s=Math.sin(ry),c=Math.cos(ry),k=p.length/3
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x+c*i*w/2,y+j*h/2,z-s*i*w/2);n.push(s,0,c);a.push(kind,Math.abs(seed)%97,deep,level,(i+1)/2,(j+1)/2)}
  f.push(k,k+1,k+2,k,k+2,k+3);list.push({k,x,y,z,w,h,nx:s,nz:c,r:0})
 }
 function flush(){
  const g=new T.BufferGeometry,data=new T.InterleavedBuffer(new Float32Array(a),6)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setAttribute('room',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('uv0',new T.InterleavedBufferAttribute(data,2,4));g.setIndex(f)
  blows=new T.BufferAttribute(new Float32Array(p.length/3*4),4);g.setAttribute('blow',blows)
  const m=new T.Mesh(g,material);m.userData.noBatch=true;m.matrixAutoUpdate=false;m.layers.enable(3);scene.add(m);return m
 }
 // Something goes through the glass at a place, coming in along dx, dz. Gives
 // back the windows that broke. big: the radius of the hole.
 const write=o=>{for(let i=0;i<4;i++)blows.array.set(o.r?[o.u,o.v,o.r,o.seed]:[0,0,0,0],(o.k+i)*4);blows.addUpdateRange(o.k*4,16);blows.needsUpdate=true}
 function smash(x,y,z,dx,dz,big,wide=.8){
  const out=[]
  for(const o of list){
   const face=-(dx*o.nx+dz*o.nz),ex=x-o.x,ez=z-o.z;if(face<.6||Math.abs(ex*o.nx+ez*o.nz)>1.5)continue
   // side points the same way as in the shader: up times the normal.
   const sx=o.nz,sz=-o.nx,along=ex*sx+ez*sz;if(Math.abs(along)>o.w/2+wide||y<o.y-o.h/2-.5||y>o.y+o.h/2+.5)continue
   const u=Math.max(-o.w/2+.1,Math.min(o.w/2-.1,along)),v=Math.max(o.y-o.h/2+.1,Math.min(o.y+o.h/2-.1,y));if(big<=o.r*1.02)continue
   if(!o.r){o.u=(o.x+sx*u)*sx+(o.z+sz*u)*sz;o.v=v;o.seed=Math.floor(Math.random()*90)}
   o.r=Math.max(big,Math.min(2.4,o.r+big*.35));write(o);out.push({x:o.x+sx*u,y:v,z:o.z+sz*u,nx:o.nx,nz:o.nz,r:o.r,low:o.y-o.h/2})
  }
  return out
 }
 const mend=()=>{for(const o of list)if(o.r){o.r=0;write(o)}}
 return {pane,flush,smash,mend,list}
}
