/**
 * views.js — 五大核心视图渲染（总览 / 课程学习 / 随堂测与CTF / 阶段考试 / 讲课模式）
 */

import { STAGES, LEARNING_PATH, LESSONS, DEFAULT_LESSON_ID, getAllLessons, nextLesson } from "./data/curriculum.js";
import { STARTERS } from "./data/learning-path.js";
import { CHALLENGES } from "./data/practice.js";
import { EXAMS } from "./data/exams.js";
import { gradeExam, secondsRemaining } from "./assessment.js";
import { verifyAnswerHash } from "./crypto.js";
import { renderExgcdLab } from "./labs.js";
import { renderMarkdownMath, renderTextMath, loadLessonSections } from "./rich.js";
import { hasLessonAnimation, lessonExperiments, mountLessonAnimation, mountSectionAnimation } from "./animations.js";
import {
  getState,
  rememberLesson,
  isLessonCompleted,
  toggleLessonComplete,
  isChallengeSolved,
  markChallengeSolved,
  recordChallengeAttempt,
  saveExamResult,
  getLectureSlide,
  setLectureSlide,
  getProofDraft,
  setProofDraft,
  dismissLegacyNotice,
  showToast,
  openModal,
  closeModal,
} from "./state.js";

const activeAnimCleanups = [];
export function clearActiveAnimation() {
  for (const unmount of activeAnimCleanups) unmount();
  activeAnimCleanups.length = 0;
}

function ic(name) {
  return `<svg class="ic" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function pageHead({ kicker, ghost, title, desc, actions = "" }) {
  return `
    <header class="page-head">
      <span class="cross cross-tl"></span>
      <span class="cross cross-br"></span>
      <div class="page-head-ghost" aria-hidden="true">${escapeHtml(ghost)}</div>
      <div class="page-head-top">
        <span class="kicker">${escapeHtml(kicker)}</span>
      </div>
      <div class="page-head-bot">
        <div>
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(desc)}</p>
        </div>
        <div class="page-head-actions">${actions}</div>
      </div>
    </header>
  `;
}

/* ==========================================================================
   1. 总览仪表盘（#/）
   ========================================================================== */
export function renderDashboard(root, byModule = false) {
  const allLessons = getAllLessons();
  const readyLessons = allLessons.filter((l) => l.status === "ready");
  const doneCount = readyLessons.filter((l) => isLessonCompleted(l.id)).length;
  const solvedCount = CHALLENGES.filter((c) => isChallengeSolved(c.id)).length;
  const state = getState();
  const next = nextLesson(state);
  const startId = next?.id ?? DEFAULT_LESSON_ID;
  const bestExam = state.examHistory.reduce((mx, r) => Math.max(mx, r.percent || 0), 0);

  const groups = byModule ? STAGES : LEARNING_PATH;
  const stageCards = groups.map((stage, index) => {
    const rows = stage.lessons
      .map((lesson) => {
        const ready = lesson.status === "ready";
        const done = isLessonCompleted(lesson.id);
        const tone = done ? "nature" : ready ? "electric" : "physic";
        const isNext = next?.id === lesson.id;
        const statusLabel = done ? "已完成" : isNext ? "从这里学" : "";
        const href = ready ? `#/learn/${lesson.id}` : "";
        return `
          <a class="lesson-row ${ready ? "ready" : ""} ${done ? "done" : ""}" ${ready ? `data-nav="${href}" href="${href}"` : ""} ${isNext ? 'aria-current="step"' : ""}>
            <div>
              <div class="lesson-row-title"><span class="mono" style="color:var(--accent-text);margin-right:8px">${lesson.code}</span>${escapeHtml(byModule ? lesson.title : STARTERS[lesson.id].title)}</div>
              <div class="lesson-row-sub">${escapeHtml(byModule ? lesson.subtitle : STARTERS[lesson.id].goal)}</div>
            </div>
            ${statusLabel ? `<span class="pill" data-tone="${tone}"><i></i>${statusLabel}</span>` : ""}
          </a>
        `;
      })
      .join("");

    return `
      <section class="panel stage-card">
        <div class="stage-card-head">
          <div>
            <span class="kicker">${byModule ? `${stage.code} // ${stage.period}` : `第 ${index + 1} 步 · ${stage.lessons.length} 讲`}</span>
            <h3 style="margin-top:4px">${escapeHtml(stage.title)}</h3>
          </div>
        </div>
        <p>${escapeHtml(stage.summary)}</p>
        <div class="lesson-list">${rows}</div>
      </section>
    `;
  }).join("");

  root.innerHTML = `
    ${pageHead({
      kicker: "// CRYPTO ACADEMY · 现代密码学学习与讲课台",
      ghost: "CRYPTO",
      title: "现代密码学学习与实验",
      desc: byModule ? "按专题查找讲义和练习。初次学习可以切到初学路线。" :
        "从一道除法开始。每讲先试一道小题，遇到陌生的概念可以回到对应小节。",
      actions: `
        <a class="button dark" href="#/learn/${startId}">${ic("book")} ${next ? `${state.lastLessonId || doneCount ? "继续" : "进入"} ${next.code}` : "回顾课程"}</a>
        <a class="button dark" href="#/learn/qd-01">${ic("book")} 量子密钥速学</a>
        <a class="button dark" href="#/lecture/${startId}">${ic("present")} 讲课模式</a>
      `,
    })}

    <section class="kpi-grid" aria-label="学习进度概览">
      <div class="panel-hi kpi-card">
        <span class="kicker">${byModule ? "当前模块" : "初学路线"}</span>
        <div class="metric-val">${next ? (byModule ? escapeHtml(next.stageCode.split(" // ")[0]) : `第 ${next.step} 步`) : "全部完成"}</div>
        <div class="kpi-sub">${next ? escapeHtml(`${next.code} · ${STARTERS[next.id].title}`) : "所有课程均已学完，可从混合自测开始复习。"}</div>
      </div>
      <div class="panel kpi-card">
        <span class="kicker">课程进度</span>
        <div class="metric-val">${doneCount} / ${readyLessons.length}</div>
        <div class="kpi-sub">已学完的讲数</div>
      </div>
      <div class="panel kpi-card">
        <span class="kicker">练习进度</span>
        <div class="metric-val">${solvedCount} / ${CHALLENGES.length}</div>
        <div class="kpi-sub">随堂测试与 CTF 实战题通关数</div>
      </div>
      <div class="panel kpi-card">
        <span class="kicker">测验最高分</span>
        <div class="metric-val">${state.examHistory.length ? `${bestExam}%` : "—"}</div>
        <div class="kpi-sub">${state.examHistory.length ? `已参加 ${state.examHistory.length} 次测验` : "尚未参加阶段考试"}</div>
      </div>
    </section>

    ${
      state.legacyCompletedLessons?.length
        ? `
        <div class="callout warn" style="margin:0 0 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <b>检测到旧版单课进度（M1-01）</b>
            原 <code>M1-01</code> 已拆分为更严谨的 <code>NT-01</code> 与 <code>NT-02</code>。为避免虚报完成度，旧记录未自动映射到两门新课，请复查后分别标记完成。
          </div>
          <button type="button" class="button quiet" id="btn-dismiss-legacy">我知道了</button>
        </div>
      `
        : ""
    }

    <nav class="tabs-pill path-tabs" aria-label="课程排列方式">
      <a href="#/" class="tab-btn ${byModule ? "" : "active"}" ${byModule ? "" : 'aria-current="page"'}>初学路线</a>
      <a href="#/modules" class="tab-btn ${byModule ? "active" : ""}" ${byModule ? 'aria-current="page"' : ""}>按模块查找</a>
    </nav>
    <div class="stage-grid">${stageCards}</div>
  `;

  root.querySelector("#btn-dismiss-legacy")?.addEventListener("click", () => {
    dismissLegacyNotice();
    renderDashboard(root, byModule);
  });
}

/* ==========================================================================
   2. 课程学习（#/learn/:lessonId）
   ========================================================================== */
let lessonLoadSeq = 0;

function starterHtml(lessonId, starter) {
  return `
    <section class="panel starter" data-starter="${lessonId}" aria-labelledby="starter-question">
      <div class="starter-heading">
        <span>课前热身</span>
        ${starter.review ? `<a href="#/learn/${starter.review[0]}/from/${lessonId}">复习 · ${escapeHtml(starter.review[1])}</a>` : ""}
      </div>
      <h2 id="starter-question">${escapeHtml(starter.question)}</h2>
      <div class="starter-choices" role="group" aria-labelledby="starter-question">
        ${starter.choices.map((label, index) => `<button type="button" class="button quiet" data-choice="${index}" aria-pressed="false">${escapeHtml(label)}</button>`).join("")}
        <button type="button" class="button ghost" data-explain>看解法</button>
      </div>
      <div class="starter-feedback" role="status"></div>
    </section>
  `;
}

function mountStarter(root, starter) {
  const panel = root.querySelector(".starter");
  const choices = panel.querySelectorAll("[data-choice]");
  const feedback = panel.querySelector(".starter-feedback");
  panel.addEventListener("click", (event) => {
    const clicked = event.target.closest("button");
    if (!clicked) return;
    const showAnswer = clicked.hasAttribute("data-explain");
    const correct = Number(clicked.dataset.choice) === starter.answer;
    choices.forEach((choice) => choice.setAttribute("aria-pressed", String(choice === clicked)));
    const prefix = correct ? "答对了。" : `答案是“${starter.choices[starter.answer]}”。`;
    feedback.textContent = (showAnswer ? "" : prefix) + starter.explanation;
  });
}

function lessonExamLink(exam, readyList, currentIndex) {
  const last = readyList.findLastIndex((item) => exam.lessonIds.includes(item.id));
  const label = exam.id === "exam-qd" ? "五分钟速学自测" : "阶段测验";
  const when = currentIndex < last ? `学完 ${readyList[last].code} 再做` : "查看";
  return `<a class="button quiet lesson-exam" href="#/exam/${exam.id}">${ic("exam")} ${when}${label}</a>`;
}

export async function renderLesson(root, lessonId, sectionId, returnTo) {
  const seq = ++lessonLoadSeq;
  if (lessonId === "m1-l1") {
    showToast("原 M1-01 已拆分为 NT-01 与 NT-02，已为你打开 NT-01");
  }
  const lesson = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : LESSONS[DEFAULT_LESSON_ID];
  const done = isLessonCompleted(lesson.id);
  const readyList = Object.values(LESSONS);
  const index = readyList.indexOf(lesson);
  const previous = readyList[index - 1];
  const followUp = readyList[index + 1];
  const starter = STARTERS[lesson.id];
  const origin = Object.hasOwn(LESSONS, returnTo) ? LESSONS[returnTo] : null;
  const hasPractice = CHALLENGES.some((challenge) => challenge.lessonId === lesson.id);
  const exams = EXAMS.filter((item) => item.lessonIds.includes(lesson.id));
  const experiments = lessonExperiments(lesson.id);

  const header = pageHead({
    kicker: `${lesson.code} · 初学路线第 ${index + 1} / ${readyList.length} 讲`,
    ghost: lesson.code,
    title: starter.title,
    desc: starter.goal,
    actions: `
      ${experiments.length ? `<button type="button" class="button dark" id="open-experiment">${ic("lab")} 本讲实验</button>` : ""}
      <a class="button dark" href="#/lecture/${lesson.id}">${ic("present")} 切换讲课模式</a>
    `,
  });
  root.innerHTML = `
    ${header}
    <div class="panel" style="padding:24px;color:var(--muted)">正在加载 Markdown 讲义 (${escapeHtml(lesson.contentPath || lesson.code)})…</div>
  `;
  const openExperiment = () => openAnimModal(lesson.id, sectionId ?? "01");
  root.querySelector("#open-experiment")?.addEventListener("click", openExperiment);

  let sections = [];
  try {
    sections = await loadLessonSections(lesson);
  } catch (err) {
    if (seq !== lessonLoadSeq || !root.isConnected) return;
    root.innerHTML += `<div class="feedback-msg err" style="margin-top:12px">${escapeHtml(err.message)}</div>`;
    return;
  }
  if (seq !== lessonLoadSeq || !root.isConnected) return;

  if (!origin) rememberLesson(lesson.id);
  const returnLink = origin ? `<a class="button quiet return-study" href="#/learn/${origin.id}">返回 ${origin.code} 课前题</a>` : "";
  const sectionsHtml = sections
    .map(
      (sec) => `
      <article class="panel section-card" id="sec-${sec.idx}">
        <h2 tabindex="-1"><span class="section-idx">${sec.idx}</span>${escapeHtml(sec.title)}</h2>
        ${sec.idx === sectionId ? returnLink : ""}
        ${sec.md ? `<div class="md-body">${renderMarkdownMath(sec.md)}</div>` : sec.html}
        ${hasLessonAnimation(lesson.id) ? `<div class="sec-anim-mount" data-sec-anim="${sec.idx}"></div>` : ""}
        ${sec.idx === sectionId ? returnLink : ""}
      </article>
    `
    )
    .join("");

  const objectivesHtml = lesson.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join("");

  root.innerHTML = `
    ${header}

    <div class="learn-layout">
      <div class="prose">
        ${starterHtml(lesson.id, starter)}
        ${sectionsHtml}
        ${lesson.labId === "exgcd-suite" ? '<div id="lesson-lab-mount"></div>' : ""}
        <nav class="study-next" aria-label="按初学路线切换课程">
          ${previous ? `<a class="button quiet" href="#/learn/${previous.id}">上一讲 · ${previous.code}</a>` : ""}
          <a class="button quiet" href="#/practice/${lesson.id}">练习 · ${lesson.code}</a>
          ${followUp ? `<a class="button primary" href="#/learn/${followUp.id}">下一讲 · ${followUp.code}</a>`
            : '<a class="button primary" href="#/research">开始科研项目</a>'}
        </nav>
      </div>

      <aside class="prose">
        <div class="panel-hi">
          <div class="panel-head">
            <h3>本讲安排 · ${escapeHtml(lesson.duration)}</h3>
            <span class="pill" data-tone="${done ? "nature" : "electric"}"><i></i>${done ? "已完成" : "学习中"}</span>
          </div>
          <div class="panel-body">
            <details class="lesson-goals">
              <summary>查看完整学习目标</summary>
              <p class="lesson-topic">${escapeHtml(lesson.title)}</p>
              <ul>${objectivesHtml}</ul>
            </details>
            <div style="margin-top:16px;display:flex;flex-direction:column;gap:8px">
              <button class="button primary" id="btn-toggle-done">
                ${ic("check")} ${done ? "取消已完成标记" : "标记本课已学完"}
              </button>
              <a class="button quiet" href="${hasPractice ? `#/practice/${lesson.id}` : "#/practice"}">
                ${ic("target")} ${hasPractice ? "去做本课练习" : "浏览公共题库"}
              </a>
              ${exams.map((exam) => lessonExamLink(exam, readyList, index)).join("")}
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><h3>章节导航</h3></div>
          <div class="panel-body" style="display:flex;flex-direction:column;gap:6px">
            ${sections
              .map(
                (sec) => `
                <a class="lesson-row ready" href="#/learn/${lesson.id}/${sec.idx}${origin ? `/from/${origin.id}` : ""}" data-scroll="sec-${sec.idx}">
                  <span style="font-size:0.85rem"><span class="mono" style="color:var(--accent-text);margin-right:6px">${sec.idx}</span>${escapeHtml(sec.title)}</span>
                </a>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><h3>初学路线（${readyList.length} 讲）</h3></div>
          <div class="panel-body" style="display:flex;flex-direction:column;gap:6px;max-height:300px;overflow-y:auto">
            ${readyList
              .map(
                (item) => `
                <a class="lesson-row ready" ${item.id === lesson.id ? 'aria-current="step"' : ""} href="#/learn/${item.id}">
                  <span style="font-size:0.85rem"><span class="mono" style="color:var(--accent-text);margin-right:6px">${item.code}</span>${escapeHtml(STARTERS[item.id].title)}</span>
                </a>
              `
              )
              .join("")}
          </div>
        </div>
      </aside>
    </div>
  `;

  clearActiveAnimation();
  root.querySelectorAll("[data-sec-anim]").forEach((el) => {
    activeAnimCleanups.push(mountSectionAnimation(el, lesson.id, el.dataset.secAnim));
  });
  const labMount = root.querySelector("#lesson-lab-mount");
  if (labMount) renderExgcdLab(labMount, lesson.id);
  root.querySelector("#open-experiment")?.addEventListener("click", openExperiment);
  mountStarter(root, starter);
  const activeLink = root.querySelector('aside [aria-current="step"]');
  const list = activeLink.parentElement;
  list.scrollTop = activeLink.offsetTop - list.offsetTop - (list.clientHeight - activeLink.offsetHeight) / 2;

  root.querySelector("#btn-toggle-done").addEventListener("click", () => {
    const nowDone = toggleLessonComplete(lesson.id);
    showToast(nowDone ? "已标记本课完成" : "已取消完成标记");
    const status = root.querySelector(".panel-hi .pill");
    status.dataset.tone = nowDone ? "nature" : "electric";
    status.lastChild.textContent = nowDone ? "已完成" : "学习中";
    root.querySelector("#btn-toggle-done").innerHTML = ic("check") + (nowDone ? "取消已完成标记" : "标记本课已学完");
  });

  const showSection = async (id) => {
    const card = document.getElementById(id);
    if (!card || !root.contains(card)) return;
    await card.scrollIntoView({ block: "start", behavior: "instant" });
    card.querySelector("h2")?.focus({ preventScroll: true });
  };
  if (sectionId && sections.some((item) => item.idx === sectionId)) {
    await document.fonts.ready;
    if (seq !== lessonLoadSeq || !root.isConnected) return;
    await showSection(`sec-${sectionId}`);
  }
  root.querySelectorAll("[data-scroll]").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (link.hash !== window.location.hash) return;
      e.preventDefault();
      showSection(link.dataset.scroll);
    });
  });

  root.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const codeEl = document.getElementById(btn.dataset.copyCode);
      if (!codeEl) return;
      try {
        await navigator.clipboard.writeText(codeEl.textContent);
        showToast("代码已复制到剪贴板");
      } catch {
        showToast("复制失败，请手动选中复制");
      }
    });
  });
}

/* ==========================================================================
   3. 随堂测与 CTF 实战（#/practice）
   ========================================================================== */
export function renderPractice(root, filter = "all", requestedPage = 1) {
  const selectedLesson = Object.hasOwn(LESSONS, filter) ? LESSONS[filter] : null;
  if (!selectedLesson && !["all", "ctf", "proof", "mixed"].includes(filter)) filter = "all";
  const mixed = filter === "mixed";
  const skillNames = { concept: "概念辨析", calculation: "基础计算", derivation: "独立推导", application: "综合应用" };
  const filtered = CHALLENGES.filter((c) => {
    if (selectedLesson) return c.lessonId === selectedLesson.id;
    if (mixed) return c.category === "课后迁移";
    if (filter === "ctf") return c.category.startsWith("CTF ");
    if (filter === "proof") return c.kind === "proof";
    return true;
  });

  if (mixed) {
    for (let i = filtered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
    }
  } else {
    const order = Object.keys(LESSONS);
    const ranks = new Map(Object.keys(skillNames).map((name, rank) => [name, rank]));
    filtered.sort((a, b) => order.indexOf(a.lessonId) - order.indexOf(b.lessonId)
      || (ranks.get(a.skill) ?? ranks.size) - (ranks.get(b.skill) ?? ranks.size));
  }
  const pageSize = mixed ? filtered.length || 1 : 12;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Number.isInteger(requestedPage) ? Math.min(pages, Math.max(1, requestedPage)) : 1;
  const pagination = pages > 1 ? `<nav class="practice-pager" aria-label="练习翻页">
    ${page > 1 ? `<a class="button quiet" href="#/practice/${filter}/${page - 1}">上一页</a>` : ""}
    <span>第 ${page} / ${pages} 页</span>
    ${page < pages ? `<a class="button quiet" href="#/practice/${filter}/${page + 1}">下一页</a>` : ""}
  </nav>` : "";
  const cardsHtml = filtered.slice((page - 1) * pageSize, page * pageSize)
    .map((ch, index) => {
      const solved = isChallengeSolved(ch.id);
      let bodyHtml = "";
      if (ch.kind === "mcq") {
        bodyHtml = `
          <div class="option-list" data-mcq="${ch.id}">
            ${ch.options
              .map(
                (opt) => `
                <button class="option-btn" data-opt="${opt.key}">
                  <span class="option-key">${opt.key}</span>
                  <span>${renderTextMath(opt.text)}</span>
                </button>
              `
              )
              .join("")}
          </div>
        `;
      } else if (ch.kind === "proof") {
        const rubricList = (ch.rubric || []).map((item) => `<li>${renderTextMath(item)}</li>`).join("");
        const savedDraft = getProofDraft(ch.id);
        const previewHtml = savedDraft.trim()
          ? renderMarkdownMath(savedDraft, { allowHtml: false })
          : `<span class="kicker">实时预览（Markdown + LaTeX）</span>`;
        bodyHtml = `
          <div class="field" style="margin-top:12px">
            <label for="proof-draft-${ch.id}">证明草稿区（支持 Markdown 与 LaTeX，例如 $a x \\equiv 1 \\pmod m$；自动本地保存）</label>
            <textarea id="proof-draft-${ch.id}" data-proof-input="${ch.id}" rows="5" placeholder="在此用 Markdown + LaTeX 写下你的证明步骤，下方实时预览渲染效果...">${escapeHtml(savedDraft)}</textarea>
          </div>
          <div class="proof-preview md-body" data-proof-preview="${ch.id}">
            ${previewHtml}
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="button quiet" data-rubric-btn="${ch.id}">对照评分标准自检</button>
            <button type="button" class="button primary" data-proof-done="${ch.id}">${ic("check")} 我已独立写完并核对每一步</button>
          </div>
          <div class="explain-box" data-rubric-slot="${ch.id}" hidden>
            <strong>证明评分标准（Rubric）：</strong>
            <ol style="margin-top:8px;padding-left:20px;display:flex;flex-direction:column;gap:6px">${rubricList}</ol>
          </div>
        `;
      } else {
        bodyHtml = `
          <form class="answer-bar" data-form="${ch.id}">
            <input type="text" name="answer" placeholder="${escapeHtml(ch.placeholder || "输入答案")}" autocomplete="off" aria-label="${escapeHtml(ch.title)} 答案输入">
            <button class="button primary" type="submit">提交校验</button>
          </form>
        `;
      }

      return `
        <article class="panel challenge-card ${solved ? "solved" : ""}" data-ch-id="${ch.id}">
          <div class="challenge-top">
            <div>
              <div class="challenge-meta">
                ${mixed ? "" : `<span class="kicker">${ch.code}</span>`}
                <span class="tag">${escapeHtml(skillNames[ch.skill] ?? ch.category)}</span>
                <span class="tag">${escapeHtml(ch.difficulty)}</span>
              </div>
              <h3 style="margin-top:6px;font-size:1.05rem">${mixed ? `自测第 ${index + 1} 题` : escapeHtml(ch.title)}</h3>
            </div>
            <span class="pill" data-tone="${solved ? "nature" : "ice"}"><i></i>${solved ? "已通关" : "待作答"}</span>
          </div>
          <p style="white-space:pre-wrap;color:var(--ink);font-size:0.93rem">${renderTextMath(ch.prompt)}</p>
          ${bodyHtml}
          <div class="feedback-slot" data-fb="${ch.id}"></div>
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
            <button class="button ghost" data-hint-btn="${ch.id}" data-hint-idx="0">${ic("bulb")} 查看提示 (0/${ch.hints.length})</button>
            <button class="button ghost" data-explain-btn="${ch.id}">展开解析</button>
          </div>
          <div data-hint-slot="${ch.id}"></div>
          <div data-explain-slot="${ch.id}" hidden>
            <div class="explain-box"><strong>题目解析：</strong>${renderTextMath(ch.explanation)}
              ${mixed ? `<a class="button quiet" href="#/learn/${ch.lessonId}">复习 ${escapeHtml(ch.lessonId.toUpperCase())}</a>` : ""}
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  root.innerHTML = `
    ${pageHead({
      kicker: "// PRACTICE & CTF ARENA",
      ghost: "PRACTICE",
      title: selectedLesson ? `${selectedLesson.code} · 本课练习` : "随堂测试与 CTF 实战",
      desc: selectedLesson ? STARTERS[selectedLesson.id].title : "选择一讲，从概念辨析练到综合应用。混合自测会打乱各讲的应用题。",
      actions: `
        ${selectedLesson ? `<a class="button dark" href="#/learn/${selectedLesson.id}">返回讲义</a>` : ""}
        ${!selectedLesson || selectedLesson.labId === "exgcd-suite" ? `<button class="button dark" id="btn-open-lab-modal">${ic("lab")} 打开 ExGCD 实验台</button>` : ""}
      `,
    })}

    <div style="margin-bottom:16px">
      <nav class="tabs-pill" aria-label="练习分类">
        ${[
          ["all", `全部 (${CHALLENGES.length})`],
          ["mixed", "混合自测"],
          ["ctf", "CTF 与计算实验"],
          ["proof", "推导与短证明"],
        ].map(([id, label]) => `
          <a class="tab-btn ${id === filter ? "active" : ""}" data-filter="${id}"
            ${id === filter ? 'aria-current="page"' : ""}
            href="${id === "all" ? "#/practice" : `#/practice/${id}`}">${label}</a>`
        ).join("")}
      </nav>
      <div class="practice-tools field">
        <label for="lesson-picker">按讲选择</label>
        <select id="lesson-picker">
          <option value="">选择课程（共 ${Object.keys(LESSONS).length} 讲）</option>
          ${LEARNING_PATH.map((stage) => `<optgroup label="${escapeHtml(stage.title)}">
            ${stage.lessons.map((l) => `<option value="${l.id}" ${l.id === filter ? "selected" : ""}>${l.code} · ${escapeHtml(STARTERS[l.id].title)}</option>`).join("")}
          </optgroup>`).join("")}
        </select>
        <span id="practice-count" role="status"></span>
      </div>
    </div>
    ${pagination}
    <div class="challenge-list">${cardsHtml || `<p>${selectedLesson?.code || "当前分类"} 暂无配套练习。</p>`}</div>
    ${pagination}
  `;

  root.querySelector("#lesson-picker").addEventListener("change", (event) => {
    window.location.hash = event.target.value ? "#/practice/" + event.target.value : "#/practice";
  });
  const refreshProgress = (id) => {
    const count = filtered.filter((ch) => isChallengeSolved(ch.id)).length;
    root.querySelector("#practice-count").textContent = `当前已完成 ${count} / ${filtered.length} 题`;
    if (!id) return;
    const card = root.querySelector(`[data-ch-id="${id}"]`);
    card.classList.add("solved");
    const pill = card.querySelector(".pill");
    pill.dataset.tone = "nature";
    pill.lastChild.textContent = "已通关";
  };
  refreshProgress();
  root.querySelector("#btn-open-lab-modal")?.addEventListener("click", () => {
    openLabModal(selectedLesson?.id);
  });

  // 单选题判分
  root.querySelectorAll("[data-mcq]").forEach((listEl) => {
    const chId = listEl.dataset.mcq;
    const ch = CHALLENGES.find((c) => c.id === chId);
    listEl.querySelectorAll("[data-opt]").forEach((optBtn) => {
      optBtn.addEventListener("click", () => {
        const key = optBtn.dataset.opt;
        const ok = key === ch.correctKey;
        listEl.querySelectorAll("[data-opt]").forEach((b) => {
          b.classList.remove("selected", "correct", "wrong");
        });
        optBtn.classList.add(ok ? "correct" : "wrong");
        const fb = root.querySelector(`[data-fb="${chId}"]`);
        if (ok) {
          markChallengeSolved(chId);
          refreshProgress(chId);
          fb.innerHTML = `<div class="feedback-msg ok">回答正确 ✓ 已记录通关状态。</div>`;
          root.querySelector(`[data-explain-slot="${chId}"]`).hidden = false;
          showToast(`${ch.code} 通关 ✓`);
        } else {
          recordChallengeAttempt(chId);
          fb.innerHTML = `<div class="feedback-msg err">回答有误，可点击“查看提示”再试一次。</div>`;
        }
      });
    });
  });

  // 填空 / Flag / 贝祖等式题校验
  root.querySelectorAll("[data-form]").forEach((form) => {
    const chId = form.dataset.form;
    const ch = CHALLENGES.find((c) => c.id === chId);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = form.elements.answer.value;
      const fb = root.querySelector(`[data-fb="${chId}"]`);
      if (!val.trim()) {
        fb.innerHTML = `<div class="feedback-msg err">请先输入答案。</div>`;
        return;
      }

      if (ch.kind === "bezout") {
        const parts = val.trim().replace(/[()（）]/g, "").split(/[\s,，]+/).filter(Boolean);
        if (parts.length !== 2 || !/^-?\d+$/.test(parts[0]) || !/^-?\d+$/.test(parts[1])) {
          fb.innerHTML = `<div class="feedback-msg err">请输入一对整数 u, v（例如 10245, -8404）。</div>`;
          return;
        }
        const a = BigInt(ch.bezout.a);
        const b = BigInt(ch.bezout.b);
        const g = BigInt(ch.bezout.g);
        const u = BigInt(parts[0]);
        const v = BigInt(parts[1]);
        const lhs = a * u + b * v;
        if (lhs === g) {
          markChallengeSolved(chId);
          refreshProgress(chId);
          const isStd = u === BigInt(ch.bezout.stdU) && v === BigInt(ch.bezout.stdV);
          const note = isStd ? "（标准 ExGCD 特解）" : "（合法平移通解，同样满足贝祖等式）";
          fb.innerHTML = `<div class="feedback-msg ok">等式验证通过 ✓ ${a}×(${u}) + ${b}×(${v}) = ${g} ${note}</div>`;
          root.querySelector(`[data-explain-slot="${chId}"]`).hidden = false;
          showToast(`${ch.code} 通关 ✓`);
        } else {
          recordChallengeAttempt(chId);
          fb.innerHTML = `<div class="feedback-msg err">等式不成立：${a}×(${u}) + ${b}×(${v}) = ${lhs} ≠ ${g}。</div>`;
        }
        return;
      }

      const ok = verifyAnswerHash(val, ch.answerSha256, false);
      if (ok) {
        markChallengeSolved(chId);
        refreshProgress(chId);
        fb.innerHTML = `<div class="feedback-msg ok">校验通过 ✓ 答案正确！已记录通关状态。</div>`;
        root.querySelector(`[data-explain-slot="${chId}"]`).hidden = false;
        showToast(`${ch.code} 通关 ✓`);
      } else {
        recordChallengeAttempt(chId);
        fb.innerHTML = `<div class="feedback-msg err">答案不匹配（注意负号、格式与大小写），建议用实验台或 Python 验算。</div>`;
      }
    });
  });

  // 科研短证明：实时 Markdown + LaTeX 安全预览（禁用原始 HTML）与草稿持久化
  root.querySelectorAll("[data-proof-input]").forEach((ta) => {
    const chId = ta.dataset.proofInput;
    const preview = root.querySelector(`[data-proof-preview="${chId}"]`);
    ta.addEventListener("input", () => {
      setProofDraft(chId, ta.value);
      if (!preview) return;
      const val = ta.value.trim();
      preview.innerHTML = val
        ? renderMarkdownMath(val, { allowHtml: false })
        : `<span class="kicker">实时预览（Markdown + LaTeX）</span>`;
    });
  });

  root.querySelectorAll("[data-rubric-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const slot = root.querySelector(`[data-rubric-slot="${btn.dataset.rubricBtn}"]`);
      if (!slot) return;
      slot.hidden = !slot.hidden;
      btn.textContent = slot.hidden ? "对照评分标准自检" : "收起评分标准";
    });
  });
  root.querySelectorAll("[data-proof-done]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chId = btn.dataset.proofDone;
      const ch = CHALLENGES.find((c) => c.id === chId);
      markChallengeSolved(chId);
      refreshProgress(chId);
      const fb = root.querySelector(`[data-fb="${chId}"]`);
      fb.innerHTML = `<div class="feedback-msg ok">已记录自评结果。可展开解析复核关键步骤。</div>`;
      root.querySelector(`[data-rubric-slot="${chId}"]`).hidden = false;
      showToast(`${ch.code} 已标记完成 ✓`);
    });
  });

  // 渐进提示
  root.querySelectorAll("[data-hint-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chId = btn.dataset.hintBtn;
      const ch = CHALLENGES.find((c) => c.id === chId);
      const nextIdx = Math.min(Number(btn.dataset.hintIdx) + 1, ch.hints.length);
      btn.dataset.hintIdx = String(nextIdx);
      btn.innerHTML = `${ic("bulb")} 查看提示 (${nextIdx}/${ch.hints.length})`;
      const slot = root.querySelector(`[data-hint-slot="${chId}"]`);
      slot.innerHTML = ch.hints
        .slice(0, nextIdx)
        .map((h, i) => `<div class="hint-box"><strong>提示 ${i + 1}：</strong>${renderTextMath(h)}</div>`)
        .join("");
    });
  });

  // 展开解析
  root.querySelectorAll("[data-explain-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const slot = root.querySelector(`[data-explain-slot="${btn.dataset.explainBtn}"]`);
      slot.hidden = !slot.hidden;
      btn.textContent = slot.hidden ? "展开解析" : "收起解析";
    });
  });
}

/* ==========================================================================
   4. 阶段考试（#/exam）
   ========================================================================== */
let stopExamClock = null;

export function clearExamTimer() {
  stopExamClock?.();
  stopExamClock = null;
}

export function renderExamList(root, examId) {
  clearExamTimer();
  const state = getState();
  const exams = examId ? EXAMS.filter((exam) => exam.id === examId) : EXAMS;
  const history = examId ? state.examHistory.filter((record) => record.examId === examId) : state.examHistory;

  const examCards = exams.map(
    (ex) => `
    <article class="panel-hi" style="padding:20px">
      <div class="challenge-top">
        <div>
          <span class="kicker">${ex.code} // ${ex.questions.length} 题 · 限时 ${ex.durationMinutes} 分钟 · 及格线 ${ex.passScore} 分</span>
          <h3 style="margin-top:6px;font-size:1.12rem">${escapeHtml(ex.title)}</h3>
        </div>
        <button class="button primary" data-start-exam="${ex.id}">${ic("play")} 开始考试</button>
      </div>
      <p style="color:var(--muted);font-size:0.9rem">${escapeHtml(ex.description)}</p>
    </article>
  `
  ).join("");

  const historyRows = history.length
    ? `
      <table class="data-table">
        <thead>
          <tr>
            <th>时间</th>
            <th>试卷</th>
            <th>得分</th>
            <th>用时</th>
            <th>结果</th>
            <th>复盘</th>
          </tr>
        </thead>
        <tbody>
          ${history
            .map(
              (r, index) => `
              <tr>
                <td class="history-time">${new Date(r.submittedAt).toLocaleString("zh-CN")}</td>
                <td class="history-name">${escapeHtml(r.title)}</td>
                <td class="history-score">${Number(r.score)} / ${Number(r.total)} (${Number(r.percent)}%)</td>
                <td>${Math.floor(r.durationSec / 60)}分 ${r.durationSec % 60}秒</td>
                <td><span class="pill" data-tone="${r.passed ? "nature" : "fire"}"><i></i>${r.passed ? "通过" : "未通过"}</span></td>
                <td>${r.details?.length ? `<button class="button quiet" data-review="${index}">逐题复盘</button>` : "旧记录仅存总分"}</td>
              </tr>
            `
            )
            .join("")}
        </tbody>
      </table>
    `
    : `<p style="color:var(--muted);font-size:0.9rem">暂无考试记录。</p>`;

  root.innerHTML = `
    ${pageHead({
      kicker: "// EXAM CENTER",
      ghost: "EXAM",
      title: "阶段考试与随堂测验",
      desc: "独立计时作答、交卷自动判分、逐题错题复盘，成绩自动保存在本地浏览器。",
      actions: `
        ${examId ? '<a class="button dark" href="#/exam">全部试卷</a>' : ""}
        ${history.length ? '<button type="button" class="button dark" id="go-history">查看历史成绩</button>' : ""}`,
    })}

    <div class="prose">
      ${examCards || '<p>找不到这份试卷。<a class="button quiet" href="#/exam">查看全部测验</a></p>'}
      <section class="panel exam-history">
        <div class="panel-head"><h3 tabindex="-1">历史成绩单</h3></div>
        <div class="panel-body" style="overflow-x:auto">${historyRows}</div>
      </section>
    </div>
  `;

  root.querySelector("#go-history")?.addEventListener("click", () => {
    const title = root.querySelector(".exam-history h3");
    title.focus({ preventScroll: true });
    title.scrollIntoView({ behavior: "instant", block: "start" });
  });
  root.querySelectorAll("[data-start-exam]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const exam = EXAMS.find((e) => e.id === btn.dataset.startExam);
      if (exam) renderExamSession(root, exam, examId);
    });
  });
  root.querySelectorAll("[data-review]").forEach((btn) => {
    btn.addEventListener("click", () => renderExamResult(root, history[Number(btn.dataset.review)], examId));
  });
  window.scrollTo({ top: 0, behavior: "instant" });
}

function renderExamSession(root, exam, examId) {
  clearExamTimer();
  const totalSec = exam.durationMinutes * 60;
  const startTime = Date.now();
  const deadline = startTime + totalSec * 1000;
  const answers = {};

  const formatSec = (s) => {
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  const questionsHtml = exam.questions
    .map((q, idx) => {
      const inputArea =
        q.kind === "mcq"
          ? `
          <div class="option-list" data-exam-q="${q.id}">
            ${q.options
              .map(
                (opt) => `
                <button type="button" class="option-btn" data-opt="${opt.key}">
                  <span class="option-key">${opt.key}</span>
                  <span>${renderTextMath(opt.text)}</span>
                </button>
              `
              )
              .join("")}
          </div>
        `
          : `
          <div class="answer-bar">
            <input type="text" data-exam-input="${q.id}" placeholder="${escapeHtml(q.placeholder || "输入答案")}" autocomplete="off">
          </div>
        `;
      return `
        <article class="panel challenge-card">
          <div class="challenge-top">
            <span class="kicker">Q${idx + 1} // ${q.points} 分</span>
            <span class="tag">${q.kind === "mcq" ? "单选题" : "计算填空"}</span>
          </div>
          <p style="font-size:0.96rem;margin-top:4px">${renderTextMath(q.prompt)}</p>
          ${inputArea}
        </article>
      `;
    })
    .join("");

  root.innerHTML = `
    <div class="exam-bar">
      <div>
        <span class="kicker">${exam.code}</span>
        <div style="font-weight:800">${escapeHtml(exam.title)}</div>
      </div>
      <div style="display:flex;align-items:center;gap:14px">
        <div style="display:flex;align-items:center;gap:6px">
          ${ic("clock")}
          <span class="timer-val" id="exam-timer">${formatSec(totalSec)}</span>
        </div>
        <button class="button primary" id="btn-submit-exam">交卷判分</button>
        <button class="button ghost" id="btn-cancel-exam">退出</button>
      </div>
    </div>

    <div class="challenge-list">${questionsHtml}</div>
  `;

  root.querySelectorAll("[data-exam-q]").forEach((listEl) => {
    const qId = listEl.dataset.examQ;
    listEl.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (checkTime()) return;
        answers[qId] = btn.dataset.opt;
        listEl.querySelectorAll("[data-opt]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
      });
    });
  });

  root.querySelectorAll("[data-exam-input]").forEach((input) => {
    input.addEventListener("input", () => {
      if (checkTime()) return;
      answers[input.dataset.examInput] = input.value;
    });
  });

  let finished = false;
  function submitExam() {
    if (finished) return;
    finished = true;
    clearExamTimer();
    const now = Date.now();
    const record = gradeExam(exam, answers, startTime, now);
    saveExamResult(record);
    renderExamResult(root, record, examId);
    showToast(now >= deadline ? "时间到，已按截止前的作答交卷" : "已交卷，可查看逐题解析");
  }

  // 标签页休眠时浏览器会合并计时回调。每次按截止时刻重新计算，作答前也核验。
  const timer = root.querySelector("#exam-timer");
  function checkTime() {
    if (finished) return true;
    const remaining = secondsRemaining(deadline, Date.now());
    if (!remaining) {
      submitExam();
      return true;
    }
    timer.textContent = formatSec(remaining);
    timer.classList.toggle("urgent", remaining <= 60);
    return false;
  }

  root.querySelector("#btn-submit-exam").addEventListener("click", submitExam);
  root.querySelector("#btn-cancel-exam").addEventListener("click", () => {
    if (!checkTime()) renderExamList(root, examId);
  });
  const interval = setInterval(checkTime, 1000);
  document.addEventListener("visibilitychange", checkTime);
  window.addEventListener("pageshow", checkTime);
  window.addEventListener("focus", checkTime);
  stopExamClock = () => {
    clearInterval(interval);
    document.removeEventListener("visibilitychange", checkTime);
    window.removeEventListener("pageshow", checkTime);
    window.removeEventListener("focus", checkTime);
  };
  root.querySelector(".exam-bar").scrollIntoView({ block: "start", behavior: "instant" });
}

function renderExamResult(root, record, examId) {
  const { details, score, total, percent, passed, durationSec, passScore } = record;
  const exam = EXAMS.find((item) => item.id === record.examId);
  const mistakes = details.filter((item) => !item.correct).length;
  const reviewHtml = details.map((item, index) => {
    const { correct, prompt, points, answer, explanation, options, correctKey, lessonId } = item;
    const optionText = (key) => options?.find((option) => option.key === key)?.text;
    const selected = optionText(answer);
    return `
      <article class="panel challenge-card" data-result="${correct ? "correct" : "wrong"}">
        <div class="challenge-top">
          <span class="kicker">Q${index + 1} // ${correct ? Number(points) : 0} 分</span>
          <span class="pill" data-tone="${correct ? "nature" : "fire"}"><i></i>${correct ? "正确" : "错误"}</span>
        </div>
        <p>${renderTextMath(prompt)}</p>
        ${options?.length ? `<details class="review-options"><summary>查看原题选项</summary>
          ${options.map((option) => `<p>${escapeHtml(option.key)}　${renderTextMath(option.text)}</p>`).join("")}
        </details>` : ""}
        <div class="feedback-msg ${correct ? "ok" : "err"}">你的作答　${escapeHtml(answer || "未作答")} ${selected ? renderTextMath(selected) : ""}</div>
        <div class="explain-box">
          ${correctKey ? `<p><strong>正确选项　${escapeHtml(correctKey)}</strong> ${renderTextMath(optionText(correctKey))}</p>` : ""}
          <p>${renderTextMath(explanation)}</p>
          ${Object.hasOwn(LESSONS, lessonId) ? `<a class="button quiet" href="#/learn/${escapeHtml(lessonId)}">复习 ${LESSONS[lessonId].code}</a>` : ""}
        </div>
      </article>`;
  }).join("");

  root.innerHTML = `
    ${pageHead({
      kicker: `// ${record.title} · 成绩单`,
      ghost: `${percent}%`,
      title: `${passed ? "考试通过" : "未达及格线"}　${score} / ${total} 分`,
      desc: `得分率 ${percent}% · 用时 ${Math.floor(durationSec / 60)} 分 ${durationSec % 60} 秒 · 及格线 ${passScore}%`,
      actions: `
        ${mistakes ? `<button class="button dark" id="btn-wrong-only" aria-pressed="false">只看错题（${mistakes}）</button>` : ""}
        ${exam ? '<button class="button dark" id="btn-retry-exam">重新考试</button>' : ""}
        <button class="button dark" id="btn-back-exams">${examId ? "查看本卷成绩" : "返回考试中心"}</button>`,
    })}
    <div class="challenge-list">${reviewHtml}</div>
  `;

  root.querySelector("#btn-wrong-only")?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    const enabled = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(enabled));
    button.textContent = enabled ? "显示全部题目" : `只看错题（${mistakes}）`;
    root.querySelectorAll('[data-result="correct"]').forEach((card) => { card.hidden = enabled; });
  });
  root.querySelector("#btn-retry-exam")?.addEventListener("click", () => renderExamSession(root, exam, examId));
  root.querySelector("#btn-back-exams").addEventListener("click", () => renderExamList(root, examId));
  window.scrollTo({ top: 0, behavior: "instant" });
}

/* ==========================================================================
   5. 讲课模式（#/lecture/:lessonId）
   ========================================================================== */
export function openLabModal(lessonId) {
  openModal(`
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h2 id="dlg-title" style="font-size:1.05rem">现场演示：交互式密码实验台</h2>
      <button class="orb" id="btn-close-modal" aria-label="关闭弹窗">${ic("close")}</button>
    </div>
    <div id="modal-lab-mount"></div>
  `);
  renderExgcdLab(document.getElementById("modal-lab-mount"), lessonId);
  document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
}

export function openAnimModal(lessonId, experimentSection) {
  const dlg = document.getElementById("modal");
  if (!dlg) return;
  const experiments = experimentSection ? lessonExperiments(lessonId) : [];
  const active = experiments.find((item) => item.section === experimentSection) ?? experiments[0];
  openModal(`
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h2 id="dlg-title" style="font-size:1.05rem">${active ? "本讲实验" : "数学概念动画"}</h2>
      <button class="orb" id="btn-close-modal" aria-label="关闭弹窗">${ic("close")}</button>
    </div>
    ${experiments.length > 1 ? `<div class="field experiment-switch">
      <label for="experiment-picker">切换实验</label>
      <select id="experiment-picker">
        ${experiments.map((item) => `<option value="${item.section}" ${item === active ? "selected" : ""}>${item.section} · ${escapeHtml(item.title)}</option>`).join("")}
      </select></div>` : ""}
    <div id="modal-anim-mount"></div>
  `);
  const mount = document.getElementById("modal-anim-mount");
  if (!mount) return;
  let unmount = mountLessonAnimation(mount, lessonId, active?.section);
  dlg.querySelector("#experiment-picker")?.addEventListener("change", (event) => {
    unmount();
    unmount = mountLessonAnimation(mount, lessonId, event.target.value);
  });
  const onClose = () => {
    // 原生 close 异步派发，快速重开时旧事件可能晚于新播放器挂载。
    if (dlg.open && mount.isConnected) return;
    unmount();
    dlg.removeEventListener("close", onClose);
  };
  dlg.addEventListener("close", onClose);
  document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
}

export function renderLecture(root, lessonId) {
  if (lessonId === "m1-l1") {
    showToast("原 M1-01 已拆分为 NT-01 与 NT-02，已为你打开 NT-01 讲课模式");
  }
  const lesson = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : LESSONS[DEFAULT_LESSON_ID];
  const slides = lesson.slides || [];
  const hasAnimation = hasLessonAnimation(lesson.id);
  const experiments = lessonExperiments(lesson.id);
  const hasLab = lesson.labId === "exgcd-suite" || experiments.length > 0;
  let idx = Math.min(Math.max(0, getLectureSlide(lesson.id)), Math.max(0, slides.length - 1));
  const showLab = () => {
    if (experiments.length) openAnimModal(lesson.id, String(idx + 1).padStart(2, "0"));
    else openLabModal(lesson.id);
  };

  const draw = () => {
    setLectureSlide(lesson.id, idx);
    const s = slides[idx];
    const pct = slides.length ? Math.round(((idx + 1) / slides.length) * 100) : 100;

    root.innerHTML = `
      <div class="lecture-shell">
        <header class="lecture-top">
          <div style="display:flex;align-items:center;gap:12px">
            <span class="pill" data-tone="electric"><i></i>LECTURE MODE</span>
            <span class="mono" style="font-size:0.86rem;color:var(--muted)">${lesson.code} · ${escapeHtml(lesson.title)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            ${hasAnimation ? `<button class="button primary" id="lec-open-anim">${ic("play")} 数学动画 (A)</button>` : ""}
            ${hasLab ? `<button class="button quiet" id="lec-open-lab">${ic("lab")} 打开实验台 (L)</button>` : ""}
            <a class="button quiet" href="#/learn/${lesson.id}">${ic("close")} 退出讲课 (Esc)</a>
          </div>
        </header>

        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>

        <main class="lecture-stage" id="main-content" tabindex="-1">
          <section class="slide-card">
            <span class="cross cross-tl"></span>
            <span class="cross cross-br"></span>
            <div>
              <span class="kicker" style="color:var(--accent-text)">${escapeHtml(s.kicker)}</span>
              <h2 style="margin-top:8px">${escapeHtml(s.title)}</h2>
            </div>
            <div class="slide-body ${s.md ? "md-body" : ""}">${s.md ? renderMarkdownMath(s.md) : s.body}</div>
            ${
              s.revealTitle
                ? `
                <div>
                  <button class="button quiet reveal-btn" id="lec-reveal-btn">${ic("bulb")} ${renderTextMath(s.revealTitle)}</button>
                  <div class="explain-box" id="lec-reveal-box" hidden>${renderTextMath(s.revealContent)}</div>
                </div>
              `
                : `<div></div>`
            }
          </section>
        </main>

        <footer class="lecture-foot">
          <span class="mono" style="font-size:0.84rem;color:var(--muted)">快捷键：← 上一页 · → 下一页${hasAnimation ? " · A 数学动画" : ""}${hasLab ? " · L 打开实验台" : ""} · Esc 退出</span>
          <div style="display:flex;align-items:center;gap:12px">
            <button class="orb" id="lec-prev" ${idx === 0 ? "disabled" : ""} aria-label="上一页">${ic("left")}</button>
            <span class="mono" style="font-weight:700">${idx + 1} / ${slides.length}</span>
            <button class="orb" id="lec-next" ${idx >= slides.length - 1 ? "disabled" : ""} aria-label="下一页">${ic("right")}</button>
          </div>
        </footer>
      </div>
    `;

    root.querySelector("#lec-prev")?.addEventListener("click", () => {
      if (idx > 0) {
        idx -= 1;
        draw();
      }
    });
    root.querySelector("#lec-next")?.addEventListener("click", () => {
      if (idx < slides.length - 1) {
        idx += 1;
        draw();
      }
    });
    root.querySelector("#lec-open-anim")?.addEventListener("click", () => openAnimModal(lesson.id));
    root.querySelector("#lec-open-lab")?.addEventListener("click", showLab);
    root.querySelector("#lec-reveal-btn")?.addEventListener("click", () => {
      const box = root.querySelector("#lec-reveal-box");
      if (box) box.hidden = !box.hidden;
    });
  };

  draw();

  // 返回清理函数供路由器切换时卸载键盘监听
  const onKey = (e) => {
    const dlg = document.getElementById("modal");
    if (dlg?.open || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (e.target.isContentEditable || e.target.closest?.("input, select, textarea")) return;
    if (e.key === " " && e.target.closest?.("button, a[href], summary")) return;
    if (e.key === "ArrowRight" || e.key === " ") {
      if (idx < slides.length - 1) {
        e.preventDefault();
        idx += 1;
        draw();
      }
    } else if (e.key === "ArrowLeft") {
      if (idx > 0) {
        e.preventDefault();
        idx -= 1;
        draw();
      }
    } else if (hasAnimation && (e.key === "a" || e.key === "A")) {
      e.preventDefault();
      openAnimModal(lesson.id);
    } else if (hasLab && (e.key === "l" || e.key === "L")) {
      e.preventDefault();
      showLab();
    } else if (e.key === "Escape") {
      window.location.hash = `#/learn/${lesson.id}`;
    }
  };
  window.addEventListener("keydown", onKey);
  return () => {
    window.removeEventListener("keydown", onKey);
    closeModal();
  };
}
