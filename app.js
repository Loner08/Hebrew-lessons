(() => {
  'use strict';

  const ROUND_LENGTH = 10;
  const MARATHON_BEST_KEY = 'hebrew.marathon.best';

  const LETTERS = [
    { id: 'alef', glyph: 'א', nameRu: 'алеф', translit: 'alef' },
    { id: 'bet', glyph: 'ב', nameRu: 'бет', translit: 'bet' },
    { id: 'gimel', glyph: 'ג', nameRu: 'гимель', translit: 'gimel' },
    { id: 'dalet', glyph: 'ד', nameRu: 'далет', translit: 'dalet' },
    { id: 'he', glyph: 'ה', nameRu: 'хе', translit: 'he' },
    { id: 'vav', glyph: 'ו', nameRu: 'вав', translit: 'vav' },
    { id: 'zayin', glyph: 'ז', nameRu: 'заин', translit: 'zayin' },
    { id: 'het', glyph: 'ח', nameRu: 'хет', translit: 'het' },
    { id: 'tet', glyph: 'ט', nameRu: 'тет', translit: 'tet' },
    { id: 'yod', glyph: 'י', nameRu: 'йод', translit: 'yod' },
    { id: 'kaf', glyph: 'כ', nameRu: 'каф', translit: 'kaf' },
    { id: 'kaf-sofit', glyph: 'ך', nameRu: 'каф софит', translit: 'kaf sofit', final: true },
    { id: 'lamed', glyph: 'ל', nameRu: 'ламед', translit: 'lamed' },
    { id: 'mem', glyph: 'מ', nameRu: 'мем', translit: 'mem' },
    { id: 'mem-sofit', glyph: 'ם', nameRu: 'мем софит', translit: 'mem sofit', final: true },
    { id: 'nun', glyph: 'נ', nameRu: 'нун', translit: 'nun' },
    { id: 'nun-sofit', glyph: 'ן', nameRu: 'нун софит', translit: 'nun sofit', final: true },
    { id: 'samekh', glyph: 'ס', nameRu: 'самех', translit: 'samekh' },
    { id: 'ayin', glyph: 'ע', nameRu: 'аин', translit: 'ayin' },
    { id: 'pe', glyph: 'פ', nameRu: 'пе', translit: 'pe' },
    { id: 'pe-sofit', glyph: 'ף', nameRu: 'пе софит', translit: 'pe sofit', final: true },
    { id: 'tsadi', glyph: 'צ', nameRu: 'цади', translit: 'tsadi' },
    { id: 'tsadi-sofit', glyph: 'ץ', nameRu: 'цади софит', translit: 'tsadi sofit', final: true },
    { id: 'qof', glyph: 'ק', nameRu: 'коф', translit: 'qof' },
    { id: 'resh', glyph: 'ר', nameRu: 'реш', translit: 'resh' },
    { id: 'shin', glyph: 'ש', nameRu: 'шин', translit: 'shin' },
    { id: 'tav', glyph: 'ת', nameRu: 'тав', translit: 'tav' }
  ];

  const BASE_LETTERS = LETTERS.filter((letter) => !letter.final);
  const ALL_GLYPHS = LETTERS.map((letter) => letter.glyph).join('');

  const SCRIPT = {
    print: {
      family: 'HebrewPrinted',
      weight: 700,
      fontSpec: '700 64px "HebrewPrinted"',
      tab: 'Печатные',
      adjective: 'Печатная'
    },
    cursive: {
      family: 'HebrewCursive',
      weight: 400,
      fontSpec: '400 64px "HebrewCursive"',
      tab: 'Прописные',
      adjective: 'Прописная'
    }
  };

  const ICONS = {
    chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>'
  };

  const viewEl = document.getElementById('view');
  const topbarEl = document.getElementById('topbar');
  const topbarTitleEl = document.getElementById('topbarTitle');
  const backBtn = document.getElementById('backBtn');

  let cleanups = [];

  function addCleanup(fn) {
    cleanups.push(fn);
  }

  function runCleanups() {
    cleanups.forEach((fn) => {
      try {
        fn();
      } catch (error) {
        /* noop */
      }
    });
    cleanups = [];
  }

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function storageGet(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      /* noop */
    }
  }

  function formatTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  function vibrate(ms) {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch (error) {
        /* noop */
      }
    }
  }

  function setTopbar(title, backHref) {
    if (!title) {
      topbarEl.classList.add('is-hidden');
      topbarTitleEl.textContent = '';
      backBtn.onclick = null;
      return;
    }
    topbarEl.classList.remove('is-hidden');
    topbarTitleEl.textContent = title;
    backBtn.onclick = () => {
      location.hash = backHref;
    };
  }

  /* Home */

  function renderHome() {
    setTopbar(null);
    viewEl.innerHTML = `
      <section class="home">
        <div>
          <span class="hero-badge">27 букв · 4 раздела</span>
          <h1>Иврит</h1>
          <p class="home-lead">Печатные и прописные буквы, сборка алфавита и проверка знаний — в одном приложении для телефона.</p>
        </div>
        <nav class="mode-grid" aria-label="Разделы">
          <a class="mode-card mode-card--print" href="#/learn/print">
            <span class="mode-icon script-print" lang="he" dir="rtl" aria-hidden="true">א</span>
            <span class="mode-info">
              <span class="mode-title">Печатные</span>
              <span class="mode-desc">Карточки и прописи печатных букв</span>
            </span>
            <span class="mode-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
          </a>
          <a class="mode-card mode-card--cursive" href="#/learn/cursive">
            <span class="mode-icon script-cursive" lang="he" dir="rtl" aria-hidden="true">א</span>
            <span class="mode-info">
              <span class="mode-title">Прописные</span>
              <span class="mode-desc">Карточки и прописи прописных букв</span>
            </span>
            <span class="mode-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
          </a>
          <a class="mode-card mode-card--alphabet" href="#/alphabet">
            <span class="mode-icon" aria-hidden="true">
              <span class="icon-pair"><span class="script-print">א</span><span class="script-cursive">ב</span></span>
            </span>
            <span class="mode-info">
              <span class="mode-title">Алфавит</span>
              <span class="mode-desc">Соберите буквы по порядку</span>
            </span>
            <span class="mode-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
          </a>
          <a class="mode-card mode-card--marathon" href="#/marathon">
            <span class="mode-icon mode-icon--question" aria-hidden="true">?</span>
            <span class="mode-info">
              <span class="mode-title">Марафон</span>
              <span class="mode-desc">Проверка знаний в случайных вопросах</span>
            </span>
            <span class="mode-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
          </a>
        </nav>
        <p class="home-footnote">22 основные буквы и 5 конечных форм. Лучшие результаты сохраняются на устройстве.</p>
      </section>
    `;
  }

  /* Learn: cards and tracing */

  function renderLearn(script, mode) {
    setTopbar(`${SCRIPT[script].tab} буквы`, '#/home');
    viewEl.innerHTML = `
      <section class="learn-view">
        <div class="segmented" role="tablist" aria-label="Режим обучения">
          <a class="seg-btn ${mode === 'cards' ? 'is-active' : ''}" href="#/learn/${script}/cards" role="tab" aria-selected="${mode === 'cards'}">Карточки</a>
          <a class="seg-btn ${mode === 'trace' ? 'is-active' : ''}" href="#/learn/${script}/trace" role="tab" aria-selected="${mode === 'trace'}">Прописи</a>
        </div>
        <div id="learnBody" class="learn-body"></div>
      </section>
    `;
    const body = document.getElementById('learnBody');
    if (mode === 'trace') {
      mountTrace(script, body);
    } else {
      mountFlashcards(script, body);
    }
  }

  function mountFlashcards(script, root) {
    let order = LETTERS.slice();
    let index = 0;
    let flipped = false;
    let shuffled = false;
    let suppressFlip = false;

    root.innerHTML = `
      <div class="study-toolbar">
        <span class="counter" id="cardCounter"></span>
        <button class="chip-btn" id="shuffleBtn" type="button">Перемешать</button>
      </div>
      <div class="progress" aria-hidden="true"><span id="cardProgress"></span></div>
      <div class="flashcard-wrap" id="flashcardWrap">
        <button class="flashcard" id="flashcard" type="button" aria-label="Перевернуть карточку" aria-pressed="false">
          <span class="flashcard-inner">
            <span class="flashcard-face flashcard-front">
              <span class="big-letter script-${script}" lang="he" dir="rtl" id="cardGlyph"></span>
              <span class="card-hint">Нажмите, чтобы увидеть название</span>
            </span>
            <span class="flashcard-face flashcard-back">
              <span class="card-name" id="cardName"></span>
              <span class="card-translit" id="cardTranslit"></span>
              <span class="card-hint">Нажмите, чтобы вернуться к букве</span>
            </span>
          </span>
        </button>
      </div>
      <div class="nav-row">
        <button class="nav-btn" id="prevBtn" type="button" aria-label="Предыдущая буква">${ICONS.chevronLeft}<span>Назад</span></button>
        <button class="nav-btn nav-btn--primary" id="nextBtn" type="button" aria-label="Следующая буква"><span>Далее</span>${ICONS.chevronRight}</button>
      </div>
    `;

    const card = root.querySelector('#flashcard');
    const glyphEl = root.querySelector('#cardGlyph');
    const nameEl = root.querySelector('#cardName');
    const translitEl = root.querySelector('#cardTranslit');
    const counterEl = root.querySelector('#cardCounter');
    const progressEl = root.querySelector('#cardProgress');
    const prevBtn = root.querySelector('#prevBtn');
    const nextBtn = root.querySelector('#nextBtn');
    const shuffleBtn = root.querySelector('#shuffleBtn');
    const wrap = root.querySelector('#flashcardWrap');

    function updateCard(resetFlip = true) {
      const letter = order[index];
      if (resetFlip && flipped) {
        flipped = false;
        card.classList.remove('is-flipped');
        card.setAttribute('aria-pressed', 'false');
      }
      glyphEl.textContent = letter.glyph;
      nameEl.textContent = letter.nameRu;
      translitEl.textContent = letter.translit;
      counterEl.textContent = `Буква ${index + 1} из ${order.length}`;
      progressEl.style.width = `${((index + 1) / order.length) * 100}%`;
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === order.length - 1;
    }

    card.addEventListener('click', () => {
      if (suppressFlip) {
        suppressFlip = false;
        return;
      }
      flipped = !flipped;
      card.classList.toggle('is-flipped', flipped);
      card.setAttribute('aria-pressed', String(flipped));
    });

    prevBtn.addEventListener('click', () => {
      if (index > 0) {
        index -= 1;
        updateCard();
      }
    });

    nextBtn.addEventListener('click', () => {
      if (index < order.length - 1) {
        index += 1;
        updateCard();
      }
    });

    shuffleBtn.addEventListener('click', () => {
      shuffled = !shuffled;
      order = shuffled ? shuffle(LETTERS) : LETTERS.slice();
      shuffleBtn.textContent = shuffled ? 'По порядку' : 'Перемешать';
      index = 0;
      updateCard();
    });

    let touchStartX = null;
    let touchStartY = null;

    wrap.addEventListener('touchstart', (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    wrap.addEventListener('touchend', (event) => {
      if (touchStartX === null) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      suppressFlip = true;
      setTimeout(() => {
        suppressFlip = false;
      }, 350);
      if (dx < 0 && index < order.length - 1) {
        index += 1;
        updateCard();
      } else if (dx > 0 && index > 0) {
        index -= 1;
        updateCard();
      }
    }, { passive: true });

    updateCard(false);
  }

  function mountTrace(script, root) {
    let index = 0;
    let strokes = [];
    let guideVisible = true;
    let activePointer = null;
    let lastPoint = null;
    let cssSize = 0;
    let dpr = 1;

    root.innerHTML = `
      <div class="study-toolbar">
        <span class="counter" id="traceCounter"></span>
      </div>
      <div class="progress" aria-hidden="true"><span id="traceProgress"></span></div>
      <div class="trace-card">
        <canvas id="traceCanvas" class="trace-canvas" aria-label="Прописи: обведите букву пальцем"></canvas>
        <div class="trace-caption">
          <span class="trace-name" id="traceName"></span>
          <span class="trace-translit" id="traceTranslit"></span>
        </div>
      </div>
      <div class="trace-actions">
        <button class="chip-btn" id="guideBtn" type="button" aria-pressed="true">Образец: вкл</button>
        <button class="chip-btn" id="clearBtn" type="button">Очистить</button>
      </div>
      <div class="nav-row">
        <button class="nav-btn" id="tracePrev" type="button" aria-label="Предыдущая буква">${ICONS.chevronLeft}<span>Назад</span></button>
        <button class="nav-btn nav-btn--primary" id="traceNext" type="button" aria-label="Следующая буква"><span>Далее</span>${ICONS.chevronRight}</button>
      </div>
    `;

    const canvas = root.querySelector('#traceCanvas');
    const ctx = canvas.getContext('2d');
    const counterEl = root.querySelector('#traceCounter');
    const progressEl = root.querySelector('#traceProgress');
    const nameEl = root.querySelector('#traceName');
    const translitEl = root.querySelector('#traceTranslit');
    const guideBtn = root.querySelector('#guideBtn');
    const clearBtn = root.querySelector('#clearBtn');
    const prevBtn = root.querySelector('#tracePrev');
    const nextBtn = root.querySelector('#traceNext');

    const TRACE_COLOR = '#3454d1';

    function strokeWidth() {
      return Math.max(7, cssSize * 0.042);
    }

    function drawGuide() {
      const letter = LETTERS[index];
      const cfg = SCRIPT[script];
      const fontSize = cssSize * (script === 'cursive' ? 0.58 : 0.62);
      const offsetY = script === 'cursive' ? cssSize * 0.01 : 0;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${cfg.weight} ${fontSize}px "${cfg.family}"`;
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1.5, cssSize * 0.006);
      ctx.strokeStyle = '#b9c7e4';
      ctx.fillStyle = '#dbe4f4';
      ctx.strokeText(letter.glyph, cssSize / 2, cssSize / 2 + offsetY);
      ctx.fillText(letter.glyph, cssSize / 2, cssSize / 2 + offsetY);
      ctx.restore();
    }

    function drawStrokes() {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = TRACE_COLOR;
      ctx.fillStyle = TRACE_COLOR;
      ctx.lineWidth = strokeWidth();
      strokes.forEach((stroke) => {
        if (!stroke.length) return;
        if (stroke.length === 1) {
          const point = stroke[0];
          ctx.beginPath();
          ctx.arc(point.x * cssSize, point.y * cssSize, strokeWidth() / 2, 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        ctx.beginPath();
        ctx.moveTo(stroke[0].x * cssSize, stroke[0].y * cssSize);
        for (let i = 1; i < stroke.length; i += 1) {
          ctx.lineTo(stroke[i].x * cssSize, stroke[i].y * cssSize);
        }
        ctx.stroke();
      });
    }

    function redraw() {
      if (!cssSize) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssSize, cssSize);
      if (guideVisible) drawGuide();
      drawStrokes();
    }

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      const size = Math.round(rect.width);
      if (!size) return;
      cssSize = size;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      redraw();
    }

    function updateLetter() {
      const letter = LETTERS[index];
      counterEl.textContent = `Буква ${index + 1} из ${LETTERS.length}`;
      progressEl.style.width = `${((index + 1) / LETTERS.length) * 100}%`;
      nameEl.textContent = letter.nameRu;
      translitEl.textContent = letter.translit;
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === LETTERS.length - 1;
      strokes = [];
      redraw();
    }

    function pointFromEvent(event) {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      return {
        x: Math.min(1, Math.max(0, x)),
        y: Math.min(1, Math.max(0, y))
      };
    }

    canvas.addEventListener('pointerdown', (event) => {
      if (activePointer !== null) return;
      event.preventDefault();
      activePointer = event.pointerId;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (error) {
        /* noop */
      }
      const point = pointFromEvent(event);
      strokes.push([point]);
      lastPoint = point;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.beginPath();
      ctx.arc(point.x * cssSize, point.y * cssSize, strokeWidth() / 2, 0, Math.PI * 2);
      ctx.fillStyle = TRACE_COLOR;
      ctx.fill();
    });

    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerId !== activePointer) return;
      event.preventDefault();
      const point = pointFromEvent(event);
      if (!lastPoint) lastPoint = point;
      const stroke = strokes[strokes.length - 1];
      if (!stroke) return;
      stroke.push(point);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = TRACE_COLOR;
      ctx.lineWidth = strokeWidth();
      ctx.beginPath();
      ctx.moveTo(lastPoint.x * cssSize, lastPoint.y * cssSize);
      ctx.lineTo(point.x * cssSize, point.y * cssSize);
      ctx.stroke();
      lastPoint = point;
    });

    function endStroke(event) {
      if (event.pointerId !== activePointer) return;
      activePointer = null;
      lastPoint = null;
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch (error) {
        /* noop */
      }
    }

    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    guideBtn.addEventListener('click', () => {
      guideVisible = !guideVisible;
      guideBtn.setAttribute('aria-pressed', String(guideVisible));
      guideBtn.textContent = guideVisible ? 'Образец: вкл' : 'Образец: выкл';
      redraw();
    });

    clearBtn.addEventListener('click', () => {
      strokes = [];
      redraw();
    });

    prevBtn.addEventListener('click', () => {
      if (index > 0) {
        index -= 1;
        updateLetter();
      }
    });

    nextBtn.addEventListener('click', () => {
      if (index < LETTERS.length - 1) {
        index += 1;
        updateLetter();
      }
    });

    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => resizeCanvas());
      observer.observe(canvas);
      addCleanup(() => observer.disconnect());
    } else {
      window.addEventListener('resize', resizeCanvas);
      addCleanup(() => window.removeEventListener('resize', resizeCanvas));
    }

    if (document.fonts && document.fonts.load) {
      document.fonts.load(SCRIPT[script].fontSpec, ALL_GLYPHS)
        .then(() => {
          if (canvas.isConnected) redraw();
        })
        .catch(() => {
          /* noop */
        });
    }

    updateLetter();
    resizeCanvas();
    requestAnimationFrame(() => {
      if (canvas.isConnected) resizeCanvas();
    });
  }

  /* Alphabet game */

  function renderAlphabet() {
    setTopbar('Алфавит', '#/home');

    let mode = 'print';
    let nextIndex = 0;
    let errors = 0;
    let startTime = 0;
    let elapsedMs = 0;
    let timerId = null;
    let finished = false;
    let order = [];

    viewEl.innerHTML = `
      <section class="alphabet-view">
        <div class="segmented segmented--3" role="group" aria-label="Вид букв">
          <button class="seg-btn is-active" type="button" data-mode="print" aria-pressed="true">Печатные</button>
          <button class="seg-btn" type="button" data-mode="cursive" aria-pressed="false">Прописные</button>
          <button class="seg-btn" type="button" data-mode="mixed" aria-pressed="false">Комбинированный</button>
        </div>
        <p class="lead">Нажимайте буквы в алфавитном порядке — от первой до последней.</p>
        <div class="game-stats">
          <div class="stat"><span class="stat-label">Собрано</span><span class="stat-value" id="alphaProgressText">0 / 22</span></div>
          <div class="stat"><span class="stat-label">Ошибки</span><span class="stat-value" id="alphaErrors">0</span></div>
          <div class="stat"><span class="stat-label">Время</span><span class="stat-value" id="alphaTime">0:00</span></div>
        </div>
        <div class="progress" aria-hidden="true"><span id="alphaBar"></span></div>
        <div class="alpha-grid" id="alphaGrid"></div>
        <div class="alpha-footer">
          <button class="btn btn--secondary btn--wide" id="alphaRestart" type="button">Начать заново</button>
        </div>
        <div class="result-overlay" id="alphaResult" hidden>
          <div class="result-card" role="dialog" aria-modal="true" aria-labelledby="alphaResultTitle">
            <span class="result-badge">Готово</span>
            <h2 id="alphaResultTitle">Алфавит собран!</h2>
            <p class="result-sub" id="alphaResultSub"></p>
            <div class="result-stats">
              <div><span>Время</span><strong id="alphaResultTime">0:00</strong></div>
              <div><span>Ошибки</span><strong id="alphaResultErrors">0</strong></div>
            </div>
            <p class="best-line" id="alphaBest"></p>
            <div class="result-actions">
              <button class="btn btn--primary" id="alphaAgain" type="button">Ещё раз</button>
              <a class="btn btn--ghost" href="#/home">На главную</a>
            </div>
          </div>
        </div>
      </section>
    `;

    const grid = viewEl.querySelector('#alphaGrid');
    const progressTextEl = viewEl.querySelector('#alphaProgressText');
    const errorsEl = viewEl.querySelector('#alphaErrors');
    const timeEl = viewEl.querySelector('#alphaTime');
    const barEl = viewEl.querySelector('#alphaBar');
    const resultOverlay = viewEl.querySelector('#alphaResult');
    const modeButtons = Array.from(viewEl.querySelectorAll('.seg-btn[data-mode]'));

    function stopTimer() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    addCleanup(stopTimer);

    function updateTimerText() {
      const current = startTime ? Date.now() - startTime : elapsedMs;
      timeEl.textContent = formatTime(current);
    }

    function startTimer() {
      if (startTime || finished) return;
      startTime = Date.now();
      timerId = setInterval(updateTimerText, 250);
    }

    function updateStats() {
      progressTextEl.textContent = `${nextIndex} / ${BASE_LETTERS.length}`;
      barEl.style.width = `${(nextIndex / BASE_LETTERS.length) * 100}%`;
    }

    function startRound() {
      stopTimer();
      finished = false;
      nextIndex = 0;
      errors = 0;
      startTime = 0;
      elapsedMs = 0;
      resultOverlay.hidden = true;
      order = shuffle(BASE_LETTERS).map((letter) => ({
        letter,
        tileScript: mode === 'mixed' ? (Math.random() < 0.5 ? 'print' : 'cursive') : mode
      }));
      grid.innerHTML = order.map((item) => (
        `<button class="alpha-tile script-${item.tileScript}" type="button" data-id="${item.letter.id}" aria-label="${item.letter.nameRu}" lang="he" dir="rtl">${item.letter.glyph}</button>`
      )).join('');
      errorsEl.textContent = '0';
      timeEl.textContent = '0:00';
      progressTextEl.textContent = `0 / ${BASE_LETTERS.length}`;
      barEl.style.width = '0%';
    }

    function setMode(nextMode) {
      if (mode === nextMode) return;
      mode = nextMode;
      modeButtons.forEach((button) => {
        const active = button.dataset.mode === mode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      startRound();
    }

    function finishRound() {
      finished = true;
      elapsedMs = startTime ? Date.now() - startTime : 0;
      stopTimer();
      timeEl.textContent = formatTime(elapsedMs);

      const seconds = Math.floor(elapsedMs / 1000);
      const bestKey = `hebrew.alphabet.best.${mode}`;
      let best = null;
      try {
        best = JSON.parse(storageGet(bestKey, 'null'));
      } catch (error) {
        best = null;
      }
      let isBest = false;
      if (!best || seconds < best.seconds) {
        best = { seconds, errors };
        storageSet(bestKey, JSON.stringify(best));
        isBest = true;
      }

      const modeName = mode === 'print' ? 'печатные' : mode === 'cursive' ? 'прописные' : 'комбинированный';
      viewEl.querySelector('#alphaResultTitle').textContent = isBest ? 'Новый рекорд!' : 'Алфавит собран!';
      viewEl.querySelector('#alphaResultSub').textContent = `Режим: ${modeName}`;
      viewEl.querySelector('#alphaResultTime').textContent = formatTime(elapsedMs);
      viewEl.querySelector('#alphaResultErrors').textContent = String(errors);
      viewEl.querySelector('#alphaBest').innerHTML = `Лучшее время: <strong>${formatTime(best.seconds * 1000)}</strong>`;
      resultOverlay.hidden = false;
      viewEl.querySelector('#alphaAgain').focus({ preventScroll: true });
    }

    modeButtons.forEach((button) => {
      button.addEventListener('click', () => setMode(button.dataset.mode));
    });

    grid.addEventListener('click', (event) => {
      const tile = event.target.closest('.alpha-tile');
      if (!tile || tile.disabled || finished) return;
      const expected = BASE_LETTERS[nextIndex];
      if (!expected) return;
      if (tile.dataset.id === expected.id) {
        if (!startTime) startTimer();
        tile.classList.remove('wrong');
        tile.classList.add('is-done');
        tile.disabled = true;
        nextIndex += 1;
        updateStats();
        if (nextIndex === BASE_LETTERS.length) finishRound();
      } else {
        errors += 1;
        errorsEl.textContent = String(errors);
        tile.classList.remove('wrong');
        void tile.offsetWidth;
        tile.classList.add('wrong');
        setTimeout(() => tile.classList.remove('wrong'), 420);
        vibrate(35);
      }
    });

    viewEl.querySelector('#alphaRestart').addEventListener('click', startRound);
    viewEl.querySelector('#alphaAgain').addEventListener('click', startRound);

    startRound();
  }

  /* Marathon */

  function buildMarathonQuestions() {
    const types = shuffle([
      'letterToName', 'letterToName', 'letterToName', 'letterToName',
      'nameToLetter', 'nameToLetter', 'nameToLetter',
      'flashcard', 'flashcard', 'flashcard'
    ]);
    const pool = shuffle(LETTERS);
    return types.map((type, index) => {
      const letter = pool[index];
      const script = Math.random() < 0.5 ? 'print' : 'cursive';
      if (type === 'flashcard') {
        return {
          type,
          letter,
          script,
          direction: Math.random() < 0.5 ? 'letter' : 'name'
        };
      }
      const distractors = shuffle(LETTERS.filter((item) => item.id !== letter.id)).slice(0, 3);
      return {
        type,
        letter,
        script,
        options: shuffle([letter, ...distractors]),
        answerId: letter.id
      };
    });
  }

  function renderMarathon() {
    setTopbar('Марафон', '#/home');
    viewEl.innerHTML = '<section class="marathon-view" id="marathonRoot"></section>';
    const root = viewEl.querySelector('#marathonRoot');

    let questions = [];
    let questionIndex = 0;
    let correctCount = 0;
    let mistakes = [];
    let lockedUntil = 0;

    function startRound() {
      questions = buildMarathonQuestions();
      questionIndex = 0;
      correctCount = 0;
      mistakes = [];
      lockedUntil = 0;
      renderQuestion();
    }

    function renderQuestion() {
      const question = questions[questionIndex];
      if (!question) {
        renderResults();
        return;
      }

      const progressWidth = ((questionIndex + 1) / ROUND_LENGTH) * 100;
      const scriptLabel = `${SCRIPT[question.script].adjective} буква`;
      let bodyHtml = '';

      if (question.type === 'letterToName') {
        bodyHtml = `
          <div class="quiz-prompt">
            <span class="prompt-tag">${scriptLabel}</span>
            <div class="quiz-letter script-${question.script}" lang="he" dir="rtl">${question.letter.glyph}</div>
            <h2 class="quiz-question">Как называется эта буква?</h2>
          </div>
          <div class="options options--names" id="mcOptions">
            ${question.options.map((option) => `
              <button class="option option--name" type="button" data-id="${option.id}">
                <span class="option-name">${option.nameRu}</span>
                <span class="option-translit">${option.translit}</span>
              </button>
            `).join('')}
          </div>
        `;
      } else if (question.type === 'nameToLetter') {
        bodyHtml = `
          <div class="quiz-prompt">
            <span class="prompt-tag">Название буквы</span>
            <div class="quiz-name">${question.letter.nameRu}</div>
            <div class="quiz-translit">${question.letter.translit}</div>
            <h2 class="quiz-question">Выберите эту букву</h2>
          </div>
          <div class="options options--letters" id="mcOptions">
            ${question.options.map((option) => `
              <button class="option option--letter script-${question.script}" type="button" data-id="${option.id}" lang="he" dir="rtl" aria-label="${option.nameRu}">${option.glyph}</button>
            `).join('')}
          </div>
          <p class="script-note">Буквы показаны ${question.script === 'print' ? 'печатным' : 'прописным'} шрифтом</p>
        `;
      } else {
        const frontIsLetter = question.direction === 'letter';
        const frontTag = frontIsLetter ? scriptLabel : 'Название буквы';
        const frontHtml = frontIsLetter
          ? `<div class="quiz-letter script-${question.script}" lang="he" dir="rtl">${question.letter.glyph}</div><h2 class="quiz-question">Назовите букву</h2>`
          : `<div class="quiz-name">${question.letter.nameRu}</div><div class="quiz-translit">${question.letter.translit}</div><h2 class="quiz-question">Вспомните, как она выглядит</h2>`;
        bodyHtml = `
          <div class="quiz-prompt">
            <span class="prompt-tag">${frontTag}</span>
            ${frontHtml}
          </div>
          <div class="flash-answer" id="flashAnswer" hidden>
            <div class="flash-answer-letters">
              <span class="answer-letter script-print" lang="he" dir="rtl">${question.letter.glyph}</span>
              <span class="answer-letter script-cursive" lang="he" dir="rtl">${question.letter.glyph}</span>
            </div>
            <div class="flash-answer-names">
              <strong>${question.letter.nameRu}</strong>
              <span>${question.letter.translit}</span>
            </div>
          </div>
          <div class="flash-actions" id="flashActions">
            <button class="btn btn--primary btn--wide" id="revealBtn" type="button">Показать ответ</button>
          </div>
        `;
      }

      root.innerHTML = `
        <div class="quiz-top">
          <div class="quiz-meta">
            <span>Вопрос ${questionIndex + 1} из ${ROUND_LENGTH}</span>
            <span id="qScore">Верно: ${correctCount}</span>
          </div>
          <div class="progress" aria-hidden="true"><span style="width: ${progressWidth}%"></span></div>
        </div>
        <div class="quiz-card">
          ${bodyHtml}
          <div class="quiz-feedback" id="quizFeedback" hidden></div>
        </div>
      `;

      lockedUntil = Date.now() + 280;

      const optionsEl = root.querySelector('#mcOptions');
      if (optionsEl) {
        optionsEl.addEventListener('click', (event) => {
          const button = event.target.closest('.option');
          if (!button || button.disabled || Date.now() < lockedUntil) return;
          lockedUntil = Date.now() + 280;
          const isCorrect = button.dataset.id === question.answerId;
          optionsEl.querySelectorAll('.option').forEach((option) => {
            option.disabled = true;
            if (option.dataset.id === question.answerId) option.classList.add('is-correct');
          });
          if (isCorrect) {
            correctCount += 1;
          } else {
            button.classList.add('is-wrong');
            mistakes.push(question.letter);
            vibrate(35);
          }
          root.querySelector('#qScore').textContent = `Верно: ${correctCount}`;
          showFeedback(isCorrect, question);
        });
      }

      const revealBtn = root.querySelector('#revealBtn');
      if (revealBtn) {
        revealBtn.addEventListener('click', () => {
          if (Date.now() < lockedUntil) return;
          lockedUntil = Date.now() + 280;
          root.querySelector('#flashAnswer').hidden = false;
          revealBtn.hidden = true;
          const actions = root.querySelector('#flashActions');
          actions.innerHTML = `
            <button class="btn btn--danger-soft btn--wide" id="dontKnowBtn" type="button">Не знаю</button>
            <button class="btn btn--primary btn--wide" id="knowBtn" type="button">Знаю</button>
          `;
          root.querySelector('#dontKnowBtn').addEventListener('click', () => {
            if (Date.now() < lockedUntil) return;
            finishFlash(false, question);
          });
          root.querySelector('#knowBtn').addEventListener('click', () => {
            if (Date.now() < lockedUntil) return;
            finishFlash(true, question);
          });
          actions.scrollIntoView({ block: 'nearest' });
          root.querySelector('#knowBtn').focus({ preventScroll: true });
        });
      }
    }

    function showFeedback(isCorrect, question) {
      const feedback = root.querySelector('#quizFeedback');
      feedback.className = `quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`;
      feedback.hidden = false;
      const isLast = questionIndex === ROUND_LENGTH - 1;
      feedback.innerHTML = `
        <span class="feedback-text">${isCorrect ? 'Верно!' : `Правильно: <strong>${question.letter.nameRu}</strong> · ${question.letter.translit}`}</span>
        <button class="btn btn--primary" id="nextQBtn" type="button">${isLast ? 'Результаты' : 'Далее'}</button>
      `;
      const nextBtn = feedback.querySelector('#nextQBtn');
      nextBtn.addEventListener('click', () => {
        questionIndex += 1;
        if (questionIndex >= ROUND_LENGTH) {
          renderResults();
        } else {
          renderQuestion();
        }
      });
      feedback.scrollIntoView({ block: 'nearest' });
      nextBtn.focus({ preventScroll: true });
    }

    function finishFlash(knows, question) {
      if (knows) {
        correctCount += 1;
      } else {
        mistakes.push(question.letter);
        vibrate(20);
      }
      questionIndex += 1;
      if (questionIndex >= ROUND_LENGTH) {
        renderResults();
      } else {
        renderQuestion();
      }
    }

    function renderResults() {
      const percent = Math.round((correctCount / ROUND_LENGTH) * 100);
      let title = 'Стоит повторить';
      if (percent >= 90) title = 'Отличный результат!';
      else if (percent >= 70) title = 'Хорошо получилось!';
      else if (percent >= 50) title = 'Есть прогресс';

      let best = Number(storageGet(MARATHON_BEST_KEY, '0')) || 0;
      const isNewBest = correctCount > best;
      if (isNewBest) {
        best = correctCount;
        storageSet(MARATHON_BEST_KEY, String(best));
      }

      const uniqueMistakes = Array.from(new Map(mistakes.map((letter) => [letter.id, letter])).values());
      const reviewHtml = uniqueMistakes.length
        ? `
          <div class="review-block">
            <h3>Повторить</h3>
            <div class="review-list">
              ${uniqueMistakes.map((letter) => `
                <div class="review-item">
                  <span class="review-letter script-print" lang="he" dir="rtl">${letter.glyph}</span>
                  <span class="review-letter script-cursive" lang="he" dir="rtl">${letter.glyph}</span>
                  <span class="review-name">${letter.nameRu}<small>${letter.translit}</small></span>
                </div>
              `).join('')}
            </div>
          </div>
        `
        : '<p class="perfect-note">Без ошибок — все ответы верные.</p>';

      root.innerHTML = `
        <div class="result-card result-card--inline">
          <span class="result-badge">${isNewBest ? 'Новый рекорд' : 'Марафон завершён'}</span>
          <h2>${title}</h2>
          <div class="score-big"><span class="score-number">${correctCount}</span><span class="score-total">из ${ROUND_LENGTH}</span></div>
          <p class="result-sub">${percent}% правильных ответов</p>
          <p class="best-line">Лучший результат: <strong>${best} из ${ROUND_LENGTH}</strong></p>
          ${reviewHtml}
          <div class="result-actions">
            <button class="btn btn--primary" id="marathonAgain" type="button">Ещё раз</button>
            <a class="btn btn--ghost" href="#/home">На главную</a>
          </div>
        </div>
      `;

      root.querySelector('#marathonAgain').addEventListener('click', startRound);
    }

    startRound();
  }

  /* Routing */

  function parseRoute() {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    return raw.split('/').filter(Boolean);
  }

  function handleRoute() {
    runCleanups();
    const parts = parseRoute();
    window.scrollTo(0, 0);

    if (parts.length === 0 || parts[0] === 'home') {
      renderHome();
      return;
    }
    if (parts[0] === 'learn' && (parts[1] === 'print' || parts[1] === 'cursive')) {
      renderLearn(parts[1], parts[2] === 'trace' ? 'trace' : 'cards');
      return;
    }
    if (parts[0] === 'alphabet') {
      renderAlphabet();
      return;
    }
    if (parts[0] === 'marathon') {
      renderMarathon();
      return;
    }

    history.replaceState(null, '', '#/home');
    renderHome();
  }

  function init() {
    if (!location.hash || location.hash === '#' || location.hash === '#/') {
      history.replaceState(null, '', '#/home');
    }
    handleRoute();
  }

  window.addEventListener('hashchange', handleRoute);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
