class QuizController {
  constructor() {
    this.questions       = [];
    this.currentIndex    = 0;
    this.langMode        = 'en';
    this.optionLangMode  = 'en';
    this.questionVisible = false;
    this.optionsVisible  = false;
    this.timerRunning    = false;
    this.timerInterval   = null;
    this.timerSeconds    = 10;
    this.timeLeft        = 10;
    this.press1Count     = 0;
    this.press2Count     = 0;

    this.init();
  }

  init() {
    const settings    = QuizData.getSettings();
    const allQ        = QuizData.getQuestions();
    const count       = Math.min(settings.questionCount || 10, allQ.length);
    this.questions    = allQ.slice(0, count);
    this.timerSeconds = settings.timerSeconds || 10;
    this.timeLeft     = this.timerSeconds;

    this.renderPrizeList();
    this.bindKeys();
    this.updateQuestionCounter();
  }

  /* ─── KEY BINDINGS ─────────────────────────────────── */
  bindKeys() {
    document.addEventListener('keydown', (e) => {
      soundEngine.resume();
      const k = e.key.toLowerCase();
      switch (k) {
        case '1':          e.preventDefault(); this.handleKey1();       break;
        case '2':          e.preventDefault(); this.handleKey2();       break;
        case 'enter':      e.preventDefault(); this.handleEnter();      break;
        case 'arrowright': e.preventDefault(); this.handleNext();       break;
        case 'arrowleft':  e.preventDefault(); this.handlePrev();       break;
        // A/B/C/D option selection
        case 'a':          e.preventDefault(); this.handleOptionKey(0); break;
        case 'b':          e.preventDefault(); this.handleOptionKey(1); break;
        case 'c':          e.preventDefault(); this.handleOptionKey(2); break;
        case 'd':          e.preventDefault(); this.handleOptionKey(3); break;
      }
    });
  }

  handleKey1() {
    this.press1Count++;
    if (this.press1Count === 1) this.showQuestion('en');
    else this.toggleQuestionLang();
  }

  handleKey2() {
    this.press2Count++;
    if (this.press2Count === 1) this.showOptions('en');
    else this.toggleOptionLang();
  }

  handleEnter() {
    if (!this.timerRunning && this.optionsVisible) this.startTimer();
  }

  handleOptionKey(index) {
    // Only works when options are visible
    if (!this.optionsVisible) return;
    this.selectOption(index);
  }

  handleNext() {
    if (this.currentIndex < this.questions.length - 1) {
      this.currentIndex++;
      this.reset();
    } else {
      this.showFinale();
    }
  }

  handlePrev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.reset();
    }
  }

  /* ─── RESET / CLEAR ────────────────────────────────── */
  reset() {
    this.questionVisible = false;
    this.optionsVisible  = false;
    this.press1Count     = 0;
    this.press2Count     = 0;
    this.langMode        = 'en';
    this.optionLangMode  = 'en';
    this.stopTimer();
    this.timeLeft = this.timerSeconds;

    this.clearUI(() => {
      this.updateQuestionCounter();
      const idle = document.getElementById('idle-screen');
      if (idle) idle.classList.remove('hidden');
    });
  }

  clearUI(callback) {
    const qEl = document.getElementById('question-container');
    const oEl = document.getElementById('options-container');
    if (qEl) qEl.classList.remove('visible');
    if (oEl) oEl.classList.remove('visible');
    setTimeout(() => {
      if (qEl) qEl.innerHTML = '';
      if (oEl) oEl.innerHTML = '';
      this.resetTimerUI();
      if (callback) callback();
    }, 650);
  }

  /* ─── LOGO COIN-SPIN OVERLAY + FLASH ───────────────────
   * 1. Large logo appears center-screen in a dark overlay, coin-spins
   * 2. After 1.4s spin stops → gold screen flash bursts
   * 3. Overlay + logo removed instantly → question already on screen
   * ─────────────────────────────────────────────────── */
  playLogoRevealAnimation(questionText, prize, callback) {

    // Build the spin overlay — no question text, just the big spinning logo
    const overlay = document.createElement('div');
    overlay.id = 'spin-overlay';
    overlay.innerHTML = `
      <div id="spin-logo">
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="slg1" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#FFD700"/>
              <stop offset="100%" stop-color="#B8860B"/>
            </radialGradient>
            <radialGradient id="slg2" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#9B4DCA"/>
              <stop offset="100%" stop-color="#3a0a7f"/>
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill="url(#slg2)" stroke="#FFD700" stroke-width="2.5"/>
          <circle cx="32" cy="32" r="22" fill="none" stroke="url(#slg1)" stroke-width="1.5" stroke-dasharray="4 2"/>
          <text x="32" y="27" text-anchor="middle" font-size="11" fill="#FFD700" font-family="serif" font-weight="bold">IQ</text>
          <text x="32" y="41" text-anchor="middle" font-size="7.5" fill="rgba(255,215,0,0.85)" font-family="serif">QUIZE</text>
          <path d="M20 44 L32 18 L44 44" stroke="#FFD700" stroke-width="1.5" fill="none" opacity="0.35"/>
        </svg>
      </div>
    `;
    document.body.appendChild(overlay);

    // Flash element (on top of everything)
    const flashEl = document.createElement('div');
    flashEl.id = 'screen-flash';
    document.body.appendChild(flashEl);

    // Show overlay immediately
    requestAnimationFrame(() => overlay.classList.add('active'));

    // After 1.4s — stop spin, fire flash, remove overlay, show question
    setTimeout(() => {
      // Trigger flash
      requestAnimationFrame(() => flashEl.classList.add('burst'));

      // Remove overlay instantly (flash covers it)
      overlay.remove();

      // Question is revealed the moment flash starts fading
      setTimeout(() => {
        flashEl.remove();
        callback();
      }, 420);

    }, 1400);
  }

  /* ─── QUESTION ─────────────────────────────────────── */
  showQuestion(lang) {
    const q = this.questions[this.currentIndex];
    if (!q) return;
    this.questionVisible = true;
    this.langMode = lang;

    const text = lang === 'hi' ? q.question_hi : q.question_en;

    soundEngine.playQuestionReveal();

    // Hide idle screen
    const idle = document.getElementById('idle-screen');
    if (idle) idle.classList.add('hidden');

    // Run logo cinema animation, THEN show the question card
    this.playLogoRevealAnimation(text, q.prize, () => {
      const qEl = document.getElementById('question-container');
      qEl.innerHTML = `
        <div class="prize-badge">${q.prize}</div>
        <div class="question-number">प्रश्न ${this.currentIndex + 1}</div>
        <div class="question-text">${text}</div>
        <div class="key-hint">
          Press <kbd>2</kbd> for options &nbsp;|&nbsp;
          Press <kbd>1</kbd> again for Hindi &nbsp;|&nbsp;
          <kbd>←</kbd> Prev &nbsp; <kbd>→</kbd> Next
        </div>
      `;
      // Appear instantly after flash — no fade or zoom
      qEl.classList.add('visible');
      this.highlightPrize();
    });
  }

  toggleQuestionLang() {
    const newLang = this.langMode === 'en' ? 'hi' : 'en';
    this.langMode = newLang;
    const q       = this.questions[this.currentIndex];
    const text    = newLang === 'hi' ? q.question_hi : q.question_en;
    const el      = document.querySelector('.question-text');
    if (el) {
      el.classList.add('lang-switch');
      setTimeout(() => { el.textContent = text; el.classList.remove('lang-switch'); }, 300);
    }
  }

  /* ─── OPTIONS ──────────────────────────────────────── */
  showOptions(lang) {
    if (!this.questionVisible) return;
    const q = this.questions[this.currentIndex];
    this.optionsVisible = true;
    this.optionLangMode = lang;

    const oEl    = document.getElementById('options-container');
    const opts   = lang === 'hi' ? q.options_hi : q.options_en;
    const labels = ['A', 'B', 'C', 'D'];

    soundEngine.playOptionReveal();

    oEl.innerHTML = opts.map((opt, i) => `
      <div class="option-card" data-index="${i}" style="animation-delay:${i * 0.12}s">
        <span class="option-label">${labels[i]}</span>
        <span class="option-text">${opt}</span>
      </div>
    `).join('');

    oEl.classList.remove('visible');
    requestAnimationFrame(() => requestAnimationFrame(() => oEl.classList.add('visible')));

    oEl.querySelectorAll('.option-card').forEach(card => {
      card.addEventListener('click', () => {
        soundEngine.resume();
        this.selectOption(parseInt(card.dataset.index));
      });
    });

    const hint = document.querySelector('.key-hint');
    if (hint) hint.innerHTML = 'Press <kbd>Enter</kbd> to start timer &nbsp;|&nbsp; <kbd>A</kbd><kbd>B</kbd><kbd>C</kbd><kbd>D</kbd> to select &nbsp;|&nbsp; <kbd>←</kbd> Prev &nbsp; <kbd>→</kbd> Next';
  }

  toggleOptionLang() {
    const newLang       = this.optionLangMode === 'en' ? 'hi' : 'en';
    this.optionLangMode = newLang;
    const q    = this.questions[this.currentIndex];
    const opts = newLang === 'hi' ? q.options_hi : q.options_en;
    document.querySelectorAll('.option-card').forEach((card, i) => {
      const el = card.querySelector('.option-text');
      el.classList.add('lang-switch');
      setTimeout(() => { el.textContent = opts[i]; el.classList.remove('lang-switch'); }, 300);
    });
  }

  /* ─── ANSWER SELECTION ─────────────────────────────── */
  selectOption(index) {
    const q     = this.questions[this.currentIndex];
    const cards = document.querySelectorAll('.option-card');
    if (!cards[index]) return;

    // Clear all colours first
    cards.forEach(c => c.classList.remove('correct', 'wrong'));

    // Apply instantly — stays until next question
    if (index === q.correct) {
      cards[index].classList.add('correct');
      soundEngine.playCorrect();
      if (confettiEngine) confettiEngine.launch();
    } else {
      cards[index].classList.add('wrong');
      soundEngine.playWrong();
    }
  }

  /* ─── TIMER ────────────────────────────────────────── */
  startTimer() {
    if (this.timerRunning) return;
    this.timerRunning = true;
    this.timeLeft     = this.timerSeconds;
    soundEngine.playTimerStart();
    this.updateTimerUI();

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      this.updateTimerUI();
      if (this.timeLeft <= 3 && this.timeLeft > 0) soundEngine.playHeartbeat();
      else if (this.timeLeft > 3)                  soundEngine.playTimerTick();
      if (this.timeLeft <= 0) { this.stopTimer(); soundEngine.playWrong(); }
    }, 1000);
  }

  stopTimer() {
    this.timerRunning = false;
    if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
  }

  updateTimerUI() {
    const timerEl   = document.getElementById('timer-circle');
    const timerText = document.getElementById('timer-text');
    const timerCont = document.getElementById('timer-container');
    if (!timerEl || !timerText) return;
    timerCont.classList.add('active');
    const circ = 2 * Math.PI * 45;
    timerEl.style.strokeDasharray  = circ;
    timerEl.style.strokeDashoffset = circ * (1 - this.timeLeft / this.timerSeconds);
    timerText.textContent = this.timeLeft;
    if (this.timeLeft <= 3) {
      timerEl.style.stroke = '#ff3333'; timerText.style.color = '#ff3333';
      timerCont.classList.add('urgent');
    } else {
      timerEl.style.stroke = '#FFD700'; timerText.style.color = '#FFD700';
      timerCont.classList.remove('urgent');
    }
  }

  resetTimerUI() {
    const timerCont = document.getElementById('timer-container');
    const timerEl   = document.getElementById('timer-circle');
    const timerText = document.getElementById('timer-text');
    if (!timerCont) return;
    timerCont.classList.remove('active', 'urgent');
    if (timerEl) {
      const circ = 2 * Math.PI * 45;
      timerEl.style.strokeDasharray  = circ;
      timerEl.style.strokeDashoffset = 0;
      timerEl.style.stroke           = '#FFD700';
    }
    if (timerText) { timerText.textContent = this.timerSeconds; timerText.style.color = '#FFD700'; }
  }

  /* ─── PRIZE LADDER ─────────────────────────────────── */
  renderPrizeList() {
    const prizeEl = document.getElementById('prize-ladder');
    if (!prizeEl) return;
    prizeEl.innerHTML = [...this.questions].reverse().map((q, i) => {
      const realIdx = this.questions.length - 1 - i;
      return `<div class="prize-item" data-index="${realIdx}">
        <span class="prize-num">${realIdx + 1}</span>
        <span class="prize-amt">${q.prize}</span>
      </div>`;
    }).join('');
  }

  highlightPrize() {
    document.querySelectorAll('.prize-item').forEach(p => p.classList.remove('active'));
    const active = document.querySelector(`.prize-item[data-index="${this.currentIndex}"]`);
    if (active) { active.classList.add('active'); active.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  updateQuestionCounter() {
    const el = document.getElementById('question-counter');
    if (el) el.textContent = `${this.currentIndex + 1} / ${this.questions.length}`;
  }

  /* ─── FINALE ───────────────────────────────────────── */
  showFinale() {
    soundEngine.playCelebration();
    if (confettiEngine) confettiEngine.launch(300);
    const overlay = document.getElementById('finale-overlay');
    if (overlay) overlay.classList.add('active');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.quizController = new QuizController();
});