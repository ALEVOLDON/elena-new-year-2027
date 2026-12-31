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

  const STORAGE_LANG_KEY = 'elena-card-lang';
  const SUPPORTED_LANGS = ['ru', 'uk', 'de', 'en'];

  const I18N = {
    ru: {
      htmlLang: 'ru',
      title: 'С Новым 2027 годом, Елена! · Frohes Neues Jahr',
      metaDescription: 'Интерактивная новогодняя открытка для Елены — Silvester 2027.',
      controlsAria: 'Управление открыткой',
      envelopeAria: 'Закрытый праздничный конверт для Елены',
      cardAria: 'Новогодняя открытка для Елены',
      charmsAria: 'Талисманы удачи Glücksbringer',
      motionPause: 'Пауза',
      motionPlay: 'Анимация',
      motionPauseAria: 'Поставить анимацию на паузу',
      motionPlayAria: 'Включить анимацию',
      soundOff: 'Звук',
      soundOn: 'Звук вкл',
      soundOffAria: 'Включить новогоднюю мелодию',
      soundOnAria: 'Выключить новогоднюю мелодию',
      envelopeKicker: 'Silvester · Германия',
      envelopeTitle: 'Для Елены',
      envelopeSubtitle: 'Письмо с теплом и новогодними пожеланиями',
      openBtn: 'Открыть',
      tapNote: 'Нажми на печать, чтобы открыть открытку',
      badge: 'Frohes Neues Jahr',
      countdownArrived: '✨ 2027 уже наступил в Германии!',
      countdownPrefix: 'До 2027 в Германии: ',
      hourShort: 'ч',
      dayForms: ['день', 'дня', 'дней'],
      durationLocale: 'ru-RU',
      greetingSub: 'Guten Rutsch ins neue Jahr!',
      greetingPrefix: 'С Новым 2027 годом,',
      recipientVocative: 'Елена!',
      bodyP1:
        'Пусть 2027 год принесёт тебе много тёплого света, уютных зимних вечеров, солнечных прогулок и поводов для искренней улыбки.',
      bodyP2:
        'Желаю лёгких дорог, вдохновения, красивых путешествий, спокойствия на душе и рядом людей, с которыми всегда легко и по-настоящему хорошо. Пусть даже на расстоянии ты всегда чувствуешь, как тебя ценят и любят!',
      sigLine1: 'С теплом, самыми добрыми мыслями',
      sigLine2: 'и верой в твоё прекрасное новое начало',
      charmsHeading: 'Четыре немецких талисмана удачи — выбери свой',
      charmKleeblattLabel: 'Удача',
      charmHufeisenLabel: 'Уют и тепло',
      charmSchweinLabel: 'Достаток',
      charmPilzLabel: 'Чудеса',
      charmPrompt: 'Нажми на любой талисман, чтобы открыть маленькое пожелание на 2027 год.',
      charmWishes: {
        kleeblatt:
          'Kleeblatt — клевер на удачу: пусть 2027 год мягко подбрасывает тебе счастливые совпадения, верные решения и тёплых людей на каждом шагу.',
        hufeisen:
          'Hufeisen — подкова на счастье: пусть в твоей жизни всегда будет место уюту, спокойствию, ароматному чаю и доброму смеху.',
        schwein:
          'Glücksschwein — символ достатка: пусть в новом году щедро сбывается всё задуманное — от смелых проектов до долгожданных путешествий.',
        pilz:
          'Fliegenpilz — грибок на радость: пусть год почаще удивляет маленькими чудесами, хорошими новостями и лёгким солнечным настроением!'
      },
      fireworksBtn: 'Запустить салют',
      wishBtn: 'Загадать желание',
      wishLabel: 'Напиши желание на 2027 год (оно останется только у тебя и улетит фонариком в небо):',
      wishPlaceholder: 'Например: больше путешествий и тепла…',
      wishSubmit: 'Отпустить',
      wishStatus: '✨ Твоё желание уже летит фонариком в зимнее небо. Пусть в 2027 году оно обязательно сбудется!',
      footerHint: 'Кстати, можно нажимать прямо на ночное небо за открыткой — там тоже вспыхивает салют ✨',
      closeBtn: 'Закрыть конверт'
    },
    uk: {
      htmlLang: 'uk',
      title: 'З Новим 2027 роком, Олено! · Frohes Neues Jahr',
      metaDescription: 'Інтерактивна новорічна листівка для Олени — Silvester 2027.',
      controlsAria: 'Керування листівкою',
      envelopeAria: 'Закритий святковий конверт для Олени',
      cardAria: 'Новорічна листівка для Олени',
      charmsAria: 'Талісмани удачі Glücksbringer',
      motionPause: 'Пауза',
      motionPlay: 'Анімація',
      motionPauseAria: 'Поставити анімацію на паузу',
      motionPlayAria: 'Увімкнути анімацію',
      soundOff: 'Звук',
      soundOn: 'Звук увімк.',
      soundOffAria: 'Увімкнути новорічну мелодію',
      soundOnAria: 'Вимкнути новорічну мелодію',
      envelopeKicker: 'Silvester · Німеччина',
      envelopeTitle: 'Для Олени',
      envelopeSubtitle: 'Лист із теплом та новорічними побажаннями',
      openBtn: 'Відкрити',
      tapNote: 'Натисни на печатку, щоб відкрити листівку',
      badge: 'Frohes Neues Jahr',
      countdownArrived: '✨ 2027 вже настав у Німеччині!',
      countdownPrefix: 'До 2027 у Німеччині: ',
      hourShort: 'год',
      dayForms: ['день', 'дні', 'днів'],
      durationLocale: 'uk-UA',
      greetingSub: 'Guten Rutsch ins neue Jahr!',
      greetingPrefix: 'З Новим 2027 роком,',
      recipientVocative: 'Олено!',
      bodyP1:
        'Нехай 2027 рік принесе тобі багато теплого світла, затишних зимових вечорів, сонячних прогулянок і приводів для щирої усмішки.',
      bodyP2:
        'Бажаю легких доріг, натхнення, гарних подорожей, спокою на душі й поруч людей, із якими завжди легко та по-справжньому добре. Нехай навіть на відстані ти завжди відчуваєш, як тебе цінують і люблять!',
      sigLine1: 'З теплом, найдобрішими думками',
      sigLine2: 'та вірою у твій прекрасний новий початок',
      charmsHeading: 'Чотири німецькі талісмани удачі — обери свій',
      charmKleeblattLabel: 'Удача',
      charmHufeisenLabel: 'Затишок і тепло',
      charmSchweinLabel: 'Достаток',
      charmPilzLabel: 'Дива',
      charmPrompt: 'Натисни на будь-який талісман, щоб відкрити маленьке побажання на 2027 рік.',
      charmWishes: {
        kleeblatt:
          'Kleeblatt — конюшина на удачу: нехай 2027 рік м’яко підкидає тобі щасливі збіги, вірні рішення та теплих людей на кожному кроці.',
        hufeisen:
          'Hufeisen — підкова на щастя: нехай у твоєму житті завжди буде місце затишку, спокою, запашному чаю та доброму сміху.',
        schwein:
          'Glücksschwein — символ достатку: нехай у новому році щедро збувається все задумане — від сміливих проєктів до омріяних подорожей.',
        pilz:
          'Fliegenpilz — грибочок на радість: нехай рік частіше дивує маленькими дивами, добрими новинами та легким сонячним настроєм!'
      },
      fireworksBtn: 'Запустити салют',
      wishBtn: 'Загадати бажання',
      wishLabel: 'Напиши бажання на 2027 рік (воно залишиться лише у тебе й полетить ліхтариком у небо):',
      wishPlaceholder: 'Наприклад: більше подорожей і тепла…',
      wishSubmit: 'Відпустити',
      wishStatus: '✨ Твоє бажання вже летить ліхтариком у зимове небо. Нехай у 2027 році воно неодмінно здійсниться!',
      footerHint: 'До речі, можна натискати прямо на нічне небо за листівкою — там теж спалахує салют ✨',
      closeBtn: 'Закрити конверт'
    },
    de: {
      htmlLang: 'de',
      title: 'Frohes Neues Jahr 2027, Elena!',
      metaDescription: 'Interaktive Silvester-Grußkarte für Elena — 2027.',
      controlsAria: 'Kartensteuerung',
      envelopeAria: 'Verschlossener Festtagsumschlag für Elena',
      cardAria: 'Neujahrskarte für Elena',
      charmsAria: 'Glücksbringer zu Silvester',
      motionPause: 'Pause',
      motionPlay: 'Animation',
      motionPauseAria: 'Animation pausieren',
      motionPlayAria: 'Animation starten',
      soundOff: 'Ton',
      soundOn: 'Ton an',
      soundOffAria: 'Melodie einschalten',
      soundOnAria: 'Melodie ausschalten',
      envelopeKicker: 'Silvester · Deutschland',
      envelopeTitle: 'Für Elena',
      envelopeSubtitle: 'Ein Brief voller Wärme und guter Wünsche fürs neue Jahr',
      openBtn: 'Öffnen',
      tapNote: 'Klicke auf das Siegel, um die Karte zu öffnen',
      badge: 'Silvester 2026 · 2027',
      countdownArrived: '✨ 2027 ist in Deutschland da!',
      countdownPrefix: 'Bis 2027 in Deutschland: ',
      hourShort: 'Std.',
      dayForms: ['Tag', 'Tage', 'Tage'],
      durationLocale: 'de-DE',
      greetingSub: 'Guten Rutsch ins neue Jahr!',
      greetingPrefix: 'Frohes Neues Jahr 2027,',
      recipientVocative: 'Elena!',
      bodyP1:
        'Möge das Jahr 2027 dir viel warmes Licht, gemütliche Winterabende, sonnige Spaziergänge und viele Gründe für ein echtes Lächeln bringen.',
      bodyP2:
        'Ich wünsche dir leichte Wege, Inspiration, schöne Reisen, innere Ruhe und Menschen an deiner Seite, mit denen sich alles leicht und gut anfühlt. Spüre auch aus der Ferne immer, wie sehr du geschätzt wirst!',
      sigLine1: 'Mit viel Wärme, den besten Gedanken',
      sigLine2: 'und Freude auf deinen schönen neuen Anfang',
      charmsHeading: 'Vier Glücksbringer zu Silvester — wähle deinen',
      charmKleeblattLabel: 'Glück',
      charmHufeisenLabel: 'Geborgenheit',
      charmSchweinLabel: 'Fülle',
      charmPilzLabel: 'Wunder',
      charmPrompt: 'Klicke auf einen Glücksbringer, um einen kleinen Wunsch für 2027 zu öffnen.',
      charmWishes: {
        kleeblatt:
          'Kleeblatt: Möge dir 2027 sanft glückliche Zufälle, stimmige Entscheidungen und herzliche Begegnungen auf jedem Schritt schenken.',
        hufeisen:
          'Hufeisen: Möge in deinem Leben immer Platz für Gemütlichkeit, Ruhe, duftenden Tee und fröhliches Lachen sein.',
        schwein:
          'Glücksschwein: Möge sich alles, was du dir vornimmst, großzügig erfüllen — von mutigen Ideen bis zu lang ersehnten Reisen.',
        pilz:
          'Fliegenpilz: Möge dich das neue Jahr oft mit kleinen Wundern, guten Nachrichten und sonniger Leichtigkeit überraschen!'
      },
      fireworksBtn: 'Feuerwerk starten',
      wishBtn: 'Etwas wünschen',
      wishLabel: 'Schreib deinen Wunsch für 2027 auf (er bleibt nur bei dir und steigt als Laterne in den Himmel):',
      wishPlaceholder: 'Zum Beispiel: mehr Reisen und Wärme…',
      wishSubmit: 'Steigen lassen',
      wishStatus: '✨ Dein Wunsch fliegt nun als Laterne in den Winterhimmel. Möge er 2027 in Erfüllung gehen!',
      footerHint: 'Übrigens: Du kannst auch direkt in den Nachthimmel hinter der Karte tippen ✨',
      closeBtn: 'Umschlag schließen'
    },
    en: {
      htmlLang: 'en',
      title: 'Happy New Year 2027, Elena! · Frohes Neues Jahr',
      metaDescription: 'Interactive New Year 2027 greeting card for Elena.',
      controlsAria: 'Card controls',
      envelopeAria: 'Sealed festive envelope for Elena',
      cardAria: 'New Year card for Elena',
      charmsAria: 'German lucky charms Glücksbringer',
      motionPause: 'Pause',
      motionPlay: 'Animation',
      motionPauseAria: 'Pause animation',
      motionPlayAria: 'Resume animation',
      soundOff: 'Sound',
      soundOn: 'Sound on',
      soundOffAria: 'Turn on festive melody',
      soundOnAria: 'Turn off festive melody',
      envelopeKicker: 'Silvester · Germany',
      envelopeTitle: 'For Elena',
      envelopeSubtitle: 'A letter filled with warmth and New Year wishes',
      openBtn: 'Open',
      tapNote: 'Tap the wax seal to open the card',
      badge: 'Frohes Neues Jahr',
      countdownArrived: '✨ 2027 has arrived in Germany!',
      countdownPrefix: 'Until 2027 in Germany: ',
      hourShort: 'h',
      dayForms: ['day', 'days', 'days'],
      durationLocale: 'en-GB',
      greetingSub: 'Guten Rutsch ins neue Jahr!',
      greetingPrefix: 'Happy New Year 2027,',
      recipientVocative: 'Elena!',
      bodyP1:
        'May 2027 fill your days with warm light, cozy winter evenings, sunny walks, and endless reasons for a genuine smile.',
      bodyP2:
        'Wishing you gentle roads, inspiration, memorable travels, peace of mind, and wonderful people by your side who make everything feel easy and bright. Even from afar, may you always feel how truly cherished you are!',
      sigLine1: 'With warmth, the kindest thoughts,',
      sigLine2: 'and excitement for your bright new beginning',
      charmsHeading: 'Four German lucky charms — choose yours',
      charmKleeblattLabel: 'Luck',
      charmHufeisenLabel: 'Warmth',
      charmSchweinLabel: 'Prosperity',
      charmPilzLabel: 'Wonders',
      charmPrompt: 'Tap any charm to reveal a little wish for 2027.',
      charmWishes: {
        kleeblatt:
          'Kleeblatt (clover): May 2027 softly bring lucky coincidences, clear choices, and kind people at every turn.',
        hufeisen:
          'Hufeisen (horseshoe): May your days always hold space for coziness, calm, fragrant tea, and effortless laughter.',
        schwein:
          'Glücksschwein (lucky pig): May everything you dream of unfold generously — from bold projects to long-awaited journeys.',
        pilz:
          'Fliegenpilz (lucky mushroom): May the year surprise you often with small wonders, good news, and bright sunshine!'
      },
      fireworksBtn: 'Launch fireworks',
      wishBtn: 'Make a wish',
      wishLabel: 'Write a wish for 2027 (it stays private with you and floats up as a lantern):',
      wishPlaceholder: 'For example: more travel and warmth…',
      wishSubmit: 'Release',
      wishStatus: '✨ Your wish is now drifting up into the winter sky. May it come true in 2027!',
      footerHint: 'Tip: You can also click anywhere on the night sky behind the card for fireworks ✨',
      closeBtn: 'Close envelope'
    }
  };

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang')?.toLowerCase();
    if (paramLang && SUPPORTED_LANGS.includes(paramLang)) {
      return paramLang;
    }

    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }

    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
    for (const locale of candidates) {
      const lower = locale.toLowerCase();
      if (lower.startsWith('uk')) return 'uk';
      if (lower.startsWith('de')) return 'de';
      if (lower.startsWith('ru')) return 'ru';
      if (lower.startsWith('en')) return 'en';
    }
    return 'ru';
  }

  let currentLang = detectInitialLang();
  let activeCharmKey = null;
  let wishSubmitted = false;

  /* ---------- DOM References ---------- */
  const body = document.body;
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');

  const topControls = document.querySelector('.top-controls');
  const langButtons = [...document.querySelectorAll('.lang-btn')];
  const metaDesc = document.querySelector('meta[name="description"]');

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
    const t = I18N[currentLang];
    body.classList.toggle('motion-paused', motionPaused);
    if (motionPaused) {
      motionLabel.textContent = t.motionPlay;
      motionToggle.setAttribute('aria-label', t.motionPlayAria);
    } else {
      motionLabel.textContent = t.motionPause;
      motionToggle.setAttribute('aria-label', t.motionPauseAria);
    }
  }

  function applySoundUI() {
    const t = I18N[currentLang];
    soundToggle.classList.toggle('is-playing', soundEnabled);
    if (soundEnabled) {
      soundLabel.textContent = t.soundOn;
      soundToggle.setAttribute('aria-label', t.soundOnAria);
    } else {
      soundLabel.textContent = t.soundOff;
      soundToggle.setAttribute('aria-label', t.soundOffAria);
    }
  }

  function applyLanguage(lang, persist = false) {
    if (!I18N[lang]) return;
    currentLang = lang;
    const t = I18N[lang];

    document.documentElement.lang = t.htmlLang;
    document.title = t.title;
    if (metaDesc) metaDesc.setAttribute('content', t.metaDescription);
    if (topControls) topControls.setAttribute('aria-label', t.controlsAria);
    if (envelopeView) envelopeView.setAttribute('aria-label', t.envelopeAria);
    if (cardView) cardView.setAttribute('aria-label', t.cardAria);
    if (charmsGrid) charmsGrid.setAttribute('aria-label', t.charmsAria);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (typeof t[key] === 'string') {
        el.textContent = t[key];
      }
    });

    if (wishInput) wishInput.placeholder = t.wishPlaceholder;
    if (activeCharmKey && t.charmWishes[activeCharmKey]) {
      charmWishBox.textContent = t.charmWishes[activeCharmKey];
    }
    if (wishSubmitted) {
      wishStatus.textContent = t.wishStatus;
    }

    langButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });

    applyMotionUI();
    applySoundUI();
    updateBerlinCountdown();

    if (persist) {
      try {
        localStorage.setItem(STORAGE_LANG_KEY, lang);
      } catch {
        // Ignore storage access errors
      }
    }
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.lang, true);
    });
  });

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
  let masterGain = null;
  let soundEnabled = false;
  let melodyTimer = null;
  let melodyStep = 0;

  // Cozy music-box melody (notes + beat durations in ms)
  // Gentle winter bell motif inspired by classic holiday chimes
  const MELODY = [
    [659.25, 420], [659.25, 420], [659.25, 760],
    [659.25, 420], [659.25, 420], [659.25, 760],
    [659.25, 420], [783.99, 420], [523.25, 560], [587.33, 280], [659.25, 920],
    [698.46, 420], [698.46, 420], [698.46, 560], [698.46, 280],
    [698.46, 420], [659.25, 420], [659.25, 420], [659.25, 220], [659.25, 220],
    [783.99, 420], [783.99, 420], [698.46, 420], [587.33, 420], [523.25, 1080]
  ];

  async function ensureAudio() {
    if (!audioCtx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;
      audioCtx = new AudioCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.72;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      try {
        await audioCtx.resume();
      } catch {
        return false;
      }
    }
    return audioCtx.state === 'running';
  }

  function playChime(freq, duration = 1.1, volume = 0.16) {
    if (!soundEnabled || !audioCtx || !masterGain || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const sparkle = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    const overGain = audioCtx.createGain();
    const sparkleGain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    sparkle.type = 'sine';
    sparkle.frequency.setValueAtTime(freq * 3, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.018);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overGain.gain.setValueAtTime(0.24, now);
    sparkleGain.gain.setValueAtTime(0.07, now);

    osc.connect(noteGain);
    overtone.connect(overGain);
    overGain.connect(noteGain);
    sparkle.connect(sparkleGain);
    sparkleGain.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now);
    overtone.start(now);
    sparkle.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
    sparkle.stop(now + duration + 0.05);
  }

  function scheduleNextNote() {
    if (!soundEnabled) return;
    const [freq, stepMs] = MELODY[melodyStep % MELODY.length];
    playChime(freq, Math.max(0.95, stepMs / 650), 0.15);
    // Soft warm bass harmony on phrase starts
    if (melodyStep % MELODY.length === 0 || melodyStep % MELODY.length === 6) {
      playChime(freq / 2, 1.8, 0.07);
    }
    melodyStep += 1;
    melodyTimer = setTimeout(scheduleNextNote, stepMs);
  }

  async function startMelody() {
    stopMelody();
    melodyStep = 0;
    const ready = await ensureAudio();
    if (!ready || !soundEnabled) return;
    scheduleNextNote();
  }

  function stopMelody() {
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
  }

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    applySoundUI();
    if (soundEnabled) {
      startMelody();
    } else {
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
      playChime(587 + Math.random() * 340, 0.55, 0.06);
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
  function formatDays(value, t) {
    if (currentLang === 'de') {
      return `${value} ${value === 1 ? t.dayForms[0] : t.dayForms[1]}`;
    }
    if (currentLang === 'en') {
      return `${value} ${value === 1 ? t.dayForms[0] : t.dayForms[1]}`;
    }
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return `${value} ${t.dayForms[0]}`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${value} ${t.dayForms[1]}`;
    return `${value} ${t.dayForms[2]}`;
  }

  function updateBerlinCountdown() {
    if (!countdownEl) return;
    const t = I18N[currentLang];

    // Prefer native Temporal API when supported
    if (typeof globalThis.Temporal !== 'undefined') {
      try {
        const now = Temporal.Now.zonedDateTimeISO(BERLIN_TZ);
        const target = Temporal.PlainDate.from(`${TARGET_YEAR}-01-01`)
          .toPlainDateTime('00:00:00')
          .toZonedDateTime(BERLIN_TZ);
        const remaining = now.until(target, { largestUnit: 'day', smallestUnit: 'second' });

        if (remaining.sign <= 0) {
          countdownEl.textContent = t.countdownArrived;
          return;
        }

        if (remaining.days > 0) {
          countdownEl.textContent = `${t.countdownPrefix}${formatDays(remaining.days, t)} ${remaining.hours} ${t.hourShort}`;
          return;
        }

        const formatted = remaining.toLocaleString(t.durationLocale, { style: 'short' });
        countdownEl.textContent = `${t.countdownPrefix}${formatted}`;
        return;
      } catch {
        // Fall through to Intl/UTC fallback
      }
    }

    // Reliable zero-dependency fallback for exact CET target (01.01.2027 00:00 Europe/Berlin)
    const diffMs = TARGET_UTC_MS - Date.now();
    if (diffMs <= 0) {
      countdownEl.textContent = t.countdownArrived;
      return;
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      countdownEl.textContent = `${t.countdownPrefix}${formatDays(days, t)} ${hours} ${t.hourShort}`;
    } else {
      const pad = (n) => String(n).padStart(2, '0');
      countdownEl.textContent = `${t.countdownPrefix}${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
  }

  applyLanguage(currentLang, false);
  setInterval(updateBerlinCountdown, 1000);

  /* ---------- Envelope Open / Close ---------- */
  openCardBtn.addEventListener('click', async () => {
    openCardBtn.setAttribute('aria-expanded', 'true');
    if (soundEnabled) {
      ensureAudio().then((ready) => {
        if (!ready) return;
        playChime(523.25, 0.85, 0.1);
        setTimeout(() => playChime(659.25, 0.95, 0.1), 120);
        setTimeout(() => playChime(783.99, 1.25, 0.11), 240);
      });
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
        activeCharmKey = key;
        charmButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === btn)));
        charmWishBox.textContent = I18N[currentLang].charmWishes[key] || '';
        charmWishBox.classList.add('has-wish');

        if (soundEnabled) {
          playChime(659.25 + Math.random() * 240, 0.75, 0.095);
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
      playChime(783.99, 1.15, 0.1);
      setTimeout(() => playChime(1046.5, 1.45, 0.11), 160);
    }

    wishInput.value = '';
    wishToggleBtn.setAttribute('aria-expanded', 'false');
    await hideElement(wishPanel);
    wishSubmitted = true;
    wishStatus.textContent = I18N[currentLang].wishStatus;
    wishStatus.hidden = false;
  });
})();
