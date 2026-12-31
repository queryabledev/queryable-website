const explorer = document.querySelector('.feature-tree');
const stage = document.querySelector('.feature-stage');
const workspace = document.querySelector('.feature-workspace');
const buttons = [...explorer.querySelectorAll('button')];
const scrollAnimation = matchMedia('(min-width: 760px) and (min-height: 500px) and (prefers-reduced-motion: no-preference)');
const terminal = document.querySelector('.feature-terminal-run');
const command = document.querySelector('#terminal-command');
const result = document.querySelector('#terminal-result');
const examples = {
  'feature-0': ['./mvnw quarkus:dev', '[INFO] Quarkus started on localhost:8080'],
  'feature-1': ['GET /api/developers/count', 'HTTP 200\n2'],
  'feature-2': ['GET /api/developers?like.surname=pi&orderBy=name%20desc', 'HTTP 200\n[{"name":"Ada","surname":"Pini"}]'],
  'feature-3': ['GET /api/developers?fields=name,surname', 'HTTP 200\n[{"name":"Ada","surname":"Pini"},{"name":"Grace","surname":"Rossi"}]'],
  'feature-4': ['GET /api/developers?obj.project_uuid=proj-1', 'HTTP 200\n[{"uuid":"dev-1","name":"Ada"}]'],
  'feature-5': ['GET /api/developers?search=ross', 'HTTP 200\n[{"name":"Grace","surname":"Rossi"}]'],
  'feature-6': ['POST /api/developers  {"name":"Ada","surname":"Pini"}', 'HTTP 201 Created\nLocation: /api/developers/dev-3'],
  'feature-7': ['PUT /api/developers/dev-1  {"name":"Ada","surname":"Pini"}', 'HTTP 204 No Content\n[application] Post-update callback ran after commit'],
  'feature-8': ['GET /api/developers  # no credentials', 'HTTP 401 Unauthorized'],
};
let selected = buttons[0];
let frame = 0;

function select(button) {
  if (button === selected) return;
  document.getElementById(selected.getAttribute('aria-controls')).hidden = true;
  selected.setAttribute('aria-pressed', 'false');

  const preview = document.getElementById(button.getAttribute('aria-controls'));
  preview.hidden = false;

  const example = examples[preview.id];
  command.textContent = example[0];
  result.textContent = example[1];
  for (const animation of terminal.getAnimations({ subtree: true })) {
    animation.currentTime = 0;
    animation.play();
  }
  preview.querySelector('.feature-example').scrollTop = 0;
  button.setAttribute('aria-pressed', 'true');
  selected = button;
  if (scrollAnimation.matches) {
    const row = button.getBoundingClientRect();
    const menu = explorer.getBoundingClientRect();
    if (row.bottom > menu.bottom) explorer.scrollTop += row.bottom - menu.bottom + 12;
    if (row.top < menu.top) explorer.scrollTop += row.top - menu.top - 12;
  }
}

function trackLength() {
  return stage.offsetHeight - workspace.offsetHeight;
}

function updateScroll() {
  frame = 0;
  if (!scrollAnimation.matches) return;
  const stickyTop = parseFloat(getComputedStyle(workspace).top);
  const progress = Math.max(0, Math.min(1, (stickyTop - stage.getBoundingClientRect().top) / trackLength()));
  workspace.style.setProperty('--scroll-progress', progress);
  // Preserve focus and the active example while someone scrolls inside its code.
  if (!workspace.querySelector('.feature-preview:focus-within')) {
    select(buttons[Math.round(progress * (buttons.length - 1))]);
  }
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateScroll);
}

function configureScroll() {
  stage.classList.toggle('scroll-driven', scrollAnimation.matches);
  scheduleUpdate();
}

explorer.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  select(button);

  if (scrollAnimation.matches) {
    const stickyTop = parseFloat(getComputedStyle(workspace).top);
    const progress = buttons.indexOf(button) / (buttons.length - 1);
    const top = window.scrollY + stage.getBoundingClientRect().top - stickyTop + progress * trackLength();
    window.scrollTo({ top, behavior: 'instant' });
  }
});

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
scrollAnimation.addEventListener('change', configureScroll);
configureScroll();
