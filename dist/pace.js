// Decides how many points the world is drawn with, so that the picture is never
// slower than thirty times a second. The level goes from FLOOR to one, along
// each side of the picture. Close to the car in the menu costs more than out on
// the track, so the two have a level each, and each track keeps its own until
// the next time.
export const FLOOR=.5
// This much of the time of a picture is the same no matter how many points.
const FIXED=.25,WANTED=.0285,LATE=.0345,UP=1.12
const after=(t,grow)=>t*(FIXED+(1-FIXED)*grow*grow)
const sound=v=>v>=FLOOR&&v<=1?v:1
export function makePace({saved,keep}={}){
 const scene=v=>({level:sound(v),from:1,before:0,vain:0,calm:0,patience:4,raised:0,rest:0})
 const drive=scene(saved?.drive),show=scene(saved?.show)
 let now=drive,skip=0,total=0;const times=[]
 const clear=()=>{times.length=total=0}
 const set=(s,v)=>{s.level=v>.97?1:Math.max(FLOOR,Math.round(v*100)/100);s.calm=0;skip=3;clear();keep?.({drive:drive.level,show:show.level})}
 // dt: seconds since the picture before. busy: the lamps are still working out
 // their shadows, which takes a part of every picture for a while.
 function frame(dt,driving,busy=false){
  const s=driving?drive:show
  if(s!==now){now=s;skip=3;clear()}
  // A pause is not a slow picture, and neither is the one that made new buffers.
  if(!(dt>0)||dt>.5){clear();return}
  if(skip>0){skip--;return}
  times.push(dt);total+=dt;s.rest-=dt;s.raised-=dt
  if(times.length<12||total<.6)return
  // A single hitch says nothing about the rest, so the slowest fifth is left out.
  times.sort((a,b)=>a-b)
  const n=Math.ceil(times.length*.8),span=total;let t=0;for(let i=0;i<n;i++)t+=times[i]/n
  const even=times[n-1]-times[times.length>>3]<.003
  clear()
  if(t>(busy?.042:LATE)){
   s.calm=0
   // It was the raise that was too much. Wait longer before the next one.
   if(s.raised>0){s.raised=0;s.patience=Math.min(60,s.patience*2);s.before=0;set(s,s.level/UP);return}
   if(s.rest>0)return
   if(s.before&&t>s.before*.96){
    // Fewer points did not help, twice. Something else holds the picture back,
    // and it may as well be sharp.
    if(++s.vain>=2){s.before=s.vain=0;s.rest=30;set(s,s.from);return}
   }else{s.vain=0;s.from=s.level}
   if(s.level<=FLOOR)return
   s.before=t
   const less=Math.sqrt(Math.max(.58,Math.min(.9,(WANTED-FIXED*t)/((1-FIXED)*t))))
   set(s,s.level*less);return
  }
  s.before=s.vain=0
  if(s.level>=1||busy)return
  // Thirty even pictures a second may be all that the screen shows, as when the
  // phone saves its battery. Then there is no telling but by trying.
  const room=after(t,UP)<.0275,held=even&&Math.abs(t-1/30)<.0013
  s.calm=room?s.calm+span:held?s.calm+span/6:0
  if(s.calm>=s.patience){s.raised=8;set(s,s.level*UP)}
 }
 return {frame,get level(){return now.level},levels:{drive,show}}
}
