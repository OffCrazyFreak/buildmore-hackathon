// The roof and the facade use the same local axes. Rotating a scaled four-sided
// cone by 45 degrees would push its corners past a rectangular footprint.
export function houseRoofs(T) {
  function pitched(ridge) {
    const a = [-.5, -.5, -.5], b = [.5, -.5, -.5]
    const c = [.5, -.5, .5], d = [-.5, -.5, .5]
    const e = [-ridge, .5, 0], f = [ridge, .5, 0]
    const vertices = [
      a,e,f, a,f,b, d,c,f, d,f,e,
      a,d,e, b,f,c, a,b,c, a,c,d
    ]
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices.flat(), 3))
    geometry.computeVertexNormals()
    return geometry
  }
  return { hip: pitched(.29), gable: pitched(.5) }
}

const plaster = [0xe8cda5,0xe9b881,0xe5ccae,0xf2dda9,0xc0c8b7,0xddb698,0xf3dfc5]
const clay = [0x9d4732,0xbc5f43,0xac5137,0xb86a4c,0x966053,0xc76c42]
const concrete = [0xabb9b8,0xdedacc,0xcac5b9,0xe5dfcf,0xbdc7cb]
const glass = [0x496371,0x627d85,0x516a7e,0x718082]

export function house({box,shape,random}, x,z,w,d,h,y=0,angle=0,style='historic') {
  if (Math.min(w,d,h) <= 0) return
  const pick = colors => colors[Math.floor(random()*colors.length)]
  // Run the ridge along the longer wall.
  if (d > w) {
    ;[w,d] = [d,w]
    angle += Math.PI/2
  }
  const sin = Math.sin(angle), cos = Math.cos(angle)
  function layer(width,depth,start,height,color,u=0,v=0) {
    box(x+u*cos+v*sin,z+v*cos-u*sin,width,depth,y+start,height,color,angle)
  }

  if (style === 'modern') {
    const wall = pick(concrete), windows = pick(glass)
    const inset = random() < .46
    const cap = inset ? .1 : .043
    const top = h*(1-cap)
    layer(w*.97,d*.965,0,top,wall)
    for (const fraction of [.28,.58,.86]) {
      layer(w*.91,d,top*(fraction-.075),top*.075,windows)
    }
    layer(w,d,top,h*.03,0xe1e0d9)
    layer(w*(inset?.56:.91),d*(inset?.68:.88),top+h*.03,h*(cap-.03),pick(glass))
    return
  }

  const villa = style === 'villa'
  const roof = Math.min(d*(villa?.38:.31),h*(villa?.37:.27))
  const eaves = h-roof
  const cornice = Math.min(.6,eaves*.055)
  const wall = pick(plaster)
  const tile = pick(clay)
  const kind = random() < (villa?.55:.29) ? 'gable' : 'hip'
  layer(w*.97,d*.96,0,eaves-cornice,wall)
  layer(w,d,eaves-cornice,cornice,0xffedcd)
  shape(kind,x,z,w,roof,d,y+eaves+roof/2,tile,angle)
  if (villa) {
    const side = random()<.5 ? 1 : -1
    layer(w*.16,d*.05,0,eaves*.63,0x725441,w*.19,d*.475*side)
    layer(w*.26,d*.05,eaves*.28,eaves*.3,pick(glass),-w*.19,d*.475*side)
    layer(w*.077,d*.1,eaves+roof*.38,roof*.6,0xc6ac90,w*.2,d*.15)
  } else {
    layer(w*.98,d*.98,0,eaves*.2,0xbaa98e)
    layer(w*.995,d*.995,eaves*.2,eaves*.04,0xffedcd)
    layer(w*.84,d*.99,eaves*.56,eaves*.11,pick(glass))
  }
}
