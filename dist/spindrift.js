import * as T from './three.module.js'

// One instanced draw for heat plumes rising above the refrigeration
// units and ribbons of blowing snow. No framebuffer copy or CPU emitters.
export function windSheets(scene,climate,clock,firn,field,coarse){
 const seeds=[]
 let state=3451
 function random(){return (state=(1664525*state+1013904223)>>>0)/4294967296}
 for(const x of [-55,-52,-12,11,13,21]){
  for(let k=0;k<8;k++)seeds.push(x,-77.54,(k+random()*.81)/8,1+random())
 }
 for(let i=0;i<(coarse?80:120);i++){
  const x=i<12?random()*50-12:random()*175-87,z=i<12?random()*48-32:random()*155-65
  seeds.push(x,z,random(),random()*.96)
 }
 const plane=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=plane.index;geo.setAttribute('position',plane.attributes.position)
 geo.setAttribute('germ',new T.InstancedBufferAttribute(new Float32Array(seeds),4))
 geo.instanceCount=seeds.length/4
 const mat=new T.ShaderMaterial({
  uniforms:{...climate,seconds:clock,noiseMap:{value:firn},field:{value:field}},
  transparent:true,depthTest:true,depthWrite:false,
  vertexShader:`
   uniform sampler2D field;
   uniform float seconds,day,night,storm,cloudCover;
   attribute vec4 germ;
   varying vec4 mist;
   varying vec2 uv0,flow;
   void main(){
    float heat=step(1.,germ.w);
    float r=fract(germ.w),t=fract(germ.z+seconds*mix(.095+storm*.113,.134+r*.027,heat));
    float wind=.81+2.6*storm;
    float a=t*t;
    vec2 p=germ.xy;
    float y;
    vec2 size;
    float alpha;
    if(heat>.5){
     p.x+=t*(.48+r*.24)+a*(wind*9.+r*5.)+.63*t*sin(t*8.+r*9.);
     p.y+=t*(3.*r-1.6)+.4*sin(t*7.);
     y=9.11+5.73*t+(r-.5)*t;
     size=vec2(1.14+t*(4.81+r*3.25),1.31+4.*t);
     alpha=.205*(1.-t)*(1.-t*.62);
    }else{
     p.x+=(t-.5)*(16.+14.*r);
     p.y+=t*(1.+r)*2.1;
     y=.09+.714*texture2D(field,(p*4.+vec2(384.5,320.5))/vec2(768.,928.)).r+t*.24;
     size=vec2(7.5+r*9.,.29+.48*r+.39*storm);
     alpha=(.049+.167*storm)*smoothstep(.41,.57,cloudCover);
    }
    vec4 mv=viewMatrix*vec4(p.x,y,p.y,1.);
    float d=-mv.z;
    float close=smoothstep(3.,13.,d);
    float fade=smoothstep(.0,.115,t)*(1.-smoothstep(.64,1.,t));
    float farAway=1.-smoothstep(heat>.5?90.:49.,heat>.5?154.:81.,d);
    vec2 pole=p-vec2(58.*clamp(round(p.x/58.),-1.,1.),p.y>0.?34.:-34.);
    float glow=exp(-dot(pole,pole)*.0061);
    vec3 col=mix(vec3(.39,.514,.764),vec3(.118,.18,.29),night);
    col=mix(col,vec3(.85,.913,1.),day);
    col+=(1.-day)*glow*vec3(.74,.276,.061);
    col+=.059*heat;
    mist=vec4(col,alpha*fade*close*farAway);
    mv.xy+=position.xy*size;
    gl_Position=projectionMatrix*mv;
    if(mist.a<.0005)gl_Position=vec4(0.,2.,0.,1.);
    uv0=position.xy;flow=vec2(r+t*.135,germ.z-t*.156);
   }`,
  fragmentShader:`
   uniform sampler2D noiseMap;
   varying vec2 uv0,flow;
   varying vec4 mist;
   void main(){
    float v=texture2D(noiseMap,flow+uv0*.329).b;
    float w=texture2D(noiseMap,flow*.738+uv0*.115).b;
    float shape=max(0.,1.-4.*dot(uv0,uv0));
    float density=shape*shape*smoothstep(.165,.686,.41*v+.59*w);
    gl_FragColor=vec4(mist.rgb,mist.a*density);
   }`
 })
 const clouds=new T.Mesh(geo,mat)
 clouds.frustumCulled=false;clouds.layers.set(1);clouds.renderOrder=3
 scene.add(clouds)
}
