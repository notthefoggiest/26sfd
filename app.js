'use strict';
/* JAHRESRÜCKBLICK 2026 – 8bit Flaschendreh */

const COLORS = ['#00ffff','#ff00ff','#ffff00','#00ff00','#ff6600','#ff0066','#7df9ff','#b6ff00'];
const state = { players: [], current: null, spinning: false, round: 1, history: [], audio: null };

const $ = id => document.getElementById(id);

/* ---------- 8-BIT SOUND (WebAudio) ---------- */
function ac(){
  if(!state.audio){
    const AC = window.AudioContext || window.webkitAudioContext;
    if(AC) state.audio = new AC();
  }
  if(state.audio && state.audio.state === 'suspended') state.audio.resume();
  return state.audio;
}
function beep(freq, dur, type, vol, when){
  try{
    const c = ac(); if(!c) return;
    const t = c.currentTime + (when || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.07, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.08));
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + (dur || 0.08) + 0.05);
  }catch(e){}
}
const sfx = {
  click: () => beep(660, 0.05, 'square', 0.05),
  tick:  () => beep(700 + Math.random()*300, 0.03, 'square', 0.025),
  win:   () => { beep(523,0.10,'square',0.08); beep(659,0.10,'square',0.08,0.10); beep(784,0.10,'square',0.08,0.20); beep(1047,0.35,'square',0.08,0.30); },
  draw:  () => { beep(392,0.08,'triangle',0.07); beep(587,0.14,'triangle',0.07,0.09); }
};

/* ---------- Musik läuft durchgehend, stumm schaltbar ---------- */
const music = $('menu-music');
music.volume = 0.5;
music.loop = true;
function playMusic(){
  const p = music.play();
  if(p && p.catch) p.catch(() => {});
}
document.addEventListener('pointerdown', function once(){
  playMusic();
  document.removeEventListener('pointerdown', once);
});
playMusic();

$('btn-mute').addEventListener('click', (e) => {
  e.stopPropagation();
  music.muted = !music.muted;
  $('btn-mute').textContent = music.muted ? 'SOUND: AUS' : 'SOUND: AN';
  if(!music.muted) playMusic();
  sfx.click();
});

/* ---------- Screens ---------- */
function show(id){
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
  window.scrollTo(0,0);
  playMusic();
}

$('screen-splash').addEventListener('click', () => {
  sfx.click();
  show('screen-setup');
});

/* ---------- Setup ---------- */
let count = 4;
function renderNames(){
  $('player-count').textContent = count;
  const box = $('name-inputs');
  box.innerHTML = '';
  for(let i = 0; i < count; i++){
    const inp = document.createElement('input');
    inp.className = 'name';
    inp.maxLength = 12;
    inp.placeholder = 'SPIELER*IN ' + (i+1);
    inp.style.borderColor = COLORS[i % COLORS.length];
    inp.style.color = COLORS[i % COLORS.length];
    inp.value = state.players[i] ? state.players[i].name : '';
    inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase(); });
    box.appendChild(inp);
  }
}
$('btn-minus').addEventListener('click', () => { if(count > 2){ count--; sfx.click(); renderNames(); } });
$('btn-plus').addEventListener('click', () => { if(count < 8){ count++; sfx.click(); renderNames(); } });

$('btn-start').addEventListener('click', () => {
  sfx.click();
  const inputs = document.querySelectorAll('#name-inputs input');
  state.players = [];
  inputs.forEach((inp, i) => {
    state.players.push({
      name: (inp.value.trim() || ('SPIELER*IN ' + (i+1))).toUpperCase(),
      color: COLORS[i % COLORS.length]
    });
  });
  state.round = 1;
  state.history = [];
  buildWheel();
  updateTopbar();
  show('screen-game');
});

/* ---------- Tortenkreis (SVG) ---------- */
const NS = 'http://www.w3.org/2000/svg';
function polar(cx, cy, r, deg){
  const a = (deg - 90) * Math.PI / 180;
  return [cx + r*Math.cos(a), cy + r*Math.sin(a)];
}

function buildWheel(){
  const svg = $('wheel');
  svg.innerHTML = '';
  const n = state.players.length, seg = 360 / n, R = 168, cx = 200, cy = 200;
  for(let i = 0; i < n; i++){
    const a0 = i * seg, a1 = (i+1) * seg;
    const p0 = polar(cx, cy, R, a0), p1 = polar(cx, cy, R, a1);
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', 'M ' + cx + ' ' + cy + ' L ' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) +
      ' A ' + R + ' ' + R + ' 0 ' + (seg > 180 ? 1 : 0) + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + ' Z');
    path.setAttribute('fill', state.players[i].color);
    path.setAttribute('stroke', state.players[i].color);
    path.setAttribute('class', 'seg');
    path.dataset.i = i;
    svg.appendChild(path);

    const mid = a0 + seg/2;
    const tp = polar(cx, cy, R - 36, mid);
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('x', tp[0].toFixed(2));
    t.setAttribute('y', tp[1].toFixed(2));
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('class', 'seg-label');
    t.setAttribute('fill', state.players[i].color);
    let rot = mid;
    if(rot > 90 && rot < 270) rot += 180;
    t.setAttribute('transform', 'rotate(' + rot.toFixed(1) + ' ' + tp[0].toFixed(2) + ' ' + tp[1].toFixed(2) + ')');
    t.textContent = state.players[i].name.slice(0, 10);
    svg.appendChild(t);
  }
  const hub = document.createElementNS(NS, 'circle');
  hub.setAttribute('cx', cx); hub.setAttribute('cy', cy); hub.setAttribute('r', 42);
  hub.setAttribute('class', 'hub');
  svg.appendChild(hub);

  const g = document.createElementNS(NS, 'g');
  g.setAttribute('id', 'bottle');
  g.innerHTML =
    '<polygon points="194,52 206,52 206,104 221,128 221,170 179,170 179,128 194,104" fill="#eaffea" stroke="#00ff00" stroke-width="4" stroke-linejoin="round"/>' +
    '<polygon points="191,36 209,36 209,52 191,52" fill="#ff00ff"/>' +
    '<rect x="186" y="140" width="28" height="8" fill="#00ffff"/>';
  svg.appendChild(g);
}

/* ---------- Drehen ---------- */
const norm = a => ((a % 360) + 360) % 360;
function setBottle(a){ $('bottle').setAttribute('transform', 'rotate(' + a + ' 200 200)'); }
function segOf(a, n){ return Math.floor(norm(a) / (360 / n)); }
function clearHit(){ document.querySelectorAll('.seg.hit').forEach(s => s.classList.remove('hit')); }

function spin(){
  if(state.spinning) return;
  state.spinning = true;
  playMusic();
  sfx.click();
  $('btn-spin').disabled = true;
  clearHit();

  const n = state.players.length, seg = 360 / n;
  const target = Math.floor(Math.random() * n);
  const full = 5 + Math.floor(Math.random() * 3);
  const jitter = (Math.random() - 0.5) * seg * 0.7;
  const targetAngle = full * 360 + target * seg + seg / 2 + jitter;
  const dur = 3200 + Math.random() * 1300;
  let t0 = performance.now();
  let lastSeg = -1;

  function frame(now){
    const t = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - t, 4);
    const angle = e * targetAngle;
    setBottle(angle);
    const cur = segOf(angle, n);
    if(cur !== lastSeg){ lastSeg = cur; if(t < 0.985) sfx.tick(); }
    if(t < 1){ requestAnimationFrame(frame); } else { finishSpin(target); }
  }
  requestAnimationFrame(frame);
}

function finishSpin(target){
  state.spinning = false;
  state.current = state.players[target];
  sfx.win();
  const segEl = document.querySelector('.seg[data-i="' + target + '"]');
  if(segEl) segEl.classList.add('hit');
  $('btn-spin').disabled = false;
  openCard();
}

$('btn-spin').addEventListener('click', spin);

/* ---------- Flasche per Finger flicken ---------- */
let flick = null;
let flickAngle = 0;
function pointerAngle(e){
  const r = $('wheel').getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let a = Math.atan2(e.clientX - cx, -(e.clientY - cy)) * 180 / Math.PI;
  if(a < 0) a += 360;
  return a;
}
function onFlickDown(e){
  if(state.spinning) return;
  flick = { lastA: pointerAngle(e), lastT: performance.now(), angle: flickAngle, vel: 0, lastSeg: segOf(flickAngle, state.players.length) };
  try{ $('wheel-wrap').setPointerCapture(e.pointerId); }catch(_){}
  e.preventDefault();
}
function onFlickMove(e){
  if(!flick) return;
  const a = pointerAngle(e), t = performance.now();
  let d = a - flick.lastA;
  if(d > 180) d -= 360;
  if(d < -180) d += 360;
  const dt = Math.max(0.008, (t - flick.lastT) / 1000);
  flick.vel = flick.vel * 0.7 + (d / dt) * 0.3;
  flick.angle += d;
  flick.lastA = a; flick.lastT = t;
  flickAngle = flick.angle;
  setBottle(flick.angle);
  const s = segOf(flick.angle, state.players.length);
  if(s !== flick.lastSeg){ flick.lastSeg = s; sfx.tick(); }
  e.preventDefault();
}
function onFlickUp(){
  if(!flick) return;
  const v = flick.vel, startA = flick.angle;
  flick = null;
  if(state.spinning || Math.abs(v) < 150) return;
  state.spinning = true;
  playMusic();
  $('btn-spin').disabled = true;
  clearHit();
  let omega = v, angle = startA, t0 = performance.now();
  let lastSeg = segOf(angle, state.players.length);
  function frame(now){
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
    omega *= Math.exp(-1.7 * dt);
    angle += omega * dt;
    setBottle(angle);
    const s = segOf(angle, state.players.length);
    if(s !== lastSeg){ lastSeg = s; sfx.tick(); }
    if(Math.abs(omega) < 8){ finishSpin(segOf(angle, state.players.length)); return; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
$('wheel-wrap').addEventListener('pointerdown', onFlickDown);
$('wheel-wrap').addEventListener('pointermove', onFlickMove);
$('wheel-wrap').addEventListener('pointerup', onFlickUp);
$('wheel-wrap').addEventListener('pointercancel', () => { flick = null; });

/* ---------- Karte wählen & ziehen ---------- */
function openCard(){
  $('card-player').textContent = state.current.name + ' IST DRAN!';
  $('card-player').style.color = state.current.color;
  $('choice').classList.remove('hidden');
  $('card').classList.add('hidden');
  show('screen-card');
}

function drawCard(kind){
  playMusic();
  sfx.draw();
  const list = (kind === 'reflexion') ? REFLECTIONS : ACTIONS;
  const card = list[Math.floor(Math.random() * list.length)];
  $('choice').classList.add('hidden');
  $('card').classList.remove('hidden');
  const typeEl = $('card-type');
  if(kind === 'reflexion'){ typeEl.textContent = '✦ REFLEXION'; typeEl.style.color = '#ff00ff'; }
  else { typeEl.textContent = '⚡ AKTION'; typeEl.style.color = '#00ffff'; }
  $('card-text').textContent = card;
}
$('btn-reflexion').addEventListener('click', () => drawCard('reflexion'));
$('btn-aktion').addEventListener('click', () => drawCard('aktion'));

$('btn-done').addEventListener('click', () => {
  sfx.click();
  state.history.push(state.current.name);
  state.round++;
  updateTopbar();
  show('screen-game');
});

$('btn-reset').addEventListener('click', () => {
  sfx.click();
  state.players = [];
  state.current = null;
  state.spinning = false;
  state.round = 1;
  state.history = [];
  count = 4;
  renderNames();
  updateTopbar();
  show('screen-setup');
});

function updateTopbar(){
  $('round-info').textContent = 'RUNDE ' + state.round;
  $('history').innerHTML = state.history.map(h => '<span class="chip">✔ ' + h + '</span>').join('');
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', renderNames);
} else {
  renderNames();
}
