class AdminPanel {
  constructor() {
    this.questions = QuizData.getQuestions();
    this.settings = QuizData.getSettings();
    this.editingId = null;
    this.correctAnswer = 0;
    this.init();
  }

  init() {
    this.renderQuestions();
    this.loadSettings();
    this.bindEvents();
  }

  bindEvents() {
    // Correct answer selector
    document.querySelectorAll('.correct-btn').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        this.correctAnswer = i;
        document.querySelectorAll('.correct-btn').forEach((b, j) => {
          b.classList.toggle('active', j === i);
        });
      });
    });

    // Set first as default active
    document.querySelectorAll('.correct-btn')[0]?.classList.add('active');

    document.getElementById('save-settings-btn')?.addEventListener('click', () => this.saveSettings());
    document.getElementById('add-question-btn')?.addEventListener('click', () => this.addQuestion());
    document.getElementById('start-quiz-btn')?.addEventListener('click', () => {
      this.saveSettings();
      window.location.href = 'index.html';
    });
    document.getElementById('reset-btn')?.addEventListener('click', () => this.resetToDefault());
  }

  loadSettings() {
    const qcEl = document.getElementById('question-count');
    const timerEl = document.getElementById('timer-seconds');
    if (qcEl) qcEl.value = this.settings.questionCount || 10;
    if (timerEl) timerEl.value = this.settings.timerSeconds || 10;
  }

  saveSettings() {
    const count = parseInt(document.getElementById('question-count')?.value) || 10;
    const timer = parseInt(document.getElementById('timer-seconds')?.value) || 10;
    QuizData.saveSettings({ questionCount: count, timerSeconds: timer });
    this.showToast('✅ Settings saved!');
  }

  addQuestion() {
    const q_en = document.getElementById('q-en')?.value.trim();
    const q_hi = document.getElementById('q-hi')?.value.trim();
    const opts_en = [
      document.getElementById('opt-a-en')?.value.trim(),
      document.getElementById('opt-b-en')?.value.trim(),
      document.getElementById('opt-c-en')?.value.trim(),
      document.getElementById('opt-d-en')?.value.trim(),
    ];
    const opts_hi = [
      document.getElementById('opt-a-hi')?.value.trim(),
      document.getElementById('opt-b-hi')?.value.trim(),
      document.getElementById('opt-c-hi')?.value.trim(),
      document.getElementById('opt-d-hi')?.value.trim(),
    ];
    const prize = document.getElementById('prize')?.value.trim();

    if (!q_en || opts_en.some(o => !o)) {
      this.showToast('❌ Please fill English question and all options', true);
      return;
    }

    const newQ = {
      question_en: q_en,
      question_hi: q_hi || q_en,
      options_en: opts_en,
      options_hi: opts_hi.map((h, i) => h || opts_en[i]),
      correct: this.correctAnswer,
      prize: prize || '₹100'
    };

    this.questions = QuizData.addQuestion(newQ);
    this.renderQuestions();
    this.clearForm();
    this.showToast('✅ Question added!');
  }

  clearForm() {
    ['q-en', 'q-hi', 'opt-a-en', 'opt-b-en', 'opt-c-en', 'opt-d-en',
     'opt-a-hi', 'opt-b-hi', 'opt-c-hi', 'opt-d-hi', 'prize'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    this.correctAnswer = 0;
    document.querySelectorAll('.correct-btn').forEach((b, i) => {
      b.classList.toggle('active', i === 0);
    });
  }

  renderQuestions() {
    const list = document.getElementById('questions-list');
    const badge = document.getElementById('question-count-badge');
    if (!list) return;
    if (badge) badge.textContent = this.questions.length;

    if (this.questions.length === 0) {
      list.innerHTML = `<div class="empty-state"><span class="empty-icon">📭</span>No questions yet. Add some above!</div>`;
      return;
    }

    const labels = ['A', 'B', 'C', 'D'];
    list.innerHTML = this.questions.map((q, i) => `
      <div class="q-item" id="qitem-${q.id}">
        <div class="q-item-header">
          <span class="q-num">Q${i + 1}</span>
          <span class="q-text">${q.question_en}</span>
          <span class="q-prize">${q.prize}</span>
          <div class="q-actions">
            <button class="btn btn-purple btn-sm" onclick="adminPanel.startEdit(${q.id})">✏️ Edit</button>
            <button class="btn btn-danger btn-sm" onclick="adminPanel.deleteQuestion(${q.id})">🗑️ Delete</button>
          </div>
        </div>
        <div class="q-options-row">
          ${q.options_en.map((opt, j) => `
            <div class="q-opt ${j === q.correct ? 'correct-opt' : ''}">
              <strong>${labels[j]}:</strong> ${opt}
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  startEdit(id) {
    // Close any open edit
    if (this.editingId) this.cancelEdit(this.editingId);

    const q = this.questions.find(q => q.id === id);
    if (!q) return;
    this.editingId = id;

    const item = document.getElementById(`qitem-${id}`);
    item.classList.add('editing');

    const labels = ['A', 'B', 'C', 'D'];
    const editHtml = `
      <div class="edit-form">
        <div class="form-grid">
          <div class="form-group full">
            <label>Question (English)</label>
            <textarea id="edit-q-en-${id}">${q.question_en}</textarea>
          </div>
          <div class="form-group full">
            <label>Question (Hindi)</label>
            <textarea id="edit-q-hi-${id}">${q.question_hi}</textarea>
          </div>
          ${q.options_en.map((opt, i) => `
            <div class="form-group">
              <label>Option ${labels[i]} (EN)</label>
              <input type="text" id="edit-opt-en-${id}-${i}" value="${opt}">
            </div>
          `).join('')}
          ${q.options_hi.map((opt, i) => `
            <div class="form-group">
              <label>Option ${labels[i]} (HI)</label>
              <input type="text" id="edit-opt-hi-${id}-${i}" value="${opt}">
            </div>
          `).join('')}
          <div class="form-group">
            <label>Correct Answer</label>
            <div class="correct-selector">
              ${labels.map((l, i) => `<button type="button" class="correct-btn edit-correct-btn ${i === q.correct ? 'active' : ''}" data-edit-id="${id}" data-idx="${i}" onclick="adminPanel.setEditCorrect(${id}, ${i})">${l}</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label>Prize Amount</label>
            <input type="text" id="edit-prize-${id}" value="${q.prize}">
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-gold" onclick="adminPanel.saveEdit(${id})">💾 Save</button>
          <button class="btn btn-danger" onclick="adminPanel.cancelEdit(${id})">✕ Cancel</button>
        </div>
      </div>
    `;

    item.insertAdjacentHTML('beforeend', editHtml);
    this._editCorrect = { [id]: q.correct };
  }

  setEditCorrect(id, idx) {
    if (!this._editCorrect) this._editCorrect = {};
    this._editCorrect[id] = idx;
    document.querySelectorAll(`.edit-correct-btn[data-edit-id="${id}"]`).forEach((b, i) => {
      b.classList.toggle('active', i === idx);
    });
  }

  saveEdit(id) {
    const q_en = document.getElementById(`edit-q-en-${id}`)?.value.trim();
    const q_hi = document.getElementById(`edit-q-hi-${id}`)?.value.trim();
    const opts_en = [0,1,2,3].map(i => document.getElementById(`edit-opt-en-${id}-${i}`)?.value.trim());
    const opts_hi = [0,1,2,3].map(i => document.getElementById(`edit-opt-hi-${id}-${i}`)?.value.trim());
    const prize = document.getElementById(`edit-prize-${id}`)?.value.trim();
    const correct = (this._editCorrect && this._editCorrect[id] !== undefined) ? this._editCorrect[id] : 0;

    if (!q_en || opts_en.some(o => !o)) {
      this.showToast('❌ Fill all required fields', true);
      return;
    }

    this.questions = QuizData.updateQuestion(id, {
      question_en: q_en,
      question_hi: q_hi || q_en,
      options_en: opts_en,
      options_hi: opts_hi.map((h, i) => h || opts_en[i]),
      correct,
      prize: prize || '₹100'
    });

    this.editingId = null;
    this.renderQuestions();
    this.showToast('✅ Question updated!');
  }

  cancelEdit(id) {
    const item = document.getElementById(`qitem-${id}`);
    if (item) {
      item.classList.remove('editing');
      const editForm = item.querySelector('.edit-form');
      if (editForm) editForm.remove();
    }
    this.editingId = null;
  }

  deleteQuestion(id) {
    if (!confirm('Delete this question?')) return;
    this.questions = QuizData.deleteQuestion(id);
    this.renderQuestions();
    this.showToast('🗑️ Question deleted!');
  }

  resetToDefault() {
    if (!confirm('Reset all questions to default? This cannot be undone.')) return;
    localStorage.removeItem('indianQuize_questions');
    this.questions = QuizData.getQuestions();
    this.renderQuestions();
    this.showToast('✅ Reset to defaults!');
  }

  showToast(msg, isError = false) {
    let toast = document.getElementById('admin-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'admin-toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.className = `toast${isError ? ' error' : ''}`;
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => toast.classList.remove('show'), 3000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.adminPanel = new AdminPanel();
}); 