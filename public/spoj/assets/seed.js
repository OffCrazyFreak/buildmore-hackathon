const MAX_PARTICLES = 5000;

function poolCount(view, areaPerParticle) {
  return Math.max(
    1,
    Math.min(
      MAX_PARTICLES,
      Math.floor((view.width * view.height) / areaPerParticle),
    ),
  );
}

function createPool(count, make) {
  const pool = [];
  for (let i = 0; i < count; i += 1) pool.push(make(i));
  return pool;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

// Wrap instead of respawning so the field stays dense across the whole screen.
function wrapEdges(p, view, margin, inset) {
  if (p.x < -margin || p.x > view.width + margin) {
    p.x = p.x < 0 ? view.width + inset : -inset;
    // Reset the previous point too, or the wrap draws a trail across the screen.
    p.px = p.x;
  }
  if (p.y < -margin || p.y > view.height + margin) {
    p.y = p.y < 0 ? view.height + inset : -inset;
    p.py = p.y;
  }
}

// Tangential push makes a vortex instead of a plain shove; negative strength pulls inward.
function swirl(p, pointer, radius, strength) {
  const dx = p.x - pointer.x;
  const dy = p.y + layers[p.color].offset - pointer.y;
  const d2 = dx * dx + dy * dy;
  if (d2 >= radius * radius) return;
  const d = Math.sqrt(d2) || 1;
  const f = (1 - d / radius) * strength;
  p.vx += (-dy / d) * f + (dx / d) * f * 0.35;
  p.vy += (dx / d) * f + (dy / d) * f * 0.35;
}

// Sum of sines is cheap and smooth enough to pass for a flow field at this density.
function flowAngle(x, y, t) {
  return (
    Math.sin(x * 0.0032 + t * 0.4) * 1.3 +
    Math.cos(y * 0.0041 - t * 0.3) * 1.1 +
    Math.sin((x + y) * 0.0018 + t * 0.15)
  );
}

// Embers are born on a letter's box, so the text reads as the source of every spark.
function spawn(p, home, vx, vy) {
  p.x = home.hx + home.x + (Math.random() - 0.5) * home.w;
  p.y = home.hy + home.y + (Math.random() - 0.5) * home.h;
  p.px = p.x;
  p.py = p.y;
  const a = Math.random() * Math.PI * 2;
  const s = 0.4 + Math.random() * 1.4;
  p.vx = Math.cos(a) * s + vx;
  p.vy = Math.sin(a) * s + vy;
  p.life = 400 + Math.random() * 600;
  return p;
}

function createEmberField({ pointer, homes, colorCount }) {
  let particles = [];
  let cursor = 0;
  let capacity = 0;
  let emitted = 0;

  function startEmpty(view) {
    particles = [];
    cursor = emitted = 0;
    capacity = poolCount(view, 250);
  }

  function spray(home) {
    if (particles.length === 0) return;
    const speed = Math.hypot(home.vx, home.vy);
    if (speed <= 3) return;
    // Recycle the oldest embers so a spray never grows the pool past the cap.
    const burst = Math.min(4, Math.floor(speed / 3));
    for (let n = 0; n < burst; n += 1) {
      spawn(particles[cursor], home, home.vx * 0.6, home.vy * 0.6);
      cursor = (cursor + 1) % particles.length;
    }
  }

  function step(view, time, k) {
    if (particles.length < capacity) {
      emitted = Math.min(capacity, emitted + capacity * k / 180);
      while (particles.length < Math.floor(emitted)) {
        const color = particles.length % colorCount;
        particles.push(spawn({color}, randomItem(homes), 0, 0));
      }
    }
    const damping = Math.pow(0.95, k);
    // A press reaches the whole screen so every ember answers, not only the nearby ones.
    const radius = pointer.down ? Math.max(view.width, view.height) : 0;
    for (const p of particles) {
      const a = flowAngle(p.x, p.y, time);
      // A little noise keeps embers born on the same letter from bunching into one stream.
      p.vx += (Math.cos(a) * 0.08 + (Math.random() - 0.5) * 0.6) * k;
      p.vy +=
        (Math.sin(a) * 0.08 - 0.05 + (Math.random() - 0.5) * 0.6) * k;
      swirl(p, pointer, radius, -0.9 * k);
      p.vx *= damping;
      p.vy *= damping;
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.life -= k;
      wrapEdges(p, view, 10, 9);
      if (p.life < 0) spawn(p, randomItem(homes), 0, 0);
    }
  }

  function seed(view,warm=false) {
    particles = createPool(poolCount(view, 250), (i) =>
      spawn({ color: i % colorCount }, randomItem(homes), 0, 0),
    );
    cursor = 0;
    // Embers need a few hundred frames to drift from the text to the edges, so run them ahead.
    if(warm){
      for (let i=0;i<600;i++) step(view,i/60,1)
    }else{
      for(const p of particles){
        p.x=p.px=Math.random()*view.width
        p.y=p.py=Math.random()*view.height
      }
    }
  }

  return {
    get particles() {
      return particles;
    },
    replace(pool){particles=pool;cursor=0},
    startEmpty,
    spray,
    step,
    seed,
  };
}


const layers=[{offset:0},{offset:0},{offset:0}]
onmessage=({data})=>{
 const field=createEmberField({homes:data.homes,pointer:{down:false},colorCount:3})
 field.seed(data,true)
 postMessage(field.particles)
}
