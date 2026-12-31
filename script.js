/* ============================================================
   Silvester in Deutschland — Interactive Logic for Elena (2027)
   Pure vanilla JS: Canvas snow/fireworks/lanterns, Web Audio
   music box chimes, Berlin countdown (Temporal + Intl fallback).
   ============================================================ */

(() => {
  'use strict';

  const BERLIN_TZ = 'Europe/Berlin';
  const TARGET_YEAR = 2027;
  const TARGET_UTC_MS = Date.UTC(2026, 11, 31, 23, 0, 0); // 01.01.2027 00:00 CET (UTC+1)

  const CHARM_WISHES = {
    kleeblatt:
      'Kleeblatt — клевер на удачу: пусть 2027 год мягко подбрасывает тебе счастливые совпадения, верные решения и тёплых людей на каждом шагу.',
    hufeisen:
      'Hufeisen — подкова на счастье: пусть твой дом в Германии всегда остаётся островком уюта, спокойствия, вкусного чая и доброго смеха.',
    schwein:
      'Glücksschwein — символ достатка: пусть в новом году щедро сбывается всё задуманное — от смелых проектов до долгожданных путешествий.',
    pilz:
      'Fliegenpilz — грибок на радость: пусть год почаще удивляет маленькими чудесами, хорошими новостями и лёгким солнечным настроением!'
  };

  /* ---------- DOM References ---------- */
  const body = document.body;
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');

  const envelopeView = document.getElementById('envelope-view');
  const cardView = document.getElementById('card-view');
  const openCardBtn = document.getElementById('open-card-btn');
  const closeCardBtn = document.getElementById('close-card-btn');

  const motionToggle = document.getElementById('motion-toggle');
  const motionLabel = document.getElementById('motion-label');
  const soundToggle = document.getElementById('sound-toggle');
  const soundLabel = document.getElementById('sound-label');

  const countdownEl = document.getElementById('berlin-countdown');
  const charmsGrid = document.getElementById('charms-grid');
  const charmWishBox = document.getElementById('charm-wish-box');

  const fireworksBtn = document.getElementById('fireworks-btn');
  const wishToggleBtn = document.getElementById('wish-toggle-btn');
  const wishPanel = document.getElementById('wish-panel');
  const wishForm = document.getElementById('wish-form');
  const wishInput = document.getElementById('wish-input');
  const wishStatus = document.getElementById('wish-status');

  /* ---------- Fallback for sibling-index() stagger ---------- */
  if (
    charmsGrid &&
    (!window.CSS?.supports || !CSS.supports('animation-delay: calc(sibling-index() * 0.1s)'))
  ) {
    [...charmsGrid.children].forEach((el, index) => {
      el.style.setProperty('--sibling-index', index + 1);
    });
  }

  /* ---------- Discrete Display Transition Detection & Helpers ---------- */
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  async function hideElement(el) {
    if (canTransitionDisplay()) {
      el.hidden = true;
    } else {
      el.setAttribute('data-closing', '');
    }

    const animations = el.getAnimations ? el.getAnimations() : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 700))
      ]);
    }

    if (el.hasAttribute('data-closing')) {
      el.removeAttribute('data-closing');
      el.hidden = true;
    }
  }

  function showElement(el) {
    el.removeAttribute('data-closing');
    el.hidden = false;
  }

  /* ---------- Motion State (Respects prefers-reduced-motion) ---------- */
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionPaused = reducedMotionQuery.matches;

  function applyMotionUI() {
    body.classList.toggle('motion-paused', motionPaused);
    if (motionPaused) {
      motionLabel.textContent = 'Анимация';
      motionToggle.setAttribute('aria-label', 'Включить анимацию');
    } else {
      motionLabel.textContent = 'Пауза';
      motionToggle.setAttribute('aria-label', 'Поставить анимацию на паузу');
    }
  }
  applyMotionUI();

  motionToggle.addEventListener('click', () => {
    motionPaused = !motionPaused;
    applyMotionUI();
    if (!motionPaused && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    } else if (motionPaused) {
      drawStaticScene();
    }
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    motionPaused = e.matches;
    applyMotionUI();
    if (!motionPaused && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    } else if (motionPaused) {
      drawStaticScene();
    }
  });

  /* ---------- Gentle Web Audio Music Box & Chimes ---------- */
  let audioCtx = null;
  let soundEnabled = false;
  let melodyTimer = null;
  let melodyStep = 0;

  // Delicate waltz-like festive celesta progression (frequencies in Hz)
  const MELODY = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    523.25, 659.25, 783.99, 1046.5,
    880.0, 783.99, 659.25, 587.33
  ];

  function ensureAudio() {
    if (!audioCtx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) {
        audioCtx = new AudioCtor();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playChime(freq, duration = 0.9, volume = 0.045) {
    if (!soundEnabled || !audioCtx || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const overGain = audioCtx.createGain();
    overGain.gain.setValueAtTime(0.18, now);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.04);
    overtone.stop(now + duration + 0.04);
  }

  function startMelody() {
    stopMelody();
    melodyStep = 0;
    const tick = () => {
      if (!soundEnabled) return;
      playChime(MELODY[melodyStep % MELODY.length], 1.15, 0.032);
      melodyStep += 1;
    };
    tick();
    melodyTimer = setInterval(tick, 680);
  }

  function stopMelody() {
    if (melodyTimer) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
  }

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.classList.toggle('is-playing', soundEnabled);
    if (soundEnabled) {
      ensureAudio();
      soundLabel.textContent = 'Звук вкл';
      soundToggle.setAttribute('aria-label', 'Выключить новогоднюю мелодию');
      startMelody();
    } else {
      soundLabel.textContent = 'Звук';
      soundToggle.setAttribute('aria-label', 'Включить новогоднюю мелодию');
      stopMelody();
    }
  });

  /* ---------- Canvas Atmosphere: Snow, Fireworks & Wish Lanterns ---------- */
  let width = 0;
  let height = 0;
  let dpr = 1;
  let snowflakes = [];
  let sparks = [];
  let rockets = [];
  let lanterns = [];
  let rafId = null;
  let lastTime = performance.now();

  const FIREWORK_PALETTES = [
    ['#ffe8a3', '#f5c35e', '#fff5d6'],
    ['#f7b2be', '#f0d797', '#fff2f4'],
    ['#a8e1ff', '#e4f6ff', '#f0d797'],
    ['#ffd180', '#ffab91', '#fff8e1']
  ];

  function createSnowflakes() {
    const count = Math.min(110, Math.max(45, Math.round((width * height) / 14500)));
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.5,
      vy: 18 + Math.random() * 34,
      vx: -8 + Math.random() * 16,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.6 + Math.random() * 1.1,
      alpha: 0.25 + Math.random() * 0.6
    }));
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createSnowflakes();
    if (motionPaused) {
      drawStaticScene();
    }
  }

  function explodeFirework(x, y) {
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const count = motionPaused ? 0 : 48 + Math.floor(Math.random() * 26);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const speed = 42 + Math.random() * 155;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 1.05 + Math.random() * 0.85,
        size: 1.4 + Math.random() * 2.1,
        color: palette[i % palette.length],
        trail: []
      });
    }
    if (soundEnabled) {
      playChime(587 + Math.random() * 340, 0.55, 0.022);
    }
  }

  function launchRocket(targetX, targetY) {
    if (motionPaused) return;
    const startX = targetX !== undefined ? targetX + (Math.random() - 0.5) * 40 : width * (0.14 + Math.random() * 0.72);
    const destY = targetY !== undefined ? Math.min(targetY, height * 0.6) : height * (0.12 + Math.random() * 0.34);
    const destX = targetX !== undefined ? targetX : startX + (Math.random() - 0.5) * 60;
    const travel = 0.55 + Math.random() * 0.32;
    rockets.push({
      x: startX,
      y: height - 20,
      vx: (destX - startX) / travel,
      vy: (destY - (height - 20)) / travel,
      life: 0,
      maxLife: travel
    });
  }

  function launchFireworksVolley(count = 4) {
    if (motionPaused) {
      return;
    }
    // Immediate upper-sky burst for instant visual sparkle
    explodeFirework(width * (0.16 + Math.random() * 0.22), height * (0.16 + Math.random() * 0.2));
    explodeFirework(width * (0.64 + Math.random() * 0.22), height * (0.14 + Math.random() * 0.2));
    for (let i = 0; i < count; i++) {
      setTimeout(() => launchRocket(), i * 240);
    }
  }

  function releaseLantern(text) {
    if (motionPaused) return;
    lanterns.push({
      x: width * (0.35 + Math.random() * 0.3),
      y: height - 90,
      vx: (Math.random() - 0.5) * 14,
      vy: -(28 + Math.random() * 14),
      wobble: Math.random() * Math.PI * 2,
      scale: 0.9 + Math.random() * 0.3,
      life: 0,
      maxLife: 16,
      label: text.slice(0, 28)
    });
  }

  function drawStaticScene() {
    ctx.clearRect(0, 0, width, height);
    for (const f of snowflakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 248, 255, ${f.alpha * 0.7})`;
      ctx.fill();
    }
  }

  function drawLantern(l) {
    const progress = l.life / l.maxLife;
    const alpha = progress < 0.12 ? progress / 0.12 : progress > 0.8 ? (1 - progress) / 0.2 : 1;
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.scale(l.scale, l.scale);
    ctx.globalAlpha = Math.max(0, alpha);

    // Outer soft halo
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 38);
    glow.addColorStop(0, 'rgba(255, 224, 150, 0.72)');
    glow.addColorStop(0.5, 'rgba(240, 168, 72, 0.22)');
    glow.addColorStop(1, 'rgba(240, 168, 72, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();

    // Paper lantern body
    const bodyGrad = ctx.createLinearGradient(0, -14, 0, 14);
    bodyGrad.addColorStop(0, '#fff1cc');
    bodyGrad.addColorStop(0.65, '#f6b95b');
    bodyGrad.addColorStop(1, '#d97a32');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-10, -13, 20, 26, 7);
    ctx.fill();

    // Tiny flame base
    ctx.fillStyle = '#fff9df';
    ctx.beginPath();
    ctx.arc(0, 11, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function loop(now) {
    if (motionPaused) {
      rafId = null;
      return;
    }

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    // Snowflakes
    for (const f of snowflakes) {
      f.wobble += f.wobbleSpeed * dt;
      f.x += (f.vx + Math.sin(f.wobble) * 14) * dt;
      f.y += f.vy * dt;

      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      if (f.x > width + 12) f.x = -12;
      if (f.x < -12) f.x = width + 12;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 249, 255, ${f.alpha})`;
      ctx.fill();
    }

    // Wish lanterns
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.life += dt;
      l.wobble += dt * 1.1;
      l.x += (l.vx + Math.sin(l.wobble) * 10) * dt;
      l.y += l.vy * dt;
      drawLantern(l);
      if (l.life >= l.maxLife || l.y < -60) {
        lanterns.splice(i, 1);
      }
    }

    // Firework rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.life += dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;

      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffeec2';
      ctx.fill();

      if (r.life >= r.maxLife) {
        explodeFirework(r.x, r.y);
        rockets.splice(i, 1);
      }
    }

    // Firework sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        sparks.splice(i, 1);
        continue;
      }

      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 5) s.trail.shift();

      s.vx *= 0.982;
      s.vy = s.vy * 0.982 + 78 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const alpha = Math.max(0, 1 - s.life / s.maxLife);

      if (s.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(s.trail[0].x, s.trail[0].y);
        for (let t = 1; t < s.trail.length; t++) {
          ctx.lineTo(s.trail[t].x, s.trail[t].y);
        }
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha * 0.42;
        ctx.lineWidth = s.size * 0.7;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  if (!motionPaused) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
    // Gentle welcoming distant firework
    setTimeout(() => launchRocket(width * 0.24, height * 0.26), 1100);
    setTimeout(() => launchRocket(width * 0.76, height * 0.22), 1850);
  }

  // Click anywhere on sky canvas for instant Silvester burst
  canvas.addEventListener('click', (event) => {
    if (motionPaused) return;
    explodeFirework(event.clientX, event.clientY);
  });

  /* ---------- Berlin Time Countdown (Temporal API + safe fallback) ---------- */
  function formatRuPlural(value, one, few, many) {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return `${value} ${one}`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${value} ${few}`;
    return `${value} ${many}`;
  }

  function updateBerlinCountdown() {
    if (!countdownEl) return;

    // Prefer native Temporal API when supported
    if (typeof globalThis.Temporal !== 'undefined') {
      try {
        const now = Temporal.Now.zonedDateTimeISO(BERLIN_TZ);
        const target = Temporal.PlainDate.from(`${TARGET_YEAR}-01-01`)
          .toPlainDateTime('00:00:00')
          .toZonedDateTime(BERLIN_TZ);
        const remaining = now.until(target, { largestUnit: 'day', smallestUnit: 'second' });

        if (remaining.sign <= 0) {
          countdownEl.textContent = `✨ ${TARGET_YEAR} уже наступил в Германии!`;
          return;
        }

        if (remaining.days > 0) {
          countdownEl.textContent = `До ${TARGET_YEAR} в Германии: ${formatRuPlural(remaining.days, 'день', 'дня', 'дней')} ${remaining.hours} ч`;
          return;
        }

        const formatted = remaining.toLocaleString('ru-RU', { style: 'short' });
        countdownEl.textContent = `До ${TARGET_YEAR} в Германии: ${formatted}`;
        return;
      } catch {
        // Fall through to Intl/UTC fallback
      }
    }

    // Reliable zero-dependency fallback for exact CET target (01.01.2027 00:00 Europe/Berlin)
    const diffMs = TARGET_UTC_MS - Date.now();
    if (diffMs <= 0) {
      countdownEl.textContent = `✨ ${TARGET_YEAR} уже наступил в Германии!`;
      return;
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      countdownEl.textContent = `До ${TARGET_YEAR} в Германии: ${formatRuPlural(days, 'день', 'дня', 'дней')} ${hours} ч`;
    } else {
      const pad = (n) => String(n).padStart(2, '0');
      countdownEl.textContent = `До ${TARGET_YEAR} в Германии: ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
  }

  updateBerlinCountdown();
  setInterval(updateBerlinCountdown, 1000);

  /* ---------- Envelope Open / Close ---------- */
  openCardBtn.addEventListener('click', async () => {
    openCardBtn.setAttribute('aria-expanded', 'true');
    if (soundEnabled) {
      ensureAudio();
      playChime(523.25, 0.8, 0.04);
      setTimeout(() => playChime(659.25, 0.9, 0.04), 120);
      setTimeout(() => playChime(783.99, 1.2, 0.045), 240);
    }

    launchFireworksVolley(5);
    await hideElement(envelopeView);
    showElement(cardView);
    fireworksBtn.focus({ preventScroll: true });
  });

  closeCardBtn.addEventListener('click', async () => {
    openCardBtn.setAttribute('aria-expanded', 'false');
    await hideElement(cardView);
    showElement(envelopeView);
    openCardBtn.focus({ preventScroll: true });
  });

  /* ---------- Lucky Charms (Glücksbringer) ---------- */
  if (charmsGrid) {
    const charmButtons = [...charmsGrid.querySelectorAll('.charm-btn')];
    charmButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.charm;
        charmButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === btn)));
        charmWishBox.textContent = CHARM_WISHES[key] || '';
        charmWishBox.classList.add('has-wish');

        if (soundEnabled) {
          playChime(659.25 + Math.random() * 240, 0.7, 0.038);
        }
        if (!motionPaused) {
          const rect = btn.getBoundingClientRect();
          explodeFirework(rect.left + rect.width / 2, Math.max(80, rect.top - 40));
        }
      });
    });
  }

  /* ---------- Fireworks Button ---------- */
  fireworksBtn.addEventListener('click', () => {
    if (motionPaused) {
      motionPaused = false;
      applyMotionUI();
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    }
    launchFireworksVolley(6);
  });

  /* ---------- Secret Wish Lantern ---------- */
  wishToggleBtn.addEventListener('click', () => {
    const isOpen = !wishPanel.hidden;
    if (isOpen) {
      wishToggleBtn.setAttribute('aria-expanded', 'false');
      hideElement(wishPanel);
    } else {
      wishToggleBtn.setAttribute('aria-expanded', 'true');
      showElement(wishPanel);
      wishInput.focus({ preventScroll: true });
    }
  });

  wishForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const wishText = wishInput.value.trim();
    if (!wishText) {
      wishInput.focus();
      return;
    }

    releaseLantern(wishText);
    if (!motionPaused) {
      setTimeout(() => launchRocket(width * 0.5, height * 0.2), 450);
    }
    if (soundEnabled) {
      playChime(783.99, 1.1, 0.04);
      setTimeout(() => playChime(1046.5, 1.4, 0.042), 160);
    }

    wishInput.value = '';
    wishToggleBtn.setAttribute('aria-expanded', 'false');
    await hideElement(wishPanel);
    wishStatus.textContent = '✨ Твоё желание уже летит фонариком над зимней Германией. Пусть в 2027 году оно обязательно сбудется!';
    wishStatus.hidden = false;
  });
})();
