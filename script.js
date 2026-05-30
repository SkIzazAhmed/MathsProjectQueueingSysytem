
// ===== Slide Navigation =====
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
const slideTitles = Array.from(slides).map(s => s.dataset.title || 'Untitled');

function navigate(dir) {
  const next = currentSlide + dir;
  if (next < 0 || next >= totalSlides) return;
  slides[currentSlide].classList.remove('active');
  slides[currentSlide].classList.add('prev');
  currentSlide = next;
  slides[currentSlide].classList.remove('prev');
  slides[currentSlide].classList.add('active');
  updateUI();
  // Pause sim when leaving sim slide
  if (window.simRunning !== undefined && typeof window.simRunning === 'boolean') {
    const onSimSlide = slides[currentSlide].id === 'qsim-slide';
    const wasOnSim = slides[currentSlide - dir] && slides[currentSlide - dir].id === 'qsim-slide';
    if (!onSimSlide && window.simRunning) toggleSimInternal(false);
    if (onSimSlide && !window.simRunning && window._wasRunningBefore) toggleSimInternal(true);
    window._wasRunningBefore = onSimSlide ? window._wasRunningBefore : false;
  }
}

function goToSlide(idx) {
  if (idx < 0 || idx >= totalSlides || idx === currentSlide) return;
  slides[currentSlide].classList.remove('active');
  slides[currentSlide].classList.add('prev');
  currentSlide = idx;
  slides[currentSlide].classList.remove('prev');
  slides[currentSlide].classList.add('active');
  updateUI();
  hideJump();
}

function updateUI() {
  const pos = document.getElementById('slide-pos');
  pos.textContent = (currentSlide + 1) + ' / ' + totalSlides;
  document.getElementById('slide-title-bar').textContent = slideTitles[currentSlide];
  document.getElementById('progress-fill').style.width = ((currentSlide + 1) / totalSlides * 100) + '%';
}

// Touch/swipe
let touchStartX = 0, touchStartY = 0;
document.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; touchStartY = e.changedTouches[0].screenY; });
document.addEventListener('touchend', (e) => {
  const dx = touchStartX - e.changedTouches[0].screenX;
  const dy = touchStartY - e.changedTouches[0].screenY;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) navigate(dx > 0 ? 1 : -1);
});

// ===== Keyboard =====
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); navigate(1); }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); navigate(-1); }
  if (e.key === ' ') { e.preventDefault(); navigate(1); }
  if (e.key === 'Home') { goToSlide(0); }
  if (e.key === 'End') { goToSlide(totalSlides - 1); }
  if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
  if (e.key === 'a' || e.key === 'A') { toggleAutoPlay(); }
  if (e.key === 'g' || e.key === 'G') { showJump(); }
  if (e.key === '?') { showHelp(); }
  if (e.key === 'Escape') { hideJump(); hideHelp(); }
});

// ===== Fullscreen =====
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

// ===== Auto-Play =====
let autoTimer = null;
let autoPlaying = false;
function toggleAutoPlay() {
  autoPlaying = !autoPlaying;
  document.getElementById('btn-auto').textContent = autoPlaying ? '⏸ Auto' : '▶ Auto';
  document.getElementById('btn-auto').classList.toggle('active', autoPlaying);
  document.getElementById('auto-indicator').classList.toggle('show', autoPlaying);
  if (autoPlaying) {
    autoTimer = setInterval(() => { navigate(1); }, 4000);
  } else {
    clearInterval(autoTimer);
    autoTimer = null;
  }
}

// ===== Timer =====
let timerStart = Date.now();
let timerInterval = setInterval(() => {
  const elapsed = Math.floor((Date.now() - timerStart) / 1000);
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  document.getElementById('timer-display').textContent = m + ':' + (s < 10 ? '0' : '') + s;
}, 1000);

// ===== Jump Overlay =====
function showJump() {
  const grid = document.getElementById('jump-grid');
  grid.innerHTML = '';
  slideTitles.forEach((title, i) => {
    const btn = document.createElement('button');
    btn.textContent = (i+1) + '. ' + title;
    if (i === currentSlide) btn.className = 'current';
    btn.onclick = () => goToSlide(i);
    grid.appendChild(btn);
  });
  document.getElementById('jump-overlay').classList.add('show');
}
function hideJump() { document.getElementById('jump-overlay').classList.remove('show'); }

// ===== Help Overlay =====
function showHelp() { document.getElementById('help-overlay').classList.add('show'); }
function hideHelp() { document.getElementById('help-overlay').classList.remove('show'); }



// ===== Live Calculator =====
const calcLam = document.getElementById('calc-lam');
const calcMu = document.getElementById('calc-mu');
const calcLamRange = document.getElementById('calc-lam-range');
const calcMuRange = document.getElementById('calc-mu-range');

function updateCalculator() {
  const lam = parseFloat(calcLam.value) || 0.1;
  const mu = parseFloat(calcMu.value) || 0.1;

  calcLamRange.value = Math.min(5, Math.max(0.1, lam));
  calcMuRange.value = Math.min(5, Math.max(0.1, mu));
  if (calcLam.value !== calcLamRange.value) calcLam.value = calcLamRange.value;
  if (calcMu.value !== calcMuRange.value) calcMu.value = calcMuRange.value;

  const rho = lam / mu;
  const stable = rho < 1;
  const rhoPct = (rho * 100).toFixed(1);
  const L = stable ? (lam / (mu - lam)).toFixed(2) : '∞';
  const Lq = stable ? (lam*lam / (mu * (mu - lam))).toFixed(2) : '∞';
  const W = stable ? (1 / (mu - lam)).toFixed(2) : '∞';
  const Wq = stable ? (lam / (mu * (mu - lam))).toFixed(2) : '∞';
  const P0 = stable ? ((1 - rho) * 100).toFixed(1) : '0.0';

  const setVal = (id, val, cls) => {
    const el = document.getElementById(id);
    el.textContent = val;
    el.className = 'crc-value' + (cls ? ' ' + cls : '');
  };

  const statusEl = document.getElementById('calc-status');
  const statusText = document.getElementById('calc-status-text');

  if (!stable) {
    setVal('calc-rho', rhoPct + '%', 'bad');
    setVal('calc-l', '∞', 'bad');
    setVal('calc-lq', '∞', 'bad');
    setVal('calc-w', '∞', 'bad');
    setVal('calc-wq', '∞', 'bad');
    setVal('calc-p0', '0.0%', 'bad');
    statusEl.className = 'highlight-box danger';
    statusText.textContent = `ρ = ${rhoPct}% — UNSTABLE! Queue grows without bound.`;
  } else if (rho >= 0.9) {
    setVal('calc-rho', rhoPct + '%', 'bad');
    setVal('calc-l', L, 'bad');
    setVal('calc-lq', Lq, 'bad');
    setVal('calc-w', W + ' s', 'bad');
    setVal('calc-wq', Wq + ' s', 'bad');
    setVal('calc-p0', P0 + '%', 'bad');
    statusEl.className = 'highlight-box danger';
    statusText.textContent = `ρ = ${rhoPct}% — Near saturation! High latency expected.`;
  } else if (rho >= 0.7) {
    setVal('calc-rho', rhoPct + '%', 'warn');
    setVal('calc-l', L, 'warn');
    setVal('calc-lq', Lq, 'warn');
    setVal('calc-w', W + ' s', 'warn');
    setVal('calc-wq', Wq + ' s', 'warn');
    setVal('calc-p0', P0 + '%', 'warn');
    statusEl.className = 'highlight-box warn';
    statusText.textContent = `ρ = ${rhoPct}% — Building up. Queue grows, latency rising.`;
  } else {
    setVal('calc-rho', rhoPct + '%', 'good');
    setVal('calc-l', L, 'good');
    setVal('calc-lq', Lq, 'good');
    setVal('calc-w', W + ' s', 'good');
    setVal('calc-wq', Wq + ' s', 'good');
    setVal('calc-p0', P0 + '%', 'good');
    statusEl.className = 'highlight-box success';
    statusText.textContent = `ρ = ${rhoPct}% — Stable. System reaches steady-state.`;
  }
}

calcLam.addEventListener('input', updateCalculator);
calcMu.addEventListener('input', updateCalculator);
calcLamRange.addEventListener('input', () => { calcLam.value = calcLamRange.value; updateCalculator(); });
calcMuRange.addEventListener('input', () => { calcMu.value = calcMuRange.value; updateCalculator(); });
updateCalculator();

// ===== Queue Simulation (from queue_animation_explainer.html) =====
const canvas = document.getElementById('qcanvas');
if (canvas) {
const ctx = canvas.getContext('2d');
const W = 680, H = 220;
canvas.width = W; canvas.height = H;

let lam = 0.9, mu = 1.4;
window.simRunning = true;
window._wasRunningBefore = true;
let lastT = null, simT = 0;
let nextArrival = 0;
let queue = [];
let server = null;
let particles = [];
let served = 0;
let waitTimes = [];
let idCount = 0;
let serverBusyTime = 0;
let lastServerBusy = null;

// Queue history for sparkline
let queueHistory = [];
const MAX_HISTORY = 200;
let sparklineCtx = document.getElementById('sparkline-canvas').getContext('2d');

const COLORS = {
  waiting: '#4A90D9',
  serving: '#27AE60',
  arriving: '#E67E22',
  departed: '#BDC3C7',
  track: '#B0BEC5',
  server_box: '#27AE60',
  arrival_zone: '#E67E22',
};

const SERVER_X = 530, SERVER_Y = 110, SERVER_R = 38;
const QUEUE_START_X = 420, QUEUE_Y = 110, QUEUE_SLOT = 38;
const ARRIVAL_X = 60, ARRIVAL_Y = 110;
const PERSON_R = 14;

function makePerson(id) {
  return {
    id, x: ARRIVAL_X, y: ARRIVAL_Y,
    tx: ARRIVAL_X, ty: ARRIVAL_Y,
    state: 'arriving',
    r: PERSON_R,
    alpha: 1,
    arrivalT: simT,
    serveStart: null,
    serviceTime: 0,
    wiggle: Math.random() * Math.PI * 2,
  };
}

function scheduleArrival() { nextArrival = simT + (-Math.log(Math.random()) / lam); }
function scheduleService(person) { person.serviceTime = -Math.log(Math.random()) / mu; person.serveStart = simT; }

function toggleSimInternal(run) {
  window.simRunning = run;
  if (run) { lastT = null; requestAnimationFrame(loop); }
}

function toggleSim() {
  toggleSimInternal(!window.simRunning);
  document.getElementById('btn-toggle').textContent = window.simRunning ? '⏸ Pause' : '▶ Resume';
}

function addManualCustomer() {
  if (!window.simRunning) toggleSimInternal(true);
  const p = makePerson(idCount++);
  p.tx = getQueueX(queue.length);
  p.ty = QUEUE_Y;
  particles.push(p);
  queue.push(p);
}

function resetSim() {
  simT = 0; lastT = null;
  queue = []; server = null; particles = []; served = 0; waitTimes = [];
  idCount = 0; serverBusyTime = 0; lastServerBusy = null;
  queueHistory = [];
  scheduleArrival();
  if (!window.simRunning) toggleSimInternal(true);
  updateStats();
  document.getElementById('btn-toggle').textContent = '⏸ Pause';
}

document.getElementById('lam-sl').addEventListener('input', function() {
  lam = parseFloat(this.value);
  document.getElementById('lam-v').textContent = lam.toFixed(1) + '/s';
  updateInsight();
});
document.getElementById('mu-sl').addEventListener('input', function() {
  mu = parseFloat(this.value);
  document.getElementById('mu-v').textContent = mu.toFixed(1) + '/s';
  updateInsight();
});

// Click on canvas to add customer
canvas.addEventListener('click', addManualCustomer);

function updateStats() {
  const rho = lam / mu;
  const stable = rho < 1;
  document.getElementById('s-rho').textContent = Math.min(99, Math.round(rho * 100)) + '%';
  document.getElementById('s-q').textContent = queue.length;
  document.getElementById('s-sys').textContent = queue.length + (server ? 1 : 0);
  const avgWait = waitTimes.length ? (waitTimes.reduce((a,b)=>a+b,0)/waitTimes.length).toFixed(1)+'s' : '—';
  document.getElementById('s-wq').textContent = avgWait;
  document.getElementById('s-served').textContent = served;

  // Theory comparison
  const Lq_theory = stable ? (lam*lam / (mu * (mu - lam))).toFixed(1) : '∞';
  const Wq_theory = stable ? (lam / (mu * (mu - lam))).toFixed(1) : '∞';
  const L_theory = stable ? (lam / (mu - lam)).toFixed(1) : '∞';
  document.getElementById('s-q-t').textContent = 'theory: Lq=' + Lq_theory;
  document.getElementById('s-wq-t').textContent = 'theory: Wq=' + Wq_theory + 's';
  document.getElementById('s-sys-t').textContent = 'theory: L=' + L_theory;
  updateInsight();
}

function updateInsight() {
  const rho = lam / mu;
  let msg;
  if (rho >= 0.95) msg = `⚠️ Near-saturated (ρ=${(rho*100).toFixed(0)}%). Queue grows without bound!`;
  else if (rho >= 0.75) msg = `Queue building up. ρ=${(rho*100).toFixed(0)}% — server is often busy.`;
  else if (rho >= 0.4) msg = `Balanced. ρ=${(rho*100).toFixed(0)}% — server handles bursts, queue stays short.`;
  else msg = `Server mostly idle (ρ=${(rho*100).toFixed(0)}%). Queue rarely forms.`;
  document.getElementById('insight-text').textContent = msg;
}

function getQueueX(slot) { return QUEUE_START_X - slot * QUEUE_SLOT; }

function update(dt) {
  const speed = 220;
  simT += dt;

  if (simT >= nextArrival) {
    const p = makePerson(idCount++);
    p.tx = getQueueX(queue.length);
    p.ty = QUEUE_Y;
    particles.push(p);
    queue.push(p);
    scheduleArrival();
  }

  if (!server && queue.length > 0) {
    const next = queue.shift();
    next.state = 'serving';
    next.tx = SERVER_X; next.ty = SERVER_Y;
    server = next;
    scheduleService(server);
    if (server.arrivalT !== undefined) {
      const wait = server.serveStart - server.arrivalT;
      if (wait >= 0) waitTimes.push(wait);
      if (waitTimes.length > 50) waitTimes.shift();
    }
    lastServerBusy = simT;
  }

  if (server) {
    serverBusyTime += dt;
    if (simT - server.serveStart >= server.serviceTime) {
      server.state = 'departing';
      server.tx = W + 60; server.ty = SERVER_Y;
      served++;
      server = null;
    }
  }

  queue.forEach((p, i) => { p.tx = getQueueX(i); p.ty = QUEUE_Y; });

  particles.forEach(p => {
    const dx = p.tx - p.x, dy = p.ty - p.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist > 1) {
      const step = Math.min(speed * dt, dist);
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
    } else { p.x = p.tx; p.y = p.ty; }
    if (p.state === 'departing') { p.alpha = Math.max(0, p.alpha - dt * 1.5); }
    p.wiggle += dt * 2;
  });

  particles = particles.filter(p => p.alpha > 0.02);

  // Record queue history
  const totalInSystem = queue.length + (server ? 1 : 0);
  queueHistory.push(totalInSystem);
  if (queueHistory.length > MAX_HISTORY) queueHistory.shift();

  updateStats();
  drawSparkline();
}

function drawSparkline() {
  const sc = sparklineCtx;
  const sw = 680, sh = 32;
  sc.canvas.width = sw; sc.canvas.height = sh;
  sc.clearRect(0, 0, sw, sh);

  if (queueHistory.length < 2) return;
  const maxVal = Math.max(1, ...queueHistory);
  const steps = queueHistory.length;

  sc.beginPath();
  sc.strokeStyle = '#4A90D9';
  sc.lineWidth = 1.5;
  queueHistory.forEach((v, i) => {
    const x = (i / (steps - 1)) * sw;
    const y = sh - (v / maxVal) * (sh - 4) - 2;
    i === 0 ? sc.moveTo(x, y) : sc.lineTo(x, y);
  });
  sc.stroke();

  // Fill under
  sc.lineTo(sw, sh); sc.lineTo(0, sh); sc.closePath();
  sc.fillStyle = 'rgba(74,144,217,0.1)';
  sc.fill();

  // Label
  sc.fillStyle = '#8899b0';
  sc.font = '9px sans-serif';
  sc.textAlign = 'right';
  sc.fillText('queue history →', sw - 4, 10);
}

function drawPerson(p) {
  ctx.save();
  ctx.globalAlpha = p.alpha;

  let fill, ring;
  if (p.state === 'arriving') { fill = COLORS.arriving; ring = '#F39C12'; }
  else if (p.state === 'serving') { fill = COLORS.serving; ring = '#1E8449'; }
  else if (p.state === 'departing') { fill = COLORS.departed; ring = '#95A5A6'; }
  else { fill = COLORS.waiting; ring = '#2980B9'; }

  const bob = (p.state === 'serving') ? Math.sin(p.wiggle) * 2.5 : 0;
  const cy = p.y + bob;

  ctx.beginPath();
  ctx.arc(p.x, cy, p.r + 3, 0, Math.PI * 2);
  ctx.fillStyle = ring + '44';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(p.x, cy, p.r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = `${p.r * 1.1}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('👤', p.x, cy + 1);

  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  const isDark = true;
  const trackCol = '#3D5060';
  const boxBg = '#1A2830';
  const textCol = '#A0B8C8';
  const labelCol = '#C8DCE8';

  ctx.strokeStyle = trackCol;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(ARRIVAL_X + 20, ARRIVAL_Y);
  ctx.lineTo(SERVER_X - SERVER_R - 12, SERVER_Y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = trackCol;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(SERVER_X + SERVER_R + 10, SERVER_Y);
  ctx.lineTo(W - 20, SERVER_Y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = boxBg;
  ctx.strokeStyle = COLORS.arrival_zone + '88';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(ARRIVAL_X - 28, ARRIVAL_Y - 38, 56, 30, 6);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = textCol; ctx.font = '11px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Arrivals (λ)', ARRIVAL_X, ARRIVAL_Y - 23);

  ctx.fillStyle = boxBg;
  ctx.strokeStyle = COLORS.waiting + '88';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(getQueueX(Math.max(queue.length - 1, 4)) - 20, QUEUE_Y - 54,
                QUEUE_START_X - getQueueX(Math.max(queue.length - 1, 4)) + 40, 24, 6);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = textCol;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Queue (waiting room)', (QUEUE_START_X + getQueueX(Math.max(queue.length-1,4)))/2, QUEUE_Y - 42);

  ctx.beginPath();
  ctx.arc(SERVER_X, SERVER_Y, SERVER_R + 8, 0, Math.PI * 2);
  ctx.fillStyle = server ? (COLORS.serving + '22') : (boxBg);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(SERVER_X, SERVER_Y, SERVER_R + 8, 0, Math.PI * 2);
  ctx.strokeStyle = server ? COLORS.serving : COLORS.waiting + '55';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = textCol;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Server (μ)', SERVER_X, SERVER_Y - SERVER_R - 16);

  if (server) {
    const elapsed = simT - server.serveStart;
    const frac = Math.min(1, elapsed / server.serviceTime);
    ctx.beginPath();
    ctx.arc(SERVER_X, SERVER_Y, SERVER_R + 6, -Math.PI/2, -Math.PI/2 + frac * Math.PI * 2);
    ctx.strokeStyle = COLORS.serving;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.fillStyle = textCol;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('→ Departs', W - 55, SERVER_Y - 16);

  const arrowY = SERVER_Y;
  ctx.fillStyle = trackCol;
  ctx.beginPath();
  ctx.moveTo(W - 20, arrowY);
  ctx.lineTo(W - 30, arrowY - 6);
  ctx.lineTo(W - 30, arrowY + 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = textCol;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Queue: ${queue.length}`, 10, 18);
  ctx.textAlign = 'right';
  const rho = lam / mu;
  ctx.fillStyle = rho > 0.9 ? '#E74C3C' : rho > 0.7 ? '#E67E22' : '#27AE60';
  ctx.fillText(`ρ = ${(rho*100).toFixed(0)}%`, W - 10, 18);

  particles.sort((a, b) => (a.state === 'serving' ? 1 : -1));
  particles.forEach(drawPerson);
}

function loop(ts) {
  if (!window.simRunning) return;
  if (lastT !== null) {
    const dt = Math.min((ts - lastT) / 1000, 0.1);
    update(dt);
  }
  lastT = ts;
  draw();
  requestAnimationFrame(loop);
}

resetSim();
requestAnimationFrame(loop);
updateInsight();

// Pause sim when not on sim slide
setTimeout(() => {
  if (slides[currentSlide].id !== 'qsim-slide') {
    toggleSimInternal(false);
    document.getElementById('btn-toggle').textContent = '▶ Resume';
  }
}, 100);
} // canvas check
