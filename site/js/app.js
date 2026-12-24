/**
 * app.js — 路由、暗色工业侧栏外壳、进度导入导出与全局快捷键
 */

import {
  renderDashboard,
  renderLesson,
  renderPractice,
  renderExamList,
  renderLecture,
  clearExamTimer,
  clearActiveAnimation,
  pageHead,
} from "./views.js";
import { renderResearch } from "./research.js";
import { DEFAULT_LESSON_ID, LESSONS, nextLesson } from "./data/curriculum.js";
import { CHALLENGES } from "./data/practice.js";
import { EXAMS } from "./data/exams.js";
import { exportStateJson, importStateJson, showToast, getState, closeModal } from "./state.js";

function ic(name) {
  return `<svg class="ic" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

let cleanupCurrentView = null;

// 路由会在异步讲义和字体就绪后定位小节，避免刷新时浏览器再次恢复旧的滚动偏移。
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

function parseRoute() {
  const raw = (window.location.hash || "#/").replace(/^#/, "");
  const parts = raw.split("/").filter(Boolean);
  if (parts.length === 0) return { view: "dashboard" };
  if (parts[0] === "modules") return { view: "dashboard", byModule: true };
  if (parts[0] === "learn") return {
    view: "learn", lessonId: parts[1] || DEFAULT_LESSON_ID, section: parts[2],
    returnTo: parts[3] === "from" ? parts[4] : undefined,
  };
  if (parts[0] === "practice") return { view: "practice", filter: parts[1] || "all", page: Number(parts[2]) };
  if (parts[0] === "exam") return { view: "exam", examId: parts[1] };
  if (parts[0] === "research") return { view: "research", phase: parts[1] };
  if (parts[0] === "lecture") return { view: "lecture", lessonId: parts[1] || DEFAULT_LESSON_ID };
  return { view: "dashboard" };
}

function renderShell(route) {
  const root = document.getElementById("app-root");
  if (cleanupCurrentView) {
    cleanupCurrentView();
    cleanupCurrentView = null;
  }
  clearExamTimer();
  clearActiveAnimation();
  window.scrollTo({ top: 0, behavior: "instant" });

  // 讲课模式独立全屏无侧栏
  if (route.view === "lecture") {
    cleanupCurrentView = renderLecture(root, route.lessonId);
    return;
  }

  const currentId = Object.hasOwn(LESSONS, route.lessonId)
    ? route.lessonId : nextLesson(getState())?.id ?? DEFAULT_LESSON_ID;
  const navLink = (href, icon, label, active, meta = "") => `
    <a class="nav-item ${active ? "active" : ""}" href="${href}">
      ${ic(icon)}
      <span>${label}</span>
      ${meta ? `<span class="nav-meta">${meta}</span>` : ""}
    </a>
  `;

  root.innerHTML = `
    <div class="mobile-bar">
      <button class="orb" id="btn-mobile-menu" aria-controls="sidebar" aria-expanded="false" aria-label="打开菜单">${ic("menu")}</button>
      <span class="mono" style="font-weight:800;letter-spacing:0.06em">CRYPTO ACADEMY</span>
      <a class="button primary" style="min-height:32px;padding:4px 10px;font-size:0.78rem" href="#/lecture/${currentId}">讲课</a>
    </div>
    <div class="scrim" id="nav-scrim"></div>

    <div class="shell">
      <aside class="sidebar" id="sidebar" aria-label="主导航">
        <button type="button" class="orb drawer-close" aria-label="关闭菜单">${ic("close")}</button>
        <a class="side-brand" href="#/">
          <div class="brandmark">${ic("brand")}</div>
          <div class="brandword">
            <b>CRYPTO ACADEMY</b>
            <small>MODERN CRYPTO LAB</small>
          </div>
        </a>

        <nav class="side-nav">
          <div class="side-group">// WORKSPACE</div>
          ${navLink("#/", "dash", "学习总览", route.view === "dashboard")}
          ${navLink(`#/learn/${currentId}`, "book", "课程学习", route.view === "learn", `${Object.keys(LESSONS).length} 讲`)}
          ${navLink("#/practice", "target", "随堂测与 CTF", route.view === "practice", `${CHALLENGES.length} 题`)}
          ${navLink("#/exam", "exam", "阶段考试", route.view === "exam", `${EXAMS.length} 卷`)}
          ${navLink("#/research", "lab", "科研项目", route.view === "research")}

          <div class="side-group">// TEACHING</div>
          ${navLink(`#/lecture/${currentId}`, "present", "讲课演示模式", false, "PPT")}
        </nav>

        <div class="side-foot">
          <button class="button quiet" id="btn-theme" aria-pressed="${document.documentElement.dataset.scheme === "dark"}">深色模式</button>
          <div class="side-foot-row">
            <button class="button quiet" id="btn-export">${ic("download")} 导出进度</button>
            <button class="button quiet" id="btn-import">${ic("upload")} 导入进度</button>
          </div>
          <input type="file" id="file-import" accept="application/json" hidden>
        </div>
      </aside>

      <main class="main" id="main-content" tabindex="-1"></main>
    </div>
  `;

  // 移动端抽屉控制
  const sidebar = document.getElementById("sidebar");
  const scrim = document.getElementById("nav-scrim");
  const menuButton = document.getElementById("btn-mobile-menu");
  const main = document.getElementById("main-content");
  const mobileBar = menuButton.closest(".mobile-bar");
  function setDrawer(open) {
    sidebar.classList.toggle("open", open);
    scrim.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    main.inert = open;
    mobileBar.inert = open;
    document.querySelector(".skip").inert = open;
    if (open) sidebar.querySelector(".nav-item.active").focus();
    else if (mobile.matches) menuButton.focus();
  }

  const mobile = matchMedia("(max-width: 820px)");
  const closeDrawer = () => setDrawer(false);
  sidebar.querySelector(".drawer-close").addEventListener("click", closeDrawer);
  const onResize = () => {
    if (sidebar.classList.contains("open")) closeDrawer();
  };
  menuButton.addEventListener("click", () => setDrawer(true));
  scrim.addEventListener("click", closeDrawer);
  sidebar.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("open")) closeDrawer();
  });
  sidebar.addEventListener("click", (event) => {
    if (mobile.matches && event.target.closest("a[href]")) closeDrawer();
  });
  mobile.addEventListener("change", onResize);
  let cleanupPage;
  cleanupCurrentView = () => {
    cleanupPage?.();
    closeModal();
    document.querySelector(".skip").inert = false;
    mobile.removeEventListener("change", onResize);
  };

  const themeButton = document.getElementById("btn-theme");
  themeButton.addEventListener("click", () => {
    const dark = document.documentElement.dataset.scheme !== "dark";
    const scheme = dark ? "dark" : "light";
    document.documentElement.dataset.scheme = scheme;
    themeButton.setAttribute("aria-pressed", String(dark));
    try { localStorage.setItem("crypto-academy-theme", scheme); }
    catch { /* 当前会话仍可切换外观。 */ }
  });

  // 导出/导入学习进度
  document.getElementById("btn-export")?.addEventListener("click", () => {
    const blob = new Blob([exportStateJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `crypto-academy-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("学习进度 JSON 已导出");
  });

  const fileInput = document.getElementById("file-import");
  document.getElementById("btn-import")?.addEventListener("click", () => fileInput?.click());
  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importStateJson(text);
      showToast("进度导入成功");
      renderShell(parseRoute());
    } catch (err) {
      showToast(err.message || "导入失败");
    }
  });

  const mainEl = document.getElementById("main-content");
  if (route.view === "dashboard") renderDashboard(mainEl, route.byModule);
  else if (route.view === "learn") renderLesson(mainEl, route.lessonId, route.section, route.returnTo);
  else if (route.view === "practice") renderPractice(mainEl, route.filter, route.page);
  else if (route.view === "exam") renderExamList(mainEl, route.examId);
  else if (route.view === "research") cleanupPage = renderResearch(mainEl, route.phase, pageHead);
}

document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  const main = document.getElementById("main-content");
  main?.focus();
  main?.scrollIntoView({ block: "start" });
});

window.addEventListener("hashchange", () => renderShell(parseRoute()));
window.addEventListener("DOMContentLoaded", () => {
  if (!window.location.hash) window.location.hash = "#/";
  renderShell(parseRoute());
});
