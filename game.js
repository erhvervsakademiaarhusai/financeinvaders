(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const ui = {
    questionText: document.getElementById("questionText"),
    scoreValue: document.getElementById("scoreValue"),
    livesValue: document.getElementById("livesValue"),
    roundValue: document.getElementById("roundValue"),
    targetScoreValue: document.getElementById("targetScoreValue"),
    startScreen: document.getElementById("startScreen"),
    roundScreen: document.getElementById("roundScreen"),
    roundMessage: document.getElementById("roundMessage"),
    roundExplanation: document.getElementById("roundExplanation"),
    gameOverScreen: document.getElementById("gameOverScreen"),
    gameOverScore: document.getElementById("gameOverScore"),
    victoryScreen: document.getElementById("victoryScreen"),
    victoryScore: document.getElementById("victoryScore"),
    soundToggle: document.getElementById("soundToggle"),
    startButton: document.getElementById("startButton"),
    replayButton: document.getElementById("replayButton"),
    victoryReplayButton: document.getElementById("victoryReplayButton")
  };

  const CONFIG = {
    width: canvas.width,
    height: canvas.height,
    lives: 3,
    roundClearBonus: 200,
    falseHitScore: 100,
    correctHitPenalty: 300,
    playerSpeed: 430,
    playerCooldown: 0.23,
    playerBulletSpeed: 620,
    enemyBulletSpeed: 300,
    enemyFireMin: 0.65,
    enemyFireMax: 1.25,
    enemyBaseSpeed: 48,
    enemyDrop: 26,
    starCount: 110,
    shieldCellSize: 8,
    shieldGap: 230,
    roundClearDelay: 3,
    enemyBottomLimit: 510
  };

  const TEXT = {
    defaultQuestion: "Tryk på start for at begynde din første finansbølge.",
    loadingQuestion: "Indlæser spørgsmål...",
    localFallbackNotice: "Lokale data er klar. Skyd de forkerte svar ned - men beskyt det rigtige begreb.",
    correctWarning: "Pas på! Det rigtige begreb må ikke rammes.",
    playerHit: "Du blev ramt af fjendtlig ild.",
    roundCleared: "Korrekt! Næste bølge kommer..."
  };

  // GitHub Pages kan hente JSON-filen direkte. Ved file:// blokerer mange browsere JSON-fetch,
  // så denne kopi sikrer, at index.html stadig kan åbnes direkte fra disken.
  const FALLBACK_QUESTION_SET = {
    targetScore: 3000,
    questions: [
      {
        id: 1,
        prompt: "En virksomhed betaler 15.000 kr. på et lån. 6.000 kr. er renter, mens resten reducerer den gæld virksomheden skylder banken. Hvad kaldes den del af betalingen, der reducerer gælden?",
        correctAnswer: "Afdrag",
        distractors: ["Ydelse", "Hovedstol", "Nominel rente", "Provenu", "Restgæld"],
        explanation: "Afdrag er den del af betalingen, der reducerer selve gælden."
      },
      {
        id: 2,
        prompt: "En virksomhed optager et lån på 500.000 kr., men får kun udbetalt 495.000 kr., fordi banken fratrækker gebyrer ved oprettelsen af lånet. Hvad kaldes det beløb, virksomheden faktisk får udbetalt?",
        correctAnswer: "Provenu",
        distractors: ["Hovedstol", "Ydelse", "Kursværdi", "Restgæld"],
        explanation: "Provenu er det beløb, der faktisk kommer til udbetaling efter fradrag."
      },
      {
        id: 3,
        prompt: "Et lån betales tilbage med 8.000 kr. pr. måned i hele lånets løbetid. I starten er renterne en stor del af beløbet, men senere udgør afdragene en større del. Hvilken låntype passer bedst?",
        correctAnswer: "Annuitetslån",
        distractors: ["Serielån", "Stående lån", "Kontantlån", "Obligationslån", "Kassekredit"],
        explanation: "Ved et annuitetslån er den samlede ydelse typisk konstant, mens renteandelen falder og afdragsandelen stiger over tid."
      },
      {
        id: 4,
        prompt: "To lån har begge en nominel rente på 4 %, men det ene har højere gebyrer og er derfor reelt dyrere pr. år. Hvilket begreb bruges til at sammenligne lånene?",
        correctAnswer: "Effektiv rente / ÅOP",
        distractors: ["Nominel rente", "Diskonteringsrente", "Intern rente", "Direkte afkast"],
        explanation: "Effektiv rente eller ÅOP samler rente og øvrige omkostninger i én årlig procentsats."
      },
      {
        id: 5,
        prompt: "En virksomhed optager et lån på 1.000.000 kr. Beløbet skal tilbagebetales over flere år gennem afdrag. Hvad kaldes selve det oprindelige lånebeløb?",
        correctAnswer: "Hovedstol",
        distractors: ["Provenu", "Restgæld", "Ydelse", "Afdrag", "Kursværdi"],
        explanation: "Hovedstolen er det oprindelige lånebeløb."
      },
      {
        id: 6,
        prompt: "En virksomhed betaler kun renter hvert år på sit lån. Først ved udløb om 5 år betales hele lånebeløbet tilbage på én gang. Hvilken låntype er der tale om?",
        correctAnswer: "Stående lån",
        distractors: ["Annuitetslån", "Serielån", "Kontantlån", "Afdragsfrit lån"],
        explanation: "Ved et stående lån betales hovedstolen først tilbage ved lånets udløb, mens der løbende betales renter."
      },
      {
        id: 7,
        prompt: "En virksomhed optager et lån den 1. januar 2026, og aftalen siger, at lånet skal være fuldt tilbagebetalt den 1. januar 2036. Hvilket begreb beskriver denne tidsperiode?",
        correctAnswer: "Løbetid",
        distractors: ["Rentetermin", "Bindingsperiode", "Afdragsprofil", "Forfaldsdato", "Duration"],
        explanation: "Løbetid er den samlede periode fra lånet optages, til det er tilbagebetalt."
      },
      {
        id: 8,
        prompt: "En bank oplyser, at renten på et lån er 4 %. Denne procent angiver prisen for at låne penge, men tager ikke højde for gebyrer og andre låneomkostninger. Hvad kaldes denne rente?",
        correctAnswer: "Nominel rente",
        distractors: ["ÅOP", "Diskonteringsrente", "Intern rente", "Markedsrente"],
        explanation: "Nominel rente er den oplyste rente uden gebyrer og øvrige omkostninger."
      },
      {
        id: 9,
        prompt: "En virksomhed betaler hver måned 12.000 kr. på et lån. Beløbet består dels af betaling for at låne pengene og dels af en nedbringelse af gælden. Hvad kaldes den samlede betaling?",
        correctAnswer: "Ydelse",
        distractors: ["Afdrag", "Rente", "Hovedstol", "Provenu", "Restgæld"],
        explanation: "Ydelsen er den samlede betaling pr. termin og består typisk af renter og afdrag."
      },
      {
        id: 10,
        prompt: "På et lån betaler man hvert kvartal præcis 25.000 kr. i afdrag. I starten er den samlede betaling høj, men den falder over tid, fordi renteudgiften bliver mindre. Hvilken låntype er det?",
        correctAnswer: "Serielån",
        distractors: ["Annuitetslån", "Stående lån", "Kontantlån", "Obligationslån", "Variabelt forrentet lån"],
        explanation: "Ved et serielån er afdraget konstant, mens den samlede ydelse falder over tid, fordi rentebetalingen bliver mindre."
      }
    ]
  };

  const SPRITES = {
    player: [
      "000111000",
      "001111100",
      "011111110",
      "111101111",
      "001000100"
    ],
    enemyA: [
      "00111100",
      "11111111",
      "11011011",
      "11111111",
      "00100100",
      "01000010"
    ],
    enemyB: [
      "00011000",
      "00111100",
      "11111111",
      "11011011",
      "11111111",
      "01011010"
    ],
    enemyC: [
      "00111100",
      "01111110",
      "11011011",
      "11111111",
      "01100110",
      "11000011"
    ]
  };

  const state = {
    screen: "loading",
    questions: [],
    targetScore: FALLBACK_QUESTION_SET.targetScore,
    score: 0,
    lives: CONFIG.lives,
    roundNumber: 1,
    questionQueue: [],
    questionPointer: 0,
    currentQuestion: null,
    player: null,
    enemies: [],
    bullets: [],
    enemyBullets: [],
    shields: [],
    particles: [],
    stars: [],
    shakeTime: 0,
    shakeAmount: 0,
    flashTime: 0,
    flashColor: "#ffffff",
    message: "",
    messageColor: "#7dff8c",
    messageTime: 0,
    roundTimer: 0,
    enemyFireTimer: 0,
    enemyDirection: 1,
    keys: {
      left: false,
      right: false,
      fire: false
    },
    audio: {
      enabled: true,
      supported: true,
      context: null,
      masterGain: null,
      noiseBuffer: null
    },
    usingFallbackData: false,
    lastTime: 0
  };

  function init() {
    state.stars = createStars(CONFIG.starCount);
    ui.startButton.disabled = true;
    ui.startButton.addEventListener("click", startGame);
    ui.replayButton.addEventListener("click", startGame);
    ui.victoryReplayButton.addEventListener("click", startGame);
    ui.soundToggle.addEventListener("click", toggleSound);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    updateSoundButton();
    updateHud();
    ui.questionText.textContent = TEXT.loadingQuestion;

    loadQuestionSet()
      .then((questionSet) => {
        state.questions = [...questionSet.questions];
        state.targetScore = questionSet.targetScore || FALLBACK_QUESTION_SET.targetScore;
        ui.targetScoreValue.textContent = String(state.targetScore);
        ui.questionText.textContent = state.usingFallbackData ? TEXT.localFallbackNotice : TEXT.defaultQuestion;
        ui.startButton.disabled = false;
        setScreen("start");
      })
      .catch(() => {
        state.questions = [...FALLBACK_QUESTION_SET.questions];
        state.targetScore = FALLBACK_QUESTION_SET.targetScore;
        state.usingFallbackData = true;
        ui.targetScoreValue.textContent = String(state.targetScore);
        ui.questionText.textContent = TEXT.localFallbackNotice;
        ui.startButton.disabled = false;
        setScreen("start");
      });

    requestAnimationFrame(loop);
  }

  async function loadQuestionSet() {
    try {
      const response = await fetch("data/questions.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Spørgsmål kunne ikke hentes.");
      }
      return response.json();
    } catch (error) {
      state.usingFallbackData = true;
      return FALLBACK_QUESTION_SET;
    }
  }

  function ensureAudioSystem() {
    if (state.audio.context) {
      return true;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      state.audio.supported = false;
      updateSoundButton();
      return false;
    }

    const context = new AudioContextClass();
    const masterGain = context.createGain();
    masterGain.gain.value = 0.16;
    masterGain.connect(context.destination);

    state.audio.context = context;
    state.audio.masterGain = masterGain;
    state.audio.noiseBuffer = createNoiseBuffer(context);
    state.audio.supported = true;
    return true;
  }

  async function resumeAudioContext() {
    if (!state.audio.enabled || !ensureAudioSystem()) {
      return false;
    }

    if (state.audio.context.state === "suspended") {
      try {
        await state.audio.context.resume();
      } catch (error) {
        return false;
      }
    }

    return state.audio.context.state === "running";
  }

  async function toggleSound() {
    state.audio.enabled = !state.audio.enabled;

    if (state.audio.enabled) {
      const ready = await resumeAudioContext();
      if (!ready) {
        state.audio.enabled = false;
        updateSoundButton();
        return;
      }
      if (ready) {
        playUiBeep();
      }
    }

    updateSoundButton();
  }

  function updateSoundButton() {
    if (!state.audio.supported) {
      ui.soundToggle.textContent = "Lyd: Ikke mulig";
      ui.soundToggle.disabled = true;
      return;
    }

    ui.soundToggle.disabled = false;
    ui.soundToggle.textContent = state.audio.enabled ? "Lyd: TIL" : "Lyd: FRA";
  }

  function createNoiseBuffer(context) {
    const buffer = context.createBuffer(1, context.sampleRate * 0.35, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < data.length; index += 1) {
      data[index] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  async function startGame() {
    if (!state.questions.length) {
      return;
    }

    await resumeAudioContext();
    playStartJingle();

    state.score = 0;
    state.lives = CONFIG.lives;
    state.roundNumber = 1;
    state.questionPointer = 0;
    state.questionQueue = shuffle([...state.questions]);
    state.player = createPlayer();
    state.bullets = [];
    state.enemyBullets = [];
    state.particles = [];
    state.message = "";
    state.messageTime = 0;
    state.shakeTime = 0;
    state.shakeAmount = 0;
    state.flashTime = 0;
    state.enemyDirection = 1;
    state.keys.fire = false;
    updateHud();
    startRound();
  }

  function startRound() {
    if (state.score >= state.targetScore) {
      showVictory();
      return;
    }

    if (state.questionQueue.length === 0) {
      state.questionQueue = shuffle([...state.questions]);
    }

    if (state.questionPointer >= state.questionQueue.length) {
      state.questionQueue = shuffle([...state.questions]);
      state.questionPointer = 0;
    }

    const question = state.questionQueue[state.questionPointer];
    state.currentQuestion = question;
    state.player = createPlayer();
    state.bullets = [];
    state.enemyBullets = [];
    state.particles = [];
    state.shields = createShields();
    state.enemyFireTimer = randomRange(CONFIG.enemyFireMin, CONFIG.enemyFireMax);
    state.enemyDirection = 1;
    state.enemies = createEnemyFormation(question);

    ui.questionText.textContent = question.prompt;
    updateHud();
    setScreen("playing");
  }

  function clearRound() {
    state.score += CONFIG.roundClearBonus;
    updateHud();

    if (state.score >= state.targetScore) {
      showVictory();
      return;
    }

    playRoundClearSound();
    setMessage(TEXT.roundCleared, "#7dff8c", 1.4);
    ui.roundMessage.textContent = TEXT.roundCleared;
    ui.roundExplanation.textContent = state.currentQuestion.explanation;
    state.roundTimer = CONFIG.roundClearDelay;
    setScreen("round");
    state.roundNumber += 1;
    state.questionPointer += 1;
    updateHud();
  }

  function showGameOver() {
    if (state.screen === "gameOver" || state.screen === "victory") {
      return;
    }

    playGameOverSound();
    ui.gameOverScore.textContent = String(state.score);
    setScreen("gameOver");
  }

  function showVictory() {
    if (state.screen === "victory") {
      return;
    }

    playVictorySound();
    ui.victoryScore.textContent = String(state.score);
    setScreen("victory");
  }

  function setScreen(nextScreen) {
    state.screen = nextScreen;
    ui.startScreen.classList.toggle("visible", nextScreen === "start");
    ui.roundScreen.classList.toggle("visible", nextScreen === "round");
    ui.gameOverScreen.classList.toggle("visible", nextScreen === "gameOver");
    ui.victoryScreen.classList.toggle("visible", nextScreen === "victory");
  }

  function updateHud() {
    ui.scoreValue.textContent = String(state.score);
    ui.roundValue.textContent = String(state.roundNumber);
    ui.targetScoreValue.textContent = String(state.targetScore);
    ui.livesValue.innerHTML = renderLifeHearts(state.lives, CONFIG.lives);
    ui.livesValue.setAttribute("aria-label", `${state.lives} liv`);
  }

  function renderLifeHearts(currentLives, maxLives) {
    let hearts = "";
    for (let index = 0; index < maxLives; index += 1) {
      const filled = index < currentLives;
      hearts += `<span class="life-heart${filled ? "" : " life-heart-empty"}">${filled ? "♥" : "♡"}</span>`;
    }
    return hearts;
  }

  function createPlayer() {
    return {
      x: CONFIG.width / 2,
      y: CONFIG.height - 62,
      width: 72,
      height: 40,
      cooldown: 0,
      invulnerable: 0
    };
  }

  function createEnemyFormation(question) {
    const availableDistractors = shuffle([...(question.distractors || [])]);
    const minFalseCount = Math.min(3, availableDistractors.length);
    const maxFalseCount = Math.min(5, availableDistractors.length);
    const falseCount = randomInt(minFalseCount, maxFalseCount);
    const enemyCount = falseCount + 1;
    const columns = enemyCount <= 4 ? 2 : 3;
    const falseTerms = pickUnique(availableDistractors, falseCount);
    const falseEntries = shuffle(falseTerms.map((label) => ({ label, isCorrect: false })));
    const backRowSlots = Math.min(columns, enemyCount);
    const correctIndex = Math.floor(Math.random() * backRowSlots);
    const entries = [];

    for (let index = 0; index < enemyCount; index += 1) {
      if (index === correctIndex) {
        entries.push({ label: question.correctAnswer, isCorrect: true });
      } else {
        entries.push(falseEntries.shift());
      }
    }

    const widestLabel = Math.max(...entries.map((entry) => estimateLabelWidth(entry.label)));
    const spacingX = Math.max(190, widestLabel + 46);
    const spacingY = 112;
    const totalWidth = (columns - 1) * spacingX;
    const startX = CONFIG.width / 2 - totalWidth / 2;
    const startY = 116;
    const spriteKeys = ["enemyA", "enemyB", "enemyC"];

    return entries.map((entry, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      return {
        x: startX + col * spacingX,
        y: startY + row * spacingY,
        width: 74,
        shipHeight: 46,
        label: entry.label,
        labelWidth: estimateLabelWidth(entry.label),
        isCorrect: entry.isCorrect,
        alive: true,
        column: col,
        sprite: spriteKeys[(row + col) % spriteKeys.length],
        tint: ["#79f7ff", "#ff7ec9", "#ffe15c"][index % 3],
        flash: 0
      };
    });
  }

  function createShields() {
    const pattern = [
      "0011111100",
      "0111111110",
      "1111111111",
      "1110010011",
      "1100000001",
      "1100000001"
    ];

    const shields = [];
    const startX = CONFIG.width / 2 - CONFIG.shieldGap;

    for (let i = 0; i < 3; i += 1) {
      shields.push({
        x: startX + i * CONFIG.shieldGap,
        y: 454,
        cells: pattern.map((row) => row.split("").map((cell) => cell === "1"))
      });
    }

    return shields;
  }

  function createStars(count) {
    return Array.from({ length: count }, () => ({
      x: Math.random() * CONFIG.width,
      y: Math.random() * CONFIG.height,
      size: Math.random() * 2 + 0.8,
      speed: 18 + Math.random() * 42,
      alpha: 0.25 + Math.random() * 0.75
    }));
  }

  function handleKeyDown(event) {
    if (["ArrowLeft", "ArrowRight", "Space", "KeyA", "KeyD", "Enter"].includes(event.code)) {
      event.preventDefault();
    }

    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      state.keys.left = true;
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
      state.keys.right = true;
    }
    if (event.code === "Space") {
      state.keys.fire = true;
    }

    if (event.code === "Enter") {
      if (state.screen === "start" || state.screen === "gameOver" || state.screen === "victory") {
        startGame();
      }
    }
  }

  function handleKeyUp(event) {
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      state.keys.left = false;
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
      state.keys.right = false;
    }
    if (event.code === "Space") {
      state.keys.fire = false;
    }
  }

  function loop(timestamp) {
    const dt = Math.min((timestamp - state.lastTime) / 1000 || 0, 0.033);
    state.lastTime = timestamp;

    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function update(dt) {
    updateStars(dt);
    updateParticles(dt);
    updateMessage(dt);
    updateFlash(dt);
    updateShake(dt);

    if (state.screen === "playing") {
      updatePlayer(dt);
      updateBullets(dt);
      updateEnemyBullets(dt);
      updateEnemies(dt);
      if (state.screen !== "playing") {
        return;
      }
      handleCollisions();
      if (state.screen !== "playing") {
        return;
      }
      checkRoundState();
    }

    if (state.screen === "round") {
      state.roundTimer -= dt;
      if (state.roundTimer <= 0) {
        startRound();
      }
    }
  }

  function updateStars(dt) {
    for (const star of state.stars) {
      star.y += star.speed * dt;
      if (star.y > CONFIG.height + 4) {
        star.y = -4;
        star.x = Math.random() * CONFIG.width;
      }
    }
  }

  function updateParticles(dt) {
    state.particles = state.particles.filter((particle) => {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 30 * dt;
      return particle.life > 0;
    });
  }

  function updateMessage(dt) {
    if (state.messageTime > 0) {
      state.messageTime -= dt;
      if (state.messageTime <= 0) {
        state.message = "";
      }
    }
  }

  function updateFlash(dt) {
    if (state.flashTime > 0) {
      state.flashTime -= dt;
    }
  }

  function updateShake(dt) {
    if (state.shakeTime > 0) {
      state.shakeTime -= dt;
    }
  }

  function updatePlayer(dt) {
    const player = state.player;
    if (!player) {
      return;
    }

    let direction = 0;
    if (state.keys.left) {
      direction -= 1;
    }
    if (state.keys.right) {
      direction += 1;
    }

    player.x += direction * CONFIG.playerSpeed * dt;
    player.x = clamp(player.x, 44, CONFIG.width - 44);

    if (player.cooldown > 0) {
      player.cooldown -= dt;
    }

    if (player.invulnerable > 0) {
      player.invulnerable -= dt;
    }

    if (state.keys.fire && player.cooldown <= 0) {
      state.bullets.push({
        x: player.x,
        y: player.y - 22,
        width: 5,
        height: 16,
        speed: CONFIG.playerBulletSpeed
      });
      playPlayerShootSound();
      player.cooldown = CONFIG.playerCooldown;
    }
  }

  function updateBullets(dt) {
    for (const bullet of state.bullets) {
      bullet.y -= bullet.speed * dt;
    }
    state.bullets = state.bullets.filter((bullet) => bullet.y + bullet.height > -20);
  }

  function updateEnemyBullets(dt) {
    state.enemyFireTimer -= dt;
    if (state.enemyFireTimer <= 0) {
      fireEnemyBullet();
      state.enemyFireTimer = randomRange(CONFIG.enemyFireMin, CONFIG.enemyFireMax);
    }

    for (const bullet of state.enemyBullets) {
      bullet.y += bullet.speed * dt;
    }
    state.enemyBullets = state.enemyBullets.filter((bullet) => bullet.y < CONFIG.height + 20);
  }

  function fireEnemyBullet() {
    const shooters = getBottomShooters();
    if (shooters.length === 0) {
      return;
    }

    const shooter = shooters[Math.floor(Math.random() * shooters.length)];
    state.enemyBullets.push({
      x: shooter.x,
      y: shooter.y + 52,
      width: 6,
      height: 16,
      speed: CONFIG.enemyBulletSpeed + Math.random() * 30
    });
    playEnemyShootSound();
  }

  function getBottomShooters() {
    const columns = new Map();
    for (const enemy of state.enemies) {
      if (!enemy.alive) {
        continue;
      }
      const existing = columns.get(enemy.column);
      if (!existing || enemy.y > existing.y) {
        columns.set(enemy.column, enemy);
      }
    }
    return [...columns.values()];
  }

  function updateEnemies(dt) {
    const aliveEnemies = state.enemies.filter((enemy) => enemy.alive);
    if (aliveEnemies.length === 0) {
      return;
    }

    const speedBoost = (state.roundNumber - 1) * 7 + (state.enemies.length - aliveEnemies.length) * 8;
    const speed = CONFIG.enemyBaseSpeed + speedBoost;
    let leftEdge = Infinity;
    let rightEdge = -Infinity;

    for (const enemy of aliveEnemies) {
      enemy.x += speed * dt * state.enemyDirection;
      enemy.flash = Math.max(0, enemy.flash - dt);
      leftEdge = Math.min(leftEdge, enemy.x - enemy.width / 2);
      rightEdge = Math.max(rightEdge, enemy.x + enemy.width / 2);
    }

    if (rightEdge >= CONFIG.width - 36 || leftEdge <= 36) {
      state.enemyDirection *= -1;
      for (const enemy of aliveEnemies) {
        enemy.x += 14 * state.enemyDirection;
        enemy.y += CONFIG.enemyDrop;
      }
      triggerShake(0.12, 3);
    }

    const lowestEnemy = Math.max(...aliveEnemies.map((enemy) => enemy.y + 74));
    if (lowestEnemy >= CONFIG.enemyBottomLimit) {
      showGameOver();
    }
  }

  function handleCollisions() {
    handleBulletShieldCollisions(state.bullets, false);
    handleBulletShieldCollisions(state.enemyBullets, true);
    handlePlayerBulletEnemyCollisions();
    handleEnemyBulletPlayerCollisions();
  }

  function handleBulletShieldCollisions(bulletCollection, isEnemyBullet) {
    for (let index = bulletCollection.length - 1; index >= 0; index -= 1) {
      const bullet = bulletCollection[index];
      let hitShield = false;

      for (const shield of state.shields) {
        if (damageShield(shield, bullet.x, bullet.y, 12)) {
          hitShield = true;
          break;
        }
      }

      if (hitShield) {
        bulletCollection.splice(index, 1);
        createSparkBurst(bullet.x, bullet.y, isEnemyBullet ? "#ff7ec9" : "#79f7ff", 5);
        playShieldHitSound();
      }
    }
  }

  function handlePlayerBulletEnemyCollisions() {
    for (let bulletIndex = state.bullets.length - 1; bulletIndex >= 0; bulletIndex -= 1) {
      const bullet = state.bullets[bulletIndex];

      for (const enemy of state.enemies) {
        if (!enemy.alive) {
          continue;
        }

        const bounds = getEnemyBounds(enemy);
        if (!pointInRect(bullet.x, bullet.y, bounds)) {
          continue;
        }

        state.bullets.splice(bulletIndex, 1);

        if (enemy.isCorrect) {
          enemy.flash = 0.45;
          state.lives = Math.max(0, state.lives - 1);
          state.score = Math.max(0, state.score - CONFIG.correctHitPenalty);
          playCorrectPenaltySound();
          triggerFlash("#7dff8c", 0.16);
          triggerShake(0.18, 8);
          createSparkBurst(enemy.x, enemy.y + 26, "#7dff8c", 12);
          setMessage(TEXT.correctWarning, "#7dff8c", 1.6);
          updateHud();
          if (state.lives <= 0) {
            showGameOver();
          }
        } else {
          enemy.alive = false;
          state.score += CONFIG.falseHitScore;
          updateHud();
          playEnemyDestroySound();
          triggerFlash(enemy.tint, 0.1);
          triggerShake(0.12, 6);
          createExplosion(enemy.x, enemy.y + 12, enemy.tint);

          if (state.score >= state.targetScore) {
            showVictory();
          }
        }

        break;
      }
    }
  }

  function handleEnemyBulletPlayerCollisions() {
    const player = state.player;
    if (!player || player.invulnerable > 0) {
      return;
    }

    const bounds = {
      x: player.x - player.width / 2,
      y: player.y - player.height / 2,
      width: player.width,
      height: player.height
    };

    for (let bulletIndex = state.enemyBullets.length - 1; bulletIndex >= 0; bulletIndex -= 1) {
      const bullet = state.enemyBullets[bulletIndex];
      if (!pointInRect(bullet.x, bullet.y, bounds)) {
        continue;
      }

      state.enemyBullets.splice(bulletIndex, 1);
      state.lives = Math.max(0, state.lives - 1);
      player.invulnerable = 1;
      updateHud();
      playPlayerHitSound();
      triggerFlash("#ff5f87", 0.18);
      triggerShake(0.18, 10);
      createExplosion(player.x, player.y - 10, "#ff5f87");
      setMessage(TEXT.playerHit, "#ff8f8f", 1.4);

      if (state.lives <= 0) {
        showGameOver();
      }

      break;
    }
  }

  function checkRoundState() {
    const falseEnemiesRemaining = state.enemies.some((enemy) => enemy.alive && !enemy.isCorrect);
    const correctStillAlive = state.enemies.some((enemy) => enemy.alive && enemy.isCorrect);

    if (!correctStillAlive) {
      showGameOver();
      return;
    }

    if (!falseEnemiesRemaining) {
      clearRound();
    }
  }

  function damageShield(shield, hitX, hitY, radius) {
    const cellSize = CONFIG.shieldCellSize;
    const width = shield.cells[0].length * cellSize;
    const height = shield.cells.length * cellSize;

    if (hitX < shield.x || hitX > shield.x + width || hitY < shield.y || hitY > shield.y + height) {
      return false;
    }

    let changed = false;

    for (let row = 0; row < shield.cells.length; row += 1) {
      for (let col = 0; col < shield.cells[row].length; col += 1) {
        if (!shield.cells[row][col]) {
          continue;
        }

        const cellCenterX = shield.x + col * cellSize + cellSize / 2;
        const cellCenterY = shield.y + row * cellSize + cellSize / 2;
        const distance = Math.hypot(hitX - cellCenterX, hitY - cellCenterY);
        if (distance <= radius) {
          shield.cells[row][col] = false;
          changed = true;
        }
      }
    }

    return changed;
  }

  function createExplosion(x, y, color) {
    for (let i = 0; i < 16; i += 1) {
      state.particles.push({
        x,
        y,
        vx: randomRange(-120, 120),
        vy: randomRange(-120, 70),
        life: randomRange(0.25, 0.55),
        size: randomRange(3, 6),
        color
      });
    }
  }

  function createSparkBurst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x,
        y,
        vx: randomRange(-80, 80),
        vy: randomRange(-90, 30),
        life: randomRange(0.15, 0.35),
        size: randomRange(2, 4),
        color
      });
    }
  }

  function triggerShake(time, amount) {
    state.shakeTime = Math.max(state.shakeTime, time);
    state.shakeAmount = Math.max(state.shakeAmount, amount);
  }

  function triggerFlash(color, time) {
    state.flashColor = color;
    state.flashTime = Math.max(state.flashTime, time);
  }

  function setMessage(message, color, time) {
    state.message = message;
    state.messageColor = color;
    state.messageTime = time;
  }

  function canPlaySound() {
    return Boolean(
      state.audio.enabled &&
      state.audio.supported &&
      state.audio.context &&
      state.audio.context.state === "running"
    );
  }

  function playTone(options) {
    if (!canPlaySound()) {
      return;
    }

    const {
      frequency = 440,
      frequencyEnd = frequency,
      type = "square",
      volume = 0.12,
      duration = 0.12,
      attack = 0.003,
      release = 0.08,
      pan = 0,
      delay = 0
    } = options;

    const now = state.audio.context.currentTime + delay;
    const oscillator = state.audio.context.createOscillator();
    const gainNode = state.audio.context.createGain();
    const panNode = createPanNode(state.audio.context, pan);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequencyEnd), now + duration);

    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(volume, now + attack);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration + release);

    oscillator.connect(gainNode);
    gainNode.connect(panNode);
    panNode.connect(state.audio.masterGain);

    oscillator.start(now);
    oscillator.stop(now + duration + release + 0.02);
  }

  function playNoiseBurst(options) {
    if (!canPlaySound()) {
      return;
    }

    const {
      volume = 0.06,
      duration = 0.1,
      playbackRate = 1,
      pan = 0,
      filterFrequency = 1200,
      delay = 0
    } = options;

    const now = state.audio.context.currentTime + delay;
    const source = state.audio.context.createBufferSource();
    const filter = state.audio.context.createBiquadFilter();
    const gainNode = state.audio.context.createGain();
    const panNode = createPanNode(state.audio.context, pan);

    source.buffer = state.audio.noiseBuffer;
    source.playbackRate.setValueAtTime(playbackRate, now);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFrequency, now);
    filter.Q.setValueAtTime(0.9, now);

    gainNode.gain.setValueAtTime(volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(panNode);
    panNode.connect(state.audio.masterGain);

    source.start(now);
    source.stop(now + duration + 0.02);
  }

  function createPanNode(context, pan) {
    if (typeof context.createStereoPanner === "function") {
      const panner = context.createStereoPanner();
      panner.pan.setValueAtTime(clamp(pan, -1, 1), context.currentTime);
      return panner;
    }

    return context.createGain();
  }

  function playPlayerShootSound() {
    playTone({
      frequency: 820,
      frequencyEnd: 310,
      type: "square",
      volume: 0.065,
      duration: 0.07
    });
  }

  function playEnemyShootSound() {
    playTone({
      frequency: 260,
      frequencyEnd: 140,
      type: "sawtooth",
      volume: 0.05,
      duration: 0.09
    });
  }

  function playEnemyDestroySound() {
    playTone({
      frequency: 280,
      frequencyEnd: 70,
      type: "square",
      volume: 0.09,
      duration: 0.12
    });
    playNoiseBurst({
      volume: 0.04,
      duration: 0.11,
      playbackRate: 1.3,
      filterFrequency: 900
    });
  }

  function playCorrectPenaltySound() {
    playTone({
      frequency: 180,
      frequencyEnd: 75,
      type: "triangle",
      volume: 0.11,
      duration: 0.2
    });
    playTone({
      frequency: 230,
      frequencyEnd: 80,
      type: "square",
      volume: 0.06,
      duration: 0.18
    });
  }

  function playPlayerHitSound() {
    playNoiseBurst({
      volume: 0.08,
      duration: 0.14,
      playbackRate: 0.85,
      filterFrequency: 500
    });
    playTone({
      frequency: 160,
      frequencyEnd: 55,
      type: "sawtooth",
      volume: 0.08,
      duration: 0.16
    });
  }

  function playShieldHitSound() {
    playTone({
      frequency: 420,
      frequencyEnd: 210,
      type: "triangle",
      volume: 0.03,
      duration: 0.05
    });
  }

  function playRoundClearSound() {
    const steps = [
      { frequency: 392, end: 392, delay: 0 },
      { frequency: 494, end: 494, delay: 0.09 },
      { frequency: 588, end: 588, delay: 0.18 }
    ];

    for (const step of steps) {
      playTone({
        frequency: step.frequency,
        frequencyEnd: step.end,
        type: "square",
        volume: 0.06,
        duration: 0.08,
        delay: step.delay
      });
    }
  }

  function playStartJingle() {
    const notes = [
      { frequency: 294, delay: 0 },
      { frequency: 392, delay: 0.08 },
      { frequency: 494, delay: 0.16 }
    ];

    for (const note of notes) {
      playTone({
        frequency: note.frequency,
        frequencyEnd: note.frequency,
        type: "square",
        volume: 0.05,
        duration: 0.07,
        delay: note.delay
      });
    }
  }

  function playVictorySound() {
    const notes = [
      { frequency: 392, delay: 0 },
      { frequency: 494, delay: 0.12 },
      { frequency: 588, delay: 0.24 },
      { frequency: 784, delay: 0.36 }
    ];

    for (const note of notes) {
      playTone({
        frequency: note.frequency,
        frequencyEnd: note.frequency,
        type: "square",
        volume: 0.065,
        duration: 0.1,
        delay: note.delay
      });
    }
  }

  function playGameOverSound() {
    const notes = [
      { frequency: 220, end: 200, delay: 0 },
      { frequency: 170, end: 150, delay: 0.12 },
      { frequency: 140, end: 100, delay: 0.24 }
    ];

    for (const note of notes) {
      playTone({
        frequency: note.frequency,
        frequencyEnd: note.end,
        type: "triangle",
        volume: 0.07,
        duration: 0.12,
        delay: note.delay
      });
    }
  }

  function playUiBeep() {
    playTone({
      frequency: 660,
      frequencyEnd: 660,
      type: "square",
      volume: 0.04,
      duration: 0.05
    });
  }

  function draw() {
    ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
    drawBackground();

    ctx.save();
    applyShake();

    drawArenaGlow();
    drawShields();
    drawEnemies();
    drawBullets();
    drawPlayer();
    drawParticles();
    drawMessage();
    ctx.restore();

    drawScanlines();
    drawFlashOverlay();
  }

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    gradient.addColorStop(0, "#060616");
    gradient.addColorStop(0.55, "#09142f");
    gradient.addColorStop(1, "#04040f");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    for (const star of state.stars) {
      ctx.fillStyle = `rgba(255,255,255,${star.alpha})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }

    ctx.fillStyle = "rgba(80, 140, 255, 0.08)";
    ctx.beginPath();
    ctx.arc(160, 120, 120, 0, Math.PI * 2);
    ctx.arc(870, 180, 145, 0, Math.PI * 2);
    ctx.fill();
  }

  function applyShake() {
    if (state.shakeTime <= 0) {
      return;
    }
    const amount = state.shakeAmount * (state.shakeTime / 0.2);
    ctx.translate(randomRange(-amount, amount), randomRange(-amount, amount));
  }

  function drawArenaGlow() {
    ctx.strokeStyle = "rgba(121, 247, 255, 0.18)";
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, CONFIG.width - 52, CONFIG.height - 52);

    ctx.fillStyle = "rgba(255, 225, 92, 0.08)";
    ctx.fillRect(0, CONFIG.height - 110, CONFIG.width, 110);
  }

  function drawShields() {
    const cellSize = CONFIG.shieldCellSize;

    for (const shield of state.shields) {
      for (let row = 0; row < shield.cells.length; row += 1) {
        for (let col = 0; col < shield.cells[row].length; col += 1) {
          if (!shield.cells[row][col]) {
            continue;
          }
          const x = shield.x + col * cellSize;
          const y = shield.y + row * cellSize;
          ctx.fillStyle = "rgba(125, 255, 140, 0.95)";
          ctx.fillRect(x, y, cellSize - 1, cellSize - 1);
          ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
          ctx.fillRect(x, y, cellSize - 2, 2);
        }
      }
    }
  }

  function drawEnemies() {
    for (const enemy of state.enemies) {
      if (!enemy.alive) {
        continue;
      }

      const shipColor = enemy.flash > 0 ? "#ffffff" : enemy.tint;
      drawSprite(SPRITES[enemy.sprite], enemy.x - 16, enemy.y - 16, 4, shipColor);

      const labelX = enemy.x - enemy.labelWidth / 2;
      const labelY = enemy.y + 30;
      ctx.fillStyle = "rgba(11, 18, 38, 0.92)";
      ctx.fillRect(labelX, labelY, enemy.labelWidth, 28);
      ctx.strokeStyle = "rgba(121, 247, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(labelX, labelY, enemy.labelWidth, 28);

      ctx.fillStyle = "#eff7ff";
      ctx.font = "16px 'Lucida Console', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(enemy.label, enemy.x, labelY + 15);
    }
  }

  function drawPlayer() {
    const player = state.player;
    if (!player) {
      return;
    }

    if (player.invulnerable > 0 && Math.floor(player.invulnerable * 12) % 2 === 0) {
      return;
    }

    drawSprite(SPRITES.player, player.x - 18, player.y - 18, 4, "#ffe15c");
    ctx.fillStyle = "#79f7ff";
    ctx.fillRect(player.x - 3, player.y + 6, 6, 10);
  }

  function drawBullets() {
    for (const bullet of state.bullets) {
      ctx.fillStyle = "#79f7ff";
      ctx.fillRect(bullet.x - bullet.width / 2, bullet.y - bullet.height / 2, bullet.width, bullet.height);
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.fillRect(bullet.x - 1, bullet.y - bullet.height / 2, 2, bullet.height);
    }

    for (const bullet of state.enemyBullets) {
      ctx.fillStyle = "#ff7ec9";
      ctx.fillRect(bullet.x - bullet.width / 2, bullet.y - bullet.height / 2, bullet.width, bullet.height);
      ctx.fillStyle = "rgba(255, 225, 92, 0.6)";
      ctx.fillRect(bullet.x - bullet.width / 2, bullet.y - 2, bullet.width, 4);
    }
  }

  function drawParticles() {
    for (const particle of state.particles) {
      const alpha = clamp(particle.life * 2, 0, 1);
      ctx.fillStyle = hexToRgba(particle.color, alpha);
      ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
  }

  function drawMessage() {
    if (!state.message) {
      return;
    }

    ctx.font = "18px 'Lucida Console', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(7, 11, 28, 0.88)";
    ctx.fillRect(CONFIG.width / 2 - 250, 62, 500, 36);
    ctx.strokeStyle = "rgba(255, 225, 92, 0.55)";
    ctx.strokeRect(CONFIG.width / 2 - 250, 62, 500, 36);
    ctx.fillStyle = state.messageColor;
    ctx.fillText(state.message, CONFIG.width / 2, 80);
  }

  function drawScanlines() {
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    for (let y = 0; y < CONFIG.height; y += 4) {
      ctx.fillRect(0, y, CONFIG.width, 1);
    }
    ctx.restore();
  }

  function drawFlashOverlay() {
    if (state.flashTime <= 0) {
      return;
    }

    const alpha = clamp(state.flashTime * 2.8, 0, 0.28);
    ctx.fillStyle = hexToRgba(state.flashColor, alpha);
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  }

  function drawSprite(pattern, x, y, pixelSize, color) {
    ctx.fillStyle = color;
    for (let row = 0; row < pattern.length; row += 1) {
      for (let col = 0; col < pattern[row].length; col += 1) {
        if (pattern[row][col] !== "1") {
          continue;
        }
        ctx.fillRect(x + col * pixelSize, y + row * pixelSize, pixelSize, pixelSize);
      }
    }
  }

  function getEnemyBounds(enemy) {
    return {
      x: enemy.x - enemy.labelWidth / 2,
      y: enemy.y - 20,
      width: enemy.labelWidth,
      height: 80
    };
  }

  function pointInRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
  }

  function estimateLabelWidth(text) {
    return Math.max(108, text.length * 11 + 26);
  }

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function randomInt(min, max) {
    if (max <= min) {
      return min;
    }
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function shuffle(items) {
    for (let index = items.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
    }
    return items;
  }

  function pickUnique(items, count) {
    return items.slice(0, count);
  }

  function hexToRgba(hex, alpha) {
    const value = hex.replace("#", "");
    const normalized = value.length === 3
      ? value.split("").map((char) => char + char).join("")
      : value;
    const red = parseInt(normalized.slice(0, 2), 16);
    const green = parseInt(normalized.slice(2, 4), 16);
    const blue = parseInt(normalized.slice(4, 6), 16);
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  }

  init();
})();
