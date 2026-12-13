const root = document.documentElement;
const app = document.getElementById('app');
const panels = new WeakMap();
let pendingFrame = 0;

// The map scrolls. Everything else turns by complete controls or paragraphs.
export function pages(screen, className = '') {
  const space = document.createElement('div');
  const stack = document.createElement('div');
  const turns = document.createElement('nav');
  space.className = 'page-space';
  stack.className = 'stack ' + className;
  turns.className = 'page-turns';
  turns.setAttribute('aria-label', 'Partes de esta pantalla');
  turns.innerHTML = '<button type="button" aria-label="Parte anterior" data-turn="-1">‹</button>' +
    '<span aria-live="polite"></span><button type="button" aria-label="Parte siguiente" data-turn="1">›</button>';
  turns.hidden = true;
  space.append(stack);
  screen.append(space, turns);
  const panel = {space, stack, turns, index: 0, groups: []};
  panels.set(screen, panel);
  turns.addEventListener('click', event => {
    const button = event.target.closest('[data-turn]');
    if (button) drawPart(panel, panel.index + Number(button.dataset.turn));
  });
  return stack;
}

function drawPart(panel, index) {
  const {groups, stack, turns} = panel;
  panel.index = Math.max(0, Math.min(index, groups.length - 1));
  for (const child of stack.children) child.hidden = !groups[panel.index].includes(child);
  turns.querySelector('span').textContent = (panel.index + 1) + ' de ' + groups.length;
  for (const button of turns.querySelectorAll('button')) {
    const dir = Number(button.dataset.turn);
    const part = groups[panel.index + dir];
    button.disabled = !part;
    const has = selector => part?.some(block => block.matches(selector));
    const label = has('.lesson-heading') ? 'Ver reto'
      : has('.editor-box') ? 'Código'
      : has('.word-bank') && !stack.closest('.solved') ? 'Responder'
      : has('#feedback,[data-feedback]') ? 'Resultado'
      : has('.flow-assembly,.ice-path') ? 'Diagrama'
      : dir > 0 ? 'Ver más' : 'Anterior';
    button.textContent = dir > 0 ? label + ' ›' : '‹ ' + label;
    button.setAttribute('aria-label',(dir > 0 ? 'Parte siguiente' : 'Parte anterior')+' · '+label);
  }
}

function fit(screen, target) {
  const panel = panels.get(screen);
  if (!panel) return;
  const {stack, space, turns} = panel;
  const frame = screen.matches('dialog') ? screen : app;
  turns.hidden = true;
  for (const block of stack.children) block.hidden = false;
  const densities = root.hasAttribute('data-keyboard') ? ['lean'] : ['full', 'trim', 'lean'];
  for (const density of densities) {
    frame.dataset.fit = density;
    if (stack.offsetHeight <= space.clientHeight + 1) {
      panel.index = 0;
      return;
    }
  }

  turns.hidden = false;
  const gap = parseFloat(getComputedStyle(stack).rowGap) || 0;
  const room = space.clientHeight;
  const groups = [];
  let current = [], used = 0;
  for (const block of stack.children) {
    if (!block.offsetHeight) continue;
    const height = block.getBoundingClientRect().height;
    if (current.length && used + gap + height > room + 1) {
      groups.push(current);
      current = [];
      used = 0;
    }
    used += height + (current.length ? gap : 0);
    current.push(block);
  }
  if (current.length) groups.push(current);
  panel.groups = groups;
  turns.hidden = groups.length < 2;
  if (turns.hidden) return;
  const selected = groups.findIndex(group => group.some(block => block.contains(target)));
  drawPart(panel, selected >= 0 ? selected : panel.index);
}

export function fitScreen(target) {
  const viewport = window.visualViewport;
  if (viewport && Math.abs(viewport.scale - 1) > .03) return;
  const height = Math.floor(viewport?.height || window.innerHeight);
  const active = document.activeElement;
  const writing = active?.matches('textarea, input:not([type="checkbox"]):not([type="file"])');
  root.style.setProperty('--view-height', height + 'px');
  root.style.setProperty('--view-top', (viewport?.offsetTop || 0) + 'px');
  root.toggleAttribute('data-keyboard', Boolean(writing && (window.innerHeight - height > 90 || height < 500)));
  const sheet = [...document.querySelectorAll('dialog[open]')].at(-1);
  fit(sheet || app.querySelector('.screen'), target || active);
}

export function queueFit() {
  if (pendingFrame) return;
  pendingFrame = requestAnimationFrame(() => { pendingFrame = 0; fitScreen(); });
}
window.visualViewport?.addEventListener('resize', queueFit);
window.visualViewport?.addEventListener('scroll', queueFit);
window.addEventListener('resize', queueFit);
window.addEventListener('pageshow', queueFit);
for (const event of ['focusin','focusout','toggle','load','input']) document.addEventListener(event, queueFit, true);
document.fonts?.ready.then(queueFit);
document.fonts?.addEventListener?.('loadingdone', queueFit);
