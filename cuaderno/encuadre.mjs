const root = document.documentElement;
const book = document.querySelector('.book');
const drawer = document.querySelector('#drawer');

function panel(body, turns) {
  const content = document.getElementById(body);
  return {content, space: content.parentElement, turns: document.getElementById(turns), pages: [], index: 0};
}
const lesson = panel('exercise','leaf-turns');
const dialog = panel('drawer-body','drawer-turns');
let pendingFrame = 0;

function openParts(panel) {
  panel.turns.hidden = true;
  for (const child of panel.content.children) child.hidden = false;
}
function drawPart(panel, index) {
  panel.index = Math.min(Math.max(0,index), panel.pages.length - 1);
  if (panel.pages.length < 2) return;
  const visible = panel.pages[panel.index];
  for (const child of panel.content.children) child.hidden = !visible.includes(child);
  panel.turns.querySelector('span').textContent = 'Parte '+(panel.index+1)+' de '+panel.pages.length;
  panel.turns.querySelector('[data-turn="-1"]').disabled = panel.index === 0;
  panel.turns.querySelector('[data-turn="1"]').disabled = panel.index === panel.pages.length - 1;
}
function paginate(panel) {
  const blocks = [...panel.content.children];
  panel.pages = [blocks];
  if (panel.content.offsetHeight <= panel.space.clientHeight + 1 || blocks.length < 2) {
    panel.index = 0;
    return;
  }
  panel.turns.hidden = false;
  const gap = parseFloat(getComputedStyle(panel.content).rowGap) || 0;
  const height = panel.space.clientHeight;
  const pages = [];
  let current = [], used = 0;
  for (const block of blocks) {
    const blockHeight = block.getBoundingClientRect().height;
    if (current.length && used + gap + blockHeight > height + 1) {
      pages.push(current); current = []; used = 0;
    }
    used += blockHeight + (current.length ? gap : 0);
    current.push(block);
  }
  if (current.length) pages.push(current);
  panel.pages = pages;
  panel.turns.hidden = pages.length < 2;
  const active = pages.findIndex(items=>items.some(item=>item.contains(document.activeElement)));
  drawPart(panel, active >= 0 ? active : panel.index);
}

export function resetPart(which = 'lesson') {
  (which === 'drawer' ? dialog : lesson).index = 0;
}
export function fitScreen() {
  const viewport = window.visualViewport;
  if (viewport && Math.abs(viewport.scale - 1) > .03) return;
  const height = Math.floor(viewport?.height || window.innerHeight);
  root.style.setProperty('--view-height', height+'px');
  root.style.setProperty('--view-top', (viewport?.offsetTop || 0)+'px');

  openParts(lesson);
  const typing = document.activeElement?.id === 'condition';
  const compactEditor = typing && (window.innerHeight - height > 100 || height < 470);
  for (const density of compactEditor ? ['focus'] : ['full','trim','lean','focus']) {
    book.dataset.fit = density;
    if (lesson.content.offsetHeight <= lesson.space.clientHeight + 1) break;
  }
  paginate(lesson);

  if (drawer.open && drawer.dataset.mode !== 'index') {
    openParts(dialog);
    paginate(dialog);
  }
}
function queueFit() {
  if (pendingFrame) return;
  pendingFrame = requestAnimationFrame(()=>{pendingFrame=0;fitScreen();});
}

document.addEventListener('click', event=>{
  const button = event.target.closest('button[data-turn]');
  if (!button || button.disabled) return;
  const p = drawer.contains(button) ? dialog : lesson;
  drawPart(p, p.index + Number(button.dataset.turn));
  document.querySelector('#announce').textContent = p.turns.querySelector('span').textContent;
});
window.visualViewport?.addEventListener('resize', queueFit);
window.visualViewport?.addEventListener('scroll', queueFit);
window.addEventListener('resize', queueFit);
window.addEventListener('pageshow', queueFit);
document.addEventListener('focusin', queueFit);
document.addEventListener('focusout', queueFit);
document.fonts?.ready.then(queueFit);
document.fonts?.addEventListener?.('loadingdone', queueFit);
book.addEventListener('load', queueFit, true);
