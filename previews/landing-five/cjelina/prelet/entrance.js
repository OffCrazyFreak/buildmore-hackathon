export function entrance({box}){
 const x=-22.3
 const white=0xe6e1d3
 box(x,29,3.8,11,.62,.1,0x806957)
 box(x,29,3.8,11,3.7,.1,white)
 for(let i=0;i<5;i++){
  box(x,32-i*2,1.3,.28,3.62,.06,0xffdc83)
  for(const s of [-1,1]){
   box(x+s*1.83,33-i*2, .14,2,.7,3,white)
   box(x+s*1.73,33-i*2,.04,1.6,1.5,1.55,0x355261)
  }
 }
 box(x,23.35,3.8,.1,.7,3,0x735547)
 box(x,23.5,2,.1,1.3,1.6,0xffcb70)
}
export function lights(T,group){
 const screen=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas')
 screen.width=1024;screen.height=96
 const ctx=screen.getContext('2d')
 ctx.fillStyle='#132831';ctx.fillRect(0,0,1024,96)
 ctx.fillStyle=ctx.shadowColor='#ffdc83';ctx.shadowBlur=9
 ctx.font='bold 92px monospace';ctx.textAlign='center'
 ctx.fillText('70 GODINA FER-a',512,78)
 const map=new T.CanvasTexture(screen)
 map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(49,4.35),new T.MeshBasicMaterial({map}))
 sign.rotation.y=Math.PI/2
 sign.position.set(-63.7,45.55,0)
 group.add(sign)
}
