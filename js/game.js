// /js/game.js — lógica del juego. Usa soundManager (audio.js) y renderDeskPlushies (plushies.js).

// ===== AJUSTES EDITABLES =====
const CFG = {
  SECONDS_PER_HOUR: 90,      // 90 s = 1 hora de juego → noche de 9 min
  BATTERY_BASE: 0.10,        // % de batería por segundo en reposo
  BATTERY_PER_SYSTEM: 0.07,  // % extra por segundo por cada puerta/luz/monitor activo
  FOXY_KNOCK_DRAIN: 3,       // % extra que gasta cada golpe de Foxy
  FOXY_RUN_SECONDS: 4,       // tiempo que Foxy corre por el Pasillo Oeste (CAM 2A)
  GOLD_WINDOW: 5,            // segundos para subir el monitor ante Golden Freddy
  GOLD_CHECK: 10,            // segundos entre oportunidades de Golden Freddy
  OUTAGE_SECONDS: 12,        // duración del apagón antes del ataque de Freddy
  INTERVAL: { bonnie: 5, chica: 5, foxy: 5, freddy: 3 } // segundos entre oportunidades de moverse
};
const NAMES = { freddy: 'Freddy', bonnie: 'Bonnie', chica: 'Chica', foxy: 'Foxy', golden: 'Golden Freddy' };
// Nivel de IA (0-20) de cada animatrónico por noche
const NIGHTS = {
  1: { freddy: 0, bonnie: 3,  chica: 1,  foxy: 1,  golden: 0 },
  2: { freddy: 0, bonnie: 5,  chica: 5,  foxy: 3,  golden: 1 },
  3: { freddy: 1, bonnie: 7,  chica: 7,  foxy: 5,  golden: 2 },
  4: { freddy: 3, bonnie: 9,  chica: 9,  foxy: 8,  golden: 3 },
  5: { freddy: 5, bonnie: 12, chica: 12, foxy: 10, golden: 5 }
};
const ROOMS = { '1A':'Show Stage', '1B':'Dining Area', '1C':'Pirate Cove', '2A':'West Hall', '2B':'West Hall Corner',
  '3':'Supply Closet', '4A':'East Hall', '4B':'East Hall Corner', '5':'Backstage', '6':'Kitchen', '7':'Restrooms' };
const ROUTES = {
  bonnie: ['1A','1B','5','2A','3','2B','DOOR'],
  chica:  ['1A','1B','7','6','4A','4B','DOOR'],
  freddy: ['1A','1B','7','4A','4B']   // el spec no detalla su ruta: usa el lado derecho hasta 4B
};

// ===== ROSTROS SVG: un solo generador para los 5 animatrónicos =====
const FACE = {   // c = pelaje, d = contorno, m = hocico, e = color de los ojos (editables)
  freddy: { c: '#7a4a2a', d: '#24140a', m: '#c99a6e', e: '#9ad8ff' },
  bonnie: { c: '#5e4aa8', d: '#1b1236', m: '#8f7bd0', e: '#ff4d6d' },
  chica:  { c: '#f2c230', d: '#4a3608', m: '#f7d765', e: '#e8a0ff' },
  foxy:   { c: '#b3382f', d: '#2b0c09', m: '#d9776e', e: '#ffd23f' },
  golden: { c: '#e6b422', d: '#4d3a05', m: '#f0cf63', e: '#ffffff' }
};

// Devuelve el SVG del rostro de k. body=true añade torso y cabeza ladeada (Golden Freddy sentado en la oficina)
function face(k, body) {
  const f = FACE[k], s = `fill="${f.c}" stroke="${f.d}" stroke-width="3"`, hat = k === 'freddy' || k === 'golden';
  const ears = hat ? [28, 92].map(x => `<circle cx="${x}" cy="40" r="15" ${s}/><circle cx="${x}" cy="40" r="7" fill="${f.m}"/>`).join('')            // orejas redondas
    : k === 'bonnie' ? [32, 72].map(x => `<rect x="${x}" y="0" width="16" height="52" rx="8" ${s}/><rect x="${x + 5}" y="8" width="6" height="34" rx="3" fill="${f.m}"/>`).join('')  // orejas largas
    : k === 'foxy' ? `<polygon points="22,50 16,8 50,34" ${s}/><polygon points="98,50 104,8 70,34" ${s}/>`                                              // orejas de zorro
    : `<path d="M50,36 Q46,12 58,22 Q62,6 70,22 Q80,12 72,36Z" ${s}/>`;                                                                                  // mechón de Chica
  const eye = x => `<circle cx="${x}" cy="62" r="11" fill="#050505"/>` + (k === 'golden' ? `<circle cx="${x}" cy="62" r="2.5" fill="#fff"/>`      // ojos vacíos
    : `<circle cx="${x}" cy="62" r="9" fill="${f.e}" opacity=".25"/><circle cx="${x}" cy="62" r="5" fill="${f.e}"/>`);                                   // ojos brillantes
  const patch = k === 'foxy' ? '<ellipse cx="78" cy="62" rx="14" ry="13" fill="#111"/><path d="M26,46 L96,76" stroke="#111" stroke-width="4"/>' : '';  // parche de Foxy
  const nose = k === 'chica' ? `<path d="M46,76 L74,76 L60,92Z" fill="#f08a24" stroke="${f.d}" stroke-width="2"/>` : '<ellipse cx="60" cy="78" rx="8" ry="5" fill="#111"/>';
  const top = hat ? '<rect x="46" y="4" width="28" height="26" fill="#161616"/><rect x="46" y="22" width="28" height="5" fill="#8a1c1c"/><rect x="38" y="30" width="44" height="6" rx="3" fill="#161616"/>' : '';  // sombrero
  const teeth = [0, 1, 2, 3, 4, 5].map(i => `<path d="M${42 + i * 6.5},98 l3.2,7 l3.2,-7z" fill="#fff"/>`).join('');
  const bib = k === 'chica'   // babero de Chica / moño de los demás
    ? `<rect x="34" y="112" width="52" height="30" rx="6" fill="#fff" stroke="#bbb" stroke-width="2"/><text x="60" y="130" font-size="9" font-weight="bold" text-anchor="middle" fill="#d63384">LET'S EAT!</text>`
    : k === 'foxy' ? '' : `<path d="M60,118 l-14,-8 v16z M60,118 l14,-8 v16z" fill="${k === 'bonnie' ? '#d90429' : '#1a1a1a'}"/>`;
  const torso = body ? `<ellipse cx="60" cy="152" rx="40" ry="34" ${s}/><ellipse cx="20" cy="152" rx="10" ry="26" ${s}/><ellipse cx="100" cy="152" rx="10" ry="26" ${s}/>` : '';
  return `<svg viewBox="0 0 120 ${body ? 190 : 150}" class="face">${torso}<g${body ? ' transform="rotate(-10 60 70)"' : ''}>${ears}<ellipse cx="60" cy="70" rx="40" ry="36" ${s}/>${top}<ellipse cx="60" cy="88" rx="23" ry="16" fill="${f.m}"/><g class="face-eye">${eye(42)}${eye(78)}</g>${patch}${nose}<path d="M40,98 Q60,126 80,98Z" fill="#1a0505"/>${teeth}</g>${bib}</svg>`;
}

// Plano del monitor: posición [x, y] de cada cuadro de cámara (viewBox 450x450)
const MAP = { '1A':[153,76], '1B':[127,132], '5':[25,160], '1C':[95,213], '7':[372,168], '6':[367,297],
              '3':[65,312], '2A':[153,338], '2B':[153,380], '4A':[265,338], '4B':[265,380] };

// ===== TECLAS POR DEFECTO (reasignables en "Controles / Teclas") =====
const KEYS_DEFAULT = { doorL: ['KeyA', 'ArrowLeft'], doorR: ['KeyD', 'ArrowRight'], lightL: ['KeyQ'], lightR: ['KeyE'],
                       monitor: ['Space', 'KeyS'], pause: ['KeyP', 'Escape'] };
const KEY_LABELS = { doorL: 'Puerta izquierda', doorR: 'Puerta derecha', lightL: 'Luz izq. / Cámara anterior',
                     lightR: 'Luz der. / Cámara siguiente', monitor: 'Monitor de cámaras', pause: 'Pausa' };

// ===== AJUSTES DEL JUGADOR (se guardan en el navegador) =====
let S = { vol:{ master:.8, sfx:.8, plush:1 }, red:'surrender', plush:['freddy','bonnie','chica'],
          ai:{ freddy:0, bonnie:5, chica:5, foxy:5, golden:0 } };
try { Object.assign(S, JSON.parse(localStorage.getItem('fnaf-web') || '{}')); } catch (e) {}
S.keys = JSON.parse(JSON.stringify({ ...KEYS_DEFAULT, ...(S.keys || {}) }));   // teclas: por defecto + las guardadas
const save = () => { try { localStorage.setItem('fnaf-web', JSON.stringify(S)); } catch (e) {} };

const $ = id => document.getElementById(id);
const roll = () => 1 + Math.floor(Math.random() * 20);
let G = null, timer = null;   // G = estado de la noche en curso

// Muestra una pantalla y oculta las demás
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $('game').dataset.s = id; }

// Mensaje corto sobre la pantalla
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2500); }

// ===== MENÚS =====
function buildMenus() {
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
  // Selector de noche con indicador visual + botón JUGAR
  $('nights').innerHTML = ['1','2','3','4','5','custom'].map(n => `<button class="chip" data-n="${n}">${n === 'custom' ? 'CUSTOM' : 'NOCHE ' + n}</button>`).join('');
  const pick = n => { S.night = n; document.querySelectorAll('.chip').forEach(c => c.classList.toggle('sel', c.dataset.n === n)); save(); };
  $('nights').onclick = e => { if (e.target.dataset.n) pick(e.target.dataset.n); };
  pick(S.night || '1');
  $('b-play').onclick = () => startNight(S.night);
  $('menu-ghost').innerHTML = face('freddy'); $('gold').innerHTML = face('golden', true);
  // Personalización: sliders de IA y selección de peluches
  $('ai-sliders').innerHTML = Object.keys(NAMES).map(k =>
    `<label>${NAMES[k]}<input type="range" min="0" max="20" value="${S.ai[k]}" data-ai="${k}"><b>${S.ai[k]}</b></label>`).join('');
  $('ai-sliders').oninput = e => { const k = e.target.dataset.ai; if (!k) return;
    S.ai[k] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value; save(); };
  $('plush-picks').innerHTML = Object.keys(PLUSHIE_SVGS).map(k =>
    `<label><input type="checkbox" value="${k}" ${S.plush.includes(k) ? 'checked' : ''}>${k}</label>`).join('');
  $('plush-picks').onchange = () => { S.plush = [...document.querySelectorAll('#plush-picks input:checked')].map(i => i.value); save(); };
  // Configuración: volúmenes, botón rojo, pantalla completa
  ['master','sfx','plush'].forEach(t => { const el = $('vol-' + t); el.value = S.vol[t] * 100; soundManager.setVolume(t, S.vol[t]);
    el.oninput = () => { S.vol[t] = el.value / 100; soundManager.setVolume(t, S.vol[t]); save(); }; });
  $('red-mode').value = S.red; $('red-mode').onchange = () => { S.red = $('red-mode').value; save(); };
  $('btn-fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  // Plano de cámaras (SVG, líneas blancas): se crea una sola vez para que los clics no se pierdan al refrescar
  const cm = k => { const [x, y] = MAP[k]; return `<g class="cm" data-cam="${k}"><rect x="${x}" y="${y}" width="62" height="34"/><text x="${x + 31}" y="${y + 14}">CAM</text><text x="${x + 31}" y="${y + 28}">${k}</text></g>`; };
  $('cam-map').innerHTML = `<svg viewBox="0 0 450 450"><rect class="room" x="105" y="130" width="245" height="145"/>
    <path class="ln" d="M184 110V130M87 177H105M372 185H350M367 314H350V275M184 338V275M296 338V275M127 329H153M184 372V380"/>
    ${Object.keys(MAP).map(cm).join('')}
    <rect class="you" x="215" y="380" width="46" height="46"/><text x="238" y="398">YOU</text><rect x="233" y="406" width="10" height="10" fill="#fff"/></svg>`;
  $('cam-map').onclick = e => { const g = e.target.closest('[data-cam]'); if (g) selectCam(g.dataset.cam); };
}

// ===== INICIO / FIN DE NOCHE =====
function startNight(n) {
  soundManager.init();                         // el audio necesita un gesto del usuario
  clearInterval(timer);
  G = { n, ai: n === 'custom' ? { ...S.ai } : { ...NIGHTS[n] }, t: 0, bat: 100,
        dL: false, dR: false, lL: false, lR: false, cam: false, cur: '1A', fan: true,
        outage: false, outT: 0, over: false, test: S.red === 'test', pend: null,
        pos: { bonnie: 0, chica: 0, freddy: 0 }, fox: { stage: 0, run: false, t: 0 },
        gold: { armed: false, inOffice: false, t: 0 },
        acc: { bonnie: 0, chica: 0, freddy: 0, foxy: 0, golden: 0 }, last: Date.now() };
  renderDeskPlushies(S.plush, 'desk-plushies');
  soundManager.toggleFan(true);
  G.paused = false; $('pause').classList.remove('on'); closeKeys();
  show('play'); render();
  timer = setInterval(tick, 100);
}

// Derrota: muestra SIEMPRE el motivo. En modo prueba solo avisa y ejecuta fix() para seguir jugando.
function lose(msg, fix, force) {
  if (G.test && !force) { toast('🧪 Modo prueba: ' + msg); if (fix) fix(); return; }
  G.over = true; clearInterval(timer);
  $('over-msg').textContent = msg;
  $('b-retry').onclick = () => startNight(G.n);
  if (force) { soundManager.stopAllContinuous(); return show('over'); }   // rendirse: sin jumpscare
  soundManager.playJumpscare();
  const who = (msg.match(/Golden|Bonnie|Chica|Foxy|Freddy/) || ['Freddy'])[0].toLowerCase();   // quién ataca, según el motivo
  $('jump').innerHTML = face(who); $('jump').classList.add('on');                                // jumpscare a pantalla completa
  setTimeout(() => { $('jump').classList.remove('on'); show('over'); }, 1100);
}

function win() {
  if (G.over) return;
  G.over = true; clearInterval(timer); soundManager.stopAllContinuous();
  const n = G.n, next = n !== 'custom' && +n < 5;
  $('win-msg').textContent = n === 'custom' ? '¡Sobreviviste la Custom Night!' : `¡Sobreviviste a la noche ${n}!`;
  $('b-next').style.display = next ? '' : 'none';
  $('b-next').onclick = () => startNight(String(+n + 1));
  show('win');
}

// ===== BUCLE PRINCIPAL (cada 100 ms) =====
const usage = () => (G.dL ? 1 : 0) + (G.dR ? 1 : 0) + (G.lL ? 1 : 0) + (G.lR ? 1 : 0) + (G.cam ? 1 : 0);

function tick() {
  if (!G || G.over) return;
  if (G.paused) { G.last = Date.now(); return; }   // en pausa el tiempo no avanza
  const now = Date.now(), dt = Math.min((now - G.last) / 1000, 0.5); G.last = now;
  G.t += dt;
  if (G.t >= 6 * CFG.SECONDS_PER_HOUR) return win();
  if (G.outage) {   // apagón: cuenta atrás hasta el ataque de Freddy
    G.outT -= dt;
    if (G.outT <= 0) lose('Te quedaste sin batería y Freddy te atacó', () => { G.outage = false; G.bat = 50; soundManager.stopToreadorMarch(); });
    return render();
  }
  G.bat -= (CFG.BATTERY_BASE + usage() * CFG.BATTERY_PER_SYSTEM) * dt;
  if (G.bat <= 0) { G.bat = 0; return outage(); }
  for (const a of ['bonnie', 'chica', 'foxy', 'freddy']) {   // oportunidades de movimiento: sale un d20 ≤ nivel de IA
    G.acc[a] += dt;
    if (G.acc[a] >= CFG.INTERVAL[a]) { G.acc[a] = 0; if (roll() <= G.ai[a]) move(a); if (G.over) return; }
  }
  G.acc.golden += dt;
  if (G.acc.golden >= CFG.GOLD_CHECK) { G.acc.golden = 0; if (roll() <= G.ai.golden) G.gold.armed = true; }
  if (G.fox.run) { G.fox.t -= dt; if (G.fox.t <= 0) foxyArrive(); }
  if (G.gold.inOffice) { G.gold.t -= dt;
    if (G.gold.t <= 0) lose('No subiste el monitor a tiempo para evitar a Golden Freddy', () => { G.gold.inOffice = false; }); }
  render();
}

// Apagón: todo se apaga, puertas abiertas, cámaras caen; después suena la marcha del torero
function outage() {
  G.outage = true; G.outT = CFG.OUTAGE_SECONDS; G.dL = G.dR = G.lL = G.lR = G.fan = false;
  if (G.cam) setCam(false, true);
  soundManager.playPowerOutage();
  const g = G; setTimeout(() => { if (G === g && !g.over && g.outage) soundManager.playToreadorMarch(); }, 3000);
  render();
}

// ===== ANIMATRÓNICOS =====
function move(a) {
  if (G.outage) return;
  if (a === 'foxy') return foxyStep();
  const r = ROUTES[a], p = G.pos[a];
  if (a === 'freddy') { if (p < r.length - 1) G.pos.freddy++; else freddyAtCorner(); return; }
  if (r[p] === 'DOOR') return atDoor(a);
  G.pos[a]++;
}

// Bonnie (izq.) y Chica (der.) en la puerta: si está cerrada se retiran a 1B; si no, atacan
function atDoor(a) {
  const left = a === 'bonnie', closed = left ? G.dL : G.dR;
  const msg = left ? 'Te atacó Bonnie por la puerta izquierda' : 'Te atacó Chica por la puerta derecha';
  if (closed) { G.pos[a] = 1; return; }
  if (G.cam) G.pend = { who: a, msg };      // ataca al bajar el monitor
  else lose(msg, () => { G.pos[a] = 1; });
}

// Freddy en 4B: entra si la puerta derecha está abierta mientras miras las cámaras
function freddyAtCorner() {
  if (G.dR) { G.pos.freddy = 3; return; }
  if (G.cam) lose('Freddy entró por la puerta derecha mientras mirabas las cámaras', () => { G.pos.freddy = 3; });
}

// Foxy avanza una fase solo si no lo vigilas en CAM 1C; en la fase 4 corre por CAM 2A
function foxyStep() {
  const f = G.fox;
  if (f.run || (G.cam && G.cur === '1C')) return;
  if (++f.stage >= 4) { f.run = true; f.t = CFG.FOXY_RUN_SECONDS; }
}
function foxyArrive() {
  const f = G.fox; f.run = false;
  if (G.dL) { soundManager.playFoxyKnock(); G.bat = Math.max(0, G.bat - CFG.FOXY_KNOCK_DRAIN); f.stage = 1; toast('Foxy golpea la puerta izquierda'); }
  else lose('Foxy corrió hacia tu oficina porque no cerraste la puerta izquierda', () => { f.stage = 1; });
}

// ===== CONTROLES =====
const free = () => G && !G.over && !G.outage && !G.cam;   // oficina disponible (monitor abajo y con energía)
function door(s)  { if (!free()) return; G['d' + s] = !G['d' + s]; soundManager.playDoor(); render(); }
function light(s) {
  if (!free()) return;
  const o = s === 'L' ? 'R' : 'L';
  G['l' + s] = !G['l' + s]; if (G['l' + s]) G['l' + o] = false;   // encender una luz apaga la otra
  soundManager.toggleLightSound(G.lL || G.lR); render();
}

function setCam(on, quiet) {
  if (!G || G.over || G.cam === on || (on && G.outage)) return;
  G.cam = on;
  if (!quiet) soundManager.playCameraFlip(on);
  if (on) {
    G.lL = G.lR = false; soundManager.toggleLightSound(false);   // con el monitor arriba no hay luces
    if (G.gold.inOffice) { G.gold.inOffice = false; G.gold.armed = false; }   // subir el monitor aleja a Golden Freddy
  } else {
    if (G.cur === '2B' && G.gold.armed) { G.gold.inOffice = true; G.gold.t = CFG.GOLD_WINDOW; G.gold.armed = false; }
    if (G.pend) { const g = G;      // pequeña ventana para cerrar la puerta antes del ataque
      setTimeout(() => { if (G !== g || g.over || g.cam || !g.pend) return;
        const w = g.pend.who, closed = w === 'bonnie' ? g.dL : g.dR;
        if (closed) { g.pos[w] = 1; g.pend = null; } else lose(g.pend.msg, () => { g.pos[w] = 1; g.pend = null; }); }, 900); }
  }
  render();
}
function selectCam(id) { if (G.cur === '2B' && id !== '2B') G.gold.armed = false; G.cur = id; render(); }

function redButton() {
  if (!G || G.over) return;
  soundManager.playRedButton();
  if (S.red === 'surrender') lose('Te rendiste usando el botón rojo', null, true);
  else if (S.red === 'instant') win();
  else { G.t = (Math.floor(G.t / CFG.SECONDS_PER_HOUR) + 1) * CFG.SECONDS_PER_HOUR; toast('🧪 Modo prueba: +1 hora (no mueres)'); }
}

// ===== DIBUJO =====
function render() {
  const h = Math.floor(G.t / CFG.SECONDS_PER_HOUR);
  $('h-time').textContent = (h === 0 ? 12 : h) + ' AM';
  $('h-night').textContent = G.n === 'custom' ? 'Custom Night' : 'Noche ' + G.n;
  $('h-bat').textContent = 'Batería: ' + Math.ceil(G.bat) + '%';
  $('h-use').textContent = 'Uso: ' + '▮'.repeat(1 + usage());
  $('door-l').classList.toggle('closed', G.dL); $('door-r').classList.toggle('closed', G.dR);
  $('fan').classList.toggle('spin', G.fan);
  $('monitor').classList.toggle('on', G.cam);
  $('cam-toggle').textContent = G.cam ? '▼ BAJAR MONITOR' : '▲ CÁMARAS';
  $('office').classList.toggle('dark', G.outage);
  $('gold').classList.toggle('on', G.gold.inOffice);
  // Las luces solo revelan a Bonnie (izq.) y Chica (der.); Foxy y Freddy no aparecen
  hall('l', G.lL, ROUTES.bonnie[G.pos.bonnie] === 'DOOR', 'BONNIE');
  hall('r', G.lR, ROUTES.chica[G.pos.chica] === 'DOOR', 'CHICA');
  if (G.cam) renderCam();
}
function hall(side, lit, present, who) {   // who = 'BONNIE' / 'CHICA'
  const el = $('hall-' + side); el.classList.toggle('lit', lit);
  const k = lit && present ? who.toLowerCase() : '';
  if (el.dataset.k !== k) { el.dataset.k = k; el.innerHTML = k ? face(k) : ''; }
}
// Dibuja la cámara activa: nombre de la sala (arriba izq.) y los rostros de quienes estén ahí
function renderCam() {
  const id = G.cur, who = [];
  if (!G.outage) {
    ['bonnie', 'chica', 'freddy'].forEach(a => { if (ROUTES[a][G.pos[a]] === id) who.push(a); });
    if ((id === '1C' && !G.fox.run) || (id === '2A' && G.fox.run)) who.push('foxy');
  }
  const poster = id === '2B' && G.gold.armed && !G.outage;
  const sig = [id, G.outage, who, poster, G.fox.stage].join('|');   // solo redibuja si algo cambió
  if (sig !== G.sig) {
    G.sig = sig;
    let body = G.outage ? '<p class="msg">SIN SEÑAL</p>' : id === '6' ? '<p class="msg">🔊 SOLO AUDIO</p>'
      : who.map(a => `<div class="ca">${face(a)}${a === 'foxy' && id === '1C' ? '<br>fase ' + G.fox.stage : ''}</div>`).join('');
    if (poster) body += `<div class="poster">${face('golden')}</div>`;
    $('cam-view').innerHTML = `<div class="cam-name">${ROOMS[id]}</div>${body}`;
  }
  document.querySelectorAll('#cam-map .cm').forEach(g => g.classList.toggle('sel', g.dataset.cam === id));
}

// ===== PAUSA Y CONTROLES =====
// Pausa / reanuda la partida (congela el bucle y el audio)
function togglePause() {
  if (!G || G.over) return;
  G.paused = !G.paused;
  $('pause').classList.toggle('on', G.paused);
  if (!G.paused) { closeKeys(); G.last = Date.now(); }
  const c = soundManager.ctx; if (c) G.paused ? c.suspend() : c.resume();
}
// Sale de la partida al menú principal
function quitToMenu() {
  G.over = true; G.paused = false; clearInterval(timer);
  $('pause').classList.remove('on'); closeKeys();
  const c = soundManager.ctx; if (c) c.resume();
  soundManager.stopAllContinuous(); show('menu');
}
// Con el monitor abierto, las teclas de luz cambian de cámara: d = -1 (anterior) o +1 (siguiente)
function camStep(d) {
  if (!G.cam || G.outage) return;
  const ids = Object.keys(ROOMS);
  selectCam(ids[(ids.indexOf(G.cur) + d + ids.length) % ids.length]);
}
// Menú de teclas: cada acción tiene 2 casillas; clic → pulsar la tecla nueva (Esc cancela, Retroceso borra)
let capture = null;
const keyName = c => ({ Space: 'Espacio', Escape: 'Esc', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' })[c] || c.replace(/^(Key|Digit)/, '');
function buildKeys() {
  $('keys-list').innerHTML = Object.keys(KEY_LABELS).map(a => `<div class="kr"><span>${KEY_LABELS[a]}</span>` +
    [0, 1].map(i => `<button data-a="${a}" data-i="${i}">${S.keys[a][i] ? keyName(S.keys[a][i]) : '—'}</button>`).join('') + '</div>').join('');
}
function openKeys() { capture = null; $('keys-msg').textContent = ''; buildKeys(); $('keys').classList.add('on'); }
function closeKeys() { capture = null; $('keys').classList.remove('on'); }
function assignKey(code) {
  const { a, i } = capture; capture = null; $('keys-msg').textContent = '';
  if (code === 'Backspace' || code === 'Delete') { S.keys[a][i] = ''; save(); }
  else if (code !== 'Escape') {
    const dup = Object.keys(S.keys).find(x => S.keys[x].some((k, j) => k === code && !(x === a && j === i)));   // evita teclas duplicadas
    if (dup) $('keys-msg').textContent = `«${keyName(code)}» ya está en «${KEY_LABELS[dup]}»`;
    else { S.keys[a][i] = code; save(); }
  }
  buildKeys();
}

// ===== EVENTOS Y ARRANQUE =====
$('b-door-l').onclick = () => door('L'); $('b-door-r').onclick = () => door('R');
$('b-light-l').onclick = () => light('L'); $('b-light-r').onclick = () => light('R');
$('cam-toggle').onclick = () => setCam(!G.cam);
$('red-btn').onclick = redButton;
$('fan').onclick = () => { if (!G || G.over || G.outage) return; G.fan = !G.fan; soundManager.toggleFan(G.fan); render(); };  // solo ambiental: no gasta batería
// Teclado: busca la acción de la tecla pulsada (e.repeat evita repeticiones al mantenerla)
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (capture) { e.preventDefault(); return assignKey(e.code); }
  if (!G || G.over || !$('play').classList.contains('on')) return;
  const act = Object.keys(S.keys).find(a => S.keys[a].includes(e.code));
  if (!act) return;
  e.preventDefault();
  if (act === 'pause') return togglePause();
  if (G.paused) return;
  if (act === 'monitor') setCam(!G.cam);
  else if (act === 'doorL') door('L');
  else if (act === 'doorR') door('R');
  else if (act === 'lightL') G.cam ? camStep(-1) : light('L');
  else if (act === 'lightR') G.cam ? camStep(1) : light('R');
});
addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b) b.blur(); });   // el foco de un botón no debe robar Espacio/Enter
$('b-resume').onclick = togglePause; $('b-quit').onclick = quitToMenu;
$('b-pkeys').onclick = openKeys; $('b-mkeys').onclick = openKeys; $('b-kback').onclick = closeKeys;
$('b-kreset').onclick = () => { S.keys = JSON.parse(JSON.stringify(KEYS_DEFAULT)); save(); buildKeys(); };
$('keys-list').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  capture = { a: b.dataset.a, i: +b.dataset.i }; b.textContent = '…'; $('keys-msg').textContent = 'Pulsa la nueva tecla (Esc cancela, Retroceso borra)'; };
buildMenus();
