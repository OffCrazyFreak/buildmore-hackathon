function createSparks(opening,canvas){
function makeLetter(ch) {
  const el = document.createElement("span");
  el.className = "letter";
  el.textContent = ch;
  return { el, hx: 0, hy: 0, w: 0, h: 0, x: 0, y: 0, vx: 0, vy: 0 };
}

function splitText(el) {
  const text = el.textContent;
  const letters = [];
  el.textContent = "";

  // Screen readers would announce the letter spans one character at a time, so they get the original string.
  const label = document.createElement("span");
  label.className = "sr-only";
  label.textContent = text;
  el.appendChild(label);

  const holder = document.createElement("span");
  holder.setAttribute("aria-hidden", "true");
  // Letters are inline-block, so group them per word or the browser wraps mid-word.
  for (const word of text.split(" ")) {
    const group = document.createElement("span");
    group.className = "word";
    for (const ch of word) {
      const letter = makeLetter(ch);
      group.appendChild(letter.el);
      letters.push(letter);
    }
    holder.appendChild(group);
    holder.appendChild(document.createTextNode(" "));
  }
  el.appendChild(holder);

  return letters;
}

function splitAll() {
  const letters = [];
  opening
    .querySelectorAll("[data-split]")
    .forEach((el) => letters.push(...splitText(el)));
  return letters;
}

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

// Letters spring back to their measured home, repel on hover and attract on press.
function createSpringLetters({ pointer, onLetterStep }) {
  const letters = splitAll();

  function measure() {
    const origin = canvas.getBoundingClientRect();
    const scale = view.width / origin.width;
    for (const l of letters) l.el.style.transform = "";
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      l.hx = (r.left - origin.left + r.width / 2) * scale;
      l.hy = (r.top - origin.top + r.height / 2) * scale;
      l.w = r.width * scale;
      l.h = r.height * scale;
    }
  }

  function step(time, k) {
    const damping = Math.pow(0.86, k);
    const radius = Math.min(220, view.width * 0.22);
    for (let i = 0; i < letters.length; i += 1) {
      const l = letters[i];
      const dx = l.hx + l.x - pointer.x;
      const dy = l.hy + l.y - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < radius * radius) {
        const d = Math.sqrt(d2) || 1;
        const push = (1 - d / radius) * (pointer.down ? -2.4 : 4);
        l.vx += (dx / d) * push * k;
        l.vy += (dy / d) * push * k;
      }
      const idleY = Math.sin(time * 1.4 + i * 0.25) * 3;
      l.vx -= l.x * 0.06 * k;
      l.vy += (idleY - l.y) * 0.06 * k;
      l.vx *= damping;
      l.vy *= damping;
      l.x += l.vx * k;
      l.y += l.vy * k;
      onLetterStep(l);
      const shift = l.x.toFixed(2) + "px, " + l.y.toFixed(2) + "px";
      l.el.style.transform =
        "translate(" +
        shift +
        ") rotate(" +
        (l.vx * 1.5).toFixed(2) +
        "deg)";
    }
  }



  return { letters, measure, step };
}

const view = { ctx: null, width: 0, height: 0, ratio: 1 };
const pointer = { x: -9999, y: -9999, down: false };
const letterPointer = { x: -9999, y: -9999, down: false };
let activeId = null;
let releaseTimer;
function track(event) {
  if (
    !event.isPrimary ||
    (activeId !== null && activeId !== event.pointerId)
  )
    return;
  if (activeId === null && pointer.down) return;
  if (!visible) return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = (event.clientX - rect.left) * view.width / rect.width;
  pointer.y = (event.clientY - rect.top) * view.height / rect.height;
}
function resetPointer() {
  clearTimeout(releaseTimer);
  activeId = null;
  pointer.down = false;
  pointer.x = pointer.y = -9999;
}
function press(event) {
  if (
    !event.isPrimary ||
    event.button !== 0 ||
    !visible || paused ||
    activeId !== null
  )
    return;
  clearTimeout(releaseTimer);
  activeId = event.pointerId;
  track(event);
  pointer.down = true;
}
function release(event) {
  if (event.pointerId !== activeId) return;
  track(event);
  activeId = null;
  // A quick tap can start and finish between two animation frames.
  releaseTimer = setTimeout(() => {
    pointer.down = false;
    if (event.pointerType === "touch") resetPointer();
  }, 180);
}
const listen = { capture: true, passive: true };
window.addEventListener("pointermove", track, listen);
window.addEventListener("pointerdown", press, listen);
window.addEventListener("pointerup", release, listen);
window.addEventListener(
  "pointercancel",
  (event) => {
    if (event.pointerId === activeId) resetPointer();
  },
  listen,
);
document.documentElement.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse") resetPointer();
});
window.addEventListener("blur", resetPointer);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduced.matches;
let visible = true;
const layers = [3.2, 5.2, 2.1].map((speed) => ({
  speed,
  offset: 0,
  previous: 0,
}));
let previousScroll = window.scrollY;

function followScroll(dt) {
  const current = window.scrollY;
  const travel = current - previousScroll;
  previousScroll = current;
  const limit = view.height * 0.85;
  for (const layer of layers) {
    layer.previous = layer.offset;
    // Each layer trails the viewport, even after a jump across several sections.
    const behind = layer.offset - travel;
    layer.offset =
      Math.max(-limit, Math.min(limit, behind)) *
      Math.exp(-layer.speed * dt);
  }
}

function drawTrails(particles, view, { colors, fade }) {
  const { ctx, width, height, ratio } = view;
  // Mobile browsers reset a canvas's state when they restore it after the tab was in the background, so the scale is set every frame.
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 1;
  ctx.lineCap = "round";
  for (const [index, layer] of layers.entries()) {
    ctx.strokeStyle = colors[index];
    ctx.beginPath();
    for (const particle of particles) {
      if (particle.color !== index) continue;
      const y = particle.y + layer.offset;
      if (y < -12 || y > height + 12) continue;
      const dx = particle.x - particle.px;
      const dy = y - particle.py - layer.previous;
      const length = Math.min(1, 9 / (Math.hypot(dx, dy) || 1));
      ctx.moveTo(particle.x - dx * length, y - dy * length);
      ctx.lineTo(particle.x, y);
    }
    ctx.stroke();
  }
}

let frame = 0;
let last = 0;
function tick(now) {
  const dt = last ? Math.max(0, Math.min(1 / 30, (now - last) / 1000)) : 0;
  last = now;
  followScroll(dt);
  letterPointer.x = pointer.x;
  letterPointer.y = pointer.y;
  letterPointer.down = pointer.down;
  update(view, dt, dt * 60);

  frame = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  previousScroll = window.scrollY;
  if (!visible) return;
  if (paused || document.hidden) {
    resetPointer();
    for (const layer of layers) layer.offset = layer.previous = 0;
    if (view.width) still(view);
  }
  if (!paused && !document.hidden && view.width) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}
let seeder
function resize() {
  view.ctx??=canvas.getContext("2d");
  const ratio = Math.min(2, devicePixelRatio);
  view.ratio = ratio;
  view.width = canvas.clientWidth;
  view.height = canvas.clientHeight;
  canvas.width = Math.round(view.width * ratio);
  canvas.height = Math.round(view.height * ratio);
  view.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  letters.measure();
  if (opening.id === "hero") {
    field.startEmpty(view);
    sync();
    return;
  }
  seeder?.terminate()
  const background=window.Worker&&location.protocol!=='file:'
  field.seed(view,!background)
  if(background){
    seeder=new Worker('assets/seed.js')
    seeder.onmessage=({data})=>{
      field.replace(data)
      seeder.terminate()
      if(paused&&visible)still(view)
    }
    const homes=letters.letters.map(({hx,hy,x,y,w,h})=>({hx,hy,x,y,w,h}))
    seeder.postMessage({width:view.width,height:view.height,homes})
  }

  if (!paused && visible) still(view);
  sync();
}
reduced.onchange = () => {
  paused = reduced.matches;
  sync();
};
document.addEventListener("visibilitychange", sync);

document.fonts.ready.then(() => {
  let timer;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(resize, view.width ? 150 : 0);
  }).observe(canvas);
});

function readPalette() {
  const css = getComputedStyle(document.documentElement);
  const read = (name) => css.getPropertyValue(name).trim();
  return {
    colors: [
      read("--ember-hot"),
      read("--ember-bright"),
      read("--ember-deep"),
    ],
    fade: read("--trail-fade"),
  };
}

const palette = readPalette();

const letters = createSpringLetters({
  pointer: letterPointer,
  onLetterStep: (l) => field.spray(l),
});
const field = createEmberField({
  pointer,
  homes: letters.letters,
  colorCount: palette.colors.length,
});
let time = 0;

function update(view, dt, k) {
  time += dt;
  letters.step(time, k);
  field.step(view, time, k);
  drawTrails(field.particles, view, palette);
}

function still(view) {
  for (let i = 0; i < 7; i += 1) {
    field.step(view, time, 1);
    drawTrails(field.particles, view, palette);
  }
}
return function setSparks(opacity) {
  canvas.style.opacity = opacity;
  if (visible === (opacity > 0)) return;
  visible = opacity > 0;
  resetPointer();
  sync();
};
}

window.setSparks = createSparks(document.querySelector("#hero"), document.querySelector("#field"));
let wallSparks;
window.setWallSparks = function setWallSparks(visible) {
  if (visible && !wallSparks) {
    wallSparks = createSparks(document.querySelector("#wallBrand"), document.querySelector("#wallField"));
  }
  wallSparks?.(visible ? 1 : 0);
};
