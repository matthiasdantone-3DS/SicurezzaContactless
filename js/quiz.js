let quizState = {
  selected: [],
  questions: [],
  index: 0,
  answers: []
};

function renderQuiz() {
  const c = document.getElementById("quiz-container");
  if (quizState.index === -1) {
    // selezione oggetti
    c.innerHTML = `
      <div class="quiz-box">
        <h2>Test di sicurezza contactless</h2>
        <p>Seleziona gli oggetti contactless che usi. Poi rispondi alle domande.</p>
        <div class="object-select" id="obj-select"></div>
        <button class="btn primary" id="start-quiz">Inizia</button>
      </div>
    `;
    const sel = document.getElementById("obj-select");
    OBJECTS.forEach(o => {
      const chip = document.createElement("div");
      chip.className = "object-chip";
      chip.innerHTML = `<span class="icon">${o.icon}</span>${o.name}`;
      chip.addEventListener("click", () => {
        chip.classList.toggle("selected");
        const i = quizState.selected.indexOf(o.id);
        if (i >= 0) quizState.selected.splice(i, 1);
        else quizState.selected.push(o.id);
      });
      sel.appendChild(chip);
    });
    document.getElementById("start-quiz").addEventListener("click", () => {
      if (quizState.selected.length === 0) {
        alert("Seleziona almeno un oggetto.");
        return;
      }
      quizState.questions = getQuestions(quizState.selected);
      quizState.index = 0;
      quizState.answers = [];
      renderQuiz();
    });
    return;
  }

  if (quizState.index < quizState.questions.length) {
    const q = quizState.questions[quizState.index];
    const progress = `Domanda ${quizState.index + 1} di ${quizState.questions.length}`;
    c.innerHTML = `
      <div class="quiz-box">
        <div class="quiz-progress">${progress}</div>
        <p class="quiz-question">${q.text}</p>
        <div class="options" id="opts"></div>
      </div>
    `;
    const opts = document.getElementById("opts");
    q.options.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        quizState.answers.push({ id: q.id, value: opt.value, label: opt.label });
        quizState.index++;
        renderQuiz();
      });
      opts.appendChild(btn);
    });
    return;
  }

  // risultato
  const max = quizState.questions.length * 2;
  const score = quizState.answers.reduce((s, a) => s + a.value, 0);
  const level = riskLevel(score, max);
  const advice = buildAdvice(quizState.selected, quizState.answers);
  const objNames = quizState.selected.map(id => OBJECTS.find(o => o.id === id).name).join(", ");

  c.innerHTML = `
    <div class="result">
      <h2>Risultato del test</h2>
      <p><strong>Oggetti:</strong> ${objNames}</p>
      <p>Punteggio di rischio: ${score} / ${max}</p>
      <div class="score-bar"><div class="score-fill" style="width:${Math.round(score/max*100)}%"></div></div>
      <span class="risk-badge ${riskClass(level)}">Rischio ${level.toUpperCase()}</span>
      <h3>Consigli pratici</h3>
      <ul class="advice-list">${advice.map(a => `<li>${a}</li>`).join("")}</ul>
      <div class="form-actions" style="margin-top:16px;">
        <button class="btn primary" id="save-result">Salva risultato</button>
        <button class="btn secondary" id="restart-quiz">Rifai il test</button>
      </div>
      <div id="save-msg" class="msg"></div>
    </div>
  `;

  document.getElementById("restart-quiz").addEventListener("click", resetQuiz);
  document.getElementById("save-result").addEventListener("click", () => {
    const result = {
      date: new Date().toISOString(),
      objects: quizState.selected.slice(),
      score, max, level,
      advice: advice.slice()
    };
    const msg = document.getElementById("save-msg");
    if (typeof saveResultForUser === "function") {
      const r = saveResultForUser(result);
      msg.textContent = r ? "Risultato salvato nel tuo account." : "Accedi per salvare il risultato.";
      msg.className = "msg " + (r ? "ok" : "error");
    } else {
      msg.textContent = "Funzione account non disponibile.";
      msg.className = "msg error";
    }
  });
}

function resetQuiz() {
  quizState = { selected: [], questions: [], index: 0, answers: [] };
  // torna a selezione oggetti
  quizState.index = -1;
  renderQuiz();
}

// avvio: mostra selezione oggetti
function initQuiz() {
  quizState.index = -1;
  renderQuiz();
}
