const sites=[
 ['FER',10,5,12,230],['FER · A',26,2,9,92],['FER · B',-18,0,6,104],['FER · C',-65,1,24,90],['FER · D',69,3,9,132],['FER · Parking',-10,46,2,120],
 ['Zrinjevac',552,-950,0,320],['Botanički vrt',39,-430,5,422],['Zagreb',0,0,20,3580],['Katedrala',650,-1510,58,208],['Dolac',466,-1468,10,142],['Crkva sv. Marka',190,-1713,30,125],['Kula Lotrščak',158,-1517,32,115],
 ['HNK',-93,-938,16,130],['Umjetnički paviljon',575,-678,16,116],['Glavni kolodvor',587,-410,12,242],
 ['Meštrovićev paviljon',1240,-997,10,110],['Lisinski',700,-1,14,140],['Esplanade',366,-473,15,114],['Westin',-401,-629,25,186],
 ['Cibonin toranj',-598,-241,47,146],['Zagrepčanka',-683,291,46,162],['HOTO toranj',-613,-86,32,130],['Eurotower',-102,225,42,190],['Strojarska',1411,-290,47,145],['ZagrebTower',2813,25,38,151],
 ['Savski most',-1348,1900,5,304],['Hendrixov most',-1174,1769,12,376],['Jadranski most',-1490,1967,10,368],['Most mladosti',2442,1811,9,374],['Most slobode',650,1302,10,410]
]
const el=id=>document.getElementById(id)
const place=el('place'),left=el('left'),right=el('right')
for(const [name] of sites)place.add(new Option(name,name))
for(const menu of [left,right])for(const name of ['Ručni model','OpenFreeMap','OpenFreeMap + FER','Boje','Ručni · Spoj'])menu.add(new Option(name,name))
const source=new URLSearchParams(location.search)
place.value=source.get('lokacija')||'FER'
if(place.selectedIndex<0)place.selectedIndex=0
left.selectedIndex=Number(source.get('a')||0)
right.selectedIndex=Number(source.get('b')||4)
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setClearColor(0x102733)
renderer.setScissorTest(true)
const oldCity=generate(true),oldFER=generate(false)
const osm=new T.Group()
const setPaint=terrain(T,osm);scene.add(osm)
const raw=generate(false,'raw'),styled=generate(false,'styled'),paintedFER=generate(false,'painted')
oldCity.rotation.y=osm.rotation.y=Math.PI/2-.07444
const improved=generate(false,'hybrid'),landmarks=new T.Group()
addModels(landmarks,generate)
osm.add(landmarks)
let yaw=.365,pitch=.65,zoom=1,queued=false,lastSize=""
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
function refresh(){
 if(queued)return
 queued=true
 requestAnimationFrame(render)
}
function render(){
 queued=false
 const W=canvas.clientWidth,H=canvas.clientHeight,vertical=innerWidth<=780
 const w=vertical?W:W/2,h=vertical?H/2:H
 const sizeKey=[W,H,devicePixelRatio].join()
 if(lastSize!==sizeKey){
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
  renderer.setSize(W,H,false)
  lastSize=sizeKey
 }
 const [,x,z,y,size]=sites[place.selectedIndex]
 const target=new T.Vector3(x,y,z)
 if(place.selectedIndex>5)target.applyAxisAngle(new T.Vector3(0,1,0),osm.rotation.y)
 const distance=size/(zoom*Math.min(1,w/h)*.57)
 camera.near=distance*.035
 camera.far=distance*5
 scene.fog.density=.27/distance
 camera.aspect=w/h
 camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(target)
 camera.lookAt(target)
 camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[9]=vertical?.095:.055
 for(const [i,mode] of [left.selectedIndex,right.selectedIndex].entries()){
  oldCity.visible=oldFER.visible=mode===0
  raw.visible=mode===1
  styled.visible=mode===2
  paintedFER.visible=mode===3
  improved.visible=landmarks.visible=mode===4
  if(mode)setPaint(mode>=3,mode===4)
  osm.visible=mode!==0
  const sx=vertical?0:i*w,sy=vertical?(1-i)*h:0
  renderer.setViewport(sx,sy,w,h);renderer.setScissor(sx,sy,w,h)
  renderer.render(scene,camera)
 }
}
function reset(){yaw=.365;pitch=.65;zoom=1;refresh()}
function save(){
 const params=new URLSearchParams({lokacija:place.value,a:left.selectedIndex,b:right.selectedIndex})
 history.replaceState(null,'','?'+params)
 refresh()
}
place.onchange=()=>{reset();save()}
left.onchange=right.onchange=save
el('over').onclick=()=>{pitch=1.5707;yaw=0;refresh()}
el('reset').onclick=reset
function scaleBy(r){zoom=clamp(zoom*r,.48,5);refresh()}
el('plus').onclick=()=>scaleBy(1.3)
el('minus').onclick=()=>scaleBy(1/1.3)
canvas.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.0015))}
const touches=new Map()
function spacing(){const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)}
canvas.onpointermove=e=>{
 const p=touches.get(e.pointerId)
 if(!p)return
 const gap=touches.size===2?spacing():0
 touches.set(e.pointerId,e)
 if(gap)return scaleBy(spacing()/gap)
 yaw-=(e.x-p.x)*.008
 pitch=clamp(pitch+(e.y-p.y)*.007,.14,1.5707)
 refresh()
}
canvas.onlostpointercapture=e=>touches.delete(e.pointerId)
addEventListener('resize',refresh)
T.DefaultLoadingManager.onLoad=refresh
refresh()
