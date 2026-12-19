import * as T from 'three'

const names={
 cathedral:'Zagrebačka katedrala',dolac:'Tržnica Dolac',mark:'Crkva sv. Marka',
 lotrscak:'Kula Lotrščak',hnk:'Hrvatsko narodno kazalište',pavilion:'Umjetnički paviljon',
 station:'Glavni kolodvor',mestrovic:'Meštrovićev paviljon',lisinski:'Koncertna dvorana Vatroslava Lisinskog',
 esplanade:'Hotel Esplanade',westin:'Hotel Westin',cibona:'Toranj Cibona',
 zagrep:'Zagrepčanka',hoto:'HOTO toranj',strojar:'Strojarska',zgtower:'Zagreb Tower',
 twin:'Eurotower',savski:'Savski most',hendrix:'Hendrixov most',jadran:'Jadranski most',
 mladost:'Most mladosti',sloboda:'Most slobode'
}

export function landmarkPicker(town,fer){
 const ray=new T.Raycaster()
 const targets=[]
 for(const root of [town,fer]){
  root.updateMatrixWorld(true)
  for(const object of root.children){
   const label=object.userData.campusLabel||names[object.userData.landmark]
   if(!label)continue
   const bounds=new T.Box3().setFromObject(object)
   const roof=bounds.getCenter(new T.Vector3())
   roof.y=bounds.max.y
   targets.push({id:targets.length,object,label,bounds,roof})
  }
 }
 function hitAt(camera,pointer){
  ray.setFromCamera(pointer,camera)
  let nearest=Infinity,selected
  for(const target of targets){
   if(!ray.ray.intersectsBox(target.bounds))continue
   const hit=ray.intersectObject(target.object)[0]
   if(!hit||hit.distance>=nearest)continue
   nearest=hit.distance
   selected=target
  }
  return selected
 }
 return function pick(camera,pointer){
  camera.updateMatrixWorld()
  // The composition shifts the projection after Three computes its inverse.
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  let selected=targets[pointer.follow]||hitAt(camera,pointer)
  if(!selected){
   for(let i=0;i<8;i++){
    const angle=i*Math.PI/4
    selected=hitAt(camera,{x:pointer.x+pointer.dx*Math.cos(angle),y:pointer.y+pointer.dy*Math.sin(angle)})
    if(selected)break
   }
  }
  if(!selected)return null
  const point=selected.roof.clone().project(camera)
  if(point.z>1||point.z< -1)return null
  return {id:selected.id,name:selected.label,x:(1+point.x)/2,y:(1-point.y)/2}
 }
}
