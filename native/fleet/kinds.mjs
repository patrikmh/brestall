// What the surface is made of. lift is how far it sits from the panel, open
// means that the opening is left empty, clear parts are drawn as glass and
// pane says that the edge should have a border.
const list=[
 ['paint',{}],['glass',{lift:-.0055,clear:true,pane:true}],['gloss',{lift:-.0025}],['plastic',{lift:.0055}],['rubber',{lift:.0008}],['chrome',{lift:.003}],
 ['alloy',{}],['dark',{}],['red',{lift:-.0012,pane:true}],['amber',{lift:-.0012,pane:true}],['lens',{lift:-.0012,clear:true,pane:true}],['mirror',{}],
 ['cloth',{}],['cabin',{}],['plate',{}],['guide',{}],['steel',{}],['white',{lift:-.0012,pane:true}],['open',{open:true}],['trim',{lift:-.004}],['bead',{}],['script',{}]]
export const kinds=[]
list.forEach(([name,v],id)=>{kinds[id]=kinds[name]={id,name,...v}})
