/**
 * state.js — 本地进度存档、刷题状态、考试成绩单、导入导出与 Toast 提示
 */

const STORAGE_KEY = "crypto_academy.state.v1";
const STATE_VERSION = 2;

function defaultState() {
  return {
    version: STATE_VERSION,
    completedLessons: [],
    lastLessonId: null,
    legacyCompletedLessons: [],
    solvedChallenges: {},   // { [challengeId]: { solvedAt, attempts } }
    proofDrafts: {},        // { [challengeId]: string }
    examHistory: [],        // 旧记录仅有分数，新记录还保存交卷时的逐题详情。
    lectureSlide: {},       // { [lessonId]: slideIndex }
    updatedAt: new Date().toISOString(),
  };
}

let currentState = loadState();

function migrateState(raw) {
  const merged = { ...defaultState(), ...raw };
  merged.version = STATE_VERSION;
  // 旧版单课 m1-l1 已拆分为 nt-01 与 nt-02：保留旧记录作提示，不静默虚报两门新课已完成
  const legacy = new Set(merged.legacyCompletedLessons || []);
  const kept = [];
  for (const id of merged.completedLessons || []) {
    if (id === "m1-l1") legacy.add(id);
    else kept.push(id);
  }
  merged.completedLessons = kept;
  merged.legacyCompletedLessons = [...legacy];
  merged.examHistory = Array.isArray(raw.examHistory)
    ? raw.examHistory.filter(isDraftMap).map((record) => {
        if (!isReview(record.details)) delete record.details;
        return record;
      }).slice(0, 30)
    : [];
  // 兼容已由旧版本保存在浏览器里的异常草稿，保留其余有效草稿及学习记录。
  const drafts = merged.proofDrafts;
  merged.proofDrafts = isDraftMap(drafts)
    ? Object.fromEntries(Object.entries(drafts).filter(([, text]) => typeof text === "string"))
    : {};
  return merged;
}

function isDraftMap(drafts) {
  return drafts !== null && typeof drafts === "object" && !Array.isArray(drafts);
}

function isReview(details) {
  return Array.isArray(details) && details.every((row) =>
    isDraftMap(row) && typeof row.prompt === "string" &&
    typeof row.answer === "string" && typeof row.correct === "boolean" &&
    typeof row.explanation === "string" &&
    (row.options === undefined || (Array.isArray(row.options) &&
      row.options.every((option) => isDraftMap(option) && typeof option.text === "string")))
  );
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return migrateState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

function saveState() {
  currentState.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    return true;
  } catch {
    return false;
  }
}

export function getState() {
  return currentState;
}

export function rememberLesson(lessonId) {
  if (currentState.lastLessonId === lessonId) return;
  currentState.lastLessonId = lessonId;
  saveState();
}

export function toggleLessonComplete(lessonId) {
  const set = new Set(currentState.completedLessons);
  let completed;
  if (set.has(lessonId)) {
    set.delete(lessonId);
    completed = false;
  } else {
    set.add(lessonId);
    completed = true;
  }
  currentState.completedLessons = [...set];
  saveState();
  return completed;
}

export function isLessonCompleted(lessonId) {
  return currentState.completedLessons.includes(lessonId);
}

export function markChallengeSolved(challengeId) {
  const prev = currentState.solvedChallenges[challengeId] || { attempts: 0 };
  currentState.solvedChallenges[challengeId] = {
    solvedAt: prev.solvedAt || new Date().toISOString(),
    attempts: prev.attempts + 1,
  };
  saveState();
}

export function recordChallengeAttempt(challengeId) {
  const prev = currentState.solvedChallenges[challengeId];
  if (prev?.solvedAt) return;
  currentState.solvedChallenges[challengeId] = {
    solvedAt: null,
    attempts: (prev?.attempts || 0) + 1,
  };
  saveState();
}

export function isChallengeSolved(challengeId) {
  return Boolean(currentState.solvedChallenges[challengeId]?.solvedAt);
}

export function saveExamResult(record) {
  currentState.examHistory.unshift(record);
  if (currentState.examHistory.length > 30) {
    currentState.examHistory.length = 30;
  }
  saveState();
}

export function setLectureSlide(lessonId, idx) {
  currentState.lectureSlide[lessonId] = idx;
  saveState();
}

export function getLectureSlide(lessonId) {
  return currentState.lectureSlide[lessonId] || 0;
}

export function getProofDraft(challengeId) {
  return currentState.proofDrafts?.[challengeId] || "";
}

export function setProofDraft(challengeId, text) {
  if (!currentState.proofDrafts) currentState.proofDrafts = {};
  currentState.proofDrafts[challengeId] = String(text ?? "");
  return saveState();
}

export function dismissLegacyNotice() {
  currentState.legacyCompletedLessons = [];
  saveState();
}

export function exportStateJson() {
  return JSON.stringify(currentState, null, 2);
}

export function importStateJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.completedLessons)) {
    throw new Error("存档格式无效，请确认是从本平台导出的 JSON 文件。");
  }
  if (parsed.proofDrafts !== undefined &&
      (!isDraftMap(parsed.proofDrafts) ||
       Object.values(parsed.proofDrafts).some((text) => typeof text !== "string"))) {
    throw new Error("存档中的证明草稿格式无效，每道题的草稿都应为文本。");
  }
  if (parsed.examHistory !== undefined && (!Array.isArray(parsed.examHistory) ||
      parsed.examHistory.some((row) => !isDraftMap(row) ||
        (row.details !== undefined && !isReview(row.details))))) {
    throw new Error("存档中的考试记录格式无效，请检查逐题作答。");
  }
  currentState = migrateState(parsed);
  saveState();
}

let toastTimer = null;
export function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

export function openModal(html) {
  const dlg = document.getElementById("modal");
  const inner = document.getElementById("modal-inner");
  if (!dlg || !inner) return;
  inner.innerHTML = html;
  if (!dlg.open) dlg.showModal();
}

export function closeModal() {
  const dlg = document.getElementById("modal");
  if (dlg?.open) dlg.close();
}
