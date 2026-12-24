import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { gradeExam, secondsRemaining } from "../site/js/assessment.js";
import { getAllLessons, LEARNING_PATH, LESSONS, nextLesson, STAGES } from "../site/js/data/curriculum.js";
import { STARTERS } from "../site/js/data/learning-path.js";
import { CHALLENGES } from "../site/js/data/practice.js";
import { EXAMS } from "../site/js/data/exams.js";
import { PROJECT_PHASES } from "../site/js/data/finite-project.js";
import { bellDistribution, finiteBlock, opticalLink, projection } from "../site/js/quantum-models.js";
import { parseLessonMarkdown, renderMarkdownMath, renderTextMath } from "../site/js/rich.js";

test("从已学记录接续课程，支持跨模块、跳读、旧记录和全部学完", () => {
  assert.equal(nextLesson({ completedLessons: [] }).id, "nt-01");
  assert.equal(nextLesson({ completedLessons: ["nt-01", "nt-02"] }).id, "sy-01");
  assert.equal(nextLesson({ completedLessons: ["nt-01", "nt-02"], lastLessonId: "nt-02" }).stageId, "mod-2");
  assert.equal(nextLesson({ completedLessons: ["qd-01"], lastLessonId: "qd-01" }).id, "qd-02");
  assert.equal(nextLesson({ completedLessons: ["qn-01"], lastLessonId: "qn-01" }).id, "nt-01");
  assert.equal(nextLesson({ completedLessons: ["nt-01"], lastLessonId: "removed" }).id, "nt-02");
  assert.equal(nextLesson({ completedLessons: Object.keys(LESSONS) }), undefined);
});

test("初学路线覆盖模块目录中的每讲一次，并在应用前安排所需的基础课", () => {
  const ids = getAllLessons().map((item) => item.id);
  const catalog = STAGES.flatMap((stage) => stage.lessons.map((item) => item.id));
  assert.deepEqual([...ids].sort(), [...catalog].sort());
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(Object.keys(STARTERS).sort(), [...ids].sort());
  assert.equal(LEARNING_PATH.length, 12);
  for (const [prior, application] of [
    ["aa-04", "ct-01"], ["ct-01", "aa-05"], ["aa-02", "pk-01"],
    ["sy-05", "pk-03"], ["pk-03", "la-06"], ["pk-02", "rs-01"],
    ["la-02", "ct-02"], ["ct-02", "re-01"], ["re-01", "rs-02"],
    ["qm-03", "qd-01"], ["qi-01", "qd-03"], ["qd-03", "qf-01"],
  ]) {
    assert.ok(ids.indexOf(prior) < ids.indexOf(application), `${prior} → ${application}`);
  }
  for (const [index, id] of ids.entries()) {
    const finished = ids.slice(0, index);
    const next = nextLesson({ completedLessons: finished, lastLessonId: finished.at(-1) });
    assert.equal(next.id, id);
    assert.ok(LEARNING_PATH[next.step - 1].lessons.some((entry) => entry.id === id));
  }
});

test("课前题能独立作答，复习入口只引用更早的真实小节", async () => {
  const taught = new Map();
  for (const { id } of getAllLessons()) {
    const starter = STARTERS[id];
    assert.ok(starter.title && starter.goal && starter.question && starter.explanation, id);
    assert.equal(new Set(starter.choices).size, 3, id);
    assert.ok(starter.choices[starter.answer], id);
    if (taught.size === 0) {
      assert.equal(starter.review, undefined);
    } else {
      const [target, section] = starter.review[0].split("/");
      assert.ok(taught.get(target)?.has(section), `${id} → ${starter.review[0]}`);
    }
    const md = await readFile(new URL(`../site/content/lessons/${id}.md`, import.meta.url), "utf8");
    const sections = parseLessonMarkdown(md);
    taught.set(id, new Set(sections.map((s) => s.idx)));
    for (const item of sections) {
      const html = renderMarkdownMath(item.md);
      assert.equal((html.match(/<details>/g) ?? []).length, (html.match(/<\/details>/g) ?? []).length, id);
      assert.doesNotMatch(html, /[\uE000\uE001]/, id);
    }
  }
});

test("第一模块从带余除法考到线性同余，分数不依赖后续公钥知识", () => {
  const exam = EXAMS.find((paper) => paper.id === "exam-m1-01");
  assert.doesNotMatch(exam.questions.map((q) => q.prompt).join(" "), /RSA|私钥|欧拉函数/);
  const solutions = Array.from({ length: 18 }, (_, i) => i).filter((x) => (12 * x - 6) % 18 === 0);
  const result = gradeExam(exam, { q1: "C", q2: "B", q3: "A", q4: "16", q5: String(solutions.length) }, 0, 9000);
  assert.equal(result.percent, 100);
});

test("每讲四类练习、每模块独立考试，题干、解析和解题提示都能渲染", () => {
  const skills = ["application", "calculation", "concept", "derivation"];
  for (const { id } of getAllLessons()) {
    const core = CHALLENGES.filter((item) => item.lessonId === id && item.skill);
    assert.deepEqual(core.map((item) => item.skill).sort(), skills, id);
  }
  for (const stage of STAGES) {
    const ids = stage.lessons.map((lesson) => lesson.id);
    const exams = EXAMS.filter((exam) => exam.lessonIds.length === ids.length &&
      ids.every((id) => exam.questions.some((q) => q.lessonId === id)));
    assert.equal(exams.length, 1, stage.id);
  }
  assert.equal(new Set(EXAMS.map((exam) => exam.id)).size, EXAMS.length);
  for (const exam of EXAMS) {
    assert.equal(exam.questions.reduce((sum, q) => sum + q.points, 0), 100, exam.id);
    assert.equal(new Set(exam.questions.map((q) => q.id)).size, exam.questions.length);
    assert.deepEqual(new Set(exam.questions.map((q) => q.lessonId)), new Set(exam.lessonIds));
  }
  for (const task of [...CHALLENGES, ...EXAMS.flatMap((e) => e.questions)]) {
    assert.ok(LESSONS[task.lessonId], task.id);
    if (task.kind === "proof") assert.ok(task.rubric.length >= 2, task.id);
    if (task.kind === "mcq") assert.equal(task.options.filter((o) => o.key === task.correctKey).length, 1);
    if (task.kind === "input") assert.match(task.answerSha256, /^[0-9a-f]{64}$/);
    for (const text of [task.prompt, task.explanation, ...task.hints ?? [],
      ...task.rubric ?? [], ...task.options?.map((o) => o.text) ?? []]) {
      assert.ok(text?.trim(), task.id);
      assert.doesNotMatch(renderTextMath(text), /class="katex-error"/, task.id);
    }
  }
});

test("速学跳转指向存在的小节，设备信任知识点先于自测", async () => {
  const sources = new Map();
  for (const lesson of getAllLessons()) {
    sources.set(lesson.id, await readFile(new URL(`../site/content/lessons/${lesson.id}.md`, import.meta.url), "utf8"));
  }
  for (const [id, body] of sources) {
    for (const [, target, section] of body.matchAll(/\]\(#\/learn\/([\w-]+)(?:\/(\d+))?\)/g)) {
      assert.ok(sources.has(target), `${id} → ${target}`);
      if (section) assert.ok(parseLessonMarkdown(sources.get(target)).some((s) => s.idx === section), target);
    }
  }
  assert.match(sources.get("qd-01"), /#\/learn\/qd-03\/02/);
  assert.match(sources.get("qd-01"), /#\/learn\/qd-04\/03/);
  assert.match(sources.get("qd-03"), /#\/learn\/qd-04\/03/);
  assert.match(parseLessonMarkdown(sources.get("qd-04")).find((s) => s.idx === "03").md, /MDI-QKD/);
  const quiz = EXAMS.find((e) => e.id === "exam-qd");
  assert.equal(quiz.durationMinutes, 5);
  assert.equal(quiz.questions.length, 5);
});

test("倒计时根据截止时刻恢复，定时器迟到不延长考试用时", () => {
  const quiz = EXAMS.find((exam) => exam.id === "exam-qd");
  const start = 10000;
  const end = start + 300000;
  assert.equal(secondsRemaining(end, start), 300);
  assert.equal(secondsRemaining(end, end - 1), 1);
  assert.equal(secondsRemaining(end, end), 0);
  assert.equal(secondsRemaining(end, end + 5000), 0);
  const record = gradeExam(quiz, {
    "qd-measure": "B", "qd-sample": "C", "qd-ledger": "A", "qd-units": "C",
  }, start, end + 5000);
  assert.equal(record.durationSec, 300);
  assert.equal(record.score, 80);
  assert.equal(record.passed, true);
  assert.equal(record.details.at(-1).answer, "");
  assert.equal(record.details.filter((row) => !row.correct).length, 1);
});

test("导入保留旧成绩、逐题复盘和项目草稿，损坏的复盘记录不会覆盖当前进度", async (t) => {
  const map = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => map.get(key), setItem: (key, value) => map.set(key, value) },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  const state = await import("../site/js/state.js");
  const old = { examId: "exam-qd", score: 60, total: 100, percent: 60, title: "历史记录" };
  state.importStateJson(JSON.stringify({ completedLessons: ["qd-01"], examHistory: [old] }));
  state.rememberLesson("qd-02");
  state.setProofDraft("finite-project-proof", "权重逐项递减。");
  const exam = EXAMS.find((item) => item.id === "exam-m2");
  state.saveExamResult(gradeExam(exam, { "m2-1": "12" }, 0, 2000));
  const raw = state.exportStateJson();
  state.importStateJson(raw);
  assert.equal(state.getState().lastLessonId, "qd-02");
  assert.equal(state.getProofDraft("finite-project-proof"), "权重逐项递减。");
  const [fresh, previous] = state.getState().examHistory;
  assert.equal(fresh.details[0].correct, true);
  assert.equal(fresh.details[0].answer, "12");
  assert.deepEqual(previous, old);
  assert.throws(() => state.importStateJson('{"completedLessons":[],"examHistory":[{"details":[null]}]}'), /考试/);
  assert.equal(state.getState().examHistory[0], fresh);
});

test("线偏振投影和 Bell 联合表保持归一，四组角度给出 2√2", () => {
  assert.ok(Math.abs(projection(30, 0) - 0.75) < 1e-12);
  assert.ok(Math.abs(projection(60, 105) - 0.5) < 1e-12);
  const correlation = (a, b) => {
    const [p00, p01, p10, p11] = bellDistribution(a, b);
    assert.ok(Math.abs(p00 + p01 - 0.5) < 1e-12);
    assert.ok(Math.abs(p10 + p11 - 0.5) < 1e-12);
    return p00 + p11 - p01 - p10;
  };
  const score = correlation(0, 22.5) + correlation(0, -22.5) + correlation(45, 22.5) - correlation(45, -22.5);
  assert.ok(Math.abs(score - 2 * Math.SQRT2) < 1e-12);
  assert.equal(Math.round(opticalLink(50, 0.5, 0.5).clicks), 24690);
  assert.equal(opticalLink(0, 0.5, 0).clicks, 0);
});

test("有限样本界区分阈值、截断、零交付和净增长", () => {
  const row = finiteBlock();
  assert.equal(row.margin.toFixed(9), "0.164557832");
  assert.equal(row.bound.toFixed(6), "720.946203");
  assert.equal(row.length, 488);
  assert.equal(row.net, 424);
  assert.equal(finiteBlock({ errors: 10 }).length, 488);
  const abort = finiteBlock({ errors: 11 });
  assert.equal(abort.accepted, false);
  assert.equal(abort.length, 0);
  assert.equal(abort.net, -64);
  assert.equal(finiteBlock({ k: 100, errors: 0 }).bound, 0);
  assert.equal(finiteBlock({ k: 400, errors: 1 }).net, -28);
  assert.equal(finiteBlock({ k: 1000, errors: 4 }).length, 321);
  assert.equal(finiteBlock({ n: 2900, k: 1200, errors: 3 }).net, 595);
});

test("科研项目评分共计一百分，写作要求及参考推导可以渲染", () => {
  assert.equal(PROJECT_PHASES.flatMap((phase) => phase.rubric).reduce((sum, [points]) => sum + points, 0), 100);
  for (const phase of PROJECT_PHASES) {
    assert.doesNotMatch(renderMarkdownMath(phase.guide + "\n\n" + phase.reference), /katex-error/, phase.id);
  }
});
