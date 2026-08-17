const REQUIRED_COUNT = 178;
let emergencyTimer = null, emergencyCountdown = 5;
let pulseInterval = null, pulseProgress = 0;
let breathingTimer = null, breathingCycle = null;
 
function goTo(id){
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}
 
function goHome(){
  clearInterval(emergencyTimer);
  clearInterval(pulseInterval);
  clearTimeout(breathingTimer);
  clearTimeout(breathingCycle);
  goTo('page-home');
}
 
/* ---------- PAGE 1 ---------- */
const input = document.getElementById('reading-input');
const countVal = document.getElementById('count-val');
input.addEventListener('input', updateCount);
 
function parseValues(){
  return input.value.split(',').map(v => v.trim()).filter(v => v.length > 0).map(Number);
}
function updateCount(){
  const vals = parseValues().filter(v => !isNaN(v));
  countVal.textContent = `${vals.length} / ${REQUIRED_COUNT}`;
}
 
function fillSample(kind){
  let vals = [];
  if(kind === 'normal'){
    for(let i=0;i<REQUIRED_COUNT;i++){
      vals.push(Math.round(15*Math.sin(i/6) + (Math.random()*6-3)));
    }
  } else {
    for(let i=0;i<REQUIRED_COUNT;i++){
      const spike = (i % 9 === 0) ? (Math.random()>0.5?1:-1)*(180+Math.random()*80) : Math.round(30*Math.sin(i/2)+(Math.random()*20-10));
      vals.push(Math.round(spike));
    }
  }
  input.value = vals.join(',');
  updateCount();
  document.getElementById('status-note').textContent = '';
}
 
function runAnalysis(){
  const vals = parseValues().filter(v => !isNaN(v));
  const note = document.getElementById('status-note');
  if(vals.length < REQUIRED_COUNT){
    note.textContent = `Need at least ${REQUIRED_COUNT} values (entered ${vals.length})`;
    note.style.color = 'var(--red-2)';
    return;
  }
  note.style.color = 'var(--text-dim)';
  note.textContent = '';
 
  const mean = vals.reduce((a,b)=>a+b,0)/vals.length;
  const variance = vals.reduce((a,b)=>a+(b-mean)*(b-mean),0)/vals.length;
  const std = Math.sqrt(variance);
  const isSeizure = std > 60;
 
  showResult(isSeizure);
}
 
/* ---------- PAGE 2: result ---------- */
function showResult(isSeizure){
  const holder = document.getElementById('pentagon-holder');
  const path = document.getElementById('pentagon-path');
  const label = document.getElementById('pentagon-label');
  const caption = document.getElementById('result-caption');
  const pillRow = document.getElementById('pill-row');
 
  clearInterval(emergencyTimer);
  emergencyCountdown = 5;
 
  if(isSeizure){
    holder.className = 'pentagon-holder glow-red';
    path.setAttribute('fill','url(#redGrad)');
    label.className = 'pentagon-label alert-text';
    label.textContent = 'ALERT';
    caption.textContent = '';
    pillRow.innerHTML = `
      <button class="pill pill-calling" id="calling-pill">
        <svg viewBox="0 0 24 24" fill="none" stroke="#8f2c1f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        calling emergency in <span id="countdown-num">5</span> sec..
      </button>
      <button class="pill pill-stop" onclick="markStable()">STOP (stable)</button>
    `;
    emergencyTimer = setInterval(() => {
      emergencyCountdown--;
      const el = document.getElementById('countdown-num');
      if(el) el.textContent = emergencyCountdown;
      if(emergencyCountdown <= 0){
        clearInterval(emergencyTimer);
        goTo('page-pulse');
        startPulse();
      }
    }, 1000);
  } else {
    holder.className = 'pentagon-holder glow-green';
    path.setAttribute('fill','url(#greenGrad)');
    label.className = 'pentagon-label stable-text';
    label.textContent = 'STABLE';
    caption.textContent = '';
    pillRow.innerHTML = `<button class="pill pill-aura" onclick="startBreathing()">feeling aura?</button>`;
  }
  goTo('page-result');
}
 
function markStable(){
  clearInterval(emergencyTimer);
  showResult(false);
}
 
function handlePentagonClick(){ /* reserved for future detail view */ }
 
/* ---------- PAGE 3: pulse delivery ---------- */
function startPulse(){
  clearInterval(pulseInterval);
  const durationMs = 30000;
  const stepMs = 60;
  let elapsed = 0;
  const pie = document.getElementById('pie');
  const label = document.getElementById('pie-label');
  label.textContent = 'Delivering...';
 
  pulseInterval = setInterval(() => {
    elapsed += stepMs;
    const elapsedFrac = Math.min(1, elapsed / durationMs);
    const deg = elapsedFrac * 360;
    pie.style.background = `conic-gradient(transparent 0deg, transparent ${deg}deg, var(--yellow) ${deg}deg, var(--yellow) 360deg)`;
    if(elapsedFrac >= 1){
      clearInterval(pulseInterval);
      label.textContent = 'Delivered';
    }
  }, stepMs);
}
function stopPulse(){
  clearInterval(pulseInterval);
  showResult(false);
}
 
/* ---------- breathing exercise ---------- */
function startBreathing(){
  clearInterval(emergencyTimer);
  clearInterval(pulseInterval);
  runBreathCycle();
}
function runBreathCycle(){
  clearInterval(breathingTimer);
  goTo('inhale-screen');
  animateBox('inhale-box', 4, () => {
    goTo('exhale-screen');
    animateBox('exhale-box', 6, () => {
      breathingTimer = setTimeout(runBreathCycle, 200);
    });
  });
}
function animateBox(boxId, seconds, onDone){
  const segs = document.querySelectorAll(`#${boxId} .segment`);
  segs.forEach(s => { s.style.transition = 'none'; s.style.opacity = '0'; });
  void document.getElementById(boxId).offsetWidth;
  const per = (seconds*1000) / segs.length;
  segs.forEach((s, i) => {
    s.style.transition = `opacity ${per*0.6}ms ease`;
    setTimeout(() => { s.style.opacity = '1'; }, i*per);
  });
  breathingCycle = setTimeout(() => { if(onDone) onDone(); }, seconds*1000);
}
function stopBreathing(){
  clearTimeout(breathingTimer);
  clearTimeout(breathingCycle);
  showResult(false);
}
 
/* ================= NEW: Seizure Diary page ================= */
let diaryDate = new Date();
let diaryMarkedDates = new Set(); // keys like "2026-7-13"
 
function initDiarySelects(){
  const monthSel = document.getElementById('diary-month');
  const yearSel = document.getElementById('diary-year');
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  monthSel.innerHTML = monthNames.map((m,i) => `<option value="${i}">${m}</option>`).join('');
  const thisYear = new Date().getFullYear();
  let yearOpts = '';
  for(let y = thisYear-5; y <= thisYear+5; y++){
    yearOpts += `<option value="${y}">${y}</option>`;
  }
  yearSel.innerHTML = yearOpts;
}
 
function renderDiary(){
  const monthSel = document.getElementById('diary-month');
  const yearSel = document.getElementById('diary-year');
  monthSel.value = diaryDate.getMonth();
  yearSel.value = diaryDate.getFullYear();
 
  const grid = document.getElementById('diary-grid');
  grid.innerHTML = '';
  ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d => {
    const el = document.createElement('div');
    el.className = 'diary-dow';
    el.textContent = d;
    grid.appendChild(el);
  });
 
  const year = diaryDate.getFullYear(), month = diaryDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();
 
  for(let i=0;i<firstDay;i++){
    const el = document.createElement('div');
    el.className = 'diary-day empty';
    grid.appendChild(el);
  }
  for(let d=1; d<=daysInMonth; d++){
    const key = `${year}-${month}-${d}`;
    const el = document.createElement('div');
    el.className = 'diary-day' + (diaryMarkedDates.has(key) ? ' marked' : '');
    el.textContent = d;
    el.onclick = () => toggleDiaryDay(key, el);
    grid.appendChild(el);
  }
  document.getElementById('diary-save-note').textContent = '';
}
 
function toggleDiaryDay(key, el){
  if(diaryMarkedDates.has(key)){
    diaryMarkedDates.delete(key);
    el.classList.remove('marked');
  } else {
    diaryMarkedDates.add(key);
    el.classList.add('marked');
  }
}
 
function diaryPrevMonth(){ diaryDate = new Date(diaryDate.getFullYear(), diaryDate.getMonth()-1, 1); renderDiary(); }
function diaryNextMonth(){ diaryDate = new Date(diaryDate.getFullYear(), diaryDate.getMonth()+1, 1); renderDiary(); }
function diaryMonthChange(){
  diaryDate = new Date(diaryDate.getFullYear(), parseInt(document.getElementById('diary-month').value), 1);
  renderDiary();
}
function diaryYearChange(){
  diaryDate = new Date(parseInt(document.getElementById('diary-year').value), diaryDate.getMonth(), 1);
  renderDiary();
}
function addDiaryEntry(){
  const today = new Date();
  const key = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  diaryMarkedDates.add(key);
  diaryDate = new Date(today.getFullYear(), today.getMonth(), 1);
  renderDiary();
}
function saveDiary(){
  const note = document.getElementById('diary-save-note');
  note.textContent = 'Saved!';
  setTimeout(() => { note.textContent = ''; }, 1500);
}
 
initDiarySelects();
renderDiary();