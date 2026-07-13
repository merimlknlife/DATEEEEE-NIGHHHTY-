/* ============================================================
   WILL YOU? — script.js
   Vanilla JS only. No external libraries or CDNs.
   Organized into small modules (ambient fx, audio, screens,
   proposal, activities, calendar, time picker, confetti, easter eggs).
   ============================================================ */

(() => {
  'use strict';

  /* ---------------------------------------------------------
     0. STATE
  --------------------------------------------------------- */
  const state = {
    theme: 'light',
    muted: false,
    currentScreen: 'screen-tap',
    noTapCount: 0,
    selectedActivities: new Set(),
    selectedDate: null,     // JS Date
    selectedTime: { hour: 7, minute: 0, meridiem: 'PM' },
    heartTapCount: 0,
  };

  /* ---------------------------------------------------------
     1. THEME (light / dark)
  --------------------------------------------------------- */
  const themeToggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme){
    state.theme = theme;
    if (theme === 'dark'){
      document.documentElement.setAttribute('data-theme', 'dark');
      themeToggleBtn.textContent = '☀️';
    } else {
      document.documentElement.removeAttribute('data-theme');
      themeToggleBtn.textContent = '🌙';
    }
  }

  // Respect system preference on first load
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');

  themeToggleBtn.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  /* ---------------------------------------------------------
     2. AUDIO — cross-fading background music per screen
     Placeholder files live in assets/audio/. If a file is
     missing, we simply fail silently (site still works).
  --------------------------------------------------------- */
  const tracks = {
    intro: document.getElementById('audio-intro'),
    proposal: document.getElementById('audio-proposal'),
    celebration: document.getElementById('audio-celebration'),
    activities: document.getElementById('audio-activities'),
    ending: document.getElementById('audio-ending'),
  };

  const MAX_VOLUME = 0.55;
  let currentTrackKey = null;
  const muteBtn = document.getElementById('mute-toggle');

  Object.values(tracks).forEach(t => { if (t) t.volume = 0; });

  function fadeAudio(audioEl, to, duration = 700){
    if (!audioEl) return;
    const from = audioEl.volume;
    const start = performance.now();
    function step(now){
      const p = Math.min(1, (now - start) / duration);
      audioEl.volume = from + (to - from) * p;
      if (p < 1) requestAnimationFrame(step);
      else if (to === 0) audioEl.pause();
    }
    requestAnimationFrame(step);
  }

  function playTrack(key){
    if (!key || key === currentTrackKey) return;
    const next = tracks[key];
    const prevKey = currentTrackKey;
    currentTrackKey = key;

    if (prevKey && tracks[prevKey]){
      fadeAudio(tracks[prevKey], 0, 800);
    }
    if (next){
      next.currentTime = next.currentTime || 0;
      const playPromise = next.play();
      if (playPromise && playPromise.catch) playPromise.catch(() => {/* autoplay/missing file: ignore */});
      fadeAudio(next, state.muted ? 0 : MAX_VOLUME, 900);
    }
  }

  muteBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    muteBtn.textContent = state.muted ? '🔇' : '🔊';
    if (currentTrackKey && tracks[currentTrackKey]){
      fadeAudio(tracks[currentTrackKey], state.muted ? 0 : MAX_VOLUME, 400);
    }
  });

  /* ---------------------------------------------------------
     3. SCREEN NAVIGATION
  --------------------------------------------------------- */
  function goToScreen(id){
    const current = document.getElementById(state.currentScreen);
    const next = document.getElementById(id);
    if (!next || current === next) return;

    current.classList.remove('active');
    next.classList.add('active');
    state.currentScreen = id;

    const musicKey = next.dataset.music;
    if (musicKey) playTrack(musicKey);
  }

  /* ---------------------------------------------------------
     4. AMBIENT PARTICLES (petals, hearts, sparkles, stars)
  --------------------------------------------------------- */
  const ambientLayer = document.getElementById('ambient-layer');
  const PETALS = ['🌸', '🌺', '🌷'];
  const HEARTS = ['❤️', '💕', '💗', '💖'];

  function spawnParticle(el, cls, duration, extraStyle){
    el.className = cls;
    el.style.left = Math.random() * 100 + 'vw';
    el.style.animationDuration = duration + 's';
    el.style.animationDelay = '0s';
    if (extraStyle) Object.assign(el.style, extraStyle);
    ambientLayer.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000 + 200);
  }

  function spawnPetal(){
    const span = document.createElement('span');
    span.textContent = PETALS[Math.floor(Math.random() * PETALS.length)];
    spawnParticle(span, 'petal', 8 + Math.random() * 6, { top: '-5vh' });
  }

  function spawnHeart(){
    const span = document.createElement('span');
    span.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
    spawnParticle(span, 'heart-particle', 6 + Math.random() * 4, { bottom: '-5vh', top: 'auto' });
  }

  function spawnSparkle(){
    const span = document.createElement('span');
    span.textContent = '✨';
    span.style.top = Math.random() * 100 + 'vh';
    spawnParticle(span, 'sparkle', 1.6 + Math.random() * 0.8);
  }

  // gentle continuous ambience
  setInterval(spawnPetal, 1400);
  setInterval(spawnHeart, 2200);
  setInterval(spawnSparkle, 900);

  /* ---------------------------------------------------------
     5. TAP TO BEGIN → OPENING
  --------------------------------------------------------- */
  document.getElementById('btn-begin').addEventListener('click', () => {
    // First user gesture: unlock audio context for mobile browsers
    playTrack('intro');
    goToScreen('screen-opening');
  });

  document.getElementById('btn-to-proposal').addEventListener('click', () => {
    goToScreen('screen-proposal');
  });

  /* ---------------------------------------------------------
     6. PROPOSAL SCREEN — the dodging NO button
  --------------------------------------------------------- */
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const proposalButtons = document.getElementById('proposal-buttons');
  const noFollowup = document.getElementById('no-followup');

  const noTexts = [
    'Are you sure?',
    'Wrong answer 🤨',
    'Nice try.',
    'Oops 😂',
    'You almost got it.',
    'So close!',
    'Not quite 😏',
  ];

  function dodgeNoButton(){
    state.noTapCount++;

    // Move to a random spot within the proposal card bounds
    const container = proposalButtons.getBoundingClientRect();
    const btnRect = btnNo.getBoundingClientRect();
    const maxX = Math.max(0, container.width - btnRect.width);
    const maxY = Math.max(0, container.height - btnRect.height);
    const randX = Math.random() * maxX - maxX / 2;
    const randY = Math.random() * maxY - maxY / 2;

    btnNo.style.position = 'relative';
    btnNo.style.left = randX + 'px';
    btnNo.style.top = randY + 'px';

    // Sometimes shrink
    const scale = Math.random() < 0.4 ? 0.6 + Math.random() * 0.3 : 1;
    // Sometimes rotate
    const rotate = Math.random() < 0.5 ? (Math.random() * 40 - 20) : 0;
    btnNo.style.transform = `scale(${scale}) rotate(${rotate}deg)`;

    // Sometimes change text
    if (Math.random() < 0.6){
      btnNo.textContent = noTexts[Math.floor(Math.random() * noTexts.length)];
    } else {
      btnNo.textContent = '🙄 NO';
    }

    // After many attempts, show the gentle opt-out message
    if (state.noTapCount >= 6){
      noFollowup.hidden = false;
    }
  }

  // Both click (desktop) and pointerenter (so it dodges on hover too, for fun on desktop)
  btnNo.addEventListener('click', dodgeNoButton);
  btnNo.addEventListener('pointerenter', () => {
    if (window.matchMedia('(hover: hover)').matches) dodgeNoButton();
  });

  document.getElementById('btn-no-stop').addEventListener('click', () => {
    noFollowup.hidden = true;
    // Respect their answer — a soft, warm close rather than forcing YES.
    noFollowup.innerHTML = 'Thank you for being honest with me. Take care ❤️';
    noFollowup.hidden = false;
  });

  document.getElementById('btn-no-continue').addEventListener('click', () => {
    noFollowup.hidden = true;
    state.noTapCount = 2; // give a little more room before it shows again
  });

  btnYes.addEventListener('click', () => {
    goToScreen('screen-yes');
    launchConfetti();
    setTimeout(() => goToScreen('screen-activities'), 2600);
  });

  /* ---------------------------------------------------------
     7. CONFETTI (simple canvas particle system, no libraries)
  --------------------------------------------------------- */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const ctx = confettiCanvas.getContext('2d');
  let confettiParticles = [];
  let confettiRAF = null;

  function resizeCanvas(){
    confettiCanvas.width = confettiCanvas.offsetWidth;
    confettiCanvas.height = confettiCanvas.offsetHeight;
  }
  window.addEventListener('resize', resizeCanvas);

  const confettiColors = ['#ff8fb1', '#b6a6f2', '#8fd3ff', '#ffd6e8', '#fff4c2'];

  function launchConfetti(){
    resizeCanvas();
    confettiParticles = [];
    const count = 140;
    for (let i = 0; i < count; i++){
      confettiParticles.push({
        x: Math.random() * confettiCanvas.width,
        y: -20 - Math.random() * confettiCanvas.height * 0.5,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 10,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        speedY: 2 + Math.random() * 3,
        speedX: (Math.random() - 0.5) * 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        shape: Math.random() < 0.5 ? 'rect' : 'heart',
      });
    }
    if (confettiRAF) cancelAnimationFrame(confettiRAF);
    animateConfetti();
    setTimeout(() => {
      cancelAnimationFrame(confettiRAF);
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }, 3200);
  }

  function drawHeart(x, y, size, color, rotation){
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation * Math.PI / 180);
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size / 2;
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(0, 0, -s, 0, -s, s * 0.3);
    ctx.bezierCurveTo(-s, s * 0.9, 0, s * 1.1, 0, s * 1.5);
    ctx.bezierCurveTo(0, s * 1.1, s, s * 0.9, s, s * 0.3);
    ctx.bezierCurveTo(s, 0, 0, 0, 0, s * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function animateConfetti(){
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotationSpeed;

      if (p.shape === 'rect'){
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation * Math.PI / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      } else {
        drawHeart(p.x, p.y, p.w * 1.6, p.color, p.rotation);
      }
    });
    confettiParticles = confettiParticles.filter(p => p.y < confettiCanvas.height + 40);
    confettiRAF = requestAnimationFrame(animateConfetti);
  }

  /* ---------------------------------------------------------
     8. ACTIVITIES SCREEN
  --------------------------------------------------------- */
  const activities = [
    { icon: '🎮', title: 'Play our secret Roblox game' },
    { icon: '🏰', title: 'Plan our Japan + Disney trip' },
    { icon: '📸', title: 'Online photobooth' },
    { icon: '🧩', title: 'Online escape room' },
    { icon: '⚖️', title: 'Couples court' },
    { icon: '🎲', title: 'Camera roll roulette' },
    { icon: '🍕', title: 'Order food together' },
    { icon: '🎬', title: 'Movie together' },
    { icon: '🎧', title: 'Listen to music' },
    { icon: '🎁', title: 'Surprise me' },
  ];

  const activityGrid = document.getElementById('activity-grid');

  activities.forEach((a, i) => {
    const card = document.createElement('button');
    card.className = 'activity-card';
    card.type = 'button';
    card.innerHTML = `<span class="icon">${a.icon}</span><span class="title">${a.title}</span>`;
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
      if (card.classList.contains('selected')) state.selectedActivities.add(a.title);
      else state.selectedActivities.delete(a.title);
    });
    activityGrid.appendChild(card);
  });

  document.getElementById('btn-to-date').addEventListener('click', () => {
    goToScreen('screen-date');
  });

  /* ---------------------------------------------------------
     9. DATE PICKER (custom calendar)
  --------------------------------------------------------- */
  let calViewDate = new Date();
  calViewDate.setDate(1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const calMonthLabel = document.getElementById('cal-month-label');
  const calendarGrid = document.getElementById('calendar-grid');
  const btnToTime = document.getElementById('btn-to-time');

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  function renderCalendar(){
    calendarGrid.innerHTML = '';
    calMonthLabel.textContent = `${monthNames[calViewDate.getMonth()]} ${calViewDate.getFullYear()}`;

    const firstDay = new Date(calViewDate.getFullYear(), calViewDate.getMonth(), 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(calViewDate.getFullYear(), calViewDate.getMonth() + 1, 0).getDate();

    for (let i = 0; i < startWeekday; i++){
      const empty = document.createElement('span');
      empty.className = 'cal-day empty';
      calendarGrid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++){
      const cellDate = new Date(calViewDate.getFullYear(), calViewDate.getMonth(), d);
      const btn = document.createElement('button');
      btn.className = 'cal-day';
      btn.type = 'button';
      btn.textContent = d;

      if (cellDate < today) btn.classList.add('disabled');
      if (cellDate.getTime() === today.getTime()) btn.classList.add('today');
      if (state.selectedDate && cellDate.getTime() === state.selectedDate.getTime()) btn.classList.add('selected');

      btn.addEventListener('click', () => {
        state.selectedDate = cellDate;
        btnToTime.disabled = false;
        renderCalendar();
      });

      calendarGrid.appendChild(btn);
    }
  }

  document.getElementById('cal-prev').addEventListener('click', () => {
    calViewDate.setMonth(calViewDate.getMonth() - 1);
    renderCalendar();
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    calViewDate.setMonth(calViewDate.getMonth() + 1);
    renderCalendar();
  });

  renderCalendar();

  btnToTime.addEventListener('click', () => {
    goToScreen('screen-time');
  });

  /* ---------------------------------------------------------
     10. TIME PICKER (scrollable wheels)
  --------------------------------------------------------- */
  function buildWheel(el, items, initialIndex, onChange){
    el.innerHTML = '';
    items.forEach(val => {
      const div = document.createElement('div');
      div.className = 'wheel-item';
      div.textContent = val;
      el.appendChild(div);
    });

    const itemHeight = 60;

    function updateActive(){
      const idx = Math.round(el.scrollTop / itemHeight);
      [...el.children].forEach((child, i) => {
        child.classList.toggle('active-item', i === idx);
      });
      return idx;
    }

    let scrollTimeout;
    el.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const idx = updateActive();
        onChange(items[idx]);
      }, 90);
    });

    // scroll to initial position after layout settles
    requestAnimationFrame(() => {
      el.scrollTop = initialIndex * itemHeight;
      updateActive();
    });
  }

  const hourItems = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  const minuteItems = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
  const meridiemItems = ['AM', 'PM'];

  buildWheel(document.getElementById('wheel-hour'), hourItems, 6, (val) => {
    state.selectedTime.hour = parseInt(val, 10);
  });
  buildWheel(document.getElementById('wheel-minute'), minuteItems, 0, (val) => {
    state.selectedTime.minute = parseInt(val, 10);
  });
  buildWheel(document.getElementById('wheel-meridiem'), meridiemItems, 1, (val) => {
    state.selectedTime.meridiem = val;
  });

  document.getElementById('btn-to-final').addEventListener('click', () => {
    finalizeBooking();
    goToScreen('screen-final');
  });

  /* ---------------------------------------------------------
     11. FINAL SCREEN — summary + countdown
  --------------------------------------------------------- */
  const bookingSummary = document.getElementById('booking-summary');
  const countdownDays = document.getElementById('countdown-days');

  function finalizeBooking(){
    const dateStr = state.selectedDate
      ? state.selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      : 'a day very soon';

    const { hour, minute, meridiem } = state.selectedTime;
    const timeStr = `${hour}:${String(minute).padStart(2, '0')} ${meridiem}`;

    const activityList = state.selectedActivities.size
      ? [...state.selectedActivities].join(', ')
      : 'whatever makes you smile';

    bookingSummary.innerHTML = `
      📅 ${dateStr}<br>
      🕒 ${timeStr}<br>
      💫 ${activityList}
    `;

    if (state.selectedDate){
      const target = new Date(state.selectedDate);
      target.setHours(0,0,0,0);
      const diffMs = target - today;
      const diffDays = Math.max(0, Math.round(diffMs / 86400000));
      countdownDays.textContent = diffDays;
    } else {
      countdownDays.textContent = '--';
    }
  }

  /* ---------------------------------------------------------
     12. EASTER EGGS
  --------------------------------------------------------- */

  // Tap the moon -> stars appear
  document.getElementById('moon-egg').addEventListener('click', () => {
    for (let i = 0; i < 18; i++){
      setTimeout(() => {
        const span = document.createElement('span');
        span.textContent = '⭐';
        span.className = 'star-particle';
        span.style.left = Math.random() * 100 + 'vw';
        span.style.top = Math.random() * 60 + 'vh';
        span.style.animationDuration = (1 + Math.random()) + 's';
        ambientLayer.appendChild(span);
        setTimeout(() => span.remove(), 2200);
      }, i * 60);
    }
  });

  // Tap the flower -> butterflies fly
  document.getElementById('flower-egg').addEventListener('click', () => {
    for (let i = 0; i < 8; i++){
      setTimeout(() => {
        const span = document.createElement('span');
        span.textContent = '🦋';
        span.className = 'butterfly';
        span.style.left = (40 + Math.random() * 20) + 'vw';
        span.style.top = '80vh';
        span.style.animationDuration = (3 + Math.random() * 2) + 's';
        ambientLayer.appendChild(span);
        setTimeout(() => span.remove(), 5200);
      }, i * 120);
    }
  });

  // Tap the heart logo 5 times -> secret message
  const secretOverlay = document.getElementById('secret-overlay');
  document.getElementById('heart-logo').addEventListener('click', () => {
    state.heartTapCount++;
    if (state.heartTapCount >= 5){
      secretOverlay.hidden = false;
      state.heartTapCount = 0;
    }
  });
  document.getElementById('btn-secret-close').addEventListener('click', () => {
    secretOverlay.hidden = true;
  });

})();
