/* ============================================================
   MAP4C TVM Solver — Animation Engine
   Each demo page sets window.DEMO_CONFIG before this loads.

   DEMO_CONFIG schema:
   {
     fields: { N, I, PV, PMT, FV }    // string values; omit or "" for unfilled
     bottom: { PY: "12", CY: "12", mode: "END" }   // final state of bottom bar
     answer: { value: number, label: "FV", note: "html" }
     steps: [
       { title, why, target, value }
       target ∈ "N","I","PV","PMT","FV"  (type into field)
                | "CY_CHANGE" (with value: "2 — Semi-Annual")
                | "MODE_BEG" / "MODE_END" (click mode button)
                | "BOTTOM" (highlight bottom row)
                | "SOLVE_FV" / "SOLVE_PMT" / "SOLVE_PV" / "SOLVE_N" / "SOLVE_I"
                | "REVEAL"  (show the result with count-up)
                | undefined (just narration, no animation)
     ]
   }
   ============================================================ */

(function() {
  const cfg = window.DEMO_CONFIG;
  if (!cfg) { console.error("DEMO_CONFIG missing"); return; }

  let currentStep = 0;
  let playing = false;
  let speed = 1;
  let timeouts = [];

  const $ = id => document.getElementById(id);
  const cursor = $('cursor');
  const calcWrap = $('calcWrap');
  const stepNum = $('stepNum');
  const stepTitle = $('stepTitle');
  const stepWhy = $('stepWhy');
  const playBtn = $('playBtn');
  const restartBtn = $('restartBtn');
  const nextBtn = $('nextBtn');
  const dotsEl = $('dots');
  const resultBanner = $('resultBanner');
  const resultValue = $('resultValue');
  const resultLabel = $('resultLabel');
  const resultNote = $('resultNote');

  // Pre-fill the answer banner content from config
  resultLabel.textContent = (cfg.answer.label || "Result") + " — Computed";
  resultNote.innerHTML = cfg.answer.note || "";

  // Build progress dots
  cfg.steps.forEach(() => {
    const d = document.createElement('div');
    d.className = 'dot';
    dotsEl.appendChild(d);
  });

  function updateDots() {
    [...dotsEl.children].forEach((d, i) => {
      d.classList.remove('done', 'active');
      if (i < currentStep) d.classList.add('done');
      else if (i === currentStep) d.classList.add('active');
    });
  }

  function wait(ms) {
    return new Promise(res => {
      const t = setTimeout(res, ms / speed);
      timeouts.push(t);
    });
  }
  function clearTimeouts() {
    timeouts.forEach(t => clearTimeout(t));
    timeouts = [];
  }

  function moveCursorTo(el, offsetX = 0, offsetY = 0) {
    if (!el) return;
    const wrapRect = calcWrap.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = r.left - wrapRect.left + r.width / 2 + offsetX;
    const y = r.top - wrapRect.top + r.height / 2 + offsetY;
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
  }

  function click() {
    cursor.classList.add('click');
    setTimeout(() => cursor.classList.remove('click'), 500 / speed);
  }

  async function typeInto(inputEl, value) {
    inputEl.classList.add('active');
    inputEl.classList.remove('placeholder');
    inputEl.innerHTML = '<span class="typed-cursor"></span>';
    for (let i = 0; i < value.length; i++) {
      await wait(80);
      inputEl.innerHTML = value.slice(0, i + 1) + '<span class="typed-cursor"></span>';
    }
    await wait(300);
    inputEl.innerHTML = value;
    inputEl.classList.add('filled');
    inputEl.classList.remove('active');
  }

  async function countTo(target, durationMs = 1300) {
    const start = performance.now();
    const isMoney = (cfg.answer.format !== 'plain' && cfg.answer.format !== 'percent');
    const isPercent = cfg.answer.format === 'percent';
    return new Promise(res => {
      function tick(now) {
        const t = Math.min((now - start) / (durationMs / speed), 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        if (isPercent) {
          resultValue.textContent = val.toFixed(2) + '%';
        } else if (cfg.answer.format === 'plain') {
          resultValue.textContent = Math.round(val).toLocaleString('en-CA');
        } else {
          resultValue.textContent = '$' + val.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
        if (t < 1) requestAnimationFrame(tick);
        else res();
      }
      requestAnimationFrame(tick);
    });
  }

  function resetCalc() {
    const placeholders = {
      'in-N': 'e.g. 300', 'in-I': 'e.g. 5.5', 'in-PV': 'e.g. 350000',
      'in-PMT': 'e.g. -2100', 'in-FV': 'e.g. 0'
    };
    Object.entries(placeholders).forEach(([id, ph]) => {
      const el = $(id);
      el.textContent = ph;
      el.className = 'input placeholder';
      el.style.color = '';
      el.style.fontWeight = '';
    });
    // Reset bottom controls to default
    $('cy-select').value = '12 — Monthly';
    $('cy-select').classList.remove('active');
    $('py-select').value = '12 — Monthly';
    $('mode-end').classList.add('on');
    $('mode-beg').classList.remove('on');
    $('calcBottom').classList.remove('highlight');
    document.querySelectorAll('.solve-btn').forEach(b => b.classList.remove('highlight', 'pressed'));
    resultBanner.classList.remove('show');
    resultValue.textContent = '$0.00';
  }

  async function runStep(idx) {
    const s = cfg.steps[idx];
    stepNum.textContent = `STEP ${idx + 1} / ${cfg.steps.length}`;
    stepTitle.textContent = s.title;
    stepWhy.innerHTML = s.why;
    updateDots();

    if (!s.target) {
      await wait(900);
      return;
    }

    // Type into a TVM field
    if (['N', 'I', 'PV', 'PMT', 'FV'].includes(s.target)) {
      const inputEl = $('in-' + s.target);
      moveCursorTo(inputEl);
      await wait(500);
      click();
      await wait(200);
      await typeInto(inputEl, s.value);
      await wait(400);
      return;
    }

    // Change C/Y dropdown
    if (s.target === 'CY_CHANGE') {
      const sel = $('cy-select');
      moveCursorTo(sel);
      await wait(500);
      click();
      sel.classList.add('active');
      await wait(400);
      sel.value = s.value;
      await wait(600);
      sel.classList.remove('active');
      return;
    }

    // Click mode toggle
    if (s.target === 'MODE_BEG' || s.target === 'MODE_END') {
      const btn = s.target === 'MODE_BEG' ? $('mode-beg') : $('mode-end');
      const other = s.target === 'MODE_BEG' ? $('mode-end') : $('mode-beg');
      moveCursorTo(btn);
      await wait(500);
      click();
      btn.classList.add('on');
      other.classList.remove('on');
      await wait(800);
      return;
    }

    // Highlight bottom row
    if (s.target === 'BOTTOM') {
      const bottom = $('calcBottom');
      moveCursorTo(bottom, 0, -30);
      await wait(500);
      bottom.classList.add('highlight');
      click();
      await wait(1800);
      bottom.classList.remove('highlight');
      return;
    }

    // Click a Solve button
    if (s.target.startsWith('SOLVE_')) {
      const which = s.target.split('_')[1];
      const btn = $('btn-' + which);
      btn.classList.add('highlight');
      await wait(300);
      moveCursorTo(btn);
      await wait(500);
      click();
      btn.classList.add('pressed');
      await wait(200);
      btn.classList.remove('pressed');
      btn.classList.remove('highlight');
      await wait(200);
      return;
    }

    // Reveal final answer
    if (s.target === 'REVEAL') {
      const finalField = cfg.answer.field;  // "FV", "PMT", etc.
      const finalText = cfg.answer.fieldText || cfg.answer.value.toFixed(2);
      if (finalField) {
        const inFinal = $('in-' + finalField);
        inFinal.classList.remove('placeholder');
        inFinal.classList.add('filled', 'result');
        inFinal.textContent = finalText;
      }
      resultBanner.classList.add('show');
      await countTo(cfg.answer.value, 1400);
      await wait(900);
      return;
    }
  }

  async function play() {
    playing = true;
    playBtn.textContent = '⏸ Pause';
    while (playing && currentStep < cfg.steps.length) {
      await runStep(currentStep);
      if (!playing) return;
      currentStep++;
      if (currentStep >= cfg.steps.length) break;
    }
    if (currentStep >= cfg.steps.length) {
      playing = false;
      playBtn.textContent = '↺ Replay';
      updateDots();
    }
  }

  function pause() {
    playing = false;
    clearTimeouts();
    playBtn.textContent = '▶ Play';
  }

  async function nextStep() {
    if (playing) pause();
    if (currentStep >= cfg.steps.length) return;
    await runStep(currentStep);
    currentStep++;
    updateDots();
    if (currentStep >= cfg.steps.length) {
      playBtn.textContent = '↺ Replay';
    }
  }

  function restart() {
    pause();
    currentStep = 0;
    resetCalc();
    stepNum.textContent = 'STEP 0 / ' + cfg.steps.length;
    stepTitle.textContent = 'Ready to start';
    stepWhy.innerHTML = 'Press <code>PLAY</code> to walk through this problem on the TVM calculator.';
    playBtn.textContent = '▶ Play';
    const wrapRect = calcWrap.getBoundingClientRect();
    cursor.style.left = (wrapRect.width / 2) + 'px';
    cursor.style.top = (wrapRect.height / 2) + 'px';
    updateDots();
  }

  // ============ EVENTS ============
  playBtn.addEventListener('click', () => {
    if (playing) {
      pause();
    } else if (currentStep >= cfg.steps.length) {
      restart();
      setTimeout(play, 100);
    } else {
      play();
    }
  });
  restartBtn.addEventListener('click', restart);
  nextBtn.addEventListener('click', nextStep);

  document.querySelectorAll('#speedPills .pill').forEach(p => {
    p.addEventListener('click', () => {
      document.querySelectorAll('#speedPills .pill').forEach(x => x.classList.remove('on'));
      p.classList.add('on');
      speed = parseFloat(p.dataset.speed);
    });
  });

  document.addEventListener('keydown', (e) => {
    // Don't hijack keys when user is typing in an input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.code === 'Space') { e.preventDefault(); playBtn.click(); }
    if (e.code === 'ArrowRight') { e.preventDefault(); nextBtn.click(); }
    if (e.code === 'KeyR') { e.preventDefault(); restartBtn.click(); }
  });

  window.addEventListener('load', () => {
    setTimeout(() => {
      const wrapRect = calcWrap.getBoundingClientRect();
      cursor.style.left = (wrapRect.width / 2) + 'px';
      cursor.style.top = (wrapRect.height / 2) + 'px';
    }, 100);
    updateDots();
  });
})();
