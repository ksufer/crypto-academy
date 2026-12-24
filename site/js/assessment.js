import { verifyAnswerHash } from "./crypto.js";

export function secondsRemaining(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

// 保留交卷时的题干、选项和判分。日后改题时，旧成绩可按原题复查。
export function gradeExam(exam, answers, startedAt, now) {
  let score = 0;
  let total = 0;
  const details = exam.questions.map((question) => {
    const { id, prompt, points, explanation, lessonId, options, correctKey } = question;
    const answer = answers[id] ?? "";
    const correct = question.kind === "mcq"
      ? answer === correctKey
      : Boolean(answer.trim()) && verifyAnswerHash(answer, question.answerSha256);
    total += points;
    if (correct) score += points;
    return { id, prompt, points, explanation, lessonId, options, correctKey, answer, correct };
  });
  const percent = Math.round((score / total) * 100);
  const limit = exam.durationMinutes * 60;
  return {
    examId: exam.id,
    title: exam.title,
    score, total, percent,
    passScore: exam.passScore,
    passed: percent >= exam.passScore,
    durationSec: Math.min(limit, Math.max(1, Math.round((now - startedAt) / 1000))),
    submittedAt: new Date(now).toISOString(),
    details,
  };
}
