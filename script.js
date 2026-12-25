// ==================================================
// CZEŚĆ AMIGO
// MOTOR CENTRAL DE APRENDIZAJE Y PROGRESO
// VERSIÓN 6
// ==================================================


// ==================================================
// 1. CONFIGURACIÓN GENERAL
// ==================================================

const STORAGE_KEYS = {
  progress: "cze-amigo-progress-v1",
  cafeMission: "cze-amigo-cafe-mission-v1",
  migration: "cze-amigo-progress-migration-v2",
  level: "cze-amigo-selected-level-v1"
};

const XP_REWARDS = {
  mission: 25,
  lesson: 20,
  challenge: 10,
  dailyReview: 5,
  specialEvaluation: 25
};

const MODULE_SCREENS = {
  vocabulario: "cursos",
  verbos: "cursos",
  gramatica: "cursos",
  ejercicios: "cursos",
  "cafe-mission": "misiones",
  "mission-stage": "misiones",
  "curso-a0": "cursos",
  "curso-a1": "cursos",
  "placement-test": "cursos",
  laboratorio: "laboratorio",
  "integrate-poland": "pasaporte"
};

const AVAILABLE_LEVELS = ["A0", "A1", "A2", "B1", "B2"];


// ==================================================
// 2. RANGOS DE AVENTURA
// ==================================================

const adventureRanks = [
  {
    id: "beginner",
    name: "Principiante",
    icon: "🌱",
    minXP: 0,
    nextXP: 100
  },
  {
    id: "explorer",
    name: "Explorador",
    icon: "🧭",
    minXP: 100,
    nextXP: 250
  },
  {
    id: "traveler",
    name: "Viajero",
    icon: "🏡",
    minXP: 250,
    nextXP: 500
  },
  {
    id: "resident",
    name: "Residente",
    icon: "⭐",
    minXP: 500,
    nextXP: 1000
  },
  {
    id: "poland-friend",
    name: "Amigo de Polonia",
    icon: "🦅",
    minXP: 1000,
    nextXP: null
  }
];

function getRank(xp) {
  let currentRank = adventureRanks[0];

  for (const rank of adventureRanks) {
    if (xp >= rank.minXP) {
      currentRank = rank;
    }
  }

  return currentRank;
}

function getRankProgress(xp) {
  const rank = getRank(xp);
  const index = adventureRanks.indexOf(rank);

  if (rank.nextXP === null) {
    return {
      rank,
      nextRank: null,
      percentage: 100,
      remainingXP: 0,
      currentXP: xp - rank.minXP
    };
  }

  const nextRank = adventureRanks[index + 1];
  const range = rank.nextXP - rank.minXP;
  const earned = xp - rank.minXP;

  return {
    rank,
    nextRank,
    percentage: Math.min(
      100,
      Math.max(0, (earned / range) * 100)
    ),
    remainingXP: Math.max(0, rank.nextXP - xp),
    currentXP: earned
  };
}


// ==================================================
// 3. DEFINICIÓN DE INSIGNIAS
// ==================================================

const badgeDefinitions = [
  {
    id: "first-conversation",
    name: "Primera conversación",
    icon: "💬",
    category: "Conversación",
    description: "Completa tu primera conversación en polaco."
  },
  {
    id: "first-coffee",
    name: "Primer café",
    icon: "☕",
    category: "Aventura",
    description: "Completa la misión Un café en Polonia."
  },
  {
    id: "alphabet-friend",
    name: "Amigo del alfabeto",
    icon: "🔤",
    category: "Gramática",
    description: "Domina las letras y los sonidos básicos."
  },
  {
    id: "consistency",
    name: "Constancia",
    icon: "🔥",
    category: "Constancia",
    description: "Mantén una racha de aprendizaje de 7 días."
  },
  {
    id: "discoverer",
    name: "Descubridor",
    icon: "🗺️",
    category: "Cultura",
    description: "Descubre varios destinos de Polonia."
  },
  {
    id: "word-hawk",
    name: "Halcón de las palabras",
    icon: "🦅",
    category: "Vocabulario",
    description: "Supera tu primer desafío de vocabulario."
  }
];


// ==================================================
// 4. ESTRUCTURA DEL PROGRESO
// ==================================================

function createEmptyProgress() {
  return {
    version: 5,
    xp: 0,
    completedMissions: [],
    completedLessons: [],
    completedChallenges: [],
    rewardedActivities: [],
    learnedWords: [],
    discoveredDestinations: [],
    passportStamps: [],
    badges: [],
    activeDates: [],
    history: [],
    celebratedRanks: []
  };
}

function uniqueArray(value) {
  return Array.isArray(value)
    ? [...new Set(value)]
    : [];
}

function isValidId(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function isValidTitle(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function isValidReward(amount) {
  return (
    Number.isInteger(amount) &&
    amount > 0 &&
    amount <= 10000
  );
}


// ==================================================
// 5. FECHAS Y CALENDARIO
// ==================================================

function getLocalDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function dateToNumber(dateString) {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return NaN;
  }

  const [year, month, day] = dateString.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return NaN;
  }

  return Date.UTC(year, month - 1, day) / 86400000;
}

function getDateDifference(dateA, dateB) {
  return dateToNumber(dateB) - dateToNumber(dateA);
}

function formatDate(dateString) {
  if (typeof dateString !== "string") return "";

  const parts = dateString.split("-");

  if (parts.length !== 3) return dateString;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}


// ==================================================
// 6. NORMALIZACIÓN DE DATOS
// ==================================================

function normalizeProgress(savedProgress) {
  const current = createEmptyProgress();

  if (
    !savedProgress ||
    typeof savedProgress !== "object" ||
    Array.isArray(savedProgress)
  ) {
    return current;
  }

  const savedXP = Number(savedProgress.xp);

  current.xp = Number.isFinite(savedXP)
    ? Math.max(0, Math.floor(savedXP))
    : 0;

  const arrayFields = [
    "completedMissions",
    "completedLessons",
    "completedChallenges",
    "rewardedActivities",
    "discoveredDestinations",
    "passportStamps",
    "badges",
    "celebratedRanks"
  ];

  arrayFields.forEach((field) => {
    if (Array.isArray(savedProgress[field])) {
      current[field] = uniqueArray(
        savedProgress[field].filter(isValidId)
      );
    }
  });

  current.learnedWords = Array.isArray(savedProgress.learnedWords)
    ? savedProgress.learnedWords.filter((word) => (
        word &&
        typeof word === "object" &&
        isValidId(word.id) &&
        isValidTitle(word.word)
      )).map((word) => ({
        id: word.id,
        word: word.word,
        date: Number.isFinite(dateToNumber(word.date))
          ? word.date
          : getLocalDate()
      }))
    : [];

  current.activeDates = uniqueArray(
    Array.isArray(savedProgress.activeDates)
      ? savedProgress.activeDates
      : []
  )
    .filter((date) => Number.isFinite(dateToNumber(date)))
    .sort();

  current.history = Array.isArray(savedProgress.history)
    ? savedProgress.history
        .filter((entry) => (
          entry &&
          typeof entry === "object" &&
          isValidId(entry.id) &&
          isValidTitle(entry.title) &&
          Number.isFinite(dateToNumber(entry.date))
        ))
        .map((entry) => ({
          id: entry.id,
          type: isValidId(entry.type) ? entry.type : "activity",
          title: entry.title,
          date: entry.date,
          xp: Number.isFinite(Number(entry.xp))
            ? Math.max(0, Math.floor(Number(entry.xp)))
            : 0
        }))
        .filter((entry, index, array) => (
          array.findIndex((item) => item.id === entry.id) === index
        ))
        .slice(0, 100)
    : [];

  // Recupera días de actividad respaldados por el historial antes de migrar.
  const historyDates = current.history
    .map((entry) => entry.date)
    .filter((date) => Number.isFinite(dateToNumber(date)));
  current.activeDates = uniqueArray([...current.activeDates, ...historyDates]).sort();

  // Abrir y utilizar la app cuenta como actividad diaria, aunque la sesión
  // no termine en una recompensa de XP.
  registerActiveDayIn(current);

  return current;
}


// ==================================================
// 7. CARGA Y MIGRACIÓN DEL PROGRESO
// ==================================================

function loadProgress() {
  let savedProgress = null;
  let oldMissionCompleted = false;
  let migrationAlreadyDone = false;

  try {
    const rawProgress = localStorage.getItem(
      STORAGE_KEYS.progress
    );

    savedProgress = rawProgress
      ? JSON.parse(rawProgress)
      : null;

    oldMissionCompleted =
      localStorage.getItem(STORAGE_KEYS.cafeMission) === "true";

    migrationAlreadyDone =
      localStorage.getItem(STORAGE_KEYS.migration) === "true";
  } catch (error) {
    console.error("Error leyendo el progreso:", error);
  }

  const current = normalizeProgress(savedProgress);

  const cafeRewardId = "mission:cafe-01";

  if (
    oldMissionCompleted &&
    !current.completedMissions.includes("cafe-01")
  ) {
    current.completedMissions.push("cafe-01");

    if (
      !migrationAlreadyDone &&
      !current.rewardedActivities.includes(cafeRewardId)
    ) {
      current.xp += XP_REWARDS.mission;
      current.rewardedActivities.push(cafeRewardId);
    }
  }

  if (current.completedMissions.includes("cafe-01")) {
    if (!current.rewardedActivities.includes(cafeRewardId)) {
      current.rewardedActivities.push(cafeRewardId);
    }

    if (!current.badges.includes("first-coffee")) {
      current.badges.push("first-coffee");
    }
  }

  current.version = 5;

  try {
    localStorage.setItem(
      STORAGE_KEYS.progress,
      JSON.stringify(current)
    );

    try {
      localStorage.setItem(
        STORAGE_KEYS.migration,
        "true"
      );
    } catch (error) {
      console.error("No se pudo marcar la migración:", error);
    }

    if (current.completedMissions.includes("cafe-01")) {
      try {
        localStorage.setItem(
          STORAGE_KEYS.cafeMission,
          "true"
        );
      } catch (error) {
        console.error("No se pudo actualizar el estado antiguo:", error);
      }
    }
  } catch (error) {
    console.error(
      "No se pudo guardar la migración. Se conservará el estado en memoria:",
      error
    );
  }

  return current;
}

let progress = loadProgress();


// ==================================================
// 8. GUARDADO SEGURO Y TRANSACCIONES
// ==================================================

function commitProgress(mutator, shouldRender = true) {
  if (typeof mutator !== "function") {
    return {
      saved: false,
      progress
    };
  }

  let next;

  try {
    next = JSON.parse(JSON.stringify(progress));
    mutator(next);

    next.version = 5;

    localStorage.setItem(
      STORAGE_KEYS.progress,
      JSON.stringify(next)
    );
  } catch (error) {
    console.error(
      "No se pudo guardar la operación. El progreso anterior se conserva:",
      error
    );

    return {
      saved: false,
      progress
    };
  }

  progress = next;

  if (shouldRender) {
    renderProgress();
  }

  // Notifica a los módulos visuales para que refresquen sus indicadores.
  window.dispatchEvent(new Event("czeamigo:progress-updated"));

  return {
    saved: true,
    progress: next
  };
}


// ==================================================
// 9. HISTORIAL
// ==================================================

function addHistoryEntryTo(target, id, type, title, xp = 0) {
  if (target.history.some((entry) => entry.id === id)) {
    return false;
  }

  target.history.unshift({
    id,
    type,
    title,
    date: getLocalDate(),
    xp
  });

  target.history = target.history.slice(0, 100);

  return true;
}


// ==================================================
// 10. DÍAS ACTIVOS Y RACHA
// ==================================================

function registerActiveDayIn(target) {
  const today = getLocalDate();

  if (!target.activeDates.includes(today)) {
    target.activeDates.push(today);
    target.activeDates.sort();
  }
}

function getActiveDays() {
  return progress.activeDates.length;
}

function getStreakFromDates(dates) {
  const sorted = uniqueArray(dates)
    .filter((date) => Number.isFinite(dateToNumber(date)))
    .sort();

  if (sorted.length === 0) return 0;

  const today = getLocalDate();
  const lastDate = sorted[sorted.length - 1];

  const difference = getDateDifference(lastDate, today);

  if (difference > 1 || difference < 0) {
    return 0;
  }

  let streak = 1;

  for (let i = sorted.length - 1; i > 0; i--) {
    if (
      getDateDifference(sorted[i - 1], sorted[i]) === 1
    ) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

function getStreak() {
  return getStreakFromDates(progress.activeDates);
}


// ==================================================
// 11. INSIGNIAS
// ==================================================

function unlockBadgeIn(target, badgeId) {
  if (target.badges.includes(badgeId)) {
    return false;
  }

  const badge = badgeDefinitions.find(
    (item) => item.id === badgeId
  );

  if (!badge) return false;

  target.badges.push(badgeId);

  addHistoryEntryTo(
    target,
    `badge:${badgeId}`,
    "badge",
    `Nueva insignia: ${badge.name}`,
    0
  );

  return true;
}

function unlockBadge(badgeId) {
  if (!isValidId(badgeId)) return false;

  let unlocked = false;

  const result = commitProgress((target) => {
    unlocked = unlockBadgeIn(target, badgeId);
  });

  return result.saved && unlocked;
}

function checkBadgeMilestonesIn(target) {
  if (getStreakFromDates(target.activeDates) >= 7) {
    unlockBadgeIn(target, "consistency");
  }

  if (target.discoveredDestinations.length >= 3) {
    unlockBadgeIn(target, "discoverer");
  }
}

function getBadgeStatus(badgeId) {
  const unlocked = progress.badges.includes(badgeId);

  if (unlocked) return "conseguida";

  if (badgeId === "consistency") {
    const streak = getStreak();

    if (streak > 0 && streak < 7) {
      return "en progreso";
    }
  }

  if (badgeId === "discoverer") {
    const count = progress.discoveredDestinations.length;

    if (count > 0 && count < 3) {
      return "en progreso";
    }
  }

  if (
    badgeId === "word-hawk" &&
    progress.completedChallenges.length > 0
  ) {
    return "en progreso";
  }

  return "pendiente";
}


// ==================================================
// 12. REGISTRO DE ACTIVIDADES
// ==================================================

function registerActivity(
  activityId,
  title,
  type = "practice"
) {
  if (
    !isValidId(activityId) ||
    !isValidTitle(title) ||
    !isValidId(type)
  ) {
    return false;
  }

  const result = commitProgress((target) => {
    const today = getLocalDate();

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `activity:${type}:${activityId}:${today}`,
      type,
      title,
      0
    );

    checkBadgeMilestonesIn(target);
  });

  return result.saved;
}


// ==================================================
// 13. CELEBRACIÓN DE NUEVO RANGO
// ==================================================

function showRankCelebration(rank) {
  if (!rank || !document.body) return;

  const previous = document.getElementById(
    "cze-rank-celebration"
  );

  if (previous) previous.remove();

  const overlay = document.createElement("div");
  overlay.id = "cze-rank-celebration";

  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "9999",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    background: "rgba(35, 25, 15, 0.72)"
  });

  const panel = document.createElement("div");

  Object.assign(panel.style, {
    width: "100%",
    maxWidth: "380px",
    padding: "28px 22px",
    borderRadius: "24px",
    background: "#FFF0D5",
    color: "#49301F",
    textAlign: "center",
    boxShadow: "0 15px 50px rgba(0,0,0,0.25)"
  });

  const mascot = document.createElement("div");
  mascot.textContent = "🦅";
  mascot.style.fontSize = "64px";

  const eyebrow = document.createElement("p");
  eyebrow.textContent = "¡NUEVO RANGO!";
  eyebrow.style.fontWeight = "800";
  eyebrow.style.letterSpacing = "2px";

  const icon = document.createElement("div");
  icon.textContent = rank.icon;
  icon.style.fontSize = "48px";

  const heading = document.createElement("h2");
  heading.textContent = `¡Ahora eres ${rank.name}!`;

  const description = document.createElement("p");
  description.textContent =
    "Tu aventura por Polonia continúa. ¡Sigue aprendiendo!";

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "¡Continuar!";
  button.className = "primary-button";

  button.addEventListener("click", () => {
    overlay.remove();
  });

  panel.append(
    mascot,
    eyebrow,
    icon,
    heading,
    description,
    button
  );

  overlay.appendChild(panel);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      overlay.remove();
    }
  });

  document.body.appendChild(overlay);

  button.focus();
}


// ==================================================
// 14. MOTOR CENTRAL DE XP
// ==================================================

function awardXP(
  activityId,
  amount,
  title,
  type = "practice"
) {
  if (
    !isValidId(activityId) ||
    !isValidTitle(title) ||
    !isValidReward(amount) ||
    !isValidId(type)
  ) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null,
      saved: false,
      invalid: true
    };
  }

  const rewardId = `${type}:${activityId}`;

  if (progress.rewardedActivities.includes(rewardId)) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null,
      saved: true,
      duplicate: true
    };
  }

  let result = {
    awarded: false,
    amount: 0,
    rankUp: null,
    saved: false
  };

  const transaction = commitProgress((target) => {
    const previousRank = getRank(target.xp);

    target.rewardedActivities.push(rewardId);
    target.xp += amount;


    addHistoryEntryTo(
      target,
      `reward:${rewardId}`,
      type,
      title,
      amount
    );

    const newRank = getRank(target.xp);

    if (
      newRank.id !== previousRank.id &&
      !target.celebratedRanks.includes(newRank.id)
    ) {
      target.celebratedRanks.push(newRank.id);
      result.rankUp = newRank;
    }

    checkBadgeMilestonesIn(target);

    result.awarded = true;
    result.amount = amount;
  });

  result.saved = transaction.saved;

  if (!transaction.saved) {
    result.awarded = false;
    result.amount = 0;
    result.rankUp = null;
  }

  if (result.saved && result.rankUp) {
    showRankCelebration(result.rankUp);
  }

  if (result.awarded) {
    window.dispatchEvent(new CustomEvent("czeamigo:xp-awarded", {
      detail: { amount: result.amount, title, type, rankUp: result.rankUp?.name || null }
    }));
  }

  return result;
}


// ==================================================
// 15. COMPLETAR MISIONES, LECCIONES Y DESAFÍOS
// ==================================================

function completeRewardedActivity({
  activityId,
  title,
  amount,
  type,
  completedField,
  historyTitle,
  badgeId = null
}) {
  if (
    !isValidId(activityId) ||
    !isValidTitle(title) ||
    !isValidReward(amount) ||
    !isValidId(type) ||
    ![
      "completedMissions",
      "completedLessons",
      "completedChallenges"
    ].includes(completedField)
  ) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null,
      saved: false,
      invalid: true
    };
  }

  const rewardId = `${type}:${activityId}`;

  const wasCompleted =
    progress[completedField].includes(activityId);

  const wasRewarded =
    progress.rewardedActivities.includes(rewardId);

  let result = {
    awarded: false,
    amount: 0,
    rankUp: null,
    saved: false
  };

  const transaction = commitProgress((target) => {
    const previousRank = getRank(target.xp);

    if (!target[completedField].includes(activityId)) {
      target[completedField].push(activityId);
    }

    if (!target.rewardedActivities.includes(rewardId)) {
      target.rewardedActivities.push(rewardId);
    }

    const canAward = !wasCompleted && !wasRewarded;

    if (canAward) {
      target.xp += amount;

      addHistoryEntryTo(
        target,
        `reward:${rewardId}`,
        type,
        historyTitle,
        amount
      );

      registerActiveDayIn(target);

      result.awarded = true;
      result.amount = amount;
    } else {
      registerActiveDayIn(target);

      addHistoryEntryTo(
        target,
        `activity:${type}:${activityId}:${getLocalDate()}`,
        type,
        `Práctica: ${title}`,
        0
      );
    }

    const newRank = getRank(target.xp);

    if (
      result.awarded &&
      newRank.id !== previousRank.id &&
      !target.celebratedRanks.includes(newRank.id)
    ) {
      target.celebratedRanks.push(newRank.id);
      result.rankUp = newRank;
    }

    if (badgeId) {
      unlockBadgeIn(target, badgeId);
    }

    checkBadgeMilestonesIn(target);
  });

  result.saved = transaction.saved;

  if (!transaction.saved) {
    result.awarded = false;
    result.amount = 0;
    result.rankUp = null;
  }

  if (result.saved && result.rankUp) {
    showRankCelebration(result.rankUp);
  }

  if (result.awarded) {
    window.dispatchEvent(new CustomEvent("czeamigo:xp-awarded", {
      detail: { amount: result.amount, title, type, rankUp: result.rankUp?.name || null }
    }));
  }

  return result;
}


// ==================================================
// 16. COMPLETAR UNA MISIÓN
// ==================================================

function completeMission(
  missionId,
  title,
  amount = XP_REWARDS.mission
) {
  return completeRewardedActivity({
    activityId: missionId,
    title,
    amount,
    type: "mission",
    completedField: "completedMissions",
    historyTitle: `Misión completada: ${title}`,
    badgeId: missionId === "cafe-01"
      ? "first-coffee"
      : null
  });
}


// ==================================================
// 17. COMPLETAR UNA LECCIÓN
// ==================================================

function completeLesson(
  lessonId,
  title,
  amount = XP_REWARDS.lesson
) {
  return completeRewardedActivity({
    activityId: lessonId,
    title,
    amount,
    type: "lesson",
    completedField: "completedLessons",
    historyTitle: `Lección completada: ${title}`
  });
}


// ==================================================
// 18. CONVERSACIONES Y ALFABETO
// ==================================================

function completeConversation(
  conversationId,
  title,
  amount = XP_REWARDS.lesson
) {
  return completeRewardedActivity({
    activityId: conversationId,
    title,
    amount,
    type: "lesson",
    completedField: "completedLessons",
    historyTitle: `Conversación completada: ${title}`,
    badgeId: "first-conversation"
  });
}

function completeAlphabetLesson(
  lessonId,
  title,
  amount = XP_REWARDS.lesson
) {
  return completeRewardedActivity({
    activityId: lessonId,
    title,
    amount,
    type: "lesson",
    completedField: "completedLessons",
    historyTitle: `Lección del alfabeto completada: ${title}`
  });
}


// ==================================================
// 19. DESAFÍOS Y REPASOS
// ==================================================

function completeChallenge(
  challengeId,
  title,
  amount = XP_REWARDS.challenge
) {
  return completeRewardedActivity({
    activityId: challengeId,
    title,
    amount,
    type: "challenge",
    completedField: "completedChallenges",
    historyTitle: `Desafío completado: ${title}`
  });
}

function completeVocabularyChallenge(
  challengeId,
  title,
  amount = XP_REWARDS.challenge
) {
  return completeRewardedActivity({
    activityId: challengeId,
    title,
    amount,
    type: "challenge",
    completedField: "completedChallenges",
    historyTitle: `Desafío de vocabulario completado: ${title}`,
    badgeId: "word-hawk"
  });
}

function completeDailyReview(
  reviewId,
  title,
  amount = XP_REWARDS.dailyReview
) {
  return awardXP(
    reviewId,
    amount,
    `Repaso diario: ${title}`,
    "daily-review"
  );
}

function completeSpecialEvaluation(
  evaluationId,
  title,
  amount = XP_REWARDS.specialEvaluation
) {
  return awardXP(
    evaluationId,
    amount,
    `Evaluación superada: ${title}`,
    "special-evaluation"
  );
}


// ==================================================
// 20. REGISTRO DE VOCABULARIO
// ==================================================

function registerWord(wordId, word) {
  if (
    !isValidId(wordId) ||
    !isValidTitle(word)
  ) {
    return false;
  }

  if (
    progress.learnedWords.some(
      (item) => item.id === wordId
    )
  ) {
    return false;
  }

  const result = commitProgress((target) => {
    target.learnedWords.push({
      id: wordId,
      word: word.trim(),
      date: getLocalDate()
    });

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `word:${wordId}`,
      "vocabulary",
      `Nueva palabra: ${word}`,
      0
    );

    checkBadgeMilestonesIn(target);
  });

  return result.saved;
}


// ==================================================
// 21. PASAPORTE Y DESTINOS
// ==================================================

function discoverDestination(destinationId, title) {
  if (
    !isValidId(destinationId) ||
    !isValidTitle(title)
  ) {
    return false;
  }

  if (progress.discoveredDestinations.includes(destinationId)) {
    return false;
  }

  const result = commitProgress((target) => {
    target.discoveredDestinations.push(destinationId);

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `destination:${destinationId}`,
      "passport",
      `Destino descubierto: ${title}`,
      0
    );

    checkBadgeMilestonesIn(target);
  });

  return result.saved;
}

function addPassportStamp(stampId, title) {
  if (
    !isValidId(stampId) ||
    !isValidTitle(title)
  ) {
    return false;
  }

  if (progress.passportStamps.includes(stampId)) {
    return false;
  }

  const result = commitProgress((target) => {
    target.passportStamps.push(stampId);

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `stamp:${stampId}`,
      "passport",
      `Nuevo sello: ${title}`,
      0
    );

    checkBadgeMilestonesIn(target);
  });

  return result.saved;
}


// ==================================================
// 22. NIVELES Y PANTALLAS DE CURSOS
// ==================================================

function getSelectedLevel() {
  try {
    const savedLevel = localStorage.getItem(
      STORAGE_KEYS.level
    );

    if (AVAILABLE_LEVELS.includes(savedLevel)) {
      return savedLevel;
    }
  } catch (error) {
    console.error("No se pudo leer el nivel:", error);
  }

  return "A0";
}

let selectedLevel = getSelectedLevel();

const COURSE_LEVEL_INFO = {
  A0: { title: "A0 · Primeros pasos (Pre-A1)", description: "Empieza desde cero y familiarízate con los sonidos, las palabras y las primeras interacciones en polaco.", status: "6 unidades · 18 lecciones disponibles" },
  A1: { title: "A1 · Principiante", description: "Construye conversaciones sencillas sobre ti, tu familia y tu vida cotidiana.", status: "6 unidades · 18 lecciones disponibles" },
  A2: { title: "A2 · Básico", description: "Desenvuélvete en intercambios habituales y comunica necesidades, experiencias y planes.", status: "Programa diseñado · lecciones en desarrollo" },
  B1: { title: "B1 · Intermedio", description: "Comunícate con independencia sobre temas conocidos, experiencias y opiniones.", status: "Programa diseñado · lecciones en desarrollo" },
  B2: { title: "B2 · Intermedio avanzado", description: "Comprende textos complejos y participa con fluidez en conversaciones y debates.", status: "Programa diseñado · lecciones en desarrollo" }
};

const COURSE_CURRICULA = {
  A2: [
    { title: "La vida diaria y el bienestar", objective: "Contar rutinas, hábitos, necesidades y estados de salud.", contents: ["Rutinas y frecuencia", "Pasado y futuro en situaciones habituales", "Verbos reflexivos y aspecto verbal introductorio", "Citas, síntomas y consejos sencillos"] },
    { title: "La vivienda y el entorno", objective: "Describir dónde vives, comparar lugares y explicar cómo llegar.", contents: ["Habitaciones, muebles y servicios", "Locativo y preposiciones frecuentes", "Adjetivos y comparativos", "Indicaciones y ubicación"] },
    { title: "Compras, comida y servicios", objective: "Resolver compras y gestiones cotidianas con más autonomía.", contents: ["Cantidades, precios y envases", "Acusativo y genitivo en usos frecuentes", "Peticiones corteses y reclamaciones sencillas", "Menús, tiendas y servicios"] },
    { title: "Viajes y desplazamientos", objective: "Organizar desplazamientos y explicar experiencias de viaje.", contents: ["Transporte, horarios y billetes", "Direcciones y movimiento", "Pasado y futuro en narraciones breves", "Problemas habituales durante un viaje"] },
    { title: "Experiencias, planes y relaciones", objective: "Hablar de lo que ocurrió, de lo que te gustaría hacer y de tus relaciones.", contents: ["Aspecto verbal en contextos frecuentes", "Planes, invitaciones y acuerdos", "Condicional en fórmulas habituales", "Conectores para ordenar una narración"] },
    { title: "Trabajo y vida en sociedad", objective: "Participar en intercambios previsibles del trabajo y de la vida pública.", contents: ["Tareas, horarios y responsabilidades", "Instrucciones y peticiones", "Formularios y mensajes breves", "Proyecto integrador: resolver una semana de situaciones reales"] }
  ],
  B1: [
    { title: "Historias y experiencias personales", objective: "Narrar acontecimientos y explicar cómo se desarrollaron.", contents: ["Contraste de aspecto y tiempos verbales", "Secuencia temporal y conectores", "Relatos de experiencias y cambios", "Comprensión de relatos orales naturales y adaptados"] },
    { title: "Trabajo, estudios y comunicación formal", objective: "Desenvolverte en contextos laborales y educativos con registro adecuado.", contents: ["Correos y solicitudes", "Reuniones, entrevistas y tareas", "Condicional y estructuras de cortesía", "Explicar procesos y responsabilidades"] },
    { title: "Opiniones, acuerdos y desacuerdos", objective: "Expresar y justificar opiniones, negociar y responder a argumentos.", contents: ["Conectores de causa, consecuencia y contraste", "Dar razones y ejemplos", "Matizar afirmaciones y mostrar acuerdo", "Debates guiados sobre temas conocidos"] },
    { title: "Sociedad, cultura y medios", objective: "Comprender las ideas principales de textos y conversaciones sobre asuntos actuales.", contents: ["Noticias y textos divulgativos", "Resumir información y distinguir hechos de opiniones", "Vocabulario social y cultural", "Estilo indirecto en contextos frecuentes"] },
    { title: "Problemas y soluciones", objective: "Explicar dificultades, proponer soluciones y gestionar situaciones imprevistas.", contents: ["Reclamaciones y trámites", "Hipótesis y consecuencias", "Explicar ventajas y desventajas", "Conversaciones de resolución de problemas"] },
    { title: "Comunicación independiente", objective: "Integrar las destrezas para actuar con autonomía en situaciones conocidas.", contents: ["Presentaciones orales estructuradas", "Textos narrativos y argumentativos", "Comprensión de audio de extensión media", "Proyecto final con interacción y mediación"] }
  ],
  B2: [
    { title: "Precisión, matices y registros", objective: "Elegir expresiones y registros adecuados a la intención y al interlocutor.", contents: ["Aspecto verbal y prefijación con mayor precisión", "Colocaciones y fraseología frecuente", "Registro formal, neutro y coloquial", "Reformulación y corrección de ambigüedades"] },
    { title: "Argumentación y debate", objective: "Defender una postura, evaluar argumentos y responder con espontaneidad.", contents: ["Estructuras complejas y subordinación", "Concesión, condición y contraste", "Argumentos, contraargumentos y ejemplos", "Debates con turnos e interrupciones naturales"] },
    { title: "Medios, análisis y pensamiento crítico", objective: "Comprender textos extensos y reconocer perspectivas e implicaciones.", contents: ["Artículos, entrevistas y reportajes", "Inferencias, tono e intención", "Síntesis de fuentes y paráfrasis", "Vocabulario abstracto y polisemia contextual"] },
    { title: "Comunicación profesional y académica", objective: "Producir textos claros, cohesionados y adecuados a objetivos complejos.", contents: ["Informes, propuestas y correspondencia formal", "Exposiciones y preguntas de seguimiento", "Cohesión, coherencia y precisión léxica", "Revisión y edición de textos propios"] },
    { title: "Cultura, sociedad y discurso", objective: "Participar en conversaciones sobre temas abstractos y culturales.", contents: ["Expresiones idiomáticas en contexto", "Metáforas y referencias culturales", "Registro y pragmática", "Interpretar y comentar textos de opinión"] },
    { title: "Proyecto de dominio B2", objective: "Demostrar un uso independiente, fluido y flexible del polaco en tareas integradas.", contents: ["Comprensión de audio y textos complejos", "Presentación y defensa de una propuesta", "Interacción espontánea y negociación", "Texto argumentativo y tarea final integrada"] }
  ]
};

const COURSE_COMPETENCIES = [
  { title: "Comprensión auditiva", description: "Entender instrucciones, conversaciones, anuncios y materiales orales adecuados al nivel.", icon: "🎧" },
  { title: "Comprensión lectora", description: "Localizar información, comprender ideas y reconocer intención y estructura en textos.", icon: "📖" },
  { title: "Expresión e interacción oral", description: "Hablar, responder, mantener turnos, pedir aclaraciones y resolver situaciones.", icon: "🗣️" },
  { title: "Expresión e interacción escrita", description: "Escribir mensajes y textos adecuados al propósito, con vocabulario y gramática del nivel.", icon: "✍️" }
];

function renderLevelSelection() {
  document.querySelectorAll(".level-card").forEach((card) => {
    const levelName = (
      card.dataset.level ||
      card.textContent.trim().match(/A0|A1|A2|B1|B2/)?.[0]
    );

    const selected = levelName === selectedLevel;

    card.classList.toggle("selected", selected);
    card.setAttribute("aria-pressed", String(selected));
  });
}


// Crea una pantalla independiente para cada nivel.
// No modifica ni elimina el contenido de los otros módulos.

function createCourseLevelScreen(level) {
  const screenId = `curso-${level.toLowerCase()}`;

  let screen = document.querySelector(
    `[data-screen="${screenId}"]`
  );

  if (screen) return screen;

  screen = document.createElement("section");
  screen.id = screenId;
  screen.className = "app-screen course-level-screen";
  screen.dataset.screen = screenId;
  screen.hidden = true;

  const info = COURSE_LEVEL_INFO[level];

  const introduction = document.createElement("div");
  introduction.className = "course-introduction";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = `CURSO DE POLACO · NIVEL ${level}`;

  const heading = document.createElement("h1");
  heading.textContent = info.title;

  const description = document.createElement("p");
  description.textContent = info.description;

  introduction.append(
    eyebrow,
    heading,
    description
  );

  const information = document.createElement("div");
  information.className = "course-information";

  const status = document.createElement("p");
  status.textContent = info.status;

  const explanation = document.createElement("p");
  explanation.textContent =
    "Este es el itinerario académico del nivel. Las unidades muestran los objetivos y contenidos previstos; las lecciones y evaluaciones se habilitarán cuando estén desarrolladas y revisadas.";

  information.append(status, explanation);

  const curriculum = COURSE_CURRICULA[level];
  if (curriculum) {
    const roadmap = document.createElement("section");
    roadmap.className = "section-block course-curriculum";
    const roadmapHeading = document.createElement("div");
    roadmapHeading.className = "section-heading";
    const roadmapTitle = document.createElement("h2");
    roadmapTitle.textContent = "Itinerario de aprendizaje";
    const roadmapIntro = document.createElement("p");
    roadmapIntro.textContent = "Seis unidades progresivas con objetivos comunicativos, gramática en contexto y práctica de situaciones reales.";
    roadmapHeading.append(roadmapTitle, roadmapIntro);
    roadmap.appendChild(roadmapHeading);

    const unitGrid = document.createElement("div");
    unitGrid.className = "course-units course-roadmap-grid";
    curriculum.forEach((unit, index) => {
      const article = document.createElement("article");
      article.className = "unit-card course-roadmap-card";
      const number = document.createElement("div");
      number.className = "unit-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const content = document.createElement("div");
      content.className = "unit-content";
      const label = document.createElement("span");
      label.className = "level-label";
      label.textContent = "UNIDAD " + String(index + 1).padStart(2, "0");
      const title = document.createElement("h3");
      title.textContent = unit.title;
      const objective = document.createElement("p");
      objective.textContent = unit.objective;
      const list = document.createElement("ul");
      unit.contents.forEach((item) => {
        const listItem = document.createElement("li");
        listItem.textContent = item;
        list.appendChild(listItem);
      });
      const unitStatus = document.createElement("span");
      unitStatus.className = "unit-status";
      unitStatus.textContent = "Contenido en desarrollo";
      content.append(label, title, objective, list, unitStatus);
      article.append(number, content);
      unitGrid.appendChild(article);
    });
    roadmap.appendChild(unitGrid);

    const competencyHeading = document.createElement("div");
    competencyHeading.className = "section-heading";
    const competencyTitle = document.createElement("h2");
    competencyTitle.textContent = "Qué aprenderás a hacer";
    const competencyIntro = document.createElement("p");
    competencyIntro.textContent = "El dominio del nivel se comprobará con tareas de recepción, producción e interacción.";
    competencyHeading.append(competencyTitle, competencyIntro);
    roadmap.appendChild(competencyHeading);

    const competencyGrid = document.createElement("div");
    competencyGrid.className = "course-competency-grid";
    COURSE_COMPETENCIES.forEach((competency) => {
      const card = document.createElement("article");
      card.className = "course-competency-card";
      const icon = document.createElement("span");
      icon.className = "course-competency-icon";
      icon.textContent = competency.icon;
      const title = document.createElement("h3");
      title.textContent = competency.title;
      const description = document.createElement("p");
      description.textContent = competency.description;
      card.append(icon, title, description);
      competencyGrid.appendChild(card);
    });
    roadmap.appendChild(competencyGrid);

    const assessmentNote = document.createElement("p");
    assessmentNote.className = "course-assessment-note";
    assessmentNote.textContent = "La acreditación interna del nivel exigirá completar el programa y superar una evaluación final integrada. Esta acreditación de Cześć Amigo no sustituye el certificado oficial de lengua polaca.";
    roadmap.appendChild(assessmentNote);
    screen.appendChild(roadmap);
  }

  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.className = "primary-button";
  backButton.textContent = "← Volver a cursos";

  backButton.addEventListener("click", () => {
    navigateTo("cursos");
  });

  screen.prepend(introduction, information);
  screen.appendChild(backButton);

  const mainElement = document.querySelector("main");

  if (!mainElement) {
    console.error("No se encontró el elemento principal de la aplicación.");
    return null;
  }

  mainElement.appendChild(screen);

  return screen;
}



/* PRUEBA DE NIVELACIÓN: orienta, nunca bloquea */
const PLACEMENT_QUESTIONS = [
  {
    "level": "A0",
    "question": "Lees: «Przepraszam, czy mówi pani po hiszpańsku?». ¿Qué quiere saber la persona?",
    "options": [
      "Si la mujer habla español.",
      "Si la mujer es de España.",
      "Si la mujer entiende polaco."
    ],
    "correct": 0,
    "explanation": "Czy mówi pani po hiszpańsku? pregunta si la mujer habla español."
  },
  {
    "level": "A0",
    "question": "Estás en una tienda y el vendedor pregunta: «Coś jeszcze?». ¿Qué significa?",
    "options": [
      "¿Algo más?",
      "¿Cuánto cuesta?",
      "¿Está cerrado?"
    ],
    "correct": 0,
    "explanation": "Coś jeszcze? se utiliza para preguntar si necesitas algo más."
  },
  {
    "level": "A0",
    "question": "Completa la respuesta natural: «Skąd jesteś?» — «___ Kolumbii» (¿De dónde eres? — De Colombia).",
    "options": [
      "Jestem z",
      "Jestem do",
      "Jestem na"
    ],
    "correct": 0,
    "explanation": "Para indicar procedencia se usa być + z y el genitivo: z Kolumbii."
  },
  {
    "level": "A0",
    "question": "Quieres decir que hoy no trabajas porque es tu día libre. ¿Qué frase encaja?",
    "options": [
      "Dzisiaj nie pracuję, mam wolne.",
      "Wczoraj pracuję, mam wolny.",
      "Jutro nie pracowałem, mam wolne."
    ],
    "correct": 0,
    "explanation": "Dzisiaj nie pracuję, mam wolne significa que hoy no trabajas y tienes el día libre."
  },
  {
    "level": "A1",
    "question": "Completa: «Czy możesz ___ mi ten adres?» (¿Puedes mostrarme esta dirección?).",
    "options": [
      "pokazać",
      "pokazuję",
      "pokazałem"
    ],
    "correct": 0,
    "explanation": "Después de móc se usa infinitivo: możesz pokazać."
  },
  {
    "level": "A1",
    "question": "Elige la frase correcta para decir «No tengo tiempo para cocinar hoy».",
    "options": [
      "Nie mam dziś czasu gotować.",
      "Nie jestem dziś czas gotować.",
      "Nie mam dziś czas na gotuję."
    ],
    "correct": 0,
    "explanation": "Negar mam exige genitivo: nie mam czasu. Gotować es infinitivo."
  },
  {
    "level": "A1",
    "question": "Completa: «Mieszkam ___ małym mieszkaniu niedaleko centrum».",
    "options": [
      "w",
      "do",
      "z"
    ],
    "correct": 0,
    "explanation": "La ubicación dentro de un lugar se expresa con w + locativo: w małym mieszkaniu."
  },
  {
    "level": "A1",
    "question": "Tu compañero pregunta «Czy już wysłałeś dokumenty?». ¿Qué respuesta indica que todavía no, pero lo harás?",
    "options": [
      "Jeszcze nie, wyślę je po pracy.",
      "Nie, wysyłałem je wczoraj.",
      "Tak, wysyłam je jutro."
    ],
    "correct": 0,
    "explanation": "Jeszcze nie significa todavía no; wyślę expresa una acción futura."
  },
  {
    "level": "A2",
    "question": "Completa: «___ wcześniej, zdążylibyśmy na pociąg» (Si hubiéramos salido antes, habríamos llegado al tren).",
    "options": [
      "Gdybyśmy wyszli",
      "Gdy wyszliśmy",
      "Gdybyśmy wychodzimy"
    ],
    "correct": 0,
    "explanation": "La hipótesis irreal pasada requiere gdybyśmy + participio: gdybyśmy wyszli."
  },
  {
    "level": "A2",
    "question": "¿Qué frase expresa que llevas dos años viviendo en Polonia?",
    "options": [
      "Mieszkam w Polsce od dwóch lat.",
      "Mieszkam w Polsce przez dwa lata temu.",
      "Zamieszkałem w Polsce za dwa lata."
    ],
    "correct": 0,
    "explanation": "Od dwóch lat con presente expresa una situación que comenzó hace dos años y continúa."
  },
  {
    "level": "A2",
    "question": "Elige la forma correcta: «Nie mogłem wejść do budynku, ponieważ ___ klucz».",
    "options": [
      "zgubiłem",
      "zgubiłem się",
      "zgubiłbym"
    ],
    "correct": 0,
    "explanation": "Zgubiłem klucz significa perdí la llave; zgubiłem się significa me perdí."
  },
  {
    "level": "A2",
    "question": "En una oficina te dicen: «Proszę złożyć wniosek najpóźniej do piątku». ¿Qué debes hacer?",
    "options": [
      "Presentar la solicitud como máximo el viernes.",
      "Recoger la solicitud después del viernes.",
      "Esperar hasta que la oficina te llame."
    ],
    "correct": 0,
    "explanation": "Złożyć wniosek es presentar una solicitud; najpóźniej do piątku fija el límite máximo."
  },
  {
    "level": "B1",
    "question": "Completa: «Nie przypuszczałem, że sprawa ___ aż tyle czasu».",
    "options": [
      "zajmie",
      "zajmowała się",
      "zajmując"
    ],
    "correct": 0,
    "explanation": "Zajmie expresa aquí el tiempo que acabará requiriendo el asunto; la oración presenta una previsión pasada sobre el futuro."
  },
  {
    "level": "B1",
    "question": "¿Qué implica «Mimo wcześniejszych zapewnień termin nie został dotrzymany»?",
    "options": [
      "Aunque antes lo habían asegurado, no se cumplió el plazo.",
      "El plazo se cumplió gracias a las promesas anteriores.",
      "Todavía no se ha fijado ningún plazo."
    ],
    "correct": 0,
    "explanation": "Mimo wcześniejszych zapewnień introduce un contraste; termin nie został dotrzymany significa que no se cumplió el plazo."
  },
  {
    "level": "B1",
    "question": "Completa: «Gdyby urząd poinformował mnie o brakach, ___ dokumenty na czas».",
    "options": [
      "uzupełniłbym",
      "uzupełniam",
      "uzupełniłem"
    ],
    "correct": 0,
    "explanation": "La condición irreal se construye con gdyby + pasado y el condicional uzupełniłbym."
  },
  {
    "level": "B1",
    "question": "En el contexto laboral, ¿qué significa «Musimy uzgodnić szczegóły, zanim podejmiemy decyzję»?",
    "options": [
      "Tenemos que acordar los detalles antes de tomar una decisión.",
      "Debemos anunciar la decisión antes de conocer los detalles.",
      "Ya acordamos los detalles después de decidir."
    ],
    "correct": 0,
    "explanation": "Uzgodnić szczegóły es acordar los detalles; zanim indica que esto debe ocurrir antes de decidir."
  },
  {
    "level": "B2",
    "question": "Elige la reformulación más fiel de «Nie bez znaczenia pozostaje fakt, że koszty stale rosną». ",
    "options": [
      "No deja de ser importante que los costes aumenten constantemente.",
      "Los costes aumentan, pero carecen por completo de importancia.",
      "Es imposible determinar si los costes han cambiado."
    ],
    "correct": 0,
    "explanation": "Nie bez znaczenia es una expresión formal que significa que algo sí es relevante o importante."
  },
  {
    "level": "B2",
    "question": "Completa: «Jakkolwiek przekonująco by to ___, nie zmienia to istoty problemu».",
    "options": [
      "brzmiało",
      "brzmiący",
      "zabrzmieć"
    ],
    "correct": 0,
    "explanation": "Jakkolwiek + forma verbal en pasado de subjuntivo/concesiva: jakkolwiek by to brzmiało."
  },
  {
    "level": "B2",
    "question": "¿Qué comunica «Trudno oprzeć się wrażeniu, że decyzję podjęto pochopnie»?",
    "options": [
      "Es difícil evitar la impresión de que la decisión se tomó precipitadamente.",
      "Está demostrado que la decisión se tomó tras un análisis exhaustivo.",
      "No existe ninguna impresión sobre cómo se tomó la decisión."
    ],
    "correct": 0,
    "explanation": "Trudno oprzeć się wrażeniu expresa que cuesta evitar cierta impresión; pochopnie significa precipitadamente."
  },
  {
    "level": "B2",
    "question": "Completa: «Nie doszłoby do nieporozumienia, gdyby obie strony ___ swoje stanowiska precyzyjniej».",
    "options": [
      "przedstawiły",
      "przedstawią",
      "przedstawiają"
    ],
    "correct": 0,
    "explanation": "Es una hipótesis irreal del pasado: gdyby + forma pasada plural (przedstawiły) y condicional doszłoby."
  }
];
let placementTestState = null;
function createPlacementTestScreen() {
  let screen = document.querySelector('[data-screen="placement-test"]');
  if (screen) return screen;
  screen = document.createElement("section");
  screen.id = "placement-test";
  screen.className = "app-screen course-level-screen";
  screen.dataset.screen = "placement-test";
  screen.hidden = true;
  const main = document.querySelector("main");
  if (main) main.appendChild(screen);
  return screen;
}
function renderPlacementIntro() {
  const screen = createPlacementTestScreen();
  placementTestState = {index:0,answers:[]};
  screen.innerHTML = '<section class="page-heading"><button type="button" class="back-button" data-placement-action="back">← Volver a cursos</button><span class="eyebrow">TU PUNTO DE PARTIDA</span><h1>Prueba de nivelación</h1><p>20 preguntas para evaluar comprensión, gramática, vocabulario y uso real del polaco. No es un examen oficial y no bloquea ningún curso.</p></section><section class="placement-intro-card"><div class="placement-hero-icon">🧭</div><h2>Comprueba tu nivel real</h2><p>La prueba avanza desde A0 hasta B2. Responde sin traductor. Las respuestas se corrigen al final para medir lo que realmente sabes.</p><ul><li>20 preguntas · aproximadamente 12–15 minutos</li><li>4 preguntas por nivel</li><li>Necesitas al menos 3 de 4 para demostrar dominio de cada nivel</li></ul><button type="button" class="primary-button" data-placement-action="start">Comenzar prueba →</button></section>';
}
function renderPlacementQuestion() {
  const screen = createPlacementTestScreen(), state = placementTestState;
  if (!state) return renderPlacementIntro();
  if (state.index >= PLACEMENT_QUESTIONS.length) return renderPlacementResult();
  const q = PLACEMENT_QUESTIONS[state.index], answered = state.answers.length > state.index;
  const selected = answered ? state.answers[state.index] : -1;
  const pct = Math.round(state.index / PLACEMENT_QUESTIONS.length * 100);
  screen.innerHTML = '<section class="page-heading"><button type="button" class="back-button" data-placement-action="quit">Salir de la prueba</button><span class="eyebrow">NIVELACIÓN · ' + q.level + '</span><h1>Pregunta ' + (state.index+1) + ' de ' + PLACEMENT_QUESTIONS.length + '</h1><div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div></section><section class="placement-question-card"><div class="placement-question-meta"><span>Bloque ' + q.level + '</span><span>' + pct + '%</span></div><h2>' + escapeVisualWord(q.question) + '</h2><div class="placement-options">' + q.options.map((option,index)=>'<button type="button" class="placement-option' + (answered && index===selected?' selected':'') + '" data-placement-answer="' + index + '"' + (answered?' disabled':'') + '>' + escapeVisualWord(option) + '</button>').join("") + '</div>' + (answered?'<div class="placement-feedback"><strong>Respuesta registrada</strong><p>La corrección se mostrará al terminar la prueba. Así evitamos que una respuesta te dé pistas para las siguientes.</p><button type="button" class="primary-button" data-placement-action="next">' + (state.index===PLACEMENT_QUESTIONS.length-1?'Ver recomendación':'Siguiente pregunta →') + '</button></div>':'<p class="placement-hint">Tómate tu tiempo. No hay penalización por equivocarte.</p>') + '</section>';
}
function renderPlacementResult() {
  const screen = createPlacementTestScreen(), levels = ["A0","A1","A2","B1","B2"];
  const scores = Object.fromEntries(levels.map(level=>[level,0]));
  PLACEMENT_QUESTIONS.forEach((q,index)=>{if(placementTestState.answers[index]===q.correct)scores[q.level]++;});
  let recommendation = "A0";
  for (let i=0;i<levels.length;i++) {
    if (scores[levels[i]]>=3) recommendation = i===levels.length-1 ? "B2" : levels[i+1];
    else break;
  }
  const placementRecord = {
    recommendedLevel: recommendation,
    scores,
    answers: placementTestState.answers.slice(),
    completedAt: new Date().toISOString(),
    questionCount: PLACEMENT_QUESTIONS.length,
    thresholdPerLevel: 3
  };
  try { localStorage.setItem("cze-amigo-placement-result-v1", JSON.stringify(placementRecord)); }
  catch (error) { console.warn("No se pudo guardar el resultado de nivelación:", error); }
  const descriptions = {A0:"Empieza por los sonidos, las palabras esenciales y las primeras frases.",A1:"Ya tienes una base. Trabaja presentaciones y conversaciones cotidianas.",A2:"Puedes ampliar estructuras y desenvolverte con más autonomía.",B1:"Estás preparado para trabajar la comunicación independiente y sus matices.",B2:"Puedes profundizar en precisión, fluidez y expresiones complejas."};
  screen.innerHTML = '<section class="page-heading"><button type="button" class="back-button" data-placement-action="back">← Volver a cursos</button><span class="eyebrow">RESULTADO ORIENTATIVO</span><h1>Tu punto de partida</h1><p>Esta recomendación se basa en tus respuestas; no es una certificación oficial.</p></section><section class="placement-result-card"><div class="placement-hero-icon">🎯</div><span class="eyebrow">TE RECOMENDAMOS</span><h2>Nivel ' + recommendation + '</h2><p>' + descriptions[recommendation] + '</p><div class="placement-score-grid">' + levels.map(level=>'<div class="placement-score"><strong>' + level + '</strong><span>' + scores[level] + ' / 4</span></div>').join("") + '</div><p class="placement-freedom">Puedes elegir libremente A0, A1, A2, B1 o B2. Ningún nivel exige completar otro.</p><button type="button" class="primary-button" data-placement-action="choose-recommended" data-level="' + recommendation + '">Comenzar en ' + recommendation + ' →</button><button type="button" class="text-button" data-placement-action="back">Elegir otro nivel</button><button type="button" class="text-button" data-placement-action="restart">Repetir la prueba</button></section>';
}
document.addEventListener("click", event => {
  const answer = event.target.closest("[data-placement-answer]");
  if (answer && placementTestState && placementTestState.answers.length===placementTestState.index) {
    placementTestState.answers.push(Number(answer.dataset.placementAnswer));
    renderPlacementQuestion();
    return;
  }
  const actionButton = event.target.closest("[data-placement-action]");
  if (!actionButton) return;
  const action = actionButton.dataset.placementAction;
  if (action==="open") {renderPlacementIntro();navigateTo("placement-test");}
  else if (action==="start") {placementTestState={index:0,answers:[]};renderPlacementQuestion();}
  else if (action==="next" && placementTestState) {placementTestState.index++;renderPlacementQuestion();}
  else if (action==="choose-recommended") {selectLearningLevel(actionButton.dataset.level);}
  else if (action==="restart") {renderPlacementIntro();navigateTo("placement-test");}
  else if (action==="quit" || action==="back") {placementTestState=null;navigateTo("cursos");}
});

// Prepara A0 y los otros niveles.
// El contenido original de A0 se traslada a su pantalla propia.

function prepareCourseLevelScreens() {
  const mainElement = document.querySelector("main");

  if (!mainElement) return;

  let a0Screen = document.querySelector(
    '[data-screen="curso-a0"]'
  );

  if (!a0Screen) {
    a0Screen = document.createElement("section");
    a0Screen.id = "curso-a0";
    a0Screen.className = "app-screen course-level-screen";
    a0Screen.dataset.screen = "curso-a0";
    a0Screen.hidden = true;
    mainElement.appendChild(a0Screen);
  }

  const a0Content = document.getElementById(
    "course-a0-content"
  );

  const a0Lessons = document.getElementById(
    "a0-course-lessons"
  );

  if (a0Content) {
    if (a0Lessons && a0Lessons.parentElement === a0Screen) {
      a0Screen.insertBefore(a0Content, a0Lessons);
    } else {
      a0Screen.appendChild(a0Content);
    }
  }

  // Si el HTML no contiene el contenido de A0,
  // mostramos un aviso en lugar de dejar una pantalla vacía.

  if (!a0Content) {
    const fallback = document.createElement("div");
    fallback.className = "course-information";

    const message = document.createElement("p");
    message.textContent =
      "No se ha encontrado el contenido del curso A0 en index.html.";

    fallback.appendChild(message);
    a0Screen.appendChild(fallback);
  }

  // Garantiza que A0 tenga un botón de regreso.

  if (!a0Screen.querySelector(
    '[data-course-back], [data-view="cursos"]'
  )) {
    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "primary-button";
    backButton.dataset.courseBack = "true";
    backButton.textContent = "← Volver a cursos";

    backButton.addEventListener("click", () => {
      navigateTo("cursos");
    });

    a0Screen.appendChild(backButton);
  }

  // Las pantallas A1, A2, B1 y B2 se crean por separado.

  ["A1", "A2", "B1", "B2"].forEach((level) => {
    createCourseLevelScreen(level);
  });
  createPlacementTestScreen();

  renderLevelSelection();
}


// Selecciona, guarda y abre el nivel correspondiente.

function selectLearningLevel(level) {
  if (!AVAILABLE_LEVELS.includes(level)) {
    return false;
  }

  const screenName = `curso-${level.toLowerCase()}`;

  if (!findScreen(screenName)) {
    return false;
  }

  if (level !== selectedLevel) {
    try {
      localStorage.setItem(
        STORAGE_KEYS.level,
        level
      );
    } catch (error) {
      console.error("No se pudo guardar el nivel:", error);
      return false;
    }

    selectedLevel = level;
  }

  renderLevelSelection();

  navigateTo(screenName);

  return true;
}


// Un único listener para todas las tarjetas de nivel.

document.addEventListener("click", (event) => {
  const card = event.target.closest(".level-card");

  if (!card) return;

  const levelName = (
    card.dataset.level ||
    card.textContent.trim().match(/A0|A1|A2|B1|B2/)?.[0]
  );

  if (!levelName) return;

  event.preventDefault();

  selectLearningLevel(levelName);
});


// ==================================================
// 23. API PÚBLICA PARA TODOS LOS MÓDULOS
// ==================================================

window.CzeAmigoProgress = {
  award(activityId, amount, title, type = "practice") {
    const result = awardXP(
      activityId,
      amount,
      title,
      type
    );

    if (
      result.duplicate &&
      isValidId(activityId) &&
      isValidTitle(title) &&
      isValidId(type)
    ) {
      result.practiceSaved = registerActivity(
        activityId,
        `Práctica: ${title}`,
        type
      );
    }

    return result;
  },

  completeMission,
  completeLesson,
  completeConversation,
  completeAlphabetLesson,

  completeChallenge,
  completeVocabularyChallenge,
  completeDailyReview,
  completeSpecialEvaluation,

  registerActivity,
  registerWord,

  unlockBadge,
  getBadgeStatus,

  discoverDestination,
  addPassportStamp,

  selectLearningLevel,
  getSelectedLevel,

  getSnapshot() {
    return {
      version: progress.version,
      xp: progress.xp,
      rank: { ...getRank(progress.xp) },
      rankProgress: getRankProgress(progress.xp),
      streak: getStreak(),
      activeDays: getActiveDays(),

      selectedLevel,

      completedMissions: [...progress.completedMissions],
      completedLessons: [...progress.completedLessons],
      completedChallenges: [...progress.completedChallenges],

      rewardedActivities: [...progress.rewardedActivities],

      learnedWords: progress.learnedWords.map((item) => ({
        ...item
      })),

      discoveredDestinations: [
        ...progress.discoveredDestinations
      ],

      passportStamps: [...progress.passportStamps],
      badges: [...progress.badges],
      activeDates: [...progress.activeDates],
      celebratedRanks: [...progress.celebratedRanks],

      history: progress.history.map((entry) => ({
        ...entry
      }))
    };
  }
};


// ==================================================
// 24. NAVEGACIÓN
// ==================================================

// Los controles data-view se crean también después de cargar la página.
// La navegación se delega en document para que esos botones dinámicos funcionen.

function findScreen(screenName) {
  return Array.from(
    document.querySelectorAll("[data-screen]")
  ).find((screen) => screen.dataset.screen === screenName);
}

function getNavigationParent(screenName) {
  return MODULE_SCREENS[screenName] || screenName;
}

function showScreen(screenName) {
  const targetScreen = findScreen(screenName);
  if (!targetScreen) return false;

  // Oculta cada pantalla de forma explícita. El atributo hidden por sí solo
  // estaba siendo contradicho por reglas de display de módulos antiguos.
  document.querySelectorAll("[data-screen]").forEach((screen) => {
    screen.hidden = true;
    screen.setAttribute("aria-hidden", "true");
    screen.style.setProperty("display", "none", "important");
    screen.style.setProperty("visibility", "hidden", "important");
  });

  targetScreen.hidden = false;
  targetScreen.removeAttribute("aria-hidden");
  targetScreen.style.removeProperty("display");
  targetScreen.style.removeProperty("visibility");

  const navigationParent = getNavigationParent(screenName);
  document.querySelectorAll("[data-view]").forEach((link) => {
    const isActive = link.dataset.view === navigationParent;
    link.classList.toggle("active", isActive);
    if (link.closest(".main-navigation")) {
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  });

  window.scrollTo({ top: 0, behavior: "auto" });

  if (screenName === "verbos" && window.CzeAmigoVerbs?.render) window.CzeAmigoVerbs.render();
  if (screenName === "gramatica" && window.CzeAmigoGrammar?.render) window.CzeAmigoGrammar.render();
  if (screenName === "vocabulario" && typeof window.renderVocabularyModule === "function") window.renderVocabularyModule();
  if (screenName === "curso-a1" && typeof window.renderA1Module === "function") window.renderA1Module();
  if (screenName === "curso-a0" && window.CzeAmigoA0?.renderRoute) {
    const savedRoute = getCourseRoute();
    window.CzeAmigoA0.renderRoute(
      savedRoute && savedRoute.screen === "curso-a0"
        ? savedRoute
        : { screen: "curso-a0", view: "dashboard" }
    );
  }

  return true;
}

function navigateTo(screenName) {
  if (!findScreen(screenName)) return false;

  const newHash = `#${screenName}`;

  if (window.location.hash !== newHash) {
    window.location.hash = screenName;
  } else {
    showScreen(screenName);
  }

  return true;
}

function getCourseRoute() {
  const route = history.state && history.state.czeAmigoCourseRoute;
  return route && typeof route === "object" ? route : null;
}
function renderCourseRoute(route) {
  if (!route || !["curso-a0","curso-a1"].includes(route.screen)) return false;
  const targetScreen = findScreen(route.screen);
  if (!targetScreen) return false;
  // La navegación entre unidades/lecciones ocurre dentro de la misma pantalla.
  // No volver a ejecutar showScreen si ya está visible: evita saltos al inicio.
  if (targetScreen.hidden) showScreen(route.screen);
  if (route.screen === "curso-a0") {
    // A0 vive en un módulo privado; su renderizado se solicita
    // mediante la API pública, no llamando funciones fuera de su ámbito.
    const a0 = window.CzeAmigoA0;
    if (!a0 || typeof a0.renderRoute !== "function") return false;
    return a0.renderRoute(route);
  }
  if (route.view === "lesson") renderA1Lesson(route.lessonId);
  else if (route.view === "unit") renderA1Unit(route.unitId);
  else renderA1Dashboard();
  return true;
}
function setCourseRoute(route, mode = "push") {
  const url = location.pathname + location.search + "#" + route.screen;
  const state = {...(history.state || {}), czeAmigoCourseRoute:route};
  if (mode === "replace") history.replaceState(state,"",url);
  else history.pushState(state,"",url);
  renderCourseRoute(route);
}
function returnToCourseParent(route) {
  const previous = getCourseRoute();
  if (previous && previous.screen === route.screen && previous.view === route.view &&
      (route.view !== "unit" || previous.unitId === route.unitId)) history.back();
  else setCourseRoute(route);
}
window.addEventListener("popstate", event => {
  const route = event.state && event.state.czeAmigoCourseRoute;
  if (route) renderCourseRoute(route);
  else { const screen = location.hash.slice(1); if (findScreen(screen)) showScreen(screen); }
});


document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const link = target && target.closest("[data-view]");
  if (!link) return;
  const screenName = link.dataset.view;
  if (!findScreen(screenName)) return;
  event.preventDefault();
  navigateTo(screenName);
});

window.addEventListener("hashchange", () => {
  const screenName = window.location.hash.slice(1);
  if (showScreen(screenName)) {
    if (screenName === "curso-a0" || screenName === "curso-a1") {
      const current = getCourseRoute();
      if (!current || current.screen !== screenName) setCourseRoute({screen:screenName,view:"dashboard"},"replace");
    }
    return;
  }
  history.replaceState(null,"","#inicio"); showScreen("inicio");
});


// ==================================================
// 25. ACTUALIZAR RANGOS EN PANTALLA
// ==================================================

function updateRankDisplay(prefix) {
  const data = getRankProgress(progress.xp);

  const icon = document.getElementById(
    `${prefix}-rank-icon`
  );

  const name = document.getElementById(
    `${prefix}-rank-name`
  );

  const rankText = document.getElementById(
    `${prefix}-rank`
  );

  const bar = document.getElementById(
    `${prefix}-rank-bar`
  );

  const fill = document.getElementById(
    `${prefix}-rank-fill`
  );

  const next = document.getElementById(
    `${prefix}-rank-next`
  );

  if (icon) icon.textContent = data.rank.icon;
  if (name) name.textContent = data.rank.name;
  if (rankText) rankText.textContent = data.rank.name;

  if (fill) {
    fill.style.width = `${data.percentage}%`;
  }

  if (bar) {
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute(
      "aria-valuenow",
      String(Math.round(data.percentage))
    );
    bar.setAttribute(
      "aria-label",
      "Progreso hacia el siguiente rango"
    );
  }

  if (next) {
    next.textContent = data.nextRank === null
      ? "¡Has alcanzado el rango máximo!"
      : `Te faltan ${data.remainingXP} XP para alcanzar ${data.nextRank.name}.`;
  }
}


// ==================================================
// 26. ESTADÍSTICAS
// ==================================================

function updateText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

function updateStatistics() {
  const missions = progress.completedMissions.length;
  const lessons = progress.completedLessons.length;
  const words = progress.learnedWords.length;
  const days = getActiveDays();
  const streak = getStreak();

  updateText("home-xp", `${progress.xp} XP`);
  updateText("header-xp", progress.xp);
  updateText("header-streak", streak);
  updateText("home-missions", missions);
  updateText("home-words", words);
  updateText("home-days", days);
  updateText("home-streak", `${streak} días`);

  updateText("profile-xp", progress.xp);
  updateText("profile-xp-total", progress.xp);
  updateText("profile-missions", missions);
  updateText("profile-lessons", lessons);
  updateText("profile-words", words);
  updateText("profile-days", days);
  updateText("profile-streak", streak);
  updateText("profile-streak-days", streak);

  const streakMessage = document.getElementById(
    "profile-streak-message"
  );

  if (streakMessage) {
    if (streak === 0) {
      streakMessage.textContent =
        "Completa una actividad para comenzar tu racha.";
    } else if (streak === 1) {
      streakMessage.textContent =
        "¡Has comenzado! Vuelve mañana para mantener tu racha.";
    } else {
      streakMessage.textContent =
        `¡Llevas ${streak} días consecutivos aprendiendo!`;
    }
  }
}


// ==================================================
// 27. ÚLTIMO LOGRO
// ==================================================

function renderLastAchievement() {
  const element = document.getElementById(
    "home-last-achievement"
  );

  if (!element) return;

  const latestBadge = progress.history.find(
    (entry) => entry.type === "badge"
  );

  if (latestBadge) {
    element.textContent = latestBadge.title;
    return;
  }

  if (progress.badges.includes("first-coffee")) {
    element.textContent = "☕ Primer café · Misión completada";
    return;
  }

  if (progress.badges.includes("first-conversation")) {
    element.textContent = "💬 Primera conversación";
    return;
  }

  element.textContent = "Tu aventura está comenzando.";
}


// ==================================================
// 28. INSIGNIAS EN PANTALLA
// ==================================================

function renderBadges() {
  const container = document.getElementById("profile-badges");

  if (!container) return;

  container.innerHTML = "";

  badgeDefinitions.forEach((badge) => {
    const status = getBadgeStatus(badge.id);
    const unlocked = status === "conseguida";

    const card = document.createElement("article");

    card.className = unlocked
      ? "badge-card badge-unlocked"
      : "badge-card badge-locked";

    const icon = document.createElement("div");
    icon.className = "badge-icon";
    icon.textContent = badge.icon;

    const content = document.createElement("div");
    content.className = "badge-content";

    const title = document.createElement("h3");
    title.textContent = badge.name;

    const description = document.createElement("p");
    description.textContent = badge.description;

    const category = document.createElement("span");
    category.className = "badge-category";
    category.textContent = badge.category;

    const badgeStatus = document.createElement("span");
    badgeStatus.className = "badge-status";

    badgeStatus.textContent = unlocked
      ? "Conseguida"
      : status === "en progreso"
        ? "En progreso"
        : "Pendiente";

    content.append(
      title,
      description,
      category,
      badgeStatus
    );

    card.append(icon, content);
    container.appendChild(card);
  });
}


// ==================================================
// 29. HISTORIAL
// ==================================================

function renderHistory() {
  const container = document.getElementById("profile-history");

  if (!container) return;

  container.innerHTML = "";

  if (progress.history.length === 0) {
    container.textContent =
      "Aquí aparecerán tus actividades y logros.";
    return;
  }

  progress.history.slice(0, 10).forEach((entry) => {
    const item = document.createElement("article");
    item.className = "history-item";

    const content = document.createElement("div");
    content.className = "history-content";

    const title = document.createElement("strong");
    title.textContent = entry.title;

    const date = document.createElement("span");
    date.textContent = formatDate(entry.date);

    const xp = document.createElement("span");
    xp.className = "history-xp";

    xp.textContent = entry.xp > 0
      ? `+${entry.xp} XP`
      : "";

    content.append(title, date);
    item.append(content, xp);

    container.appendChild(item);
  });
}


// ==================================================
// 30. PASAPORTE
// ==================================================

const PASSPORT_DESTINATIONS = [
  {
    id: "warszawa", name: "Warszawa", spanish: "Varsovia",
    region: "Mazowieckie", x: 67, y: 44, icon: "🏙️",
    description: "La capital de Polonia, reconstruida después de la Segunda Guerra Mundial.",
    landmark: "Stare Miasto y el Castillo Real",
    culture: "La ciudad combina su casco histórico reconstruido con una vida urbana moderna.",
    phrase: "Gdzie jest centrum?",
    translation: "¿Dónde está el centro?",
    pronunciation: "GDYE yest TSÉN-trum",
    question: "¿Qué ciudad es la capital de Polonia?",
    options: ["Kraków", "Warszawa", "Gdańsk"],
    correct: 1,
    imageFile: "Warszawa panorama.jpg",
    imageAuthor: "Robert Parma",
    imageLicense: "CC BY-SA 3.0"
  },
  {
    id: "krakow", name: "Kraków", spanish: "Cracovia",
    region: "Małopolskie", x: 58, y: 82, icon: "🏰",
    description: "Una de las ciudades históricas más conocidas de Polonia.",
    landmark: "Wawel y Rynek Główny",
    culture: "Su plaza medieval y el castillo de Wawel forman parte de su identidad.",
    phrase: "Gdzie jest rynek?",
    translation: "¿Dónde está la plaza?",
    pronunciation: "GDYE yest RÍ-nek",
    question: "¿Qué castillo histórico se encuentra en Cracovia?",
    options: ["Wawel", "Malbork", "Książ"],
    correct: 0,
    imageFile: "Old Town, view from S, Kraków, Poland.jpg",
    imageAuthor: "Zygmunt Put",
    imageLicense: "CC BY-SA 4.0"
  },
  {
    id: "gdansk", name: "Gdańsk", spanish: "Gdansk",
    region: "Pomorskie", x: 43, y: 12, icon: "⚓",
    description: "Ciudad portuaria junto al mar Báltico, con una larga historia comercial.",
    landmark: "Długi Targ y la grúa medieval Żuraw",
    culture: "Es conocida por su relación con el comercio marítimo y el ámbar.",
    phrase: "Gdzie jest morze?",
    translation: "¿Dónde está el mar?",
    pronunciation: "GDYE yest MÓ-zhe",
    question: "¿Junto a qué mar se encuentra Gdańsk?",
    options: ["Mar Negro", "Mar Báltico", "Mar Mediterráneo"],
    correct: 1,
    imageFile: "Gdansk stare miasto.jpg",
    imageAuthor: "Winchester1899",
    imageLicense: "CC BY-SA 4.0"
  },
  {
    id: "wroclaw", name: "Wrocław", spanish: "Breslavia",
    region: "Dolnośląskie", x: 30, y: 67, icon: "🌉",
    description: "Ciudad atravesada por el río Óder y conocida por sus numerosos puentes.",
    landmark: "Rynek y Ostrów Tumski",
    culture: "Sus pequeñas figuras de gnomos se han convertido en un símbolo urbano.",
    phrase: "Ile kosztuje bilet?",
    translation: "¿Cuánto cuesta el billete?",
    pronunciation: "Í-le kosh-TÚ-ye BÍ-let",
    question: "¿Qué pequeñas figuras son famosas en Wrocław?",
    options: ["Gnomos", "Dragones marinos", "Águilas"],
    correct: 0,
    imageFile: "Wrocław Old Town.jpg",
    imageAuthor: "Radek Kucharski",
    imageLicense: "CC BY 4.0"
  },
  {
    id: "poznan", name: "Poznań", spanish: "Poznan",
    region: "Wielkopolskie", x: 29, y: 41, icon: "🐐",
    description: "Una ciudad importante en la historia temprana del Estado polaco.",
    landmark: "Stary Rynek y el Ayuntamiento",
    culture: "Dos cabritos mecánicos aparecen al mediodía en la torre del Ayuntamiento.",
    phrase: "Poproszę kawę.",
    translation: "Un café, por favor.",
    pronunciation: "po-PRÓ-she KÁ-ve",
    question: "¿Qué animales aparecen en el reloj del Ayuntamiento?",
    options: ["Cabritos", "Caballos", "Cisnes"],
    correct: 0,
    imageFile: "Stare Miasto Poznań.jpg",
    imageAuthor: "Andrzej Matras",
    imageLicense: "CC0 1.0"
  },
  {
    id: "torun", name: "Toruń", spanish: "Toruń",
    region: "Kujawsko-Pomorskie", x: 45, y: 31, icon: "🍪",
    description: "Ciudad medieval famosa por su arquitectura y sus tradicionales galletas de jengibre.",
    landmark: "Casco antiguo y Casa de Copérnico",
    culture: "El piernik es uno de sus productos tradicionales más conocidos.",
    phrase: "Czy to jest daleko?",
    translation: "¿Está lejos?",
    pronunciation: "CHɨ to yest da-LE-ko",
    question: "¿Por qué dulce tradicional es conocida Toruń?",
    options: ["Pierogi", "Piernik", "Sernik"],
    correct: 1,
    imageFile: "Toruń,Stare Miasto ,Panorama.jpg",
    imageAuthor: "Justyna129",
    imageLicense: "CC BY-SA 4.0"
  },
  {
    id: "lodz", name: "Łódź", spanish: "Lodz",
    region: "Łódzkie", x: 53, y: 52, icon: "🎬",
    description: "Ciudad marcada por su pasado industrial y su tradición cinematográfica.",
    landmark: "Ulica Piotrkowska y Manufaktura",
    culture: "Sus antiguas fábricas textiles se han transformado en espacios culturales y comerciales.",
    phrase: "Gdzie jest ulica?",
    translation: "¿Dónde está la calle?",
    pronunciation: "GDYE yest u-LÍ-tsa",
    question: "¿Qué actividad industrial marcó la historia de Łódź?",
    options: ["Pesca", "Industria textil", "Minería de sal"],
    correct: 1,
    imageFile: "Piotrkowska Street, Łódź.jpg",
    imageAuthor: "Luxtaythe2nd",
    imageLicense: "CC BY-SA 4.0"
  },
  {
    id: "lublin", name: "Lublin", spanish: "Lublin",
    region: "Lubelskie", x: 84, y: 61, icon: "🏛️",
    description: "Ciudad histórica del este de Polonia, con una importante tradición universitaria.",
    landmark: "Castillo de Lublin y casco antiguo",
    culture: "Su historia refleja la convivencia de distintas culturas y tradiciones.",
    phrase: "Szukam dworca.",
    translation: "Busco la estación.",
    pronunciation: "SHÚ-kam DVÓR-tsa",
    question: "¿En qué parte de Polonia se encuentra Lublin?",
    options: ["Este", "Oeste", "Norte"],
    correct: 0,
    imageFile: "Old Town Lublin (2).jpg",
    imageAuthor: "MOs810",
    imageLicense: "CC BY-SA 4.0"
  },
  {
    id: "szczecin", name: "Szczecin", spanish: "Szczecin",
    region: "Zachodniopomorskie", x: 8, y: 24, icon: "⛵",
    description: "Ciudad portuaria del noroeste de Polonia, cerca de la frontera alemana.",
    landmark: "Wały Chrobrego y el castillo de los duques de Pomerania",
    culture: "Su historia está estrechamente ligada al río Óder y a la navegación.",
    phrase: "Gdzie jest przystanek?",
    translation: "¿Dónde está la parada?",
    pronunciation: "GDYE yest pshi-STA-nek",
    question: "¿Qué río está estrechamente relacionado con Szczecin?",
    options: ["Vístula", "Óder", "Dniéper"],
    correct: 1,
    imageFile: "Szczecin panorama.jpg",
    imageAuthor: "Szczecinolog",
    imageLicense: "CC BY-SA 3.0"
  },
  {
    id: "zakopane", name: "Zakopane", spanish: "Zakopane",
    region: "Małopolskie", x: 58, y: 91, icon: "🏔️",
    description: "Localidad de montaña situada al pie de los montes Tatras.",
    landmark: "Krupówki y Gubałówka",
    culture: "Es conocida por la arquitectura de estilo Zakopane y la cultura montañesa.",
    phrase: "Lubię góry.",
    translation: "Me gustan las montañas.",
    pronunciation: "LÚ-bye GÚ-ri",
    question: "¿En qué cordillera se encuentra Zakopane?",
    options: ["Tatras", "Sudetes", "Cárpatos occidentales"],
    correct: 0,
    imageFile: "Zakopane krupówki.jpg",
    imageAuthor: "Zemxer",
    imageLicense: "CC BY-SA 4.0"
  },
  {
    id: "malbork", name: "Malbork", spanish: "Malbork",
    region: "Pomorskie", x: 49, y: 19, icon: "🏰",
    description: "Localidad famosa por su enorme castillo medieval de ladrillo.",
    landmark: "Castillo de la Orden Teutónica",
    culture: "El castillo es Patrimonio Mundial de la UNESCO.",
    phrase: "Chcę zwiedzić zamek.",
    translation: "Quiero visitar el castillo.",
    pronunciation: "JTSÉ ZVYE-dzhich ZÁ-mek",
    question: "¿De qué material destaca el castillo de Malbork?",
    options: ["Madera", "Ladrillo", "Mármol"],
    correct: 1,
    imageFile: "Malbork Castle.jpg",
    imageAuthor: "KyokoMai",
    imageLicense: "CC BY-SA 4.0"
  },
  {
    id: "bialystok", name: "Białystok", spanish: "Bialystok",
    region: "Podlaskie", x: 90, y: 29, icon: "🌳",
    description: "Ciudad del noreste de Polonia, rodeada de paisajes naturales.",
    landmark: "Palacio Branicki",
    culture: "La región de Podlasie es conocida por su diversidad cultural y natural.",
    phrase: "Gdzie jest park?",
    translation: "¿Dónde está el parque?",
    pronunciation: "GDYE yest park",
    question: "¿En qué región se encuentra Białystok?",
    options: ["Podlaskie", "Śląskie", "Lubuskie"],
    correct: 0,
    imageFile: "Bialystok Palac Branickich.jpg",
    imageAuthor: "Marek and Ewa Wojciechowscy",
    imageLicense: "CC BY-SA 3.0"
  },
  {
    id: "olsztyn", name: "Olsztyn", spanish: "Olsztyn",
    region: "Warmińsko-Mazurskie", x: 63, y: 18, icon: "🌊",
    description: "Ciudad rodeada de lagos, en la región de Warmia y Masuria.",
    landmark: "Castillo capitular de Warmia",
    culture: "La zona es conocida por sus lagos, bosques y actividades al aire libre.",
    phrase: "Czy jest jezioro?",
    translation: "¿Hay un lago?",
    pronunciation: "CHɨ yest ye-ZHÓ-ro",
    question: "¿Por qué paisaje es conocida Masuria?",
    options: ["Desiertos", "Lagos", "Volcanes"],
    correct: 1,
    imageFile: "Olsztyn – castle.jpg",
    imageAuthor: "Julian Nyča",
    imageLicense: "CC BY-SA 3.0"
  }
];

const PASSPORT_PHRASES = [
  ["Dzień dobry", "Buenos días", "DYEN DO-brɨ"],
  ["Poproszę bilet.", "Un billete, por favor.", "po-PRÓ-she BÍ-let"],
  ["Gdzie jest dworzec?", "¿Dónde está la estación?", "GDYE yest DVÓ-zhets"],
  ["Ile to kosztuje?", "¿Cuánto cuesta?", "Í-le to kosh-TÚ-ye"],
  ["Poproszę wodę.", "Agua, por favor.", "po-PRÓ-she VÓ-de"],
  ["Mam rezerwację.", "Tengo una reserva.", "mam re-zer-VÁ-tsye"],
  ["Nie rozumiem.", "No entiendo.", "nye ro-ZÚ-myem"],
  ["Dziękuję.", "Gracias.", "dyen-KÚ-ye"]
];

let passportSelectedDestination = null;
let passportSelectedCulture = null;
let passportPracticeDestination = null;

function passportSnapshot() {
  const api = window.CzeAmigoProgress;
  if (!api || typeof api.getSnapshot !== "function") return null;
  try {
    return api.getSnapshot();
  } catch (error) {
    console.error("No se pudo consultar el pasaporte:", error);
    return null;
  }
}



// ==================================================
// AUDIO E IMÁGENES ABIERTAS · POLACO
// Las grabaciones Commons se priorizan. Para el resto,
// se usa únicamente una voz instalada con locale pl-*;
// nunca se presenta TTS como grabación nativa.
// ==================================================

const POLISH_AUDIO_RECORDINGS = {
  "dzień dobry": { file: "Pl-dzień dobry.ogg", author: "Odder", license: "CC BY-SA 2.5" },
  "proszę": { file: "Pl-proszę.ogg", author: "Tomasz Kozłowski (Odder)", license: "CC BY-SA 2.5" },
  "dziękuję": { file: "Pl-dziękuję.ogg", author: "Odder", license: "CC BY-SA 2.5" },
  "dziękuję bardzo": { file: "Pl-dziękuję bardzo.ogg", author: "Equadus", license: "CC BY-SA 2.5 / GFDL; grabación descrita como voz masculina nativa" },
  "nie rozumiem": { file: "Pl-nie rozumiem.ogg", author: "Derbeth", license: "CC BY 2.5 / CC BY-SA 3.0" },
  "do widzenia": { file: "Pl-do widzenia-2.ogg", author: "SirPL0", license: "Dominio público" },
  "tak": { file: "Pl-tak.ogg", author: "Odder", license: "CC BY-SA 2.5" },
  "bigos": { file: "Pl-bigos.ogg", author: "Equadus", license: "CC BY-SA 3.0" },
  "barszcz": { file: "Pl-barszcz.ogg", author: "Equadus", license: "CC BY-SA 3.0" },
  "oscypek": { file: "Pl-oscypek.ogg", author: "Equadus", license: "CC BY-SA 3.0" },
  "kraków": { file: "LL-Q809 (pol)-DrPZ-Kraków.wav", author: "DrPZ · Lingua Libre", license: "CC BY 4.0" },
  "cześć": { file: "Pl-cześć-2.ogg", author: "SirPL0", license: "Dominio público; grabación descrita como voz nativa polaca" },
  "dom": { file: "Pl-dom.ogg", author: "Tsca", license: "Dominio público; grabación descrita como voz nativa polaca" },
  "kot": { file: "Pl-kot.ogg", author: "Halibutt", license: "CC BY-SA 3.0 / GFDL" },
  "woda": { file: "Pl-woda.ogg", author: "Frizabela", license: "CC BY 2.5 / CC BY-SA 3.0" },
  "dobranoc": { file: "Pl-dobranoc.ogg", author: "Odder", license: "CC BY-SA 2.5" },
  "bardzo": { file: "Pl-bardzo.ogg", author: "Derbeth", license: "CC BY 2.5 / GFDL" },
  "źle": { file: "Pl-źle.ogg", author: "Derbeth", license: "CC BY 2.5" },
  "imię": { file: "Pl-imię.ogg", author: "Derbeth", license: "CC BY 2.5 / CC BY-SA 3.0" },
  "jak masz na imię": { file: "Pl-jak masz na imię-3.oga", author: "Borys Kozielski", license: "CC BY 4.0" }
};

function normalizePolishAudioText(value) {
  return String(value || "")
    .normalize("NFC")
    .toLocaleLowerCase("pl-PL")
    .replace(/[.!?,;:]+$/g, "")
    .trim();
}

function polishAudioIdleLabel() {
  return "🔊";
}

function polishAudioButton(text, extraClass = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = ("polish-audio-button " + extraClass).trim();
  button.dataset.polishAudio = text;
  button.setAttribute("aria-label", "Escuchar en polaco: " + text);
  if (button?.dataset?.requirePiper === "true") { playPiperVocabularyAudio(text, button); return; }
  const recording = POLISH_AUDIO_RECORDINGS[normalizePolishAudioText(text)];
  button.textContent = "▶";
  button.title = recording
    ? "Grabación humana en polaco · " + recording.author + " · " + recording.license
    : "Usa una voz polaca instalada en el dispositivo; esta alternativa es voz sintética, no una grabación humana.";
  return button;
}

let activePolishAudio = null;
let activePolishAudioButton = null;
let activePolishSpeechButton = null;

let pendingPolishVoiceTimer = null;
let waitingForPolishVoice = false;

function findInstalledPolishVoice() {
  if (!("speechSynthesis" in window)) return null;
  return window.speechSynthesis.getVoices().find(voice => /^pl([_-]|$)/i.test(voice.lang)) || null;
}

if ("speechSynthesis" in window && typeof window.speechSynthesis.addEventListener === "function") {
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    const button = activePolishSpeechButton;
    if (!waitingForPolishVoice || !button || !findInstalledPolishVoice()) return;

    waitingForPolishVoice = false;
    if (pendingPolishVoiceTimer !== null) {
      window.clearTimeout(pendingPolishVoiceTimer);
      pendingPolishVoiceTimer = null;
    }

    activePolishSpeechButton = null;
    button.disabled = false;
    playPolishAudio(button.dataset.polishAudio || "", button);
  });
}

function resetPolishAudioButton(button, text) {
  if (!button) return;
  button.disabled = false;
  button.textContent = "▶";
  button.setAttribute("aria-label", "Escuchar en polaco: " + text);
}

let vocabularyPiperManifestPromise = null;
let vocabularyPiperManifestData = null;
function getVocabularyPiperManifest() {
  if (!vocabularyPiperManifestPromise) {
    vocabularyPiperManifestPromise = fetch("./assets/audio/vocabulary-manifest.json")
      .then(response => {
        if (!response.ok) throw new Error("No se pudo cargar el catálogo Piper.");
        return response.json();
      })
      .then(data => (vocabularyPiperManifestData = data))
      .catch(error => {
        vocabularyPiperManifestPromise = null;
        vocabularyPiperManifestData = null;
        throw error;
      });
  }
  return vocabularyPiperManifestPromise;
}
let dialoguePiperManifestPromise = null;
let dialoguePiperManifestData = null;
function getDialoguePiperManifest() {
  if (!dialoguePiperManifestPromise) {
    dialoguePiperManifestPromise = fetch("./assets/audio/manifest.json")
      .then(response => { if (!response.ok) throw new Error("No se pudo cargar el catálogo de diálogos Piper."); return response.json(); })
      .then(data => (dialoguePiperManifestData = data))
      .catch(error => {
        dialoguePiperManifestPromise = null;
        dialoguePiperManifestData = null;
        throw error;
      });
  }
  return dialoguePiperManifestPromise;
}
// Los catálogos se precargan al iniciar para evitar que la primera pulsación
// tenga que esperar una petición de red antes de iniciar la reproducción.
getVocabularyPiperManifest().catch(() => {});
getDialoguePiperManifest().catch(() => {});

function normalizePiperLookupText(value) {
  return String(value || "").normalize("NFC").replace(/\s+/g, " ").trim();
}
function resolvePiperSource(vocab, dialogues, text, role = "") {
  const value = normalizePiperLookupText(text);
  if (!value) return null;
  // La voz del personaje tiene prioridad sobre el vocabulario genérico.
  // Así Anna conserva su voz femenina y Marek/Piotr/Tomek su voz masculina.
  if (role && dialogues) {
    const roleKey = role + "|" + value;
    if (dialogues[roleKey]) return dialogues[roleKey];
  }
  const vocabKey = "vocab|" + value;
  if (vocab?.[vocabKey]) return vocab[vocabKey];
  if (!dialogues) return null;
  const exact = Object.entries(dialogues).find(([key]) => key.endsWith("|" + value));
  if (exact) return exact[1];
  // Respaldo para diferencias de Unicode compuesto/descompuesto o espacios.
  const normalized = value.toLocaleLowerCase("pl-PL");
  const vocabMatch = Object.entries(vocab || {}).find(([key]) =>
    key.startsWith("vocab|") && normalizePiperLookupText(key.slice(6)).toLocaleLowerCase("pl-PL") === normalized);
  if (vocabMatch) return vocabMatch[1];
  const dialogueMatch = Object.entries(dialogues).find(([key]) =>
    normalizePiperLookupText(key.slice(key.indexOf("|") + 1)).toLocaleLowerCase("pl-PL") === normalized &&
    (!role || key.startsWith(role + "|")));
  return dialogueMatch?.[1] || null;
}
function getPiperAudioSourceSync(text, role = "") {
  return resolvePiperSource(vocabularyPiperManifestData, dialoguePiperManifestData, text, role);
}
async function getPiperAudioSource(text, role = "") {
  const [vocabResult, dialogueResult] = await Promise.allSettled([
    getVocabularyPiperManifest(), getDialoguePiperManifest()
  ]);
  return resolvePiperSource(
    vocabResult.status === "fulfilled" ? vocabResult.value : null,
    dialogueResult.status === "fulfilled" ? dialogueResult.value : null,
    text, role
  );
}

let polishAudioRequestVersion = 0;
let pendingPolishAudioButton = null;

function stopActivePiperAudio() {
  // Invalida también las peticiones pendientes para impedir que una respuesta
  // de red tardía inicie un audio antiguo por encima del que eligió el usuario.
  polishAudioRequestVersion++;
  if (pendingPolishAudioButton) {
    const pending = pendingPolishAudioButton;
    pendingPolishAudioButton = null;
    delete pending.dataset.audioRoutePending;
    resetPolishAudioButton(pending, pending.dataset.polishAudio || "");
  }
  if (!activePolishAudio) return;
  const audio = activePolishAudio;
  const button = activePolishAudioButton;
  activePolishAudio = null;
  activePolishAudioButton = null;
  audio.pause();
  audio.removeAttribute("src");
  try { audio.load(); } catch {}
  resetPolishAudioButton(button, button?.dataset.polishAudio || "");
}

function playPiperVocabularyAudio(text, button, knownSource = null) {
  if (!button) return;
  if (button.dataset.audioRoutePending === "true" && !knownSource) return;
  if (activePolishAudioButton === button && activePolishAudio) {
    if (activePolishAudio.paused) {
      activePolishAudio.play().then(() => {
        button.textContent = "Ⅱ";
        button.setAttribute("aria-label", "Pausar audio en polaco: " + text);
      }).catch(() => {
        resetPolishAudioButton(button, text);
        button.title = "No se pudo reanudar el audio. Toca para intentarlo de nuevo.";
      });
    } else {
      activePolishAudio.pause();
      button.textContent = "▶";
      button.setAttribute("aria-label", "Reanudar audio en polaco: " + text);
    }
    return;
  }

  stopActivePiperAudio();
  if (activePolishSpeechButton) {
    resetPolishAudioButton(activePolishSpeechButton, activePolishSpeechButton.dataset.polishAudio || "");
    activePolishSpeechButton = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();

  const startPlayback = src => {
    if (!src) throw new Error("Todavía no hay una grabación Piper para esta expresión.");
    delete button.dataset.audioRoutePending;
    button.disabled = false;
    const audio = new Audio();
    audio.preload = "auto";
    audio.src = src;
    activePolishAudio = audio;
    activePolishAudioButton = button;
    button.title = "Audio polaco generado con Piper";

    let fallbackStarted = false;
    const fallbackToAudibleVoice = (message) => {
      if (fallbackStarted) return;
      fallbackStarted = true;
      if (activePolishAudio === audio) {
        activePolishAudio = null;
        activePolishAudioButton = null;
      }
      audio.pause();
      audio.removeAttribute("src");
      try { audio.load(); } catch {}
      delete button.dataset.audioRoutePending;
      resetPolishAudioButton(button, text);
      button.title = message + " Se intentará una voz polaca alternativa.";
      // No dejar el botón en silencio: intenta una grabación humana de Commons
      // y, si no existe, la voz del sistema configurada en polaco.
      playPolishAudioLegacy(text, button);
    };
    const clear = (message) => {
      if (activePolishAudio === audio) {
        activePolishAudio = null;
        activePolishAudioButton = null;
      }
      delete button.dataset.audioRoutePending;
      resetPolishAudioButton(button, text);
      if (message) button.title = message;
    };
    audio.addEventListener("canplay", () => {
      if (activePolishAudio !== audio) return;
      button.disabled = false;
      button.textContent = audio.paused ? "▶" : "Ⅱ";
      button.setAttribute("aria-label", (audio.paused ? "Reanudar" : "Pausar") + " audio en polaco: " + text);
    }, { once: true });
    audio.addEventListener("playing", () => {
      if (activePolishAudio !== audio) return;
      delete button.dataset.audioRoutePending;
      button.disabled = false;
      button.textContent = "Ⅱ";
      button.setAttribute("aria-label", "Pausar audio en polaco: " + text);
    });
    audio.addEventListener("waiting", () => {
      if (activePolishAudio === audio) {
        button.textContent = "…";
        button.title = "Cargando audio…";
      }
    });
    audio.addEventListener("pause", () => {
      if (activePolishAudio === audio && !audio.ended) {
        button.textContent = "▶";
        button.setAttribute("aria-label", "Reanudar audio en polaco: " + text);
      }
    });
    audio.addEventListener("ended", () => clear());
    audio.addEventListener("error", () => {
      // Un único reintento contra el origen, evitando una respuesta obsoleta de caché.
      if (audio.dataset.originRetry !== "1" && navigator.onLine) {
        audio.dataset.originRetry = "1";
        const retryUrl = new URL(src, document.baseURI);
        retryUrl.searchParams.set("ca-audio-retry", String(Date.now()));
        audio.src = retryUrl.href;
        audio.load();
        audio.play().catch(() => fallbackToAudibleVoice("Falló la grabación principal y el reintento desde el origen."));
        return;
      }
      fallbackToAudibleVoice("No se pudo cargar la grabación Piper.");
    });
    audio.load();
    audio.play().then(() => {
      if (activePolishAudio === audio) {
        delete button.dataset.audioRoutePending;
        button.disabled = false;
        button.textContent = "Ⅱ";
      }
    }).catch(() => {
      fallbackToAudibleVoice("El navegador no pudo reproducir la grabación principal.");
    });
  };
  if (knownSource) {
    try { startPlayback(knownSource); }
    catch (error) { resetPolishAudioButton(button, text); button.title = error.message || "Audio Piper no disponible."; }
    return;
  }
  button.dataset.audioRoutePending = "true";
  button.disabled = true;
  button.textContent = "…";
  button.setAttribute("aria-label", "Cargando audio en polaco: " + text);
  getPiperAudioSource(text, button.dataset.polishAudioRole || "").then(startPlayback).catch(error => {
    delete button.dataset.audioRoutePending;
    resetPolishAudioButton(button, text);
    button.title = error.message || "Audio Piper no disponible.";
  });
}

/* Precarga solo las palabras que entran en la zona visible de la lección.
   El service worker guarda los WAV al recibir estos fetch; no se descarga
   el catálogo completo al abrir la aplicación. */
const piperPrefetchState = { observer: null, seen: new WeakSet(), queue: [], active: 0, cached: new Set() };
function queuePiperPrefetch(button) {
  if (!button || piperPrefetchState.seen.has(button)) return;
  piperPrefetchState.seen.add(button);
  if (!("IntersectionObserver" in window)) return;
  if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || "")) return;
  if (!piperPrefetchState.observer) {
    piperPrefetchState.observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        piperPrefetchState.observer.unobserve(entry.target);
        piperPrefetchState.queue.push(entry.target.dataset.polishAudio || "");
        drainPiperPrefetchQueue();
      });
    }, { rootMargin: "180px 0px", threshold: 0.01 });
  }
  piperPrefetchState.observer.observe(button);
}
function drainPiperPrefetchQueue() {
  if (piperPrefetchState.active >= 2 || !piperPrefetchState.queue.length) return;
  const text = piperPrefetchState.queue.shift();
  if (!text || piperPrefetchState.cached.has(text)) { drainPiperPrefetchQueue(); return; }
  piperPrefetchState.active++;
  getVocabularyPiperManifest().then(manifest => {
    const src = manifest["vocab|" + text];
    if (!src) return;
    return fetch(src, { credentials: "same-origin" }).then(response => {
      if (response.ok) piperPrefetchState.cached.add(text);
    });
  }).catch(() => {}).finally(() => {
    piperPrefetchState.active--;
    drainPiperPrefetchQueue();
  });
}
function observePiperVocabularyButtons(root = document) {
  root.querySelectorAll?.("[data-polish-audio]").forEach(queuePiperPrefetch);
}
if ("IntersectionObserver" in window) {
  observePiperVocabularyButtons();
  const piperButtonObserver = new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType !== 1) return;
      if (node.matches?.("[data-polish-audio]")) queuePiperPrefetch(node);
      observePiperVocabularyButtons(node);
    }));
  });
  if (document.body) piperButtonObserver.observe(document.body, { childList: true, subtree: true });
}

function playPolishAudioLegacy(text, button) {
  if (button === activePolishAudioButton && activePolishAudio) { activePolishAudio.pause(); activePolishAudio.currentTime = 0; activePolishAudio = null; activePolishAudioButton = null; resetPolishAudioButton(button, text); return; }
  if (button === activePolishSpeechButton && window.speechSynthesis?.speaking) { window.speechSynthesis.cancel(); activePolishSpeechButton = null; resetPolishAudioButton(button, text); return; }
  const recording = POLISH_AUDIO_RECORDINGS[normalizePolishAudioText(text)];
  if (pendingPolishVoiceTimer !== null) { window.clearTimeout(pendingPolishVoiceTimer); pendingPolishVoiceTimer = null; }
  waitingForPolishVoice = false;
  if (activePolishAudio) { activePolishAudio.pause(); resetPolishAudioButton(activePolishAudioButton, activePolishAudioButton?.dataset.polishAudio || ""); activePolishAudio = null; activePolishAudioButton = null; }
  if (activePolishSpeechButton) { resetPolishAudioButton(activePolishSpeechButton, activePolishSpeechButton.dataset.polishAudio || ""); activePolishSpeechButton = null; }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if (recording) {
    const audio = new Audio("https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(recording.file)); activePolishAudio = audio; activePolishAudioButton = button;
    button.disabled = false; button.textContent = "Ⅱ"; button.setAttribute("aria-label", "Detener audio en polaco: " + text); button.title = "Grabación humana en polaco · " + recording.author + " · " + recording.license;
    audio.addEventListener("ended", () => { resetPolishAudioButton(button, text); activePolishAudio = null; activePolishAudioButton = null; }, { once: true });
    audio.addEventListener("error", () => { resetPolishAudioButton(button, text); button.title = "No se pudo cargar esta grabación. Toca para volver a intentarlo."; activePolishAudio = null; activePolishAudioButton = null; }, { once: true });
    audio.play().catch(() => { resetPolishAudioButton(button, text); button.title = "No se pudo reproducir. Toca para volver a intentarlo."; activePolishAudio = null; activePolishAudioButton = null; }); return;
  }
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") { button.title = "Este navegador no permite reproducir voz."; return; }
  const voices = window.speechSynthesis.getVoices(), polishVoice = voices.find(voice => /^pl([_-]|$)/i.test(voice.lang));
  if (!polishVoice) {
    if (voices.length === 0 && typeof window.speechSynthesis.addEventListener === "function") {
      activePolishSpeechButton = button; waitingForPolishVoice = true; button.disabled = true; button.textContent = "…"; button.setAttribute("aria-label", "Cargando voz polaca"); button.title = "El navegador está cargando las voces disponibles.";
      pendingPolishVoiceTimer = window.setTimeout(() => { if (activePolishSpeechButton !== button) return; activePolishSpeechButton = null; pendingPolishVoiceTimer = null; waitingForPolishVoice = false; resetPolishAudioButton(button, text); button.title = "No se encontró una voz polaca en este dispositivo. No se utilizará una voz de otro idioma."; }, 2500); return;
    }
    button.title = "No hay una voz polaca instalada en este dispositivo. No se utilizará una voz de otro idioma."; return;
  }
  const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "pl-PL"; utterance.voice = polishVoice; utterance.rate = 0.88;
  utterance.onend = () => { resetPolishAudioButton(button, text); if (activePolishSpeechButton === button) activePolishSpeechButton = null; };
  utterance.onerror = () => { resetPolishAudioButton(button, text); if (activePolishSpeechButton === button) activePolishSpeechButton = null; };
  activePolishSpeechButton = button; button.disabled = false; button.textContent = "Ⅱ"; button.setAttribute("aria-label", "Detener audio en polaco: " + text); window.speechSynthesis.speak(utterance);
}

function playPolishAudio(text, button) {
  const requirePiper = button?.dataset?.requirePiper === "true";
  if (!button) return;

  // Cualquier botón que represente únicamente un fonema especial debe ir
  // directamente a PolFon, independientemente del módulo que lo haya creado.
  const isolatedSound = A0_POLFON_SOUNDS[normalizePolishAudioText(text)];
  if (isolatedSound) {
    playPolFonAudio(isolatedSound.id, button);
    return;
  }
  // Un segundo toque en el mismo botón cancela la espera de red.
  if (button.dataset.audioRoutePending === "true" && pendingPolishAudioButton === button) {
    stopActivePiperAudio();
    return;
  }
  if (activePolishAudioButton === button && activePolishAudio) {
    playPiperVocabularyAudio(text, button);
    return;
  }

  // Detiene el audio anterior e invalida cualquier resolución asíncrona antigua.
  stopActivePiperAudio();
  const requestVersion = polishAudioRequestVersion;
  if (activePolishSpeechButton) {
    resetPolishAudioButton(activePolishSpeechButton, activePolishSpeechButton.dataset.polishAudio || "");
    activePolishSpeechButton = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();

  // Si ya conocemos la ruta, Audio.play() se ejecuta en el gesto original.
  const source = getPiperAudioSourceSync(text, button.dataset.polishAudioRole || "");
  if (source) {
    playPiperVocabularyAudio(text, button, source);
    return;
  }
  if (vocabularyPiperManifestData && dialoguePiperManifestData) {
    if (requirePiper) {
      button.title = "Esta expresión no tiene una grabación Piper en el catálogo.";
      return;
    }
    playPolishAudioLegacy(text, button);
    return;
  }

  pendingPolishAudioButton = button;
  button.dataset.audioRoutePending = "true";
  // Mantenerlo habilitado permite cancelar una carga lenta con otro toque.
  button.disabled = false;
  button.textContent = "…";
  button.setAttribute("aria-label", "Cargando audio en polaco: " + text);
  getPiperAudioSource(text, button.dataset.polishAudioRole || "").then(src => {
    if (requestVersion !== polishAudioRequestVersion || pendingPolishAudioButton !== button) return;
    pendingPolishAudioButton = null;
    delete button.dataset.audioRoutePending;
    if (src) playPiperVocabularyAudio(text, button, src);
    else if (requirePiper) {
      resetPolishAudioButton(button, text);
      button.title = "Esta expresión no tiene una grabación Piper en el catálogo.";
    } else {
      playPolishAudioLegacy(text, button);
    }
  }).catch(() => {
    if (requestVersion !== polishAudioRequestVersion || pendingPolishAudioButton !== button) return;
    pendingPolishAudioButton = null;
    delete button.dataset.audioRoutePending;
    resetPolishAudioButton(button, text);
    button.title = "No se pudo cargar el catálogo de audio. Comprueba la conexión e inténtalo de nuevo.";
    if (!requirePiper) playPolishAudioLegacy(text, button);
  });
}

// API única para que los módulos de aprendizaje y Álex utilicen las mismas grabaciones Piper.
window.CzeAmigoAudio = window.CzeAmigoAudio || {};
window.CzeAmigoAudio.stop = function() {
  stopActivePiperAudio();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
};
const sharedPolishAudioControls = new Map();
window.CzeAmigoAudio.playText = function(text, control, role = "") {
  const value = String(text || "").trim();
  if (!value) return false;
  const key = String(role || "") + "|" + value;
  let button = control;
  if (button) {
    button.dataset.polishAudio = value;
    if (role) button.dataset.polishAudioRole = role;
  } else {
    button = sharedPolishAudioControls.get(key);
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.dataset.polishAudio = value;
      if (role) button.dataset.polishAudioRole = role;
      sharedPolishAudioControls.set(key, button);
    }
  }
  playPolishAudio(value, button);
  return true;
};

document.addEventListener("click", event => { const button = event.target.closest("[data-polish-audio]"); if (!button || button.closest('[data-mission-action="listen"]') || button.hasAttribute("data-comm-audio")) return; event.preventDefault(); playPolishAudio(button.dataset.polishAudio || "", button); }, true);

function commonsFileUrl(file, width = 900) {
  return "https://commons.wikimedia.org/wiki/Special:FilePath/" +
    encodeURIComponent(file) + "?width=" + width;
}

function commonsFilePage(file) {
  return "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file.replace(/ /g, "_"));
}

function passportPhoto(file, alt, className = "passport-photo") {
  const img = document.createElement("img");
  img.className = className;
  img.src = commonsFileUrl(file, 1000);
  img.alt = alt;
  img.loading = "lazy";
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  img.addEventListener("error", () => {
    img.hidden = true;
  }, { once: true });
  return img;
}

function passportPhotoWithCredit(item, alt, className = "passport-photo") {
  const frame = passportElement("div", "passport-photo-frame");
  frame.appendChild(passportPhoto(item.file, alt || item.name, className));
  const details = passportElement("details", "passport-photo-info");
  const trigger = passportElement("summary", "", "ⓘ");
  trigger.setAttribute("aria-label", "Ver autor y licencia de la fotografía");
  const panel = passportElement("div", "passport-photo-info-panel");
  panel.append(
    passportElement("strong", "", item.author || "Autor no indicado"),
    passportElement("span", "", (item.license || "Licencia indicada en la fuente") + " · Wikimedia Commons")
  );
  const source = passportElement("a", "", "Ver fotografía original y créditos");
  source.href = commonsFilePage(item.file);
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  panel.appendChild(source);
  details.append(trigger, panel);
  frame.appendChild(details);
  return frame;
}

function passportElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderPassportMap(snapshot) {
  const discovered = snapshot.discoveredDestinations || [];
  const content = document.getElementById("passport-content");
  const mapSection = passportElement("section", "passport-map-section");
  mapSection.append(
    passportElement("h2", "", "Explora el mapa de Polonia"),
    passportElement("p", "passport-note", "Silueta real de las fronteras de Polonia. Los marcadores son aproximados: pulsa una ciudad para abrir su ficha, ver fotografías y escuchar una frase en polaco.")
  );

  const map = passportElement("div", "passport-map-surface");
  map.setAttribute("role", "group");
  map.setAttribute("aria-label", "Explorador geográfico de ciudades de Polonia");
  const mapImage = document.createElement("img");
  mapImage.className = "passport-poland-shape";
  mapImage.src = "https://commons.wikimedia.org/wiki/Special:FilePath/Poland_-_shape.svg";
  mapImage.alt = "Silueta real de las fronteras de Polonia";
  mapImage.loading = "eager";
  mapImage.decoding = "async";
  map.appendChild(mapImage);
  map.appendChild(passportElement("span", "passport-map-country-label", "POLSKA"));

  PASSPORT_DESTINATIONS.forEach(city => {
    const pin = passportElement(
      "button",
      "passport-map-pin" + (discovered.includes(city.id) ? " discovered" : ""),
      city.icon
    );
    pin.type = "button";
    pin.style.left = city.x + "%";
    pin.style.top = city.y + "%";
    pin.dataset.passportAction = "open";
    pin.dataset.destination = city.id;
    pin.dataset.citySearch = (city.name + " " + city.spanish + " " + city.region).toLocaleLowerCase("es");
    pin.title = city.name + " · " + city.spanish;
    pin.setAttribute("aria-label", "Ver " + city.name + (discovered.includes(city.id) ? ", descubierto" : ", pendiente"));
    map.appendChild(pin);
  });

  mapSection.appendChild(map);

  const legend = passportElement("div", "passport-map-legend");
  legend.append(
    passportElement("span", "", "📍 Pendiente"),
    passportElement("span", "", "🟢 Descubierto")
  );
  mapSection.appendChild(legend);
  const mapCreditLink = passportElement("a", "passport-photo-credit passport-map-credit-link", "Silueta de Polonia: Marcin “dome” Dąbrowski · dominio público · Wikimedia Commons");
  mapCreditLink.href = "https://commons.wikimedia.org/wiki/File:Poland_-_shape.svg";
  mapCreditLink.title = "Silueta de Polonia de Marcin “dome” Dąbrowski, publicada en dominio público.";
  mapCreditLink.target = "_blank";
  mapCreditLink.rel = "noopener noreferrer";
  mapSection.appendChild(mapCreditLink);

  const explorer = passportElement("div", "passport-city-explorer");
  const search = passportElement("input", "passport-city-search");
  search.type = "search";
  search.placeholder = "Buscar ciudad o región…";
  search.setAttribute("aria-label", "Buscar una ciudad o región de Polonia");
  search.dataset.passportSearch = "cities";
  const surprise = passportElement("button", "passport-small-button passport-surprise-button", "🎲 Sorpréndeme con una ciudad");
  surprise.type = "button";
  surprise.dataset.passportAction = "surprise";
  explorer.append(search, surprise);
  mapSection.appendChild(explorer);

  const list = passportElement("div", "passport-city-grid");
  list.id = "passport-city-grid";
  PASSPORT_DESTINATIONS.forEach(city => {
    const isDiscovered = discovered.includes(city.id);
    const card = passportElement("article", "passport-city-card" + (isDiscovered ? " is-discovered" : ""));
    card.dataset.citySearch = (city.name + " " + city.spanish + " " + city.region).toLocaleLowerCase("es");
    const top = passportElement("div", "passport-city-top");
    top.append(
      passportElement("span", "passport-city-icon", city.icon),
      passportElement("span", "passport-city-status", isDiscovered ? "Descubierto" : "Por descubrir")
    );
    if (city.imageFile) {
      card.appendChild(passportPhotoWithCredit({
        file: city.imageFile, name: city.name, author: city.imageAuthor, license: city.imageLicense
      }, "Fotografía de " + city.name));
    }
    card.append(
      top,
      passportElement("h3", "", city.name),
      passportElement("p", "passport-city-spanish", city.spanish),
      passportElement("small", "", city.region)
    );
    const button = passportElement("button", "passport-small-button", "Ver destino →");
    button.type = "button";
    button.dataset.passportAction = "open";
    button.dataset.destination = city.id;
    card.appendChild(button);
    list.appendChild(card);
  });

  mapSection.appendChild(list);
  const noResults = passportElement("p", "passport-city-no-results");
  noResults.id = "passport-city-no-results";
  noResults.hidden = true;
  noResults.textContent = "No encontramos esa ciudad. Prueba con otro nombre o región.";
  mapSection.appendChild(noResults);
  content.replaceChildren(mapSection);


  if (passportSelectedDestination) {
    renderPassportDestination(snapshot, passportSelectedDestination);
  }
}

const PASSPORT_PLACE_PHOTOS = {
  "warszawa|Stare Miasto": {
    name: "Casco antiguo de Varsovia · Rynek Starego Miasta",
    file: "Warszawa Rynek Starego Miasta.jpg",
    author: "Andrzej Otrębski",
    license: "CC BY-SA 3.0"
  },
  "krakow|Wawel": {
    name: "Castillo de Wawel · Cracovia",
    file: "Wawel Castle Krakow.jpg",
    author: "Lotse8",
    license: "CC BY-SA 4.0"
  }
};

const PASSPORT_CITY_EXTRAS = {
  warszawa: {
    fact: "El casco antiguo de Varsovia fue reconstruido después de la Segunda Guerra Mundial y hoy forma parte del Patrimonio Mundial de la UNESCO.",
    highlights: [
      ["Stare Miasto", "Calles históricas, la plaza del mercado y fachadas reconstruidas."],
      ["Łazienki Królewskie", "Un gran conjunto de jardines y palacios para pasear."],
      ["Muzeum Powstania Warszawskiego", "Un museo dedicado al Levantamiento de Varsovia de 1944."]
    ],
    taste: ["Wuzetka", "Pastel de chocolate y crema asociado a Varsovia."],
    tip: "Para combinar varios puntos, consulta el transporte público: la ciudad es extensa y tiene metro, tranvías y autobuses.",
    phrases: [
      ["Poproszę bilet do muzeum.", "Quisiera una entrada para el museo.", "po-PRÓ-she BÍ-let do mu-ZÉ-um"],
      ["Gdzie jest metro?", "¿Dónde está el metro?", "GDYE yest MÉ-tro"]
    ]
  },
  krakow: {
    fact: "Kraków fue durante siglos una de las principales sedes del poder real polaco; Wawel conserva esa memoria histórica.",
    highlights: [
      ["Wawel", "Castillo y catedral sobre la colina junto al Vístula."],
      ["Rynek Główny", "La gran plaza medieval del centro histórico."],
      ["Kazimierz", "Barrio con patrimonio judío, sinagogas, cafés y galerías."]
    ],
    taste: ["Obwarzanek krakowski", "Rosquilla tradicional de Cracovia, protegida como especialidad regional."],
    tip: "El centro histórico se recorre bien a pie; reserva tiempo para pasear también por Kazimierz.",
    phrases: [
      ["Gdzie jest Wawel?", "¿Dónde está Wawel?", "GDYE yest VÁ-vel"],
      ["Poproszę obwarzanek.", "Un obwarzanek, por favor.", "po-PRÓ-she ob-va-ZÁ-nek"]
    ]
  },
  gdansk: {
    fact: "Gdańsk forma, junto con Sopot y Gdynia, la Triciudad (Trójmiasto), conectada por transporte ferroviario metropolitano.",
    highlights: [
      ["Długi Targ", "La ruta monumental del centro, con la Fuente de Neptuno."],
      ["Żuraw", "La histórica grúa portuaria junto al río Motława."],
      ["Westerplatte", "Un lugar clave para comprender el inicio de la Segunda Guerra Mundial en Europa."]
    ],
    taste: ["Śledź po kaszubsku", "Arenque preparado al estilo casubio, una especialidad de la región de Pomerania."],
    tip: "Si tienes más tiempo, Sopot y Gdynia son excursiones sencillas desde Gdańsk.",
    phrases: [
      ["Gdzie jest Długi Targ?", "¿Dónde está Długi Targ?", "GDYE yest DÚ-gui TARK"],
      ["Czy to jest bursztyn?", "¿Esto es ámbar?", "CHɨ to yest BÚR-shtin"]
    ]
  },
  wroclaw: {
    fact: "Wrocław está atravesada por el Óder y sus brazos fluviales; sus puentes y pequeñas figuras de gnomos forman parte de su imagen más reconocible.",
    highlights: [
      ["Rynek", "Una de las plazas históricas más conocidas del país."],
      ["Ostrów Tumski", "La parte más antigua de la ciudad, con un ambiente histórico."],
      ["Hala Stulecia", "Edificio modernista incluido en la lista del Patrimonio Mundial de la UNESCO."]
    ],
    taste: ["Kluski śląskie", "Bolas de patata tradicionales de la región de Silesia."],
    tip: "Al recorrer el centro, fíjate en el suelo y las fachadas: puedes convertir la búsqueda de gnomos en un pequeño juego.",
    phrases: [
      ["Gdzie są krasnale?", "¿Dónde están los gnomos?", "GDYE son kras-NÁ-le"],
      ["Gdzie jest Ostrów Tumski?", "¿Dónde está Ostrów Tumski?", "GDYE yest ÓS-truf TÚM-ski"]
    ]
  },
  poznan: {
    fact: "Poznań está vinculada a los orígenes del Estado polaco y es la capital histórica de la región de Wielkopolska.",
    highlights: [
      ["Stary Rynek", "La plaza del mercado y su ayuntamiento renacentista."],
      ["Ostrów Tumski", "La isla de la catedral, uno de los lugares históricos más antiguos."],
      ["Centrum Szyfrów Enigma", "Un espacio dedicado a la historia del descifrado de Enigma."]
    ],
    taste: ["Rogal świętomarciński", "Dulce tradicional de San Martín, especialmente asociado a Poznań."],
    tip: "Si visitas el centro al mediodía, mira la torre del ayuntamiento: los cabritos mecánicos son una tradición local.",
    phrases: [
      ["Gdzie są koziołki?", "¿Dónde están los cabritos?", "GDYE son ko-ZHÓW-ki"],
      ["Poproszę rogala świętomarcińskiego.", "Un rogal de San Martín, por favor.", "po-PRÓ-she ro-GÁ-la shfye-to-mar-chin-SKYE-go"]
    ]
  },
  torun: {
    fact: "El casco antiguo medieval de Toruń está inscrito en la lista del Patrimonio Mundial de la UNESCO y la ciudad es conocida por Nicolás Copérnico.",
    highlights: [
      ["Rynek Staromiejski", "La plaza central rodeada de arquitectura gótica."],
      ["Dom Mikołaja Kopernika", "Museo relacionado con la vida y la época de Copérnico."],
      ["Mury i Krzywa Wieża", "Restos de las murallas medievales y la famosa torre inclinada."]
    ],
    taste: ["Piernik toruński", "Pan de jengibre tradicional, uno de los símbolos gastronómicos de Toruń."],
    tip: "El centro histórico es compacto: puedes descubrirlo a pie y hacer una pausa para probar piernik.",
    phrases: [
      ["Poproszę piernik.", "Un pan de jengibre, por favor.", "po-PRÓ-she PYÉR-nik"],
      ["Gdzie jest dom Kopernika?", "¿Dónde está la casa de Copérnico?", "GDYE yest dom ko-per-NÍ-ka"]
    ]
  },
  lodz: {
    fact: "Łódź creció como gran centro textil e industrial; hoy reutiliza parte de sus antiguas fábricas como espacios culturales.",
    highlights: [
      ["Ulica Piotrkowska", "Una de las calles comerciales y sociales más largas y conocidas de Polonia."],
      ["Manufaktura", "Antiguo complejo industrial textil convertido en espacio cultural y comercial."],
      ["Księży Młyn", "Conjunto histórico relacionado con la industria textil."]
    ],
    taste: ["Zalewajka", "Sopa regional de Łódź preparada tradicionalmente con patata y una base ácida."],
    tip: "Mira hacia arriba en Piotrkowska: patios y fachadas cuentan parte de la historia industrial de la ciudad.",
    phrases: [
      ["Gdzie jest ulica Piotrkowska?", "¿Dónde está la calle Piotrkowska?", "GDYE yest u-LÍ-tsa pyotr-KÓF-ska"],
      ["Gdzie jest Manufaktura?", "¿Dónde está Manufaktura?", "GDYE yest ma-nu-fak-TÚ-ra"]
    ]
  },
  lublin: {
    fact: "Lublin fue un importante punto de encuentro entre tradiciones culturales del este y el oeste de Europa.",
    highlights: [
      ["Brama Krakowska", "Una de las entradas históricas más reconocibles del casco antiguo."],
      ["Zamek Lubelski", "Castillo que domina el centro y alberga un museo."],
      ["Plac Po Farze", "Una plaza con restos arqueológicos de la antigua iglesia de San Miguel."]
    ],
    taste: ["Cebularz lubelski", "Pan plano tradicional con cebolla y semillas de amapola, especialidad regional protegida."],
    tip: "Recorre el casco antiguo sin prisa: varias calles y patios esconden detalles que pasan desapercibidos desde la plaza principal.",
    phrases: [
      ["Gdzie jest Brama Krakowska?", "¿Dónde está la Puerta de Cracovia?", "GDYE yest BRÁ-ma kra-KÓF-ska"],
      ["Poproszę cebularz.", "Un cebularz, por favor.", "po-PRÓ-she tse-BÚ-lash"]
    ]
  },
  szczecin: {
    fact: "Szczecin está vinculada al estuario del Óder y al mar Báltico; su trazado urbano conserva huellas de su pasado portuario.",
    highlights: [
      ["Wały Chrobrego", "Terrazas monumentales con vistas al río."],
      ["Zamek Książąt Pomorskich", "Castillo de los duques de Pomerania."],
      ["Filharmonia im. M. Karłowicza", "Edificio contemporáneo conocido por su arquitectura."]
    ],
    taste: ["Pasztecik szczeciński", "Masa frita rellena, especialidad muy asociada a Szczecin."],
    tip: "Combina el paseo por Wały Chrobrego con la zona del río para entender la relación de la ciudad con el agua.",
    phrases: [
      ["Gdzie są Wały Chrobrego?", "¿Dónde están las terrazas de Wały Chrobrego?", "GDYE son VÁ-wi hro-BRÉ-go"],
      ["Gdzie jest port?", "¿Dónde está el puerto?", "GDYE yest port"]
    ]
  },
  zakopane: {
    fact: "Zakopane es uno de los principales centros de la cultura montañesa de Podhale, al pie de los montes Tatras.",
    highlights: [
      ["Krupówki", "La calle peatonal más conocida, con tiendas y restaurantes."],
      ["Gubałówka", "Mirador accesible mediante funicular, con vistas a los Tatras."],
      ["Wielka Krokiew", "Trampolín de saltos de esquí ligado a la tradición deportiva local."]
    ],
    taste: ["Oscypek", "Queso ahumado tradicional de leche de oveja de Podhale."],
    tip: "Antes de salir a caminar por la montaña, consulta las condiciones y avisos oficiales del Parque Nacional de los Tatras.",
    phrases: [
      ["Gdzie są Krupówki?", "¿Dónde está Krupówki?", "GDYE son kru-PÚF-ki"],
      ["Poproszę oscypek.", "Un oscypek, por favor.", "po-PRÓ-she os-TSÍ-pek"]
    ]
  },
  malbork: {
    fact: "El castillo de Malbork es un conjunto monumental de la Orden Teutónica y está inscrito en el Patrimonio Mundial de la UNESCO.",
    highlights: [
      ["Zamek w Malborku", "Un enorme conjunto fortificado de ladrillo."],
      ["Przedzamcze", "La zona exterior del conjunto, antes de entrar al castillo."],
      ["Nad Nogatem", "Paseo junto al río Nogat con vistas al castillo."]
    ],
    taste: ["Kuchnia żuławska", "La cocina de Żuławy combina influencias regionales; busca productos locales de temporada."],
    tip: "Comprueba horarios, entradas y recorridos del castillo antes de viajar: la visita requiere tiempo.",
    phrases: [
      ["Gdzie jest wejście do zamku?", "¿Dónde está la entrada al castillo?", "GDYE yest VÉYSH-che do ZÁM-ku"],
      ["Poproszę bilet do zamku.", "Una entrada para el castillo, por favor.", "po-PRÓ-she BÍ-let do ZÁM-ku"]
    ]
  },
  bialystok: {
    fact: "Podlasie es una región de gran diversidad cultural y natural, con tradiciones polacas, bielorrusas, lituanas y tártaras.",
    highlights: [
      ["Pałac Branickich", "Residencia barroca conocida como el Versalles de Podlasie."],
      ["Rynek Kościuszki", "El espacio central de encuentro de la ciudad."],
      ["Muzeum Pamięci Sybiru", "Museo dedicado a la memoria de las deportaciones a Siberia."]
    ],
    taste: ["Kartacze", "Grandes bolas de patata rellenas, populares en la cocina del noreste."],
    tip: "Białystok puede ser un buen punto de partida para explorar otros paisajes y localidades de Podlasie.",
    phrases: [
      ["Gdzie jest Pałac Branickich?", "¿Dónde está el Palacio Branicki?", "GDYE yest PÁ-wats bra-NÍT-skih"],
      ["Poproszę kartacze.", "Kartacze, por favor.", "po-PRÓ-she kar-TÁ-che"]
    ]
  },
  olsztyn: {
    fact: "Olsztyn es la capital de Warmia y está rodeada por lagos y bosques característicos de la región de Warmia y Masuria.",
    highlights: [
      ["Zamek Kapituły Warmińskiej", "Castillo relacionado con la historia de Warmia y con Nicolás Copérnico."],
      ["Stare Miasto", "Calles históricas alrededor de la plaza y la puerta alta."],
      ["Jezioro Ukiel", "Un lago urbano con espacios para descansar y actividades acuáticas."]
    ],
    taste: ["Dzyndzałki warmińskie", "Pequeñas empanadillas tradicionales de Warmia."],
    tip: "En temporada cálida, consulta las opciones locales de transporte y actividades junto al lago Ukiel.",
    phrases: [
      ["Gdzie jest jezioro?", "¿Dónde está el lago?", "GDYE yest ye-ZHÓ-ro"],
      ["Poproszę bilet autobusowy.", "Un billete de autobús, por favor.", "po-PRÓ-she BÍ-let au-to-bu-SÓ-vi"]
    ]
  }
};

function renderPassportDestination(snapshot, id) {
  const city = PASSPORT_DESTINATIONS.find(item => item.id === id);
  const extra = PASSPORT_CITY_EXTRAS[id];
  const content = document.getElementById("passport-content");
  if (!city || !extra || !content) return;

  const discovered = snapshot.discoveredDestinations.includes(id);
  const detail = passportElement("article", "passport-destination-detail");
  const back = passportElement("button", "back-button", "← Volver al mapa");
  back.type = "button";
  back.dataset.passportAction = "back";
  detail.append(back);

  if (city.imageFile) {
    detail.appendChild(passportPhotoWithCredit({
      file: city.imageFile, name: city.name, author: city.imageAuthor, license: city.imageLicense
    }, "Vista de " + city.name, "passport-photo passport-city-hero"));
  }

  detail.append(
    passportElement("span", "passport-detail-icon", city.icon),
    passportElement("p", "eyebrow", city.region),
    passportElement("h2", "", city.name + " · " + city.spanish),
    polishAudioButton(city.name),
    passportElement("p", "passport-detail-description", city.description),
    passportElement("div", "passport-city-fact", "💡 " + extra.fact)
  );

  const highlights = passportElement("section", "passport-city-section");
  highlights.appendChild(passportElement("h3", "", "Lugares para descubrir"));
  const highlightGrid = passportElement("div", "passport-city-highlights");
  const routePanel = passportElement("section", "passport-city-route-builder");
  routePanel.append(
    passportElement("h3", "", "Diseña tu pequeña ruta"),
    passportElement("p", "", "Elige los lugares que te gustaría visitar. Puedes marcar uno, dos o los tres.")
  );
  const routeChoices = passportElement("div", "passport-city-route-choices");
  extra.highlights.forEach((item, index) => {
    const card = passportElement("article", "passport-city-highlight");
    const placeButton = passportElement("button", "passport-city-place-toggle", "＋ Añadir a mi ruta");
    placeButton.type = "button";
    placeButton.dataset.passportAction = "city-stop";
    placeButton.dataset.place = item[0];
    placeButton.setAttribute("aria-pressed", "false");
    const heading = passportElement("strong", "", item[0]);
    const description = passportElement("p", "", item[1]);
    const placePhoto = PASSPORT_PLACE_PHOTOS[id + "|" + item[0]];
    card.append(
      passportElement("span", "passport-city-highlight-number", String(index + 1).padStart(2, "0")),
      heading,
      description
    );
    if (placePhoto) card.appendChild(passportPhotoWithCredit(placePhoto, placePhoto.name));
    card.appendChild(placeButton);
    highlightGrid.appendChild(card);
    const choice = passportElement("span", "passport-city-route-name", item[0]);
    choice.hidden = true;
    choice.dataset.routeName = item[0];
    routeChoices.appendChild(choice);
  });
  const routeStatus = passportElement("p", "passport-city-route-status", "Todavía no has elegido paradas.");
  routeStatus.id = "passport-city-route-status";
  routePanel.append(routeChoices, routeStatus);
  highlights.appendChild(highlightGrid);
  detail.append(highlights, routePanel);

  const localCulture = passportElement("section", "passport-city-section passport-city-local");
  localCulture.append(
    passportElement("h3", "", "Un sabor de la región"),
    passportElement("strong", "", extra.taste[0]),
    passportElement("p", "", extra.taste[1]),
    passportElement("h3", "", "Un poco de cultura"),
    passportElement("p", "", city.culture),
    passportElement("h3", "", "Consejo para explorar"),
    passportElement("p", "", extra.tip)
  );
  detail.appendChild(localCulture);

  const phraseSection = passportElement("section", "passport-city-section");
  phraseSection.append(
    passportElement("h3", "", "Polaco para usar allí"),
    passportElement("p", "passport-note", "Escucha las expresiones y descubre cómo utilizarlas en una situación real.")
  );
  const phraseGrid = passportElement("div", "passport-city-phrases");
  extra.phrases.forEach(item => {
    const phraseCard = passportElement("article", "passport-city-phrase");
    phraseCard.append(
      passportElement("strong", "passport-polish-phrase", item[0]),
      polishAudioButton(item[0]),
      passportElement("p", "", item[1]),
      passportElement("small", "passport-pronunciation", "Pronunciación: " + item[2])
    );
    phraseGrid.appendChild(phraseCard);
  });
  phraseSection.appendChild(phraseGrid);
  detail.appendChild(phraseSection);

  const featuredPhrase = passportElement("section", "passport-city-section passport-city-featured-phrase");
  featuredPhrase.append(
    passportElement("h3", "", "Una frase para tu viaje"),
    passportElement("p", "passport-polish-phrase", city.phrase),
    polishAudioButton(city.phrase),
    passportElement("p", "", city.translation),
    passportElement("small", "passport-pronunciation", "Pronunciación: " + city.pronunciation)
  );
  detail.appendChild(featuredPhrase);

  const sources = passportElement("div", "passport-city-sources");
  const travelSource = passportElement("a", "", "Poland Travel · Ciudades");
  travelSource.href = "https://www.poland.travel/en/cities/";
  travelSource.target = "_blank";
  travelSource.rel = "noopener noreferrer";
  const heritageSource = passportElement("a", "", "UNESCO · Patrimonio en Polonia");
  heritageSource.href = "https://whc.unesco.org/en/statesparties/pl/";
  heritageSource.target = "_blank";
  heritageSource.rel = "noopener noreferrer";
  sources.append(travelSource, heritageSource);
  detail.appendChild(sources);

  const sourceNote = passportElement("small", "passport-note", "Información cultural de orientación. Comprueba horarios, entradas y avisos en las páginas oficiales antes de viajar.");
  detail.appendChild(sourceNote);

  const challenge = passportElement("div", "passport-challenge passport-city-challenge");
  challenge.append(
    passportElement("span", "eyebrow", "RETO DEL DESTINO"),
    passportElement("h3", "", city.question)
  );

  if (discovered && passportPracticeDestination !== id) {
    challenge.append(
      passportElement("p", "passport-success", "✓ Ya has descubierto este destino y tienes su sello."),
    );
    const practiceAgain = passportElement("button", "passport-small-button passport-practice-again", "Practicar de nuevo");
    practiceAgain.type = "button";
    practiceAgain.dataset.passportAction = "practice";
    practiceAgain.dataset.destination = id;
    challenge.appendChild(practiceAgain);
  } else {
    city.options.forEach((option, index) => {
      const answer = passportElement("button", "passport-answer", option);
      answer.type = "button";
      answer.dataset.passportAction = "answer";
      answer.dataset.destination = city.id;
      answer.dataset.answer = String(index);
      challenge.appendChild(answer);
    });
  }

  detail.appendChild(challenge);
  content.replaceChildren(detail);
}

function renderPassportStamps(snapshot) {
  const content = document.getElementById("passport-content");
  const stamps = snapshot.passportStamps || [];
  const grid = passportElement("div", "passport-stamp-grid");

  PASSPORT_DESTINATIONS.forEach(city => {
    const unlocked = stamps.includes("passport-" + city.id);
    const stamp = passportElement("article", "passport-stamp" + (unlocked ? " unlocked" : " locked"));
    stamp.append(
      passportElement("span", "passport-stamp-icon", unlocked ? city.icon : "🔒"),
      passportElement("strong", "", unlocked ? city.name : "Destino pendiente"),
      passportElement("small", "", unlocked ? city.region : "Sello por conseguir")
    );
    grid.appendChild(stamp);
  });

  content.replaceChildren(
    passportElement("h2", "", "Mi colección de sellos"),
    passportElement("p", "passport-note", "Cada desafío superado te permite conseguir el sello de ese destino."),
    grid
  );
}

const PASSPORT_CULTURE_DETAILS = {
  gastronomy: {
    title: "Gastronomía polaca",
    intro: "La cocina polaca combina sopas contundentes, masas rellenas, platos de temporada y recetas familiares. Los ingredientes y las preparaciones cambian según la región.",
    sections: [
      { heading: "Platos que conviene conocer", body: "Pierogi (empanadillas cocidas o doradas) pueden llevar patata y queso, carne, col y setas o fruta. Żurek es una sopa ligeramente ácida preparada con fermento de harina de centeno; suele servirse con huevo y salchicha blanca. Bigos combina col fermentada, col fresca y distintas carnes. Barszcz es una sopa de remolacha que puede servirse clara o con pequeños raviolis llamados uszka." },
      { heading: "Pan, dulces y productos regionales", body: "Piernik es un pan de especias tradicional, especialmente asociado a Toruń. Sernik es una tarta de queso. Oscypek es un queso ahumado de leche de oveja protegido como producto regional de Podhale. No todos estos platos se comen a diario: muchos aparecen en celebraciones o reuniones familiares." },
      { heading: "En la mesa", body: "En una comida familiar es habitual empezar con sopa y continuar con un plato principal. Para pedir con cortesía puedes decir «Poproszę…» (Quisiera…), y para dar las gracias «Dziękuję»." }
    ],
    gallery: [
      { name:"Pierogi", note:"Masa rellena; puede llevar patata y queso, carne, col, setas o fruta.", file:"Just made pierogi.jpg", author:"Jakub T. Jankiewicz", license:"CC BY-SA 4.0" },
      { name:"Żurek", note:"Sopa de centeno fermentado, a menudo con huevo y salchicha blanca.", file:"Żurek soup.jpg", author:"Maksym Kozlenko", license:"CC BY-SA 4.0" },
      { name:"Bigos", note:"Guiso de col fresca y fermentada con distintas carnes.", file:"Bigos - 2024.03.01.jpg", author:"Aw58", license:"CC BY-SA 4.0" },
      { name:"Barszcz", note:"Sopa de remolacha, servida clara o con uszka.", file:"Barszcz.jpg", author:"Ludek", license:"CC BY-SA 4.0 / GFDL" },
      { name:"Oscypek", note:"Queso ahumado de oveja tradicional de Podhale.", file:"Oscypki.jpg", author:"Pawel Swiegoda", license:"CC BY-SA 2.5" },
      { name:"Piernik de Toruń", note:"Galletas de jengibre tradicionales de Toruń.", file:"PL gingerbread from Torun.jpg", author:"Marcin Floryan", license:"CC BY 2.5" },
      { name:"Sernik", note:"Tarta polaca de queso fresco.", file:"2023 Sernik polski (1).jpg", author:"Jacek Halicki", license:"CC BY-SA 4.0" }
    ],
    words: [["Pierogi","Empanadillas rellenas","pye-RÓ-gui"],["Żurek","Sopa de centeno fermentado","ZHÚ-rek"],["Bigos","Guiso de col y carne","BÍ-gos"],["Barszcz","Sopa de remolacha","BÁR-shch"],["Smacznego!","¡Buen provecho!","smach-NÉ-go"]]
  },
  festivals: {
    title: "Fiestas y tradiciones",
    intro: "El calendario polaco reúne celebraciones religiosas, familiares y nacionales. Algunas costumbres son muy extendidas, aunque las familias pueden vivirlas de maneras diferentes.",
    sections: [
      { heading: "Boże Narodzenie · Navidad", body: "La cena de Wigilia se celebra tradicionalmente el 24 de diciembre. En muchas familias se comparte una cena especial, se deja un lugar libre en la mesa y se intercambia el opłatek, una oblea fina. La tradición de doce platos es conocida, pero no todas las casas siguen exactamente el mismo menú." },
      { heading: "Wielkanoc · Pascua", body: "La Semana Santa y la Pascua tienen gran importancia cultural. El Sábado Santo muchas familias llevan a bendecir una cesta de alimentos llamada święconka. El lunes de Pascua se conoce como Śmigus-Dyngus y está asociado a la costumbre festiva de salpicarse con agua." },
      { heading: "Días de memoria y celebraciones nacionales", body: "El 1 de noviembre, Wszystkich Świętych (Todos los Santos), muchas personas visitan los cementerios y encienden velas. El 11 de noviembre se celebra el Día de la Independencia de Polonia. El 3 de mayo se conmemora la Constitución de 1791." }
    ],
    gallery: [
      { name:"La mesa de Wigilia", note:"Una mesa preparada para la cena tradicional de Nochebuena.", file:"Wigilia potrawy 554.jpg", author:"Przykuta", license:"CC BY-SA 3.0" },
      { name:"Śmigus-Dyngus", note:"El lunes de Pascua, conocido popularmente como el lunes de agua.", file:"Zz07 smigus dyngus sanok 2010.JPG", author:"Silar", license:"CC BY-SA 3.0" }
    ],
    words: [["Wigilia","Cena de Nochebuena","vi-GUI-lia"],["Wielkanoc","Pascua","vye-LKÁ-nots"],["Święconka","Cesta de alimentos bendecidos","shfyen-TSON-ka"],["Wszystkich Świętych","Todos los Santos","FSHÍS-tkih shfYÉN-tih"],["Wesołych Świąt!","¡Felices fiestas!","ve-SÓ-uij shfyont"]]
  },
  castles: {
    title: "Castillos de Polonia",
    intro: "Los castillos polacos reflejan siglos de historia: fortalezas medievales, residencias reales y edificios reconstruidos que hoy funcionan como museos y espacios culturales.",
    sections: [
      { heading: "Malbork · El gran castillo de ladrillo", body: "El castillo de Malbork fue construido por la Orden Teutónica y es uno de los mayores complejos de castillo y fortificación de ladrillo del mundo. Está inscrito en la Lista del Patrimonio Mundial de la UNESCO desde 1997." },
      { heading: "Wawel · La residencia real de Cracovia", body: "La colina de Wawel reúne el castillo real y la catedral, vinculados durante siglos a la monarquía y a la historia del Estado polaco. Es uno de los lugares históricos más reconocibles del país." },
      { heading: "Książ y otras fortalezas", body: "El castillo de Książ, cerca de Wałbrzych, destaca por su tamaño y su ubicación sobre un promontorio. En distintas regiones también se conservan ruinas de castillos, fortalezas urbanas y residencias aristocráticas. Conviene comprobar horarios y acceso antes de viajar." }
    ],
    gallery: [
      { name:"Castillo de Malbork", note:"Gran fortaleza de ladrillo de la antigua Orden Teutónica.", file:"Malbork Castle.jpg", author:"KyokoMai", license:"CC BY-SA 4.0" },
      { name:"Castillo de Wawel", note:"Antigua residencia real en la colina de Wawel, Cracovia.", file:"Wawel Castle Krakow.jpg", author:"Lotse8", license:"CC BY-SA 4.0" }
    ],
    words: [["Zamek","Castillo","ZÁ-mek"],["Zamek w Malborku","Castillo de Malbork","ZÁ-mek f mal-BÓR-ku"],["Wawel","Wawel, conjunto histórico de Cracovia","VÁ-vel"],["Zwiedzanie","Visita turística","zvye-DZÁ-nye"],["Bilet wstępu","Entrada","BÍ-let FSTÉM-pu"]]
  },
  music: {
    title: "Música y folclore",
    intro: "La música polaca abarca desde las polonesas y mazurcas asociadas a la tradición clásica hasta músicas regionales interpretadas con violines, acordeones, gaitas y tambores. Los estilos cambian mucho de una región a otra.",
    sections: [
      { heading:"Chopin y la música clásica", body:"Fryderyk Chopin es uno de los compositores polacos más conocidos. Sus polonesas y mazurcas incorporan ritmos y referencias de las danzas de Polonia." },
      { heading:"Música tradicional", body:"En Podhale, la música de las montañas suele incluir violines y conjuntos de cuerda. En otras regiones existen repertorios, instrumentos y bailes propios. No hay un único traje ni un único sonido que represente a todo el país." },
      { heading:"Escucha con atención", body:"Fíjate en el ritmo, los instrumentos y la forma de bailar: son pistas para reconocer distintas tradiciones regionales." }
    ],
    gallery: [
      { name:"Músicos y bailarines", note:"Actuación de músicos y bailarines folclóricos polacos en Katowice.", file:"Polish folk dancers and musicians at Wikimania 2024 Katowice Poland Aug 2024.jpg", author:"Heidi Meudt", license:"CC BY 4.0" },
    ],
    words: [["Muzyka","Música","MÚ-zi-ka"],["Taniec","Baile","TÁ-nyets"],["Skrzypce","Violín","SKSHIP-tse"],["Śpiewać","Cantar","SHPIE-vach"],["Koncert","Concierto","KÓN-tsert"]]
  },
  customs: {
    title: "Costumbres y vida cotidiana",
    intro: "Las costumbres polacas no son iguales en todas las familias ni regiones. Algunas se viven en fechas especiales; otras forman parte de la convivencia, la hospitalidad y las celebraciones locales.",
    sections: [
      { heading:"La hospitalidad y las visitas", body:"En una visita a casa puede ser habitual quitarse los zapatos al entrar. Si no sabes qué hacer, observa a tus anfitriones o pregunta «Czy mam zdjąć buty?» (¿Debo quitarme los zapatos?)." },
      { heading:"Celebraciones compartidas", body:"En Navidad muchas familias se reúnen para Wigilia. En Pascua algunas preparan una cesta święconka y el lunes celebran Śmigus-Dyngus. Las prácticas concretas varían según la familia." },
      { heading:"Tradiciones regionales", body:"Los trajes, bordados, bailes y artesanías tradicionales muestran la diversidad cultural del país. El traje de Łowicz es conocido por sus franjas y colores vivos." }
    ],
    gallery: [
      { name:"Traje tradicional de Łowicz", note:"Un ejemplo de indumentaria regional, con franjas y colores característicos.", file:"Strój łowicki.jpg", author:"Brouilloute", license:"CC BY-SA 4.0" },
      { name:"La mesa familiar de Wigilia", note:"Una imagen de la preparación de la cena de Nochebuena.", file:"Wigilia potrawy 554.jpg", author:"Przykuta", license:"CC BY-SA 3.0" }
    ],
    words: [["Dzień dobry","Buenos días","DYEN DO-brɨ"],["Proszę","Por favor / adelante","PRÓ-she"],["Dziękuję","Gracias","djen-KÚ-ye"],["Gość","Invitado","GÓSHCH"],["Zwyczaj","Costumbre","ZVɨ-CHAY"]]
  },
  symbols: {
    title: "Símbolos de Polonia",
    intro: "Los símbolos nacionales ayudan a reconocer la identidad del país. La bandera y el escudo tienen un significado oficial y se utilizan en edificios públicos, ceremonias y celebraciones nacionales.",
    sections: [
      { heading:"La bandera · flaga", body:"La bandera nacional está formada por dos franjas horizontales: blanca arriba y roja abajo. Esos colores aparecen también en muchas celebraciones y actos públicos." },
      { heading:"El águila blanca · Orzeł Biały", body:"El escudo de Polonia muestra un águila blanca coronada sobre un escudo rojo. Es uno de los símbolos históricos más reconocibles del Estado polaco." },
      { heading:"El himno nacional", body:"Mazurek Dąbrowskiego es el himno nacional de Polonia. Su primera línea, «Jeszcze Polska nie zginęła», expresa que Polonia aún no ha desaparecido." }
    ],
    gallery: [
      { name:"Bandera de Polonia", note:"Bandera blanca y roja con el escudo nacional en esta variante oficial.", file:"Polish flag with coat of arms.jpg", author:"Olek Remesz (Orem)", license:"CC BY-SA 3.0" },
      { name:"Escudo nacional", note:"El águila blanca coronada sobre fondo rojo.", file:"National Coat of arms of the Poland.svg", author:"Gobierno de Polonia", license:"CC BY-SA 4.0" }
    ],
    words: [["Flaga","Bandera","FLÁ-ga"],["Godło","Escudo / emblema","GÓD-wo"],["Orzeł Biały","Águila Blanca","Ó-zhew BYÁ-wi"],["Hymn","Himno","HIMN"],["Polska","Polonia","PÓL-ska"]]
  }
};

function renderPassportGallery(items, heading) {
  if (!Array.isArray(items) || !items.length) return null;
  const gallery = passportElement("div", "passport-photo-gallery");
  items.forEach(item => {
    const card = passportElement("article", "passport-gallery-card");
    card.appendChild(passportPhotoWithCredit(item, item.name));
    card.append(
      passportElement("h3", "", item.name),
      passportElement("p", "", item.note)
    );
    gallery.appendChild(card);
  });
  const section = passportElement("section", "passport-gallery-section");
  section.append(
    passportElement("h3", "passport-culture-section-title", heading),
    gallery
  );
  return section;
}

function renderPassportCultureDetail() {
  const content = document.getElementById("passport-content");
  const data = PASSPORT_CULTURE_DETAILS[passportSelectedCulture];
  if (!content || !data) return;
  const detail = passportElement("article", "passport-culture-detail");
  const back = passportElement("button", "back-button", "← Volver a Cultura");
  back.type = "button";
  back.dataset.passportAction = "culture-back";
  detail.append(
    back,
    passportElement("p", "eyebrow", "CULTURA POLACA"),
    passportElement("h2", "", data.title),
    passportElement("p", "passport-culture-intro", data.intro)
  );
  const placedPhotos = new Set();
  data.sections.forEach((section, sectionIndex) => {
    const sectionBlock = passportElement("section", "passport-culture-topic");
    sectionBlock.append(
      passportElement("h3", "passport-culture-section-title", section.heading),
      passportElement("p", "passport-culture-section-body", section.body)
    );
    const matchingPhotos = (data.gallery || []).filter(item => {
      const title = data.title;
      let targetIndex = -1;
      if (title === "Gastronomía polaca") {
        targetIndex = ["Pierogi","Żurek","Bigos","Barszcz"].includes(item.name) ? 0 :
          ["Oscypek","Piernik de Toruń","Sernik"].includes(item.name) ? 1 : -1;
      } else if (title === "Fiestas y tradiciones") {
        targetIndex = item.name.includes("Wigilia") ? 0 : item.name.includes("Śmigus") ? 1 : -1;
      } else if (title === "Castillos de Polonia") {
        targetIndex = item.name.includes("Malbork") ? 0 : item.name.includes("Wawel") ? 1 : -1;
      } else if (title === "Música y folclore") {
        targetIndex = 1;
      } else if (title === "Costumbres y vida cotidiana") {
        targetIndex = item.name.includes("Wigilia") ? 1 : item.name.includes("Łowicz") ? 2 : -1;
      } else if (title === "Símbolos de Polonia") {
        targetIndex = item.name.includes("Bandera") ? 0 : item.name.includes("Escudo") ? 1 : -1;
      }
      return targetIndex === sectionIndex && !placedPhotos.has(item.file);
    });
    if (matchingPhotos.length) {
      const gallery = passportElement("div", "passport-inline-photo-grid");
      matchingPhotos.forEach(item => {
        placedPhotos.add(item.file);
        const card = passportElement("article", "passport-inline-photo-card");
        card.appendChild(passportPhotoWithCredit(item, item.name));
        card.append(
          passportElement("strong", "", item.name),
          passportElement("p", "", item.note)
        );
        gallery.appendChild(card);
      });
      sectionBlock.appendChild(gallery);
    }
    detail.appendChild(sectionBlock);
  });
  const remainingPhotos = (data.gallery || []).filter(item => !placedPhotos.has(item.file));
  const gallery = renderPassportGallery(remainingPhotos, "Otras fotografías");
  if (gallery) detail.appendChild(gallery);
  detail.appendChild(passportElement("h3", "passport-culture-section-title", "Palabras en polaco"));
  const words = passportElement("div", "passport-culture-words");
  data.words.forEach(word => {
    const card = passportElement("article", "passport-phrase-card");
    card.append(
      passportElement("strong", "passport-polish-phrase", word[0]),
      polishAudioButton(word[0]),
      passportElement("span", "", word[1]),
      passportElement("small", "passport-pronunciation", "Pronunciación: " + word[2])
    );
    words.appendChild(card);
  });
  detail.appendChild(words);
  content.replaceChildren(detail);
}

function renderPassportCulture() {
  const content = document.getElementById("passport-content");
  const items = [
    ["🥟","Gastronomía","Platos, ingredientes y costumbres de la mesa polaca.","gastronomy"],
    ["🎄","Fiestas","Navidad, Pascua y fechas importantes del calendario.","festivals"],
    ["🏰","Castillos","Fortalezas medievales y antiguas residencias reales.","castles"],
    ["🎶","Música y folclore","Instrumentos, danzas y tradiciones musicales regionales.","music"],
    ["🏡","Costumbres","Hospitalidad, celebraciones y vida cotidiana.","customs"],
    ["🦅","Símbolos","La bandera, el águila blanca y el himno nacional.","symbols"]
  ];
  const grid = passportElement("div", "passport-culture-grid");
  items.forEach(item => {
    const data = PASSPORT_CULTURE_DETAILS[item[3]];
    const card = passportElement("article", "passport-culture-card");
    const cover = data && data.gallery && data.gallery[0];
    if (cover) card.appendChild(passportPhoto(cover.file, "Imagen de " + item[1], "passport-culture-cover"));
    card.append(
      passportElement("span", "passport-culture-icon", item[0]),
      passportElement("h3", "", item[1]),
      passportElement("p", "", item[2])
    );
    const button = passportElement("button", "passport-small-button", "Explorar tema →");
    button.type = "button";
    button.dataset.passportAction = "culture-open";
    button.dataset.culture = item[3];
    card.appendChild(button);
    grid.appendChild(card);
  });
  content.replaceChildren(
    passportElement("h2", "", "Conoce la cultura polaca"),
    passportElement("p", "passport-note", "Seis temas para descubrir el patrimonio, las celebraciones y la vida cotidiana de Polonia. Cada uno incluye fotografías reales, contexto cultural y vocabulario con pronunciación."),
    grid
  );
}

function renderPassportLearning() {
  const content = document.getElementById("passport-content");
  const list = passportElement("div", "passport-phrase-list");

  PASSPORT_PHRASES.forEach(phrase => {
    const card = passportElement("article", "passport-phrase-card");
    card.append(
      passportElement("strong", "passport-polish-phrase", phrase[0]),
      polishAudioButton(phrase[0]),
      passportElement("span", "", phrase[1]),
      passportElement("small", "passport-pronunciation", "Pronunciación: " + phrase[2])
    );
    list.appendChild(card);
  });

  content.replaceChildren(
    passportElement("h2", "", "Polaco para viajar"),
    passportElement("p", "passport-note", "Expresiones útiles para moverte por ciudades, estaciones, tiendas y alojamientos."),
    list
  );
}

function renderPassportJourney(snapshot) {
  const content = document.getElementById("passport-content");
  const discovered = PASSPORT_DESTINATIONS.filter(city =>
    snapshot.discoveredDestinations.includes(city.id)
  );

  const journey = passportElement("div", "passport-journey");
  if (!discovered.length) {
    journey.append(
      passportElement("div", "empty-state", ""),
      passportElement("h3", "", "Tu recorrido comienza aquí"),
      passportElement("p", "", "Supera el primer desafío de una ciudad para iniciar tu colección.")
    );
  } else {
    discovered.forEach((city, index) => {
      const item = passportElement("article", "passport-journey-item");
      item.append(
        passportElement("span", "passport-journey-number", String(index + 1)),
        passportElement("div", "", ""),
        passportElement("strong", "", city.name + " · " + city.spanish),
        passportElement("small", "", city.region)
      );
      journey.appendChild(item);
    });
  }

  const achievements = passportElement("div", "passport-achievements");
  const milestones = [
    ["🧭", "Primer destino", 1],
    ["🗺️", "Explorador", 3],
    ["🎟️", "Coleccionista", 5],
    ["🏅", "Gran viajero", 10],
    ["🦅", "Conoce Polonia", PASSPORT_DESTINATIONS.length]
  ];

  milestones.forEach(item => {
    const unlocked = discovered.length >= item[2];
    const card = passportElement("div", "passport-milestone" + (unlocked ? " unlocked" : ""));
    card.append(
      passportElement("span", "", item[0]),
      passportElement("strong", "", item[1]),
      passportElement("small", "", unlocked ? "Conseguido" : discovered.length + "/" + item[2] + " destinos")
    );
    achievements.appendChild(card);
  });

  content.replaceChildren(
    passportElement("h2", "", "Mi recorrido por Polonia"),
    passportElement("p", "passport-note", "Aquí se reúnen los destinos que has descubierto."),
    journey,
    passportElement("h2", "passport-subheading", "Tus hitos de exploración"),
    achievements
  );
}

function updatePassport() {
  const snapshot = passportSnapshot();
  const app = document.getElementById("passport-app");
  const content = document.getElementById("passport-content");

  if (!snapshot || !app || !content) return;

  const discovered = snapshot.discoveredDestinations || [];
  const stamps = snapshot.passportStamps || [];
  const regions = new Set(
    PASSPORT_DESTINATIONS
      .filter(city => discovered.includes(city.id))
      .map(city => city.region)
  );

  updateText("passport-destinations", discovered.length);
  updateText("passport-stamps", stamps.length);
  updateText("passport-regions", regions.size);
  updateText(
    "passport-percentage",
    Math.round(discovered.length / PASSPORT_DESTINATIONS.length * 100) + "%"
  );

  const tab = app.dataset.activeTab || "map";
  app.querySelectorAll("[data-passport-tab]").forEach(button => {
    const active = button.dataset.passportTab === tab;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  if (tab === "map") renderPassportMap(snapshot);
  if (tab === "stamps") renderPassportStamps(snapshot);
  if (tab === "culture") {
    if (passportSelectedCulture) renderPassportCultureDetail();
    else renderPassportCulture();
  }
  if (tab === "learn") renderPassportLearning();
  if (tab === "journey") renderPassportJourney(snapshot);
}

const passportApp = document.getElementById("passport-app");

if (passportApp) {
  passportApp.addEventListener("input", event => {
    const search = event.target.closest("[data-passport-search='cities']");
    if (!search) return;
    const query = search.value.trim().toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const items = passportApp.querySelectorAll("[data-city-search]");
    let visible = 0;
    items.forEach(item => {
      const value = (item.dataset.citySearch || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const matches = value.includes(query);
      item.hidden = !matches;
      if (item.classList.contains("passport-city-card") && matches) visible += 1;
    });
    const empty = document.getElementById("passport-city-no-results");
    if (empty) empty.hidden = visible !== 0;
  });

  passportApp.addEventListener("click", event => {
    const tabButton = event.target.closest("[data-passport-tab]");
    if (tabButton) {
      passportSelectedDestination = null;
      passportSelectedCulture = null;
      passportPracticeDestination = null;
      passportApp.dataset.activeTab = tabButton.dataset.passportTab;
      updatePassport();
      return;
    }

    const actionButton = event.target.closest("[data-passport-action]");
    if (!actionButton) return;

    const action = actionButton.dataset.passportAction;
    const destinationId = actionButton.dataset.destination;

    if (action === "surprise") {
      const city = PASSPORT_DESTINATIONS[Math.floor(Math.random() * PASSPORT_DESTINATIONS.length)];
      passportSelectedDestination = city.id;
      passportPracticeDestination = null;
      updatePassport();
      return;
    }

    if (action === "practice") {
      passportPracticeDestination = destinationId;
      updatePassport();
      return;
    }

    if (action === "city-stop") {
      const selected = actionButton.getAttribute("aria-pressed") === "true";
      actionButton.setAttribute("aria-pressed", String(!selected));
      actionButton.classList.toggle("is-selected", !selected);
      actionButton.textContent = selected ? "＋ Añadir a mi ruta" : "✓ Añadido a mi ruta";
      const place = actionButton.dataset.place;
      const name = Array.from(passportApp.querySelectorAll("[data-route-name]")).find(node => node.dataset.routeName === place);
      if (name) name.hidden = selected;
      const chosen = Array.from(passportApp.querySelectorAll('[data-route-name]:not([hidden])')).map(node => node.textContent);
      const status = document.getElementById("passport-city-route-status");
      if (status) status.textContent = chosen.length ? "Tu ruta: " + chosen.join(" → ") : "Todavía no has elegido paradas.";
      return;
    }

    if (action === "culture-open") {
      passportSelectedCulture = actionButton.dataset.culture;
      updatePassport();
      return;
    }

    if (action === "culture-back") {
      passportSelectedCulture = null;
      updatePassport();
      return;
    }

    if (action === "back") {
      passportSelectedDestination = null;
      passportPracticeDestination = null;
      updatePassport();
      return;
    }

    if (action === "open") {
      passportSelectedDestination = destinationId;
      passportPracticeDestination = null;
      updatePassport();
      return;
    }

    if (action === "answer") {
      const city = PASSPORT_DESTINATIONS.find(item => item.id === destinationId);
      if (!city) return;

      const selectedAnswer = Number(actionButton.dataset.answer);
      if (selectedAnswer !== city.correct) {
        actionButton.textContent = "No es correcto. Inténtalo otra vez.";
        actionButton.classList.add("incorrect");
        return;
      }

      const api = window.CzeAmigoProgress;
      if (!api) return;

      const alreadyDiscovered = api.getSnapshot()
        .discoveredDestinations.includes(city.id);

      if (!alreadyDiscovered) {
        api.discoverDestination(city.id, city.name);
        api.addPassportStamp("passport-" + city.id, city.name);
      }

      passportSelectedDestination = city.id;
      passportPracticeDestination = null;
      updatePassport();
      if (typeof window.renderProgress === "function") {
        window.renderProgress();
      }
    }
  });
}

// ==================================================
// MOTOR DE MISIONES · PANTALLA PERSISTENTE Y CONTROL DELEGADO
// ==================================================
const MISSION_DATA = {
 "cafe-01": {id:"cafe-01",reward:25,title:"Un café en Polonia",level:"A0",setting:"Cafetería",scene:"cafe",intro:"Entra en una cafetería, saluda, pide tu bebida y paga.",steps:[
 {speaker:"Camarera",polish:"Dzień dobry!",translation:"¡Buenos días!",pronunciation:"DYEN DO-brɨ",question:"La camarera te saluda. ¿Qué respondes?",options:["Dzień dobry!","Dobranoc!","Do widzenia!"],correct:0,explanation:"Dzień dobry es un saludo educado durante el día."},
 {speaker:"Camarera",polish:"Co podać?",translation:"¿Qué le sirvo?",pronunciation:"tso PÓ-dach",question:"Quieres pedir un café. ¿Qué dices?",options:["Poproszę kawę.","Mam kawę.","Gdzie jest kawa?"],correct:0,explanation:"Poproszę kawę significa «Un café, por favor»."},
 {speaker:"Camarera",polish:"Z mlekiem czy bez?",translation:"¿Con leche o sin ella?",pronunciation:"z MLE-kyem CHɨ BES",question:"Quieres el café con leche. ¿Qué respondes?",options:["Z mlekiem, proszę.","Bez cukru.","Na wynos."],correct:0,explanation:"Z mlekiem significa «con leche»."},
 {speaker:"Camarera",polish:"Płatność kartą czy gotówką?",translation:"¿Pago con tarjeta o en efectivo?",pronunciation:"PUAT-noshch KAR-tong CHɨ go-TÚF-kong",question:"Vas a pagar con tarjeta. ¿Qué dices?",options:["Kartą, proszę.","Jestem z innego kraju.","Poproszę herbatę."],correct:0,explanation:"Kartą significa «con tarjeta»."},
 {speaker:"Tú",polish:"Dziękuję, do widzenia!",translation:"¡Gracias, hasta luego!",pronunciation:"djen-KÚ-ye do vi-DZE-nya",question:"¿Cómo terminas la conversación?",options:["Dziękuję, do widzenia!","Dobranoc, dzień dobry!","Ile to kosztuje?"],correct:0,explanation:"Dziękuję, do widzenia es una despedida educada."}
 ]},
 "home-01": {id:"home-01",reward:20,title:"Buscando vivienda",level:"A1",setting:"Agencia inmobiliaria",scene:"home",intro:"Pregunta por el alquiler, los gastos y visita un apartamento.",steps:[
 {speaker:"Agente",polish:"Dzień dobry. W czym mogę pomóc?",translation:"Buenos días. ¿En qué puedo ayudarle?",pronunciation:"DYEN DO-brɨ. f CHɨM MÓ-ge PÓ-muts",question:"Buscas un apartamento. ¿Qué dices?",options:["Szukam mieszkania.","Mam pociąg.","Jestem głodny."],correct:0,explanation:"Szukam mieszkania significa «Busco un apartamento»."},
 {speaker:"Agente",polish:"Ile osób będzie mieszkać?",translation:"¿Cuántas personas vivirán allí?",pronunciation:"Í-le Ó-sup BEN-dje MYESH-kach",question:"Vivirás con otra persona. ¿Qué respondes?",options:["Dwie osoby.","Dwa bilety.","Dwie kawy."],correct:0,explanation:"Dwie osoby significa «dos personas»."},
 {speaker:"Agente",polish:"Czynsz wynosi dwa tysiące złotych.",translation:"El alquiler es de dos mil zlotys.",pronunciation:"CHɨNSH vi-NÓ-shi dva tɨ-SHON-tse ZUÓ-tɨh",question:"Quieres preguntar si los gastos están incluidos. ¿Qué dices?",options:["Czy opłaty są wliczone?","Gdzie jest przystanek?","O której zaczynam pracę?"],correct:0,explanation:"Czy opłaty są wliczone? pregunta si los gastos están incluidos."},
 {speaker:"Agente",polish:"Czy możemy obejrzeć mieszkanie?",translation:"¿Podemos ver el apartamento?",pronunciation:"CHɨ mo-ZHE-mi o-BEY-zhetch MYESH-ka-nye",question:"Aceptas la visita. ¿Qué respondes?",options:["Tak, chętnie.","Nie mam biletu.","Poproszę rachunek."],correct:0,explanation:"Tak, chętnie significa «Sí, con mucho gusto»."},
 {speaker:"Tú",polish:"Dziękuję za pomoc. Do zobaczenia!",translation:"Gracias por la ayuda. ¡Hasta la vista!",pronunciation:"djen-KÚ-ye za PÓ-mots do zo-ba-CHÉ-nya",question:"¿Cómo te despides del agente?",options:["Dziękuję za pomoc. Do zobaczenia!","Ile to kosztuje?","Nie rozumiem adresu."],correct:0,explanation:"Dziękuję za pomoc es una forma cortés de agradecer."}
 ]},
 "transport-01": {id:"transport-01",reward:20,title:"Un viaje en tren",level:"A1",setting:"Estación de tren",scene:"transport",intro:"Compra un billete, encuentra el andén y confirma tu destino.",steps:[
 {speaker:"Taquilla",polish:"Dzień dobry. Dokąd?",translation:"Buenos días. ¿Adónde?",pronunciation:"DYEN DO-brɨ DÓ-kont",question:"Quieres viajar a Warszawa. ¿Qué pides?",options:["Poproszę bilet do Warszawy.","Poproszę kawę z mlekiem.","Szukam mieszkania."],correct:0,explanation:"Poproszę bilet do Warszawy significa «Un billete a Varsovia, por favor»."},
 {speaker:"Taquilla",polish:"W jedną stronę czy w obie strony?",translation:"¿Solo ida o ida y vuelta?",pronunciation:"f YED-nong STRÓ-ne CHɨ f Ó-bye STRÓ-ni",question:"Necesitas un billete de ida y vuelta. ¿Qué dices?",options:["W obie strony, proszę.","Na peronie.","O siódmej rano."],correct:0,explanation:"W obie strony significa «ida y vuelta»."},
 {speaker:"Viajero",polish:"Z którego peronu odjeżdża pociąg?",translation:"¿De qué andén sale el tren?",pronunciation:"z KTÚ-re-go pe-RÓ-nu od-YEZH-zha PÓ-chong",question:"Quieres preguntar por el andén. ¿Qué dices?",options:["Z którego peronu?","Ile kosztuje mieszkanie?","Gdzie pracujesz?"],correct:0,explanation:"Z którego peronu? pregunta por el número de andén."},
 {speaker:"Información",polish:"Pociąg odjeżdża o dziesiątej.",translation:"El tren sale a las diez.",pronunciation:"PÓ-chong od-YEZH-zha o dje-SHON-tey",question:"¿Cómo confirmas que has entendido?",options:["Dobrze, dziękuję.","Nie mam domu.","Poproszę wodę."],correct:0,explanation:"Dobrze, dziękuję significa «De acuerdo, gracias»."},
 {speaker:"Tú",polish:"Przepraszam, gdzie jest peron drugi?",translation:"Disculpe, ¿dónde está el andén dos?",pronunciation:"pshe-PRA-sham gde yest PÉ-ron DRÚ-gi",question:"Necesitas encontrar el andén dos. ¿Qué dices?",options:["Przepraszam, gdzie jest peron drugi?","Mam dwadzieścia lat.","Jestem studentem."],correct:0,explanation:"Przepraszam es una forma educada de pedir ayuda."}
 ]},
 "work-01": {id:"work-01",reward:20,title:"Tu primer día de trabajo",level:"A1",setting:"Lugar de trabajo",scene:"work",intro:"Habla con tus compañeros, pregunta por tus tareas y pide ayuda.",steps:[
 {speaker:"Compañero",polish:"Czy to twój pierwszy dzień?",translation:"¿Es tu primer día?",pronunciation:"CHɨ to tvuy PYER-fshɨ DYEN",question:"Es tu primer día. ¿Qué respondes?",options:["Tak, to mój pierwszy dzień.","Poproszę bilet.","Szukam mieszkania."],correct:0,explanation:"Tak, to mój pierwszy dzień significa «Sí, es mi primer día»."},
 {speaker:"Compañero",polish:"Gdzie była twoja poprzednia praca?",translation:"¿Dónde estaba tu trabajo anterior?",pronunciation:"GDYE Bɨ-ua TVÓ-ya po-PSHED-nya PRA-tsa",question:"Quieres decir que tu trabajo anterior estaba en otro país. ¿Qué dices?",options:["Moja poprzednia praca była w innym kraju.","Mieszkam na dworcu.","Jadę do Warszawy."],correct:0,explanation:"Moja poprzednia praca była w innym kraju significa «Mi trabajo anterior estaba en otro país». La frase evita cambiar la forma verbal según el género."},
 {speaker:"Supervisor",polish:"Proszę zacząć od pakowania.",translation:"Por favor, empieza por el empaquetado.",pronunciation:"PRÓ-she ZA-chonch ot pa-ko-VA-nya",question:"Quieres preguntar dónde está tu puesto. ¿Qué dices?",options:["Gdzie mam pracować?","Ile kosztuje bilet?","Czy jest wolny pokój?"],correct:0,explanation:"Gdzie mam pracować? significa «¿Dónde debo trabajar?»."},
 {speaker:"Compañero",polish:"Czy wszystko jasne?",translation:"¿Está todo claro?",pronunciation:"CHɨ FSHɨST-ko YAS-ne",question:"Necesitas pedir que te lo muestren. ¿Qué dices?",options:["Czy możesz mi pokazać?","Dziękuję za kawę.","Mieszkam w Polsce."],correct:0,explanation:"Czy możesz mi pokazać? significa «¿Puedes mostrármelo?»."},
 {speaker:"Tú",polish:"Zadanie jest gotowe. Dziękuję!",translation:"La tarea está lista. ¡Gracias!",pronunciation:"za-DA-nye yest go-TÓ-ve djen-KÚ-ye",question:"Has terminado tu tarea. ¿Qué comunicas?",options:["Zadanie jest gotowe. Dziękuję!","Nie rozumiem biletu.","Poproszę mieszkanie."],correct:0,explanation:"Zadanie jest gotowe significa «La tarea está lista». Es una forma natural y no cambia según el género."}
 ]}
};
let activeMissionId=null, activeMissionStep=0, activeMissionAnswered=false, activeSpeechRecognition=null;

function escapeMissionText(value){return String(value==null?"":value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");}

function missionIllustration(type,label,missionId){
 const byMission={
  "cafe-01":"assets/mission-cafeteria.webp",
  "home-01":"assets/mission-housing.webp",
  "transport-01":"assets/mission-train.webp",
  "work-01":"assets/mission-work.webp",
  "shop-02":"assets/mission-shopping.webp",
  "clinic-02":"assets/mission-work.webp",
  "rent-02":"assets/mission-housing.webp",
  "interview-02":"assets/mission-work.webp",
  "office-02":"assets/mission-work.webp",
  "problem-02":"assets/mission-train.webp"
 };
 const src=byMission[missionId]||({cafe:"assets/mission-cafeteria.webp",home:"assets/mission-housing.webp",transport:"assets/mission-train.webp",work:"assets/mission-work.webp"}[type]||"assets/mission-cafeteria.webp");
 return '<div class="mission-scene-image"><img src="'+src+'?v=20261224-mission-art-02" alt="'+escapeMissionText(label)+'" loading="eager" decoding="async"></div>';
}

function updateMissionCardsDisplay(){
 const completed=new Set(progress.completedMissions);
 Object.values(MISSION_DATA).forEach(function(m){
  const button=document.querySelector('.mission-card [data-mission-start="'+m.id+'"]');
  const status=document.querySelector('[data-mission-status="'+m.id+'"]');
  if(button){button.textContent=completed.has(m.id)?"Practicar de nuevo →":"Comenzar misión →";button.setAttribute("aria-label",(completed.has(m.id)?"Volver a practicar ":"Comenzar ")+m.title+". Recompensa única de "+m.reward+" XP.");}
  if(status)status.textContent=completed.has(m.id)?"Completada · práctica libre":"Disponible · "+m.reward+" XP al completar por primera vez";
 });
 const count=document.getElementById("daily-missions-status");
 if(count){const done=Object.keys(MISSION_DATA).filter(id=>completed.has(id)).length;count.textContent=done+" de "+Object.keys(MISSION_DATA).length+" misiones completadas";}
}

function renderProgress(){
 updateRankDisplay("home");updateRankDisplay("profile");updateStatistics();renderLastAchievement();renderBadges();renderHistory();updatePassport();updateMissionCardsDisplay();renderLevelSelection();
}

function stopMissionRecognition(){
 if(activeSpeechRecognition){try{activeSpeechRecognition.abort();}catch(error){}activeSpeechRecognition=null;}
}

function beginMission(id){
 if(!MISSION_DATA[id])return;
 stopMissionRecognition();activeMissionId=id;activeMissionStep=0;activeMissionAnswered=false;
 navigateTo("mission-stage");renderMissionStage();
}

function getMissionExpectedReply(step){return step&&Array.isArray(step.options)&&Number.isInteger(step.correct)?String(step.options[step.correct]||""):"";}

function renderMissionStage(){
 stopActivePiperAudio();
 const stage=document.getElementById("mission-stage"),m=MISSION_DATA[activeMissionId];
 if(!stage||!m)return;
 const s=m.steps[activeMissionStep];if(!s)return;
 activeMissionAnswered=false;
 const order=s.options.map(function(_,i){return i;});
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 const answers=order.map(function(i){return '<button type="button" class="mission-answer" data-mission-answer="'+i+'">'+escapeMissionText(s.options[i])+'</button>';}).join("");
 stage.innerHTML='<div class="mission-stage-wrap"><button type="button" class="mission-back-link" data-mission-action="exit">← Volver a misiones</button><header class="mission-stage-heading"><span class="eyebrow">'+m.level+' · '+escapeMissionText(m.setting)+'</span><h1>'+escapeMissionText(m.title)+'</h1><p>Etapa '+(activeMissionStep+1)+' de '+m.steps.length+'</p><div class="mission-progress-track"><span style="width:'+(((activeMissionStep+1)/m.steps.length)*100)+'%"></span></div></header><div class="mission-scene">'+missionIllustration(m.scene,m.setting,m.id)+'</div><section class="mission-dialogue-card"><span class="mission-speaker">'+escapeMissionText(s.speaker)+'</span><h2 lang="pl">'+escapeMissionText(s.polish)+'</h2><p>'+escapeMissionText(s.translation)+'</p><p class="pronunciation">Pronunciación aproximada: '+escapeMissionText(s.pronunciation)+'</p><button type="button" class="audio-play-button mission-audio-button" data-mission-action="listen" data-polish-audio-role="'+(m.scene==="cafe"?"cafe":m.scene==="home"?"office":m.scene==="transport"?"station":"work")+'" data-require-piper="true" aria-label="Escuchar diálogo en polaco" title="Escuchar diálogo en polaco">▶</button></section><section class="mission-question"><h2>'+escapeMissionText(s.question)+'</h2><div class="mission-answer-list">'+answers+'</div><div class="mission-feedback" id="mission-feedback" aria-live="polite"></div><button type="button" class="primary-button mission-next" data-mission-action="next" hidden>Continuar →</button><button type="button" class="primary-button mission-next" data-mission-action="retry" hidden>Intentar de nuevo</button></section><section class="mission-speaking" hidden><div class="mission-speaking-heading"><span class="mission-mic-symbol" aria-hidden="true">MIC</span><div><h2>Ahora dilo tú</h2><p>Pronuncia la frase y comprueba qué reconoce el sistema.</p></div></div><p class="mission-speech-target" lang="pl">'+escapeMissionText(getMissionExpectedReply(s))+'</p><button type="button" class="mission-mic-button" data-mission-action="microphone">Usar mi micrófono</button><p class="mission-privacy-note">El reconocimiento depende del navegador. Según el servicio disponible, el audio puede procesarse en el dispositivo o enviarse a un servicio de reconocimiento. No se guarda una grabación.</p><div class="mission-speech-result" id="mission-speech-result" aria-live="polite"></div><details class="mission-typing-fallback"><summary>¿No funciona el micrófono? Practicar escribiendo</summary><label for="mission-typed-answer">Escribe lo que dirías en polaco</label><input id="mission-typed-answer" type="text" autocomplete="off" lang="pl" placeholder="Escribe la frase en polaco"><button type="button" class="secondary-button" data-mission-action="check-typed">Comprobar texto</button></details></section></div>';
 const audioButton=stage.querySelector('[data-mission-action="listen"]');
 if(audioButton)listenToMissionPhrase(audioButton);
}

function normalizeMissionSpeech(value){return String(value||"").toLocaleLowerCase("pl-PL").normalize("NFC").replace(/[.,!?;:¿¡"'„”()]/g," ").replace(/\s+/g," ").trim();}

function missionSimilarity(expected,actual){
 const a=normalizeMissionSpeech(expected),b=normalizeMissionSpeech(actual);if(!a||!b)return 0;
 let prev=Array.from({length:b.length+1},(_,i)=>i),curr=[];
 for(let i=1;i<=a.length;i++){curr=[i];for(let j=1;j<=b.length;j++)curr[j]=Math.min(curr[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));for(let j=0;j<=b.length;j++)prev[j]=curr[j];}
 return Math.max(0,Math.round((1-prev[b.length]/Math.max(a.length,b.length))*100));
}

function showMissionSpeechResult(transcript,source){
 const m=MISSION_DATA[activeMissionId],s=m&&m.steps[activeMissionStep],out=document.getElementById("mission-speech-result");if(!s||!out)return;
 const expected=getMissionExpectedReply(s),score=missionSimilarity(expected,transcript),passed=score>=78;
 out.innerHTML='<div class="mission-speech-score '+(passed?"is-good":"needs-practice")+'"><strong>'+(passed?"¡Bien dicho!":"Vamos a repetirlo")+'</strong><span class="mission-speech-percent">'+score+'%</span><p>El sistema '+(source==="voice"?"ha reconocido":"ha comparado")+': <strong>'+escapeMissionText(transcript)+'</strong></p><p>Frase objetivo: <strong lang="pl">'+escapeMissionText(expected)+'</strong></p><small>'+(source==="voice"?"Resultado de reconocimiento de palabras; no es una medición fonética de la pronunciación.":"Práctica escrita: no evalúa tu voz.")+'</small></div>';
}

function startMissionMicrophone(){
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition,out=document.getElementById("mission-speech-result");
 if(!Recognition){if(out)out.textContent="Este navegador no ofrece reconocimiento de voz compatible. Puedes practicar escribiendo la frase.";return;}
 stopMissionRecognition();const rec=new Recognition();activeSpeechRecognition=rec;rec.lang="pl-PL";rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=3;
 if(out)out.textContent="Escuchando… Di la frase en polaco con naturalidad.";
 const mic=document.querySelector('[data-mission-action="microphone"]');if(mic){mic.disabled=true;mic.textContent="Escuchando…";}
 rec.onresult=function(event){const list=event.results&&event.results[0]?Array.from(event.results[0]):[];list.sort((a,b)=>(b.confidence||0)-(a.confidence||0));if(list[0]&&list[0].transcript)showMissionSpeechResult(list[0].transcript,"voice");};
 rec.onerror=function(event){if(out)out.textContent=event.error==="not-allowed"?"No se concedió permiso para usar el micrófono. Habilítalo en el navegador o practica escribiendo.":"No se pudo reconocer la voz ("+(event.error||"error")+"). Inténtalo otra vez o usa la práctica escrita.";};
 rec.onend=function(){if(activeSpeechRecognition===rec)activeSpeechRecognition=null;const button=document.querySelector('[data-mission-action="microphone"]');if(button){button.disabled=false;button.textContent="Volver a intentarlo con el micrófono";}};
 try{rec.start();}catch(error){if(out)out.textContent="No se pudo iniciar el micrófono. Comprueba los permisos del navegador.";activeSpeechRecognition=null;if(mic){mic.disabled=false;mic.textContent="Usar mi micrófono";}}
}

function listenToMissionPhrase(button){
 const m=MISSION_DATA[activeMissionId],s=m&&m.steps[activeMissionStep];if(!s)return;
 if(window.CzeAmigoAudio?.playText){window.CzeAmigoAudio.playText(s.polish,button);return;}
 if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined")return;
 const voice=window.speechSynthesis.getVoices().find(item=>/^pl([_-]|$)/i.test(item.lang));
 if(!voice){button.title="No hay una grabación ni una voz polaca disponible.";return;}
 window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(s.polish);utterance.lang="pl-PL";utterance.voice=voice;utterance.rate=.88;
 utterance.onend=()=>{button.textContent="▶";};utterance.onerror=()=>{button.textContent="▶";};button.textContent="Ⅱ";window.speechSynthesis.speak(utterance);
}

function advanceMission(){const m=MISSION_DATA[activeMissionId];if(!m)return;activeMissionStep++;if(activeMissionStep>=m.steps.length){finishMission();return;}stopMissionRecognition();renderMissionStage();}

function finishMission(){
 const m=MISSION_DATA[activeMissionId];if(!m)return;stopMissionRecognition();
 const reward=completeMission(m.id,m.title,m.reward),stage=document.getElementById("mission-stage");if(!stage)return;
 if(!reward.saved){stage.innerHTML='<div class="mission-complete-card"><h1>No se pudo guardar el progreso</h1><p>Tu práctica ha terminado, pero no se han añadido puntos. Comprueba el almacenamiento del navegador y vuelve a intentarlo.</p><button type="button" class="primary-button" data-mission-action="save">Intentar guardar de nuevo</button><button type="button" class="secondary-button" data-mission-action="exit">Volver a misiones</button></div>';return;}
 renderProgress();window.dispatchEvent(new CustomEvent("czeamigo:mission-completed",{detail:{id:m.id,title:m.title,amount:reward.amount,awarded:!!reward.awarded}}));const msg=reward.awarded?"¡Has ganado "+reward.amount+" XP!":"La recompensa de esta misión ya estaba conseguida. Puedes practicar todas las veces que quieras.";
 stage.innerHTML='<div class="mission-complete-card"><div class="mission-complete-art">'+missionIllustration(m.scene,m.setting)+'</div><p class="eyebrow">MISIÓN COMPLETADA</p><h1>¡Gratulacje!</h1><h2>'+escapeMissionText(m.title)+'</h2><p>'+escapeMissionText(msg)+'</p><button type="button" class="primary-button" data-mission-action="replay">Practicar esta misión otra vez →</button><button type="button" class="secondary-button" data-mission-action="exit">Volver a misiones</button></div>';
}

function handleMissionClick(event){
 const target=event.target instanceof Element?event.target:null;if(!target)return;
 const start=target.closest("[data-mission-start]");
 if(start){event.preventDefault();beginMission(start.dataset.missionStart);return;}
 const action=target.closest("[data-mission-action]");
 if(action&&document.getElementById("mission-stage")&&document.getElementById("mission-stage").contains(action)){
  event.preventDefault();
  switch(action.dataset.missionAction){
   case "listen":listenToMissionPhrase(action);break;
   case "microphone":startMissionMicrophone();break;
   case "check-typed":{const input=document.getElementById("mission-typed-answer");if(input&&input.value.trim())showMissionSpeechResult(input.value,"typed");break;}
   case "next":advanceMission();break;
   case "retry":stopMissionRecognition();renderMissionStage();break;
   case "replay":beginMission(activeMissionId);break;
   case "save":finishMission();break;
   case "exit":stopMissionRecognition();activeMissionId=null;navigateTo("misiones");break;
  }
  return;
 }
 const answer=target.closest("[data-mission-answer]");
 if(!answer||!document.getElementById("mission-stage")||!document.getElementById("mission-stage").contains(answer)||activeMissionAnswered)return;
 const m=MISSION_DATA[activeMissionId],s=m&&m.steps[activeMissionStep];if(!s)return;
 const selected=Number(answer.dataset.missionAnswer);if(!Number.isInteger(selected)||selected<0||selected>=s.options.length)return;
 activeMissionAnswered=true;document.querySelectorAll("[data-mission-answer]").forEach(button=>button.disabled=true);
 const feedback=document.getElementById("mission-feedback");
 if(selected===s.correct){const speaking=document.querySelector(".mission-speaking");if(speaking)speaking.hidden=false;if(feedback)feedback.innerHTML='<div class="mission-feedback-good"><strong>¡Muy bien!</strong><p>'+escapeMissionText(s.explanation)+'</p></div>';const next=document.querySelector('[data-mission-action="next"]');if(next)next.hidden=false;}
 else{if(feedback)feedback.innerHTML='<div class="mission-feedback-retry"><strong>Vamos a aprender</strong><p>La respuesta correcta era: <b>'+escapeMissionText(s.options[s.correct])+'</b></p><p>'+escapeMissionText(s.explanation)+'</p></div>';const retry=document.querySelector('[data-mission-action="retry"]');if(retry)retry.hidden=false;}
}
document.addEventListener("click",handleMissionClick);


// 41. INICIAR LA APLICACIÓN
// ==================================================

// IMPORTANTE:
// Primero se crean las pantallas de los cursos.
// Después se resuelve la pantalla inicial.
// Así también funcionan los enlaces directos a #curso-a1,
// #curso-a2, #curso-b1 y #curso-b2.

prepareCourseLevelScreens();

renderProgress();

const initialScreen = window.location.hash.slice(1);

const normalizedInitialScreen = initialScreen === "cafe-mission" ? "misiones" : initialScreen;
if (!showScreen(normalizedInitialScreen)) {
  history.replaceState(null, "", "#inicio");
  showScreen("inicio");
} else if (normalizedInitialScreen === "mission-stage") {
  beginMission("cafe-01");
}


// ==================================================
// FIN DEL MOTOR CZEŚĆ AMIGO
// VERSIÓN 6.1 · CULTURA
// ==================================================

/* LÁMINAS VISUALES INTERACTIVAS COMPARTIDAS POR A0 Y A1 */
function escapeVisualWord(value) {
  return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
function getCountryFlagIllustration(word) {
 const value=(String(word.word||"")+" "+String(word.meaning||"")).toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const flags=[
 {pattern:/\bpolska\b|\bpolonia\b|\bpolski\b|\bpolaco\b/,name:"Polonia",svg:'<rect width="96" height="48" fill="#FFFFFF"/><rect y="48" width="96" height="48" fill="#DC143C"/>'},
 {pattern:/\bpolska\b|\bpolonia\b/,name:"Polonia",svg:'<rect width="96" height="48" fill="#fff"/><rect y="48" width="96" height="48" fill="#dc143c"/>'},
 {pattern:/\bukraina\b|\bucrania\b|\bukrainy\b/,name:"Ucrania",svg:'<rect width="96" height="48" fill="#0057B7"/><rect y="48" width="96" height="48" fill="#FFD700"/>'},
 {pattern:/\bhiszpania\b|\bespana\b|\bhiszpanski\b|\bespanol\b/,name:"España",svg:'<rect width="96" height="24" fill="#AA151B"/><rect y="24" width="96" height="48" fill="#F1BF00"/><rect y="72" width="96" height="24" fill="#AA151B"/>'}
 ];
 const match=flags.find(item=>item.pattern.test(value));if(!match)return "";
 return '<svg class="country-flag-svg" viewBox="0 0 96 96" role="img" aria-label="Bandera de '+match.name+'"><defs><clipPath id="flag-round-'+match.name.toLowerCase()+'"><rect x="3" y="12" width="90" height="72" rx="8"/></clipPath></defs><g clip-path="url(#flag-round-'+match.name.toLowerCase()+')">'+match.svg+'</g><rect x="3" y="12" width="90" height="72" rx="8" fill="none" stroke="#604B3D" stroke-width="4"/></svg>';
}

function makeVocabularySticker(symbol,label) {
 return '<svg viewBox="0 0 112 112" role="img" aria-label="Sticker de '+label+'" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="102" height="102" rx="25" fill="#FFF0D5" stroke="#604B3D" stroke-width="3"/><circle cx="56" cy="48" r="34" fill="#fff" stroke="#B5C94A" stroke-width="3"/><text x="56" y="63" text-anchor="middle" font-size="43" font-family="Arial,sans-serif">'+symbol+'</text><path d="M25 91h62" stroke="#E8D8BE" stroke-width="3" stroke-linecap="round"/></svg>';
}
function makeDefaultVocabularyIllustration() {
 return '<svg class="vocabulary-default-art" viewBox="0 0 160 160" role="img" aria-label="Libro ilustrado de vocabulario polaco" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="vocab-cover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9E88A"/><stop offset="1" stop-color="#789B2C"/></linearGradient><linearGradient id="vocab-page" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF5"/><stop offset="1" stop-color="#F3E8CF"/></linearGradient><filter id="vocab-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#3D5420" flood-opacity=".22"/></filter></defs><circle cx="80" cy="82" r="73" fill="#F4F7E5"/><path d="M25 51c18-8 39-5 55 6v75c-16-11-37-14-55-6z" fill="url(#vocab-cover)" stroke="#668329" stroke-width="3" filter="url(#vocab-shadow)"/><path d="M135 51c-18-8-39-5-55 6v75c16-11 37-14 55-6z" fill="url(#vocab-cover)" stroke="#668329" stroke-width="3" filter="url(#vocab-shadow)"/><path d="M31 57c16-5 32-2 45 7v57c-14-8-29-10-45-5z" fill="url(#vocab-page)"/><path d="M129 57c-16-5-32-2-45 7v57c14-8 29-10 45-5z" fill="url(#vocab-page)"/><path d="M80 63v68" stroke="#C9B98F" stroke-width="2"/><path d="M43 76h25M43 86h25M43 96h22M92 76h25M92 86h25M92 96h22" stroke="#B5C94A" stroke-width="3" stroke-linecap="round"/><path d="M65 131l15 13 15-13" fill="#E84A52"/><path d="M105 17c0-9 8-15 18-15s18 6 18 15-8 15-18 15h-7l-8 7 2-10c-3-3-5-7-5-12z" fill="#FFFFFF" stroke="#6E8A2E" stroke-width="3"/><text x="123" y="23" text-anchor="middle" font-family="Arial,sans-serif" font-size="21" font-weight="800" fill="#526C20">ą</text><path d="M23 27h19" stroke="#E7A52B" stroke-width="4" stroke-linecap="round"/><path d="M32 18v18" stroke="#E7A52B" stroke-width="4" stroke-linecap="round"/><path d="M119 143h22" stroke="#E7A52B" stroke-width="4" stroke-linecap="round"/><path d="M119 143v-10h22v10z" fill="#FFFFFF" stroke="#C9B98F" stroke-width="1"/><path d="M119 138h22v5h-22z" fill="#D92342"/><circle cx="23" cy="115" r="4" fill="#F07818"/><circle cx="139" cy="60" r="3" fill="#E7A52B"/></svg>';
}
function getVisualWordIcon(word, context = '') {
 if (String(context).startsWith('a0-')) {
  const a0Stickers = {"mama":["👩","mamá"],"tata":["👨","papá"],"a":["A","letra A"],"y":["Y","letra Y"],"ó":["Ó","letra Ó"],"ą":["Ą","letra Ą"],"cześć":["👋","saludo informal"],"miś":["🧸","osito"],"cz":["CZ","sonido CH"],"sz":["SZ","sonido SH"],"rz":["RZ","sonido ZH"],"ń":["Ń","letra Ñ suave"],"kobieta":["👩","mujer"],"dziękuję":["🙏","dar las gracias"],"dobry":["👍","bueno"],"dzień":["🌞","día"],"dzień dobry":["🌞","saludo de día"],"dobry wieczór":["🌆","saludo de tarde"],"do widzenia":["👋","despedida formal"],"pa":["👋","despedida informal"],"dobranoc":["🌙","buenas noches"],"imię":["🪪","nombre"],"nazywam się":["🪪","presentarse"],"jak":["❓","pregunta"],"mam":["👐","tener"],"pan":["👔","tratamiento formal"],"pani":["👩‍💼","tratamiento formal"],"dobrze":["😊","bien"],"bardzo":["⭐","muy"],"źle":["🙁","mal"],"tak sobie":["😐","así así"],"zero":["0","cero"],"jeden":["1","uno"],"dwa":["2","dos"],"trzy":["3","tres"],"cztery":["4","cuatro"],"pięć":["5","cinco"],"sześć":["6","seis"],"siedem":["7","siete"],"osiem":["8","ocho"],"dziewięć":["9","nueve"],"dziesięć":["10","diez"],"jedenaście":["11","once"],"dwanaście":["12","doce"],"trzynaście":["13","trece"],"czternaście":["14","catorce"],"piętnaście":["15","quince"],"szesnaście":["16","dieciséis"],"siedemnaście":["17","diecisiete"],"osiemnaście":["18","dieciocho"],"dziewiętnaście":["19","diecinueve"],"dwadzieścia":["20","veinte"],"ile":["❓","cuántos"],"lat":["🎂","edad en años"],"masz":["👉","tienes"],"rok":["📅","año"],"lata":["🗓️","años"],"skąd":["🌍","origen"],"kosztuje":["💰","precio"],"proszę":["🙏","por favor"],"wszystko":["🛍️","todo"],"karta":["💳","tarjeta"],"drogi":["💸","caro"],"tani":["🏷️","barato"],"dworzec":["🚉","estación"],"gdzie":["📍","dónde"],"tutaj":["📍","aquí"],"tam":["➡️","allí"],"blisko":["🔎","cerca"],"daleko":["🗺️","lejos"],"jest":["📌","es / está"],"prosto":["⬆️","recto"],"w lewo":["⬅️","a la izquierda"],"w prawo":["➡️","a la derecha"],"tramwaj":["🚋","tranvía"],"przystanek":["🚏","parada"],"ja":["🙋","yo"],"ty":["🫵","tú"],"on":["👨","él"],"ona":["👩","ella"],"my":["👥","nosotros"],"wy":["👥","ustedes"],"jestem":["🙋","soy / estoy"],"są":["👥","son / están"],"mieć":["👐","tener"],"nie":["🚫","no"],"mieszkać":["🏠","vivir"],"lubić":["❤️","gustar"],"co":["❓","qué"],"kto":["👤","quién"],"czy":["❔","pregunta de sí o no"],"dz":["DZ","sonido dz"],"dź":["DŹ","sonido dź"],"dż":["DŻ","sonido dż"],"dzwon":["🔔","campana"],"dźwięk":["🔊","sonido"],"dżem":["🍓","mermelada"],"ch":["CH","sonido de ch"]};
  const specific = a0Stickers[String(word.word || '').toLocaleLowerCase('pl-PL')];
  if (specific) return makeVocabularySticker(specific[0], specific[1]);
 }
 const flag=getCountryFlagIllustration(word); if(flag)return flag;
 const text=(String(word.meaning||"")+" "+String(word.word||"")).toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l");
 const stickers=[
 [/\bmanzana\b|\bjablko\b/,"🍎","manzana"],[/\bpera\b|\bgruszka\b/,"🍐","pera"],[/\bplatano\b|\bbanana\b|\bbanan\b/,"🍌","plátano"],[/\bnaranja\b|\bpomarancza\b/,"🍊","naranja"],
 [/\bpan\b|\bchleb\b|\bbulka\b/,"🍞","pan"],[/\bcafe\b|\bkawa\b/,"☕","café"],[/\bagua\b|\bwoda\b/,"💧","agua"],[/\bleche\b|\bmleko\b/,"🥛","leche"],[/\bherbata\b/,"🍵","té"],[/\bqueso\b|\bser\b/,"🧀","queso"],[/\bhuevo\b|\bjajko\b/,"🥚","huevo"],[/\bsopa\b|\bzupa\b|\bzurek\b|\bbarszcz\b/,"🍲","sopa"],[/\bpierogi\b/,"🥟","pierogi"],[/\bpescado\b|\bryba\b/,"🐟","pescado"],[/\bcarne\b|\bmieso\b/,"🥩","carne"],[/\bpatata\b|\bziemniak\b/,"🥔","patata"],
 [/\bperro\b|\bpies\b/,"🐕","perro"],[/\bgato\b|\bkot\b/,"🐈","gato"],[/\bcaballo\b|\bkonia\b/,"🐎","caballo"],[/\bvaca\b|\bkrowa\b/,"🐄","vaca"],[/\bpajaro\b|\bptak\b/,"🐦","pájaro"],[/\brana\b|\bzaba\b/,"🐸","rana"],[/\boso\b|\bniedz\b/,"🐻","oso"],
 [/\bsilla\b|\bkrzeslo\b/,"🪑","silla"],[/\bmesa\b|\bstol\b/,"🪵","mesa"],[/\bventana\b|\bokno\b/,"🪟","ventana"],[/\blibro\b|\bksiazka\b/,"📖","libro"],[/\bpuerta\b|\bdrzwi\b/,"🚪","puerta"],[/\bhabitacion\b|\bpokoj\b/,"🛏️","habitación"],[/\bcasa\b|\bdom\b/,"🏠","casa"],[/\bautobus\b|\bbus\b/,"🚌","autobús"],[/\btren\b|\bpociag\b/,"🚆","tren"],[/\bcoche\b|\bsamochod\b/,"🚗","coche"],[/\bbicicleta\b|\brower\b/,"🚲","bicicleta"],
 [/\bescuela\b|\bszkola\b/,"🏫","escuela"],[/\bfarmacia\b|\bapteka\b/,"💊","farmacia"],[/\bhospital\b|\bszpital\b/,"🏥","hospital"],[/\btienda\b|\bsklep\b/,"🏪","tienda"],[/\brestaurante\b|\brestauracja\b/,"🍽️","restaurante"],[/\bbanco\b|\bbank\b/,"🏦","banco"],[/\bbano\b|\btoaleta\b/,"🚻","baño"],
 [/\bfamilia\b|\bfamil\b|\bmadre\b|\bpadre\b|\bherman\b/,"👨‍👩‍👧‍👦","familia"],[/\bnombre\b|\bnazywam\b|\bimie\b/,"🪪","nombre"],[/\bidioma\b|\bmowie\b|\bespanol\b|\bpolaco\b/,"💬","idioma"],[/\bnumero\b|\bliczb\b/,"🔢","número"],[/\bcolor\b|\bkolor\b/,"🎨","color"],[/\btiempo\b|\bdzien\b|\bnoc\b|\bgodzina\b/,"🕒","tiempo"]];
 const found=stickers.find(([pattern])=>pattern.test(text));
 return found?makeVocabularySticker(found[1],found[2]):makeDefaultVocabularyIllustration();
}
const vocabularyMatchSessions = Object.create(null);
function renderVocabularyMatchGame(vocabulary, gameId) {
  if (!Array.isArray(vocabulary) || vocabulary.length < 3) return "";
  const pairs = vocabulary.slice(0, Math.min(4, vocabulary.length));
  const key = escapeVisualWord(gameId);
  const left = pairs.map((word,index) =>
    '<button type="button" class="match-choice match-polish" data-match-side="polish" data-match-index="' + index + '" data-match-game="' + key + '" aria-pressed="false">' +
    '<span>' + (index + 1) + '</span><strong>' + escapeVisualWord(word.word) + '</strong></button>'
  ).join("");
  const right = pairs.map((word,index) => ({word,index})).reverse().map(({word,index}) =>
    '<button type="button" class="match-choice match-meaning" data-match-side="meaning" data-match-index="' + index + '" data-match-game="' + key + '" aria-pressed="false">' +
    escapeVisualWord(word.meaning) + '</button>'
  ).join("");
  return '<section class="section-block vocabulary-match-section" data-match-container="' + key + '">' +
    '<div class="section-heading"><span class="eyebrow">RETO RÁPIDO</span><h2>Une las parejas</h2><p>Elige una palabra en polaco y después su significado en español. La pronunciación está disponible en las tarjetas de vocabulario de esta lección.</p></div>' +
    '<div class="match-board"><div class="match-column"><span class="match-column-title">POLACO</span>' + left + '</div>' +
    '<div class="match-column"><span class="match-column-title">ESPAÑOL</span>' + right + '</div></div>' +
    '<p class="match-feedback" data-match-feedback aria-live="polite">Encuentra las ' + pairs.length + ' parejas.</p>' +
    '<div class="match-footer"><span class="match-progress" data-match-progress>0 / ' + pairs.length + ' parejas</span>' +
    '<button type="button" class="text-button" data-match-reset="' + key + '">Volver a empezar</button></div></section>';
}
document.addEventListener("click", event => {
  const reset = event.target.closest("[data-match-reset]");
  if (reset) {
    const key = reset.dataset.matchReset;
    vocabularyMatchSessions[key] = {polish:null,meaning:null,matched:new Set(),locked:false};
    const container = document.querySelector('[data-match-container="' + key + '"]');
    if (container) {
      const count = container.querySelectorAll(".match-polish").length;
      container.querySelectorAll(".match-choice").forEach(button => {
        button.classList.remove("selected","matched","wrong");
        button.setAttribute("aria-pressed","false");
        button.disabled = false;
      });
      const feedback = container.querySelector("[data-match-feedback]");
      const progress = container.querySelector("[data-match-progress]");
      if (feedback) {
        feedback.textContent = "Encuentra las " + count + " parejas.";
        feedback.classList.remove("complete");
      }
      if (progress) progress.textContent = "0 / " + count + " parejas";
    }
    return;
  }
  const choice = event.target.closest("[data-match-game]");
  if (!choice || choice.disabled) return;
  const key = choice.dataset.matchGame;
  const state = vocabularyMatchSessions[key] || (vocabularyMatchSessions[key] = {polish:null,meaning:null,matched:new Set(),locked:false});
  if (state.locked) return;
  const side = choice.dataset.matchSide;
  const index = Number(choice.dataset.matchIndex);
  if (!Number.isInteger(index)) return;
  if (state[side] === index) {
    state[side] = null;
    choice.classList.remove("selected");
    choice.setAttribute("aria-pressed","false");
    return;
  }
  const container = choice.closest("[data-match-container]");
  if (!container) return;
  if (state[side] !== null) {
    const previous = container.querySelector('[data-match-side="' + side + '"][data-match-index="' + state[side] + '"]');
    if (previous) { previous.classList.remove("selected"); previous.setAttribute("aria-pressed","false"); }
  }
  state[side] = index;
  choice.classList.add("selected");
  choice.setAttribute("aria-pressed","true");
  if (side === "polish") {
    const word = choice.querySelector("strong")?.textContent;
  }
  if (state.polish === null || state.meaning === null) return;
  const first = container.querySelector('[data-match-side="polish"][data-match-index="' + state.polish + '"]');
  const second = container.querySelector('[data-match-side="meaning"][data-match-index="' + state.meaning + '"]');
  const feedback = container.querySelector("[data-match-feedback]");
  if (state.polish === state.meaning) {
    state.matched.add(state.polish);
    [first,second].forEach(button => {
      if (!button) return;
      button.classList.remove("selected");
      button.setAttribute("aria-pressed","false");
      button.classList.add("matched");
      button.disabled = true;
    });
    if (feedback) feedback.textContent = "¡Pareja encontrada! Sigue con la siguiente.";
  } else {
    [first,second].forEach(button => {
      if (!button) return;
      button.classList.remove("selected");
      button.setAttribute("aria-pressed","false");
      button.classList.add("wrong");
    });
    if (feedback) feedback.textContent = "No coinciden. Prueba otra combinación.";
    state.locked = true;
    window.setTimeout(() => {
      [first,second].forEach(button => button?.classList.remove("wrong"));
      state.locked = false;
    }, 650);
  }
  state.polish = null;
  state.meaning = null;
  const progress = container.querySelector("[data-match-progress]");
  if (progress) progress.textContent = state.matched.size + " / " + container.querySelectorAll(".match-polish").length + " parejas";
  if (state.matched.size === container.querySelectorAll(".match-polish").length && feedback) {
    feedback.textContent = "¡Reto completado! Has relacionado todas las palabras.";
    feedback.classList.add("complete");
  }
});

const A0_POLFON_SOUNDS = {
  "a": { ipa: "a", id: "1", description: "Vocal abierta central oral" },
  "ą": { ipa: "ɔw̃", id: "7", description: "Diptongo nasal posterior" },
  "ę": { ipa: "ɛw̃", id: "8", description: "Diptongo nasal anterior" },
  "ł": { ipa: "w", id: "6501", description: "Aproximante labiovelar sonora" },
  "ó": { ipa: "u", id: "6", description: "Vocal cerrada posterior redondeada" },
  "cz": { ipa: "t͡ʂ", id: "4400", description: "Africada retrofleja sorda" },
  "sz": { ipa: "ʂ", id: "4300", description: "Fricativa retrofleja sorda" },
  "rz": { ipa: "ʐ", id: "4301", description: "Fricativa retrofleja sonora" },
  "ż": { ipa: "ʐ", id: "4301", description: "Mismo fonema que RZ" },
  "ch": { ipa: "x", id: "6300", description: "Fricativa velar sorda" },
  "h": { ipa: "x", id: "6300", description: "Mismo fonema que CH" },
  "dz": { ipa: "d͡z", id: "3401", description: "Africada alveolar sonora" },
  "dź": { ipa: "d͡ʑ", id: "5411", description: "Africada alveolopalatal sonora" },
  "dż": { ipa: "d͡ʐ", id: "4401", description: "Africada retrofleja sonora" },
  "ć": { ipa: "t͡ɕ", id: "5410", description: "Africada alveolopalatal sorda" },
  "ś": { ipa: "ɕ", id: "5310", description: "Fricativa alveolopalatal sorda" },
  "ź": { ipa: "ʑ", id: "5311", description: "Fricativa alveolopalatal sonora" },
  "ń": { ipa: "ɲ", id: "5111", description: "Nasal palatal sonora" },
  "y": { ipa: "ɨ", id: "4", description: "Vocal central cerrada no redondeada" }
};

function resolveA0PolFonSound(word, declaredPhoneme = "") {
  const normalize = value => String(value || "").normalize("NFC").trim().toLocaleLowerCase("pl-PL");
  const target = normalize(declaredPhoneme);
  const example = normalize(word);

  // PolFon se usa únicamente cuando la tarjeta representa el fonema aislado.
  // Una palabra de ejemplo (p. ej. pięć) siempre conserva su audio completo,
  // aunque sus metadatos indiquen que sirve para practicar la letra ć.
  if (A0_POLFON_SOUNDS[example]) return A0_POLFON_SOUNDS[example];
  if (target && example === target && A0_POLFON_SOUNDS[target]) {
    return A0_POLFON_SOUNDS[target];
  }
  return null;
}

function renderInteractiveVocabularyScene(vocabulary, sceneLabel) {
  if (!Array.isArray(vocabulary) || !vocabulary.length) return "";
  const useIsolatedSounds = String(sceneLabel || "").startsWith("a0-");
  return '<section class="section-block visual-vocabulary-section"><div class="section-heading"><span class="eyebrow">DESCUBRE TOCANDO</span><h2>Explora las palabras</h2><p>Toca cada ilustración para descubrir su significado y escuchar cómo se pronuncia.</p></div><div class="visual-word-grid">' +
    vocabulary.map((word, index) => {
      const id = escapeVisualWord(sceneLabel + "-" + index);
      const polish = escapeVisualWord(word.word);
      const meaning = escapeVisualWord(word.meaning);
      const pronunciation = escapeVisualWord(word.pronunciation || "");
      const declaredPhoneme = word.phoneme || word.sound || word.targetSound || word.focusSound || word.letter || "";
      const phoneme = useIsolatedSounds ? resolveA0PolFonSound(word.word, declaredPhoneme) : null;
      const audioControl = phoneme
        ? '<button type="button" class="phoneme-isolated-button" data-phoneme-page="' + phoneme.id +
          '" aria-label="Escuchar el sonido aislado ' + escapeVisualWord(phoneme.ipa) +
          '" title="Reproducir sonido original de PolFon">▶</button>'
        : '<button type="button" class="polish-audio-button" data-polish-audio="' + polish +
          '" aria-label="Escuchar en polaco" title="Reproducir audio de la palabra">▶</button>';
      return '<article class="visual-word-card"><button type="button" class="visual-word-trigger" data-visual-toggle="' + id + '" aria-expanded="false" aria-controls="visual-detail-' + id + '">' +
        '<span class="visual-word-illustration" aria-hidden="true">' + getVisualWordIcon(word, sceneLabel) + '</span><span class="visual-word-polish">' + polish + '</span><span class="visual-word-hint">Toca para descubrir</span></button>' +
        '<div class="visual-word-detail" id="visual-detail-' + id + '" hidden><strong>' + meaning + '</strong><span>Pronunciación: ' + pronunciation + '</span>' +
        (phoneme ? '<span class="phoneme-ipa">IPA [' + phoneme.ipa + '] · ' + phoneme.description + '</span>' : '') +
        audioControl + '</div></article>';
    }).join("") + '</div><p class="phoneme-source-note">Pulsa ▶ para escuchar el sonido aislado en PolFon. Las palabras de ejemplo mantienen su audio normal cuando no corresponden a un fonema aislado. <a href="https://polfon.upol.cz/?page=home" target="_blank" rel="noopener noreferrer">Conocer PolFon</a>.</p></section>';
}
document.addEventListener("click", event => {
  const toggle = event.target.closest("[data-visual-toggle]");
  if (!toggle) return;
  const detail = document.getElementById("visual-detail-" + toggle.dataset.visualToggle);
  if (!detail) return;
  const expanded = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!expanded));
  detail.hidden = expanded;
  const hint = toggle.querySelector(".visual-word-hint");
  if (hint) hint.textContent = expanded ? "Toca para descubrir" : "Toca para ocultar";
});

function escapeLessonCardText(value) {
 return String(value==null?"":value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
}

function formatBilingualExplanation(value) {
 return String(value==null?"":value).split(/\n/).map(line=>{
  const match=line.match(/^(\s*(?:[•*-]\s*)?)([^=\n]{2,90}?)(\s*=\s*)(.+)$/u);
  if(!match)return escapeLessonCardText(line);
  return escapeLessonCardText(match[1])+'<strong class="polish-language"><em>'+escapeLessonCardText(match[2].trim())+'</em></strong>'+escapeLessonCardText(match[3])+'<span class="spanish-language">'+escapeLessonCardText(match[4])+'</span>';
 }).join("<br>");
}
function splitLessonExplanationIntoThreeCards(explanation) {
 const text=String(explanation||"").trim();
 if(!text)return ["Idea principal","Observa los ejemplos","Ponlo en práctica"];
 let pieces=text.split(/\n+|(?<=[.!?])\s+/u).filter(Boolean);
 if(pieces.length<3){
  const words=text.split(/\s+/),groups=[[],[],[]];
  words.forEach((word,index)=>groups[Math.min(2,Math.floor(index*3/words.length))].push(word));
  return groups.map(group=>group.join(" "));
 }
 const groups=[[],[],[]];let cursor=0,remainingLength=pieces.reduce((sum,item)=>sum+item.length,0);
 for(let group=0;group<3;group++){
  const groupsLeft=3-group,target=remainingLength/groupsLeft;let length=0;
  while(cursor<pieces.length-(groupsLeft-1)&&(group===2||groups[group].length===0||length<target)){
   const piece=pieces[cursor++];groups[group].push(piece);length+=piece.length;remainingLength-=piece.length;
  }
 }
 return groups.map(group=>group.join("\n"));
}
function renderLessonExplanationCards(explanation,level){
 const cards=splitLessonExplanationIntoThreeCards(explanation),labels=["Comprende la idea","Fíjate en los detalles","Qué debes recordar"];
 return '<section class="lesson-explanation-carousel" data-explanation-carousel data-level="'+level+'" aria-label="Explicación en tres pasos"><div class="lesson-explanation-top"><span class="eyebrow">APRENDE PASO A PASO</span><span class="explanation-counter" data-explanation-counter aria-live="polite">1 / 3</span></div><div class="lesson-explanation-track">'+cards.map((card,index)=>'<article class="lesson-explanation-card" data-explanation-panel'+(index?' hidden':'')+'><span class="explanation-step">PASO '+(index+1)+' DE 3</span><h3>'+labels[index]+'</h3><p>'+formatBilingualExplanation(card)+'</p></article>').join("")+'</div><div class="lesson-explanation-controls"><button type="button" class="explanation-nav-button secondary" data-explanation-prev disabled>← Anterior</button><div class="explanation-dots" aria-hidden="true"><span class="active"></span><span></span><span></span></div><button type="button" class="explanation-nav-button" data-explanation-next>Siguiente →</button></div></section>';
}
document.addEventListener("click",event=>{
 const button=event.target.closest("[data-explanation-prev], [data-explanation-next]");if(!button)return;
 const carousel=button.closest("[data-explanation-carousel]");if(!carousel)return;
 const panels=Array.from(carousel.querySelectorAll("[data-explanation-panel]"));if(panels.length!==3)return;
 let index=Number(carousel.dataset.currentStep||0);index=button.hasAttribute("data-explanation-next")?(index+1)%3:Math.max(0,index-1);
 carousel.dataset.currentStep=String(index);panels.forEach((panel,i)=>{panel.hidden=i!==index;});
 const counter=carousel.querySelector("[data-explanation-counter]");if(counter)counter.textContent=(index+1)+" / 3";
 const prev=carousel.querySelector("[data-explanation-prev]"),next=carousel.querySelector("[data-explanation-next]");
 if(prev)prev.disabled=index===0;if(next)next.textContent=index===2?"Volver al inicio ↺":"Siguiente →";
 carousel.querySelectorAll(".explanation-dots span").forEach((dot,i)=>dot.classList.toggle("active",i===index));
});

/* =========================================================
   CZEŚĆ AMIGO · CURSO A0
   MÓDULO COMPLETO DE APRENDIZAJE
   Compatible con el motor central v6
   ========================================================= */

(() => {
  "use strict";

  // -------------------------------------------------------
  // 1. CONFIGURACIÓN Y ALMACENAMIENTO ACADÉMICO
  // -------------------------------------------------------

  const A0_STORAGE_KEY = "cze-amigo-a0-learning-v1";

  const A0_XP = {
    lesson: 20,
    evaluation: 25
  };

  const A0_ALPHABET = [
    ["A","autobus","autobús"],["Ą","są","son / están"],["B","brat","hermano"],["C","co","qué"],
    ["Ć","pięć","cinco"],["D","dom","casa"],["E","etap","etapa"],["Ę","dziękuję","gracias"],
    ["F","formularz","formulario"],["G","gdzie","dónde"],["H","herbata","té"],["I","imię","nombre"],
    ["J","jabłko","manzana"],["K","kot","gato"],["L","lata","años / veranos"],["Ł","łóżko","cama"],
    ["M","mama","mamá"],["N","nie","no"],["Ń","dzień","día"],["O","okno","ventana"],
    ["Ó","ósma","octava"],["P","pięć","cinco"],["R","rano","por la mañana"],["S","sok","zumo"],
    ["Ś","środa","miércoles"],["T","tata","papá"],["U","ubezpieczenie","seguro"],["W","woda","agua"],
    ["Y","my","nosotros"],["Z","zupa","sopa"],["Ź","źle","mal"],["Ż","żaba","rana"]
  ];

  function createA0State() {
    return {
      version: 1,
      completedLessons: [],
      completedEvaluations: [],
      currentUnit: null
    };
  }

  function uniqueA0(values) {
    return [...new Set(
      Array.isArray(values)
        ? values.filter(value => typeof value === "string")
        : []
    )];
  }

  function loadA0State() {
    try {
      const raw = localStorage.getItem(A0_STORAGE_KEY);

      if (!raw) return createA0State();

      const saved = JSON.parse(raw);

      if (!saved || typeof saved !== "object") {
        return createA0State();
      }

      return {
        version: 1,
        completedLessons: uniqueA0(saved.completedLessons),
        completedEvaluations: uniqueA0(saved.completedEvaluations),
        currentUnit: typeof saved.currentUnit === "string"
          ? saved.currentUnit
          : null
      };
    } catch (error) {
      console.error("Error leyendo el progreso académico A0:", error);
      return createA0State();
    }
  }

  let a0State = loadA0State();

  function saveA0State() {
    try {
      localStorage.setItem(
        A0_STORAGE_KEY,
        JSON.stringify(a0State)
      );

      return true;
    } catch (error) {
      console.error("No se pudo guardar el progreso A0:", error);
      return false;
    }
  }

  function getCentralProgress() {
    if (
      !window.CzeAmigoProgress ||
      typeof window.CzeAmigoProgress.getSnapshot !== "function"
    ) {
      return null;
    }

    return window.CzeAmigoProgress.getSnapshot();
  }

  function isLessonCompleted(lessonId) {
    return a0State.completedLessons.includes(lessonId);
  }

  function isEvaluationCompleted(evaluationId) {
    return a0State.completedEvaluations.includes(evaluationId);
  }

  function getUnitLessons(unit) {
    return unit.lessons;
  }

  function getUnitCompletedCount(unit) {
    return unit.lessons.filter(
      lesson => isLessonCompleted(lesson.id)
    ).length;
  }

  function isUnitCompleted(unit) {
    return getUnitCompletedCount(unit) === unit.lessons.length;
  }

  function getTotalA0Lessons() {
    return A0_UNITS.reduce(
      (total, unit) => total + unit.lessons.length,
      0
    );
  }

  function getCompletedA0Lessons() {
    return A0_UNITS.reduce(
      (total, unit) => total + getUnitCompletedCount(unit),
      0
    );
  }


 
  // -------------------------------------------------------
  // 2. CONTENIDO DIDÁCTICO COMPLETO DEL CURSO A0
  // Sustituye el bloque A0_UNITS original por este bloque.
  // -------------------------------------------------------

  // Constructores para mantener una estructura uniforme.
  const A0V = (id, word, meaning, pronunciation, phoneme = "") => ({
    id, word, meaning, pronunciation, phoneme
  });

  const A0E = (polish, translation, pronunciation) => ({
    polish, translation, pronunciation
  });

  const orderA0QuestionOptions = (question, options, correct) => {
    const entries = options.map((value, index) => ({ value, correct: index === correct }));
    const seed = question + "|" + options.join("|");
    let state = Array.from(seed.normalize("NFC")).reduce(
      (hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0,
      2166136261
    );
    for (let i = entries.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    return {
      options: entries.map(entry => entry.value),
      correct: entries.findIndex(entry => entry.correct)
    };
  };

  const A0Q = (question, options, correct, explanation) => {
    const ordered = orderA0QuestionOptions(question, options, correct);
    return { question, options: ordered.options, correct: ordered.correct, explanation };
  };

  const A0L = (
    id, title, objective, explanation,
    vocabulary, examples, questions
  ) => ({
    id, title, objective, explanation,
    vocabulary, examples, questions
  });

  const A0U = (
    id, number, title, description, objective,
    lessons, evaluation
  ) => ({
    id, number, title, description, objective,
    lessons, evaluation
  });

  const A0_UNITS = [

    // =====================================================
    // UNIDAD 1 · ALFABETO Y PRONUNCIACIÓN
    // =====================================================
    A0U(
      "a0-u1", "01",
      "Alfabeto y pronunciación",
      "Aprende a reconocer las letras y leer tus primeras palabras.",
      "Identificar el alfabeto polaco, sus sonidos y la acentuación básica.",
      [

        A0L(
          "a0-u1-l1",
          "El alfabeto polaco",
          "Reconocer las 32 letras y distinguir las vocales polacas.",
          `El alfabeto polaco tiene 32 letras:

A, Ą, B, C, Ć, D, E, Ę, F, G, H, I, J, K, L, Ł,
M, N, Ń, O, Ó, P, R, S, Ś, T, U, W, Y, Z, Ź, Ż.

Las vocales son: A, Ą, E, Ę, I, O, Ó, U, Y.

Hay algunas diferencias importantes:
• Ó y U representan el mismo sonido.
• Y representa el sonido /ɨ/. No existe exactamente en español: se produce con la lengua algo más atrás que para la i.
• Ą y Ę son vocales nasales. Su sonido cambia ligeramente
  según las consonantes que las acompañan.
• Ł se pronuncia como una U breve que enlaza con la vocal
  siguiente; no tiene el sonido de la L española.

Las letras Q, V y X no forman parte del alfabeto polaco
tradicional. Aparecen principalmente en palabras extranjeras.

Aprende las letras junto con ejemplos. No intentes conseguir
una pronunciación perfecta desde el primer día.`,
          [
            A0V("a0-word-dom", "dom", "casa", "DOM"),
            A0V("a0-word-kot", "kot", "gato", "KOT"),
            A0V("a0-word-mama", "mama", "mamá", "MA-ma"),
            A0V("a0-word-tata", "tata", "papá", "TA-ta"),
            A0V("a0-u1-l1-vowel-a", "a", "vocal A", "A"),
            A0V("a0-u1-l1-vowel-y", "y", "vocal polaca Y", "sonido central /ɨ/"),
            A0V("a0-u1-l1-vowel-ó", "ó", "vocal con el mismo sonido que U", "U"),
            A0V("a0-u1-l1-vowel-ą", "ą", "vocal nasal", "vocal nasal aproximada")
          ],
          [
            A0E("dom", "casa", "DOM"),
            A0E("kot", "gato", "KOT"),
            A0E("mama", "mamá", "MA-ma"),
            A0E("tata", "papá", "TA-ta")
          ],
          [
            A0Q(
              "¿Cuántas letras tiene el alfabeto polaco?",
              ["26", "32", "30"],
              1,
              "El alfabeto polaco tradicional tiene 32 letras."
            ),
            A0Q(
              "¿Qué dos letras representan el mismo sonido?",
              ["Ą y Ę", "Ó y U", "Y e I"],
              1,
              "Ó y U se pronuncian igual en polaco."
            ),
            A0Q(
              "¿Qué afirmación sobre la letra Ł es correcta?",
              [
                "Suena como una L española",
                "Suena como una U breve o semivocal",
                "No se pronuncia"
              ],
              1,
              "Ł representa un sonido parecido a una U breve que enlaza con otra vocal."
            )
          ]
        ),

        A0L(
          "a0-u1-l2",
          "Letras especiales y combinaciones",
          "Reconocer los sonidos más característicos del polaco.",
          `En polaco algunas letras llevan signos especiales.
También existen combinaciones de dos letras que representan
un solo sonido.

Los grupos de dos letras más habituales son:
CH, CZ, DZ, DŹ, DŻ, RZ y SZ. Cada grupo se escribe con
dos letras, pero representa un solo sonido.

SZ: sonido parecido a SH.
CZ: parecido a CH.
DZ: una consonante africada sonora; se pronuncia como un solo sonido.
DŹ: consonante suave, parecida a «dy» pronunciada junta.
DŻ: consonante parecida al sonido de la J inglesa en «jam».
RZ y Ż: normalmente representan el mismo sonido.
CH y H: normalmente representan el mismo sonido.
Ś: sonido parecido a una SH suave.
Ć: parecido a una CH suave.
Ź: sonido parecido a una ZH suave.
Ń: parecido a la Ñ española.

La letra Ł se aproxima a una U breve.
Por eso:

szkoła → SHKÓ-ua
krzesło → KSHÉ-suo

No pronuncies la Ł como una L.

La pronunciación aproximada sirve como orientación.
Los sonidos polacos no siempre tienen un equivalente exacto
en español.`,
          [
            A0V("a0-word-szkola", "szkoła", "escuela", "SHKÓ-ua", "sz"),
            A0V("a0-word-czesc", "cześć", "hola / adiós informal", "CHÉSHCH", "cz"),
            A0V("a0-word-zaba", "żaba", "rana", "ZHÁ-ba", "ż"),
            A0V("a0-word-mis", "miś", "osito", "MISH"),
            A0V("a0-u1-l2-cz", "cz", "combinación parecida a CH", "CH", "cz"),
            A0V("a0-u1-l2-sz", "sz", "combinación parecida a SH", "SH", "sz"),
            A0V("a0-u1-l2-rz", "rz", "sonido equivalente normalmente a Ż", "ZH", "rz"),
            A0V("a0-u1-l2-n", "ń", "consonante nasal suave", "Ñ", "ń"),
            A0V("a0-u1-l2-ch", "ch", "grupo con sonido parecido a H fuerte", "J", "ch"),
            A0V("a0-u1-l2-dz", "dz", "grupo consonántico sonoro", "DZ", "dz"),
            A0V("a0-u1-l2-dz-soft", "dź", "grupo consonántico suave", "DY", "dź"),
            A0V("a0-u1-l2-dz-hard", "dż", "grupo consonántico sonoro", "DYZH", "dż")
          ],
          [
            A0E("szkoła", "escuela", "SHKÓ-ua"),
            A0E("cześć", "hola / adiós informal", "CHÉSHCH"),
            A0E("żaba", "rana", "ZHÁ-ba"),
            A0E("miś", "osito", "MISH"),
            A0E("chleb", "pan", "JLEP"),
            A0E("dzwon", "campana", "DZVON"),
            A0E("dźwięk", "sonido", "DYEVYENK"),
            A0E("dżem", "mermelada", "DYZHEM")
          ],
          [
            A0Q(
              "¿Qué sonido representa normalmente SZ?",
              ["SH", "M", "T"],
              0,
              "SZ se aproxima al sonido SH."
            ),
            A0Q(
              "¿Qué letras suelen representar el mismo sonido?",
              ["RZ y Ż", "SZ y CZ", "Ś y S"],
              0,
              "RZ y Ż suelen representar el mismo sonido."
            ),
            A0Q(
              "¿Qué combinación aparece al principio de cześć?",
              ["SZ", "CZ", "CH"],
              1,
              "Cześć comienza con CZ."
            )
          ]
        ),

        A0L(
          "a0-u1-l3",
          "Acento y lectura de palabras",
          "Aplicar la regla general de acentuación al leer palabras.",
          `En polaco, el acento recae normalmente en la penúltima
sílaba.

Ejemplos:
SZKOŁA → SHKÓ-wa.
MUZYKA → mɨ-Zɨ-ka.
RODZINA → ro-DZI-na.
POGODA → po-GÓ-da.

Las palabras de esta sección son distintas de las del vocabulario
anterior para ampliar poco a poco tu repertorio.

En palabras de una sola sílaba, como DOM o KOT,
no hay que buscar una penúltima sílaba.

Existen excepciones a la regla general, por ejemplo en algunas
formas verbales, numerales y palabras de origen extranjero.
Las estudiaremos cuando aparezcan.

En este curso, la sílaba acentuada aparece en MAYÚSCULAS. El símbolo ɨ en una guía representa el sonido de la letra polaca Y; no es una i española.
La pronunciación escrita es una aproximación para hispanohablantes,
no una transcripción fonética exacta.`,
          [
            A0V("a0-word-kawa", "kawa", "café", "KA-va"),
            A0V("a0-word-kobieta", "kobieta", "mujer", "ko-BIE-ta"),
            A0V("a0-word-dziekuje", "dziękuję", "gracias", "dyen-KÚ-ye"),
            A0V("a0-word-dzien", "dzień", "día", "DYEN"),
            A0V("a0-u1-l3-good", "dobry", "bueno", "DO-brɨ"),
            A0V("a0-u1-l3-woda", "woda", "agua", "VÓ-da")
          ],
          [
            A0E("szkoła", "escuela", "SHKÓ-wa"),
            A0E("muzyka", "música", "mɨ-Zɨ-ka"),
            A0E("rodzina", "familia", "ro-DZI-na"),
            A0E("pogoda", "tiempo / clima", "po-GÓ-da")
          ],
          [
            A0Q(
              "¿En qué sílaba suele recaer el acento polaco?",
              ["Primera", "Penúltima", "Última"],
              1,
              "La regla general del polaco es acentuar la penúltima sílaba."
            ),
            A0Q(
              "¿Cómo se pronuncia aproximadamente kawa?",
              ["KA-va", "ka-VA", "KAV-a"],
              0,
              "Kawa tiene dos sílabas y el acento recae en la primera."
            ),
            A0Q(
              "¿La guía de pronunciación en español es idéntica a la fonética polaca?",
              ["Sí", "No"],
              1,
              "Es una ayuda para comenzar. La pronunciación real requiere escuchar y practicar."
            )
          ]
        )
      ],
      [
        A0Q("¿Cuántas letras tiene el alfabeto polaco?", ["26", "32", "30"], 1, "Tiene 32 letras."),
        A0Q("¿Qué letras tienen el mismo sonido?", ["Ó y U", "Ą y Ę", "Y e I"], 0, "Ó y U representan el mismo sonido."),
        A0Q("¿Qué sonido se aproxima a SZ?", ["SH", "M", "T"], 0, "SZ se aproxima a SH."),
        A0Q("¿Qué letras suelen sonar igual?", ["RZ y Ż", "S y Ś", "CZ y SZ"], 0, "RZ y Ż suelen sonar igual."),
        A0Q("¿Dónde recae normalmente el acento?", ["Última", "Penúltima", "Primera"], 1, "La regla general es la penúltima sílaba.")
      ]
    ),

    // =====================================================
    // UNIDAD 2 · SALUDOS Y PRESENTACIONES
    // =====================================================
    A0U(
      "a0-u2", "02",
      "Saludos y presentaciones",
      "Aprende a saludar, presentarte y mantener un intercambio sencillo.",
      "Saludar, despedirte, decir tu nombre y preguntar cómo está otra persona.",
      [

        A0L(
          "a0-u2-l1",
          "Saludos y despedidas",
          "Elegir saludos y despedidas según la situación.",
          `En polaco hay expresiones formales e informales.

Dzień dobry: saludo educado durante el día.
Dobry wieczór: buenas tardes o buenas noches al llegar.
Cześć: saludo y despedida informal.
Do widzenia: despedida formal.
Pa: despedida informal, parecida a «chao».
Dobranoc: se utiliza principalmente antes de dormir.

En una tienda, oficina o consulta médica es mejor utilizar
Dzień dobry y Do widzenia.

Con amigos o personas cercanas puedes utilizar Cześć.`,
          [
            A0V("a0-word-dzien-dobry", "Dzień dobry", "buenos días / buenas tardes", "DYEN DO-brɨ"),
            A0V("a0-word-dobry-wieczor", "Dobry wieczór", "buenas tardes / noches", "DO-brɨ VYE-chur"),
            A0V("a0-u2-l1-czesc", "Cześć", "hola / adiós informal", "CHÉSHCH"),
            A0V("a0-word-do-widzenia", "Do widzenia", "hasta luego / adiós formal", "do vi-DZE-nya"),
            A0V("a0-u2-l1-pa", "Pa", "chao / adiós informal", "PA"),
            A0V("a0-u2-l1-dobranoc", "Dobranoc", "buenas noches antes de dormir", "do-BRA-nots")
          ],
          [
            A0E("Dzień dobry!", "¡Buenos días!", "DYEN DO-brɨ"),
            A0E("Cześć!", "¡Hola!", "CHÉSHCH"),
            A0E("Do widzenia!", "¡Hasta luego!", "do vi-DZE-nya"),
            A0E("Dobranoc!", "¡Buenas noches!", "do-BRA-nots")
          ],
          [
            A0Q("¿Qué saludo utilizarías al entrar en una oficina?", ["Dzień dobry", "Dobranoc", "Pa"], 0, "Dzień dobry es un saludo educado."),
            A0Q("¿Cuál es una despedida formal?", ["Cześć", "Do widzenia", "Dzień dobry"], 1, "Do widzenia es una despedida formal."),
            A0Q("¿Qué expresión es informal?", ["Cześć", "Do widzenia", "Dobry wieczór"], 0, "Cześć se utiliza en situaciones informales.")
          ]
        ),

        A0L(
          "a0-u2-l2",
          "Decir tu nombre",
          "Presentarte y preguntar cómo se llama otra persona.",
          `Para decir tu nombre puedes utilizar dos expresiones naturales:

Mam na imię Anna.
Me llamo Anna.

Nazywam się Anna.
Me llamo Anna.

Para preguntar informalmente:
Jak masz na imię?
¿Cómo te llamas?

En situaciones formales:
Jak ma Pan na imię? (a un hombre).
Jak ma Pani na imię? (a una mujer).

Pan y Pani son formas respetuosas de tratamiento.
En polaco, el nombre propio normalmente no necesita artículo.`,
          [
            A0V("a0-word-imie", "imię", "nombre", "Í-mye"),
            A0V("a0-word-jak", "jak", "cómo", "YAK"),
            A0V("a0-word-mam", "mam", "tengo", "MAM"),
            A0V("a0-word-nazywam", "nazywam się", "me llamo", "na-Zɨ-vam shye"),
            A0V("a0-u2-l2-pan", "Pan", "tratamiento formal para un hombre", "PAN"),
            A0V("a0-u2-l2-pani", "Pani", "tratamiento formal para una mujer", "PA-ñi")
          ],
          [
            A0E("Jak masz na imię?", "¿Cómo te llamas?", "YAK MASH na Í-mye"),
            A0E("Mam na imię Anna.", "Me llamo Anna.", "MAM na Í-mye AN-na"),
            A0E("Nazywam się Anna.", "Me llamo Anna.", "na-Zɨ-vam shye AN-na")
          ],
          [
            A0Q("¿Cómo preguntas informalmente el nombre de alguien?", ["Jak masz na imię?", "Ile masz lat?", "Gdzie jest?"], 0, "Jak masz na imię? significa ¿Cómo te llamas?"),
            A0Q("¿Qué significa Mam na imię Anna?", ["Tengo una hermana", "Me llamo Anna", "Anna está aquí"], 1, "Mam na imię Anna significa Me llamo Anna."),
            A0Q("¿Qué tratamiento formal utilizas para dirigirte a una mujer?", ["Pani", "Pan", "Ty"], 0, "Pani es la forma respetuosa para una mujer.")
          ]
        ),

        A0L(
          "a0-u2-l3",
          "¿Cómo estás?",
          "Preguntar y responder cómo se encuentra otra persona.",
          `Una pregunta habitual es:

Jak się masz?
¿Cómo estás?

Puedes responder:

Dobrze. Estoy bien.
Bardzo dobrze. Muy bien.
Tak sobie. Así así.
Źle. Mal.

Para preguntar formalmente:
Jak się Pan ma?
Jak się Pani ma?

Dziękuję significa gracias y puede acompañar la respuesta.
Por ejemplo: Dobrze, dziękuję. Estoy bien, gracias.

Recuerda que Dobrze no significa «bueno» como adjetivo,
sino «bien» como respuesta sobre cómo estás.`,
          [
            A0V("a0-word-dobrze", "dobrze", "bien", "DO-bzhe"),
            A0V("a0-word-bardzo", "bardzo", "muy", "BAR-dzo"),
            A0V("a0-word-zle", "źle", "mal", "ZH-LE"),
            A0V("a0-word-tak-sobie", "tak sobie", "así así", "TAK SÓ-bye"),
            A0V("a0-u2-l3-dziekuje", "dziękuję", "gracias", "dyen-KÚ-ye")
          ],
          [
            A0E("Jak się masz?", "¿Cómo estás?", "YAK shye MASH"),
            A0E("Dobrze, dziękuję.", "Bien, gracias.", "DO-bzhe, dyen-KÚ-ye"),
            A0E("Bardzo dobrze!", "¡Muy bien!", "BAR-dzo DO-bzhe"),
            A0E("Tak sobie.", "Así así.", "TAK SÓ-bye")
          ],
          [
            A0Q("¿Qué significa dobrze?", ["Mal", "Bien", "Adiós"], 1, "Dobrze significa bien."),
            A0Q("¿Cómo dices muy bien?", ["Bardzo dobrze", "Do widzenia", "Tak sobie"], 0, "Bardzo significa muy y dobrze significa bien."),
            A0Q("¿Qué significa Jak się masz?", ["¿Cómo te llamas?", "¿Dónde vives?", "¿Cómo estás?"], 2, "Jak się masz? significa ¿Cómo estás?")
          ]
        )
      ],
      [
        A0Q("¿Qué saludo es apropiado en una oficina?", ["Dzień dobry", "Cześć", "Dobranoc"], 0, "Dzień dobry es educado y apropiado."),
        A0Q("¿Qué significa Do widzenia?", ["Hola", "Adiós / hasta luego", "Gracias"], 1, "Do widzenia es una despedida formal."),
        A0Q("¿Cómo preguntas el nombre de alguien?", ["Jak masz na imię?", "Jak się masz?", "Ile kosztuje?"], 0, "Jak masz na imię? pregunta el nombre."),
        A0Q("¿Qué significa dobrze?", ["Bien", "Mal", "Nombre"], 0, "Dobrze significa bien."),
        A0Q("¿Qué significa Dziękuję?", ["Por favor", "Gracias", "Buenos días"], 1, "Dziękuję significa gracias.")
      ]
    ),

    // =====================================================
    // UNIDAD 3 · NÚMEROS Y DATOS PERSONALES
    // =====================================================
    A0U(
      "a0-u3", "03",
      "Números y datos personales",
      "Aprende a contar, decir tu edad y hablar de tu origen.",
      "Utilizar números básicos y compartir información personal.",
      [

        A0L(
          "a0-u3-l1",
          "Los números del 0 al 20",
          "Reconocer y utilizar los números del cero al veinte.",
          `Los números aparecen en precios, teléfonos, direcciones,
edades y horarios.

Aprende primero del cero al veinte:

0 zero
1 jeden
2 dwa
3 trzy
4 cztery
5 pięć
6 sześć
7 siedem
8 osiem
9 dziewięć
10 dziesięć
11 jedenaście
12 dwanaście
13 trzynaście
14 czternaście
15 piętnaście
16 szesnaście
17 siedemnaście
18 osiemnaście
19 dziewiętnaście
20 dwadzieścia

Presta atención a las formas de los números del 11 al 19.
No se forman simplemente añadiendo una palabra a diez.

En dwadzieścia, el acento recae en la sílaba DZIE.`,
          [
            A0V("a0-num-0", "zero", "cero", "ZE-ro"),
            A0V("a0-num-1", "jeden", "uno", "YE-den"),
            A0V("a0-num-2", "dwa", "dos", "DVA"),
            A0V("a0-num-3", "trzy", "tres", "CHɨ"),
            A0V("a0-num-4", "cztery", "cuatro", "CHTE-rɨ"),
            A0V("a0-num-5", "pięć", "cinco", "PYENCH"),
            A0V("a0-num-6", "sześć", "seis", "SHÉSHCH"),
            A0V("a0-num-7", "siedem", "siete", "SHYE-dem"),
            A0V("a0-num-8", "osiem", "ocho", "Ó-shyem"),
            A0V("a0-num-9", "dziewięć", "nueve", "DZYE-vyench"),
            A0V("a0-num-10", "dziesięć", "diez", "DZYE-shyench"),
            A0V("a0-num-11", "jedenaście", "once", "ye-de-NA-shche"),
            A0V("a0-num-12", "dwanaście", "doce", "dva-NA-shche"),
            A0V("a0-num-13", "trzynaście", "trece", "CHɨ-NA-shche"),
            A0V("a0-num-14", "czternaście", "catorce", "chte-RNA-shche"),
            A0V("a0-num-15", "piętnaście", "quince", "pyent-NA-shche"),
            A0V("a0-num-16", "szesnaście", "dieciséis", "shes-NA-shche"),
            A0V("a0-num-17", "siedemnaście", "diecisiete", "shye-dem-NA-shche"),
            A0V("a0-num-18", "osiemnaście", "dieciocho", "o-shyem-NA-shche"),
            A0V("a0-num-19", "dziewiętnaście", "diecinueve", "dzye-vyent-NA-shche"),
            A0V("a0-num-20", "dwadzieścia", "veinte", "dva-DZYE-shcha")
          ],
          [
            A0E("jeden", "uno", "YE-den"),
            A0E("pięć", "cinco", "PYENCH"),
            A0E("dziesięć", "diez", "DZYE-shyench"),
            A0E("dwanaście", "doce", "dva-NA-shche"),
            A0E("dwadzieścia", "veinte", "dva-DZYE-shcha")
          ],
          [
            A0Q("¿Cómo se dice dos?", ["dwa", "trzy", "jeden"], 0, "Dwa significa dos."),
            A0Q("¿Qué significa pięć?", ["Cuatro", "Cinco", "Seis"], 1, "Pięć significa cinco."),
            A0Q("¿Cómo se dice veinte?", ["dwanaście", "dwadzieścia", "dziesięć"], 1, "Dwadzieścia significa veinte.")
          ]
        ),

        A0L(
          "a0-u3-l2",
          "Decir tu edad",
          "Preguntar y expresar la edad utilizando el verbo tener.",
          `En polaco, la edad se expresa con el verbo mieć (tener).

Mam 20 lat.
Tengo 20 años.

Para preguntar:
Ile masz lat?
¿Cuántos años tienes?

En polaco se dice literalmente «tengo años», no «soy de años».

La palabra que acompaña al número cambia:
• rok: normalmente con uno.
• lata: con dos, tres y cuatro, y algunas cantidades.
• lat: con cinco en adelante y otras cantidades.

Por ejemplo:
Mam jeden rok.
Mam trzy lata.
Mam dwadzieścia lat.

En esta etapa aprende las expresiones completas.
Más adelante estudiaremos las reglas de los números y los casos.`,
          [
            A0V("a0-age-ile", "ile", "cuánto / cuántos", "Í-le"),
            A0V("a0-age-lat", "lat", "años", "LAT"),
            A0V("a0-age-mam", "mam", "tengo", "MAM"),
            A0V("a0-age-masz", "masz", "tienes", "MASH"),
            A0V("a0-u3-l2-rok", "rok", "año", "ROK"),
            A0V("a0-u3-l2-lata", "lata", "años (forma usada con 2, 3 y 4)", "LA-ta")
          ],
          [
            A0E("Ile masz lat?", "¿Cuántos años tienes?", "Í-le MASH LAT"),
            A0E("Mam 30 lat.", "Tengo 30 años.", "MAM CHɨ-DZYE-shchi LAT"),
            A0E("Mam 25 lat.", "Tengo 25 años.", "MAM dva-DZYE-shcha PYENCH LAT"),
            A0E("Mam trzy lata.", "Tengo tres años.", "MAM CHɨ LA-ta")
          ],
          [
            A0Q("¿Cómo preguntas la edad?", ["Ile masz lat?", "Jak masz na imię?", "Gdzie jest?"], 0, "Ile masz lat? significa ¿Cuántos años tienes?"),
            A0Q("¿Qué significa Mam 20 lat?", ["Tengo 20 años", "Tengo 20 casas", "Soy de Polonia"], 0, "Mam 20 lat significa Tengo 20 años."),
            A0Q("¿Qué verbo se utiliza para expresar la edad?", ["być", "mieć", "iść"], 1, "La edad se expresa con mieć, que significa tener.")
          ]
        ),

        A0L(
          "a0-u3-l3",
          "Países, nacionalidades e idiomas",
          "Decir de dónde eres y qué idioma hablas.",
          `Para decir de dónde eres puedes utilizar:

Jestem z innego kraju.
Soy de otro país.

Jestem z Ukrainy.
Soy de Ucrania.

Skąd jesteś?
¿De dónde eres?

Para hablar de idiomas:
Mówię po hiszpańsku.
Hablo español.

Mówię po polsku.
Hablo polaco.

Po polsku y po hiszpańsku indican el idioma utilizado.

Observa:
w Polsce significa en Polonia.
La W delante de la P se ensordece y se aproxima a una F:
f POL-she.

La terminación del nombre del país puede cambiar después
de la preposición z. Aprende estas expresiones completas.`,
          [
            A0V("a0-country-polska", "Polska", "Polonia", "POL-ska"),
            A0V("a0-country-inny-kraj", "inny kraj", "otro país", "Í-nɨ KRAY"),
            A0V("a0-country-ukraina", "Ukraina", "Ucrania", "u-kra-Í-na"),
            A0V("a0-country-hiszpanski", "hiszpański", "español", "hish-PAN-ski"),
            A0V("a0-country-polski", "polski", "polaco", "POL-ski"),
            A0V("a0-u3-l3-mowie", "mówię", "hablo", "MÚ-vye"),
            A0V("a0-u3-l3-skad", "skąd", "de dónde", "SKONT")
          ],
          [
            A0E("Skąd jesteś?", "¿De dónde eres?", "SKONT YES-tesh"),
            A0E("Jestem z innego kraju.", "Soy de otro país.", "YES-tem s Í-nɨn KRA-yu"),
            A0E("Mówię po polsku.", "Hablo polaco.", "MÚ-vye po POL-sku"),
            A0E("Mówię po hiszpańsku.", "Hablo español.", "MÚ-vye po hish-PAN-sku")
          ],
          [
            A0Q("¿Qué significa Skąd jesteś?", ["¿Cómo estás?", "¿De dónde eres?", "¿Cuántos años tienes?"], 1, "Skąd jesteś? pregunta de dónde eres."),
            A0Q("¿Cómo dices «Soy de otro país»?", ["Jestem z innego kraju", "Mam kraj", "Mówię po polsku"], 0, "Jestem z innego kraju significa Soy de otro país."),
            A0Q("¿Qué significa Mówię po hiszpańsku?", ["Soy español", "Hablo español", "Vivo en España"], 1, "Mówię po hiszpańsku significa Hablo español.")
          ]
        )
      ],
      [
        A0Q("¿Qué significa trzy?", ["Dos", "Tres", "Cuatro"], 1, "Trzy significa tres."),
        A0Q("¿Cómo se dice cinco?", ["pięć", "sześć", "siedem"], 0, "Pięć significa cinco."),
        A0Q("¿Cómo preguntas la edad?", ["Ile masz lat?", "Jak się masz?", "Skąd jesteś?"], 0, "Ile masz lat? pregunta la edad."),
        A0Q("¿Qué significa Jestem z innego kraju?", ["Hablo polaco", "Soy de otro país", "Vivo en Polonia"], 1, "Jestem z innego kraju significa Soy de otro país."),
        A0Q("¿Qué significa Mówię po polsku?", ["Hablo polaco", "Soy polaco", "Estudio en Polonia"], 0, "Mówię po polsku significa Hablo polaco.")
      ]
    ),


    // =====================================================
    // UNIDAD 4 · VIDA COTIDIANA
    // =====================================================
    A0U(
      "a0-u4", "04",
      "La vida cotidiana",
      "Aprende vocabulario para desenvolverte en casa y al comprar.",
      "Reconocer objetos, alimentos y expresiones habituales.",
      [

        A0L(
          "a0-u4-l1",
          "Objetos y cosas de casa",
          "Nombrar objetos habituales y reconocer su género gramatical.",
          `En polaco, los sustantivos tienen género gramatical:
masculino, femenino o neutro.

Por ejemplo:
dom es masculino.
książka es femenino.
okno es neutro.

El género no siempre coincide con el español.

En polaco no existe un artículo equivalente directo a
«el», «la», «un» o «una». Por eso se aprende el sustantivo
dentro de una frase.

To jest... significa Esto es...

To jest dom.
Esto es una casa.

To jest książka.
Esto es un libro.

La letra Ł se aproxima a una U breve:
stół → STÚU.
krzesło → KSHÉ-suo.

No la pronuncies como una L.`,
          [
            A0V("a0-home-dom", "dom", "casa", "DOM"),
            A0V("a0-home-stol", "stół", "mesa", "STÚU"),
            A0V("a0-home-krzeslo", "krzesło", "silla", "KSHÉ-suo"),
            A0V("a0-home-okno", "okno", "ventana", "ÓK-no"),
            A0V("a0-home-ksiazka", "książka", "libro", "KSHONSH-ka"),
            A0V("a0-u4-l1-drzwi", "drzwi", "puerta", "DZHVI"),
            A0V("a0-u4-l1-pokoj", "pokój", "habitación", "PO-kuy")
          ],
          [
            A0E("To jest dom.", "Esto es una casa.", "TO YES DOM"),
            A0E("To jest książka.", "Esto es un libro.", "TO YES KSHONSH-ka"),
            A0E("To jest okno.", "Esto es una ventana.", "TO YES ÓK-no"),
            A0E("To jest stół.", "Esto es una mesa.", "TO YES STÚU")
          ],
          [
            A0Q("¿Qué significa okno?", ["Puerta", "Ventana", "Mesa"], 1, "Okno significa ventana."),
            A0Q("¿Qué significa książka?", ["Libro", "Casa", "Silla"], 0, "Książka significa libro."),
            A0Q("¿Qué significa To jest dom?", ["Tengo una casa", "Esto es una casa", "Voy a casa"], 1, "To jest dom significa Esto es una casa.")
          ]
        ),

        A0L(
          "a0-u4-l2",
          "Comidas y bebidas",
          "Reconocer alimentos y pedir bebidas y comidas sencillas.",
          `Aprende palabras que encontrarás en supermercados,
restaurantes y cafeterías.

woda: agua.
chleb: pan.
mleko: leche.
kawa: café.
herbata: té.

Para pedir algo de manera sencilla:
Poproszę wodę.
Agua, por favor.

Poproszę kawę.
Un café, por favor.

Lubię herbatę.
Me gusta el té.

Observa que kawa cambia a kawę y woda cambia a wodę
en estas expresiones. Es un cambio de caso gramatical.
Por ahora aprende las frases completas.

La W suele sonar como una V española.
En chleb, la B final se ensordece y suena aproximadamente
como una P.`,
          [
            A0V("a0-food-woda", "woda", "agua", "VÓ-da"),
            A0V("a0-food-chleb", "chleb", "pan", "JLEP"),
            A0V("a0-food-mleko", "mleko", "leche", "MLÉ-ko"),
            A0V("a0-food-kawa", "kawa", "café", "KA-va"),
            A0V("a0-food-herbata", "herbata", "té", "her-BA-ta"),
            A0V("a0-u4-l2-jablko", "jabłko", "manzana", "YÁP-uko"),
            A0V("a0-u4-l2-ser", "ser", "queso", "SER")
          ],
          [
            A0E("Poproszę kawę.", "Un café, por favor.", "po-PRO-she KA-ve"),
            A0E("Poproszę wodę.", "Agua, por favor.", "po-PRO-she VÓ-de"),
            A0E("Lubię herbatę.", "Me gusta el té.", "LÚ-bye her-BA-te"),
            A0E("Poproszę chleb.", "Pan, por favor.", "po-PRO-she JLEP")
          ],
          [
            A0Q("¿Qué significa chleb?", ["Leche", "Pan", "Agua"], 1, "Chleb significa pan."),
            A0Q("¿Cómo pides un café?", ["Poproszę kawę", "Dzień kawę", "Mam kawę?"], 0, "Poproszę kawę es una forma natural y educada de pedir café."),
            A0Q("¿Qué significa woda?", ["Agua", "Té", "Café"], 0, "Woda significa agua.")
          ]
        ),

        A0L(
          "a0-u4-l3",
          "Compras y expresiones útiles",
          "Preguntar precios, pedir productos y terminar una compra.",
          `En una tienda puedes utilizar estas expresiones:

Ile to kosztuje?
¿Cuánto cuesta?

Poproszę...
Quisiera... / Por favor, deme...

Proszę.
Por favor / aquí tiene.

Dziękuję.
Gracias.

To wszystko.
Eso es todo.

Czy mogę zapłacić kartą?
¿Puedo pagar con tarjeta?

Puedes señalar un producto y preguntar por su precio.
No necesitas construir frases complejas para empezar a comprar.

Recuerda que proszę cambia de significado según la situación:
puede ser «por favor», «aquí tiene» o una invitación a continuar.`,
          [
            A0V("a0-shop-ile", "ile", "cuánto", "Í-le"),
            A0V("a0-shop-kosztuje", "kosztuje", "cuesta", "kosh-TÚ-ye"),
            A0V("a0-shop-prosze", "proszę", "por favor / aquí tiene", "PRO-she"),
            A0V("a0-shop-wszystko", "wszystko", "todo", "FSHɨST-ko"),
            A0V("a0-u4-l3-karta", "karta", "tarjeta", "KAR-ta"),
            A0V("a0-u4-l3-drogi", "drogi", "caro", "DRO-gui"),
            A0V("a0-u4-l3-tani", "tani", "barato", "TA-ñi")
          ],
          [
            A0E("Ile to kosztuje?", "¿Cuánto cuesta?", "Í-le to kosh-TÚ-ye"),
            A0E("Poproszę chleb.", "Pan, por favor.", "po-PRO-she JLEP"),
            A0E("To wszystko, dziękuję.", "Eso es todo, gracias.", "TO FSHɨST-ko, dyen-KÚ-ye"),
            A0E("Czy mogę zapłacić kartą?", "¿Puedo pagar con tarjeta?", "CHɨ MÓ-ge za-PUA-chich KAR-tom")
          ],
          [
            A0Q("¿Cómo preguntas cuánto cuesta algo?", ["Ile to kosztuje?", "Jak się masz?", "Gdzie mieszkasz?"], 0, "Ile to kosztuje? significa ¿Cuánto cuesta?"),
            A0Q("¿Qué significa proszę?", ["Por favor", "Mañana", "Casa"], 0, "Proszę puede significar por favor o aquí tiene, según el contexto."),
            A0Q("¿Qué significa To wszystko?", ["Eso es todo", "Esto es caro", "Quiero agua"], 0, "To wszystko significa Eso es todo.")
          ]
        )
      ],
      [
        A0Q("¿Qué significa stół?", ["Mesa", "Ventana", "Libro"], 0, "Stół significa mesa."),
        A0Q("¿Qué significa mleko?", ["Pan", "Leche", "Agua"], 1, "Mleko significa leche."),
        A0Q("¿Cómo pides agua?", ["Poproszę wodę", "Dzień wodę", "Mam wodę?"], 0, "Poproszę wodę significa Agua, por favor."),
        A0Q("¿Qué significa Ile to kosztuje?", ["¿Dónde está?", "¿Cuánto cuesta?", "¿Cómo te llamas?"], 1, "Ile to kosztuje? pregunta el precio."),
        A0Q("¿Qué significa To wszystko?", ["Eso es todo", "Muy caro", "Gracias"], 0, "To wszystko significa Eso es todo.")
      ]
    ),

    // =====================================================
    // UNIDAD 5 · LUGARES Y DIRECCIONES
    // =====================================================
    A0U(
      "a0-u5", "05",
      "Lugares y direcciones",
      "Aprende a orientarte y utilizar el transporte en Polonia.",
      "Preguntar por lugares y comprender indicaciones sencillas.",
      [

        A0L(
          "a0-u5-l1",
          "Lugares de la ciudad",
          "Reconocer lugares importantes y preguntar por ellos.",
          `En Polonia encontrarás estas palabras en carteles,
mapas y conversaciones.

dworzec: estación, normalmente de tren o autobús.
sklep: tienda.
apteka: farmacia.
szpital: hospital.
restauracja: restaurante.

Para identificar un lugar puedes utilizar:
To jest apteka.
Esto es una farmacia.

Para preguntar dónde está:
Gdzie jest apteka?
¿Dónde está la farmacia?

Dworzec es una palabra general para una estación.
Para especificar una estación ferroviaria puedes decir
dworzec kolejowy.`,
          [
            A0V("a0-city-dworzec", "dworzec", "estación", "DVÓ-zhets"),
            A0V("a0-city-sklep", "sklep", "tienda", "SKLEP"),
            A0V("a0-city-apteka", "apteka", "farmacia", "ap-TE-ka"),
            A0V("a0-city-szpital", "szpital", "hospital", "SHPÍ-tal"),
            A0V("a0-city-restauracja", "restauracja", "restaurante", "res-tau-RA-tsya"),
            A0V("a0-u5-l1-bank", "bank", "banco", "BANK"),
            A0V("a0-u5-l1-toaleta", "toaleta", "baño", "to-a-LE-ta")
          ],
          [
            A0E("To jest apteka.", "Esto es una farmacia.", "TO YES ap-TE-ka"),
            A0E("To jest sklep.", "Esto es una tienda.", "TO YES SKLEP"),
            A0E("Gdzie jest szpital?", "¿Dónde está el hospital?", "GDYE YES SHPÍ-tal"),
            A0E("Gdzie jest dworzec?", "¿Dónde está la estación?", "GDYE YES DVÓ-zhets")
          ],
          [
            A0Q("¿Qué significa apteka?", ["Farmacia", "Hospital", "Estación"], 0, "Apteka significa farmacia."),
            A0Q("¿Qué significa dworzec?", ["Restaurante", "Estación", "Tienda"], 1, "Dworzec significa estación."),
            A0Q("¿Cómo preguntas dónde está el hospital?", ["Gdzie jest szpital?", "Ile kosztuje szpital?", "Jak masz szpital?"], 0, "Gdzie jest szpital? significa ¿Dónde está el hospital?")
          ]
        ),

        A0L(
          "a0-u5-l2",
          "Preguntar dónde está algo",
          "Preguntar por ubicaciones y comprender respuestas sencillas.",
          `Gdzie significa dónde.

Gdzie jest...? significa ¿Dónde está...?

Ejemplos:
Gdzie jest toaleta?
¿Dónde está el baño?

Gdzie jest dworzec?
¿Dónde está la estación?

Puedes responder:
Tutaj. Aquí.
Tam. Allí.
Blisko. Cerca.
Daleko. Lejos.

También puedes decir:
Jest blisko.
Está cerca.

Jest daleko.
Está lejos.

La expresión To jest blisko también es posible,
pero Jest blisko es una respuesta más directa y natural
cuando indicas que un lugar está cerca.`,
          [
            A0V("a0-place-gdzie", "gdzie", "dónde", "GDYE"),
            A0V("a0-place-tutaj", "tutaj", "aquí", "TÚ-tay"),
            A0V("a0-place-tam", "tam", "allí", "TAM"),
            A0V("a0-place-blisko", "blisko", "cerca", "BLÍS-ko"),
            A0V("a0-place-daleko", "daleko", "lejos", "da-LE-ko"),
            A0V("a0-u5-l2-jest", "jest", "es / está", "YEST")
          ],
          [
            A0E("Gdzie jest toaleta?", "¿Dónde está el baño?", "GDYE YES to-a-LE-ta"),
            A0E("Tutaj.", "Aquí.", "TÚ-tay"),
            A0E("Jest blisko.", "Está cerca.", "YEST BLÍS-ko"),
            A0E("Jest daleko.", "Está lejos.", "YEST da-LE-ko")
          ],
          [
            A0Q("¿Qué significa gdzie?", ["Cuándo", "Dónde", "Cuánto"], 1, "Gdzie significa dónde."),
            A0Q("¿Qué significa tutaj?", ["Aquí", "Allí", "Lejos"], 0, "Tutaj significa aquí."),
            A0Q("¿Qué significa daleko?", ["Cerca", "Lejos", "Derecha"], 1, "Daleko significa lejos.")
          ]
        ),

        A0L(
          "a0-u5-l3",
          "Direcciones y transporte",
          "Comprender indicaciones y reconocer medios de transporte.",
          `Para orientarte necesitas reconocer estas indicaciones:

prosto: recto.
w lewo: a la izquierda.
w prawo: a la derecha.

La W suele sonar como V, pero delante de una consonante
sorda como P se ensordece y se aproxima a F.

Por eso:
w lewo → v LE-vo.
w prawo → f PRA-vo.

También conviene conocer:
autobus: autobús.
pociąg: tren.
tramwaj: tranvía.
przystanek: parada.

En autobus el acento recae en la penúltima sílaba:
au-TO-bus.

En przystanek también se acentúa la penúltima:
PSHɨ-STA-nek.

Puedes preguntar:
Gdzie jest przystanek?
¿Dónde está la parada?`,
          [
            A0V("a0-direction-prosto", "prosto", "recto", "PRO-sto"),
            A0V("a0-direction-lewo", "w lewo", "a la izquierda", "v LE-vo"),
            A0V("a0-direction-prawo", "w prawo", "a la derecha", "f PRA-vo"),
            A0V("a0-transport-autobus", "autobus", "autobús", "au-TO-bus"),
            A0V("a0-transport-pociag", "pociąg", "tren", "PÓ-chong"),
            A0V("a0-transport-tramwaj", "tramwaj", "tranvía", "TRAM-vay"),
            A0V("a0-u5-l3-przystanek", "przystanek", "parada", "PSHɨ-STA-nek")
          ],
          [
            A0E("Prosto.", "Recto.", "PRO-sto"),
            A0E("W lewo.", "A la izquierda.", "v LE-vo"),
            A0E("W prawo.", "A la derecha.", "f PRA-vo"),
            A0E("Gdzie jest przystanek?", "¿Dónde está la parada?", "GDYE YES PSHɨ-STA-nek")
          ],
          [
            A0Q("¿Qué significa w prawo?", ["A la izquierda", "A la derecha", "Recto"], 1, "W prawo significa a la derecha."),
            A0Q("¿Qué significa pociąg?", ["Autobús", "Tren", "Tranvía"], 1, "Pociąg significa tren."),
            A0Q("¿Qué significa przystanek?", ["Parada", "Estación de policía", "Restaurante"], 0, "Przystanek significa parada.")
          ]
        )
      ],
      [
        A0Q("¿Qué significa sklep?", ["Tienda", "Hospital", "Farmacia"], 0, "Sklep significa tienda."),
        A0Q("¿Qué significa gdzie?", ["Dónde", "Cuánto", "Quién"], 0, "Gdzie significa dónde."),
        A0Q("¿Qué significa blisko?", ["Lejos", "Cerca", "Recto"], 1, "Blisko significa cerca."),
        A0Q("¿Qué significa w lewo?", ["A la derecha", "A la izquierda", "Recto"], 1, "W lewo significa a la izquierda."),
        A0Q("¿Qué significa pociąg?", ["Tren", "Autobús", "Tranvía"], 0, "Pociąg significa tren.")
      ]
    ),

    // =====================================================
    // UNIDAD 6 · TUS PRIMERAS FRASES
    // =====================================================
    A0U(
      "a0-u6", "06",
      "Tus primeras frases",
      "Combina lo aprendido para comunicarte con frases sencillas.",
      "Utilizar pronombres, verbos básicos, negación y preguntas.",
      [

        A0L(
          "a0-u6-l1",
          "Pronombres y el verbo ser o estar",
          "Reconocer los pronombres personales y las formas de być.",
          `El verbo być significa ser o estar.

Sus formas principales en presente son:

ja jestem: yo soy / estoy.
ty jesteś: tú eres / estás.
on jest: él es / está.
ona jest: ella es / está.
ono jest: ello es / está.
my jesteśmy: nosotros somos / estamos.
wy jesteście: vosotros sois / estáis; ustedes son / están.
oni są: ellos son / están (grupo masculino personal).
one są: son / están (grupos femeninos o no masculinos personales).

La diferencia entre oni y one depende del género gramatical
del grupo. Oni se utiliza para grupos de hombres o grupos mixtos
con al menos un hombre. One se utiliza para grupos femeninos
y grupos no masculinos personales. Por ejemplo, el sustantivo
dzieci (niños o niñas como grupo) utiliza one.


En polaco se puede omitir el pronombre porque la forma verbal
ya indica quién realiza la acción.

Por ejemplo:
Jestem z innego kraju.
Soy de otro país.

No necesitas decir siempre ja jestem.`,
          [
            A0V("a0-pron-ja", "ja", "yo", "YA"),
            A0V("a0-pron-ty", "ty", "tú", "Tɨ"),
            A0V("a0-pron-on", "on", "él", "ON"),
            A0V("a0-pron-ona", "ona", "ella", "Ó-na"),
            A0V("a0-pron-my", "my", "nosotros", "Mɨ"),
            A0V("a0-pron-wy", "wy", "vosotros / ustedes", "Vɨ"),
            A0V("a0-u6-l1-jestem", "jestem", "soy / estoy", "YES-tem"),
            A0V("a0-u6-l1-sa", "są", "son / están", "SON")
          ],
          [
            
            A0E("Jestem z innego kraju.", "Soy de otro país.", "YES-tem s Í-nɨn KRA-yu"),
            A0E("Jesteś w domu.", "Estás en casa.", "YES-tesh v DO-mu"),
            A0E("Ona jest tutaj.", "Ella está aquí.", "Ó-na YES TÚ-tay"),
            A0E("Oni są w Polsce.", "Ellos están en Polonia.", "Ó-ñi SON f POL-she")
          ],
          [
            A0Q("¿Qué significa ja?", ["Yo", "Tú", "Él"], 0, "Ja significa yo."),
            A0Q("¿Qué significa jestem?", ["Tengo", "Soy / estoy", "Voy"], 1, "Jestem es la primera persona del verbo być."),
            A0Q("¿Qué significa ona?", ["Él", "Ella", "Nosotros"], 1, "Ona significa ella.")
          ]
        ),

        A0L(
          "a0-u6-l2",
          "El verbo tener y la negación",
          "Expresar posesión y negar una afirmación.",
          `El verbo mieć significa tener.

Sus formas principales son:
ja mam: yo tengo.
ty masz: tú tienes.
on / ona ma: él / ella tiene.
my mamy: nosotros tenemos.
wy macie: vosotros tenéis / ustedes tienen.
oni / one mają: ellos / ellas tienen.

Para negar una frase se utiliza nie antes del verbo:

Mam czas.
Tengo tiempo.

Nie mam czasu.
No tengo tiempo.

Mam kawę.
Tengo café.

Nie mam kawy.
No tengo café.

Observa que algunas palabras cambian de terminación
después de una negación. Es una forma del caso genitivo.

Por ahora aprende las expresiones completas.
No intentes memorizar todas las reglas de los casos todavía.`,
          [
            A0V("a0-have-miec", "mieć", "tener", "MYECH"),
            A0V("a0-have-mam", "mam", "tengo", "MAM"),
            A0V("a0-have-masz", "masz", "tienes", "MASH"),
            A0V("a0-have-nie", "nie", "no", "ÑE"),
            A0V("a0-have-czas", "czas", "tiempo", "CHAS"),
            A0V("a0-u6-l2-kawa", "kawa", "café", "KA-va")
          ],
          [
            A0E("Mam czas.", "Tengo tiempo.", "MAM CHAS"),
            A0E("Nie mam czasu.", "No tengo tiempo.", "ÑE MAM CHÁ-su"),
            A0E("Mam kawę.", "Tengo café.", "MAM KA-ve"),
            A0E("Nie mam kawy.", "No tengo café.", "ÑE MAM KA-vɨ")
          ],
          [
            A0Q("¿Qué significa mam?", ["Tengo", "Eres", "Voy"], 0, "Mam significa tengo."),
            A0Q("¿Qué palabra se utiliza para negar?", ["tak", "nie", "jest"], 1, "Nie significa no."),
            A0Q("¿Qué significa Nie mam czasu?", ["Tengo tiempo", "No tengo tiempo", "¿Tienes tiempo?"], 1, "Nie mam czasu significa No tengo tiempo.")
          ]
        ),

        A0L(
          "a0-u6-l3",
          "Construir frases y hacer preguntas",
          "Combinar estructuras básicas para comunicar ideas cotidianas.",
          `Ya conoces palabras suficientes para construir frases básicas.

Un orden habitual es:
sujeto + verbo + complemento.

Ja mieszkam w Polsce.
Yo vivo en Polonia.

Mam samochód.
Tengo un coche.

Lubię kawę.
Me gusta el café.

Para hacer preguntas puedes utilizar:

Co? ¿Qué?
Gdzie? ¿Dónde?
Kto? ¿Quién?
Jak? ¿Cómo?
Ile? ¿Cuánto?

El orden de las palabras puede cambiar en polaco.
También es frecuente omitir el pronombre personal.

Ejemplos:
Co to jest? ¿Qué es esto?
Gdzie mieszkasz? ¿Dónde vives?
Czy mówisz po polsku? ¿Hablas polaco?

En w Polsce, la W se ensordece delante de P y suena
aproximadamente como F: f POL-she.

En wy, la Y representa el sonido polaco /ɨ/. No tiene
equivalente exacto en español: se produce con la lengua
algo más atrás que para la i. No la pronuncies como una
I española normal.`,
          [
            A0V("a0-sentence-mieszkac", "mieszkać", "vivir / residir", "MYÉSH-kach"),
            A0V("a0-sentence-lubic", "lubić", "gustar", "LÚ-bich"),
            A0V("a0-sentence-co", "co", "qué", "TSO"),
            A0V("a0-sentence-kto", "kto", "quién", "KTO"),
            A0V("a0-sentence-polska", "w Polsce", "en Polonia", "f POL-she"),
            A0V("a0-u6-l3-samochod", "samochód", "coche", "sa-MÓ-hut"),
            A0V("a0-u6-l3-czy", "czy", "partícula para preguntas de sí o no", "CHɨ")
          ],
          [
            A0E("Mieszkam w Polsce.", "Vivo en Polonia.", "MYÉSH-kam f POL-she"),
            A0E("Lubię kawę.", "Me gusta el café.", "LÚ-bye KA-ve"),
            A0E("Co to jest?", "¿Qué es esto?", "TSO TO YES"),
            A0E("Gdzie mieszkasz?", "¿Dónde vives?", "GDYE MYÉSH-kash"),
            A0E("Czy mówisz po polsku?", "¿Hablas polaco?", "CHɨ MÚ-vish po POL-sku")
          ],
          [
            A0Q("¿Qué significa Mieszkam w Polsce?", ["Trabajo en Polonia", "Vivo en Polonia", "Voy a Polonia"], 1, "Mieszkam w Polsce significa Vivo en Polonia."),
            A0Q("¿Qué significa Co to jest?", ["¿Qué es esto?", "¿Dónde está?", "¿Quién eres?"], 0, "Co to jest? significa ¿Qué es esto?"),
            A0Q("¿Qué significa lubię?", ["Tengo", "Me gusta", "Vivo"], 1, "Lubię significa me gusta.")
          ]
        )
      ],
      [
        A0Q("¿Qué significa ja jestem?", ["Yo soy / estoy", "Yo tengo", "Yo voy"], 0, "Ja jestem significa yo soy o estoy."),
        A0Q("¿Qué significa ona?", ["Él", "Ella", "Nosotros"], 1, "Ona significa ella."),
        A0Q("¿Qué significa mam?", ["Tengo", "Soy", "Vivo"], 0, "Mam significa tengo."),
        A0Q("¿Qué significa nie?", ["Sí", "No", "Gracias"], 1, "Nie significa no."),
        A0Q("¿Qué significa Gdzie mieszkasz?", ["¿Dónde vives?", "¿Cómo te llamas?", "¿Cuánto cuesta?"], 0, "Gdzie mieszkasz? significa ¿Dónde vives?")
      ]
    )
  ];


// -------------------------------------------------------
// 3. ELEMENTOS Y FUNCIONES GENERALES
// -------------------------------------------------------

const a0Container = document.getElementById("a0-course-lessons");

if (!a0Container) {
  console.error("No se encontró #a0-course-lessons. A0 no puede iniciarse.");
  return;
}

const a0Introduction = document.getElementById("course-a0-content");

if (a0Introduction) {
  a0Introduction.hidden = true;
}

let a0Session = null;
let a0PendingSession = null;

function escapeA0(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function findUnit(unitId) {
  return A0_UNITS.find(unit => unit.id === unitId) || null;
}

function findLesson(lessonId) {
  for (const unit of A0_UNITS) {
    const lesson = unit.lessons.find(item => item.id === lessonId);

    if (lesson) {
      return { unit, lesson };
    }
  }

  return null;
}

function getCentralProgress() {
  const api = window.CzeAmigoProgress;

  if (!api || typeof api.getSnapshot !== "function") {
    return null;
  }

  try {
    return api.getSnapshot();
  } catch (error) {
    console.error("No se pudo consultar el progreso central:", error);
    return null;
  }
}

function getLearnedWordIds() {
  const snapshot = getCentralProgress();

  if (!snapshot || !Array.isArray(snapshot.learnedWords)) {
    return [];
  }

  return snapshot.learnedWords
    .filter(item => item && typeof item.id === "string")
    .map(item => item.id);
}

function isLessonCompleted(lessonId) {
  return a0State.completedLessons.includes(lessonId);
}

function isEvaluationCompleted(evaluationId) {
  return a0State.completedEvaluations.includes(evaluationId);
}

function getUnitCompletedCount(unit) {
  return unit.lessons.filter(
    lesson => isLessonCompleted(lesson.id)
  ).length;
}

function isUnitCompleted(unit) {
  return getUnitCompletedCount(unit) === unit.lessons.length;
}

function getTotalA0Lessons() {
  return A0_UNITS.reduce(
    (total, unit) => total + unit.lessons.length,
    0
  );
}

function getCompletedA0Lessons() {
  return A0_UNITS.reduce(
    (total, unit) => total + getUnitCompletedCount(unit),
    0
  );
}

function saveA0State() {
  try {
    localStorage.setItem(
      A0_STORAGE_KEY,
      JSON.stringify(a0State)
    );

    return true;
  } catch (error) {
    console.error("No se pudo guardar el progreso académico A0:", error);
    return false;
  }
}


function renderA0AlphabetGrid() {
  const cards = A0_ALPHABET.map(([letter, example, meaning]) => {
    const normalizedLetter = String(letter).toLocaleLowerCase("pl-PL").normalize("NFC");
    const normalizedExample = String(example).toLocaleLowerCase("pl-PL").normalize("NFC");
    const isolatedSound = A0_POLFON_SOUNDS[normalizedLetter];
    // Si la palabra de ejemplo ya contiene la letra especial, evitamos duplicar
    // controles: el único botón reproduce la palabra completa.
    const exampleContainsLetter = normalizedExample.includes(normalizedLetter);
    const phonemeButton = isolatedSound && (!exampleContainsLetter || normalizedLetter === "a")
      ? '<button type="button" class="phoneme-isolated-button" data-phoneme-page="' + isolatedSound.id +
        '" aria-label="Escuchar el sonido aislado ' + escapeA0(letter) + ' en PolFon" title="Sonido aislado original de PolFon">▶</button>'
      : "";
    const wordButton =
      '<button type="button" class="polish-audio-button" data-polish-audio="' + escapeA0(example) +
      '" aria-label="Escuchar la palabra ' + escapeA0(example) + ' en polaco" title="Escuchar palabra completa">▶</button>';
    return '<article class="a0-alphabet-card">' +
      '<strong class="a0-alphabet-letter">' + escapeA0(letter) + '</strong>' +
      '<span class="a0-alphabet-word" lang="pl">' + escapeA0(example) + '</span>' +
      '<span class="a0-alphabet-meaning">' + escapeA0(meaning) + '</span>' +
      '<div class="a0-alphabet-audio-controls">' + phonemeButton + wordButton + '</div>' +
    '</article>';
  }).join("");
  return '<section class="section-block a0-alphabet-section">' +
    '<div class="section-heading"><h2>Las 32 letras del alfabeto</h2>' +
    '<p>Escucha el sonido de la letra y la palabra de ejemplo. Para A, PolFon ofrece también la vocal aislada /a/. Las letras especiales mantienen un solo botón cuando su ejemplo ya contiene la grafía.</p></div>' +
    '<div class="a0-alphabet-grid">' + cards + '</div>' +
    '<p class="a0-alphabet-note">Q, V y X no forman parte de las 32 letras tradicionales; aparecen sobre todo en nombres y palabras extranjeras.</p>' +
    '</section>';
}

function renderA0Header(title, subtitle = "") {
  return `
    <div class="section-block">
      <button
        type="button"
        class="back-button"
        data-a0-action="dashboard"
      >
        ← Volver al curso A0
      </button>

      <span class="eyebrow">CZEŚĆ AMIGO · NIVEL A0</span>
      <h2>${escapeA0(title)}</h2>

      ${subtitle
        ? `<p>${escapeA0(subtitle)}</p>`
        : ""
      }
    </div>
  `;
}

// -------------------------------------------------------
// 4. PANEL PRINCIPAL A0
// -------------------------------------------------------

function renderA0Dashboard() {
  const total = getTotalA0Lessons();
  const completed = getCompletedA0Lessons();

  const percentage = total > 0
    ? Math.round((completed / total) * 100)
    : 0;

  const completedEvaluations = A0_UNITS.filter(unit =>
    isEvaluationCompleted(`${unit.id}-evaluation`)
  ).length;

  let html = `
    <section class="section-block">
      <span class="eyebrow">TU PROGRESO ACADÉMICO</span>
      <h2>Tu recorrido A0</h2>

      <div class="progress">
        <div class="progress-info">
          <strong>${completed} de ${total} lecciones</strong>
          <strong>${percentage}%</strong>
        </div>

        <div
          class="progress-bar"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${percentage}"
          aria-label="Progreso del curso A0"
        >
          <div
            class="progress-fill"
            style="width:${percentage}%"
          ></div>
        </div>

        <p>
          ${completed === total
            ? "Has completado todas las lecciones de A0."
            : "Avanza a tu ritmo. Puedes repetir las lecciones para practicar."
          }
        </p>

        <p>
          Evaluaciones superadas:
          ${completedEvaluations} de ${A0_UNITS.length}
        </p>
      </div>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>Unidades del curso</h2>
        <p>
          Completa las lecciones y después supera la evaluación
          de cada unidad.
        </p>
      </div>

      <div class="course-units">
  `;

  A0_UNITS.forEach(unit => {
    const completedCount = getUnitCompletedCount(unit);
    const totalLessons = unit.lessons.length;
    const complete = completedCount === totalLessons;
    const evaluationDone = isEvaluationCompleted(
      `${unit.id}-evaluation`
    );

    const unitPercentage = Math.round(
      (completedCount / totalLessons) * 100
    );

    html += `
      <article class="unit-card">
        <div class="unit-number">${unit.number}</div>

        <div class="unit-content">
          <span class="level-label">UNIDAD ${unit.number}</span>
          <h3>${escapeA0(unit.title)}</h3>
          <p>${escapeA0(unit.description)}</p>

          <div class="progress-info">
            <span>${completedCount}/${totalLessons} lecciones</span>
            <span>${unitPercentage}%</span>
          </div>

          <div class="progress-bar">
            <div
              class="progress-fill"
              style="width:${unitPercentage}%"
            ></div>
          </div>

          <span class="unit-status">
            ${evaluationDone
              ? "✓ Evaluación superada"
              : complete
                ? "Evaluación disponible"
                : completedCount > 0
                  ? "En progreso"
                  : "Disponible"
            }
          </span>

          <button
            type="button"
            class="primary-button"
            data-a0-action="open-unit"
            data-unit="${escapeA0(unit.id)}"
          >
            ${complete ? "Revisar unidad →" : "Entrar en la unidad →"}
          </button>
        </div>
      </article>
    `;
  });

  html += `
      </div>
    </section>

    <section class="section-block">
      <div class="course-information">
        <h3>Cómo funciona tu progreso</h3>
        <p>Primera finalización de una lección: 20 XP.</p>
        <p>Primera evaluación superada: 25 XP.</p>
        <p>
          Los errores no restan puntos. Repetir una actividad
          permite practicar sin duplicar recompensas.
        </p>
      </div>
    </section>
  `;

  a0Container.innerHTML = html;
}

// -------------------------------------------------------
// 5. VISTA DE UNIDAD
// -------------------------------------------------------

function renderA0Unit(unitId) {
  const unit = findUnit(unitId);

  if (!unit) {
    renderA0Dashboard();
    return;
  }

  a0State.currentUnit = unitId;
  saveA0State();

  const completedCount = getUnitCompletedCount(unit);
  const evaluationId = `${unit.id}-evaluation`;
  const evaluationDone = isEvaluationCompleted(evaluationId);

  const percentage = Math.round(
    (completedCount / unit.lessons.length) * 100
  );

  let html = renderA0Header(
    `Unidad ${unit.number}: ${unit.title}`,
    unit.objective
  );

  html += `
    <section class="section-block">
      <div class="progress">
        <strong>
          ${completedCount} de ${unit.lessons.length}
          lecciones completadas
        </strong>

        <div class="progress-bar">
          <div
            class="progress-fill"
            style="width:${percentage}%"
          ></div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>Lecciones</h2>
      </div>

      <div class="course-lessons">
  `;

  unit.lessons.forEach((lesson, index) => {
    const completed = isLessonCompleted(lesson.id);

    html += `
      <article class="lesson-card">
        <div class="unit-number">
          ${String(index + 1).padStart(2, "0")}
        </div>

        <div class="unit-content">
          <h3>${escapeA0(lesson.title)}</h3>
          <p>${escapeA0(lesson.objective)}</p>

          <span class="unit-status">
            ${completed ? "✓ Completada" : "Pendiente"}
          </span>

          <button
            type="button"
            class="primary-button"
            data-a0-action="open-lesson"
            data-lesson="${escapeA0(lesson.id)}"
          >
            ${completed ? "Repasar lección →" : "Comenzar lección →"}
          </button>
        </div>
      </article>
    `;
  });

  html += `
      </div>
    </section>
  `;

  if (isUnitCompleted(unit)) {
    html += `
      <section class="section-block">
        <div class="feature-card">
          <div class="feature-icon">🏅</div>

          <div class="feature-content">
            <h3>Evaluación de la unidad</h3>

            <p>
              Has completado las lecciones.
              Ahora comprueba cuánto has aprendido.
            </p>

            <span class="unit-status">
              ${evaluationDone
                ? "Evaluación superada"
                : "5 preguntas · Necesitas 4 respuestas correctas"
              }
            </span>

            <button
              type="button"
              class="primary-button"
              data-a0-action="start-evaluation"
              data-unit="${escapeA0(unit.id)}"
            >
              ${evaluationDone
                ? "Repetir evaluación →"
                : "Comenzar evaluación →"
              }
            </button>
          </div>
        </div>
      </section>
    `;
  } else {
    html += `
      <section class="section-block">
        <div class="course-information">
          <p>
            Completa las ${unit.lessons.length} lecciones
            para desbloquear la evaluación.
          </p>
        </div>
      </section>
    `;
  }

  a0Container.innerHTML = html;
}

// -------------------------------------------------------
// 6. VISTA DE LECCIÓN
// -------------------------------------------------------

function renderA0Lesson(lessonId) {
  const result = findLesson(lessonId);

  if (!result) {
    renderA0Dashboard();
    return;
  }

  const { unit, lesson } = result;
  const learnedIds = getLearnedWordIds();
  const completed = isLessonCompleted(lesson.id);

  let html = renderA0Header(
    lesson.title,
    lesson.objective
  );

  html += `
    ${renderLessonExplanationCards(lesson.explanation, "A0")}
    ${lesson.id === "a0-u1-l1" ? renderA0AlphabetGrid() : ""}

    ${renderInteractiveVocabularyScene(lesson.vocabulary, "a0-" + lesson.id)}
    ${renderVocabularyMatchGame(lesson.vocabulary, "a0-match-" + lesson.id)}

    <section class="section-block">
      <div class="section-heading">
        <h2>Vocabulario</h2>
        <p>
          Estudia cada palabra y su pronunciación aproximada.
        </p>
      </div>

      <div class="course-lessons">
  `;

  lesson.vocabulary.forEach(word => {
    const learned = learnedIds.includes(word.id);

    html += `
      <article class="lesson-card">
        <div class="unit-content">
          <h3 class="polish-language"><em>${escapeA0(word.word)}</em></h3><span class="language-label">POLACO</span>
          <div class="word-practice-controls"><button type="button" class="polish-audio-button" data-polish-audio="${escapeA0(word.word)}" data-require-piper="true" aria-label="Escuchar audio Piper en polaco" title="Audio polaco generado con Piper">▶</button><button type="button" class="word-mic-button" data-practice-pronunciation="${escapeA0(word.word)}" data-word-id="${escapeA0(word.id)}" aria-label="Practicar pronunciación de ${escapeA0(word.word)}" title="Pronuncia esta palabra">🎙️</button></div><p class="pronunciation-feedback" aria-live="polite"></p>
          <p class="spanish-language">${escapeA0(word.meaning)}</p><span class="language-label">ESPAÑOL</span>

          <p class="pronunciation">
            Pronunciación: ${escapeA0(word.pronunciation)}
          </p>

          <button
            type="button"
            class="text-button"
            data-a0-action="register-word"
            data-word-id="${escapeA0(word.id)}"
            data-word="${escapeA0(word.word)}"
            ${learned ? "disabled" : ""}
          >
            ${learned ? "✓ Aprendida" : "Marcar como aprendida"}
          </button>
        </div>
      </article>
    `;
  });

  html += `
      </div>
    </section>

    <section class="section-block a0-examples-section">
      <div class="section-heading">
        <h2>Ejemplos</h2>
      </div>

      <div class="course-lessons">
  `;

  lesson.examples.forEach(example => {
    html += `
      <article class="feature-card">
        <div class="feature-content">
          <h3 class="polish-language"><em>${escapeA0(example.polish)}</em></h3><span class="language-label">POLACO</span>
          <button type="button" class="polish-audio-button" data-polish-audio="${escapeA0(example.polish)}" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button>
          <p class="spanish-language">${escapeA0(example.translation)}</p><span class="language-label">ESPAÑOL</span>

          <p class="pronunciation">
            Pronunciación: ${escapeA0(example.pronunciation)}
          </p>
        </div>
      </article>
    `;
  });

  html += `
      </div>
    </section>

    <section class="section-block">
      <div class="course-information">
        <h3>Comprueba lo aprendido</h3>

        <p>
          Responde tres preguntas. Necesitas acertar al menos
          dos en el primer intento para completar la lección.
        </p>

        <p>
          ${completed
            ? "Esta lección ya está completada. Puedes repetirla para practicar."
            : "Recompensa por primera finalización: 20 XP."
          }
        </p>

        <button
          type="button"
          class="primary-button"
          data-a0-action="start-lesson"
          data-lesson="${escapeA0(lesson.id)}"
        >
          ${completed ? "Repetir ejercicios →" : "Comenzar ejercicios →"}
        </button>
      </div>
    </section>

    <section class="section-block">
      <button
        type="button"
        class="back-button"
        data-a0-action="open-unit"
        data-unit="${escapeA0(unit.id)}"
      >
        ← Volver a la unidad
      </button>
    </section>
  `;

  a0Container.innerHTML = html;
}

// -------------------------------------------------------
// 7. MOTOR DE EJERCICIOS Y EVALUACIONES
// -------------------------------------------------------

function startA0Lesson(lessonId) {
  const result = findLesson(lessonId);

  if (!result) return;

  a0Session = {
    type: "lesson",
    targetId: lessonId,
    unitId: result.unit.id,
    title: result.lesson.title,
    questions: result.lesson.questions,
    index: 0,
    firstTryCorrect: 0,
    answered: false
  };

  renderA0Question();
}

function startA0Evaluation(unitId) {
  const unit = findUnit(unitId);

  if (!unit || !isUnitCompleted(unit)) return;

  a0Session = {
    type: "evaluation",
    targetId: `${unit.id}-evaluation`,
    unitId: unit.id,
    title: `Evaluación: ${unit.title}`,
    questions: unit.evaluation,
    index: 0,
    firstTryCorrect: 0,
    answered: false
  };

  renderA0Question();
}

function renderA0Question() {
  if (!a0Session) return;

  const question = a0Session.questions[a0Session.index];

  if (!question) {
    finishA0Session();
    return;
  }

  const total = a0Session.questions.length;
  const current = a0Session.index + 1;
  const percentage = Math.round(((current - 1) / total) * 100);

  // En una sesión activa evitamos repetir la cabecera del curso.
  // El título y el contexto se integran en la tarjeta de progreso.
  let html = `
    <section class="section-block a0-session-shell">
      <div class="progress a0-session-progress">
        <div class="a0-session-heading">
          <span class="eyebrow">CZEŚĆ AMIGO · NIVEL A0</span>
          <h2>${escapeA0(a0Session.title)}</h2>
          <p>${a0Session.type === "lesson" ? "Ejercicios de la lección" : "Evaluación de unidad"}</p>
        </div>
        <div class="progress-info">
          <strong>Pregunta ${current} de ${total}</strong>
          <span>${percentage}%</span>
        </div>

        <div class="progress-bar">
          <div
            class="progress-fill"
            style="width:${percentage}%"
          ></div>
        </div>
      </div>

      <div class="feature-card">
        <div class="feature-content">
          <span class="level-label">
            ${a0Session.type === "lesson" ? "PRACTICAR" : "EVALUACIÓN"}
          </span>

          <h2>${escapeA0(question.question)}</h2>

          <div id="a0-question-options">
            ${question.options.map((option, index) => `
              <button
                type="button"
                class="a0-answer-option"
                data-a0-action="answer"
                data-answer="${index}"
              >
                ${escapeA0(option)}
              </button>
            `).join("")}
          </div>

          <div
            id="a0-question-feedback"
            aria-live="polite"
          ></div>

          <button
            type="button"
            class="primary-button"
            id="a0-question-next"
            data-a0-action="next-question"
            hidden
          >
            Continuar →
          </button>
        </div>
      </div>
    </section>

    <section class="section-block">
      <button
        type="button"
        class="back-button"
        data-a0-action="cancel-session"
      >
        Salir de los ejercicios
      </button>
    </section>
  `;

  a0Container.innerHTML = html;
  a0Session.answered = false;

  // Al sustituir una lección larga por el cuestionario, el navegador puede
  // conservar el scroll anterior y dejar la primera pregunta fuera de vista.
  // Restablecemos la posición después de pintar el nuevo contenido.
  window.scrollTo({ top: 0, behavior: "auto" });
  requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
}

function findGrowthQuestionWord(question, units) {
  if (!question || !Array.isArray(units)) return null;
  const normalizeMatch = value => String(value || "")
    .toLocaleLowerCase("pl-PL")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const correctOption = Array.isArray(question.options)
    ? question.options[question.correct] || ""
    : "";
  const searchable = normalizeMatch([
    question.question,
    correctOption,
    question.explanation
  ].join(" "));
  if (!searchable) return null;
  const candidates = units.flatMap(unit =>
    (unit.lessons || []).flatMap(lesson => lesson.vocabulary || [])
  ).filter(word => word && typeof word.id === "string" && typeof word.word === "string")
    .map(word => ({ ...word, key: normalizeMatch(word.word) }))
    .filter(word => word.key.length >= 3 && (" " + searchable + " ").includes(" " + word.key + " "))
    .sort((a, b) => b.key.length - a.key.length);
  if (!candidates.length) return null;
  const best = candidates[0];
  if (candidates.length > 1 && candidates[1].key.length === best.key.length &&
      candidates[1].id !== best.id) return null;
  return best;
}


function answerA0Question(selectedIndex) {
  if (!a0Session || a0Session.answered) return;

  const question = a0Session.questions[a0Session.index];

  if (
    !question ||
    !Number.isInteger(selectedIndex) ||
    selectedIndex < 0 ||
    selectedIndex >= question.options.length
  ) {
    return;
  }

  a0Session.answered = true;

  const correct = selectedIndex === question.correct;
  const growthWord = findGrowthQuestionWord(question, A0_UNITS);
  if (growthWord) {
    if (correct) window.CzeAmigoGrowth?.recordCorrect?.(growthWord.id);
    else window.CzeAmigoGrowth?.recordMistake?.(growthWord.id, growthWord.word, "exercise");
  }

  if (correct) {
    a0Session.firstTryCorrect++;
  }

  const buttons = a0Container.querySelectorAll(
    '[data-a0-action="answer"]'
  );

  buttons.forEach(button => {
    button.disabled = true;

    if (Number(button.dataset.answer) === question.correct) {
      button.classList.add("selected");
    }
  });

  const feedback = document.getElementById(
    "a0-question-feedback"
  );

  const nextButton = document.getElementById(
    "a0-question-next"
  );

  if (feedback) {
    feedback.innerHTML = correct
      ? `
        <div class="progress">
          <h3>¡Correcto! ✓</h3>
          <p>${escapeA0(question.explanation)}</p>
        </div>
      `
      : `
        <div class="content-sections">
          <h3>Vamos a corregirlo</h3>
          <p>La respuesta correcta es:</p>
          <h3>${escapeA0(question.options[question.correct])}</h3>
          <p>${escapeA0(question.explanation)}</p>
        </div>
      `;
  }

  if (nextButton) {
    nextButton.hidden = false;
  }
}

function nextA0Question() {
  if (!a0Session || !a0Session.answered) return;

  a0Session.index++;

  if (a0Session.index >= a0Session.questions.length) {
    finishA0Session();
  } else {
    renderA0Question();
  }
}

// FIN DE LA PARTE 1
 // -------------------------------------------------------
// 8. FINALIZACIÓN DE ACTIVIDADES
// -------------------------------------------------------

function finishA0Session() {
  if (!a0Session) return;

  const session = a0Session;
  a0Session = null;

  const total = session.questions.length;

  const minimum = session.type === "lesson" ? 2 : 4;
  const passed = session.firstTryCorrect >= minimum;

  if (!passed) {
    renderA0Result({
      passed: false,
      session,
      total,
      minimum
    });

    return;
  }

  if (session.type === "lesson") {
    finishA0Lesson(session);
  } else {
    finishA0Evaluation(session);
  }
}

// -------------------------------------------------------
// 9. COMPLETAR UNA LECCIÓN
// -------------------------------------------------------

function finishA0Lesson(session) {
  const alreadyCompleted = isLessonCompleted(session.targetId);

  let rewardResult = {
    saved: true,
    awarded: false,
    amount: 0
  };

  if (!alreadyCompleted) {
    const api = window.CzeAmigoProgress;

    if (!api || typeof api.completeLesson !== "function") {
      renderA0SaveError(session);
      return;
    }

    try {
      rewardResult = api.completeLesson(
        session.targetId,
        session.title,
        A0_XP.lesson
      );

      if (!rewardResult || rewardResult.saved !== true) {
        renderA0SaveError(session);
        return;
      }

      if (!a0State.completedLessons.includes(session.targetId)) {
        a0State.completedLessons.push(session.targetId);
      }

      if (!saveA0State()) {
        renderA0SaveError(session);
        return;
      }
    } catch (error) {
      console.error("Error al completar la lección A0:", error);
      renderA0SaveError(session);
      return;
    }
  }

  refreshA0Progress();

  renderA0Result({
    passed: true,
    session,
    total: session.questions.length,
    score: session.firstTryCorrect,
    reward: rewardResult.awarded ? rewardResult.amount : 0,
    alreadyCompleted
  });
}

// -------------------------------------------------------
// 10. COMPLETAR UNA EVALUACIÓN
// -------------------------------------------------------

function finishA0Evaluation(session) {
  const alreadyCompleted = isEvaluationCompleted(session.targetId);

  let rewardResult = {
    saved: true,
    awarded: false,
    amount: 0
  };

  if (!alreadyCompleted) {
    const api = window.CzeAmigoProgress;

    if (
      !api ||
      typeof api.completeSpecialEvaluation !== "function"
    ) {
      renderA0SaveError(session);
      return;
    }

    try {
      rewardResult = api.completeSpecialEvaluation(
        session.targetId,
        session.title,
        A0_XP.evaluation
      );

      if (!rewardResult || rewardResult.saved !== true) {
        renderA0SaveError(session);
        return;
      }

      if (!a0State.completedEvaluations.includes(session.targetId)) {
        a0State.completedEvaluations.push(session.targetId);
      }

      if (!saveA0State()) {
        renderA0SaveError(session);
        return;
      }
    } catch (error) {
      console.error("Error al completar la evaluación A0:", error);
      renderA0SaveError(session);
      return;
    }
  }

  // El desbloqueo se comprueba también al repetir una evaluación.
  // Así se recupera la insignia si falló en un intento anterior.
  if (session.unitId === "a0-u1") {
    const api = window.CzeAmigoProgress;

    if (api && typeof api.unlockBadge === "function") {
      try {
        api.unlockBadge("alphabet-friend");
      } catch (error) {
        console.error("No se pudo desbloquear la insignia:", error);
      }
    }
  }

  refreshA0Progress();

  renderA0Result({
    passed: true,
    session,
    total: session.questions.length,
    score: session.firstTryCorrect,
    reward: rewardResult.awarded ? rewardResult.amount : 0,
    alreadyCompleted
  });
}

// -------------------------------------------------------
// 11. ACTUALIZACIÓN DEL PROGRESO CENTRAL
// -------------------------------------------------------

function refreshA0Progress() {
  // El motor central conserva la autoridad sobre XP,
  // rangos, insignias, estadísticas e historial.
  // A0 únicamente actualiza su progreso académico.

  if (typeof window.renderProgress === "function") {
    try {
      window.renderProgress();
    } catch (error) {
      console.warn("No se pudo actualizar la interfaz central:", error);
    }
  }

  window.dispatchEvent(new Event("czeamigo:academic-progress"));
}

// -------------------------------------------------------
// 12. PANTALLA DE RESULTADOS
// -------------------------------------------------------

function renderA0Result(data) {
  const session = data.session;

  if (!data.passed) {
    a0Container.innerHTML = `
      ${renderA0Header(
        "Sigue practicando",
        "Cada intento te ayuda a aprender."
      )}

      <section class="section-block">
        <div class="feature-card">
          <div class="feature-icon">📚</div>

          <div class="feature-content">
            <h2>¡Puedes conseguirlo!</h2>

            <p>
              Has acertado ${session.firstTryCorrect}
              de ${data.total} preguntas en el primer intento.
            </p>

            <p>
              Necesitas al menos ${data.minimum}
              respuestas correctas para superar esta actividad.
            </p>

            <p>
              No has perdido XP. Repasa el contenido
              y vuelve a intentarlo.
            </p>

            <button
              type="button"
              class="primary-button"
              data-a0-action="retry-session"
              data-type="${escapeA0(session.type)}"
              data-target="${escapeA0(session.targetId)}"
              data-unit="${escapeA0(session.unitId || "")}"
            >
              Volver a intentarlo →
            </button>

            <button
              type="button"
              class="back-button"
              data-a0-action="dashboard"
            >
              Volver al curso
            </button>
          </div>
        </div>
      </section>
    `;

    return;
  }

  const rewardText = data.reward > 0
    ? `<h2>🏅 +${data.reward} XP</h2>`
    : data.alreadyCompleted
      ? `<p>La recompensa de esta actividad ya estaba conseguida.</p>`
      : `<p>Actividad completada.</p>`;

  let nextAction = "";

  if (session.type === "lesson") {
    const result = findLesson(session.targetId);

    if (result) {
      nextAction = `
        <button
          type="button"
          class="primary-button"
          data-a0-action="open-unit"
          data-unit="${escapeA0(result.unit.id)}"
        >
          Volver a la unidad →
        </button>
      `;
    }
  } else {
    nextAction = `
      <button
        type="button"
        class="primary-button"
        data-a0-action="open-unit"
        data-unit="${escapeA0(session.unitId)}"
      >
        Continuar con la unidad →
      </button>
    `;
  }

  a0Container.innerHTML = `
    ${renderA0Header(
      "¡Actividad superada!",
      "Has demostrado lo que has aprendido."
    )}

    <section class="section-block">
      <div class="welcome">
        <div class="mascot alex-completion-mascot" role="img" aria-label="Álex te felicita por completar la lección">
          <img src="assets/alex-full-body.webp?v=20261224-alex-celebration-01" alt="Álex, tu compañero de aprendizaje">
          <span class="alex-cheer-bubble">¡Lo lograste! ¡Sigue así! 👋</span>
        </div>

        <h2>¡Gratulacje!</h2>

        <p>
          Has acertado ${data.score} de ${data.total} preguntas.
        </p>

        ${rewardText}

        <p>
          ${session.type === "lesson"
            ? "La lección forma parte de tu progreso académico A0."
            : "Has superado la evaluación de esta unidad."
          }
        </p>

        ${nextAction}

        <button
          type="button"
          class="text-button"
          data-a0-action="dashboard"
        >
          Volver al recorrido A0
        </button>
      </div>
    </section>
  `;
  if (session.type === "lesson") {
    window.dispatchEvent(new CustomEvent("czeamigo:lesson-completed", { detail: { level: "A0", title: session.title || "" } }));
  }
}

// -------------------------------------------------------
// 13. RECUPERACIÓN DE ERRORES DE GUARDADO
// -------------------------------------------------------

function renderA0SaveError(session) {
  a0PendingSession = session;

  a0Container.innerHTML = `
    ${renderA0Header("No se pudo guardar el progreso")}

    <section class="section-block">
      <div class="course-information">
        <h3>Tu resultado está listo, pero falta guardarlo.</h3>

        <p>
          No mostraremos la actividad como completada
          hasta confirmar que el progreso se ha guardado.
        </p>

        <p>
          Puedes volver a intentarlo. El identificador único
          de la actividad evita duplicar las recompensas.
        </p>

        <button
          type="button"
          class="primary-button"
          data-a0-action="retry-save"
        >
          Intentar guardar de nuevo
        </button>

        <button
          type="button"
          class="back-button"
          data-a0-action="dashboard"
        >
          Volver al curso
        </button>
      </div>
    </section>
  `;
}

function retryA0Save() {
  const session = a0PendingSession;

  if (!session) {
    renderA0Dashboard();
    return;
  }

  a0PendingSession = null;

  if (session.type === "lesson") {
    finishA0Lesson(session);
  } else {
    finishA0Evaluation(session);
  }
}

// -------------------------------------------------------
// 14. REGISTRO DE VOCABULARIO
// -------------------------------------------------------

function registerA0Word(button) {
  const wordId = button.dataset.wordId;
  const word = button.dataset.word;

  if (!wordId || !word) return;

  const api = window.CzeAmigoProgress;

  if (!api || typeof api.registerWord !== "function") {
    console.error("No está disponible el registro central de vocabulario.");
    return;
  }

  try {
    const registered = api.registerWord(wordId, word);
    const snapshot = getCentralProgress();

    const exists = Boolean(
      snapshot &&
      Array.isArray(snapshot.learnedWords) &&
      snapshot.learnedWords.some(item => item && item.id === wordId)
    );

    if (registered || exists) {
      button.textContent = "✓ Aprendida";
      button.disabled = true;
    }
  } catch (error) {
    console.error("No se pudo registrar la palabra:", error);
  }
}

// -------------------------------------------------------
// 15. NAVEGACIÓN INTERNA DEL CURSO
// -------------------------------------------------------

a0Container.addEventListener("click", event => {
  const target = event.target;

  if (!(target instanceof Element)) return;

  const button = target.closest("[data-a0-action]");

  // Solo interceptamos acciones propias del motor A0. Los demás clics
  // deben seguir propagándose a los módulos interactivos delegados
  // en document (explicaciones, escenas visuales y juegos de parejas).
  if (!button || !a0Container.contains(button)) return;

  event.preventDefault();
  const action = button.dataset.a0Action;

  switch (action) {

    case "dashboard":
      a0Session = null; a0PendingSession = null;
      returnToCourseParent({screen:"curso-a0",view:"dashboard"});
      break;
    case "open-unit":
      a0Session = null; a0PendingSession = null;
      if (button.classList.contains("back-button")) returnToCourseParent({screen:"curso-a0",view:"unit",unitId:button.dataset.unit});
      else setCourseRoute({screen:"curso-a0",view:"unit",unitId:button.dataset.unit});
      break;
    case "open-lesson":
      a0Session = null; a0PendingSession = null;
      setCourseRoute({screen:"curso-a0",view:"lesson",lessonId:button.dataset.lesson});
      break;

    case "start-lesson":
      a0PendingSession = null;
      startA0Lesson(button.dataset.lesson);
      break;

    case "start-evaluation":
      a0PendingSession = null;
      startA0Evaluation(button.dataset.unit);
      break;

    case "answer":
      answerA0Question(Number(button.dataset.answer));
      break;

    case "next-question":
      nextA0Question();
      break;

    case "cancel-session":
      a0Session = null;

      if (a0State.currentUnit) {
        renderA0Unit(a0State.currentUnit);
      } else {
        renderA0Dashboard();
      }
      break;

    case "retry-session":
      a0PendingSession = null;

      if (button.dataset.type === "lesson") {
        startA0Lesson(button.dataset.target);
      } else if (button.dataset.type === "evaluation") {
        startA0Evaluation(button.dataset.unit);
      }
      break;

    case "retry-save":
      retryA0Save();
      break;

    case "register-word":
      registerA0Word(button);
      break;
  }
});

// -------------------------------------------------------
// 16. SINCRONIZACIÓN CON EL MOTOR CENTRAL
// -------------------------------------------------------

function synchronizeA0Progress() {
  const snapshot = getCentralProgress();

  if (
    !snapshot ||
    !Array.isArray(snapshot.completedLessons)
  ) {
    return;
  }

  let changed = false;

  snapshot.completedLessons.forEach(id => {
    // Solo importar identificadores que pertenecen
    // realmente a una de las lecciones de A0.
    if (
      typeof id === "string" &&
      findLesson(id) &&
      !a0State.completedLessons.includes(id)
    ) {
      a0State.completedLessons.push(id);
      changed = true;
    }
  });

  A0_UNITS.forEach(unit => {
    const evaluationId = unit.id + "-evaluation";
    if (
      Array.isArray(snapshot.rewardedActivities) &&
      snapshot.rewardedActivities.includes("special-evaluation:" + evaluationId) &&
      !a0State.completedEvaluations.includes(evaluationId)
    ) {
      a0State.completedEvaluations.push(evaluationId);
      changed = true;
    }
  });

  if (changed) {
    saveA0State();
  }
}

// -------------------------------------------------------
// 17. INICIALIZACIÓN
// -------------------------------------------------------

synchronizeA0Progress();

renderA0Dashboard();

console.log(
  "Cześć Amigo A0 iniciado:",
  getTotalA0Lessons(),
  "lecciones disponibles."
);

// -------------------------------------------------------
// 18. CATÁLOGO PÚBLICO DE VOCABULARIO A0
// Se expone una copia de lectura; el contenido original
// y el motor académico permanecen dentro de este módulo.
// -------------------------------------------------------

window.CzeAmigoA0 = {
  renderRoute(route) {
    if (!route || route.screen !== "curso-a0") return false;
    if (route.view === "lesson") renderA0Lesson(route.lessonId);
    else if (route.view === "unit") renderA0Unit(route.unitId);
    else renderA0Dashboard();
    return true;
  },

  getVocabularyCatalog() {
    const catalog = [];
    const seen = new Set();

    A0_UNITS.forEach(unit => {
      unit.lessons.forEach(lesson => {
        lesson.vocabulary.forEach(word => {
          if (
            !word ||
            typeof word.id !== "string" ||
            typeof word.word !== "string" ||
            typeof word.meaning !== "string" ||
            seen.has(word.id)
          ) return;

          seen.add(word.id);
          catalog.push({
            id: word.id,
            word: word.word,
            meaning: word.meaning,
            pronunciation: word.pronunciation || "",
            unitId: unit.id,
            unitTitle: "A0 · " + unit.title,
            lessonId: lesson.id,
            lessonTitle: lesson.title
          });
        });
      });
    });

    return catalog;
  },

  getProgressSnapshot() {
    const completedEvaluations = A0_UNITS.filter(unit =>
      isEvaluationCompleted(unit.id + "-evaluation")
    ).length;

    const completedUnits = A0_UNITS.filter(unit =>
      isUnitCompleted(unit) && isEvaluationCompleted(unit.id + "-evaluation")
    ).length;

    return {
      completedLessons: [...a0State.completedLessons],
      totalLessons: getTotalA0Lessons(),
      completedLessonCount: getCompletedA0Lessons(),
      completedEvaluations: completedEvaluations,
      totalEvaluations: A0_UNITS.length,
      completedUnits,
      totalUnits: A0_UNITS.length,
      availableUnits: A0_UNITS.length,
      isComplete: getCompletedA0Lessons() === getTotalA0Lessons() &&
        completedEvaluations === A0_UNITS.length
    };
  }
};


})();


// ==================================================
// 26. VOCABULARIO Y REPASO ESPACIADO
// ==================================================

const VOCABULARY_REVIEW_KEY = "cze-amigo-vocabulary-review-v1";
const VOCABULARY_SESSION_SIZE = 5;
const VOCABULARY_INTERVALS = [1, 3, 7, 14, 30, 60];

let vocabularyCurrentTab = "library";
let vocabularySearchTerm = "";
let vocabularyVisibleCount = 24;
let vocabularySessionQueue = [];
let vocabularySessionReviewed = 0;
let vocabularyAnswerVisible = false;
let vocabularySessionResult = null;

function escapeVocabulary(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function normalizeVocabularySearch(value) {
  return String(value == null ? "" : value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ąĄ]/g, "a")
    .replace(/[ćĆ]/g, "c")
    .replace(/[ęĘ]/g, "e")
    .replace(/[łŁ]/g, "l")
    .replace(/[ńŃ]/g, "n")
    .replace(/[óÓ]/g, "o")
    .replace(/[śŚ]/g, "s")
    .replace(/[źŹżŻ]/g, "z")
    .toLocaleLowerCase("es");
}

function getVocabularyToday() {
  const now = new Date();
  return now.getFullYear() + "-" +
    String(now.getMonth() + 1).padStart(2, "0") + "-" +
    String(now.getDate()).padStart(2, "0");
}

function addVocabularyDays(dateString, days) {
  const parts = dateString.split("-").map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  date.setDate(date.getDate() + days);
  return date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}

function loadVocabularyReviewState() {
  try {
    const raw = localStorage.getItem(VOCABULARY_REVIEW_KEY);
    if (!raw) return { version: 1, cards: {} };
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object" ||
        !saved.cards || typeof saved.cards !== "object") {
      return { version: 1, cards: {} };
    }
    return { version: 1, cards: saved.cards };
  } catch (error) {
    console.error("No se pudo leer el calendario de repaso:", error);
    return { version: 1, cards: {} };
  }
}

let vocabularyReviewState = loadVocabularyReviewState();

function saveVocabularyReviewState() {
  try {
    localStorage.setItem(VOCABULARY_REVIEW_KEY, JSON.stringify(vocabularyReviewState));
    return true;
  } catch (error) {
    console.error("No se pudo guardar el calendario de repaso:", error);
    return false;
  }
}

function getVocabularyCatalog() {
  const sources = [window.CzeAmigoA0, window.CzeAmigoA1, window.CzeAmigoA2];
  const catalog = [];
  const seen = new Set();

  sources.forEach(api => {
    if (!api || typeof api.getVocabularyCatalog !== "function") return;
    try {
      const items = api.getVocabularyCatalog();
      if (!Array.isArray(items)) return;
      items.forEach(item => {
        if (!item || typeof item.id !== "string" || seen.has(item.id)) return;
        seen.add(item.id);
        catalog.push(item);
      });
    } catch (error) {
      console.error("No se pudo cargar una colección de vocabulario:", error);
    }
  });

  return catalog;
}

function getVocabularyProgress() {
  const api = window.CzeAmigoProgress;
  if (!api || typeof api.getSnapshot !== "function") return null;
  try {
    return api.getSnapshot();
  } catch (error) {
    console.error("No se pudo consultar el progreso:", error);
    return null;
  }
}

function getLearnedVocabulary() {
  const snapshot = getVocabularyProgress();
  if (!snapshot || !Array.isArray(snapshot.learnedWords)) return [];
  const byId = new Map(getVocabularyCatalog().map(item => [item.id, item]));
  return snapshot.learnedWords.map(item => byId.get(item.id)).filter(Boolean);
}

function getDueVocabulary() {
  const today = getVocabularyToday();
  return getLearnedVocabulary()
    .filter(item => {
      const state = vocabularyReviewState.cards[item.id];
      return !state || typeof state.dueDate !== "string" || state.dueDate <= today;
    })
    .sort((a, b) => {
      const aDate = vocabularyReviewState.cards[a.id] &&
        vocabularyReviewState.cards[a.id].dueDate || today;
      const bDate = vocabularyReviewState.cards[b.id] &&
        vocabularyReviewState.cards[b.id].dueDate || today;
      return aDate.localeCompare(bDate);
    });
}

function getVocabularyStats() {
  return {
    total: getVocabularyCatalog().length,
    learned: getLearnedVocabulary().length,
    due: getDueVocabulary().length
  };
}

function ensureVocabularyReviewCard(id) {
  if (!vocabularyReviewState.cards[id]) {
    vocabularyReviewState.cards[id] = {
      step: 0,
      dueDate: getVocabularyToday(),
      reviews: 0,
      lastReviewed: null
    };
  }
}

function renderVocabularyStats() {
  const stats = getVocabularyStats();
  return '<div class="vocab-stats">' +
    '<article class="vocab-stat"><span class="vocab-stat-icon">📚</span><strong>' + stats.total + '</strong><span>Palabras disponibles</span></article>' +
    '<article class="vocab-stat"><span class="vocab-stat-icon">🧠</span><strong>' + stats.learned + '</strong><span>En tu colección</span></article>' +
    '<article class="vocab-stat"><span class="vocab-stat-icon">🔁</span><strong>' + stats.due + '</strong><span>Pendientes de repaso</span></article>' +
    '</div>';
}

function renderVocabularyTabs() {
  return '<div class="vocab-tabs" role="tablist" aria-label="Secciones de vocabulario">' +
    '<button type="button" class="vocab-tab ' + (vocabularyCurrentTab === "library" ? "active" : "") +
    '" data-vocab-action="library" role="tab" aria-selected="' + (vocabularyCurrentTab === "library") + '">Explorar palabras</button>' +
    '<button type="button" class="vocab-tab ' + (vocabularyCurrentTab === "review" ? "active" : "") +
    '" data-vocab-action="review" role="tab" aria-selected="' + (vocabularyCurrentTab === "review") + '">Repaso inteligente</button>' +
    '</div>';
}

function getA0PolFonSoundId(item) {
  if (!item || typeof item !== "object") return null;
  const context = (String(item.unitTitle || "") + " " + String(item.lessonTitle || ""))
    .toLocaleLowerCase("es");
  if (!context.includes("alfabeto") && !context.includes("pronunciación")) return null;

  // El catálogo único evita que el alfabeto, las tarjetas A0 y el vocabulario
  // utilicen identificadores PolFon diferentes para el mismo fonema.
  const sound = String(item.word || "").trim().toLocaleLowerCase("pl-PL").normalize("NFC");
  return A0_POLFON_SOUNDS[sound]?.id || null;
}

function renderVocabularyLibraryList() {
  const list = document.getElementById("vocab-library-list");
  if (!list) return;

  const learnedIds = new Set(getLearnedVocabulary().map(item => item.id));
  const query = normalizeVocabularySearch(vocabularySearchTerm);
  const filtered = getVocabularyCatalog().filter(item => {
    const searchable = [item.word, item.meaning, item.pronunciation,
      item.unitTitle, item.lessonTitle].join(" ");
    const normalizedSearchable = normalizeVocabularySearch(searchable);
    return !query || normalizedSearchable.includes(query);
  });

  if (!filtered.length) {
    list.innerHTML = '<div class="empty-state vocab-empty"><span>🔎</span>' +
      '<h3>No encontramos esa palabra</h3><p>Prueba con el término polaco, su traducción o el nombre de una unidad.</p></div>';
    return;
  }

  const visible = filtered.slice(0, vocabularyVisibleCount);
  list.innerHTML = visible.map(item => {
    const learned = learnedIds.has(item.id);
    const polfonId = getA0PolFonSoundId(item);
    const audioButton = polfonId
      ? '<button type="button" class="phoneme-isolated-button" data-phoneme-page="' + polfonId +
        '" aria-label="Escuchar el sonido aislado en PolFon" title="Reproducir sonido original de PolFon">▶</button>'
      : '<button type="button" class="polish-audio-button" data-polish-audio="' +
        escapeVocabulary(item.word) + '" aria-label="Escuchar '+ escapeVocabulary(item.word) +
        '" title="Reproducir audio en polaco">▶</button>';
    return '<article class="vocab-card">' +
      '<div class="vocab-card-heading"><div><span class="vocab-unit">' +
      escapeVocabulary(item.unitTitle) + '</span><h3>' + escapeVocabulary(item.word) +
      '</h3></div>' + audioButton + '</div>' +
      '<p class="vocab-meaning">' + escapeVocabulary(item.meaning) + '</p>' +
      '<p class="vocab-pronunciation">Pronunciación: <strong>' +
      escapeVocabulary(item.pronunciation) + '</strong></p>' +
      '<p class="vocab-lesson">' + escapeVocabulary(item.lessonTitle) + '</p>' +
      '<button type="button" class="vocab-add-button" data-vocab-action="add" data-word-id="' +
      escapeVocabulary(item.id) + '" data-word="' + escapeVocabulary(item.word) + '"' +
      (learned ? " disabled" : "") + '>' +
      (learned ? "✓ En mi colección" : "＋ Añadir a mis palabras") + '</button></article>';
  }).join("");

  if (filtered.length > visible.length) {
    list.insertAdjacentHTML("beforeend",
      '<button type="button" class="vocab-more-button" data-vocab-action="more">Mostrar más palabras (' +
      (filtered.length - visible.length) + ' restantes)</button>');
  }
}

function renderVocabularyLibrary() {
  return '<section class="vocab-intro"><div><span class="eyebrow">TU BANCO DE PALABRAS</span>' +
    '<h2>Aprende y guarda vocabulario</h2>' +
    '<p>Explora las palabras de las seis unidades A0. Añade las que quieras estudiar y aparecerán en tu repaso personal.</p>' +
    '</div><span class="vocab-intro-icon" aria-hidden="true">🧠</span></section>' +
    '<label class="vocab-search-label" for="vocab-search">Buscar por palabra, traducción o unidad</label>' +
    '<input id="vocab-search" class="vocab-search" type="search" placeholder="Ej. dzień dobry, casa, saludos..." value="' +
    escapeVocabulary(vocabularySearchTerm) + '" autocomplete="off">' +
    '<div id="vocab-library-list" class="vocab-list"></div>';
}

function renderVocabularyReview() {
  const due = getDueVocabulary();

  if (vocabularySessionResult) {
    return '<section class="vocab-review-panel vocab-review-complete">' +
      '<span class="vocab-review-icon">🎉</span><span class="eyebrow">SESIÓN TERMINADA</span>' +
      '<h2>¡Buen trabajo!</h2><p>Has repasado ' + vocabularySessionResult.count + ' ' +
      (vocabularySessionResult.count === 1 ? "palabra" : "palabras") + '.</p>' +
      '<strong class="vocab-xp-result">' + (vocabularySessionResult.awarded ? "+5 XP" : "Repaso completado") +
      '</strong><p>' + (vocabularySessionResult.awarded
        ? "Tu recompensa diaria se ha guardado."
        : "Los 5 XP del repaso diario ya se habían conseguido hoy. Puedes seguir practicando.") + '</p>' +
      '<button type="button" class="vocab-add-button" data-vocab-action="review">Volver al repaso</button>' +
      '<button type="button" class="vocab-secondary-button" data-vocab-action="library">Explorar palabras</button></section>';
  }

  if (vocabularySessionQueue.length) {
    const currentId = vocabularySessionQueue[0];
    const item = getVocabularyCatalog().find(word => word.id === currentId);
    if (!item) {
      vocabularySessionQueue.shift();
      return renderVocabularyReview();
    }

    const total = vocabularySessionReviewed + vocabularySessionQueue.length;
    const percent = total ? Math.round((vocabularySessionReviewed / total) * 100) : 0;

    return '<section class="vocab-review-panel"><div class="vocab-review-topline">' +
      '<span>REPASO ACTIVO</span><strong>' + (vocabularySessionReviewed + 1) + ' de ' + total +
      '</strong></div><div class="vocab-review-progress"><span style="width:' + percent + '%"></span></div>' +
      '<span class="vocab-review-prompt">¿Cómo se dice en polaco?</span><h2 class="vocab-review-meaning">' +
      escapeVocabulary(item.meaning) + '</h2><p class="vocab-review-hint">Intenta recordar la palabra antes de mostrar la respuesta.</p>' +
      (vocabularyAnswerVisible
        ? '<div class="vocab-answer"><h3>' + escapeVocabulary(item.word) +
          '</h3><button type="button" class="polish-audio-button" data-polish-audio="' +
          escapeVocabulary(item.word) + '" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button><p>Pronunciación: <strong>' +
          escapeVocabulary(item.pronunciation) + '</strong></p></div>' +
          '<p class="vocab-grade-label">¿Qué tan fácil fue recordarla?</p>' +
          '<div class="vocab-grade-actions"><button type="button" class="vocab-grade again" data-vocab-action="again">Otra vez</button>' +
          '<button type="button" class="vocab-grade hard" data-vocab-action="hard">Difícil</button>' +
          '<button type="button" class="vocab-grade good" data-vocab-action="good">Bien</button>' +
          '<button type="button" class="vocab-grade easy" data-vocab-action="easy">Fácil</button></div>'
        : '<button type="button" class="vocab-reveal-button" data-vocab-action="reveal">Mostrar respuesta</button>') +
      '</section><p class="vocab-review-note">Las respuestas no restan puntos. El calendario ajusta cuándo volverás a ver cada palabra.</p>';
  }

  if (!due.length) {
    const learned = getLearnedVocabulary().length;
    return '<section class="vocab-review-panel vocab-review-empty"><span class="vocab-review-icon">🌿</span>' +
      '<h2>' + (learned ? "¡Estás al día!" : "Tu repaso comienza aquí") + '</h2><p>' +
      (learned
        ? "No tienes palabras pendientes ahora. Vuelve más tarde o añade nuevas palabras desde la biblioteca."
        : "Todavía no has añadido palabras. Explora el vocabulario A0 y guarda las que quieras practicar.") +
      '</p><button type="button" class="vocab-add-button" data-vocab-action="library">Explorar palabras</button></section>';
  }

  return '<section class="vocab-review-panel"><span class="eyebrow">RECUERDA SIN MIRAR</span>' +
    '<h2>Tu repaso está listo</h2><p>Tienes <strong>' + due.length + '</strong> ' +
    (due.length === 1 ? "palabra pendiente" : "palabras pendientes") + '.</p>' +
    '<p>Verás hasta cinco palabras en una sesión breve. Después, cada una volverá cuando toque según tu respuesta.</p>' +
    '<button type="button" class="vocab-reveal-button" data-vocab-action="start-review">Comenzar repaso →</button></section>';
}

function renderVocabularyModule() {
  const root = document.getElementById("vocabulary-content");
  if (!root) return;

  if (!window.CzeAmigoA0 || !window.CzeAmigoProgress) {
    root.innerHTML = '<div class="empty-state"><span>⚠️</span><h2>No se pudo cargar el vocabulario</h2>' +
      '<p>Vuelve a abrir esta sección. Tu progreso guardado no se ha modificado.</p></div>';
    return;
  }

  const body = vocabularyCurrentTab === "review"
    ? renderVocabularyReview()
    : renderVocabularyLibrary();

  root.innerHTML = renderVocabularyStats() + renderVocabularyTabs() + body;

  if (vocabularyCurrentTab === "library") renderVocabularyLibraryList();
}

function startVocabularyReview() {
  const due = getDueVocabulary();
  vocabularySessionQueue = due.slice(0, VOCABULARY_SESSION_SIZE).map(item => item.id);
  vocabularySessionReviewed = 0;
  vocabularyAnswerVisible = false;
  vocabularySessionResult = null;

  if (!vocabularySessionQueue.length) {
    renderVocabularyModule();
    return;
  }

  vocabularyCurrentTab = "review";
  renderVocabularyModule();
}

function finishVocabularyReview() {
  const count = vocabularySessionReviewed;
  const api = window.CzeAmigoProgress;
  let result = null;

  if (api && typeof api.completeDailyReview === "function") {
    try {
      result = api.completeDailyReview("vocabulary-" + getVocabularyToday(), "vocabulario", 5);
    } catch (error) {
      console.error("No se pudo registrar la recompensa del repaso:", error);
    }
  }

  vocabularySessionQueue = [];
  vocabularyAnswerVisible = false;
  vocabularySessionResult = {
    count,
    awarded: Boolean(result && result.awarded)
  };
  renderVocabularyModule();
}

function gradeVocabularyCard(grade) {
  const id = vocabularySessionQueue[0];
  if (!id) return;

  const state = vocabularyReviewState.cards[id] || {
    step: 0,
    dueDate: getVocabularyToday(),
    reviews: 0,
    lastReviewed: null
  };
  const today = getVocabularyToday();

  if (grade === "again") {
    state.step = 0;
    state.dueDate = today;
  } else if (grade === "hard") {
    state.dueDate = addVocabularyDays(today, 1);
  } else if (grade === "good") {
    state.step = Math.min(VOCABULARY_INTERVALS.length, Math.max(0, Number(state.step) || 0) + 1);
    state.dueDate = addVocabularyDays(today, VOCABULARY_INTERVALS[state.step - 1]);
  } else if (grade === "easy") {
    state.step = Math.min(VOCABULARY_INTERVALS.length, Math.max(0, Number(state.step) || 0) + 2);
    state.dueDate = addVocabularyDays(today, VOCABULARY_INTERVALS[state.step - 1]);
  } else {
    return;
  }

  state.reviews = Math.max(0, Number(state.reviews) || 0) + 1;
  state.lastReviewed = today;
  vocabularyReviewState.cards[id] = state;

  if (!saveVocabularyReviewState()) return;

  vocabularySessionReviewed++;
  vocabularySessionQueue.shift();
  vocabularyAnswerVisible = false;

  if (!vocabularySessionQueue.length) finishVocabularyReview();
  else renderVocabularyModule();
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-vocab-action]");
  if (!button) return;

  const action = button.dataset.vocabAction;

  if (action === "add") {
    const id = button.dataset.wordId;
    const word = button.dataset.word;
    const api = window.CzeAmigoProgress;
    if (!id || !word || !api || typeof api.registerWord !== "function") return;

    const registered = api.registerWord(id, word);
    const snapshot = getVocabularyProgress();
    const alreadyThere = Boolean(snapshot && Array.isArray(snapshot.learnedWords) &&
      snapshot.learnedWords.some(item => item && item.id === id));

    if (registered || alreadyThere) {
      ensureVocabularyReviewCard(id);
      saveVocabularyReviewState();
      renderVocabularyModule();
    }
    return;
  }

  if (action === "library") {
    vocabularyCurrentTab = "library";
    vocabularySessionQueue = [];
    vocabularySessionResult = null;
    renderVocabularyModule();
  } else if (action === "review") {
    vocabularyCurrentTab = "review";
    vocabularySessionQueue = [];
    vocabularySessionResult = null;
    renderVocabularyModule();
  } else if (action === "more") {
    vocabularyVisibleCount += 24;
    renderVocabularyLibraryList();
  } else if (action === "start-review") {
    startVocabularyReview();
  } else if (action === "reveal") {
    vocabularyAnswerVisible = true;
    renderVocabularyModule();
  } else if (action === "again" || action === "hard" ||
             action === "good" || action === "easy") {
    gradeVocabularyCard(action);
  }
});

document.addEventListener("input", event => {
  if (!event.target || event.target.id !== "vocab-search") return;
  vocabularySearchTerm = event.target.value || "";
  vocabularyVisibleCount = 24;
  renderVocabularyLibraryList();
});

window.renderVocabularyModule = renderVocabularyModule;
renderVocabularyModule();


// ==================================================
// 27. CURSO A1 · PRIMERA UNIDAD
// ==================================================

const A1_STORAGE_KEY = "cze-amigo-a1-learning-v1";
const A1_XP = { lesson: 20, evaluation: 25 };

const A1V = (id, word, meaning, pronunciation) => ({ id, word, meaning, pronunciation });
const A1E = (polish, translation, pronunciation) => ({ polish, translation, pronunciation });
const orderA1QuestionOptions = (question, options, correct) => {
  const entries = options.map((value, index) => ({ value, correct: index === correct }));
  const seed = question + "|" + options.join("|");
  let state = Array.from(seed.normalize("NFC")).reduce(
    (hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0,
    2166136261
  );
  for (let i = entries.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [entries[i], entries[j]] = [entries[j], entries[i]];
  }
  return {
    options: entries.map(entry => entry.value),
    correct: entries.findIndex(entry => entry.correct)
  };
};
const A1Q = (question, options, correct, explanation) => {
  const ordered = orderA1QuestionOptions(question, options, correct);
  return { question, options: ordered.options, correct: ordered.correct, explanation };
};
const A1L = (id, title, objective, explanation, vocabulary, examples, questions) => ({
  id, title, objective, explanation, vocabulary, examples, questions
});
const A1U = (id, number, title, description, objective, lessons) => ({
  id,
  number,
  title,
  description,
  objective,
  lessons,
  evaluation: [
    lessons[0].questions[0],
    lessons[0].questions[1],
    lessons[1].questions[0],
    lessons[1].questions[1],
    lessons[2].questions[0],
    lessons[2].questions[1]
  ]
});

const A1_UNITS = [
  A1U(
    "a1-u1", "01",
    "Presentarte y hablar de ti",
    "Aprende a hablar de tu nombre, origen, idiomas, familia, edad y ocupación.",
    "Presentarte con frases completas y compartir información personal sencilla.",
    [
      A1L("a1-u1-l1","Decir quién eres","Presentarte, decir de dónde eres, dónde vives y qué idiomas hablas.",
        "En A1 empezamos a unir las expresiones que ya conoces para construir una presentación breve.\n\n• Mam na imię… = Me llamo…\n• Nazywam się… = Me llamo… / Mi nombre es…\n• Jestem z… = Soy de…\n• Mieszkam w… = Vivo en…\n• Mówię po… = Hablo en…\n\nEn polaco suele omitirse el pronombre ja (yo), porque la forma del verbo ya indica quién habla.",
        [A1V("a1-word-mam-na-imie","Mam na imię","Me llamo","mam na Í-mye"),A1V("a1-word-nazywam-sie","Nazywam się","Me llamo / Mi nombre es","na-Zɨ-vam shye"),A1V("a1-word-jestem-z","Jestem z","Soy de","YES-tem s"),A1V("a1-word-mieszkam-w","Mieszkam w","Vivo en","MYESH-kam f"),A1V("a1-word-mowie-po","Mówię po","Hablo en","MÚ-vye po")],
        [A1E("Mam na imię Anna.","Me llamo Anna.","mam na Í-mye AN-na"),A1E("Jestem z innego kraju.","Soy de otro país.","YES-tem s Í-nɨn KRA-yu"),A1E("Mieszkam w Polsce i mówię po hiszpańsku.","Vivo en Polonia y hablo español.","MYESH-kam f PÓL-she i MÚ-vye po hisz-PÁN-sku")],
        [A1Q("¿Cómo dices «Me llamo Anna»?",["Jestem Anna.","Mam na imię Anna.","Mieszkam Anna."],1,"Mam na imię… es una forma habitual de decir tu nombre."),A1Q("¿Qué significa «Mieszkam w Polsce»?",["Trabajo en Polonia.","Soy de Polonia.","Vivo en Polonia."],2,"Mieszkam significa vivo y w Polsce significa en Polonia."),A1Q("¿Qué expresión significa «Hablo español»?",["Mówię po hiszpańsku.","Jestem z Hiszpanii.","Uczę się polskiego."],0,"Mówię po hiszpańsku significa hablo español.")]),
      A1L("a1-u1-l2","Tu familia y las personas","Hablar de familiares y utilizar posesivos sencillos.",
        "Los sustantivos polacos tienen género gramatical. Por eso el posesivo cambia según el sustantivo:\n\n• mój brat = mi hermano\n• moja mama = mi mamá\n• moje dziecko = mi hijo / mi hija\n\nTambién practicamos mam (tengo) para hablar de familiares. Aprende las expresiones completas y observa el género de cada nombre.",
        [A1V("a1-word-rodzina","rodzina","familia","ro-DZÍ-na"),A1V("a1-word-mama","mama","mamá","MÁ-ma"),A1V("a1-word-tata","tata","papá","TÁ-ta"),A1V("a1-word-corka","córka","hija","TSÚR-ka"),A1V("a1-word-brat","brat","hermano","BRAT"),A1V("a1-word-siostra","siostra","hermana","SHÓ-stra"),A1V("a1-word-moja","moja","mi (femenino)","MÓ-ya")],
        [A1E("To jest moja rodzina.","Esta es mi familia.","to yest MÓ-ya ro-DZÍ-na"),A1E("Mam córkę i brata.","Tengo una hija y un hermano.","mam TSÚR-ke i BRÁ-ta"),A1E("Moja siostra mieszka w Polsce.","Mi hermana vive en Polonia.","MÓ-ya SHÓ-stra MYESH-ka f PÓL-she"),A1E("Moja koleżanka ma na imię Marta.","Mi amiga se llama Marta.","MÓ-ya TSÚR-ka ma na Í-mye AN-na")],
        [A1Q("¿Cómo se dice «mi familia»?",["mój rodzina","moja rodzina","moje rodzina"],1,"Rodzina es femenino; por eso usamos moja."),A1Q("¿Qué significa «córka»?",["madre","hermana","hija"],2,"Córka significa hija."),A1Q("¿Qué significa «Mam brata»?",["Tengo un hermano.","Soy un hermano.","Veo a mi hermano."],0,"Mam es la forma de primera persona del verbo mieć: tener.")]),
      A1L("a1-u1-l3","Edad, profesión y datos personales","Preguntar la edad y hablar de tu ocupación con expresiones sencillas.",
        "Para preguntar la edad decimos Ile masz lat? (¿Cuántos años tienes?). La respuesta habitual es Mam … lat, literalmente «tengo … años».\n\nCon profesiones aparece una forma del instrumental después de być:\n\n• Jestem studentem. = Soy estudiante (masculino).\n• Jestem studentką. = Soy estudiante (femenino).\n\nTambién puedes decir Pracuję jako… (Trabajo como…). Aprende primero las expresiones completas; más adelante ampliaremos las terminaciones de los casos.",
        [A1V("a1-word-ile-masz-lat","Ile masz lat?","¿Cuántos años tienes?","Í-le mash LAT"),A1V("a1-word-mam-lat","Mam ... lat","Tengo ... años","mam ... LAT"),A1V("a1-word-pracuje","Pracuję","Trabajo","pra-TSÚ-ye"),A1V("a1-word-nauczyciel","nauczyciel","profesor / maestro","na-u-CHɨ-chyel"),A1V("a1-word-student","student / studentka","estudiante (masculino / femenino)","stu-DENT / stu-DENT-ka"),A1V("a1-word-jako","jako","como (profesión)","YÁ-ko")],
        [A1E("Ile masz lat? Mam dwadzieścia lat.","¿Cuántos años tienes? Tengo veinte años.","Í-le mash LAT? mam dva-JYESH-cha LAT"),A1E("Jestem studentem. / Jestem studentką.","Soy estudiante (masculino / femenino).","YES-tem stu-DEN-tem / YES-tem stu-DENT-kong"),A1E("Pracuję jako nauczyciel.","Trabajo como profesor.","pra-TSÚ-ye YÁ-ko na-u-CHɨ-chyel")],
        [A1Q("¿Cómo preguntas «¿Cuántos años tienes?»?",["Ile masz lat?","Jak masz na imię?","Gdzie mieszkasz?"],0,"Ile masz lat? es la pregunta habitual para saber la edad."),A1Q("¿Qué significa «Mam dwadzieścia lat»?",["Tengo veinte años.","Vivo veinte años.","Trabajo veinte días."],0,"En polaco se utiliza el verbo tener para expresar la edad."),A1Q("¿Qué forma completa «Jestem…» para un hombre que dice que es estudiante?",["studentką","studentem","studenta"],1,"Después de Jestem, studentem es la forma masculina del instrumental.")])
    ]
  ),
  A1U(
    "a1-u2","02","Mi día a día y el trabajo",
    "Habla de tus rutinas, los días de la semana, los horarios y las tareas del trabajo.",
    "Describir un día habitual, entender horarios y comunicarte con compañeros.",
    [
      A1L("a1-u2-l1","Mi rutina diaria","Contar qué haces por la mañana, durante el día y por la noche.",
        "Para describir una rutina utilizamos verbos en presente y expresiones de tiempo:\n\n• rano = por la mañana\n• wieczorem = por la noche\n• wstaję = me levanto\n• jem śniadanie = desayuno\n• odpoczywam = descanso\n\nEn primera persona, muchas formas terminan en -ę o -am. El pronombre ja normalmente no hace falta: Rano wstaję… (Por la mañana me levanto…).",
        [A1V("a1-u2-rano","rano","por la mañana","RÁ-no"),A1V("a1-u2-wstaje","wstaję","me levanto","FSTÁ-ye"),A1V("a1-u2-sniadanie","śniadanie","desayuno","shnya-DÁ-nye"),A1V("a1-u2-jem","jem","como","YEM"),A1V("a1-u2-wieczorem","wieczorem","por la noche","vye-CHÓ-rem"),A1V("a1-u2-odpoczywam","odpoczywam","descanso","ot-po-CHɨ-VAM")],
        [A1E("Rano wstaję o siódmej.","Por la mañana me levanto a las siete.","RÁ-no FSTÁ-ye o SHÚD-mey"),A1E("Jem śniadanie o ósmej.","Desayuno a las ocho.","YEM shnya-DÁ-nye o ÚS-mey"),A1E("Wieczorem odpoczywam.","Por la noche descanso.","vye-CHÓ-rem ot-po-CHɨ-VAM")],
        [A1Q("¿Qué significa «rano»?",["por la mañana","por la noche","mañana (día siguiente)"],0,"Rano significa por la mañana."),A1Q("¿Cómo dices «me levanto»?",["jem","wstaję","odpoczywam"],1,"Wstaję es la primera persona de wstawać: levantarse."),A1Q("¿Qué significa «Jem śniadanie»?",["Preparo la cena.","Desayuno.","Voy al trabajo."],1,"Jem es como y śniadanie es desayuno.")]),
      A1L("a1-u2-l2","Los días y los meses del año","Nombrar los siete días, los doce meses y hablar de fechas sencillas.",
        "Los días y los meses se escriben con minúscula en polaco.\n\nDÍAS DE LA SEMANA:\n• poniedziałek = lunes\n• wtorek = martes\n• środa = miércoles\n• czwartek = jueves\n• piątek = viernes\n• sobota = sábado\n• niedziela = domingo\n\nMESES DEL AÑO:\n• styczeń = enero · luty = febrero · marzec = marzo\n• kwiecień = abril · maj = mayo · czerwiec = junio\n• lipiec = julio · sierpień = agosto · wrzesień = septiembre\n• październik = octubre · listopad = noviembre · grudzień = diciembre\n\nPara situar una actividad en un día usamos w: w poniedziałek (el lunes), w sobotę (el sábado), w niedzielę (el domingo).\n\n• Dzisiaj jest środa. = Hoy es miércoles.\n• Mój urlop jest w lipcu. = Mis vacaciones son en julio.\n• Moje urodziny są w maju. = Mi cumpleaños es en mayo.\n\nRecuerda: los días y los meses no llevan mayúscula inicial, salvo al comienzo de una frase.",
        [A1V("a1-u2-poniedzialek","poniedziałek","lunes","po-nye-DZYA-wek"),A1V("a1-u2-wtorek","wtorek","martes","FTÓ-rek"),A1V("a1-u2-sroda","środa","miércoles","SHRÓ-da"),A1V("a1-u2-czwartek","czwartek","jueves","CHVÁR-tek"),A1V("a1-u2-piatek","piątek","viernes","PYÓN-tek"),A1V("a1-u2-sobota","sobota","sábado","so-BÓ-ta"),A1V("a1-u2-niedziela","niedziela","domingo","nye-DZYE-la"),A1V("a1-u2-styczen","styczeń","enero","STɨ-chen"),A1V("a1-u2-luty","luty","febrero","LÚ-tɨ"),A1V("a1-u2-marzec","marzec","marzo","MÁ-zhets"),A1V("a1-u2-kwiecien","kwiecień","abril","KVYE-chen"),A1V("a1-u2-maj","maj","mayo","MAY"),A1V("a1-u2-czerwiec","czerwiec","junio","CHÉR-vyets"),A1V("a1-u2-lipiec","lipiec","julio","LÍ-pyets"),A1V("a1-u2-sierpien","sierpień","agosto","SHER-pyen"),A1V("a1-u2-wrzesien","wrzesień","septiembre","VZHE-shyen"),A1V("a1-u2-pazdziernik","październik","octubre","pazh-DZHER-nik"),A1V("a1-u2-listopad","listopad","noviembre","lis-TÓ-pad"),A1V("a1-u2-grudzien","grudzień","diciembre","GRÚ-dzyen")],
        [A1E("Dzisiaj jest środa.","Hoy es miércoles.","DZÍ-shay yest SHRÓ-da"),A1E("W poniedziałek pracuję.","El lunes trabajo.","f po-nye-DZYA-wek pra-TSÚ-ye"),A1E("Moje urodziny są w maju.","Mi cumpleaños es en mayo.","MÓ-ye u-ro-DZÍ-nɨ song f MÁ-yu"),A1E("Mój urlop jest w lipcu.","Mis vacaciones son en julio.","muy ÚR-lop yest f LÍP-tsu")],
        [A1Q("¿Qué día significa «środa»?",["lunes","miércoles","viernes"],1,"Środa significa miércoles."),A1Q("¿Qué mes significa «październik»?",["octubre","agosto","diciembre"],0,"Październik significa octubre."),A1Q("¿Cómo dices «Mi cumpleaños es en mayo»?",["Moje urodziny są w maju.","Moje urodziny są w lipcu.","Dzisiaj jest środa."],0,"W maju significa en mayo.")]),
      A1L("a1-u2-l3","Decir la hora y hablar de tus turnos","Preguntar la hora, indicar a qué hora haces algo y describir tu horario de trabajo.",
        "Para preguntar la hora usamos: Która jest godzina? (¿Qué hora es?).\n\nEn punto, las formas más útiles para empezar son:\n• Jest pierwsza. = Es la una.\n• Jest druga. = Son las dos.\n• Jest trzecia. = Son las tres.\n• Jest czwarta. = Son las cuatro.\n• Jest piąta. = Son las cinco.\n• Jest szósta. = Son las seis.\n• Jest siódma. = Son las siete.\n• Jest ósma. = Son las ocho.\n• Jest dziewiąta. = Son las nueve.\n• Jest dziesiąta. = Son las diez.\n• Jest jedenasta. = Son las once.\n• Jest dwunasta. = Son las doce.\n\nPara decir a qué hora ocurre algo usamos o + la forma correspondiente: o siódmej (a las siete), o ósmej (a las ocho), o dwunastej (a las doce).\n\n• O której zaczynasz pracę? = ¿A qué hora empiezas a trabajar?\n• Zaczynam o siódmej. = Empiezo a las siete.\n• Moja zmiana zaczyna się o dwunastej. = Mi turno empieza a las doce.\n• Pracuję na drugiej zmianie. = Trabajo en el segundo turno.\n\nEn esta primera aproximación practica las horas en punto y las expresiones o której / o…; más adelante podrás estudiar los minutos y otras formas de decir la hora.",
        [A1V("a1-u2-godzina","godzina","hora","go-DZÍ-na"),A1V("a1-u2-ktora-godzina","Która jest godzina?","¿Qué hora es?","KTÚ-ra yest go-DZÍ-na"),A1V("a1-u2-pierwsza","pierwsza","la una / primera","PYÉR-fsha"),A1V("a1-u2-druga","druga","las dos / segunda","DRÚ-ga"),A1V("a1-u2-trzecia","trzecia","las tres / tercera","TRZÉ-chya"),A1V("a1-u2-czwarta","czwarta","las cuatro / cuarta","CHFVÁR-ta"),A1V("a1-u2-piata","piąta","las cinco / quinta","PYÓN-ta"),A1V("a1-u2-siodma","siódma","las siete / séptima","SHÚD-ma"),A1V("a1-u2-osma","ósma","las ocho / octava","ÚS-ma"),A1V("a1-u2-o-siodmej","o siódmej","a las siete","o SHÚD-mey"),A1V("a1-u2-o-osmej","o ósmej","a las ocho","o ÚS-mey"),A1V("a1-u2-o-dwunastej","o dwunastej","a las doce","o dvu-NÁS-tey"),A1V("a1-u2-zmiana","zmiana","turno","ZMYÁ-na"),A1V("a1-u2-praca","praca","trabajo","PRÁ-tsa")],
        [A1E("Która jest godzina? Jest siódma.","¿Qué hora es? Son las siete.","KTÚ-ra yest go-DZÍ-na? yest SHÚD-ma"),A1E("O której zaczynasz pracę?","¿A qué hora empiezas a trabajar?","o KTÚ-rey za-CHɨ-nash PRÁ-tse"),A1E("Zaczynam o ósmej.","Empiezo a las ocho.","za-CHɨ-nam o ÚS-mey"),A1E("Moja zmiana zaczyna się o dwunastej.","Mi turno empieza a las doce.","MÓ-ya ZMYÁ-na za-CHɨ-na shye o dvu-NÁS-tey"),A1E("Pracuję na drugiej zmianie.","Trabajo en el segundo turno.","pra-TSÚ-ye na DRÚ-ghey ZMYÁ-nye")],
        [A1Q("¿Cómo preguntas «¿Qué hora es?»?",["Która jest godzina?","Który jest dzień?","Ile masz lat?"],0,"Która jest godzina? es la pregunta habitual para saber la hora."),A1Q("¿Qué significa «o ósmej»?",["a las ocho","a las diez","a las doce"],0,"O ósmej significa a las ocho."),A1Q("¿Cómo dices «Empiezo a las siete»?",["Zaczynam o siódmej.","Jest siódma.","Pracuję na drugiej zmianie."],0,"Zaczynam o siódmej significa empiezo a las siete.")])
    ]
  ),
  A1U(
    "a1-u3","03","Comer, pedir y comprar",
    "Aprende alimentos, pedidos en cafeterías, precios y cantidades.",
    "Pedir comida y bebida con cortesía y resolver compras sencillas.",
    [
      A1L("a1-u3-l1","Alimentos y bebidas","Reconocer alimentos básicos y pedir algo para comer o beber.",
        "En los pedidos aparece con frecuencia el acusativo: la forma que usamos para el objeto directo.\n\n• woda → wodę: Poproszę wodę. (Quisiera agua.)\n• kawa → kawę: Poproszę kawę. (Quisiera café.)\n• chleb permanece chleb: Poproszę chleb.\n\nNo hace falta memorizar todas las terminaciones de una vez. Aprende primero las combinaciones frecuentes y escucha cómo cambian.",
        [A1V("a1-u3-chleb","chleb","pan","JLEP"),A1V("a1-u3-ser","ser","queso","SER"),A1V("a1-u3-jajko","jajko","huevo","YÁY-ko"),A1V("a1-u3-jablko","jabłko","manzana","YÁP-uko"),A1V("a1-u3-woda","woda","agua","VÓ-da"),A1V("a1-u3-mleko","mleko","leche","MLE-ko"),A1V("a1-u3-zupa","zupa","sopa","ZÚ-pa")],
        [A1E("Jem chleb i ser.","Como pan y queso.","YEM JLEP i SER"),A1E("Poproszę wodę.","Quisiera agua, por favor.","po-PRÓ-she VÓ-de"),A1E("Lubię jabłka.","Me gustan las manzanas.","LÚ-bye YÁP-uka"),A1E("Marta lubi jabłka.","A Marta le gustan las manzanas.","AN-na LÚ-bi YÁP-uka")],
        [A1Q("¿Qué significa «jajko»?",["queso","huevo","pan"],1,"Jajko significa huevo."),A1Q("¿Cómo pides agua?",["Poproszę wodę.","Poproszę woda.","Mam woda."],0,"En esta expresión, woda cambia a wodę."),A1Q("¿Qué significa «Jem chleb i ser»?",["Bebo agua y leche.","Como pan y queso.","Compro pan y huevos."],1,"Jem significa como; chleb es pan e ser es queso.")]),
      A1L("a1-u3-l2","Pedir en una cafetería","Pedir bebidas, consultar el menú y solicitar la cuenta.",
        "Para pedir con educación puedes usar Poproszę… (Quisiera…). También puedes preguntar Czy mogę prosić…? (¿Me puede dar…?).\n\n• Poproszę kawę z mlekiem. = Un café con leche, por favor.\n• Czy mogę prosić menu? = ¿Me puede dar el menú?\n• Poproszę rachunek. = La cuenta, por favor.\n\nObserva que kawa pasa a kawę cuando la pedimos. Aprende las frases como bloques útiles para una conversación.",
        [A1V("a1-u3-kawa","kawa","café","KÁ-va"),A1V("a1-u3-herbata","herbata","té","jer-BÁ-ta"),A1V("a1-u3-sok","sok","zumo","SOK"),A1V("a1-u3-menu","menu","menú","ME-nu"),A1V("a1-u3-rachunek","rachunek","cuenta","ra-JÚ-nek"),A1V("a1-u3-stolik","stolik","mesa pequeña / mesa de café","STÓ-lik"),A1V("a1-u3-poprosze","Poproszę","Quisiera / por favor","po-PRÓ-she")],
        [A1E("Poproszę kawę z mlekiem.","Un café con leche, por favor.","po-PRÓ-she KÁ-ve s MLE-kyem"),A1E("Czy mogę prosić menu?","¿Me puede dar el menú?","CHɨ MÓ-ge PRÓ-shich ME-nu"),A1E("Poproszę rachunek.","La cuenta, por favor.","po-PRÓ-she ra-JÚ-nek")],
        [A1Q("¿Qué significa «rachunek» en una cafetería?",["menú","cuenta","mesa"],1,"Rachunek es la cuenta."),A1Q("¿Cómo pides un café con leche?",["Poproszę kawę z mlekiem.","Poproszę mleko kawę.","Jestem kawę."],0,"Kawę es la forma usada al pedir café."),A1Q("¿Qué significa «Czy mogę prosić menu?»",["¿Puedo pagar con tarjeta?","¿Me puede dar el menú?","¿Dónde está la mesa?"],1,"Czy mogę prosić…? es una petición cortés.")]),
      A1L("a1-u3-l3","Precios y cantidades","Preguntar cuánto cuesta algo y comprar cantidades sencillas.",
        "Para preguntar el precio usamos Ile kosztuje…? (¿Cuánto cuesta…?). Para cantidades puedes memorizar expresiones frecuentes:\n\n• kilogram = kilogramo\n• pół kilo = medio kilo\n• Poproszę pół kilo sera. = Medio kilo de queso, por favor.\n• Czy mogę zapłacić kartą? = ¿Puedo pagar con tarjeta?\n\nEn las preguntas de precio algunas palabras cambian de forma, por ejemplo jabłka en kilogram jabłek. Aprende la frase completa antes de estudiar la regla con más detalle.",
        [A1V("a1-u3-sklep","sklep","tienda","SKLEP"),A1V("a1-u3-ile-kosztuje","Ile kosztuje?","¿Cuánto cuesta?","Í-le kosh-TÚ-ye"),A1V("a1-u3-kilogram","kilogram","kilogramo","KÍ-lo-gram"),A1V("a1-u3-pol-kilo","pół kilo","medio kilo","PÚU KÍ-lo"),A1V("a1-u3-drogi","drogi","caro","DRÓ-gui"),A1V("a1-u3-tani","tani","barato","TÁ-ni"),A1V("a1-u3-karta","karta","tarjeta","KÁR-ta")],
        [A1E("Ile kosztuje kilogram jabłek?","¿Cuánto cuesta un kilo de manzanas?","Í-le kosh-TÚ-ye KÍ-lo-gram YÁP-uek"),A1E("Poproszę pół kilo sera.","Medio kilo de queso, por favor.","po-PRÓ-she PÚU KÍ-lo SÉ-ra"),A1E("Czy mogę zapłacić kartą?","¿Puedo pagar con tarjeta?","CHɨ MÓ-ge za-PUÁ-chich KÁR-tong")],
        [A1Q("¿Cómo preguntas «¿Cuánto cuesta?»?",["Ile kosztuje?","Gdzie mieszkasz?","Co robisz?"],0,"Ile kosztuje? sirve para preguntar el precio."),A1Q("¿Qué significa «pół kilo»?",["un kilo","medio kilo","dos kilos"],1,"Pół significa medio."),A1Q("¿Cómo preguntas si puedes pagar con tarjeta?",["Czy mogę zapłacić kartą?","Czy mogę kawę?","Ile masz lat?"],0,"Zapłacić significa pagar y kartą es con tarjeta.")])
    ]
  ),
  A1U(
    "a1-u4","04","Mi casa y las descripciones",
    "Describe tu vivienda, las habitaciones, los objetos y sus características.",
    "Hablar de dónde vives, describir espacios y localizar objetos.",
    [
      A1L("a1-u4-l1","Las habitaciones de la casa","Nombrar las habitaciones y describir dónde está cada espacio.",
        "Para hablar de una vivienda usamos dom (casa) o mieszkanie (apartamento). Con w (en) el nombre puede cambiar: w kuchni (en la cocina), w łazience (en el baño), w pokoju (en la habitación).\n\n• To jest mój pokój. = Esta es mi habitación.\n• Mieszkam w małym mieszkaniu. = Vivo en un apartamento pequeño.\n\nPor ahora aprende las expresiones completas con w; más adelante estudiaremos el caso locativo.",
        [A1V("a1-u4-dom","dom","casa","DOM"),A1V("a1-u4-mieszkanie","mieszkanie","apartamento","myesh-KÁ-nye"),A1V("a1-u4-pokoj","pokój","habitación","PÚ-kuy"),A1V("a1-u4-kuchnia","kuchnia","cocina","KÚJ-nya"),A1V("a1-u4-lazienka","łazienka","baño","ua-ZYEN-ka"),A1V("a1-u4-sypialnia","sypialnia","dormitorio","sɨ-PYÁL-nya"),A1V("a1-u4-salon","salon","salón","SÁ-lon")],
        [A1E("To jest mój pokój.","Esta es mi habitación.","to yest muy PÓ-kuy"),A1E("Mieszkam w małym mieszkaniu.","Vivo en un apartamento pequeño.","MYESH-kam f MÁ-uɨm myesh-KÁ-nyu"),A1E("Kuchnia jest w domu.","La cocina está en la casa.","KÚJ-nya yest f DÓ-mu")],
        [A1Q("¿Qué significa «kuchnia»?",["cocina","habitación","baño"],0,"Kuchnia significa cocina."),A1Q("¿Cómo dices «Vivo en un apartamento»?",["Mieszkam w mieszkaniu.","Jem w mieszkaniu.","Pracuję w mieszkaniu."],0,"Mieszkam w mieszkaniu significa vivo en un apartamento."),A1Q("¿Qué significa «łazienka»?",["salón","baño","dormitorio"],1,"Łazienka significa baño.")]),
      A1L("a1-u4-l2","Muebles y objetos","Nombrar muebles y decir dónde están los objetos.",
        "En casa utilizamos palabras como stół (mesa), krzesło (silla) y łóżko (cama). Para decir dónde está algo puedes usar:\n\n• na stole = sobre la mesa\n• przy stole = junto a la mesa\n• w sypialni = en el dormitorio\n\nEstas expresiones aparecen con el locativo después de ciertas preposiciones. Aprende primero cada combinación en una frase.",
        [A1V("a1-u4-stol","stół","mesa","STÚU"),A1V("a1-u4-krzeslo","krzesło","silla","KSHÉ-suo"),A1V("a1-u4-lozko","łóżko","cama","UÚSH-ko"),A1V("a1-u4-sofa","sofa","sofá","SÓ-fa"),A1V("a1-u4-szafa","szafa","armario","SHÁ-fa"),A1V("a1-u4-okno","okno","ventana","ÓK-no"),A1V("a1-u4-drzwi","drzwi","puerta","DZHVI")],
        [A1E("Książka jest na stole.","El libro está sobre la mesa.","KSHONSH-ka yest na STÓ-le"),A1E("Krzesło stoi przy stole.","La silla está junto a la mesa.","KSHÉ-suo STO-i PSHɨ STÓ-le"),A1E("Łóżko jest w sypialni.","La cama está en el dormitorio.","UÚSH-ko yest f sɨ-PYÁL-nyi")],
        [A1Q("¿Qué significa «okno»?",["puerta","ventana","armario"],1,"Okno significa ventana."),A1Q("¿Cómo dices «sobre la mesa»?",["na stole","w łazience","przy łóżku"],0,"Na stole significa sobre la mesa."),A1Q("¿Qué significa «łóżko»?",["cama","silla","mesa"],0,"Łóżko significa cama.")]),
      A1L("a1-u4-l3","Colores y descripciones","Describir el tamaño, el aspecto y el estado de objetos y habitaciones.",
        "Los adjetivos cambian para concordar con el género del sustantivo:\n\n• mały pokój = habitación pequeña (masculino)\n• duża kuchnia = cocina grande (femenino)\n• nowe mieszkanie = apartamento nuevo (neutro)\n\nObserva cómo cambia mały / duża / nowe. En esta lección aprenderás a reconocer esas formas dentro de frases útiles.",
        [A1V("a1-u4-duzy","duży","grande (masculino)","DÚ-zhɨ"),A1V("a1-u4-maly","mały","pequeño (masculino)","MÁ-uɨ"),A1V("a1-u4-nowy","nowy","nuevo (masculino)","NÓ-vɨ"),A1V("a1-u4-stary","stary","viejo (masculino)","STÁ-rɨ"),A1V("a1-u4-bialy","biały","blanco (masculino)","BYÁ-uɨ"),A1V("a1-u4-czarny","czarny","negro (masculino)","CHÁR-nɨ"),A1V("a1-u4-ladny","ładny","bonito","UÁD-nɨ")],
        [A1E("Mam mały pokój.","Tengo una habitación pequeña.","mam MÁ-uɨ PÓ-kuy"),A1E("Kuchnia jest duża.","La cocina es grande.","KÚJ-nya yest DÚ-zha"),A1E("To jest nowe mieszkanie.","Este es un apartamento nuevo.","to yest NÓ-ve myesh-KÁ-nye")],
        [A1Q("¿Qué forma acompaña a «kuchnia»?",["duży","duża","duże"],1,"Kuchnia es femenino; usamos duża."),A1Q("¿Qué significa «nowy»?",["nuevo","viejo","pequeño"],0,"Nowy significa nuevo."),A1Q("¿Cómo dices «Este es un apartamento nuevo»?",["To jest nowe mieszkanie.","To jest nowy kuchnia.","To jest nowa pokój."],0,"Mieszkanie es neutro y utiliza nowe.")])
    ]
  ),
  A1U(
    "a1-u5","05","La ciudad y el transporte",
    "Pregunta por lugares, utiliza el transporte público y pide indicaciones.",
    "Moverte por la ciudad y resolver desplazamientos sencillos.",
    [
      A1L("a1-u5-l1","Lugares de la ciudad","Identificar servicios y preguntar dónde se encuentran.",
        "Para preguntar por un lugar puedes usar Gdzie jest…? (¿Dónde está…?).\n\n• apteka = farmacia\n• dworzec = estación\n• przystanek = parada\n• poczta = oficina de correos\n\nPara indicar una ubicación puedes aprender frases completas como Dworzec jest blisko (La estación está cerca) o Sklep jest obok (La tienda está al lado).",
        [A1V("a1-u5-apteka","apteka","farmacia","ap-TÉ-ka"),A1V("a1-u5-dworzec","dworzec","estación","DVÓ-zhets"),A1V("a1-u5-przystanek","przystanek","parada","PSHɨ-STÁ-nek"),A1V("a1-u5-poczta","poczta","oficina de correos","PÓCH-ta"),A1V("a1-u5-szpital","szpital","hospital","SHPI-tal"),A1V("a1-u5-centrum","centrum","centro","TSÉN-trum"),A1V("a1-u5-blisko","blisko","cerca","BLÍS-ko")],
        [A1E("Gdzie jest apteka?","¿Dónde está la farmacia?","GDYE yest ap-TÉ-ka"),A1E("Dworzec jest blisko.","La estación está cerca.","DVÓ-zhets yest BLÍS-ko"),A1E("Gdzie jest centrum?","¿Dónde está el centro?","GDYE yest TSÉN-trum")],
        [A1Q("¿Qué significa «apteka»?",["farmacia","estación","hospital"],0,"Apteka significa farmacia."),A1Q("¿Cómo preguntas «¿Dónde está la estación?»?",["Gdzie jest dworzec?","Ile kosztuje dworzec?","Kiedy jest dworzec?"],0,"Gdzie jest…? pregunta dónde se encuentra un lugar."),A1Q("¿Qué significa «blisko»?",["lejos","cerca","a la derecha"],1,"Blisko significa cerca.")]),
      A1L("a1-u5-l2","Autobús, tranvía y tren","Hablar de billetes, andenes y desplazamientos.",
        "Para hablar de desplazamientos puedes usar jadę (voy en un vehículo) y pociąg odjeżdża (el tren sale).\n\n• autobus = autobús\n• tramwaj = tranvía\n• pociąg = tren\n• bilet = billete\n• peron = andén\n• rozkład jazdy = horario\n\nEjemplo: Jadę autobusem do centrum. (Voy en autobús al centro). Autobusem es una forma instrumental que aparece después de jadę.",
        [A1V("a1-u5-autobus","autobus","autobús","ÁU-to-bus"),A1V("a1-u5-tramwaj","tramwaj","tranvía","TRÁM-vay"),A1V("a1-u5-pociag","pociąg","tren","PÓ-chong"),A1V("a1-u5-bilet","bilet","billete","BÍ-let"),A1V("a1-u5-peron","peron","andén","PÉ-ron"),A1V("a1-u5-rozklad","rozkład jazdy","horario de transporte","RÓZ-kwat YÁS-dɨ"),A1V("a1-u5-jade","jadę","voy (en transporte)","YÁ-de")],
        [A1E("Jadę autobusem do centrum.","Voy en autobús al centro.","YÁ-de áu-to-BÚ-sem do TSÉN-trum"),A1E("Pociąg odjeżdża o ósmej.","El tren sale a las ocho.","PÓ-chong od-YÉZH-dzha o ÚS-mey"),A1E("Na którym peronie?","¿En qué andén?","na KTÚ-rɨm PÉ-ro-nye")],
        [A1Q("¿Qué significa «pociąg»?",["tranvía","tren","autobús"],1,"Pociąg significa tren."),A1Q("¿Cómo dices «Voy en autobús al centro»?",["Jadę autobusem do centrum.","Idę pociągiem do domu.","Mam autobus centrum."],0,"Jadę autobusem expresa que vas en autobús."),A1Q("¿Qué significa «peron»?",["billete","horario","andén"],2,"Peron significa andén.")]),
      A1L("a1-u5-l3","Pedir y entender indicaciones","Comprender instrucciones sencillas para llegar a un lugar.",
        "Cuando alguien te explica cómo llegar, puedes escuchar estas expresiones:\n\n• prosto = recto\n• w lewo = a la izquierda\n• w prawo = a la derecha\n• skręcić = girar\n• iść = ir caminando\n\nLa fórmula Proszę iść… es una indicación cortés: «Por favor, vaya…». Proszę skręcić w lewo significa «Gire a la izquierda, por favor».",
        [A1V("a1-u5-prosto","prosto","recto","PRÓS-to"),A1V("a1-u5-lewo","w lewo","a la izquierda","f LÉ-vo"),A1V("a1-u5-prawo","w prawo","a la derecha","f PRÁ-vo"),A1V("a1-u5-skrecic","skręcić","girar","SKRÉ-chich"),A1V("a1-u5-isc","iść","ir caminando","ISHCH"),A1V("a1-u5-daleko","daleko","lejos","da-LÉ-ko"),A1V("a1-u5-obok","obok","al lado de","Ó-bok")],
        [A1E("Proszę iść prosto.","Siga recto, por favor.","PRÓ-she ishch PRÓS-to"),A1E("Proszę skręcić w lewo.","Gire a la izquierda, por favor.","PRÓ-she SKRÉ-chich f LÉ-vo"),A1E("Czy to daleko?","¿Está lejos?","CHɨ to da-LÉ-ko")],
        [A1Q("¿Qué significa «w prawo»?",["a la izquierda","a la derecha","recto"],1,"W prawo significa a la derecha."),A1Q("¿Cómo dices «Siga recto, por favor»?",["Proszę iść prosto.","Proszę iść w lewo.","Proszę jechać daleko."],0,"Proszę iść prosto es una indicación cortés."),A1Q("¿Qué significa «Czy to daleko?»",["¿Está cerca?","¿Está lejos?","¿Dónde está?"],1,"Daleko significa lejos.")])
    ]
  ),
  A1U(
    "a1-u6","06","Tiempo libre y planes",
    "Habla de aficiones, expresa gustos, acepta invitaciones y cuenta tus planes.",
    "Participar en conversaciones sencillas sobre el tiempo libre y organizar actividades.",
    [
      A1L("a1-u6-l1","Aficiones y gustos","Decir qué te gusta hacer en tu tiempo libre.",
        "Para expresar gustos usamos lubię + infinitivo:\n\n• Lubię czytać. = Me gusta leer.\n• Lubię słuchać muzyki. = Me gusta escuchar música.\n• Lubię gotować. = Me gusta cocinar.\n\nEl verbo que sigue a lubię suele aparecer en infinitivo. Aprende la estructura como una unidad para hablar de tus aficiones.",
        [A1V("a1-u6-lubie","lubię","me gusta","LÚ-bye"),A1V("a1-u6-czytac","czytać","leer","CHɨ-tach"),A1V("a1-u6-sluchac","słuchać muzyki","escuchar música","SUÚ-jach MÚ-zɨ-ki"),A1V("a1-u6-ogladac","oglądać","ver / mirar","o-GLÓN-dach"),A1V("a1-u6-gotowac","gotować","cocinar","go-to-VACH"),A1V("a1-u6-spacer","spacer","paseo","SPÁ-tser"),A1V("a1-u6-sport","sport","deporte","SPORT")],
        [A1E("Lubię czytać książki.","Me gusta leer libros.","LÚ-bye CHɨ-tach KSHONSH-ki"),A1E("Marta lubi czytać.","A Anna le gusta leer.","AN-na LÚ-bi CHɨ-tach"),A1E("Lubię słuchać muzyki.","Me gusta escuchar música.","LÚ-bye SUÚ-jach MÚ-zɨ-ki"),A1E("W weekend gotuję.","El fin de semana cocino.","f VÍ-kent go-TÚ-ye")],
        [A1Q("¿Qué significa «lubię»?",["me gusta","trabajo","escucho"],0,"Lubię expresa que algo te gusta."),A1Q("¿Cómo dices «Me gusta leer»?",["Lubię czytać.","Czytam lubię.","Jestem czytać."],0,"Después de lubię usamos el infinitivo czytać."),A1Q("¿Qué significa «spacer»?",["trabajo","paseo","deporte"],1,"Spacer significa paseo.")]),
      A1L("a1-u6-l2","Invitar y quedar","Proponer actividades, preguntar si alguien tiene tiempo y responder a una invitación.",
        "Para organizar un plan puedes preguntar:\n\n• Czy masz czas w sobotę? = ¿Tienes tiempo el sábado?\n• Chcesz iść do kina? = ¿Quieres ir al cine?\n• Chodźmy razem. = Vamos juntos.\n• Tak, chętnie. = Sí, con gusto.\n\nChcesz es una forma de «quieres». Chętnie es una respuesta positiva y natural a una invitación.",
        [A1V("a1-u6-czas","czas","tiempo","CHAS"),A1V("a1-u6-chcesz","chcesz","quieres","JSHCHESH"),A1V("a1-u6-kino","kino","cine","KÍ-no"),A1V("a1-u6-razem","razem","juntos","RÁ-zem"),A1V("a1-u6-chetnie","chętnie","con gusto","JHÉNT-nye"),A1V("a1-u6-chodzmy","chodźmy","vamos","JÓDZH-mɨ"),A1V("a1-u6-spotkanie","spotkanie","encuentro / cita","spot-KÁ-nye")],
        [A1E("Czy masz czas w sobotę?","¿Tienes tiempo el sábado?","CHɨ mash CHAS f so-BÓ-te"),A1E("Chcesz iść do kina?","¿Quieres ir al cine?","JSHCHESH ishch do KÍ-na"),A1E("Tak, chętnie!","¡Sí, con gusto!","TAK JHÉNT-nye")],
        [A1Q("¿Qué significa «Chcesz iść do kina?»",["¿Quieres ir al cine?","¿Dónde está el cine?","¿Te gusta cocinar?"],0,"Chcesz significa quieres e iść do kina es ir al cine."),A1Q("¿Cómo respondes «Sí, con gusto»?",["Nie, dziękuję.","Tak, chętnie.","Nie mam czasu."],1,"Tak, chętnie es una respuesta afirmativa y amable."),A1Q("¿Qué significa «razem»?",["mañana","solo","juntos"],2,"Razem significa juntos.")]),
      A1L("a1-u6-l3","Hablar de planes","Contar qué harás hoy, mañana o durante el fin de semana.",
        "En conversaciones cotidianas el presente también puede expresar un plan futuro cercano cuando aparece una referencia de tiempo:\n\n• Jutro idę do kina. = Mañana voy al cine.\n• Dzisiaj pada deszcz. = Hoy llueve.\n• W weekend spotykam się z przyjaciółmi. = El fin de semana quedo con amigos.\n\nJutro significa mañana y dzisiaj significa hoy. Aprende a combinar estas expresiones con actividades conocidas.",
        [A1V("a1-u6-jutro","jutro","mañana","YÚ-tro"),A1V("a1-u6-dzisiaj","dzisiaj","hoy","DZÍ-shay"),A1V("a1-u6-weekend","w weekend","el fin de semana","f VÍ-kent"),A1V("a1-u6-pogoda","pogoda","tiempo atmosférico","po-GÓ-da"),A1V("a1-u6-deszcz","deszcz","lluvia","DESHCH"),A1V("a1-u6-slonecznie","słonecznie","soleado","suó-NÉCH-nye"),A1V("a1-u6-spotykam","spotykam się","quedo / me encuentro","spo-Tɨ-kam shye")],
        [A1E("Jutro idę do kina.","Mañana voy al cine.","YÚ-tro Í-de do KÍ-na"),A1E("Dzisiaj pada deszcz.","Hoy llueve.","DZÍ-shay PÁ-da DESHCH"),A1E("W weekend spotykam się z przyjaciółmi.","El fin de semana quedo con amigos.","f VÍ-kent spo-Tɨ-kam shye s PSHɨ-ya-CHÚU-mi")],
        [A1Q("¿Qué significa «jutro»?",["ayer","hoy","mañana"],2,"Jutro significa mañana."),A1Q("¿Cómo dices «Hoy llueve»?",["Jutro idę do kina.","Dzisiaj pada deszcz.","W weekend gotuję."],1,"Dzisiaj es hoy y pada deszcz significa llueve."),A1Q("¿Qué significa «W weekend»?",["el fin de semana","por la mañana","el lunes"],0,"W weekend significa el fin de semana.")])
    ]
  )
];

const A1_ROADMAP = [
  { title: "Presentarte y hablar de ti", description: "Nombre, origen, idiomas, familia, edad y ocupación.", status: "Disponible" },
  { title: "Mi día a día y el trabajo", description: "Rutinas, días de la semana, horarios, turnos y tareas.", status: "Disponible" },
  { title: "Comer, pedir y comprar", description: "Alimentos, cafeterías, precios, cantidades y acusativo básico.", status: "Disponible" },
  { title: "Mi casa y las descripciones", description: "Habitaciones, muebles, objetos, colores y adjetivos.", status: "Disponible" },
  { title: "La ciudad y el transporte", description: "Lugares, transporte público, billetes y direcciones.", status: "Disponible" },
  { title: "Tiempo libre y planes", description: "Aficiones, gustos, invitaciones y planes cotidianos.", status: "Disponible" }
];

function createEmptyA1State() {
  return { version: 1, completedLessons: [], completedEvaluations: [], currentUnit: null };
}

function loadA1State() {
  try {
    const raw = localStorage.getItem(A1_STORAGE_KEY);
    if (!raw) return createEmptyA1State();
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return createEmptyA1State();
    return {
      version: 1,
      completedLessons: Array.isArray(saved.completedLessons)
        ? [...new Set(saved.completedLessons.filter(id => typeof id === "string"))]
        : [],
      completedEvaluations: Array.isArray(saved.completedEvaluations)
        ? [...new Set(saved.completedEvaluations.filter(id => typeof id === "string"))]
        : [],
      currentUnit: typeof saved.currentUnit === "string" ? saved.currentUnit : null
    };
  } catch (error) {
    console.error("No se pudo leer el progreso A1:", error);
    return createEmptyA1State();
  }
}

let a1State = loadA1State();
let a1Session = null;
let a1PendingSession = null;
const a1Screen = document.querySelector('[data-screen="curso-a1"]');

function saveA1State() {
  try {
    localStorage.setItem(A1_STORAGE_KEY, JSON.stringify(a1State));
    return true;
  } catch (error) {
    console.error("No se pudo guardar el progreso A1:", error);
    return false;
  }
}

function escapeA1(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function findA1Unit(id) {
  return A1_UNITS.find(unit => unit.id === id) || null;
}

function findA1Lesson(id) {
  for (const unit of A1_UNITS) {
    const lesson = unit.lessons.find(item => item.id === id);
    if (lesson) return { unit, lesson };
  }
  return null;
}

function synchronizeA1Progress() {
  const api = window.CzeAmigoProgress;
  if (!api || typeof api.getSnapshot !== "function") return;

  let snapshot;
  try {
    snapshot = api.getSnapshot();
  } catch (error) {
    console.error("No se pudo sincronizar el progreso A1:", error);
    return;
  }

  if (!snapshot) return;
  let changed = false;

  A1_UNITS.forEach(unit => {
    unit.lessons.forEach(lesson => {
      if (Array.isArray(snapshot.completedLessons) &&
          snapshot.completedLessons.includes(lesson.id) &&
          !a1State.completedLessons.includes(lesson.id)) {
        a1State.completedLessons.push(lesson.id);
        changed = true;
      }
    });

    const evaluationId = unit.id + "-evaluation";
    if (Array.isArray(snapshot.rewardedActivities) &&
        snapshot.rewardedActivities.includes("special-evaluation:" + evaluationId) &&
        !a1State.completedEvaluations.includes(evaluationId)) {
      a1State.completedEvaluations.push(evaluationId);
      changed = true;
    }
  });

  if (changed) saveA1State();
}

function getA1Access() {
  const api = window.CzeAmigoA0;
  let progress = null;
  if (api && typeof api.getProgressSnapshot === "function") {
    try { progress = api.getProgressSnapshot(); } catch (error) {
      console.error("No se pudo consultar el progreso A0:", error);
    }
  }
  return {
    unlocked: true,
    completed: progress ? progress.completedLessonCount : 0,
    total: progress ? progress.totalLessons : 0,
    evaluations: progress ? progress.completedEvaluations : 0,
    totalEvaluations: progress ? progress.totalEvaluations : 0
  };
}

function isA1LessonCompleted(id) {
  return a1State.completedLessons.includes(id);
}

function isA1EvaluationCompleted(unit) {
  return a1State.completedEvaluations.includes(unit.id + "-evaluation");
}

function getA1UnitLessonCount(unit) {
  return unit.lessons.filter(lesson => isA1LessonCompleted(lesson.id)).length;
}

function renderA1Dashboard() {
  if (!a1Screen) return;
  synchronizeA1Progress();

  const totalLessons = A1_UNITS.reduce((sum, unit) => sum + unit.lessons.length, 0);
  const completedLessons = A1_UNITS.reduce((sum, unit) => sum + getA1UnitLessonCount(unit), 0);
  const completedEvaluations = A1_UNITS.filter(isA1EvaluationCompleted).length;
  const completedUnits = A1_UNITS.filter(unit =>
    getA1UnitLessonCount(unit) === unit.lessons.length && isA1EvaluationCompleted(unit)
  ).length;
  const totalUnits = A1_ROADMAP.length;
  const levelPercent = Math.round(completedUnits / totalUnits * 100);
  const lessonPercent = totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0;
  const availableUnits = A1_UNITS.length;
  let capstonePassed = false;
  try { capstonePassed = JSON.parse(localStorage.getItem("cze-amigo-a1-capstone-v1") || "{}").passed === true; } catch (error) {}
  const isLevelComplete = availableUnits === totalUnits && completedUnits === totalUnits && capstonePassed;

  a1Screen.innerHTML =
    '<section class="page-heading"><button class="back-button" data-a1-action="back-courses">← Volver a cursos</button>' +
    '<span class="eyebrow">NIVEL A1 · PRINCIPIANTE</span><h1>Tu polaco empieza a crecer</h1>' +
    '<p>Ya puedes construir una base. Ahora aprenderás a hablar de tu vida y participar en conversaciones sencillas.</p></section>' +
    '<section class="a1-level-overview"><div class="a1-level-overview-heading"><strong>Tu progreso en A1</strong><strong>' + completedUnits + ' de ' + totalUnits + ' unidades · ' + levelPercent + '%</strong></div>' +
    '<div class="a1-level-overview-track" role="progressbar" aria-label="Progreso del nivel A1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + levelPercent + '"><span style="width:' + levelPercent + '%"></span></div></section>' +
    renderA1Roadmap(true) +
    '<section class="a1-progress-panel a1-level-progress"><div class="a1-progress-heading"><strong>Progreso detallado del nivel A1</strong><strong>' + completedUnits + ' de ' + totalUnits + ' unidades · ' + levelPercent + '%</strong></div>' +
    '<div class="progress-bar"><div class="progress-fill" style="width:' + levelPercent + '%"></div></div>' +
    '<p>Contenido disponible: ' + availableUnits + ' de ' + totalUnits + ' unidades. Solo se cuenta una unidad cuando completas todas sus lecciones y superas su evaluación.</p>' +
    '<div class="a1-progress-heading"><strong>Lecciones de las unidades disponibles</strong><strong>' + completedLessons + ' de ' + totalLessons + ' · ' + lessonPercent + '%</strong></div>' +
    '<div class="progress-bar"><div class="progress-fill" style="width:' + lessonPercent + '%"></div></div>' +
    '<p>Evaluaciones superadas: ' + completedEvaluations + ' de ' + availableUnits + ' disponibles.</p>' +
    (isLevelComplete ? '<p class="a1-level-earned">✓ Has completado el nivel A1 en Cześć Amigo.</p>' :
      (completedUnits === totalUnits ? '<p class="a1-level-pending">Has completado las seis unidades. Supera el reto integrador final para conseguir el reconocimiento interno A1.</p>' : '<p class="a1-level-pending">Completa las seis unidades y sus evaluaciones para desbloquear el reto integrador A1.</p>')) +
    '</section>';
}

function renderA1Roadmap(unlocked) {
  let html = '<section class="section-block"><div class="section-heading"><span class="eyebrow">TU RECORRIDO A1</span>' +
    '<h2>Unidades del nivel</h2><p>Seis unidades para pasar de las presentaciones a las conversaciones cotidianas.</p></div>' +
    '<div class="a1-roadmap-grid">';

  A1_ROADMAP.forEach((item, index) => {
    const unitNumber = String(index + 1).padStart(2, "0");
    const unit = A1_UNITS.find(candidate => candidate.number === unitNumber);
    if (unit && unlocked) {
      const done = getA1UnitLessonCount(unit);
      const total = unit.lessons.length;
      html += '<article class="a1-roadmap-card available"><span class="a1-roadmap-number">' + unitNumber + '</span>' +
        '<span class="a1-roadmap-status">DISPONIBLE</span><h3>' + escapeA1(item.title) + '</h3>' +
        '<p>' + escapeA1(item.description) + '</p><p class="a1-roadmap-progress">' + done + ' de ' + total + ' lecciones · ' +
        (isA1EvaluationCompleted(unit) ? "Evaluación superada" : "Evaluación pendiente") + '</p>' +
        '<button type="button" class="primary-button" data-a1-action="open-unit" data-unit="' + unit.id + '">Entrar en la unidad →</button></article>';
    } else {
      html += '<article class="a1-roadmap-card locked"><span class="a1-roadmap-number">' + unitNumber +
        '</span><span class="a1-roadmap-status">EN PREPARACIÓN</span><h3>' + escapeA1(item.title) +
        '</h3><p>' + escapeA1(item.description) + '</p></article>';
    }
  });

  html += '</div></section>';
  return html;
}

function renderA1Unit(unitId) {
  if (!a1Screen) return;
  const unit = findA1Unit(unitId);
  if (!unit) {
    renderA1Dashboard();
    return;
  }

  a1State.currentUnit = unit.id;
  saveA1State();

  const completed = getA1UnitLessonCount(unit);
  const evaluationReady = completed === unit.lessons.length;
  let html =
    '<section class="page-heading"><button class="back-button" data-a1-action="dashboard">← Volver al nivel A1</button>' +
    '<span class="eyebrow">UNIDAD ' + unit.number + ' · A1</span><h1>' + escapeA1(unit.title) + '</h1>' +
    '<p>' + escapeA1(unit.objective) + '</p></section>' +
    '<section class="a1-progress-panel"><strong>' + completed + ' de ' + unit.lessons.length + ' lecciones completadas</strong>' +
    '<div class="progress-bar"><div class="progress-fill" style="width:' +
    Math.round(completed / unit.lessons.length * 100) + '%"></div></div></section>' +
    '<section class="section-block"><div class="section-heading"><h2>Lecciones</h2>' +
    '<p>Estudia el contenido, escucha las expresiones y completa los ejercicios.</p></div><div class="a1-lesson-list">';

  unit.lessons.forEach((lesson, index) => {
    const done = isA1LessonCompleted(lesson.id);
    html += '<article class="a1-lesson-row"><span class="a1-lesson-number">' +
      String(index + 1).padStart(2, "0") + '</span><div class="a1-lesson-copy"><h3>' +
      escapeA1(lesson.title) + '</h3><p>' + escapeA1(lesson.objective) + '</p>' +
      '<span class="a1-status">' + (done ? "✓ Completada" : "Disponible") + '</span></div>' +
      '<button type="button" class="text-button" data-a1-action="open-lesson" data-lesson="' +
      lesson.id + '">' + (done ? "Repasar →" : "Estudiar →") + '</button></article>';
  });

  html += '</div></section><section class="a1-evaluation-panel"><div><span class="eyebrow">EVALUACIÓN DE UNIDAD</span>' +
    '<h2>Comprueba lo aprendido</h2><p>' +
    (evaluationReady ? "Responde seis preguntas. Necesitas al menos cuatro aciertos." :
      "Completa las tres lecciones para desbloquear la evaluación.") + '</p>' +
    (isA1EvaluationCompleted(unit) ? '<span class="a1-status">✓ Evaluación superada</span>' : "") +
    '</div><button type="button" class="primary-button" data-a1-action="start-evaluation" data-unit="' +
    unit.id + '"' + (evaluationReady ? "" : " disabled") + '>' +
    (isA1EvaluationCompleted(unit) ? "Repetir evaluación" : "Comenzar evaluación") + '</button></section>';

  a1Screen.innerHTML = html;
}

function renderA1Lesson(lessonId) {
  if (!a1Screen) return;
  const result = findA1Lesson(lessonId);
  if (!result) {
    renderA1Dashboard();
    return;
  }

  const unit = result.unit;
  const lesson = result.lesson;
  const snapshot = getVocabularyProgress();
  const learned = new Set(snapshot && Array.isArray(snapshot.learnedWords)
    ? snapshot.learnedWords.map(item => item.id) : []);

  let html =
    '<section class="page-heading"><button class="back-button" data-a1-action="open-unit" data-unit="' +
    unit.id + '">← Volver a la unidad</button><span class="eyebrow">A1 · UNIDAD ' +
    unit.number + '</span><h1>' + escapeA1(lesson.title) + '</h1><p>' +
    escapeA1(lesson.objective) + '</p></section>' +
    renderLessonExplanationCards(lesson.explanation, "A1") +
    renderInteractiveVocabularyScene(lesson.vocabulary, "a1-" + lesson.id) +
    renderVocabularyMatchGame(lesson.vocabulary, "a1-match-" + lesson.id) +
    '<section class="section-block"><div class="section-heading"><h2>Vocabulario</h2>' +
    '<p>Escucha cada expresión y añádela a tu colección personal.</p></div><div class="a1-word-grid">';

  lesson.vocabulary.forEach(word => {
    const saved = learned.has(word.id);
    html += '<article class="a1-word-card"><h3 class="polish-language"><em>' + escapeA1(word.word) + '</em></h3><span class="language-label">POLACO</span>' +
      '<div class="word-practice-controls"><button type="button" class="polish-audio-button" data-polish-audio="' +
      escapeA1(word.word) + '" data-require-piper="true" aria-label="Escuchar audio Piper en polaco" title="Audio polaco generado con Piper">▶</button><button type="button" class="word-mic-button" data-practice-pronunciation="' + escapeA1(word.word) + '" data-word-id="' + escapeA1(word.id) + '" aria-label="Practicar pronunciación de ' + escapeA1(word.word) + '" title="Pronuncia esta palabra">🎙️</button></div><p class="pronunciation-feedback" aria-live="polite"></p><p>' + '<span class="spanish-language">' + escapeA1(word.meaning) + '</span></p><span class="language-label">ESPAÑOL</span><p class="pronunciation">Pronunciación: ' + escapeA1(word.pronunciation) + '</p>' +
      '<button type="button" class="text-button" data-a1-action="register-word" data-lesson-id="' + lesson.id + '" data-word-id="' +
      word.id + '" data-word="' + escapeA1(word.word) + '"' + (saved ? " disabled" : "") + '>' +
      (saved ? "✓ En mi colección" : "＋ Añadir a mis palabras") + '</button></article>';
  });

  html += '</div></section><section class="section-block"><div class="section-heading"><h2>Ejemplos</h2>' +
    '<p>Observa cómo se utilizan las expresiones en frases completas.</p></div><div class="a1-example-grid">';

  lesson.examples.forEach(example => {
    html += '<article class="a1-example-card"><h3 class="polish-language"><em>' + escapeA1(example.polish) +
      '</em></h3><span class="language-label">POLACO</span><button type="button" class="polish-audio-button" data-polish-audio="' +
      escapeA1(example.polish) + '" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button><p>' + '<span class="spanish-language">' + escapeA1(example.translation) + '</span></p><span class="language-label">ESPAÑOL</span><p class="pronunciation">Pronunciación: ' + escapeA1(example.pronunciation) + '</p></article>';
  });

  html += '</div></section><section class="a1-evaluation-panel"><div><span class="eyebrow">PRACTICA</span>' +
    '<h2>Comprueba lo aprendido</h2><p>Responde tres preguntas. Necesitas al menos dos aciertos para completar la lección.</p>' +
    '<p>' + (isA1LessonCompleted(lesson.id) ? "Esta lección ya está completada; puedes repetirla sin recibir XP adicionales." :
      "Primera finalización: 20 XP.") + '</p></div><button type="button" class="primary-button" data-a1-action="start-lesson" data-lesson="' +
    lesson.id + '" data-unit="' + unit.id + '">' + (isA1LessonCompleted(lesson.id) ? "Repetir ejercicios →" : "Comenzar ejercicios →") + '</button></section>';

  a1Screen.innerHTML = html;
}

function startA1Session(type, targetId, unitId) {
  const unit = findA1Unit(unitId);
  if (!unit) return;

  let title = unit.title;
  let questions = unit.evaluation;
  let minimum = 4;

  if (type === "lesson") {
    const result = findA1Lesson(targetId);
    if (!result) return;
    title = result.lesson.title;
    questions = result.lesson.questions;
    minimum = 2;
  } else if (getA1UnitLessonCount(unit) !== unit.lessons.length) {
    renderA1Unit(unitId);
    return;
  }

  a1Session = {
    type,
    targetId,
    unitId,
    title,
    questions,
    minimum,
    index: 0,
    firstTryCorrect: 0,
    answered: false,
    lastCorrect: false
  };

  renderA1Question();
}

function renderA1Question() {
  if (!a1Session || !a1Screen) return;
  const session = a1Session;
  const question = session.questions[session.index];
  if (!question) {
    finishA1Session();
    return;
  }

  let html =
    '<section class="page-heading"><button class="back-button" data-a1-action="cancel-session">← Salir de la práctica</button>' +
    '<span class="eyebrow">' + (session.type === "lesson" ? "EJERCICIO DE LECCIÓN" : "EVALUACIÓN A1") +
    '</span><h1>' + escapeA1(session.title) + '</h1></section>' +
    '<section class="a1-question-panel"><div class="a1-question-progress"><strong>Pregunta ' +
    (session.index + 1) + ' de ' + session.questions.length + '</strong><span>' +
    session.firstTryCorrect + ' aciertos</span></div><div class="progress-bar"><div class="progress-fill" style="width:' +
    Math.round(session.index / session.questions.length * 100) + '%"></div></div>' +
    '<h2>' + escapeA1(question.question) + '</h2><div class="a1-answer-options">';

  question.options.forEach((option, index) => {
    let stateClass = "";
    if (session.answered && index === question.correct) stateClass = " correct";
    else if (session.answered && index === session.selectedAnswer) stateClass = " incorrect";

    html += '<button type="button" class="a1-answer-option' + stateClass +
      '" data-a1-action="answer" data-answer="' + index + '"' +
      (session.answered ? " disabled" : "") + '>' + escapeA1(option) + '</button>';
  });

  html += '</div>' + (session.answered
    ? '<div class="a1-feedback ' + (session.lastCorrect ? "correct" : "incorrect") + '"><strong>' +
      (session.lastCorrect ? "¡Correcto!" : "Vamos a aprenderlo.") + '</strong><p>' +
      escapeA1(question.explanation) + '</p><button type="button" class="primary-button" data-a1-action="next-question">' +
      (session.index + 1 === session.questions.length ? "Ver resultado" : "Siguiente pregunta →") + '</button></div>'
    : '<p class="a1-question-hint">Elige la respuesta que consideres correcta.</p>') +
    '</section>';

  a1Screen.innerHTML = html;
}

function answerA1Question(index) {
  if (!a1Session || a1Session.answered) return;
  const question = a1Session.questions[a1Session.index];
  if (!question || !Number.isInteger(index) || index < 0 || index >= question.options.length) return;

  a1Session.selectedAnswer = index;
  a1Session.answered = true;
  a1Session.lastCorrect = index === question.correct;
  const growthWord = findGrowthQuestionWord(question, A1_UNITS);
  if (growthWord) {
    if (a1Session.lastCorrect) window.CzeAmigoGrowth?.recordCorrect?.(growthWord.id);
    else window.CzeAmigoGrowth?.recordMistake?.(growthWord.id, growthWord.word, "exercise");
  }
  if (a1Session.lastCorrect) a1Session.firstTryCorrect++;
  renderA1Question();
}

function nextA1Question() {
  if (!a1Session || !a1Session.answered) return;
  if (a1Session.index + 1 >= a1Session.questions.length) {
    finishA1Session();
    return;
  }

  a1Session.index++;
  a1Session.answered = false;
  a1Session.lastCorrect = false;
  a1Session.selectedAnswer = null;
  renderA1Question();
}

function finishA1Session() {
  if (!a1Session) return;
  const session = a1Session;
  const passed = session.firstTryCorrect >= session.minimum;

  if (!passed) {
    renderA1Result({
      passed: false,
      session,
      total: session.questions.length,
      score: session.firstTryCorrect,
      minimum: session.minimum
    });
    return;
  }

  synchronizeA1Progress();
  const alreadyCompleted = session.type === "lesson"
    ? isA1LessonCompleted(session.targetId)
    : isA1EvaluationCompleted(findA1Unit(session.unitId));

  let rewardResult = { saved: true, awarded: false, amount: 0 };
  if (!alreadyCompleted) {
    const api = window.CzeAmigoProgress;
    if (!api) {
      renderA1SaveError(session);
      return;
    }

    try {
      rewardResult = session.type === "lesson"
        ? api.completeLesson(session.targetId, session.title, A1_XP.lesson)
        : api.completeSpecialEvaluation(session.targetId, session.title, A1_XP.evaluation);

      if (!rewardResult || rewardResult.saved !== true) {
        renderA1SaveError(session);
        return;
      }

      if (session.type === "lesson") {
        if (!a1State.completedLessons.includes(session.targetId)) {
          a1State.completedLessons.push(session.targetId);
        }
      } else if (!a1State.completedEvaluations.includes(session.targetId)) {
        a1State.completedEvaluations.push(session.targetId);
      }

      if (!saveA1State()) {
        renderA1SaveError(session);
        return;
      }
    } catch (error) {
      console.error("No se pudo guardar el resultado A1:", error);
      renderA1SaveError(session);
      return;
    }
  }

  synchronizeA1Progress();
  window.dispatchEvent(new Event("czeamigo:academic-progress"));
  renderA1Result({
    passed: true,
    session,
    total: session.questions.length,
    score: session.firstTryCorrect,
    reward: rewardResult.awarded ? rewardResult.amount : 0,
    alreadyCompleted
  });
}

function renderA1SaveError(session) {
  a1PendingSession = session;
  a1Screen.innerHTML =
    '<section class="a1-result-panel"><span class="a1-result-icon">💾</span><h2>No se pudo guardar el progreso</h2>' +
    '<p>Tu resultado está listo, pero no marcaremos la actividad como completada hasta confirmar que se ha guardado.</p>' +
    '<button type="button" class="primary-button" data-a1-action="retry-save">Intentar guardar de nuevo</button>' +
    '<button type="button" class="text-button" data-a1-action="dashboard">Volver al nivel A1</button></section>';
}

function retryA1Save() {
  const session = a1PendingSession;
  a1PendingSession = null;
  if (!session) {
    renderA1Dashboard();
    return;
  }
  a1Session = session;
  finishA1Session();
}

function renderA1Result(data) {
  const session = data.session;
  if (!data.passed) {
    a1Screen.innerHTML =
      '<section class="a1-result-panel"><span class="a1-result-icon">📘</span><h2>Sigue practicando</h2>' +
      '<p>Has acertado ' + data.score + ' de ' + data.total + ' preguntas.</p>' +
      '<p>Necesitas al menos ' + data.minimum + ' aciertos. No has perdido XP.</p>' +
      '<button type="button" class="primary-button" data-a1-action="retry-session">Volver a intentarlo →</button>' +
      '<button type="button" class="text-button" data-a1-action="open-unit" data-unit="' + session.unitId + '">Volver a la unidad</button></section>';
    return;
  }

  const reward = data.reward > 0
    ? '<strong class="a1-result-xp">+' + data.reward + ' XP</strong>'
    : '<p>' + (data.alreadyCompleted ? "La recompensa de esta actividad ya estaba conseguida." : "Actividad completada.") + '</p>';

  a1Screen.innerHTML =
    '<section class="a1-result-panel"><div class="alex-result-mascot" role="img" aria-label="Álex te felicita"><img src="assets/alex-full-body.webp?v=20261224-alex-celebration-01" alt="Álex, tu compañero"><span>¡Muy bien! ¡Sigue así! 👋</span></div><span class="eyebrow">A1 · ACTIVIDAD SUPERADA</span>' +
    '<h2>¡Gratulacje!</h2><p>Has acertado ' + data.score + ' de ' + data.total + ' preguntas.</p>' +
    reward + '<p>' + (session.type === "lesson" ? "Tu lección ya forma parte de tu progreso A1." : "Has superado la evaluación de la unidad.") + '</p>' +
    (session.type === "lesson"
      ? '<button type="button" class="primary-button" data-a1-action="open-unit" data-unit="' + session.unitId + '">Continuar con la unidad →</button>'
      : '<button type="button" class="primary-button" data-a1-action="dashboard">Volver al nivel A1 →</button>') +
    '</section>';
  if (session.type === "lesson") {
    window.dispatchEvent(new CustomEvent("czeamigo:lesson-completed", { detail: { level: "A1", title: session.title || "" } }));
  }
}

function renderA1Module() {
  if (!a1Screen) return;
  a1Session = null;
  a1PendingSession = null;
  renderA1Dashboard();
}


if (a1Screen) {
  a1Screen.addEventListener("click", event => {
    const button = event.target.closest("[data-a1-action]");
    if (!button) return;

    const action = button.dataset.a1Action;

    if (action === "dashboard") {
      a1Session = null; returnToCourseParent({screen:"curso-a1",view:"dashboard"});
    } else if (action === "open-unit") {
      a1Session = null;
      if (button.classList.contains("back-button")) returnToCourseParent({screen:"curso-a1",view:"unit",unitId:button.dataset.unit});
      else setCourseRoute({screen:"curso-a1",view:"unit",unitId:button.dataset.unit});
    } else if (action === "open-lesson") {
      a1Session = null; setCourseRoute({screen:"curso-a1",view:"lesson",lessonId:button.dataset.lesson});
    } else if (action === "back-courses") {
      navigateTo("cursos");
    } else if (action === "open-a0") {
      navigateTo("curso-a0");
    } else if (action === "register-word") {
      const id = button.dataset.wordId;
      const word = button.dataset.word;
      const lessonId = button.dataset.lessonId;
      const api = window.CzeAmigoProgress;

      if (id && word && lessonId && api && typeof api.registerWord === "function") {
        const registered = api.registerWord(id, word);
        const snapshot = getVocabularyProgress();
        const exists = Boolean(snapshot && Array.isArray(snapshot.learnedWords) &&
          snapshot.learnedWords.some(item => item && item.id === id));
        if (registered || exists) renderA1Lesson(lessonId);
      }
    } else if (action === "start-lesson") {
      startA1Session("lesson", button.dataset.lesson, button.dataset.unit);
    } else if (action === "start-evaluation") {
      startA1Session("evaluation", "a1-u1-evaluation", button.dataset.unit);
    } else if (action === "answer") {
      answerA1Question(Number(button.dataset.answer));
    } else if (action === "next-question") {
      nextA1Question();
    } else if (action === "cancel-session") {
      a1Session = null;
      renderA1Unit(a1State.currentUnit || "a1-u1");
    } else if (action === "retry-session") {
      if (a1Session) startA1Session(a1Session.type, a1Session.targetId, a1Session.unitId);
    } else if (action === "retry-save") {
      retryA1Save();
    }
  });
}

window.CzeAmigoA1 = {
  getVocabularyCatalog() {
    const catalog = [];
    const seen = new Set();

    A1_UNITS.forEach(unit => {
      unit.lessons.forEach(lesson => {
        lesson.vocabulary.forEach(word => {
          if (!word || typeof word.id !== "string" || seen.has(word.id)) return;
          seen.add(word.id);
          catalog.push({
            id: word.id,
            word: word.word,
            meaning: word.meaning,
            pronunciation: word.pronunciation || "",
            unitId: unit.id,
            unitTitle: "A1 · " + unit.title,
            lessonId: lesson.id,
            lessonTitle: lesson.title
          });
        });
      });
    });

    return catalog;
  },

  getProgressSnapshot() {
    synchronizeA1Progress();
    const completedUnits = A1_UNITS.filter(unit =>
      getA1UnitLessonCount(unit) === unit.lessons.length && isA1EvaluationCompleted(unit)
    ).length;
    const totalUnits = A1_ROADMAP.length;
    return {
      completedLessons: [...a1State.completedLessons],
      completedEvaluations: [...a1State.completedEvaluations],
      totalLessons: A1_UNITS.reduce((sum, unit) => sum + unit.lessons.length, 0),
      totalEvaluations: A1_UNITS.length,
      completedUnits,
      availableUnits: A1_UNITS.length,
      totalUnits,
      isComplete: A1_UNITS.length === totalUnits && completedUnits === totalUnits
    };
  }
};

synchronizeA1Progress();
window.renderA1Module = renderA1Module;
if (typeof window.renderVocabularyModule === "function") {
  window.renderVocabularyModule();
}
renderA1Module();

let activePolFonAudio = null;
function playPolFonAudio(rawId, button) {
  const id = String(rawId || "").replace(/[^0-9]/g, "");
  if (!id || !button) return;
  window.CzeAmigoAudio?.stop();
  if (activePolFonAudio) {
    activePolFonAudio.pause();
    activePolFonAudio.currentTime = 0;
  }
  const audioUrl = "https://polfon.upol.cz/sounds/" + id + "/" + id + "_p01-a.mp3";
  const audio = new Audio(audioUrl);
  activePolFonAudio = audio;
  const idleText = button.dataset.polfonIdleText || button.textContent || "▶";
  button.dataset.polfonIdleText = idleText;
  button.disabled = true;
  button.textContent = "Ⅱ";
  button.classList.add("is-playing");
  const reset = () => {
    button.disabled = false;
    button.textContent = idleText;
    button.classList.remove("is-playing");
    if (activePolFonAudio === audio) activePolFonAudio = null;
  };
  audio.addEventListener("ended", reset, { once: true });
  audio.addEventListener("error", () => {
    reset();
    button.title = "No se pudo cargar el MP3 directo. Abriendo la ficha original de PolFon.";
    window.open("https://polfon.upol.cz/?sound=" + encodeURIComponent(id), "_blank", "noopener");
  }, { once: true });
  audio.play().catch(() => {
    reset();
    button.title = "No se pudo reproducir el MP3 directo. Abriendo la ficha original de PolFon.";
    window.open("https://polfon.upol.cz/?sound=" + encodeURIComponent(id), "_blank", "noopener");
  });
}
document.addEventListener("click", event => {
  const button = event.target.closest("[data-phoneme-page]");
  if (!button) return;
  event.preventDefault();
  playPolFonAudio(button.dataset.phonemePage, button);
});



