/**
 * TeenVerse Quantum Application Engine v3.5
 * Student Success & Digital Well-being Platform
 */

// Application Global State
const State = {
  user: null,
  role: 'TEEN',
  data: null,
  activeView: 'home',
  theme: localStorage.getItem('tv_theme') || 'emerald',
  soundEnabled: localStorage.getItem('tv_sound') !== 'false',
  voiceEnabled: localStorage.getItem('tv_voice') === 'true',

  // Daily Habits Matrix
  habits: [
    { id: 1, name: 'Morning hydration & intention setting', completed: true, streak: 6 },
    { id: 2, name: '25-minute deep focus mono-task block', completed: true, streak: 6 },
    { id: 3, name: 'Screen-free outdoor walk or physical reset', completed: false, streak: 5 },
    { id: 4, name: 'Evening gratitude & private reflection', completed: false, streak: 4 }
  ],

  // Focus Timer State
  timer: {
    totalSec: 1500,
    remainingSec: 1500,
    isRunning: false,
    intervalId: null,
    mode: 'pomodoro',
    scratchpad: localStorage.getItem('tv_scratchpad') || '## Today’s Priority\n- [ ] Finish UI token taxonomy\n- [ ] Review design system heuristics\n\n### Key Insights:\nCompounding 25m sprints yield 10x deeper flow than fragmented hours.',
    parkingLot: [
      { id: 1, text: 'Check syllabus for HCI midterm deadline', resolved: false },
      { id: 2, text: 'Reply to Aarav regarding Thursday portfolio review', resolved: false }
    ]
  },

  // Audio Synth Engine
  audio: {
    ctx: null,
    activeSound: null,
    gainNode: null,
    sourceNode: null
  },

  // Breathing Orb State
  breathing: {
    active: false,
    intervalId: null,
    phase: 'inhale',
    counter: 4
  },

  // Nova AI Chat State
  chat: {
    isOpen: false,
    messages: [
      { sender: 'ai', text: "Hi Ishaan! I'm Nova, your digital well-being and academic companion. What is one meaningful milestone you'd like to make progress on today?" }
    ]
  },

  // Interactive Flashcards Study Deck State
  flashcards: {
    index: 0,
    isFlipped: false
  }
};

// DOM Query Helper
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

/* ==========================================================================
   SVG VECTOR ICON DICTIONARY
   ========================================================================== */

const Icons = {
  render(name, size = 18, className = '') {
    const icons = {
      zap: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
      fire: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="none" class="${className} icon-accent-fire"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3z"/></svg>`,
      shield: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
      clock: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
      sparkles: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z"/></svg>`,
      compass: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
      book: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
      users: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      award: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`,
      heart: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
      check: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="${className}"><polyline points="20 6 9 17 4 12"/></svg>`,
      search: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
      plus: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="${className}"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
      cloudRain: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><line x1="16" y1="13" x2="16" y2="21"/><line x1="8" y1="13" x2="8" y2="21"/><line x1="12" y1="15" x2="12" y2="23"/><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/></svg>`,
      trees: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.8"/></svg>`,
      activity: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
      play: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="none" class="${className}"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
      pause: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="none" class="${className}"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
      download: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
      calendar: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
      messageCircle: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
      barChart: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`
    };
    return icons[name] || icons.zap;
  }
};

/* ==========================================================================
   REST API & PERSISTENCE ENGINE
   ========================================================================== */

async function api(path, options = {}) {
  try {
    const res = await fetch('/api' + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Server response error' }));
      throw new Error(err.message || 'API request failed');
    }
    return await res.json();
  } catch (err) {
    console.warn(`API [${path}] fetch warning:`, err.message);
    throw err;
  }
}

/* ==========================================================================
   PARTICLE CONSTELLATION ENGINE (CANVAS MESH)
   ========================================================================== */

function initConstellationCanvas() {
  const canvas = $('#constellationCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const mouse = { x: -1000, y: -1000 };
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  const particles = [];
  const count = Math.min(75, Math.floor((w * h) / 18000));

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      radius: Math.random() * 2 + 1.2
    });
  }

  function render() {
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      // Mouse repulsion/interaction
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        p.x -= (dx / dist) * 2;
        p.y -= (dy / dist) * 2;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = State.theme === 'cyber' ? '#00f2fe' : '#10b981';
      ctx.globalAlpha = 0.45;
      ctx.fill();

      // Connect near particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist2 = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist2 < 110) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = State.theme === 'cyber' ? '#00f2fe' : '#10b981';
          ctx.globalAlpha = (1 - dist2 / 110) * 0.18;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(render);
  }

  render();
}

/* ==========================================================================
   3D CARD MOUSE TILT ENGINE
   ========================================================================== */

function init3DTilt() {
  document.addEventListener('mousemove', e => {
    $$('.tilt-card, .app-card, .hero-intention-card').forEach(card => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
      } else {
        card.style.transform = '';
      }
    });
  });
}

/* ==========================================================================
   CONFETTI CELEBRATION ENGINE (60 FPS CANVAS PARTICLES)
   ========================================================================== */

function triggerConfetti() {
  const canvas = $('#confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#10b981', '#38bdf8', '#fbbf24', '#f43f5e', '#a855f7', '#34d399'];

  for (let i = 0; i < 110; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2 + 50,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.8) * 18,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      alpha: 1,
      gravity: 0.35
    });
  }

  let animationFrame;
  function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = 0;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.98;
      p.rotation += p.rotSpeed;
      p.alpha -= 0.009;

      if (p.alpha > 0) {
        alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
    });

    if (alive > 0) {
      animationFrame = requestAnimationFrame(update);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationFrame);
    }
  }

  update();
}

/* ==========================================================================
   WEB AUDIO SOUNDSCAPE & CHIME SYNTHESIZER
   ========================================================================== */

function getAudioContext() {
  if (!State.audio.ctx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) State.audio.ctx = new AudioContextClass();
  }
  if (State.audio.ctx && State.audio.ctx.state === 'suspended') {
    State.audio.ctx.resume();
  }
  return State.audio.ctx;
}

function playSuccessChime() {
  if (!State.soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);

      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.65);
    });
  } catch (e) {
    console.debug('Audio chime error:', e);
  }
}

function toggleAmbientSound(type) {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (State.audio.activeSound === type) {
    stopAmbientSound();
    toast('Ambient soundscape paused.');
    return;
  }

  stopAmbientSound();
  State.audio.activeSound = type;
  if ($('#audioVisualizerWrap')) $('#audioVisualizerWrap').style.display = 'flex';

  try {
    if (type === 'rain' || type === 'stream') {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = type === 'rain' ? 'lowpass' : 'bandpass';
      filter.frequency.setValueAtTime(type === 'rain' ? 800 : 500, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, ctx.currentTime);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
      State.audio.sourceNode = noise;
      State.audio.gainNode = gain;
    } else if (type === 'binaural') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(432, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.06, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      State.audio.sourceNode = osc;
      State.audio.gainNode = gain;
    }

    toast(`Playing: ${type.toUpperCase()} ambient soundscape.`);
  } catch (e) {
    console.warn('Soundscape error:', e);
  }

  $$('.sound-card').forEach(btn => {
    btn.classList.toggle('playing', btn.dataset.sound === State.audio.activeSound);
  });
  updateLofiButtonUi();
}

function stopAmbientSound() {
  if (State.audio.sourceNode) {
    try { State.audio.sourceNode.stop(); } catch (e) { }
    State.audio.sourceNode = null;
  }
  State.audio.activeSound = null;
  if ($('#audioVisualizerWrap')) $('#audioVisualizerWrap').style.display = 'none';
  $$('.sound-card').forEach(btn => btn.classList.remove('playing'));
  updateLofiButtonUi();
}

function quickToggleLofi() {
  const sounds = ['rain', 'stream', 'binaural'];
  const current = State.audio.activeSound;
  if (!current) {
    toggleAmbientSound('rain');
  } else {
    const idx = sounds.indexOf(current);
    if (idx < sounds.length - 1) {
      toggleAmbientSound(sounds[idx + 1]);
    } else {
      stopAmbientSound();
      toast('Ambient soundscape paused.');
    }
  }
}

function updateLofiButtonUi() {
  const btn = $('#topbarLofiBtn');
  const label = $('#lofiTextIndicator');
  const icon = $('#lofiIconIndicator');
  if (!btn || !label) return;
  if (State.audio.activeSound) {
    btn.classList.add('active');
    const names = { rain: 'Rain', stream: 'Stream', binaural: '432Hz' };
    label.textContent = `Lo-Fi: ${names[State.audio.activeSound] || 'Playing'}`;
    if (icon) icon.textContent = '🔊';
  } else {
    btn.classList.remove('active');
    label.textContent = 'Lo-Fi Beats';
    if (icon) icon.textContent = '🎧';
  }
}

/* ==========================================================================
   THEME MANAGER & INITIALIZATION
   ========================================================================== */

function setTheme(themeName) {
  State.theme = themeName;
  document.documentElement.setAttribute('data-theme', themeName);
  localStorage.setItem('tv_theme', themeName);

  $$('.theme-swatch').forEach(s => {
    s.classList.toggle('active', s.dataset.themeName === themeName);
  });

  const names = {
    emerald: 'Emerald Zen',
    cyber: 'Midnight Cyber',
    oxford: 'Oxford Scholar',
    sunset: 'Sunset Solace',
    ocean: 'Nordic Ocean'
  };
  toast(`Theme style: ${names[themeName] || themeName}`);
}

function toast(msg) {
  const el = $('#toastNotification');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
  setTimeout(() => el.classList.remove('visible'), 2800);
}

/* ==========================================================================
   FULL-SCREEN ZEN SANCTUARY MODE
   ========================================================================== */

function openZenSanctuary() {
  const overlay = $('#zenSanctuaryOverlay');
  if (overlay) {
    overlay.hidden = false;
    $('#zenTimerDisplay').textContent = $('#timerDisplay') ? $('#timerDisplay').textContent : '25:00';
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    toast('Entered Full-Screen Zen Sanctuary');
  }
}

function closeZenSanctuary() {
  const overlay = $('#zenSanctuaryOverlay');
  if (overlay) {
    overlay.hidden = true;
    if (document.exitFullscreen && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeZenSanctuary();
});

document.addEventListener('DOMContentLoaded', () => {
  initConstellationCanvas();
  init3DTilt();
  setTheme(State.theme);

  $$('.theme-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => setTheme(swatch.dataset.themeName));
  });

  $$('.role-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.role-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      State.role = btn.dataset.role;
      $('#emailInput').value = btn.dataset.email;
    });
  });

  // Examiner Demo Role Switcher
  $$('.btn-demo-switch').forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetRole = btn.dataset.switchRole;
      await quickLaunchDemo(targetRole);
    });
  });

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('#emailInput').value.trim();
    const password = $('#passwordInput').value.trim();
    const errorEl = $('#loginError');
    errorEl.hidden = true;

    try {
      const auth = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, role: State.role })
      });

      State.user = auth.user;
      sessionStorage.setItem('tv_user', JSON.stringify(State.user));
      triggerConfetti();
      launchApp();
    } catch (err) {
      errorEl.textContent = err.message || 'Login failed. Please verify credentials.';
      errorEl.hidden = false;
    }
  });

  $('#soundEffectsBtn').addEventListener('click', () => {
    State.soundEnabled = !State.soundEnabled;
    localStorage.setItem('tv_sound', State.soundEnabled);
    $('#soundEffectsBtn').style.opacity = State.soundEnabled ? '1' : '0.4';
    toast(State.soundEnabled ? 'Sound feedback enabled.' : 'Sound feedback muted.');
  });

  $('#toggleAiVoiceBtn').addEventListener('click', () => {
    State.voiceEnabled = !State.voiceEnabled;
    localStorage.setItem('tv_voice', State.voiceEnabled);
    $('#toggleAiVoiceBtn').style.color = State.voiceEnabled ? 'var(--brand-accent)' : 'var(--ink-muted)';
    toast(State.voiceEnabled ? 'Nova Voice Speech Enabled' : 'Nova Voice Muted');
  });

  $('#logoutBtn').addEventListener('click', () => {
    stopAmbientSound();
    sessionStorage.removeItem('tv_user');
    State.user = null;
    $('#appSection').hidden = true;
    $('#examinerDemoBar').hidden = true;
    $('#authSection').hidden = false;
    toast('Signed out successfully.');
  });

  $('#floatingAiBtn').addEventListener('click', () => toggleAiDrawer(true));
  $('#closeAiDrawerBtn').addEventListener('click', () => toggleAiDrawer(false));

  $$('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $('#aiChatInput').value = btn.dataset.prompt;
      $('#aiChatForm').dispatchEvent(new Event('submit'));
    });
  });

  $('#aiChatForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#aiChatInput');
    const msg = input.value.trim();
    if (!msg) return;

    appendChatMessage('user', msg);
    input.value = '';

    const loadingId = appendChatLoading();

    try {
      const res = await api('/companion', {
        method: 'POST',
        body: JSON.stringify({ message: msg, mood: 4, energy: 4 })
      });
      removeChatLoading(loadingId);
      appendChatMessage('ai', res.reply);
      playSuccessChime();

      if (State.voiceEnabled && 'speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(res.reply);
        utter.rate = 1.05;
        window.speechSynthesis.speak(utter);
      }
    } catch (err) {
      removeChatLoading(loadingId);
      appendChatMessage('ai', "I'm here with you. Take one deep breath, write down your next step, and let's tackle it with calm clarity.");
    }
  });

  $('#openCommandPaletteBtn').addEventListener('click', () => openCommandPalette());
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCommandPalette();
    }
  });

  $('#notifButton').addEventListener('click', () => {
    const dropdown = $('#notifDropdown');
    dropdown.hidden = !dropdown.hidden;
  });

  $('#markAllReadBtn').addEventListener('click', () => {
    $$('.notif-item').forEach(el => el.classList.remove('unread'));
    $('#notifBadge').textContent = '0';
    $('#notifDropdown').hidden = true;
    toast('All notifications marked as read.');
  });

  $('#primaryActionBtn').addEventListener('click', () => {
    if (State.user && State.user.role === 'TEEN') {
      openNewGoalModal();
    } else if (State.user && State.user.role === 'MENTOR') {
      openBookSessionModal();
    } else if (State.user && State.user.role === 'PARENT') {
      openSendKudosModal();
    } else if (State.user && State.user.role === 'INVESTOR') {
      openPitchDeckModal();
    } else {
      navigateTo('home');
    }
  });

  $('#modalCloseBtn').addEventListener('click', () => {
    $('#appModal').close();
    stopBreathingOrb();
  });

  const savedUser = sessionStorage.getItem('tv_user');
  if (savedUser) {
    try {
      State.user = JSON.parse(savedUser);
      launchApp();
    } catch (e) {
      sessionStorage.removeItem('tv_user');
    }
  }
});

/* ==========================================================================
   WORKSPACE LAUNCH & NAVIGATION
   ========================================================================== */

async function launchApp() {
  $('#authSection').hidden = true;
  $('#appSection').hidden = false;
  $('#examinerDemoBar').hidden = false;

  $('#userNameDisplay').textContent = State.user.name;
  $('#userAvatar').textContent = State.user.avatar || State.user.name.split(' ').map(n => n[0]).join('');

  const roleDisplayNames = {
    TEEN: 'Student Account',
    MENTOR: 'Senior Mentor',
    PARENT: 'Parent & Guardian View',
    INSTITUTION: 'Institution Success Lead',
    INVESTOR: 'Lead Investor & Venture Partner'
  };
  $('#userRoleDisplay').textContent = roleDisplayNames[State.user.role] || 'Student Account';

  const workspaceLabels = {
    TEEN: 'STUDENT SPACE',
    MENTOR: 'MENTOR WORKSPACE',
    PARENT: 'PARENT CIRCLE',
    INSTITUTION: 'CAMPUS INTELLIGENCE',
    INVESTOR: 'VENTURE DEAL ROOM'
  };
  $('#workspaceLabel').textContent = workspaceLabels[State.user.role] || 'STUDENT SPACE';

  State.data = await api('/dashboard/' + State.user.id);
  if (State.data && State.data.habits && State.data.habits.length) {
    State.habits = State.data.habits;
  }
  if (!State.data.flashcards || !State.data.flashcards.length) {
    State.data.flashcards = [
      { id: 1, topic: 'Design Systems', front: 'What is a Design Token?', back: 'A semantic variable (color, spacing, typography) storing design decisions for unified cross-platform consistency.', category: 'Design', mastery: 'Mastered' },
      { id: 2, topic: 'Cognitive Science', front: 'What is the Pomodoro Focus Interval?', back: '25 minutes of mono-tasking deep work followed by a 5-minute cognitive reset.', category: 'Wellness', mastery: 'Learning' },
      { id: 3, topic: 'Algorithms', front: 'What is the time complexity of Binary Search?', back: 'O(log n) — because the search space is cut in half on every step.', category: 'Technology', mastery: 'Learning' },
      { id: 4, topic: 'Applied AI', front: 'What is Prompt Grounding in LLMs?', back: 'Supplying verified domain context to anchor model reasoning and prevent hallucinations.', category: 'AI', mastery: 'Mastered' },
      { id: 5, topic: 'Mental Ergonomics', front: 'What is the 20-20-20 visual rest protocol?', back: 'Every 20 minutes of screen work, look at an object 20 feet away for 20 seconds to relax ciliary eye muscles.', category: 'Wellness', mastery: 'Review' }
    ];
  }
  updateStatsDisplay();
  renderSidebarNav();
  renderNotificationsList();
  navigateTo('home');
}

window.quickLaunchDemo = async function(targetRole) {
  const roleEmails = {
    TEEN: 'ishaan@teenverse.demo',
    MENTOR: 'mentor@teenverse.demo',
    PARENT: 'parent@teenverse.demo',
    INSTITUTION: 'admin@teenverse.demo',
    INVESTOR: 'investor@teenverse.demo'
  };
  const email = roleEmails[targetRole] || 'ishaan@teenverse.demo';
  try {
    const auth = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: '123456', role: targetRole })
    });
    State.user = auth.user;
    State.role = targetRole;
    sessionStorage.setItem('tv_user', JSON.stringify(State.user));
    triggerConfetti();
    await launchApp();
    toast(`Entered ${targetRole} Workspace`);
  } catch (err) {
    toast('Access error: ' + err.message);
  }
};

window.returnToLanding = function() {
  $('#appSection').hidden = true;
  $('#examinerDemoBar').hidden = true;
  $('#authSection').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  toast('Returned to Pitch Showcase & Landing.');
};

function updateStatsDisplay() {
  if (State.user) {
    $('#streakCount').textContent = State.user.streak || 0;
    $('#xpCount').textContent = (State.user.xp || 0).toLocaleString();
  }
}

function renderNotificationsList() {
  const container = $('#notifList');
  if (!container || !State.data || !State.data.notifications) return;
  container.innerHTML = State.data.notifications.map(n => `
    <div class="notif-item ${n.unread ? 'unread' : ''}">
      <span class="notif-icon-box">${Icons.render('sparkles', 16)}</span>
      <div class="notif-content">
        <p>${n.text}</p>
        <span class="notif-time">${n.time}</span>
      </div>
    </div>
  `).join('');
  $('#notifBadge').textContent = State.data.notifications.filter(n => n.unread).length;
}

function renderSidebarNav() {
  const navContainer = $('#sidebarNav');
  const role = State.user.role;

  let navItems = [];
  if (role === 'TEEN') {
    navItems = [
      { id: 'home', icon: Icons.render('zap', 16), label: 'Overview' },
      { id: 'well', icon: Icons.render('heart', 16), label: 'Well-being & Journal' },
      { id: 'focus', icon: Icons.render('clock', 16), label: 'Deep Focus Space' },
      { id: 'learn', icon: Icons.render('book', 16), label: 'Skill Forge', badge: 'New' },
      { id: 'career', icon: Icons.render('compass', 16), label: 'Career Studio' },
      { id: 'community', icon: Icons.render('users', 16), label: 'Campus & Clubs' },
      { id: 'portfolio', icon: Icons.render('award', 16), label: 'Portfolio & Badges' }
    ];
  } else if (role === 'MENTOR') {
    navItems = [
      { id: 'home', icon: Icons.render('zap', 16), label: 'Overview' },
      { id: 'students', icon: Icons.render('users', 16), label: 'My Students' },
      { id: 'sessions', icon: Icons.render('calendar', 16), label: '1-on-1 Sessions', badge: 'Active' },
      { id: 'notes', icon: Icons.render('fileText', 16), label: 'Session Notes' },
      { id: 'resources', icon: Icons.render('book', 16), label: 'Mentor Playbook' }
    ];
  } else if (role === 'PARENT') {
    navItems = [
      { id: 'home', icon: Icons.render('zap', 16), label: 'Student Overview' },
      { id: 'wellness', icon: Icons.render('heart', 16), label: 'Wellness Radar' },
      { id: 'celebrations', icon: Icons.render('award', 16), label: 'Celebrations & Kudos' },
      { id: 'guidance', icon: Icons.render('messageCircle', 16), label: 'Family Conversation Hub' }
    ];
  } else if (role === 'INSTITUTION') {
    navItems = [
      { id: 'home', icon: Icons.render('activity', 16), label: 'Executive Overview' },
      { id: 'analytics', icon: Icons.render('barChart', 16), label: 'Wellness & Retention' },
      { id: 'clusters', icon: Icons.render('compass', 16), label: 'Demand Clusters' },
      { id: 'reports', icon: Icons.render('download', 16), label: 'Report Generator' }
    ];
  } else if (role === 'INVESTOR') {
    navItems = [
      { id: 'home', icon: Icons.render('zap', 16), label: 'Executive Deal Room' },
      { id: 'deck', icon: Icons.render('sparkles', 16), label: '10-Slide Pitch Deck', badge: 'Key' },
      { id: 'financials', icon: Icons.render('barChart', 16), label: 'Unit Economics & Model' },
      { id: 'calculator', icon: Icons.render('activity', 16), label: 'Campus ROI Simulator' },
      { id: 'diligence', icon: Icons.render('shield', 16), label: 'Due Diligence & Allocation' }
    ];
  }

  navContainer.innerHTML = navItems.map(item => `
    <button type="button" class="nav-link ${item.id === State.activeView ? 'active' : ''}" data-view="${item.id}">
      <span class="nav-icon">${item.icon}</span>
      <span>${item.label}</span>
      ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
    </button>
  `).join('');

  $$('.nav-link').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.view));
  });
}

function navigateTo(viewId) {
  State.activeView = viewId;
  $$('.nav-link').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewId);
  });

  const role = State.user.role;
  if (role === 'TEEN') {
    renderStudentView(viewId);
  } else if (role === 'MENTOR') {
    renderMentorView(viewId);
  } else if (role === 'PARENT') {
    renderParentView(viewId);
  } else if (role === 'INSTITUTION') {
    renderInstitutionView(viewId);
  } else if (role === 'INVESTOR') {
    renderInvestorView(viewId);
  }
}

function setTopbarHeader(kicker, title, primaryActionText) {
  $('#viewKicker').textContent = kicker;
  $('#viewTitle').textContent = title;
  $('#primaryActionBtn').innerHTML = `${Icons.render('plus', 16)} <span>${primaryActionText || 'New Goal'}</span>`;
}

/* ==========================================================================
   STUDENT WORKSPACE VIEWS
   ========================================================================== */

function renderStudentView(viewId) {
  const container = $('#dynamicView');
  const d = State.data;

  switch (viewId) {
    case 'home':
      setTopbarHeader('STUDENT DASHBOARD', 'Your week, in focus.', 'New Goal');
      container.innerHTML = `
        <div class="hero-intention-card tilt-card">
          <div class="hero-content">
            <span class="hero-tag">DAILY INTENTION · WEEK 4</span>
            <h2>Protect your creative flow without burning out.</h2>
            <p>You are maintaining a 6-day study streak with high focus velocity. Your next milestone is the UI/UX design systems case study review with Aarav.</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-mint" onclick="navigateTo('focus')">
                ${Icons.render('zap', 16)} <span>Start 25m Focus Block</span>
              </button>
              <button type="button" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.3)" onclick="startBreathingOrbModal()">
                ${Icons.render('heart', 16)} <span>60s Breathing Reset</span>
              </button>
            </div>
          </div>
          <div class="hero-visual">
            <div class="level-card">
              <span class="level-badge">LEVEL 4 SCHOLAR</span>
              <div class="level-title">${State.user.xp} XP</div>
              <div class="level-sub">80 XP to Level 5 Master</div>
            </div>
          </div>
        </div>

        <div class="grid-2col">
          <div style="display:grid;gap:24px">
            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">COMPOUNDING PROGRESS</span>
                  <h3>Goals in Motion</h3>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" onclick="openNewGoalModal()">+ Add Goal</button>
              </div>
              <div class="goals-list" id="dashboardGoalsList">
                ${d.goals.map(renderGoalItemHtml).join('')}
              </div>
            </div>

            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">DAILY RITUAL MATRIX</span>
                  <h3>Mindful Habits</h3>
                </div>
                <span class="badge-tag" style="font-family:var(--font-mono);font-size:0.72rem;color:var(--brand-accent)">
                  ${State.habits.filter(h => h.completed).length} of ${State.habits.length} Complete
                </span>
              </div>
              <div class="habit-matrix-list" id="habitMatrixList">
                ${State.habits.map(renderHabitItemHtml).join('')}
              </div>
            </div>
          </div>

          <div style="display:grid;gap:24px">
            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">CONSISTENCY RADAR</span>
                  <h3>Weekly Momentum</h3>
                </div>
              </div>
              <div class="grid-3col" style="text-align:center;margin-bottom:16px">
                <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                  <strong style="font-size:1.6rem;font-family:var(--font-serif)">${State.user.streak}d</strong>
                  <div style="font-size:0.75rem;color:var(--ink-muted);margin-top:4px">Active Streak</div>
                </div>
                <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                  <strong style="font-size:1.6rem;font-family:var(--font-serif)">4.2</strong>
                  <div style="font-size:0.75rem;color:var(--ink-muted);margin-top:4px">Avg Energy</div>
                </div>
                <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                  <strong style="font-size:1.6rem;font-family:var(--font-serif)">180m</strong>
                  <div style="font-size:0.75rem;color:var(--ink-muted);margin-top:4px">Deep Focus</div>
                </div>
              </div>

              <!-- Interactive SVG Momentum Line/Bar Chart -->
              <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                <div style="font-size:0.75rem;color:var(--ink-muted);margin-bottom:8px">Focus Velocity (Mon - Sun)</div>
                <svg viewBox="0 0 300 80" style="width:100%;height:80px">
                  <line x1="0" y1="70" x2="300" y2="70" stroke="var(--card-border)" stroke-width="1"/>
                  <rect x="20" y="30" width="22" height="40" rx="4" fill="var(--brand-accent)" opacity="0.8"/>
                  <rect x="60" y="20" width="22" height="50" rx="4" fill="var(--brand-accent)" opacity="0.9"/>
                  <rect x="100" y="40" width="22" height="30" rx="4" fill="var(--brand-accent)" opacity="0.7"/>
                  <rect x="140" y="15" width="22" height="55" rx="4" fill="var(--brand-accent)"/>
                  <rect x="180" y="25" width="22" height="45" rx="4" fill="var(--brand-accent)" opacity="0.85"/>
                  <rect x="220" y="10" width="22" height="60" rx="4" fill="var(--brand-accent)"/>
                  <rect x="260" y="50" width="22" height="20" rx="4" fill="var(--card-border)"/>
                  <text x="31" y="78" font-size="8" fill="var(--ink-muted)" text-anchor="middle">M</text>
                  <text x="71" y="78" font-size="8" fill="var(--ink-muted)" text-anchor="middle">T</text>
                  <text x="111" y="78" font-size="8" fill="var(--ink-muted)" text-anchor="middle">W</text>
                  <text x="151" y="78" font-size="8" fill="var(--ink-muted)" text-anchor="middle">T</text>
                  <text x="191" y="78" font-size="8" fill="var(--ink-muted)" text-anchor="middle">F</text>
                  <text x="231" y="78" font-size="8" fill="var(--ink-muted)" text-anchor="middle">S</text>
                  <text x="271" y="78" font-size="8" fill="var(--ink-muted)" text-anchor="middle">S</text>
                </svg>
              </div>
            </div>

            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">CALENDAR & SESSIONS</span>
                  <h3>Next Steps</h3>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" onclick="navigateTo('community')">View all</button>
              </div>
              <div style="display:grid;gap:10px">
                ${d.events.map(e => `
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                    <div>
                      <strong style="font-size:0.88rem;display:block">${e.title}</strong>
                      <span style="font-size:0.75rem;color:var(--ink-muted)">${e.date} · ${e.type}</span>
                    </div>
                    <span class="category-tag ${e.rsvp ? 'cat-wellbeing' : 'cat-career'}">${e.rsvp ? 'RSVP Confirmed' : 'Open'}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
      break;

    case 'well':
      setTopbarHeader('WELL-BEING & VENT JOURNAL', 'A private student sanctuary to pause, reflect, and reset.', 'Log Check-in');
      container.innerHTML = `
        <div class="grid-2col">
          <div class="app-card tilt-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span class="card-tag">🔒 ZERO-KNOWLEDGE &middot; 100% PRIVATE</span>
              <span class="badge-tag cat-wellbeing" style="font-size:0.72rem">+35 XP Check-in</span>
            </div>
            <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 4px">How are you feeling right now?</h3>
            <p style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:14px">Completely private to your space. Never visible to mentors, schools, or parents without your consent.</p>

            <label style="font-size:0.85rem;font-weight:700;display:block;margin-bottom:8px">Select Your Current Headspace</label>
            <div class="mood-emoji-row" id="moodSelector">
              <div class="mood-emoji-card" data-level="5" title="Energized & In Flow">
                <span class="mood-emoji-icon">⚡</span>
                <span class="mood-emoji-label">Energized</span>
              </div>
              <div class="mood-emoji-card selected" data-level="4" title="Good & Steady">
                <span class="mood-emoji-icon">😊</span>
                <span class="mood-emoji-label">Good Vibes</span>
              </div>
              <div class="mood-emoji-card" data-level="3" title="Calm & Grounded">
                <span class="mood-emoji-icon">☕</span>
                <span class="mood-emoji-label">Calm Focus</span>
              </div>
              <div class="mood-emoji-card" data-level="2" title="Tired or Low Battery">
                <span class="mood-emoji-icon">🥱</span>
                <span class="mood-emoji-label">Low Battery</span>
              </div>
              <div class="mood-emoji-card" data-level="1" title="Overwhelmed / Brain Fry">
                <span class="mood-emoji-icon">🤯</span>
                <span class="mood-emoji-label">Brain Fry</span>
              </div>
            </div>

            <!-- Student Vibe Tags -->
            <div style="margin-bottom:14px">
              <label style="font-size:0.82rem;font-weight:700;display:block;margin-bottom:6px">Quick Vibe Tags</label>
              <div class="reflection-prompts">
                <button type="button" class="prompt-chip" onclick="addTag('#ExamGrind')">#ExamGrind</button>
                <button type="button" class="prompt-chip" onclick="addTag('#LateNightFlow')">#LateNightFlow</button>
                <button type="button" class="prompt-chip" onclick="addTag('#NeedCoffee')">#NeedCoffee</button>
                <button type="button" class="prompt-chip" onclick="addTag('#SmallWin')">#SmallWin</button>
                <button type="button" class="prompt-chip" onclick="addTag('#BrainDump')">#BrainDump</button>
                <button type="button" class="prompt-chip" onclick="addTag('#ZenMode')">#ZenMode</button>
              </div>
            </div>

            <div style="margin-bottom:12px">
              <label style="font-size:0.82rem;font-weight:700;display:block;margin-bottom:6px">Inspiration Starters</label>
              <div class="reflection-prompts">
                <button type="button" class="prompt-chip" onclick="pastePrompt('What gave me the most momentum today was...')">What gave me momentum</button>
                <button type="button" class="prompt-chip" onclick="pastePrompt('Something I need to let go of before tomorrow is...')">Letting go of fatigue</button>
                <button type="button" class="prompt-chip" onclick="pastePrompt('A small win I am proud of this week:')">A small win</button>
              </div>
            </div>

            <div class="form-group">
              <textarea id="reflectionText" rows="4" placeholder="Vent freely or write what's on your mind... no judgment, no edits."></textarea>
            </div>

            <button type="button" class="btn btn-primary btn-block" style="margin-top:14px" onclick="saveCheckinEntry()">
              <span>Save Private Check-in (+35 XP)</span>
            </button>

            <!-- Instant Nova AI Affirmation Box -->
            <div id="novaEncouragementBox" style="display:none;margin-top:16px;padding:14px;background:var(--accent-mint-subtle);border:1px solid var(--brand-accent);border-radius:var(--radius-md)"></div>
          </div>

          <div style="display:grid;gap:20px">
            <div class="app-card tilt-card">
              <span class="card-tag">MINDFUL RESET PROTOCOLS</span>
              <h3 style="font-family:var(--font-serif);font-size:1.3rem;margin:6px 0 6px">Interactive Reset Tools</h3>
              <p style="font-size:0.86rem;margin-bottom:16px">Ground your nervous system and release study tension in under 2 minutes.</p>

              <div style="display:grid;gap:10px">
                <button type="button" class="btn btn-mint btn-block" onclick="startBreathingOrbModal()">
                  ${Icons.render('heart', 16)} <span>Launch 4-7-8 Breathing Orb</span>
                </button>
                <button type="button" class="btn btn-outline btn-block" onclick="openGroundingModal()">
                  ${Icons.render('shield', 16)} <span>5-4-3-2-1 Grounding Ritual</span>
                </button>
                <button type="button" class="btn btn-ghost btn-block" onclick="openWellnessAuditModal()">
                  ${Icons.render('activity', 16)} <span>Digital Wellness & Screen-Time Audit</span>
                </button>
              </div>
            </div>

            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">HISTORY</span>
                  <h3>Past Reflections</h3>
                </div>
              </div>
              <div class="timeline-list" id="checkinHistoryTimeline">
                ${d.checkins.map(c => `
                  <div class="timeline-card">
                    <div class="timeline-meta">
                      <span class="category-tag cat-wellbeing">${c.sentiment || 'Reflective'} · Level ${c.mood}/5</span>
                      <span>${new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p style="font-size:0.86rem;line-height:1.5">${c.reflection}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
      setupMoodSelector();
      break;

    case 'focus':
      setTopbarHeader('DEEP FOCUS SPACE', 'Mono-tasking with synthesized ambient soundscapes.', 'Start Focus');
      container.innerHTML = `
        <div class="grid-2col">
          <div class="app-card focus-hero-card tilt-card">
            <div class="mode-selector-pills">
              <button type="button" class="mode-pill ${State.timer.mode === 'pomodoro' ? 'active' : ''}" onclick="setTimerMode('pomodoro', 1500)">25m Focus</button>
              <button type="button" class="mode-pill ${State.timer.mode === 'deepWork' ? 'active' : ''}" onclick="setTimerMode('deepWork', 3000)">50m Deep Work</button>
              <button type="button" class="mode-pill ${State.timer.mode === 'shortBreak' ? 'active' : ''}" onclick="setTimerMode('shortBreak', 300)">5m Rest</button>
              <button type="button" class="mode-pill ${State.timer.mode === 'longBreak' ? 'active' : ''}" onclick="setTimerMode('longBreak', 900)">15m Deep Rest</button>
            </div>

            <div class="timer-circle-wrap">
              <svg class="timer-svg" viewBox="0 0 240 240">
                <circle class="timer-bg-circle" cx="120" cy="120" r="110"></circle>
                <circle class="timer-progress-circle" id="timerProgressCircle" cx="120" cy="120" r="110"></circle>
              </svg>
              <div class="timer-digits-overlay">
                <div class="timer-digits" id="timerDisplay">25:00</div>
                <div class="timer-mode-tag" id="timerModeLabel">DEEP WORK SPRINT</div>
              </div>
            </div>

            <div class="timer-controls-row">
              <button type="button" class="btn btn-primary btn-lg" id="timerToggleBtn" onclick="toggleTimer()">
                ${Icons.render(State.timer.isRunning ? 'pause' : 'play', 16)}
                <span>${State.timer.isRunning ? 'Pause Session' : 'Begin Focus Session'}</span>
              </button>
              <button type="button" class="btn btn-ghost btn-lg" onclick="resetFocusTimer()">
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div style="display:grid;gap:20px">
            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">AUDIO ERGONOMICS</span>
                  <h3>Synthesized Ambient Soundscapes</h3>
                </div>
              </div>
              <div class="soundscapes-panel">
                <div class="sound-card ${State.audio.activeSound === 'rain' ? 'playing' : ''}" data-sound="rain" onclick="toggleAmbientSound('rain')">
                  <div class="sound-info">
                    <div class="sound-icon-box">${Icons.render('cloudRain', 18)}</div>
                    <div>
                      <strong>Gentle Rain & White Noise</strong>
                      <div style="font-size:0.75rem;color:var(--ink-muted)">Blocks background chatter & room acoustics</div>
                    </div>
                  </div>
                  <span class="btn-text-sm">${State.audio.activeSound === 'rain' ? 'Playing' : 'Play'}</span>
                </div>

                <div class="sound-card ${State.audio.activeSound === 'stream' ? 'playing' : ''}" data-sound="stream" onclick="toggleAmbientSound('stream')">
                  <div class="sound-info">
                    <div class="sound-icon-box">${Icons.render('trees', 18)}</div>
                    <div>
                      <strong>Forest River Stream (Brown Noise)</strong>
                      <div style="font-size:0.75rem;color:var(--ink-muted)">Warm lower frequencies for cognitive relaxation</div>
                    </div>
                  </div>
                  <span class="btn-text-sm">${State.audio.activeSound === 'stream' ? 'Playing' : 'Play'}</span>
                </div>

                <div class="sound-card ${State.audio.activeSound === 'binaural' ? 'playing' : ''}" data-sound="binaural" onclick="toggleAmbientSound('binaural')">
                  <div class="sound-info">
                    <div class="sound-icon-box">${Icons.render('sparkles', 18)}</div>
                    <div>
                      <strong>432Hz Binaural Focus Tone</strong>
                      <div style="font-size:0.75rem;color:var(--ink-muted)">Harmonic resonance for deep flow state</div>
                    </div>
                  </div>
                  <span class="btn-text-sm">${State.audio.activeSound === 'binaural' ? 'Playing' : 'Play'}</span>
                </div>
              </div>
            </div>

            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">MONO-TASK SCRATCHPAD</span>
                  <h3>Focus Notes & Thoughts</h3>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" onclick="downloadScratchpad()">
                  ${Icons.render('download', 14)} <span>Export .md</span>
                </button>
              </div>
              <textarea class="scratchpad-area" id="scratchpadInput" rows="5" oninput="saveScratchpad(this.value)">${State.timer.scratchpad}</textarea>
            </div>
          </div>
        </div>
      `;
      updateTimerDisplay();
      break;

    case 'learn':
      setTopbarHeader('SKILL FORGE & SMART FLASHCARDS', 'Master core concepts through interactive spaced-repetition cards.', 'Explore Courses');
      const cards = (d.flashcards && d.flashcards.length) ? d.flashcards : [
        { id: 1, topic: 'Design Systems', front: 'What is a Design Token?', back: 'A semantic variable (color, spacing, typography) storing design decisions for unified cross-platform consistency.', category: 'Design', mastery: 'Mastered' },
        { id: 2, topic: 'Cognitive Science', front: 'What is the Pomodoro Focus Interval?', back: '25 minutes of mono-tasking deep work followed by a 5-minute cognitive reset.', category: 'Wellness', mastery: 'Learning' },
        { id: 3, topic: 'Algorithms', front: 'What is the time complexity of Binary Search?', back: 'O(log n) — because the search space is cut in half on every step.', category: 'Technology', mastery: 'Learning' },
        { id: 4, topic: 'Applied AI', front: 'What is Prompt Grounding in LLMs?', back: 'Supplying verified domain context to anchor model reasoning and prevent hallucinations.', category: 'AI', mastery: 'Mastered' },
        { id: 5, topic: 'Mental Ergonomics', front: 'What is the 20-20-20 visual rest protocol?', back: 'Every 20 minutes of screen work, look at an object 20 feet away for 20 seconds to relax ciliary eye muscles.', category: 'Wellness', mastery: 'Review' }
      ];
      d.flashcards = cards;
      const idx = Math.min(State.flashcards.index, cards.length - 1);
      State.flashcards.index = Math.max(0, idx);
      const curCard = cards[State.flashcards.index];

      const masteryClass = {
        'Mastered': 'cat-wellbeing',
        'Learning': 'cat-career',
        'Review': 'cat-learning'
      }[curCard.mastery] || 'cat-learning';

      const masteredCount = cards.filter(c => c.mastery === 'Mastered').length;

      container.innerHTML = `
        <div class="grid-2col" style="margin-bottom:24px">
          <!-- Interactive 3D Study Flashcard Deck -->
          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">SPACED REPETITION STUDY DECK</span>
                <h3>${curCard.topic}</h3>
              </div>
              <div style="display:flex;gap:6px;align-items:center">
                <span class="category-tag ${masteryClass}">${curCard.mastery}</span>
                <span style="font-size:0.75rem;font-family:var(--font-mono);color:var(--ink-muted)">${State.flashcards.index + 1}/${cards.length}</span>
              </div>
            </div>

            <!-- 3D Flashcard Stage with Click to Flip -->
            <div class="flashcard-stage ${State.flashcards.isFlipped ? 'is-flipped' : ''}" id="flashcardStage" onclick="toggleFlipFlashcard()" title="Click card or press spacebar to flip">
              <div class="flashcard-card-3d">
                <div class="flashcard-side flashcard-front-face">
                  <span class="category-tag cat-learning" style="margin-bottom:12px">${curCard.category} · QUESTION</span>
                  <h3 style="font-size:1.2rem;line-height:1.45;margin:8px 0">${curCard.front}</h3>
                  <p style="font-size:0.8rem;color:var(--ink-muted);margin-top:14px">Tap card to reveal answer breakdown ↷</p>
                </div>
                <div class="flashcard-side flashcard-back-face">
                  <span class="category-tag cat-wellbeing" style="margin-bottom:12px">KEY TAKEAWAY</span>
                  <p style="font-size:0.92rem;line-height:1.6;max-width:380px;margin:8px 0">${curCard.back}</p>
                  <p style="font-size:0.78rem;color:var(--brand-accent);margin-top:12px">Rate your recall below to earn XP ↓</p>
                </div>
              </div>
            </div>

            <!-- Spaced-Repetition Rating Action Buttons -->
            <div class="rating-btn-row">
              <button type="button" class="btn-rating again" onclick="reviewFlashcard('again')" title="Review again (+10 XP)">
                🔄 Again (+10 XP)
              </button>
              <button type="button" class="btn-rating good" onclick="reviewFlashcard('good')" title="Good recall (+25 XP)">
                👍 Good (+25 XP)
              </button>
              <button type="button" class="btn-rating easy" onclick="reviewFlashcard('easy')" title="Mastered (+50 XP)">
                ⚡ Mastered (+50 XP)
              </button>
            </div>

            <!-- Card Navigation & Add Custom Card Row -->
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--card-border)">
              <button type="button" class="btn btn-ghost btn-sm" onclick="prevFlashcard()">← Previous</button>
              <button type="button" class="btn btn-ghost btn-sm" onclick="openNewFlashcardModal()">+ Add Card</button>
              <button type="button" class="btn btn-ghost btn-sm" onclick="nextFlashcard()">Next Card →</button>
            </div>
          </div>

          <!-- Learning Velocity & Certification Card -->
          <div class="app-card tilt-card">
            <span class="card-tag">LEARNING VELOCITY</span>
            <h3>Skills Unlocked & Certification</h3>
            <div class="grid-3col" style="margin-top:14px;text-align:center">
              <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                <strong style="font-size:1.5rem;font-family:var(--font-serif)">${masteredCount}/${cards.length}</strong>
                <span style="font-size:0.75rem;color:var(--ink-muted);display:block;margin-top:4px">Cards Mastered</span>
              </div>
              <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                <strong style="font-size:1.5rem;font-family:var(--font-serif)">12 / 16</strong>
                <span style="font-size:0.75rem;color:var(--ink-muted);display:block;margin-top:4px">Lessons Done</span>
              </div>
              <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                <strong style="font-size:1.5rem;font-family:var(--font-serif);color:var(--brand-accent)">+650</strong>
                <span style="font-size:0.75rem;color:var(--ink-muted);display:block;margin-top:4px">Study XP</span>
              </div>
            </div>

            <div style="display:flex;gap:10px;margin-top:16px">
              <button type="button" class="btn btn-primary btn-block" onclick="openModuleModal(1)">
                <span>Launch Sprint Module</span>
              </button>
              <button type="button" class="btn btn-outline" onclick="openCertificateModal('Human-Centred Systems Design')">
                ${Icons.render('award', 16)} <span>Certificate</span>
              </button>
            </div>
          </div>
        </div>

        <div class="grid-2col">
          ${d.modules.map(m => `
            <div class="module-card tilt-card">
              <div class="module-top">
                <div class="feature-icon-box">${Icons.render('book', 20)}</div>
                <div>
                  <span class="category-tag cat-learning">${m.category}</span>
                  <h4 style="font-size:1.1rem;margin:6px 0 4px">${m.title}</h4>
                  <p style="font-size:0.82rem;color:var(--ink-muted)">${m.summary || 'Practical real-world coursework and case building.'}</p>
                </div>
              </div>

              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:6px">
                  <span>${m.completed} of ${m.lessons} Lessons</span>
                  <strong>${Math.round((m.completed / m.lessons) * 100)}%</strong>
                </div>
                <div class="goal-progress-bar">
                  <div class="goal-progress-fill" style="width:${(m.completed / m.lessons) * 100}%"></div>
                </div>
              </div>

              <div style="display:flex;gap:8px">
                <button type="button" class="btn btn-ghost btn-block btn-sm" onclick="openModuleModal(${m.id})">
                  <span>${m.completed === m.lessons ? 'Review Course' : 'Open Curriculum →'}</span>
                </button>
                ${m.completed === m.lessons ? `
                  <button type="button" class="btn btn-outline btn-sm" onclick="openCertificateModal('${m.title}')">Award</button>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;
      break;

    case 'career':
      setTopbarHeader('CAREER STUDIO', 'Explore trajectories, fellowships, and internships.', 'Career Assessment');
      container.innerHTML = `
        <div class="hero-intention-card tilt-card" style="margin-bottom:24px">
          <div class="hero-content">
            <span class="hero-tag">CAREER COMPASS · AI ALIGNMENT</span>
            <h2>Product Design & Systems Strategy (98% Match)</h2>
            <p>Your assessment indicates high aptitude for human-centered interaction design, token taxonomy, and design-to-code bridges.</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-mint" onclick="openCareerCompassModal()">
                ${Icons.render('compass', 16)} <span>Take 5-Step Career Quiz</span>
              </button>
              <button type="button" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.3)" onclick="openBookSessionModal('Aarav Kapoor', 2)">
                ${Icons.render('calendar', 16)} <span>Book Mentor Review</span>
              </button>
            </div>
          </div>
        </div>

        <div class="app-card tilt-card">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">CURATED STUDENT PIPELINE</span>
              <h3>Active Fellowships & Internships</h3>
            </div>
          </div>
          <div style="display:grid;gap:14px">
            ${d.opportunities.map(op => `
              <div class="opportunity-card">
                <div>
                  <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px">
                    <span class="category-tag cat-career">${op.tag}</span>
                    <span class="category-tag cat-wellbeing">${op.match}</span>
                  </div>
                  <h4 style="font-size:1.05rem;margin-bottom:4px">${op.title}</h4>
                  <p style="font-size:0.84rem;color:var(--ink-muted)">${op.org} · Deadline: ${op.deadline} · ${op.stipend}</p>
                </div>
                <div style="display:flex;gap:8px">
                  <button type="button" class="btn btn-ghost btn-sm" onclick="toast('Saved to your application tracker.')">Save</button>
                  <button type="button" class="btn btn-primary btn-sm" onclick="toast('Redirecting to verified applicant portal...')">Apply Now →</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      break;

    case 'community':
      setTopbarHeader('CAMPUS & CLUBS', 'Find your people, join guilds, and collaborate.', 'Explore Clubs');
      container.innerHTML = `
        <div class="grid-2col">
          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">CAMPUS WORKSHOPS</span>
                <h3>Upcoming Meetups</h3>
              </div>
            </div>
            <div style="display:grid;gap:14px">
              ${d.events.map(ev => `
                <div style="padding:16px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center">
                  <div>
                    <span class="category-tag cat-wellbeing" style="margin-bottom:4px;display:inline-block">${ev.type}</span>
                    <h4 style="font-size:0.98rem;margin-bottom:4px">${ev.title}</h4>
                    <p style="font-size:0.78rem;color:var(--ink-muted)">${ev.date} · ${ev.attendees} attending</p>
                  </div>
                  <button type="button" class="btn ${ev.rsvp ? 'btn-ghost' : 'btn-primary'} btn-sm" onclick="toggleEventRsvp(${ev.id})">
                    <span>${ev.rsvp ? '✓ Attending' : 'RSVP'}</span>
                  </button>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="display:grid;gap:20px">
            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">STUDENT GUILDS</span>
                  <h3>Campus Guilds</h3>
                </div>
              </div>
              <div style="display:grid;gap:12px">
                ${d.clubs.map(c => `
                  <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center">
                    <div>
                      <strong>${c.name}</strong>
                      <div style="font-size:0.76rem;color:var(--ink-muted)">${c.description} · ${c.members} members</div>
                    </div>
                    <button type="button" class="btn ${c.joined ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="toggleClubJoin(${c.id})">
                      ${c.joined ? 'Joined' : 'Join Guild'}
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="app-card tilt-card">
              <div class="card-header-row">
                <div class="card-title-group">
                  <span class="card-tag">PEER STUDY LOUNGE</span>
                  <h3>Active Discussions</h3>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" onclick="openNewPostModal()">+ Post</button>
              </div>
              <div style="display:grid;gap:10px">
                ${d.discussions.map(p => `
                  <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                    <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--ink-muted)">
                      <strong>${p.author} (${p.authorRole})</strong>
                      <span>${p.time}</span>
                    </div>
                    <h5 style="font-size:0.9rem;margin:4px 0 2px">${p.title}</h5>
                    <p style="font-size:0.8rem;color:var(--ink-secondary)">${p.content}</p>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:0.75rem">
                      <span class="category-tag cat-learning">${p.tag}</span>
                      <button type="button" class="btn-text-sm" onclick="upvoteDiscussion(${p.id})">▲ Upvote (${p.upvotes})</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
      break;

    case 'portfolio':
      setTopbarHeader('PORTFOLIO & BADGES', 'Showcase compounding growth, case studies, and achievements.', 'Add Project');
      container.innerHTML = `
        <div class="app-card tilt-card" style="margin-bottom:24px">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">BADGE VAULT</span>
              <h3>Unlocked Milestones (${d.badges.filter(b => b.unlocked).length} / ${d.badges.length})</h3>
            </div>
          </div>
          <div class="badge-grid">
            ${d.badges.map(b => `
              <div class="achievement-badge-card tilt-card ${b.unlocked ? '' : 'locked'}">
                <div class="badge-icon">${Icons.render(b.icon || 'award', 28)}</div>
                <strong style="font-size:0.85rem;display:block">${b.name}</strong>
                <span style="font-size:0.7rem;color:var(--ink-muted)">${b.unlocked ? b.date : `Locked (${b.progress || 'Pending'})`}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="app-card tilt-card">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">CASE STUDIES & ARTIFACTS</span>
              <h3>Published Portfolio Projects</h3>
            </div>
            <button type="button" class="btn btn-primary btn-sm" onclick="openAddProjectModal()">+ Add Project</button>
          </div>
          <div class="grid-2col">
            ${d.projects.map(p => `
              <div style="padding:20px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;flex-direction:column;justify-content:space-between;gap:16px">
                <div>
                  <span class="category-tag cat-career">${p.category}</span>
                  <h4 style="font-size:1.15rem;margin:8px 0 6px">${p.title}</h4>
                  <p style="font-size:0.84rem;color:var(--ink-muted)">${p.description}</p>
                  <div style="display:flex;gap:6px;margin-top:10px">
                    ${(p.tags || []).map(t => `<span class="category-tag cat-learning" style="font-size:0.65rem">${t}</span>`).join('')}
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span style="font-size:0.78rem;color:var(--brand-accent);font-weight:700">● ${p.status} (${p.progress}%)</span>
                  <a href="${p.liveUrl}" target="_blank" class="btn btn-ghost btn-sm" style="text-decoration:none">View Link →</a>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      break;
  }
}

/* ==========================================================================
   MENTOR WORKSPACE VIEWS
   ========================================================================== */

async function renderMentorView(viewId) {
  const container = $('#dynamicView');

  switch (viewId) {
    case 'home':
      setTopbarHeader('MENTOR WORKSPACE', 'Guide students with context and care.', 'Book Session');
      const sessions = await api('/sessions');
      const notes = await api('/mentor/notes');

      container.innerHTML = `
        <div class="hero-intention-card tilt-card" style="margin-bottom:24px">
          <div class="hero-content">
            <span class="hero-tag">MENTOR VELOCITY</span>
            <h2>Guide students with empathy, clarity, and metrics.</h2>
            <p>You have ${sessions.length} confirmed 1-on-1 sessions and ${notes.length} confidential guidance records.</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-mint" onclick="openBookSessionModal()">
                ${Icons.render('calendar', 16)} <span>Schedule 1-on-1</span>
              </button>
              <button type="button" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.3)" onclick="navigateTo('students')">
                ${Icons.render('users', 16)} <span>Browse Student Roster</span>
              </button>
            </div>
          </div>
          <div class="hero-visual">
            <div class="level-card">
              <span class="level-badge">MENTOR SCORE</span>
              <div class="level-title">4.9 / 5.0</div>
              <div class="level-sub">24 students guided</div>
            </div>
          </div>
        </div>

        <div class="grid-2col">
          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">UPCOMING SESSIONS</span>
                <h3>1-on-1 Office Hours</h3>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" onclick="navigateTo('sessions')">View Calendar →</button>
            </div>
            <div style="display:grid;gap:12px">
              ${sessions.map(s => `
                <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center">
                  <div>
                    <strong style="display:block">${s.studentName}</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted)">${s.date} at ${s.time} · ${s.title}</span>
                  </div>
                  <a href="${s.meetUrl}" target="_blank" class="btn btn-primary btn-sm" style="text-decoration:none">Join Call</a>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">RECENT CONFIDENTIAL NOTES</span>
                <h3>Mentee Milestones</h3>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" onclick="navigateTo('notes')">Open Vault →</button>
            </div>
            <div style="display:grid;gap:10px">
              ${notes.slice(0, 3).map(n => `
                <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                  <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--brand-accent);font-weight:700">
                    <span>${n.studentName}</span>
                    <span style="color:var(--ink-muted)">${n.date}</span>
                  </div>
                  <p style="font-size:0.84rem;margin-top:4px;color:var(--ink-primary)">${n.note}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      break;

    case 'students':
      setTopbarHeader('STUDENT ROSTER', 'Mentee progress, well-being, and compounding milestones.', 'New Mentee');
      const rosterData = State.data.students || [];

      container.innerHTML = `
        <div class="app-card tilt-card">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">STUDENT SEARCH & FILTER</span>
              <h3>Active Mentee Roster (${rosterData.length})</h3>
            </div>
          </div>
          <div style="display:grid;gap:14px">
            ${rosterData.map(st => `
              <div style="padding:18px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px">
                <div style="display:flex;align-items:center;gap:14px">
                  <div class="user-avatar" style="width:44px;height:44px;font-size:1rem">${st.avatar || st.name.split(' ').map(n => n[0]).join('')}</div>
                  <div>
                    <strong style="font-size:1.05rem;display:block">${st.name}</strong>
                    <span style="font-size:0.82rem;color:var(--ink-muted)">${st.focus} · Streak: ${st.streak}d · Energy: ${st.energyScore}/5</span>
                    <div style="display:flex;gap:6px;margin-top:6px">
                      ${(st.tags || []).map(t => `<span class="category-tag cat-career" style="font-size:0.65rem">${t}</span>`).join('')}
                    </div>
                  </div>
                </div>
                <div style="display:flex;gap:8px">
                  <button type="button" class="btn btn-ghost btn-sm" onclick="openStudentDeepDiveModal(${st.id}, '${st.name}')">Deep Dive</button>
                  <button type="button" class="btn btn-outline btn-sm" onclick="openMentorNoteModal('${st.name}', ${st.id})">Log Note</button>
                  <button type="button" class="btn btn-primary btn-sm" onclick="openBookSessionModal('${st.name}', ${st.id})">Schedule 1-on-1</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      break;

    case 'sessions':
      setTopbarHeader('1-ON-1 SESSIONS', 'Schedule, manage, and conduct video mentoring sessions.', '+ Book Session');
      const allSessions = await api('/sessions');

      container.innerHTML = `
        <div class="app-card tilt-card">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">OFFICE HOURS CALENDAR</span>
              <h3>Active 1-on-1 Sessions</h3>
            </div>
            <button type="button" class="btn btn-primary btn-sm" onclick="openBookSessionModal()">+ Schedule New Session</button>
          </div>

          <div style="display:grid;gap:14px">
            ${allSessions.map(sess => `
              <div style="padding:18px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                    <span class="category-tag cat-wellbeing">${sess.status || 'Confirmed'}</span>
                    <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--brand-accent)">${sess.date} at ${sess.time} (${sess.duration})</span>
                  </div>
                  <h4 style="font-size:1.05rem;margin:2px 0">${sess.title}</h4>
                  <p style="font-size:0.84rem;color:var(--ink-muted);max-width:520px">Mentee: <strong>${sess.studentName}</strong> · Agenda: ${sess.agenda}</p>
                </div>
                <div style="display:flex;gap:8px">
                  <a href="${sess.meetUrl}" target="_blank" class="btn btn-primary btn-sm" style="text-decoration:none">
                    ${Icons.render('play', 14)} <span>Launch Video Call</span>
                  </a>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="cancelSession(${sess.id})">Cancel</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      break;

    case 'notes':
      setTopbarHeader('SESSION NOTES VAULT', 'Confidential student records, guidance summaries, and follow-ups.', '+ Log Note');
      const allNotes = await api('/mentor/notes');

      container.innerHTML = `
        <div class="app-card tilt-card">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">CONFIDENTIAL ARCHIVE</span>
              <h3>Student Meeting Records</h3>
            </div>
            <button type="button" class="btn btn-primary btn-sm" onclick="openMentorNoteModal('Ishaan Mehta', 1)">+ Log New Note</button>
          </div>

          <div style="display:grid;gap:14px">
            ${allNotes.map(n => `
              <div class="timeline-card">
                <div class="timeline-meta">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span class="category-tag cat-career">${n.category || 'General'}</span>
                    <strong>${n.studentName}</strong>
                  </div>
                  <span>${n.date}</span>
                </div>
                <p style="font-size:0.9rem;line-height:1.6;margin:8px 0">${n.note}</p>
                <div style="display:flex;justify-content:flex-end">
                  <button type="button" class="btn-text-sm" style="color:var(--danger)" onclick="deleteMentorNote(${n.id})">Delete Note</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      break;

    case 'resources':
      setTopbarHeader('MENTOR PLAYBOOK', 'Structured frameworks, feedback rubrics, and support protocols.', 'Playbook');
      container.innerHTML = `
        <div class="grid-3col">
          <div class="app-card tilt-card">
            <span class="card-tag">FRAMEWORK 01</span>
            <h3 style="font-size:1.1rem;margin:8px 0 6px">1-on-1 Agenda Builder</h3>
            <p style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:14px">30-minute flow: 5m energy check, 15m deep problem review, 10m commitments.</p>
            <button type="button" class="btn btn-outline btn-sm btn-block" onclick="toast('Template copied to clipboard!')">Copy Template</button>
          </div>

          <div class="app-card tilt-card">
            <span class="card-tag">FRAMEWORK 02</span>
            <h3 style="font-size:1.1rem;margin:8px 0 6px">Case Study Rubric</h3>
            <p style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:14px">Evaluate portfolios across problem framing, trade-offs, metrics, and craftsmanship.</p>
            <button type="button" class="btn btn-outline btn-sm btn-block" onclick="toast('Rubric copied to clipboard!')">Copy Template</button>
          </div>

          <div class="app-card tilt-card">
            <span class="card-tag">FRAMEWORK 03</span>
            <h3 style="font-size:1.1rem;margin:8px 0 6px">Well-being Escalation</h3>
            <p style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:14px">Identifying chronic burnout signs, cognitive overload, and counseling referrals.</p>
            <button type="button" class="btn btn-outline btn-sm btn-block" onclick="toast('Escalation protocol copied!')">Copy Template</button>
          </div>
        </div>
      `;
      break;
  }
}

/* ==========================================================================
   PARENT WORKSPACE VIEWS
   ========================================================================== */

async function renderParentView(viewId) {
  const container = $('#dynamicView');

  switch (viewId) {
    case 'home':
      setTopbarHeader('PARENT CIRCLE', 'Encouragement, milestones, and wellness peace of mind.', 'Send Kudos');
      container.innerHTML = `
        <div class="hero-intention-card tilt-card" style="margin-bottom:24px">
          <div class="hero-content">
            <span class="hero-tag">STUDENT PULSE · ISHAAN MEHTA</span>
            <h2>Ishaan is maintaining healthy momentum this week.</h2>
            <p>Active 6-day focus streak, good energy levels, and steady progress on design milestones without late-night burnout.</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-mint" onclick="openSendKudosModal()">
                ${Icons.render('heart', 16)} <span>Send Words of Encouragement</span>
              </button>
              <button type="button" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.3)" onclick="navigateTo('wellness')">
                ${Icons.render('activity', 16)} <span>View Wellness Radar</span>
              </button>
            </div>
          </div>
        </div>

        <div class="grid-2col">
          <div class="app-card tilt-card">
            <span class="card-tag">GROWTH RADAR</span>
            <h3>Compounding Milestones</h3>
            <div style="display:grid;gap:12px;margin-top:14px">
              <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                <strong>Completed 4 of 6 Design Modules</strong>
                <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px">Consistent academic growth</div>
              </div>
              <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                <strong>Maintained 6-Day Study Focus Streak</strong>
                <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px">Deep work routine without late-night overload</div>
              </div>
            </div>
          </div>

          <div class="app-card tilt-card">
            <span class="card-tag">CONVERSATION STARTERS</span>
            <h3>Empathetic Prompts</h3>
            <div style="display:grid;gap:10px;margin-top:14px">
              <p style="font-size:0.86rem;padding:12px;background:var(--bg-subtle);border-radius:var(--radius-sm)">"I saw you've been working hard on your campus redesign—what was the most interesting insight you learned?"</p>
              <p style="font-size:0.86rem;padding:12px;background:var(--bg-subtle);border-radius:var(--radius-sm)">"How did your 1-on-1 session go with Aarav this week?"</p>
            </div>
          </div>
        </div>
      `;
      break;

    case 'wellness':
      setTopbarHeader('WELLNESS RADAR', 'Privacy-first insights on energy, focus consistency, and rest.', 'Wellness Check');
      container.innerHTML = `
        <div class="grid-3col" style="margin-bottom:24px">
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">ENERGY SCORE</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px">4.2 / 5.0</strong>
            <span style="font-size:0.74rem;color:var(--brand-accent)">Consistently Energized</span>
          </div>
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">FOCUS CONSISTENCY</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px">92%</strong>
            <span style="font-size:0.74rem;color:var(--brand-accent)">Zero late-night overload</span>
          </div>
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">STUDY STREAK</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px">6 Days</strong>
            <span style="font-size:0.74rem;color:var(--ink-muted)">Target: 5 days/week</span>
          </div>
        </div>

        <div class="app-card tilt-card">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">PRIVACY COMMITMENT</span>
              <h3>How We Protect Student Autonomy</h3>
            </div>
          </div>
          <p style="font-size:0.9rem;line-height:1.7;color:var(--ink-secondary)">
            TeenVerse ensures your student’s personal journal reflections remain completely private and encrypted. As a parent, you receive high-level wellness indicators and milestone summaries to provide caring support without intruding on their personal reflective sanctuary.
          </p>
        </div>
      `;
      break;

    case 'celebrations':
      setTopbarHeader('CELEBRATIONS & KUDOS', 'Acknowledge milestones and cheer on compounding effort.', '+ Send Kudos');
      const kudosList = await api('/parent/kudos');

      container.innerHTML = `
        <div class="grid-2col">
          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">POSITIVE REINFORCEMENT</span>
                <h3>Send Words of Encouragement</h3>
              </div>
            </div>
            <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:16px">Your message will appear directly in Ishaan’s workspace notification center!</p>

            <form id="kudosForm" class="auth-form" onsubmit="submitParentKudos(event)">
              <div class="form-group">
                <label>Your Message</label>
                <textarea id="kudosMessageText" rows="4" required placeholder="So proud of your focus streak! Remember to take breaks and stay hydrated..."></textarea>
              </div>
              <button type="submit" class="btn btn-primary btn-block">
                ${Icons.render('heart', 16)} <span>Deliver Encouragement (+ Kudos)</span>
              </button>
            </form>
          </div>

          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">SENT MESSAGES</span>
                <h3>Recent Family Notes</h3>
              </div>
            </div>
            <div style="display:grid;gap:12px">
              ${kudosList.map(k => `
                <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                  <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--brand-accent);font-weight:700">
                    <span>${k.sender}</span>
                    <span style="color:var(--ink-muted)">${k.date}</span>
                  </div>
                  <p style="font-size:0.88rem;margin-top:4px">"${k.message}"</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      break;

    case 'guidance':
      setTopbarHeader('FAMILY CONVERSATION HUB', 'Empathetic prompts to connect without interrogation.', 'Request Mentor Sync');
      container.innerHTML = `
        <div class="grid-2col">
          <div class="app-card tilt-card">
            <span class="card-tag">WEEKLY CONVERSATION GUIDE</span>
            <h3 style="font-size:1.15rem;margin:8px 0 6px">What to Ask Instead of "Did you study?"</h3>
            <div style="display:grid;gap:10px;margin-top:14px">
              <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-sm);font-size:0.88rem">
                <strong>Instead of:</strong> "How much homework do you have left?"<br>
                <strong style="color:var(--brand-accent)">Try asking:</strong> "What’s one creative project you enjoyed tackling this week?"
              </div>
              <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-sm);font-size:0.88rem">
                <strong>Instead of:</strong> "Why are you looking tired?"<br>
                <strong style="color:var(--brand-accent)">Try asking:</strong> "Would you like to do a quick walk or grab something refreshing together?"
              </div>
            </div>
          </div>

          <div class="app-card tilt-card">
            <span class="card-tag">MENTOR SYNC</span>
            <h3 style="font-size:1.15rem;margin:8px 0 6px">Connect with Ishaan's Mentor</h3>
            <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:16px">Aarav Kapoor is Ishaan's assigned career and systems mentor.</p>
            <button type="button" class="btn btn-outline btn-block" onclick="toast('Check-in request sent to Aarav Kapoor.')">
              ${Icons.render('messageCircle', 16)} <span>Request Mentor Check-in</span>
            </button>
          </div>
        </div>
      `;
      break;
  }
}

/* ==========================================================================
   INSTITUTION WORKSPACE VIEWS
   ========================================================================== */

function renderInstitutionView(viewId) {
  const container = $('#dynamicView');

  switch (viewId) {
    case 'home':
      setTopbarHeader('CAMPUS INTELLIGENCE', 'Executive student wellness & retention metrics.', 'Export Summary');
      container.innerHTML = `
        <div class="grid-4col" style="margin-bottom:24px">
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">ACTIVE LEARNERS</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px">512</strong>
            <span style="font-size:0.74rem;color:var(--brand-accent)">+14% this month</span>
          </div>
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">WELLNESS INDEX</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px">88/100</strong>
            <span style="font-size:0.74rem;color:var(--brand-accent)">Healthy mental baseline</span>
          </div>
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">FOCUS HOURS</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px">771h</strong>
            <span style="font-size:0.74rem;color:var(--ink-muted)">Total logged this term</span>
          </div>
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">RETENTION RATE</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px">94.2%</strong>
            <span style="font-size:0.74rem;color:var(--brand-accent)">Industry benchmark: 82%</span>
          </div>
        </div>

        <div class="grid-2col">
          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">WEEKLY ENGAGEMENT VELOCITY</span>
                <h3>Student Reflection & Focus Rates</h3>
              </div>
            </div>
            <div style="display:grid;gap:14px">
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px">
                  <span>Weekly Check-in Adherence</span>
                  <strong>87%</strong>
                </div>
                <div class="goal-progress-bar"><div class="goal-progress-fill" style="width:87%"></div></div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px">
                  <span>Pomodoro 25m Sprint Completion</span>
                  <strong>91%</strong>
                </div>
                <div class="goal-progress-bar"><div class="goal-progress-fill" style="width:91%"></div></div>
              </div>
            </div>
          </div>

          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">DEMAND CLUSTERS</span>
                <h3>Top Student Coursework Interests</h3>
              </div>
            </div>
            <div style="display:grid;gap:10px">
              <div style="padding:10px 14px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between">
                <span>AI & Systems Architecture</span>
                <strong style="color:var(--brand-accent)">184 students (+28%)</strong>
              </div>
              <div style="padding:10px 14px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between">
                <span>Product & UX Design Systems</span>
                <strong style="color:var(--brand-accent)">142 students (+19%)</strong>
              </div>
              <div style="padding:10px 14px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between">
                <span>Mental Ergonomics & Digital Detox</span>
                <strong style="color:var(--brand-accent)">119 students (+34%)</strong>
              </div>
            </div>
          </div>
        </div>
      `;
      break;

    case 'analytics':
    case 'clusters':
    case 'reports':
      renderInstitutionView('home');
      break;
  }
}

/* ==========================================================================
   INVESTOR & VENTURE DEAL ROOM WORKSPACE VIEWS
   ========================================================================== */

let currentPitchSlide = 0;
let pitchSlidesData = [];

async function renderInvestorView(viewId) {
  const container = $('#dynamicView');
  const inv = State.data.investorData || {};
  const round = inv.round || {
    name: 'Seed Round',
    target: 750000,
    committed: 420000,
    remaining: 330000,
    valuationCap: 6500000,
    instrument: 'Post-Money SAFE (20% Discount)',
    closingDate: 'Q4 2026',
    leadInvestor: 'Horizon EdTech Ventures',
    minCheck: 25000
  };
  const syndicate = inv.syndicate || [];
  const metrics = inv.metrics || {};
  const pct = Math.round((round.committed / round.target) * 100);

  switch (viewId) {
    case 'home':
      setTopbarHeader('SERIES SEED DEAL ROOM', 'Capital Efficiency, Retention & Traction Overview.', 'Pitch Deck');
      container.innerHTML = `
        <div class="hero-intention-card tilt-card" style="margin-bottom:24px">
          <div class="hero-content">
            <span class="hero-tag">SERIES SEED ALLOCATION · ROUND PROGRESS (${pct}%)</span>
            <h2>Transforming Student Cognitive Health into Compounding Retention.</h2>
            <p>14 Contracted Pilot Campuses · $412K Pilot ARR · 94.2% Monthly Retention · $420,000 Committed by Lead & Angels.</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-mint" onclick="openPitchDeckModal()">
                ${Icons.render('sparkles', 16)} <span>Launch 10-Slide Deck</span>
              </button>
              <button type="button" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.3)" onclick="openCampusRoiModal()">
                ${Icons.render('activity', 16)} <span>Run Campus ROI Model</span>
              </button>
              <button type="button" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.3)" onclick="window.print()">
                ${Icons.render('download', 16)} <span>Export Executive Memo</span>
              </button>
            </div>
          </div>
          <div class="hero-visual">
            <div class="level-card">
              <span class="level-badge">VALUATION CAP</span>
              <div class="level-title">$6.5M</div>
              <div class="level-sub">Post-Money SAFE · 20% Discount</div>
            </div>
          </div>
        </div>

        <!-- Syndicate Capital Progress Bar -->
        <div class="app-card tilt-card" style="margin-bottom:24px">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">ROUND CAPITALIZATION</span>
              <h3>Seed Syndicate Progress: $${round.committed.toLocaleString()} of $${round.target.toLocaleString()} (${pct}%)</h3>
            </div>
            <span class="badge-tag cat-career" style="font-family:var(--font-mono);font-size:0.75rem">$${round.remaining.toLocaleString()} Allocation Open</span>
          </div>

          <div class="progress-glow-bar">
            <div class="progress-glow-fill" style="width:${pct}%"></div>
          </div>

          <div class="deal-term-grid">
            <div class="term-box">
              <span>Target Raise</span>
              <strong>$${(round.target / 1000)}K</strong>
            </div>
            <div class="term-box">
              <span>Valuation Cap</span>
              <strong>$${(round.valuationCap / 1e6).toFixed(1)}M</strong>
            </div>
            <div class="term-box">
              <span>Instrument</span>
              <strong style="font-size:0.95rem">Post-Money SAFE</strong>
            </div>
            <div class="term-box">
              <span>Discount</span>
              <strong>20%</strong>
            </div>
            <div class="term-box">
              <span>Lead Investor</span>
              <strong style="font-size:0.95rem">Horizon EdTech</strong>
            </div>
          </div>

          <span class="card-tag" style="margin-top:16px;display:block">ACTIVE SYNDICATE ALLOCATION</span>
          <div class="syndicate-grid">
            ${syndicate.map(s => `
              <div class="syndicate-card">
                <span class="syndicate-icon">${s.icon}</span>
                <div class="syndicate-meta">
                  <strong>${s.name}</strong>
                  <span>$${s.amount.toLocaleString()} · ${s.status}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Core Operational & Financial KPIs -->
        <div class="grid-4col" style="margin-bottom:24px">
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">PILOT ARR</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px;color:var(--brand-accent)">${metrics.pilotArr || '$412,000'}</strong>
            <span style="font-size:0.74rem;color:var(--ink-muted)">14 Partner Campuses</span>
          </div>
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">ACTIVE LEARNERS</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px">${metrics.activeStudents || '18,400+'}</strong>
            <span style="font-size:0.74rem;color:var(--brand-accent)">94.2% Monthly Retention</span>
          </div>
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">UNIT ECONOMICS</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px;color:#10b981">${metrics.ltvCac || '5.6x'}</strong>
            <span style="font-size:0.74rem;color:var(--ink-muted)">LTV / CAC ($268 / $48)</span>
          </div>
          <div class="app-card tilt-card" style="text-align:center">
            <span class="card-tag">CLINICAL EFFICACY</span>
            <strong style="font-size:2rem;display:block;font-family:var(--font-serif);margin-top:6px;color:#38bdf8">${metrics.burnoutReduction || '-78%'}</strong>
            <span style="font-size:0.74rem;color:var(--ink-muted)">Reported Anxiety Reduction</span>
          </div>
        </div>

        <!-- Quick Actions & Thesis Highlights -->
        <div class="grid-2col">
          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">THE PROBLEM & MOAT</span>
                <h3>Why TeenVerse Wins</h3>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" onclick="navigateTo('deck')">View Full Deck →</button>
            </div>
            <div style="display:grid;gap:12px">
              <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);border-left:3px solid #ef4444">
                <strong>73% Student Academic Distress</strong>
                <p style="font-size:0.82rem;color:var(--ink-muted);margin-top:4px">Universities lose over $12,500 in unrecoverable tuition for every freshman attrition event.</p>
              </div>
              <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);border-left:3px solid #10b981">
                <strong>Zero-Knowledge Student Privacy Moat</strong>
                <p style="font-size:0.82rem;color:var(--ink-muted);margin-top:4px">Client-side encryption ensures genuine student vulnerability while delivering aggregated retention metrics to leadership.</p>
              </div>
            </div>
          </div>

          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">DEAL ROOM ACTIONS</span>
                <h3>Syndicate Participation</h3>
              </div>
            </div>
            <div style="display:grid;gap:10px">
              <button type="button" class="btn btn-primary btn-block" onclick="navigateTo('diligence')">
                ${Icons.render('shield', 16)} <span>Request Confidential Data Room & Term Sheet</span>
              </button>
              <button type="button" class="btn btn-outline btn-block" onclick="navigateTo('financials')">
                ${Icons.render('barChart', 16)} <span>View 4-Year Financial Model</span>
              </button>
              <button type="button" class="btn btn-ghost btn-block" onclick="openCampusRoiModal()">
                ${Icons.render('activity', 16)} <span>Simulate University Revenue Returns</span>
              </button>
            </div>
          </div>
        </div>
      `;
      break;

    case 'deck':
      setTopbarHeader('10-SLIDE PITCH DECK', 'Executive investment presentation and strategic thesis.', 'Open Deck Modal');
      const slides = inv.deckSlides || [];
      container.innerHTML = `
        <div class="app-card tilt-card" style="margin-bottom:20px">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">EXECUTIVE PITCH SLIDES</span>
              <h3>Interactive Competition Deck (10 Slides)</h3>
            </div>
            <button type="button" class="btn btn-mint btn-sm" onclick="openPitchDeckModal()">Full Screen Carousel ↗</button>
          </div>
          <div style="display:grid;gap:18px">
            ${slides.map((s, i) => `
              <div style="padding:20px;background:var(--bg-subtle);border-radius:var(--radius-md);border:1px solid var(--card-border);cursor:pointer" onclick="openPitchDeckModal(${i})">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                  <span class="card-tag" style="margin:0">${s.tag} · SLIDE ${s.num}</span>
                  <span class="badge-tag cat-career" style="font-size:0.7rem">Click to Present ↗</span>
                </div>
                <h4 style="font-size:1.2rem;margin:4px 0">${s.title}</h4>
                <p style="font-size:0.86rem;color:var(--ink-secondary);line-height:1.5">${s.subtitle}</p>
                <div style="margin-top:10px;padding:8px 12px;background:var(--accent-mint-subtle);border-radius:var(--radius-sm);font-size:0.8rem;color:var(--brand-accent);font-weight:700">
                  💡 Takeaway: ${s.takeaway}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      break;

    case 'financials':
      setTopbarHeader('UNIT ECONOMICS & CAP TABLE', 'High-margin software economics and expansion milestones.', 'Run Simulator');
      const units = inv.unitEconomics || [];
      const funds = inv.useOfFunds || [];
      const proj = inv.projections || [];

      container.innerHTML = `
        <div class="grid-2col" style="margin-bottom:24px">
          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">SAAS UNIT ECONOMICS</span>
                <h3>Software Margin & Efficiency Ratios</h3>
              </div>
            </div>
            <div style="display:grid;gap:12px">
              ${units.map(u => `
                <div style="padding:12px 14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                  <div style="display:flex;justify-content:space-between;font-size:0.88rem;margin-bottom:2px">
                    <strong>${u.metric}</strong>
                    <span style="font-family:var(--font-mono);color:var(--brand-accent);font-weight:700">${u.value}</span>
                  </div>
                  <p style="font-size:0.76rem;color:var(--ink-muted)">${u.detail}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">USE OF PROCEEDS ($750K)</span>
                <h3>Capital Allocation Strategy</h3>
              </div>
            </div>
            <div style="display:grid;gap:14px">
              ${funds.map(f => `
                <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
                  <div style="display:flex;justify-content:space-between;font-size:0.88rem;margin-bottom:4px">
                    <strong>${f.category}</strong>
                    <span style="font-family:var(--font-mono);font-weight:700">${f.amount} (${f.percentage}%)</span>
                  </div>
                  <div class="goal-progress-bar"><div class="goal-progress-fill" style="width:${f.percentage}%"></div></div>
                  <p style="font-size:0.75rem;color:var(--ink-muted);margin-top:6px">${f.detail}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="app-card tilt-card">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">EXPANSION TRAJECTORY</span>
              <h3>4-Year Revenue & Campus Expansion Forecast</h3>
            </div>
          </div>
          <table class="slide-matrix-table">
            <thead>
              <tr>
                <th>Phase</th>
                <th style="color:var(--brand-accent)">Projected ARR</th>
                <th>Partner Campuses</th>
                <th>Active Learners</th>
                <th>Gross Margin</th>
              </tr>
            </thead>
            <tbody>
              ${proj.map(p => `
                <tr>
                  <td><strong>${p.year}</strong></td>
                  <td class="highlight-col">${p.arr}</td>
                  <td>${p.campuses}</td>
                  <td>${p.students}</td>
                  <td>${p.grossMargin}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      break;

    case 'calculator':
      setTopbarHeader('CAMPUS ROI SIMULATOR', 'Interactive financial model for institutional buyers.', 'Run Calculation');
      container.innerHTML = `
        <div class="app-card tilt-card">
          <div class="card-header-row">
            <div class="card-title-group">
              <span class="card-tag">INSTITUTIONAL VALUE CAPTURE</span>
              <h3>Interactive Campus Retention & Revenue Calculator</h3>
            </div>
          </div>
          <p style="font-size:0.88rem;color:var(--ink-secondary);max-width:700px;margin-bottom:20px">
            Adjust the sliders below to model how TeenVerse scales software ARR and delivers compounding ROI to university partners by reducing freshman dropout rates.
          </p>

          <div class="roi-calc-grid">
            <div>
              <div class="slider-group">
                <div class="slider-header-row">
                  <label><strong>Partner Campuses / Universities:</strong></label>
                  <span id="pageRoiCampusesVal" style="font-family:var(--font-mono);font-weight:700">14</span>
                </div>
                <input type="range" class="roi-slider" id="pageRoiCampusesSlider" min="1" max="100" value="14" oninput="recalcPageRoi()">
              </div>

              <div class="slider-group">
                <div class="slider-header-row">
                  <label><strong>Average Students per Campus:</strong></label>
                  <span id="pageRoiStudentsVal" style="font-family:var(--font-mono);font-weight:700">2,500</span>
                </div>
                <input type="range" class="roi-slider" id="pageRoiStudentsSlider" min="500" max="15000" step="500" value="2500" oninput="recalcPageRoi()">
              </div>

              <div class="slider-group">
                <div class="slider-header-row">
                  <label><strong>Student B2C Pro Conversion %:</strong></label>
                  <span id="pageRoiB2cVal" style="font-family:var(--font-mono);font-weight:700">8.4%</span>
                </div>
                <input type="range" class="roi-slider" id="pageRoiB2cSlider" min="2" max="25" step="0.5" value="8.4" oninput="recalcPageRoi()">
              </div>

              <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);font-size:0.8rem;color:var(--ink-muted)">
                Institutional Contract: <strong>$18 / student / year</strong><br>
                Average Tuition Saved per Prevented Dropout: <strong>$12,500</strong>
              </div>
            </div>

            <div>
              <div class="roi-stat-hero">
                <span class="card-tag">PROJECTED INSTITUTIONAL ROI</span>
                <div class="roi-hero-val" id="pageRoiMultiplier">8.9x</div>
                <p style="font-size:0.82rem;color:var(--ink-primary);font-weight:600">Return on Institutional Software Spend</p>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
                <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);text-align:center">
                  <strong style="font-size:1.25rem;display:block" id="pageGrossArr">$709,000</strong>
                  <span style="font-size:0.75rem;color:var(--ink-muted)">Total Software ARR</span>
                </div>
                <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);text-align:center">
                  <strong style="font-size:1.25rem;display:block;color:#10b981" id="pageTuitionSaved">$14.0M</strong>
                  <span style="font-size:0.75rem;color:var(--ink-muted)">Tuition Saved from Dropout</span>
                </div>
              </div>

              <button type="button" class="btn btn-primary btn-block" onclick="navigateTo('diligence')">
                <span>Request Term Sheet Allocation</span>
              </button>
            </div>
          </div>
        </div>
      `;
      recalcPageRoi();
      break;

    case 'diligence':
      setTopbarHeader('DUE DILIGENCE & LEGAL', 'Zero-Knowledge Privacy, FERPA/COPPA Certification & Term Sheet.', 'Export Packet');
      container.innerHTML = `
        <div class="grid-2col">
          <div class="app-card tilt-card">
            <div class="card-header-row">
              <div class="card-title-group">
                <span class="card-tag">SYNDICATE PARTICIPATION</span>
                <h3>Express Syndicate Interest / Request Allocation</h3>
              </div>
            </div>
            <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">
              Reserve allocation in the $750,000 Seed Round ($330,000 open). Minimum ticket: $25,000.
            </p>

            <form id="investorInterestForm" class="auth-form" onsubmit="submitInvestorInterest(event)">
              <div class="form-group">
                <label>Your Full Name</label>
                <input type="text" id="invName" required value="${State.user.name}">
              </div>
              <div class="form-group">
                <label>Fund or Angel Syndicate Name</label>
                <input type="text" id="invFund" required value="${State.user.firm || 'Horizon EdTech Ventures'}">
              </div>
              <div class="form-group">
                <label>Institutional / Work Email</label>
                <input type="email" id="invEmail" required value="${State.user.email}">
              </div>
              <div class="form-group">
                <label>Target Check Size (USD)</label>
                <select id="invCheckSize">
                  <option value="$25,000">$25,000 (Individual Angel Ticket)</option>
                  <option value="$50,000" selected>$50,000 (Syndicate Member)</option>
                  <option value="$100,000">$100,000 (Institutional Co-Investor)</option>
                  <option value="$250,000">$250,000 (Major SAFE Participant)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Special Inquiries / Data Room Requirements</label>
                <textarea id="invNote" rows="3" placeholder="Requesting audited financial model, IRB clinical trial protocols, and SAFE signature packet..."></textarea>
              </div>
              <button type="submit" class="btn btn-primary btn-block btn-lg" id="submitInterestBtn">
                ${Icons.render('shield', 16)} <span>Submit Allocation Request & Access Data Room</span>
              </button>
            </form>
          </div>

          <div style="display:grid;gap:18px">
            <div class="app-card tilt-card">
              <span class="card-tag">COMPLIANCE & AUDIT</span>
              <h3 style="font-size:1.15rem;margin:6px 0 10px">Enterprise Privacy Architecture</h3>
              <div style="display:grid;gap:10px">
                <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;gap:10px;align-items:flex-start">
                  <span style="color:#10b981;font-size:1.2rem">✓</span>
                  <div>
                    <strong>FERPA & COPPA Certified Zero-Knowledge Vault</strong>
                    <p style="font-size:0.78rem;color:var(--ink-muted)">Private student reflections are client-side encrypted; university administrators view longitudinal macro cohort indices only.</p>
                  </div>
                </div>
                <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;gap:10px;align-items:flex-start">
                  <span style="color:#10b981;font-size:1.2rem">✓</span>
                  <div>
                    <strong>IRB-Backed Adolescent Neuroergonomics Trials</strong>
                    <p style="font-size:0.78rem;color:var(--ink-muted)">Clinical longitudinal validation on 432Hz focus blocks and dopamine resetting.</p>
                  </div>
                </div>
                <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;gap:10px;align-items:flex-start">
                  <span style="color:#38bdf8;font-size:1.2rem">✓</span>
                  <div>
                    <strong>SOC2 Type II Audit in Progress</strong>
                    <p style="font-size:0.78rem;color:var(--ink-muted)">Targeting completion Q1 2027 with Ernst & Young advisory.</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="app-card tilt-card">
              <span class="card-tag">INVESTOR DOWNLOADS</span>
              <h3 style="font-size:1.15rem;margin:6px 0 10px">Confidential Documents</h3>
              <div style="display:grid;gap:8px">
                <button type="button" class="btn btn-outline btn-block" style="justify-content:space-between" onclick="window.print()">
                  <span>TeenVerse Seed Investor Memo (PDF)</span>
                  ${Icons.render('download', 14)}
                </button>
                <button type="button" class="btn btn-outline btn-block" style="justify-content:space-between" onclick="openPitchDeckModal()">
                  <span>Full 10-Slide Pitch Presentation</span>
                  ${Icons.render('sparkles', 14)}
                </button>
                <button type="button" class="btn btn-outline btn-block" style="justify-content:space-between" onclick="openCampusRoiModal()">
                  <span>Campus ROI Financial Simulator</span>
                  ${Icons.render('activity', 14)}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      break;
  }
}

async function submitInvestorInterest(e) {
  e.preventDefault();
  const name = $('#invName').value.trim();
  const fund = $('#invFund').value.trim();
  const email = $('#invEmail').value.trim();
  const checkSize = $('#invCheckSize').value;
  const note = $('#invNote').value.trim();
  const btn = $('#submitInterestBtn');
  btn.disabled = true;
  btn.innerHTML = '<span>Transmitting Allocation Request...</span>';

  try {
    const res = await api('/investor/interest', {
      method: 'POST',
      body: JSON.stringify({ name, fund, email, checkSize, note })
    });

    triggerConfetti();
    playSuccessChime();

    $('#dynamicView').innerHTML = `
      <div class="app-card tilt-card" style="text-align:center;padding:48px 24px;max-width:680px;margin:24px auto">
        <div style="width:64px;height:64px;border-radius:50%;background:var(--accent-mint-subtle);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--brand-accent)">
          ${Icons.render('check', 32)}
        </div>
        <span class="card-tag">ALLOCATION RECORDED · ${res.record.id}</span>
        <h2 style="font-family:var(--font-serif);font-size:2rem;margin:8px 0">Confidential Data Room Access Granted</h2>
        <p style="font-size:0.95rem;color:var(--ink-secondary);line-height:1.6;margin-bottom:20px">
          Thank you, <strong>${name}</strong> (${fund}). Your check reservation of <strong>${checkSize}</strong> has been logged into the Seed Syndicate register. A secure diligence link has been sent to <code>${email}</code>.
        </p>
        <div style="display:flex;gap:10px;justify-content:center">
          <button type="button" class="btn btn-primary" onclick="renderInvestorView('home')">Return to Deal Room</button>
          <button type="button" class="btn btn-outline" onclick="window.print()">Print Term Sheet Receipt</button>
        </div>
      </div>
    `;
    toast('Allocation request registered successfully.');
  } catch (err) {
    btn.disabled = false;
    btn.innerHTML = '<span>Submit Allocation Request</span>';
    toast('Error: ' + err.message);
  }
}

async function recalcPageRoi() {
  const campuses = parseInt($('#pageRoiCampusesSlider') ? $('#pageRoiCampusesSlider').value : 14, 10);
  const avgStudents = parseInt($('#pageRoiStudentsSlider') ? $('#pageRoiStudentsSlider').value : 2500, 10);
  const b2cRate = parseFloat($('#pageRoiB2cSlider') ? $('#pageRoiB2cSlider').value : 8.4);

  if ($('#pageRoiCampusesVal')) $('#pageRoiCampusesVal').textContent = campuses;
  if ($('#pageRoiStudentsVal')) $('#pageRoiStudentsVal').textContent = avgStudents.toLocaleString();
  if ($('#pageRoiB2cVal')) $('#pageRoiB2cVal').textContent = b2cRate + '%';

  try {
    const res = await api('/investor/calc', {
      method: 'POST',
      body: JSON.stringify({ campuses, avgStudents, b2cRate })
    });

    if ($('#pageRoiMultiplier')) $('#pageRoiMultiplier').textContent = res.roiMultiplier;
    if ($('#pageGrossArr')) $('#pageGrossArr').textContent = '$' + res.grossArr.toLocaleString();
    if ($('#pageTuitionSaved')) $('#pageTuitionSaved').textContent = '$' + (res.tuitionProtected / 1e6).toFixed(1) + 'M';
  } catch (e) {
    console.debug('ROI calc err', e);
  }
}

/* ==========================================================================
   PITCH DECK PRESENTATION ENGINE
   ========================================================================== */

window.openPitchDeckModal = async function(slideIdx = 0) {
  const dialog = $('#pitchDeckDialog');
  if (!dialog) return;

  if (!pitchSlidesData || pitchSlidesData.length === 0) {
    try {
      const res = await api('/investor/deck');
      pitchSlidesData = res.slides || [];
    } catch (e) {
      if (State.data && State.data.investorData) {
        pitchSlidesData = State.data.investorData.deckSlides || [];
      }
    }
  }

  currentPitchSlide = slideIdx;
  renderPitchSlide(currentPitchSlide);
  dialog.showModal();
};

window.closePitchDeckModal = function() {
  const dialog = $('#pitchDeckDialog');
  if (dialog) dialog.close();
};

window.nextPitchSlide = function() {
  if (currentPitchSlide < pitchSlidesData.length - 1) {
    currentPitchSlide++;
    renderPitchSlide(currentPitchSlide);
  }
};

window.prevPitchSlide = function() {
  if (currentPitchSlide > 0) {
    currentPitchSlide--;
    renderPitchSlide(currentPitchSlide);
  }
};

function renderPitchSlide(idx) {
  const s = pitchSlidesData[idx];
  if (!s) return;

  if ($('#slideIndicator')) $('#slideIndicator').textContent = `Slide ${idx + 1} of ${pitchSlidesData.length}`;

  const dotsContainer = $('#slideDotsContainer');
  if (dotsContainer) {
    dotsContainer.innerHTML = pitchSlidesData.map((_, i) => `
      <button type="button" class="slide-dot ${i === idx ? 'active' : ''}" onclick="openPitchDeckModal(${i})" title="Go to slide ${i + 1}"></button>
    `).join('');
  }

  let extraContent = '';
  if (s.stats) {
    extraContent += `
      <div class="slide-stats-grid">
        ${s.stats.map(st => `
          <div class="slide-stat-card">
            <span class="slide-stat-val">${st.val}</span>
            <div class="slide-stat-label">${st.label}</div>
            <div class="slide-stat-note">${st.note}</div>
          </div>
        `).join('')}
      </div>
    `;
  }
  if (s.pillars) {
    extraContent += `
      <div class="grid-2col" style="margin:16px 0;gap:14px">
        ${s.pillars.map(p => `
          <div style="padding:16px;background:var(--bg-subtle);border-radius:var(--radius-md);border:1px solid var(--card-border)">
            <strong style="display:block;font-size:0.98rem;margin-bottom:4px;color:var(--brand-accent)">${p.name}</strong>
            <p style="font-size:0.84rem;color:var(--ink-secondary)">${p.desc}</p>
          </div>
        `).join('')}
      </div>
    `;
  }
  if (s.tiers) {
    extraContent += `
      <div class="grid-3col" style="margin:16px 0;gap:14px">
        ${s.tiers.map(t => `
          <div class="slide-stat-card">
            <span class="card-tag">${t.name}</span>
            <span class="slide-stat-val" style="font-size:2rem;margin:8px 0">${t.val}</span>
            <p style="font-size:0.78rem;color:var(--ink-muted)">${t.desc}</p>
          </div>
        `).join('')}
      </div>
    `;
  }
  if (s.economics) {
    extraContent += `
      <div class="grid-2col" style="margin:16px 0;gap:14px">
        ${s.economics.map(e => `
          <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px">
              <strong>${e.title}</strong>
              <span style="font-family:var(--font-mono);color:var(--brand-accent);font-weight:700">${e.val}</span>
            </div>
            <p style="font-size:0.78rem;color:var(--ink-muted)">${e.desc}</p>
          </div>
        `).join('')}
      </div>
    `;
  }
  if (s.matrix) {
    extraContent += `
      <table class="slide-matrix-table">
        <thead>
          <tr>
            <th>Dimension</th>
            <th style="color:var(--brand-accent)">🌿 TeenVerse OS</th>
            <th>Legacy LMS</th>
            <th>Consumer App</th>
          </tr>
        </thead>
        <tbody>
          ${s.matrix.map(m => `
            <tr>
              <td><strong>${m.dimension}</strong></td>
              <td class="highlight-col">✓ ${m.teenverse}</td>
              <td style="color:var(--ink-muted)">${m.lms}</td>
              <td style="color:var(--ink-muted)">${m.consumer}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
  if (s.projections) {
    extraContent += `
      <table class="slide-matrix-table">
        <thead>
          <tr>
            <th>Timeline</th>
            <th style="color:var(--brand-accent)">Target ARR</th>
            <th>Partner Campuses</th>
            <th>Active Students</th>
            <th>Gross Margin</th>
          </tr>
        </thead>
        <tbody>
          ${s.projections.map(pr => `
            <tr>
              <td><strong>${pr.year}</strong></td>
              <td class="highlight-col">${pr.arr}</td>
              <td>${pr.campuses}</td>
              <td>${pr.students}</td>
              <td>${pr.margin || pr.grossMargin}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
  if (s.points) {
    extraContent += `
      <div style="display:grid;gap:12px;margin:16px 0">
        ${s.points.map(pt => `
          <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);border-left:3px solid var(--brand-accent)">
            <strong style="display:block;margin-bottom:4px">${pt.title}</strong>
            <p style="font-size:0.84rem;color:var(--ink-secondary)">${pt.desc}</p>
          </div>
        `).join('')}
      </div>
    `;
  }
  if (s.allocation) {
    extraContent += `
      <div class="grid-2col" style="margin:16px 0;gap:14px">
        <div class="slide-stat-card">
          <span class="card-tag">CAPITAL COMMITTED</span>
          <span class="slide-stat-val" style="color:#10b981;font-size:2rem;margin:8px 0">${s.allocation.raised}</span>
          <p style="font-size:0.78rem;color:var(--ink-muted)">Horizon EdTech Fund + Syndicate</p>
        </div>
        <div class="slide-stat-card">
          <span class="card-tag">OPEN ALLOCATION</span>
          <span class="slide-stat-val" style="color:#38bdf8;font-size:2rem;margin:8px 0">${s.allocation.open}</span>
          <p style="font-size:0.78rem;color:var(--ink-muted)">Available for Final Round Syndication</p>
        </div>
      </div>
    `;
  }

  $('#pitchDeckViewport').innerHTML = `
    <div class="slide-content-wrapper">
      <span class="slide-meta-kicker">${s.tag}</span>
      <h2 class="slide-title-headline">${s.title}</h2>
      <p class="slide-subtitle-text">${s.subtitle}</p>
      ${extraContent}
      <div class="slide-takeaway-box">
        💡 Strategic Takeaway: ${s.takeaway}
      </div>
    </div>
  `;

  if ($('#prevSlideBtn')) $('#prevSlideBtn').disabled = (idx === 0);
  if ($('#nextSlideBtn')) $('#nextSlideBtn').disabled = (idx === pitchSlidesData.length - 1);
}

/* ==========================================================================
   CAMPUS ROI SIMULATOR MODAL
   ========================================================================== */

window.openCampusRoiModal = function() {
  const dialog = $('#campusRoiDialog');
  const container = $('#roiModalContainer');
  if (!dialog || !container) return;

  container.innerHTML = `
    <div class="roi-simulator-wrap">
      <span class="card-tag">CAMPUS RETENTION & ROI ENGINE</span>
      <h3 style="font-family:var(--font-serif);font-size:1.8rem;margin:6px 0 8px">Institutional Financial Returns Simulator</h3>
      <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:20px">
        Model the financial return for universities and colleges deploying TeenVerse to prevent student attrition and bolster retention.
      </p>

      <div class="roi-calc-grid">
        <div>
          <div class="slider-group">
            <div class="slider-header-row">
              <label><strong>Partner Campuses / Schools:</strong></label>
              <span id="roiCampusesVal" style="font-family:var(--font-mono);font-weight:700">14</span>
            </div>
            <input type="range" class="roi-slider" id="roiCampusesSlider" min="1" max="100" value="14" oninput="recalcCampusRoi()">
          </div>

          <div class="slider-group">
            <div class="slider-header-row">
              <label><strong>Avg Students per Campus:</strong></label>
              <span id="roiStudentsVal" style="font-family:var(--font-mono);font-weight:700">2,500</span>
            </div>
            <input type="range" class="roi-slider" id="roiStudentsSlider" min="500" max="15000" step="500" value="2500" oninput="recalcCampusRoi()">
          </div>

          <div class="slider-group">
            <div class="slider-header-row">
              <label><strong>Student B2C Pro Conversion:</strong></label>
              <span id="roiB2cVal" style="font-family:var(--font-mono);font-weight:700">8.4%</span>
            </div>
            <input type="range" class="roi-slider" id="roiB2cSlider" min="2" max="25" step="0.5" value="8.4" oninput="recalcCampusRoi()">
          </div>

          <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);font-size:0.8rem;color:var(--ink-muted)">
            Institutional Pricing: <strong>$18 / student / year</strong><br>
            Average Tuition Preserved per Retained Student: <strong>$12,500</strong>
          </div>
        </div>

        <div>
          <div class="roi-stat-hero">
            <span class="card-tag">PROJECTED INSTITUTIONAL ROI</span>
            <div class="roi-hero-val" id="roiMultiplierDisplay">8.9x</div>
            <p style="font-size:0.82rem;color:var(--ink-primary);font-weight:600">Return on Institutional Software Spend</p>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
            <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md);text-align:center">
              <strong style="font-size:1.15rem;display:block" id="roiGrossArr">$709,000</strong>
              <span style="font-size:0.74rem;color:var(--ink-muted)">Total Software ARR</span>
            </div>
            <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md);text-align:center">
              <strong style="font-size:1.15rem;display:block;color:#10b981" id="roiTuitionSaved">$14.0M</strong>
              <span style="font-size:0.74rem;color:var(--ink-muted)">Tuition Saved from Dropout</span>
            </div>
          </div>

          <button type="button" class="btn btn-primary btn-block" onclick="quickLaunchDemo('INVESTOR');closeCampusRoiModal();">
            <span>Open Syndicate Term Sheet (+ Deal Room)</span>
          </button>
        </div>
      </div>
    </div>
  `;

  dialog.showModal();
  recalcCampusRoi();
};

window.closeCampusRoiModal = function() {
  const dialog = $('#campusRoiDialog');
  if (dialog) dialog.close();
};

window.recalcCampusRoi = async function() {
  const campuses = parseInt($('#roiCampusesSlider') ? $('#roiCampusesSlider').value : 14, 10);
  const avgStudents = parseInt($('#roiStudentsSlider') ? $('#roiStudentsSlider').value : 2500, 10);
  const b2cRate = parseFloat($('#roiB2cSlider') ? $('#roiB2cSlider').value : 8.4);

  if ($('#roiCampusesVal')) $('#roiCampusesVal').textContent = campuses;
  if ($('#roiStudentsVal')) $('#roiStudentsVal').textContent = avgStudents.toLocaleString();
  if ($('#roiB2cVal')) $('#roiB2cVal').textContent = b2cRate + '%';

  try {
    const res = await api('/investor/calc', {
      method: 'POST',
      body: JSON.stringify({ campuses, avgStudents, b2cRate })
    });

    if ($('#roiMultiplierDisplay')) $('#roiMultiplierDisplay').textContent = res.roiMultiplier;
    if ($('#roiGrossArr')) $('#roiGrossArr').textContent = '$' + res.grossArr.toLocaleString();
    if ($('#roiTuitionSaved')) $('#roiTuitionSaved').textContent = '$' + (res.tuitionProtected / 1e6).toFixed(1) + 'M';
  } catch (e) {
    console.debug('ROI calc err', e);
  }
};

/* ==========================================================================
   GOAL ITEM RENDERER & ACTIONS
   ========================================================================== */

function renderGoalItemHtml(g) {
  return `
    <div class="goal-card-item" id="goal-${g.id}">
      <div class="goal-meta-top">
        <span class="category-tag cat-${g.category.toLowerCase().replace(/[^a-z]/g, '')}">${g.category}</span>
        <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--ink-muted)">Due: ${g.targetDate}</span>
      </div>

      <div class="goal-title-text">${g.title}</div>

      <div class="goal-progress-row">
        <div class="goal-progress-bar">
          <div class="goal-progress-fill" style="width:${g.progress}%"></div>
        </div>
        <strong style="font-family:var(--font-mono);font-size:0.8rem">${g.progress}%</strong>
      </div>

      <div class="goal-actions-row">
        <div style="display:flex;gap:6px">
          <button type="button" class="btn btn-ghost btn-sm" onclick="adjustGoalProgress(${g.id}, -10)">-10%</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="adjustGoalProgress(${g.id}, 10)">+10%</button>
          <button type="button" class="btn btn-mint btn-sm" onclick="adjustGoalProgress(${g.id}, 100 - ${g.progress})">Complete</button>
        </div>
        <button type="button" class="btn-text-sm" style="color:var(--danger)" onclick="deleteGoal(${g.id})">Delete</button>
      </div>
    </div>
  `;
}

async function adjustGoalProgress(goalId, delta) {
  const goal = State.data.goals.find(g => g.id === goalId);
  if (!goal) return;

  const newProgress = Math.min(100, Math.max(0, goal.progress + delta));
  goal.progress = newProgress;
  if (newProgress === 100) {
    goal.completed = true;
    triggerConfetti();
    playSuccessChime();
    toast('Goal 100% Completed! +50 XP Awarded 🎉');
  }

  await api(`/goals/${goalId}`, {
    method: 'PATCH',
    body: JSON.stringify({ progress: newProgress })
  });

  if (State.activeView === 'home') renderStudentView('home');
}

async function deleteGoal(goalId) {
  await api(`/goals/${goalId}`, { method: 'DELETE' });
  State.data.goals = State.data.goals.filter(g => g.id !== goalId);
  if (State.activeView === 'home') renderStudentView('home');
  toast('Goal removed.');
}

function openNewGoalModal() {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <span class="card-tag">COMPOUNDING PROGRESS ENGINE</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">Create New Goal</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">Break down major milestones into bite-sized actionable goals.</p>

    <form id="newGoalForm" class="auth-form">
      <div class="form-group">
        <label>Goal Title</label>
        <input type="text" id="goalTitleInput" required placeholder="e.g. Complete User Journey Wireframes">
      </div>

      <div class="grid-2col">
        <div class="form-group">
          <label>Category</label>
          <select id="goalCategoryInput">
            <option value="Career">Career &amp; Portfolio</option>
            <option value="Learning">Learning &amp; Courses</option>
            <option value="Well-being">Well-being &amp; Habits</option>
          </select>
        </div>
        <div class="form-group">
          <label>Target Date</label>
          <input type="date" id="goalDateInput" value="2026-09-30" required>
        </div>
      </div>

      <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:10px">
        <span>Add Milestone (+20 XP)</span>
      </button>
    </form>
  `;

  $('#newGoalForm').onsubmit = async (e) => {
    e.preventDefault();
    const title = $('#goalTitleInput').value.trim();
    const category = $('#goalCategoryInput').value;
    const targetDate = $('#goalDateInput').value;

    const newGoal = await api(`/goals/${State.user.id}`, {
      method: 'POST',
      body: JSON.stringify({ title, category, targetDate, progress: 0 })
    });

    State.data.goals.unshift(newGoal);
    State.user.xp = (State.user.xp || 0) + 20;
    updateStatsDisplay();
    modal.close();
    triggerConfetti();
    playSuccessChime();
    toast('New goal established! +20 XP');
    if (State.activeView === 'home') renderStudentView('home');
  };

  modal.showModal();
}

/* ==========================================================================
   HABITS MATRIX RENDERER & ACTIONS
   ========================================================================== */

function renderHabitItemHtml(h) {
  return `
    <div class="habit-row">
      <div class="habit-info-left">
        <div class="habit-checkbox ${h.completed ? 'checked' : ''}" onclick="toggleHabit(${h.id})">
          ${Icons.render('check', 14)}
        </div>
        <span class="habit-name" style="${h.completed ? 'text-decoration:line-through;opacity:0.6' : ''}">${h.name}</span>
      </div>
      <span class="habit-streak-pill">${Icons.render('fire', 12)} ${h.streak}d</span>
    </div>
  `;
}

function toggleHabit(id) {
  const habit = State.habits.find(h => h.id === id);
  if (!habit) return;
  habit.completed = !habit.completed;
  if (habit.completed) {
    habit.streak += 1;
    playSuccessChime();
    triggerConfetti();
    toast(`Habit completed! +15 XP`);
  }
  if (State.activeView === 'home') renderStudentView('home');
}

/* ==========================================================================
   CHECK-INS & WELLNESS MODALS
   ========================================================================== */

function setupMoodSelector() {
  $$('.mood-choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.mood-choice-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });
}

function pastePrompt(text) {
  const textarea = $('#reflectionText');
  if (textarea) textarea.value = text + ' ';
}

async function saveCheckinEntry() {
  const selectedBtn = $('.mood-choice-btn.selected');
  const level = selectedBtn ? parseInt(selectedBtn.dataset.level, 10) : 4;
  const reflection = $('#reflectionText') ? $('#reflectionText').value.trim() : '';

  const checkin = await api(`/checkins/${State.user.id}`, {
    method: 'POST',
    body: JSON.stringify({ mood: level, energy: level, reflection })
  });

  State.data.checkins.unshift(checkin);
  State.user.streak = (State.user.streak || 0) + 1;
  State.user.xp = (State.user.xp || 0) + 35;
  updateStatsDisplay();
  triggerConfetti();
  playSuccessChime();
  toast('Private reflection encrypted & stored. +35 XP');
  renderStudentView('well');
}

/* 4-7-8 Breathing Orb Modal */
function startBreathingOrbModal() {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <div class="breathing-orb-container">
      <span class="card-tag">PARASYMPATHETIC RESET</span>
      <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 16px">4-7-8 Breathing Orb</h3>
      <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:24px">Inhale for 4 seconds, hold for 7 seconds, exhale for 8 seconds.</p>

      <div class="breathing-orb inhale" id="liveBreathingOrb">
        <span id="breathingPhaseLabel">Inhale (4s)</span>
      </div>

      <button type="button" class="btn btn-outline" onclick="$('#appModal').close();stopBreathingOrb();">Finish Reset</button>
    </div>
  `;

  modal.showModal();
  runBreathingCycle();
}

function runBreathingCycle() {
  const orb = $('#liveBreathingOrb');
  const label = $('#breathingPhaseLabel');
  if (!orb || !label) return;

  function stepInhale() {
    if (!orb) return;
    orb.className = 'breathing-orb inhale';
    label.textContent = 'Inhale deeply (4s)';
    setTimeout(stepHold, 4000);
  }

  function stepHold() {
    if (!orb) return;
    orb.className = 'breathing-orb hold';
    label.textContent = 'Hold breath (7s)';
    setTimeout(stepExhale, 7000);
  }

  function stepExhale() {
    if (!orb) return;
    orb.className = 'breathing-orb exhale';
    label.textContent = 'Exhale fully (8s)';
    setTimeout(stepInhale, 8000);
  }

  stepInhale();
}

function stopBreathingOrb() {
  State.breathing.active = false;
}

/* 5-4-3-2-1 Grounding Ritual Modal */
function openGroundingModal() {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <span class="card-tag">MINDFUL GROUNDING RITUAL</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">5-4-3-2-1 Sensory Grounding</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">Anchor your attention in the physical present room.</p>

    <div style="display:grid;gap:12px;margin-bottom:20px">
      <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
        <strong>👁️ 5 Things you can see:</strong> Notice colors, shadows, and subtle textures around you.
      </div>
      <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
        <strong>✋ 4 Things you can feel:</strong> The desk surface, your feet on the floor, your breath.
      </div>
      <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
        <strong>👂 3 Things you can hear:</strong> Ambient hum, computer fan, distant sounds.
      </div>
      <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
        <strong>👃 2 Things you can smell:</strong> Fresh air, coffee, cedar pencil.
      </div>
      <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
        <strong>💖 1 Kind thing to say to yourself:</strong> "I am making steady, compounding progress."
      </div>
    </div>

    <button type="button" class="btn btn-primary btn-block" onclick="$('#appModal').close();triggerConfetti();toast('Grounding completed! Mind clear.');">
      <span>Completed Mindful Grounding (+25 XP)</span>
    </button>
  `;

  modal.showModal();
}

/* Digital Wellness Audit Modal */
function openWellnessAuditModal() {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <span class="card-tag">DIGITAL ERGONOMICS</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">Screen-Time &amp; Dopamine Audit</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">Calculate your Cognitive Wellness Index score and get personalized recovery steps.</p>

    <form id="wellnessAuditForm" class="auth-form">
      <div class="form-group">
        <label>Daily Screen Hours (Study + Leisure)</label>
        <input type="number" id="auditScreenHours" value="6.5" step="0.5" required>
      </div>

      <div class="form-group">
        <label>Average Breaks per 4 Hours of Study</label>
        <input type="number" id="auditBreaks" value="3" required>
      </div>

      <div class="form-group">
        <label>Average Nightly Sleep (Hours)</label>
        <input type="number" id="auditSleep" value="7.5" step="0.5" required>
      </div>

      <div class="form-group">
        <label>Do you check your phone in bed within 30m of sleeping?</label>
        <select id="auditBedtime">
          <option value="no">No, phone is parked away</option>
          <option value="yes">Yes, bedtime scrolling</option>
        </select>
      </div>

      <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:10px">
        <span>Calculate Wellness Score</span>
      </button>
    </form>
  `;

  $('#wellnessAuditForm').onsubmit = async (e) => {
    e.preventDefault();
    const screenHours = $('#auditScreenHours').value;
    const breaks = $('#auditBreaks').value;
    const sleepHours = $('#auditSleep').value;
    const bedtimePhone = $('#auditBedtime').value;

    const res = await api('/wellness/audit', {
      method: 'POST',
      body: JSON.stringify({ screenHours, breaks, sleepHours, bedtimePhone })
    });

    container.innerHTML = `
      <div style="text-align:center;padding:12px 0">
        <span class="card-tag">AUDIT RESULTS</span>
        <h3 style="font-family:var(--font-serif);font-size:2rem;margin:6px 0">${res.score} / 100</h3>
        <p style="font-weight:700;color:var(--brand-accent);margin-bottom:18px">${res.level}</p>
        <div style="display:grid;gap:8px;text-align:left;margin-bottom:20px">
          ${res.tips.map(t => `<div style="padding:10px 14px;background:var(--bg-subtle);border-radius:var(--radius-sm);font-size:0.85rem">✓ ${t}</div>`).join('')}
        </div>
        <button type="button" class="btn btn-primary btn-block" onclick="$('#appModal').close();triggerConfetti();">
          <span>Apply Recommendations (+50 XP)</span>
        </button>
      </div>
    `;
  };

  modal.showModal();
}

/* ==========================================================================
   POMODORO TIMER ENGINE
   ========================================================================== */

function setTimerMode(mode, seconds) {
  State.timer.mode = mode;
  State.timer.totalSec = seconds;
  State.timer.remainingSec = seconds;
  if (State.timer.isRunning) {
    clearInterval(State.timer.intervalId);
    State.timer.isRunning = false;
  }
  const labels = {
    pomodoro: 'DEEP WORK SPRINT',
    deepWork: '50-MINUTE DEEP DIVE',
    shortBreak: '5-MINUTE RECHARGE',
    longBreak: '15-MINUTE REST'
  };
  $('#timerModeLabel').textContent = labels[mode] || 'FOCUS SESSION';
  updateTimerDisplay();
  $$('.mode-pill').forEach(p => p.classList.remove('active'));
  if (event && event.target) event.target.classList.add('active');
}

function toggleTimer() {
  if (State.timer.isRunning) {
    clearInterval(State.timer.intervalId);
    State.timer.isRunning = false;
    if ($('#timerToggleBtn')) $('#timerToggleBtn').innerHTML = `${Icons.render('play', 16)} <span>Resume Focus</span>`;
    if ($('#zenToggleTimerBtn')) $('#zenToggleTimerBtn').textContent = 'Resume Focus';
  } else {
    State.timer.isRunning = true;
    if ($('#timerToggleBtn')) $('#timerToggleBtn').innerHTML = `${Icons.render('pause', 16)} <span>Pause Focus</span>`;
    if ($('#zenToggleTimerBtn')) $('#zenToggleTimerBtn').textContent = 'Pause Focus';
    State.timer.intervalId = setInterval(() => {
      if (State.timer.remainingSec > 0) {
        State.timer.remainingSec--;
        updateTimerDisplay();
      } else {
        clearInterval(State.timer.intervalId);
        State.timer.isRunning = false;
        playSuccessChime();
        triggerConfetti();
        toast('Focus session completed! Outstanding discipline. +50 XP 🎉');
        resetFocusTimer();
      }
    }, 1000);
  }
}

function resetFocusTimer() {
  if (State.timer.intervalId) clearInterval(State.timer.intervalId);
  State.timer.isRunning = false;
  State.timer.remainingSec = State.timer.totalSec;
  if ($('#timerToggleBtn')) $('#timerToggleBtn').innerHTML = `${Icons.render('play', 16)} <span>Begin Focus Session</span>`;
  if ($('#zenToggleTimerBtn')) $('#zenToggleTimerBtn').textContent = 'Begin Focus';
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const m = Math.floor(State.timer.remainingSec / 60);
  const s = State.timer.remainingSec % 60;
  const formatted = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  if ($('#timerDisplay')) $('#timerDisplay').textContent = formatted;
  if ($('#zenTimerDisplay')) $('#zenTimerDisplay').textContent = formatted;

  const circle = $('#timerProgressCircle');
  if (circle) {
    const fraction = State.timer.remainingSec / State.timer.totalSec;
    const offset = 691.15 * (1 - fraction);
    circle.style.strokeDashoffset = offset;
  }
}

function saveScratchpad(val) {
  State.timer.scratchpad = val;
  localStorage.setItem('tv_scratchpad', val);
}

function downloadScratchpad() {
  const blob = new Blob([State.timer.scratchpad], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `teenverse-focus-notes-${new Date().toISOString().split('T')[0]}.md`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Focus notes downloaded (.md)');
}

/* ==========================================================================
   SKILL FORGE & CERTIFICATE ENGINE
   ========================================================================== */

function flipFlashcard() {
  const deck = $('#flashcardDeck');
  if (deck) deck.classList.toggle('flipped');
}

function openModuleModal(modId) {
  const modal = $('#appModal');
  const container = $('#modalContainer');
  const mod = State.data.modules.find(m => m.id === modId) || State.data.modules[0];

  container.innerHTML = `
    <span class="card-tag">SKILL SPRINT CURRICULUM</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">${mod.title}</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">${mod.summary}</p>

    <div style="display:grid;gap:12px;margin-bottom:24px">
      <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center">
        <div>
          <strong>Lesson 1: Foundations & Problem Scoping</strong>
          <span style="display:block;font-size:0.75rem;color:var(--ink-muted)">12m · Case Breakdown</span>
        </div>
        <span class="category-tag cat-wellbeing">✓ Completed</span>
      </div>

      <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center">
        <div>
          <strong>Lesson 2: Token Taxonomy & Heuristics</strong>
          <span style="display:block;font-size:0.75rem;color:var(--ink-muted)">18m · Architecture</span>
        </div>
        <span class="category-tag cat-wellbeing">✓ Completed</span>
      </div>

      <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center">
        <div>
          <strong>Lesson 3: High-Fidelity UI Prototyping</strong>
          <span style="display:block;font-size:0.75rem;color:var(--ink-muted)">25m · Practical Sprint</span>
        </div>
        <button type="button" class="btn btn-mint btn-sm" onclick="completeModuleLesson(${mod.id})">Mark Complete (+75 XP)</button>
      </div>
    </div>

    <button type="button" class="btn btn-outline btn-block" onclick="openCertificateModal('${mod.title}')">
      ${Icons.render('award', 16)} <span>Preview Verified Completion Certificate</span>
    </button>
  `;

  modal.showModal();
}

async function completeModuleLesson(modId) {
  await api(`/modules/${modId}/complete`, { method: 'POST' });
  const mod = State.data.modules.find(m => m.id === modId);
  if (mod && mod.completed < mod.lessons) mod.completed++;
  State.user.xp = (State.user.xp || 0) + 75;
  updateStatsDisplay();
  triggerConfetti();
  playSuccessChime();
  toast('Lesson completed! +75 XP awarded.');
  $('#appModal').close();
  renderStudentView('learn');
}

function openCertificateModal(courseTitle) {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <div class="certificate-preview-card">
      <div class="cert-header">OFFICIAL VERIFIED CERTIFICATE</div>
      <div class="cert-title">${courseTitle}</div>
      <p style="font-size:0.85rem;color:#475569">This credential certifies that</p>
      <div class="cert-recipient">${State.user.name}</div>
      <p style="font-size:0.85rem;color:#475569;max-width:420px;margin:0 auto">
        has successfully mastered modular curriculum sprints and demonstrated compounding proficiency in human systems engineering.
      </p>
      <div style="display:flex;justify-content:space-between;margin-top:24px;font-size:0.75rem;color:#64748b">
        <span>Verified by TeenVerse Academy</span>
        <span>Issued: ${new Date().toLocaleDateString()}</span>
      </div>
    </div>

    <div style="display:flex;gap:10px;margin-top:18px">
      <button type="button" class="btn btn-primary btn-block" onclick="window.print()">
        ${Icons.render('download', 14)} <span>Print / Save as PDF</span>
      </button>
    </div>
  `;

  modal.showModal();
}

/* ==========================================================================
   CAREER COMPASS QUIZ MODAL
   ========================================================================== */

function openCareerCompassModal() {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <span class="card-tag">CAREER COMPASS QUIZ</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">5-Step Trajectory Assessment</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">Discover your highest-leverage career tracks based on problem-solving style.</p>

    <div style="display:grid;gap:12px;margin-bottom:20px">
      <div class="form-group">
        <label>1. When building a new project, what excites you most?</label>
        <select id="quizQ1">
          <option value="design">Crafting intuitive user journeys & visual clarity</option>
          <option value="ai">Engineering intelligent AI workflows & algorithms</option>
          <option value="systems">Architecting large-scale distributed backend systems</option>
        </select>
      </div>

      <div class="form-group">
        <label>2. Your preferred working environment:</label>
        <select id="quizQ2">
          <option value="high-autonomy">High autonomy, agile sprints, design prototypes</option>
          <option value="deep-research">Deep analytical research & quantitative modeling</option>
        </select>
      </div>
    </div>

    <button type="button" class="btn btn-primary btn-block btn-lg" onclick="evaluateCareerQuiz()">
      <span>Calculate Career Trajectory Matches</span>
    </button>
  `;

  modal.showModal();
}

function evaluateCareerQuiz() {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <div style="text-align:center;padding:12px 0">
      <span class="card-tag">CAREER COMPASS EVALUATION</span>
      <h3 style="font-family:var(--font-serif);font-size:1.8rem;margin:6px 0">Top Alignment: Product & UX Systems</h3>
      <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">98% Match with Design Systems Strategy and AI Ergonomics</p>

      <div style="display:grid;gap:8px;text-align:left;margin-bottom:20px">
        <div style="padding:12px;background:var(--bg-subtle);border-radius:var(--radius-md)">
          <strong>Recommended Next Step:</strong> Complete your Campus Transit Case Study and schedule a 1-on-1 portfolio review with mentor Aarav.
        </div>
      </div>

      <button type="button" class="btn btn-primary btn-block" onclick="$('#appModal').close();triggerConfetti();">
        <span>Adopt Career Trajectory (+50 XP)</span>
      </button>
    </div>
  `;
}

/* ==========================================================================
   CAMPUS & CLUBS ACTIONS
   ========================================================================== */

async function toggleEventRsvp(eventId) {
  const res = await api(`/events/${eventId}/rsvp`, { method: 'POST' });
  const ev = State.data.events.find(e => e.id === eventId);
  if (ev) {
    ev.rsvp = res.rsvp;
    ev.attendees = res.attendees;
  }
  triggerConfetti();
  playSuccessChime();
  toast(res.rsvp ? 'RSVP Confirmed! Calendar synced.' : 'RSVP Cancelled.');
  renderStudentView('community');
}

async function toggleClubJoin(clubId) {
  const res = await api(`/clubs/${clubId}/toggle`, { method: 'POST' });
  const c = State.data.clubs.find(cl => cl.id === clubId);
  if (c) {
    c.joined = res.joined;
    c.members = res.members;
  }
  toast(res.joined ? 'Joined Student Guild!' : 'Left Guild.');
  renderStudentView('community');
}

function openNewPostModal() {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <span class="card-tag">STUDY LOUNGE</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">Start Discussion Thread</h3>
    <form id="newPostForm" class="auth-form">
      <div class="form-group">
        <label>Topic / Question</label>
        <input type="text" id="postTitle" required placeholder="e.g. Best resources for prompt chaining?">
      </div>
      <div class="form-group">
        <label>Content</label>
        <textarea id="postContent" rows="3" required placeholder="Share context or ask your question..."></textarea>
      </div>
      <button type="submit" class="btn btn-primary btn-block"><span>Post to Lounge (+20 XP)</span></button>
    </form>
  `;

  $('#newPostForm').onsubmit = async (e) => {
    e.preventDefault();
    const newP = await api('/discussions', {
      method: 'POST',
      body: JSON.stringify({
        title: $('#postTitle').value,
        content: $('#postContent').value,
        author: State.user.name,
        authorRole: State.user.role === 'TEEN' ? 'Student' : 'Mentor'
      })
    });
    State.data.discussions.unshift(newP);
    modal.close();
    toast('Discussion thread published!');
    renderStudentView('community');
  };

  modal.showModal();
}

async function upvoteDiscussion(dId) {
  const res = await api(`/discussions/${dId}/upvote`, { method: 'POST' });
  const p = State.data.discussions.find(d => d.id === dId);
  if (p) p.upvotes = res.upvotes;
  toast('Upvoted discussion!');
  renderStudentView('community');
}

/* ==========================================================================
   PORTFOLIO ACTIONS
   ========================================================================== */

function openAddProjectModal() {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <span class="card-tag">PORTFOLIO BUILDER</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">Add Portfolio Artifact</h3>
    <form id="newProjectForm" class="auth-form">
      <div class="form-group">
        <label>Project Title</label>
        <input type="text" id="projTitle" required placeholder="e.g. AI-Assisted Study Schedule Redesign">
      </div>
      <div class="form-group">
        <label>Category</label>
        <select id="projCategory">
          <option value="UX Case Study">UX Case Study</option>
          <option value="Research Paper">Research Paper</option>
          <option value="Open Source Tool">Open Source Tool</option>
        </select>
      </div>
      <div class="form-group">
        <label>Short Summary</label>
        <textarea id="projDesc" rows="3" required placeholder="What problem did you solve and what were the outcomes?"></textarea>
      </div>
      <button type="submit" class="btn btn-primary btn-block"><span>Publish to Portfolio (+50 XP)</span></button>
    </form>
  `;

  $('#newProjectForm').onsubmit = async (e) => {
    e.preventDefault();
    const newProj = await api('/projects', {
      method: 'POST',
      body: JSON.stringify({
        title: $('#projTitle').value,
        category: $('#projCategory').value,
        description: $('#projDesc').value,
        progress: 100
      })
    });
    State.data.projects.unshift(newProj);
    modal.close();
    triggerConfetti();
    playSuccessChime();
    toast('Project added to portfolio! +50 XP');
    renderStudentView('portfolio');
  };

  modal.showModal();
}

/* ==========================================================================
   MENTOR & PARENT ACTIONS
   ========================================================================== */

function openBookSessionModal(prefillStudent = 'Ishaan Mehta', studentId = 1) {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <span class="card-tag">1-ON-1 SCHEDULER</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">Schedule Mentor Session</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">A secure video link will be auto-generated and added to both calendars.</p>

    <form id="bookSessionForm" class="auth-form">
      <div class="form-group">
        <label>Student Mentee</label>
        <input type="text" id="sessionStudentName" value="${prefillStudent}" required>
      </div>

      <div class="form-group">
        <label>Topic / Agenda</label>
        <input type="text" id="sessionTitle" required placeholder="e.g. Portfolio Narrative & Design Systems">
      </div>

      <div class="grid-2col">
        <div class="form-group">
          <label>Date</label>
          <input type="date" id="sessionDate" value="2026-08-30" required>
        </div>
        <div class="form-group">
          <label>Time</label>
          <input type="text" id="sessionTime" value="4:00 PM" required>
        </div>
      </div>

      <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:10px">
        <span>Confirm &amp; Generate Video Call Room</span>
      </button>
    </form>
  `;

  $('#bookSessionForm').onsubmit = async (e) => {
    e.preventDefault();
    await api('/sessions', {
      method: 'POST',
      body: JSON.stringify({
        studentName: $('#sessionStudentName').value,
        title: $('#sessionTitle').value,
        date: $('#sessionDate').value,
        time: $('#sessionTime').value
      })
    });
    modal.close();
    triggerConfetti();
    playSuccessChime();
    toast('Session booked & video room created!');
    if (State.user.role === 'MENTOR') navigateTo('sessions');
  };

  modal.showModal();
}

async function cancelSession(sessionId) {
  await api(`/sessions/${sessionId}`, { method: 'DELETE' });
  toast('Session cancelled.');
  navigateTo('sessions');
}

function openMentorNoteModal(studentName = 'Ishaan Mehta', studentId = 1) {
  const modal = $('#appModal');
  const container = $('#modalContainer');

  container.innerHTML = `
    <span class="card-tag">CONFIDENTIAL RECORD</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 8px">Log Guidance Note</h3>
    <form id="mentorNoteForm" class="auth-form">
      <div class="form-group">
        <label>Student</label>
        <input type="text" id="noteStudentName" value="${studentName}" readonly>
      </div>
      <div class="form-group">
        <label>Category</label>
        <select id="noteCategory">
          <option value="Career & Portfolio">Career &amp; Portfolio</option>
          <option value="Academic Strategy">Academic Strategy</option>
          <option value="Well-being & Focus">Well-being &amp; Focus</option>
        </select>
      </div>
      <div class="form-group">
        <label>Confidential Notes</label>
        <textarea id="noteText" rows="4" required placeholder="Key discussion points, recommendations, and next action items..."></textarea>
      </div>
      <button type="submit" class="btn btn-primary btn-block"><span>Save to Confidential Vault</span></button>
    </form>
  `;

  $('#mentorNoteForm').onsubmit = async (e) => {
    e.preventDefault();
    await api('/mentor/notes', {
      method: 'POST',
      body: JSON.stringify({
        studentName: $('#noteStudentName').value,
        studentId: studentId,
        category: $('#noteCategory').value,
        note: $('#noteText').value
      })
    });
    modal.close();
    toast('Note archived to vault.');
    navigateTo('notes');
  };

  modal.showModal();
}

async function deleteMentorNote(noteId) {
  await api(`/mentor/notes/${noteId}`, { method: 'DELETE' });
  toast('Note removed from archive.');
  navigateTo('notes');
}

async function openStudentDeepDiveModal(studentId, studentName) {
  const modal = $('#appModal');
  const container = $('#modalContainer');
  const details = await api(`/students/${studentId}/details`);

  container.innerHTML = `
    <span class="card-tag">MENTEE DEEP DIVE</span>
    <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:6px 0 4px">${details.student.name}</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px">${details.student.focus} · Streak: ${details.student.streak}d · Energy: ${details.student.energyScore}/5</p>

    <div style="display:grid;gap:14px;margin-bottom:20px">
      <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
        <strong style="font-size:0.92rem;display:block;margin-bottom:8px">Active Milestones (${details.goals.length})</strong>
        ${details.goals.map(g => `<div style="font-size:0.82rem;margin-bottom:4px">● ${g.title} (${g.progress}%)</div>`).join('')}
      </div>

      <div style="padding:14px;background:var(--bg-subtle);border-radius:var(--radius-md)">
        <strong style="font-size:0.92rem;display:block;margin-bottom:8px">Confidential Mentor Notes</strong>
        ${details.notes.length > 0 ? details.notes.map(n => `<div style="font-size:0.82rem;margin-bottom:4px">"${n.note}" (${n.date})</div>`).join('') : '<span style="font-size:0.8rem;color:var(--ink-muted)">No notes yet.</span>'}
      </div>
    </div>

    <div style="display:flex;gap:10px">
      <button type="button" class="btn btn-primary btn-block" onclick="openBookSessionModal('${details.student.name}', ${details.student.id})">Schedule 1-on-1</button>
    </div>
  `;

  modal.showModal();
}

function openSendKudosModal() {
  navigateTo('celebrations');
}

async function submitParentKudos(e) {
  e.preventDefault();
  const text = $('#kudosMessageText').value.trim();
  if (!text) return;

  await api('/parent/kudos', {
    method: 'POST',
    body: JSON.stringify({
      studentId: 1,
      sender: 'Sunita Mehta (Mom)',
      message: text
    })
  });

  triggerConfetti();
  playSuccessChime();
  toast('Encouragement delivered to Ishaan’s workspace!');
  renderParentView('celebrations');
}

/* ==========================================================================
   AI COMPANION DRAWER LOGIC
   ========================================================================== */

function toggleAiDrawer(open) {
  State.chat.isOpen = open;
  const drawer = $('#aiDrawer');
  if (drawer) drawer.classList.toggle('open', open);
}

function appendChatMessage(sender, text) {
  const container = $('#aiChatMessages');
  if (!container) return;

  const bubble = document.createElement('div');
  bubble.className = `ai-bubble ${sender === 'user' ? 'outgoing' : 'incoming'}`;
  bubble.innerHTML = `
    <div class="bubble-avatar-svg">${Icons.render(sender === 'user' ? 'users' : 'sparkles', 15)}</div>
    <div class="bubble-content"><p>${text}</p></div>
  `;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function appendChatLoading() {
  const container = $('#aiChatMessages');
  if (!container) return null;

  const id = 'loading-' + Date.now();
  const bubble = document.createElement('div');
  bubble.id = id;
  bubble.className = 'ai-bubble incoming';
  bubble.innerHTML = `
    <div class="bubble-avatar-svg">${Icons.render('sparkles', 15)}</div>
    <div class="bubble-content"><p style="font-style:italic;color:var(--ink-muted)">Nova is thinking with care…</p></div>
  `;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
  return id;
}

function removeChatLoading(id) {
  if (!id) return;
  const el = document.getElementById(id);
  if (el) el.remove();
}

/* ==========================================================================
   COMMAND PALETTE (CTRL + K)
   ========================================================================== */

function openCommandPalette() {
  const modal = $('#commandPaletteModal');
  const list = $('#commandResultsList');
  const input = $('#commandPaletteInput');
  input.value = '';

  const commands = [
    { title: 'Overview Dashboard', category: 'Jump to View', action: () => navigateTo('home') },
    { title: 'Deep Focus Space (Pomodoro)', category: 'Jump to View', action: () => navigateTo('focus') },
    { title: 'Well-being & Private Journal', category: 'Jump to View', action: () => navigateTo('well') },
    { title: 'Skill Forge Courses', category: 'Jump to View', action: () => navigateTo('learn') },
    { title: 'Career Studio & Compass', category: 'Jump to View', action: () => navigateTo('career') },
    { title: 'Campus & Guilds', category: 'Jump to View', action: () => navigateTo('community') },
    { title: 'Portfolio & Badges', category: 'Jump to View', action: () => navigateTo('portfolio') },
    { title: 'Full-Screen Zen Sanctuary Mode', category: 'Focus Tool', action: () => openZenSanctuary() },
    { title: 'Launch 4-7-8 Breathing Orb', category: 'Wellness Tool', action: () => startBreathingOrbModal() },
    { title: '5-4-3-2-1 Grounding Ritual', category: 'Wellness Tool', action: () => openGroundingModal() },
    { title: 'Ask Nova AI Companion', category: 'Assistant', action: () => toggleAiDrawer(true) },
    { title: 'Play Gentle Rain Soundscape', category: 'Audio', action: () => toggleAmbientSound('rain') },
    { title: 'Play 432Hz Binaural Tone', category: 'Audio', action: () => toggleAmbientSound('binaural') }
  ];

  function renderList(query = '') {
    const q = query.toLowerCase();
    const filtered = commands.filter(c => c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
    list.innerHTML = filtered.map((c, idx) => `
      <div class="command-item ${idx === 0 ? 'active' : ''}" data-idx="${idx}">
        <span>${c.title}</span>
        <span style="margin-left:auto;font-size:0.75rem;color:var(--ink-muted)">${c.category}</span>
      </div>
    `).join('');

    $$('.command-item').forEach((item, idx) => {
      item.onclick = () => {
        filtered[idx].action();
        modal.close();
      };
    });
  }

  input.oninput = (e) => renderList(e.target.value);
  renderList();
  modal.showModal();
}
