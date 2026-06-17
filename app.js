'use strict';

const TODAY = new Date().toISOString().split('T')[0];
const CAL_GOAL = 2200, PROTEIN_GOAL = 160, CARB_GOAL = 220, FAT_GOAL = 65;

const QUICK_FOODS = [
  {name:'Chicken breast (100g)', cal:165, protein:31, carbs:0, fat:3.6},
  {name:'Basmati rice (100g)', cal:130, protein:2.7, carbs:28, fat:0.3},
  {name:'Whole egg (1)', cal:78, protein:6, carbs:0.6, fat:5},
  {name:'Moong dal (100g)', cal:105, protein:7, carbs:19, fat:0.4},
  {name:'Paneer (100g)', cal:265, protein:18, carbs:3, fat:20},
  {name:'Dahi (100g)', cal:61, protein:3.5, carbs:4.7, fat:3.3},
  {name:'Whole wheat roti (1)', cal:71, protein:2.7, carbs:15, fat:0.4},
  {name:'Whole milk (100ml)', cal:61, protein:3.2, carbs:4.8, fat:3.5},
  {name:'Banana (1 medium)', cal:89, protein:1.1, carbs:23, fat:0.3},
  {name:'Rajma (100g)', cal:127, protein:8.7, carbs:22, fat:0.5},
  {name:'Peanut butter (1 tbsp)', cal:94, protein:4, carbs:3, fat:8},
  {name:'Salmon (100g)', cal:208, protein:20, carbs:0, fat:13},
  {name:'Greek yogurt (100g)', cal:59, protein:10, carbs:3.6, fat:0.4},
  {name:'Oats (100g dry)', cal:389, protein:17, carbs:66, fat:7},
];

// Storage
function load(k, d) {
  try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch { return d; }
}
function save(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { alert('Storage full — delete old entries.'); }
}

let sessions = load('gym_sessions', []);
let bodyStats = load('gym_body', []);
let foodLog   = load('gym_food', []);

// ── Screen navigation ──────────────────────────────────────────────────────────
function showScreen(id, btn) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  if (btn) btn.classList.add('active');
  if (id === 'log')      { updateMetrics(); renderWeekDots(); }
  if (id === 'calories') renderCalScreen();
  if (id === 'history')  renderHistory('all');
  if (id === 'body')     renderBody();
  if (id === 'progress') renderCharts();
  if (id === 'habits')   renderHabits();
}

// ── Log / Workout ──────────────────────────────────────────────────────────────
function addExRow(name='', sets='', reps='', weight='') {
  const div = document.createElement('div');
  div.className = 'ex-row';
  div.innerHTML = `
    <input type="text" placeholder="Bench press" value="${name}">
    <input type="number" placeholder="4" value="${sets}" min="1" step="1">
    <input type="number" placeholder="8" value="${reps}" min="1" step="1">
    <input type="number" placeholder="60" value="${weight}" step="2.5">
    <button class="del-btn" onclick="this.closest('.ex-row').remove()">✕</button>`;
  document.getElementById('ex-list').appendChild(div);
}

function saveSession() {
  const day  = document.getElementById('log-day').value;
  const date = document.getElementById('log-date').value;
  const note = document.getElementById('log-note').value.trim();
  const exercises = [];
  document.querySelectorAll('#ex-list .ex-row').forEach(row => {
    const inputs = row.querySelectorAll('input');
    const n = inputs[0].value.trim();
    if (!n) return;
    exercises.push({
      name: n,
      sets: parseInt(inputs[1].value) || 0,
      reps: parseInt(inputs[2].value) || 0,
      weight: parseFloat(inputs[3].value) || 0
    });
  });
  if (!exercises.length) { alert('Add at least one exercise.'); return; }
  sessions.unshift({ id: Date.now(), day, date, note, exercises });
  save('gym_sessions', sessions);
  // auto-tick workout habit for that date
  habitLog[habitKey(date, 'workout')] = true;
  save('gym_habits', habitLog);
  document.getElementById('ex-list').innerHTML = '';
  addExRow();
  document.getElementById('log-note').value = '';
  document.getElementById('log-date').value = TODAY;
  updateMetrics();
  renderWeekDots();
  alert('Session saved! 💪');
}

function updateMetrics() {
  const d = new Date();
  const monOffset = (d.getDay() || 7) - 1;
  const mon = new Date(d); mon.setDate(d.getDate() - monOffset);
  const ws = mon.toISOString().split('T')[0];
  const wc = sessions.filter(s => s.date >= ws).length;
  document.getElementById('m-week').textContent  = wc;
  document.getElementById('m-total').textContent = sessions.length;
  // streak
  let streak = 0, sd = new Date();
  const dates = new Set(sessions.map(s => s.date));
  while (true) {
    const ds = sd.toISOString().split('T')[0];
    if (dates.has(ds)) { streak++; sd.setDate(sd.getDate() - 1); } else break;
  }
  document.getElementById('m-streak').textContent = streak;
  // best volume
  let best = 0;
  sessions.forEach(s => s.exercises.forEach(e => {
    const v = e.sets * e.reps * e.weight;
    if (v > best) best = v;
  }));
  document.getElementById('m-best').textContent = best ? Math.round(best) + 'kg' : '—';
}

function renderWeekDots() {
  const dates = new Set(sessions.map(s => s.date));
  const wrap = document.getElementById('week-dots');
  wrap.innerHTML = '';
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() || 7) - 1) + i);
    const ds = d.toISOString().split('T')[0];
    const dot = document.createElement('div');
    dot.className = 'dot' + (ds === TODAY ? ' today' : dates.has(ds) ? ' done' : '');
    wrap.appendChild(dot);
  }
  const d2 = new Date();
  const mon2Offset = (d2.getDay() || 7) - 1;
  const mon2 = new Date(d2); mon2.setDate(d2.getDate() - mon2Offset);
  const ws2 = mon2.toISOString().split('T')[0];
  const wc2 = sessions.filter(s => s.date >= ws2).length;
  document.getElementById('week-bar').style.width = Math.min(100, Math.round(wc2 / 4 * 100)) + '%';
}

// ── Calories ───────────────────────────────────────────────────────────────────
function addFoodRow(name='', qty='', cal='', protein='', carbs='') {
  const div = document.createElement('div');
  div.className = 'food-row-input';
  div.innerHTML = `
    <input type="text" placeholder="Chicken breast" value="${name}">
    <input type="number" placeholder="100" value="${qty}" step="1" min="0">
    <input type="number" placeholder="165" value="${cal}" step="1" min="0">
    <input type="number" placeholder="30" value="${protein}" step="0.1" min="0">
    <input type="number" placeholder="0" value="${carbs}" step="0.1" min="0">
    <button class="del-btn" onclick="this.closest('.food-row-input').remove()">✕</button>`;
  document.getElementById('food-list').appendChild(div);
}

function renderQuickFoods() {
  document.getElementById('quick-foods').innerHTML = QUICK_FOODS.map((f, i) =>
    `<button class="quick-btn" onclick="quickAdd(${i})">${f.name}</button>`
  ).join('');
}

function quickAdd(i) {
  const f = QUICK_FOODS[i];
  addFoodRow(f.name, '100', f.cal, f.protein, f.carbs);
  document.querySelector('.card:nth-child(3)').scrollIntoView({behavior:'smooth'});
}

function saveMeal() {
  const date = document.getElementById('cal-date').value;
  const meal = document.getElementById('cal-meal').value;
  const items = [];
  document.querySelectorAll('#food-list .food-row-input').forEach(row => {
    const inputs = row.querySelectorAll('input');
    const n = inputs[0].value.trim();
    if (!n) return;
    items.push({
      name: n,
      qty: parseFloat(inputs[1].value) || 0,
      cal: parseFloat(inputs[2].value) || 0,
      protein: parseFloat(inputs[3].value) || 0,
      carbs: parseFloat(inputs[4].value) || 0
    });
  });
  if (!items.length) { alert('Add at least one food item.'); return; }
  foodLog.unshift({ id: Date.now(), date, meal, items });
  save('gym_food', foodLog);
  // auto-tick protein habit if daily protein goal met
  const totals = getTodayTotals(date);
  if (totals.protein >= PROTEIN_GOAL) {
    habitLog[habitKey(date, 'protein')] = true;
    save('gym_habits', habitLog);
  }
  document.getElementById('food-list').innerHTML = '';
  addFoodRow();
  renderCalScreen();
  alert('Meal saved! 🥗');
}

function getTodayTotals(date) {
  const d = date || TODAY;
  const entries = foodLog.filter(e => e.date === d);
  let cal = 0, protein = 0, carbs = 0;
  entries.forEach(e => e.items.forEach(i => { cal += i.cal; protein += i.protein; carbs += i.carbs; }));
  return { cal: Math.round(cal), protein: Math.round(protein), carbs: Math.round(carbs) };
}

function renderCalScreen() {
  const t = getTodayTotals();
  const calLeft = CAL_GOAL - t.cal;
  const badge = calLeft > 200 ? 'badge-green' : calLeft > 0 ? 'badge-amber' : 'badge-red';
  const badgeText = calLeft > 0 ? calLeft + ' kcal left' : 'Over by ' + Math.abs(calLeft) + ' kcal';

  document.getElementById('cal-summary-cards').innerHTML = `
    <div class="metric-card"><p class="metric-label">Calories</p><p class="metric-val">${t.cal}</p><p class="metric-sub">/ ${CAL_GOAL}</p></div>
    <div class="metric-card"><p class="metric-label">Protein</p><p class="metric-val">${t.protein}g</p><p class="metric-sub">/ ${PROTEIN_GOAL}g</p></div>
    <div class="metric-card"><p class="metric-label">Left</p><p class="metric-val" style="font-size:13px"><span class="badge ${badge}">${badgeText}</span></p><p class="metric-sub">&nbsp;</p></div>`;

  document.getElementById('macro-bars').innerHTML = [
    macroBar('Calories', t.cal, CAL_GOAL, 'kcal', 'var(--purple)'),
    macroBar('Protein',  t.protein, PROTEIN_GOAL, 'g', 'var(--green)'),
    macroBar('Carbs',    t.carbs, CARB_GOAL, 'g', '#BA7517'),
  ].join('');

  const todayEntries = foodLog.filter(e => e.date === TODAY);
  const logEl = document.getElementById('today-food-log');
  if (!todayEntries.length) { logEl.innerHTML = '<div class="empty">No food logged today</div>'; return; }
  const byMeal = {};
  todayEntries.forEach(e => { if (!byMeal[e.meal]) byMeal[e.meal] = []; byMeal[e.meal].push(...e.items); });
  logEl.innerHTML = Object.entries(byMeal).map(([meal, items]) => `
    <div class="meal-section">
      <p class="meal-title-label">${meal}</p>
      ${items.map(i => `<div class="log-row"><span class="log-name">${i.name}</span><span class="log-detail">${Math.round(i.cal)} kcal &nbsp; ${Math.round(i.protein)}g P</span></div>`).join('')}
    </div>`).join('');
}

function macroBar(label, val, goal, unit, color) {
  const pct = Math.min(100, Math.round(val / goal * 100));
  return `<div class="macro-row">
    <div class="macro-top"><span class="macro-name">${label}</span><span class="macro-nums">${val}${unit} / ${goal}${unit}</span></div>
    <div class="progress-bar-wrap"><div class="progress-bar" style="width:${pct}%;background:${color}"></div></div>
  </div>`;
}

// ── History ────────────────────────────────────────────────────────────────────
function renderHistory(filter) {
  const list = document.getElementById('history-list');
  const filtered = filter === 'all' ? sessions : sessions.filter(s => s.day.startsWith(filter));
  if (!filtered.length) { list.innerHTML = '<div class="empty">No sessions yet</div>'; return; }
  list.innerHTML = filtered.map(s => `
    <div class="session-card">
      <div class="session-header">
        <div><span class="badge badge-purple">${s.day.split(' ')[0]}</span> <span style="font-size:12px;color:var(--text-tertiary);margin-left:6px">${s.date}</span></div>
        <button class="del-btn" onclick="deleteSession(${s.id})">🗑</button>
      </div>
      ${s.exercises.map(e => `
        <div class="log-row">
          <span class="log-name">${e.name}</span>
          <span class="log-detail">${e.sets}×${e.reps} @ ${e.weight}kg</span>
          <span class="badge badge-green">${Math.round(e.sets * e.reps * e.weight)}kg</span>
        </div>`).join('')}
      ${s.note ? `<p style="font-size:12px;color:var(--text-tertiary);margin-top:8px">📝 ${s.note}</p>` : ''}
    </div>`).join('');
}

function filterHistory(f, btn) {
  document.querySelectorAll('.tab-sub-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderHistory(f);
}

function deleteSession(id) {
  if (!confirm('Delete this session?')) return;
  sessions = sessions.filter(s => s.id !== id);
  save('gym_sessions', sessions);
  renderHistory('all');
  updateMetrics();
  renderWeekDots();
}

// ── Body ───────────────────────────────────────────────────────────────────────
function saveBody() {
  const date   = document.getElementById('body-date').value;
  const weight = parseFloat(document.getElementById('body-weight').value);
  const bf     = parseFloat(document.getElementById('body-bf').value) || null;
  if (!weight) { alert('Enter your weight.'); return; }
  bodyStats.unshift({ date, weight, bf });
  save('gym_body', bodyStats);
  renderBody();
  document.getElementById('body-weight').value = '';
  document.getElementById('body-bf').value = '';
}

function renderBody() {
  const list = document.getElementById('body-list');
  if (!bodyStats.length) { list.innerHTML = '<div class="empty">No entries yet</div>'; return; }
  list.innerHTML = bodyStats.map((b, i) => {
    const prev = bodyStats[i + 1];
    const diff = prev ? +(b.weight - prev.weight).toFixed(1) : null;
    const arrow = diff === null ? '' : diff > 0
      ? `<span style="color:var(--red)"> ↑${diff}</span>`
      : diff < 0 ? `<span style="color:var(--green)"> ↓${Math.abs(diff)}</span>`
      : ' —';
    return `<div class="body-row">
      <span>${b.date}</span>
      <span><strong>${b.weight}kg</strong>${arrow}${b.bf ? ` &nbsp;<span style="color:var(--text-tertiary)">${b.bf}% bf</span>` : ''}</span>
      <button class="del-btn" onclick="deleteBody(${i})">🗑</button>
    </div>`;
  }).join('');
}

function deleteBody(i) {
  if (!confirm('Delete this entry?')) return;
  bodyStats.splice(i, 1);
  save('gym_body', bodyStats);
  renderBody();
}

// ── Progress / Charts ──────────────────────────────────────────────────────────
let wChart = null, sChart = null, cChart = null;

function renderCharts() {
  const dark = window.matchMedia('(prefers-color-scheme:dark)').matches;
  const textColor = dark ? '#A0A09C' : '#6B6B68';
  const gridColor = dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const axisOpts = {
    x: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
    y: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } }
  };
  const baseOpts = { plugins: { legend: { display: false } }, maintainAspectRatio: false };

  // Weight chart
  const bData = [...bodyStats].sort((a, b) => a.date > b.date ? 1 : -1);
  const wCtx = document.getElementById('weight-chart').getContext('2d');
  if (wChart) wChart.destroy();
  wChart = new Chart(wCtx, {
    type: 'line',
    data: {
      labels: bData.map(b => b.date.slice(5)),
      datasets: [{ data: bData.map(b => b.weight), borderColor: '#534AB7', backgroundColor: 'rgba(83,74,183,0.08)', tension: 0.3, pointRadius: 4, pointBackgroundColor: '#534AB7', fill: true }]
    },
    options: { ...baseOpts, scales: axisOpts }
  });

  // Calorie chart
  const calByDate = {};
  foodLog.forEach(e => e.items.forEach(i => { calByDate[e.date] = (calByDate[e.date] || 0) + i.cal; }));
  const calDates = Object.keys(calByDate).sort().slice(-14);
  const cCtx = document.getElementById('cal-chart').getContext('2d');
  if (cChart) cChart.destroy();
  cChart = new Chart(cCtx, {
    data: {
      labels: calDates.map(d => d.slice(5)),
      datasets: [
        { type: 'bar', data: calDates.map(d => Math.round(calByDate[d])), backgroundColor: '#1D9E75', borderRadius: 4 },
        { type: 'line', data: calDates.map(() => CAL_GOAL), borderColor: '#E24B4A', borderDash: [4, 4], borderWidth: 1.5, pointRadius: 0, fill: false }
      ]
    },
    options: { ...baseOpts, scales: axisOpts }
  });

  // Sessions per week
  const weekMap = {};
  sessions.forEach(s => {
    const d = new Date(s.date);
    const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() || 7) - 1));
    const key = mon.toISOString().split('T')[0];
    weekMap[key] = (weekMap[key] || 0) + 1;
  });
  const wks = Object.keys(weekMap).sort().slice(-8);
  const sCtx = document.getElementById('session-chart').getContext('2d');
  if (sChart) sChart.destroy();
  sChart = new Chart(sCtx, {
    type: 'bar',
    data: {
      labels: wks.map(w => w.slice(5)),
      datasets: [{ data: wks.map(w => weekMap[w]), backgroundColor: '#534AB7', borderRadius: 4 }]
    },
    options: { ...baseOpts, scales: { ...axisOpts, y: { ...axisOpts.y, max: 7, ticks: { ...axisOpts.y.ticks, stepSize: 1 } } } }
  });

  // PRs
  const prMap = {};
  sessions.forEach(s => s.exercises.forEach(e => {
    const key = e.name.toLowerCase();
    if (!prMap[key] || e.weight > prMap[key]) prMap[key] = e.weight;
  }));
  const prs = Object.entries(prMap).sort((a, b) => b[1] - a[1]);
  const prList = document.getElementById('pr-list');
  prList.innerHTML = prs.length
    ? prs.map(([n, kg]) => `<div class="log-row"><span class="log-name" style="text-transform:capitalize">${n}</span><span class="badge badge-purple">${kg}kg</span></div>`).join('')
    : '<div class="empty">Log exercises to see PRs</div>';
}

// ── Init ───────────────────────────────────────────────────────────────────────
document.getElementById('log-date').value   = TODAY;
document.getElementById('body-date').value  = TODAY;
document.getElementById('cal-date').value   = TODAY;

addExRow();
addFoodRow();
renderQuickFoods();
updateMetrics();
renderWeekDots();
renderCalScreen();

// ── Habits ─────────────────────────────────────────────────────────────────────
const HABITS = [
  { id: 'workout',  name: 'Workout',       emoji: '💪', color: 'done-purple' },
  { id: 'water',    name: 'Water (3L+)',   emoji: '💧', color: 'done-blue'   },
  { id: 'protein',  name: 'Protein goal',  emoji: '🥩', color: 'done'        },
  { id: 'sleep',    name: 'Sleep 7-8 hrs', emoji: '😴', color: 'done-amber'  },
  { id: 'nojunk',   name: 'No junk food',  emoji: '🥗', color: 'done-red'    },
];

let habitLog = load('gym_habits', {}); // { 'YYYY-MM-DD_habitId': true }

function habitKey(date, id) { return `${date}_${id}`; }

function isHabitDone(date, id) { return !!habitLog[habitKey(date, id)]; }

function toggleHabit(date, id) {
  const key = habitKey(date, id);
  if (habitLog[key]) delete habitLog[key];
  else habitLog[key] = true;
  save('gym_habits', habitLog);
  renderHabits();
}

function getHabitStreak(id) {
  let streak = 0;
  const d = new Date();
  while (true) {
    const ds = d.toISOString().split('T')[0];
    if (isHabitDone(ds, id)) { streak++; d.setDate(d.getDate() - 1); }
    else break;
    if (streak > 365) break;
  }
  return streak;
}

function renderHabits() {
  // Today toggles
  const todayList = document.getElementById('habits-today-list');
  todayList.innerHTML = HABITS.map(h => {
    const done = isHabitDone(TODAY, h.id);
    const streak = getHabitStreak(h.id);
    return `<div class="habit-toggle-row">
      <div class="habit-info">
        <span class="habit-emoji">${h.emoji}</span>
        <div>
          <p class="habit-name">${h.name}</p>
          <p class="habit-streak">${streak > 0 ? `🔥 ${streak} day streak` : 'Start your streak!'}</p>
        </div>
      </div>
      <button class="habit-check ${done ? 'done' : ''}" onclick="toggleHabit('${TODAY}','${h.id}')">
        ${done ? '✓' : ''}
      </button>
    </div>`;
  }).join('');

  // Year grids
  const gridsEl = document.getElementById('habits-grids');
  gridsEl.innerHTML = '';

  HABITS.forEach(h => {
    // Build 91-day grid (13 weeks)
    const DAYS = 91;
    const cells = [];
    const monthLabels = [];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (DAYS - 1));

    for (let i = 0; i < DAYS; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const ds = d.toISOString().split('T')[0];
      const isFuture = ds > TODAY;
      const isToday = ds === TODAY;
      const done = isHabitDone(ds, h.id);
      const cls = ['habit-cell', isFuture ? 'future' : done ? h.color : '', isToday ? 'today' : ''].filter(Boolean).join(' ');
      cells.push(`<div class="${cls}" title="${ds}"></div>`);

      // Month label every 7 cells
      if (i % 7 === 0) {
        const mon = d.toLocaleString('default', { month: 'short' });
        monthLabels.push(`<span class="habit-month-label">${mon}</span>`);
      }
    }

    const streak = getHabitStreak(h.id);
    const totalDone = Object.keys(habitLog).filter(k => k.endsWith('_' + h.id)).length;

    const card = document.createElement('div');
    card.className = 'habit-grid-card';
    card.innerHTML = `
      <div class="habit-grid-header">
        <span class="habit-grid-title">${h.emoji} ${h.name}</span>
        <span class="habit-grid-streak">${streak}🔥 &nbsp; ${totalDone} total</span>
      </div>
      <div class="habit-month-labels">${monthLabels.join('')}</div>
      <div class="habit-grid">${cells.join('')}</div>`;
    gridsEl.appendChild(card);
  });
}
