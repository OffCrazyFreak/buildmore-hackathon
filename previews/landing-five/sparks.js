const opening = document.querySelector(".opening");
const canvas = document.querySelector("#field");
const view = { ctx: canvas.getContext("2d"), width: 0, height: 0 };
const pointer = { x: -9999, y: -9999, down: false };
const letterPointer = { x: -9999, y: -9999, down: false };
let activeId = null;
let releaseTimer;
function track(event) {
  if (!event.isPrimary || (activeId !== null && activeId !== event.pointerId))
    return;
  if (activeId === null && pointer.down) return;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
}
function resetPointer() {
  clearTimeout(releaseTimer);
  activeId = null;
  pointer.down = false;
  pointer.x = pointer.y = -9999;
}
function press(event) {
  if (!event.isPrimary || event.button !== 0 || paused || activeId !== null)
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
const layers = [3.2, 5.2, 2.1].map((speed) => ({
  speed,
  offset: 0,
  previous: 0,
}));
let previousScroll = window.scrollY;

function adjustContrast() {
  const progress = Math.min(
    1,
    Math.max(0, window.scrollY / (view.height || innerHeight)),
  );
  canvas.parentElement.style.setProperty(
    "--spark-opacity",
    1 - progress * 0.62,
  );
}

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
      Math.max(-limit, Math.min(limit, behind)) * Math.exp(-layer.speed * dt);
  }
}

function drawTrails(particles, view, { colors, fade }) {
  const { ctx, width, height } = view;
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
window.addEventListener("scroll", adjustContrast, { passive: true });
let frame = 0;
let last = 0;
function tick(now) {
  const dt = last ? Math.max(0, Math.min(1 / 30, (now - last) / 1000)) : 0;
  last = now;
  followScroll(dt);
  letterPointer.x = pointer.x;
  letterPointer.y = pointer.y + window.scrollY;
  letterPointer.down = pointer.down;
  update(view, dt, dt * 60);
  frame = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  previousScroll = window.scrollY;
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
function resize() {
  const ratio = Math.min(2, devicePixelRatio);
  view.width = canvas.clientWidth;
  view.height = canvas.clientHeight;
  canvas.width = Math.round(view.width * ratio);
  canvas.height = Math.round(view.height * ratio);
  view.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  letters.measure();
  field.seed(view);
  adjustContrast();
  if (!paused) still(view);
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

const topic = document.querySelector("#tema");
const windowModel = topic.querySelector(".window");
function revealTopic() {
  const box = windowModel.getBoundingClientRect();
  const progress = reduced.matches
    ? 1
    : Math.max(
        0,
        Math.min(1, (innerHeight * 0.86 - box.top) / (innerHeight * 0.59)),
      );
  windowModel.style.setProperty("--fog", 1 - progress);
}
window.addEventListener("scroll", revealTopic, { passive: true });
window.addEventListener("resize", revealTopic);
reduced.addEventListener("change", revealTopic);
new ResizeObserver(revealTopic).observe(document.body);
revealTopic();
