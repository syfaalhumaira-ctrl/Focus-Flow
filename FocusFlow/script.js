// ========== PAGE NAVIGATION ==========
function goTo(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// 1.  ========== TIMER CONFIG ==========
const MODES = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
const MODE_LABELS = { focus: 'Focus session', short: 'Short break', long: 'Long break' };
const CIRC = 2 * Math.PI * 95;

let mode = 'focus';
let totalSecs = MODES.focus;
let remaining = MODES.focus;
let running = false;
let timerInterval = null;

let stats = { sessions: 0, minutes: 0, tasks: 0, breaks: 0 };
let tasks = [];
let history = [];

// ========== HELPERS ==========
function fmt(s) {
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

// ========== RING & DISPLAY ==========
function updateRing() {
  const pct = remaining / totalSecs;
  const offset = (1 - pct) * CIRC;
  document.getElementById('ringFill').setAttribute('stroke-dashoffset', offset.toFixed(2));
}

function updateDisplay() {
  document.getElementById('timerDisplay').textContent = fmt(remaining);
  updateRing();
}

//( 1. ========== MODE ========== CODING PENTING)
function setMode(m) {
  if (running) { clearInterval(timerInterval); running = false; }
  mode = m;
  totalSecs = MODES[m];
  remaining = MODES[m];

  // Update badge
  const badge = document.getElementById('sessionBadge');
  const dot = document.getElementById('sessionDot');
  badge.className = 'session-badge sb-' + m;
  dot.className = 'session-indicator si-' + m;
  document.getElementById('sessionLabel').textContent = MODE_LABELS[m];

  // Update tabs & pills
  ['focus', 'short', 'long'].forEach(x => {
    document.getElementById('dtab-' + x).className = 'dtab' + (x === m ? ' ' + x + '-active' : '');
    document.getElementById('mp-' + x).className = 'mode-pill' + (x === m ? ' mp-' + x : '');
  });

  document.getElementById('playIcon').className = 'ti ti-player-play';
  document.getElementById('timerStatus').textContent = 'ready to start';
  updateDisplay();
}

//( 2. ========== TIMER CONTROLS ========== CODING PENTING )

function toggleTimer() {
  if (running) {
    clearInterval(timerInterval);
    running = false;
    document.getElementById('playIcon').className = 'ti ti-player-play';
    document.getElementById('timerStatus').textContent = 'paused';
  } else {
    running = true;
    document.getElementById('playIcon').className = 'ti ti-player-pause';
    document.getElementById('timerStatus').textContent = 'in progress...';
    timerInterval = setInterval(() => {
      remaining--;
      updateDisplay();
      if (remaining <= 0) {
        clearInterval(timerInterval);
        running = false;
        document.getElementById('playIcon').className = 'ti ti-player-play';
        document.getElementById('timerStatus').textContent = 'completed!';
        onSessionComplete();
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  running = false;
  remaining = totalSecs;
  document.getElementById('playIcon').className = 'ti ti-player-play';
  document.getElementById('timerStatus').textContent = 'ready to start';
  updateDisplay();
}

function skipSession() {
  if (running) { clearInterval(timerInterval); running = false; }
  remaining = 0;
  onSessionComplete();
}

// ========== SESSION COMPLETE ==========
function onSessionComplete() {
  const now = new Date();
  const timeStr = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');

  if (mode === 'focus') {
    stats.sessions++;
    stats.minutes += 25;
    history.unshift({ label: 'Focus — 25 min', time: timeStr, color: '#1976d2' });
  } else {
    stats.breaks++;
    const dur = mode === 'short' ? 5 : 15;
    history.unshift({
      label: (mode === 'short' ? 'Short break' : 'Long break') + ' — ' + dur + ' min',
      time: timeStr,
      color: '#e91e8c'
    });
  }

  document.getElementById('statSessions').textContent = stats.sessions;
  document.getElementById('statMinutes').textContent = stats.minutes;
  document.getElementById('statBreaks').textContent = stats.breaks;
  renderHistory();
}

// ========== TASKS ==========
function addTask() {
  const inp = document.getElementById('taskInput');
  const val = inp.value.trim();
  if (!val) return;
  tasks.push({ text: val, done: false, id: Date.now() });
  inp.value = '';
  renderTasks();
}

function toggleTask(idx) {
  tasks[idx].done = !tasks[idx].done;
  stats.tasks = tasks.filter(t => t.done).length;
  document.getElementById('statTasks').textContent = stats.tasks;
  renderTasks();
}

function renderTasks() {
  const el = document.getElementById('taskList');
  if (!tasks.length) {
    el.innerHTML = '<span class="empty-msg">No tasks yet. Add one below!</span>';
    return;
  }
  el.innerHTML = tasks.map((t, i) => `
    <div class="task-row${t.done ? ' done-task' : ''}" onclick="toggleTask(${i})">
      <div class="check-box${t.done ? ' checked' : ''}">
        ${t.done ? '<i class="ti ti-check"></i>' : ''}
      </div>
      <span>${t.text}</span>
    </div>
  `).join('');
}

// ========== HISTORY ==========
function renderHistory() {
  const el = document.getElementById('histList');
  if (!history.length) {
    el.innerHTML = '<span class="empty-msg">No sessions completed yet.</span>';
    return;
  }
  el.innerHTML = history.slice(0, 6).map(h => `
    <div class="hist-row">
      <div class="hist-left">
        <div class="hist-dot" style="background:${h.color}"></div>
        <span>${h.label}</span>
      </div>
      <span>${h.time}</span>
    </div>
  `).join('');
}

// ========== INIT ==========
updateDisplay();