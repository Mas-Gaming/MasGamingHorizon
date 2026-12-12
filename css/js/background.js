const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');
const PINK = '255,79,163';
const CYAN = '62,232,255';
const VIOLET = '143,124,255';
const COLORS = [PINK, CYAN, VIOLET];

let w, h, dpr;
function resize() {
  dpr = window.devicePixelRatio || 1;
  w = innerWidth;
  h = innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize);
resize();

function newParticle(anywhere) {
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 10,
    vx: (Math.random() - 0.5) * 0.3,
    vy: -(0.1 + Math.random() * 0.4),
    r: 0.8 + Math.random() * 1.8,
    c: COLORS[Math.floor(Math.random() * COLORS.length)],
    spark: false,
    life: 1,
  };
}

const particles = [];
for (let i = 0; i < 90; i++) particles.push(newParticle(true));

const trail = [];
const rings = [];

// Cursor trail
addEventListener('pointermove', (e) => {
  trail.push({ x: e.clientX, y: e.clientY, life: 1 });
  if (trail.length > 40) trail.shift();
});

// Click burst
addEventListener('pointerdown', (e) => burst(e.clientX, e.clientY, PINK));

function burst(x, y, c = CYAN) {
  rings.push({ x, y, r: 0, life: 1, c });
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 1 + Math.random() * 3;
    particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      r: 1.5 + Math.random() * 1.5,
      c,
      spark: true,
      life: 1,
    });
  }
}

// Hook for later: call window.bgBurst(x, y, color) from any live event
window.bgBurst = burst;

function update() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.spark) {
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= 0.02;
      if (p.life <= 0) particles.splice(i, 1);
    } else if (p.y < -10) {
      Object.assign(p, newParticle(false));
    }
  }
  for (let i = trail.length - 1; i >= 0; i--) {
    trail[i].life -= 0.04;
    if (trail[i].life <= 0) trail.splice(i, 1);
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    r.r += 4;
    r.life -= 0.03;
    if (r.life <= 0) rings.splice(i, 1);
  }
}

function drawGrid(time) {
  const horizon = h * 0.62;
  const offset = (time * 0.00004) % 1;
  ctx.strokeStyle = `rgba(${PINK}, 0.35)`;
  ctx.lineWidth = 1;

  // horizontal lines moving toward the viewer
  for (let i = 0; i < 14; i++) {
    const t = (i + offset) / 14;
    const y = horizon + (h - horizon) * t * t;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // vertical lines converging at the horizon
  ctx.strokeStyle = `rgba(${CYAN}, 0.3)`;
  for (let j = -12; j <= 12; j++) {
    ctx.beginPath();
    ctx.moveTo(w / 2 + j * w * 0.01, horizon);
    ctx.lineTo(w / 2 + j * w * 0.12, h);
    ctx.stroke();
  }
}

function draw(time) {
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';

  drawGrid(time);

  for (const p of particles) {
    ctx.globalAlpha = p.spark ? p.life : 0.7;
    ctx.fillStyle = `rgb(${p.c})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const t of trail) {
    ctx.globalAlpha = t.life * 0.6;
    ctx.fillStyle = `rgb(${CYAN})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 6 * t.life + 1, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const r of rings) {
    ctx.globalAlpha = r.life;
    ctx.strokeStyle = `rgb(${r.c})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function frame(time) {
  update();
  draw(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);