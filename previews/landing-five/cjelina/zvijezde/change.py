from pathlib import Path as P
p=P('sky.js')
s=p.read_text().replace('let marks=[],pos=0,','let ').replace(",'Prijava','BuildMore'",",'Prijava'")
s=s.replace('function sample(map)','function sample()').replace('return map?pixels[i+1]>105:pixels[i+3]>100','return pixels[i+3]>100')
s=s[:s.index(' const edge=')]+''' if(rand()<.22)points.push([i/4%600-300,Math.floor(i/2400)-270,1])
'''+s[s.index(' }\n const chosen='):]
s=s[:s.index('async function prepare')]+'''const coast=COAST,cities=CITIES,current=[]
function prepare(){
 const outline=Array.from({length:count},(_,i)=>[...coast[i%coast.length],i<coast.length?1:0])
 clouds.push(outline.sort((a,b)=>a[0]-b[0]))
 for(let i=1;i<=6;i++){
'''+s[s.index(' brush.clearRect'):]
s=s.replace('i===7?paths[10]:paths[i]','paths[i]').replace('sample(false)','sample()')
s=s[:s.index(' measure()')]+''' current.push(...clouds[target].map(point=>point.slice()))
 cityStart=target===0?1:0
 measure()
}
'''+P('transition.js').read_text()+s[s.index('function constellation'):]
s=s.replace('clouds.length!==8','clouds.length!==7')
s=s[:s.index(' let k=Math.min')]+s[s.index(' let x=w'):]
s=s.replace('*(k===6?1-mix:1)','')
s=s[:s.index(' if(k===6)')]+''' }
'''+s[s.index(' ink.save();ink.translate'):]
s=s[:s.index(' const a=clouds[k]')]+''' ink.globalCompositeOperation='lighter'
 for(let i=0;i<count;i++){
 const p=current[i]
 if(p[2]<.002)continue
 const v=sin(t+i*13),f=i%71===0
 const l=p[0]+v*.28,m=p[1]+cos(t+i*7)*.28
'''+s[s.index(' const r=f?'):]
s=s.replace('opacity*(.68+.26*v)','p[2]*(.75+.22*v)').replace('2.1:1.55','2.1:1.55+cityAlpha*.42')
s=s[:s.index(' if(k===0)')]+''' if(cityAlpha>.001){
 for(const [cx,cy] of cities){
 const halo=ink.createRadialGradient(cx,cy,0,cx,cy,15)
 halo.addColorStop(0,'#edffae');halo.addColorStop(.24,'#adff6577');halo.addColorStop(1,'#52ff6a00')
 ink.globalAlpha=cityAlpha;ink.fillStyle=halo;ink.fillRect(cx-15,cy-15,30,30)
 ink.fillStyle='#fffde5';ink.beginPath()
 const r=6+sin(t+cx)
 ink.moveTo(cx-r,cy);ink.quadraticCurveTo(cx,cy,cx,cy-r*1.35)
 ink.quadraticCurveTo(cx,cy,cx+r,cy);ink.quadraticCurveTo(cx,cy,cx,cy+r*1.35)
 ink.quadraticCurveTo(cx,cy,cx-r,cy);ink.fill()
 }
 }
 ink.restore()
}
'''
p.write_text(s)
