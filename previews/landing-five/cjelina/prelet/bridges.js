export function bridges({box},only) {
  const stone=0xbebbac, asphalt=0x5d6772, steel=0x455b67, green=0x278368
  function span(x1,z1,x2,z2,width,kind) {
    if(only&&only!==kind)return
    const length=Math.hypot(x2-x1,z2-z1)
    const yaw=Math.atan2(x2-x1,z2-z1),sin=Math.sin(yaw),cos=Math.cos(yaw)
    const railway=kind==='hendrix', pedestrian=kind==='savski', liberty=kind==='sloboda'
    const tram=kind==='mladost'||kind==='jadran'
    const deck=pedestrian?6:11
    function add(u,v,w,d,y,h,color,tilt=0) {
      box((x1+x2)/2+u*cos+v*sin,(z1+z2)/2-u*sin+v*cos,w,d,y,h,color,yaw,tilt)
    }
    const surface=railway?green:pedestrian?0xccc6b7:asphalt
    const ramp=length*.17, level=length-2*ramp
    add(0,0,width,level,deck-2,2,surface)
    for(const side of [-1,1]){
      add(0,side*(level+ramp)/2,width,Math.hypot(ramp,deck),deck/2-2,2,surface,side*Math.atan2(deck,ramp))
      add(side*(width/2-.45),0,.8,level,deck,1.15,railway?green:stone)
      if(!railway&&!pedestrian){
        add(side*(width/2-1.6),0,1.5,level,deck,.35,stone)
        add(side*(tram?10:4),0,.38,level,deck,.19,0xf5eddc)
      }
      if(tram||railway){
        for(const offset of [-.79,.79])add(side*2+offset,0,.32,level,deck,.38,steel)
      }
      const pier=railway?68:liberty?50:kind==='mladost'?53:38
      for(const v of [pier,level*.46]){
        add(0,side*v,width*.79,4,-3,deck+1,stone)
      }
      add(side*width*.35,0,1.3,level,deck-3.1,1.1,railway?green:steel)
    }
    if(!railway&&!liberty)return
    const half=railway?68:50, base=railway?deck:1, rise=railway?23:6.5
    const color=railway?green:0x56697e
    const arc=t=>base+rise*(1-t*t)
    for(let i=-12;i<12;i++){
      const v=i*half/12,a=arc(i/12),b=arc((i+1)/12)
      for(const s of [-1,1]){
        const u=s*(railway?4.25:7)
        add(u,v+half/24,1.35,Math.hypot(half/12,b-a)+.08,(a+b)/2-.72,1.44,color,-Math.atan2(b-a,half/12))
        if(i%2===0&&i!==-12)add(u,v,.58,.58,railway?deck:a,railway?a-deck:deck-2-a,color)
      }
      if(railway&&i%2===0&&Math.abs(i)<=8)add(0,v,8.5,.75,a-.5,.82,green)
    }
  }
  span(-1421,1810,-1276,1990,9,'savski')
  span(-1224,1622,-1123,1915,9,'hendrix')
  span(-1510,1810,-1470,2123,36,'jadran')
  span(2498,1675,2387,1948,36,'mladost')
  span(643.7,1115.8,658,1488.8,19,'sloboda')
}
