const routeName=location.pathname.split('/').filter(Boolean).at(-1)||''
const mapStyle=routes.maps.includes(routeName)?routeName:null
const stops=Array.from(document.querySelectorAll('[data-tour]'),element=>element.dataset.tour)
function syncAddress(index){
 if(location.protocol==='file:')return
 const slug=index===1&&mapStyle?mapStyle:routes.sections[stops[index]]
 const path=slug?'/'+slug+'/':'/'
 if(location.pathname!==path||location.hash.startsWith('#spoj/'))history.replaceState(null,'',path)
 for(const link of document.querySelectorAll('#videoWall a[href*="#"]'))link.href=path+link.hash
}
function restoreStop(){
 if(location.protocol==='file:')return
 const old=location.hash.match(/^#spoj\/([^/]+)/)
 const section=old?old[1]:mapStyle?'about':Object.keys(routes.sections).find(key=>routes.sections[key]===routeName)
 const index=stops.indexOf(section)
 if(index<0)return
 go(index,0)
 syncAddress(index)
}
