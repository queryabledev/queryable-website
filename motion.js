const examples = {
  name: ['?like.name=ada', [{ name: 'Ada', hiredOn: '2024-06-10' }]],
  date: ['?efrom.hiredOn=2025-01-01', [{ name: 'Grace', hiredOn: '2025-03-15' }]],
  fields: ['?fields=name', [{ name: 'Ada' }, { name: 'Grace' }]],
};
const buttons = document.querySelectorAll('[data-filter]');
for (const button of buttons) {
  button.addEventListener('click', () => {
    const [query, rows] = examples[button.dataset.filter];
    document.querySelector('#request').textContent = 'GET /api/developers' + query;
    document.querySelector('#response').textContent = JSON.stringify(rows, null, 2);
    for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
  });
}

const reveals = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('visible');
    reveals.unobserve(entry.target);
  }
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach((section) => reveals.observe(section));

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const labels = ['@QLike', 'name', '@Q', 'hiredOn', 'Criteria', 'GET', 'fields', 'WHERE'];
let width = 0;
let height = 0;
let scale = 1;
let visible = false;
let frame = 0;
let pointer = 0;
let drift = 0;

function draw(time) {
  frame = 0;
  drift += ((reducedMotion.matches ? 0 : pointer) - drift) * .05;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.translate(width * .58, height * .48);
  const phase = reducedMotion.matches ? 0 : time * .00016;
  const unit = Math.min(width, height);
  ctx.font = '11px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let ring = 1; ring <= 12; ring++) {
    const radius = ring * unit * .056;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * .78, -.35, 0, 2 * Math.PI);
    ctx.strokeStyle = ring % 3 === 0 ? '#ffffff66' : '#ffffff33';
    ctx.stroke();
    const nodes = 5 + ring * 3;
    for (let index = 0; index < nodes; index++) {
      const angle = index * 2 * Math.PI / nodes + ring * .43 + phase * (ring % 2 ? 1 : -.6) + drift;
      const x = radius * Math.cos(angle);
      const y = radius * .78 * Math.sin(angle);
      ctx.save();
      ctx.rotate(-.35);
      ctx.translate(x, y);
      if (ring > 1 && (ring + index * 3) % 7 < 2) {
        ctx.rotate(angle + Math.PI / 2);
        ctx.fillStyle = ring % 3 === 0 ? '#ffffff' : '#b9b9b9';
        ctx.fillText(labels[(index + ring) % labels.length], 0, 0);
      } else {
        ctx.fillStyle = '#ffffff81';
        ctx.fillRect(-1, -1, 2, 2);
      }
      ctx.restore();
    }
  }
  if (visible && !reducedMotion.matches) frame = requestAnimationFrame(draw);
}

function refresh() {
  cancelAnimationFrame(frame);
  draw(performance.now());
}

new ResizeObserver(([entry]) => {
  ({ width, height } = entry.contentRect);
  scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  refresh();
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  refresh();
}).observe(canvas);
canvas.addEventListener('pointermove', (event) => {
  pointer = (event.offsetX / width - .5) * .65;
});
canvas.addEventListener('pointerleave', () => { pointer = 0; });
reducedMotion.addEventListener('change', refresh);
