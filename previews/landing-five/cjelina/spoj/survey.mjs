const names='cathedral dolac mark lotrscak hnk pavilion station mestrovic lisinski esplanade westin cibona zagrep hoto strojar zgtower'.split(' ')
const output={}
for (const name of names){
 const make=(await import('../prelet/'+name+'.js'))[name]
 const pts=[]
 function shape(k,x,z,w,h,d,y,col,r=0){
  const a=k==='round'||k==='spire'?1:.5
  const dx=a===1?Math.hypot(w*Math.cos(r),d*Math.sin(r)):a*Math.abs(w*Math.cos(r))+a*Math.abs(d*Math.sin(r))
  const dz=a===1?Math.hypot(w*Math.sin(r),d*Math.cos(r)):a*Math.abs(d*Math.cos(r))+a*Math.abs(w*Math.sin(r))
  pts.push([x-dx,z-dz,y-h/2],[x+dx,z+dz,y+h/2])
 }
 function box(x,z,w,d,y,h,c,r){shape('box',x,z,w,h,d,y+h/2,c,r)}
 make({shape,box})
 output[name]=[0,1,2].map(i=>[Math.min(...pts.map(p=>p[i])),Math.max(...pts.map(p=>p[i]))])
}
console.log(JSON.stringify(output))
