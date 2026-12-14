// Short, locally synthesized effects. The game can be played entirely muted.
const tap   = {wave:'sine', notes:[[0,620,450,.042,.24]]};
const step  = {wave:'triangle', notes:[[0,208,132,.065,.5],[.055,276,184,.045,.19]]};
const piece = {wave:'triangle', notes:[[0,294,294,.055,.38],[.046,440,440,.082,.34]]};
const yes   = {wave:'sine', notes:[[0,659,659,.16,.6],[.09,880,880,.23,.49]]};
const no    = {wave:'triangle', notes:[[0,330,311,.09,.34],[.10,247,247,.14,.32]]};
const crystal = {wave:'sine', notes:[[0,216,148,.065,.38],[.26,880,880,.16,.5],[.34,1319,1319,.26,.4]]};
const finish = {wave:'triangle', notes:[[0,523,523,.13,.42],[.11,659,659,.13,.42],[.22,784,784,.14,.38],[.35,1047,1047,.29,.4]]};
const bridge = {wave:'triangle', notes:[[0,139,83,.11,.6],[.12,196,147,.11,.32],[.24,587,587,.18,.32]]};
const lighthouse = {wave:'sine', notes:[[0,587,587,.32,.52],[.02,1175,1175,.24,.17],[.18,880,880,.42,.38]]};
const cues = {tap,step,piece,yes,no,crystal,finish,bridge,lighthouse};

let enabled = false;
let context, output, generation = 0;
const voices = new Set();

function silence() {
  generation++;
  for (const voice of voices) {
    try { voice.stop(); } catch {}
  }
  voices.clear();
}
export function setSoundEnabled(value) {
  enabled = Boolean(value);
  if (!enabled) silence();
}
export function unlockSound() {
  if (!enabled || document.hidden) return;
  try {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio();
      output = context.createGain();
      output.gain.value = .15;
      output.connect(context.destination);
    }
    if (context.state !== 'running') context.resume().catch(()=>{});
  } catch { /* Audio may be unavailable in this browser. */ }
}
function ring(cue) {
  const start = context.currentTime + .008;
  for (const [offset,from,to,length,volume] of cue.notes) {
    const voice = context.createOscillator();
    const envelope = context.createGain();
    const when = start + offset;
    voice.type = cue.wave;
    voice.frequency.setValueAtTime(from,when);
    if (to !== from) voice.frequency.exponentialRampToValueAtTime(to,when+length);
    envelope.gain.setValueAtTime(.0001,when);
    envelope.gain.exponentialRampToValueAtTime(volume,when+.008);
    envelope.gain.exponentialRampToValueAtTime(.0001,when+length);
    voice.connect(envelope);
    envelope.connect(output);
    voices.add(voice);
    voice.onended = () => { voices.delete(voice); voice.disconnect(); envelope.disconnect(); };
    voice.start(when);
    voice.stop(when+length+.01);
  }
}
export function playSound(name='tap') {
  const cue = cues[name];
  if (!cue || !enabled || !context || document.hidden || voices.size > 14) return;
  if (context.state === 'running') { ring(cue); return; }
  // A first tap can render the next screen before Safari has finished resuming.
  const now = performance.now(), ticket = generation;
  context.resume().then(()=>{
    if (enabled && !document.hidden && generation===ticket && performance.now()-now<400) ring(cue);
  }).catch(()=>{});
}
for (const gesture of ['pointerup','keydown','click']) {
  document.addEventListener(gesture,event=>{if(event.isTrusted)unlockSound();},{capture:true,passive:true});
}
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) {
    silence();
    if (context?.state==='running') context.suspend().catch(()=>{});
  }
});
