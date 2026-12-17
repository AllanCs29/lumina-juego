const root = document.documentElement;
const app = document.getElementById('app');
const displayMode = matchMedia('(display-mode: standalone)');
function syncDisplayMode(){
  root.toggleAttribute('data-installed',navigator.standalone===true || displayMode.matches);
}
syncDisplayMode();
displayMode.addEventListener('change',()=>{syncDisplayMode();queueFit();});
const panels = new WeakMap();
let pendingFrame = 0;
let observedScreen;
const sizeChanges = new ResizeObserver(queueFit);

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
  if (observedScreen !== screen) {
    sizeChanges.disconnect();
    sizeChanges.observe(space);
    sizeChanges.observe(stack);
    observedScreen = screen;
  }
  // Keep the verdict above the actions. On exceptionally short viewports it can
  // share the pager, so a long explanation or diagram remains reachable.
  const verdict = screen.classList.contains('lesson-page') && screen.querySelector('#feedback');
  const verdictWasPaged = verdict && verdict.parentElement === stack;
  if (verdictWasPaged) {
    screen.insertBefore(verdict,screen.querySelector('.lesson-footer'));
    verdict.hidden = false;
  }
  turns.hidden = true;
  for (const block of stack.children) block.hidden = false;
  const densities = root.hasAttribute('data-keyboard') ? ['lean'] : ['full', 'trim', 'lean'];
  for (const density of densities) {
    frame.dataset.fit = density;
    if (Math.max(stack.offsetHeight,stack.scrollHeight) <= space.clientHeight + 1) {
      panel.index = 0;
      return;
    }
  }

  turns.hidden = false;
  if (verdict && [...stack.children].some(block => block.offsetHeight > space.clientHeight)) {
    stack.append(verdict);
  }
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
  let selected = groups.findIndex(group => group.some(block => block.contains(target)));
  if (selected < 0 && verdict && !verdictWasPaged) selected = groups.findIndex(group => group.includes(verdict));
  drawPart(panel, selected >= 0 ? selected : panel.index);
}

export function fitScreen(target) {
  const viewport = window.visualViewport;
  const active = document.activeElement;
  const writing = active?.matches('textarea:not([readonly]), input:not([type="checkbox"]):not([type="file"]):not([type="range"])');
  // On iOS a standalone window can report the large viewport even when
  // the visible area is shorter. Never add the status bar to this height.
  const phone = window.innerWidth<=540;
  const installed = phone && root.hasAttribute('data-installed')
    && Math.abs(window.screen.width-window.innerWidth)<2 && window.screen.height>0;
  const ceiling = installed ? window.screen.height : window.innerHeight;
  // Normalize pinch zoom without treating zoom itself as a keyboard.
  const visual = viewport?.height>0 ? Math.round(viewport.height*(viewport.scale||1)) : window.innerHeight;
  const height = Math.min(visual,window.innerHeight,ceiling);
  const keyboard = Boolean(writing && (ceiling-height>90 || height<=480));
  root.toggleAttribute('data-keyboard',keyboard);
  if((phone || keyboard) && height>0){
    root.style.setProperty('--view-height',height+'px');
  }else root.style.removeProperty('--view-height');
  if(keyboard)root.style.setProperty('--view-top',Math.max(0,viewport?.offsetTop || 0)+'px');
  else root.style.removeProperty('--view-top');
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
window.addEventListener('orientationchange', queueFit);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)queueFit();});
for (const event of ['focusin','focusout','toggle','load','input']) document.addEventListener(event, queueFit, true);
document.fonts?.ready.then(queueFit);
document.fonts?.addEventListener?.('loadingdone', queueFit);
