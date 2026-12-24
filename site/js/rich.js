/**
 * rich.js — 讲义、课件与草稿共用的离线 Markdown 和 LaTeX 渲染。
 */
import { marked, Renderer } from "../vendor/marked/marked.esm.js";
import katex from "../vendor/katex/katex.mjs";

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderTex(expr, displayMode) {
  const math = katex.renderToString(expr.trim(), {
    displayMode,
    throwOnError: false,
    strict: "ignore",
    trust: false,
  });
  return displayMode ? '<span class="katex-block-wrap">' + math + "</span>" : math;
}

// 先保留代码，再识别数学分隔符。TeX 内的反斜线及其后一个字符作为整体读取，
// 因此 \$ 和 \\ 都不会截断 $...$。表格中的数学竖线也要先于 Markdown 分栏处理。
const richParts = new RegExp([
  /(?<fence>`{3,}|~{3,})[\s\S]*?\k<fence>/,       // 围栏代码
  /(?<ticks>`+)[^\n]*?\k<ticks>/,                  // 行内代码
  /\$\$(?<display>(?:\\[\s\S]|(?!\$\$)[^\\])+?)\$\$/,
  /\\\[(?<bracket>[\s\S]+?)\\\]/,
  /\$(?!\$)(?<inline>(?:\\[^\n]|[^$\\\n])+?)\$/,
  /\\\((?<paren>[\s\S]+?)\\\)/,
  /\\[^\n]/,                                      // 公式外的转义字符
].map((part) => part.source).join("|"), "g");

function prepareMath(source) {
  let marker = "\uE000";
  while (source.includes(marker)) marker += "\uE000";
  const math = [];
  const text = source.replace(richParts, (...args) => {
    const raw = args[0];
    const { display, bracket, inline, paren } = args.at(-1);
    const expr = display ?? bracket ?? inline ?? paren;
    if (expr === undefined) return raw;
    const block = display !== undefined || bracket !== undefined;
    const placeholder = marker + math.length + "\uE001";
    math.push({ expr, block, raw });
    return placeholder;
  });
  return {
    text,
    math,
    pattern: new RegExp(marker + "(\\d+)\\uE001", "g"),
  };
}

function safeUrl(href, image) {
  try {
    const url = new URL(href, globalThis.document?.baseURI ?? "https://localhost/");
    if (image && url.origin !== globalThis.location?.origin) return null;
    const allowed = url.protocol === "https:" || url.protocol === "http:" ||
      (!image && url.protocol === "mailto:");
    return allowed ? escapeHtml(href) : null;
  } catch {
    return null;
  }
}

class MathRenderer extends Renderer {
  constructor(prepared) {
    super();
    this.prepared = prepared;
  }

  text(token) {
    if (token.tokens) return this.parser.parseInline(token.tokens);
    const text = super.text(token);
    return text.replace(this.prepared.pattern, (_, index) => {
      const { expr, block } = this.prepared.math[index];
      return renderTex(expr, block);
    });
  }

  table(token) {
    const table = super.table(token).replace("<table>", '<table class="data-table">');
    return '<div class="table-scroll">' + table + "</div>\n";
  }
}

// 可编辑草稿只接受 Markdown 产生的结构，链接及图片由允许的协议单独构造。
// 数学标记只在正文文本节点内还原，永远不参与 HTML 属性的拼接。
class DraftRenderer extends MathRenderer {
  html(token) {
    return escapeHtml(token.text);
  }

  text(token) {
    return super.text({ ...token, escaped: false });
  }

  link(token) {
    const label = this.parser.parseInline(token.tokens);
    const href = safeUrl(token.href, false);
    if (href === null) return label;
    const title = token.title ? ' title="' + escapeHtml(token.title) + '"' : "";
    return '<a href="' + href + '"' + title + ">" + label + "</a>";
  }

  image(token) {
    const alt = escapeHtml(token.text);
    const src = safeUrl(token.href, true);
    if (src === null) return alt;
    const title = token.title ? ' title="' + escapeHtml(token.title) + '"' : "";
    return '<img src="' + src + '" alt="' + alt + '"' + title + ">";
  }
}

export function renderMarkdownMath(source, { allowHtml = true } = {}) {
  const prepared = prepareMath(String(source ?? ""));
  const renderer = allowHtml ? new MathRenderer(prepared) : new DraftRenderer(prepared);
  const sourceText = (value) => value?.replace(prepared.pattern, (_, i) => prepared.math[i].raw);
  return marked.parse(prepared.text, {
    renderer,
    gfm: true,
    walkTokens(token) {
      // 链接目标、标题、代码和原始标签里的美元属于文本，由对应的渲染器转义。
      if (token.type === "link" || token.type === "image") {
        token.href = sourceText(token.href);
        token.title = sourceText(token.title);
      }
      if (["code", "codespan", "html", "image"].includes(token.type)) {
        token.text = sourceText(token.text);
      }
    },
  });
}

export function renderTextMath(source) {
  const prepared = prepareMath(String(source ?? ""));
  const text = escapeHtml(prepared.text).replace(/`([^`\n]+)`/g, "<code>$1</code>");
  return text.replace(prepared.pattern, (_, index) => {
    const { expr, block } = prepared.math[index];
    return renderTex(expr, block);
  });
}

/**
 * 将独立 .md 讲义按二级标题（## ）切分为章节数组：[{ idx, title, md }]
 * 自动跳过围栏代码块（``` / ~~~）内部的 ## 注释行。
 */
export function parseLessonMarkdown(mdText) {
  const lines = String(mdText ?? "").replace(/\r\n/g, "\n").split("\n");
  const sections = [];
  let current = null;
  let inFence = false;
  let fenceChar = "";

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const ch = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = ch;
      } else if (ch === fenceChar) {
        inFence = false;
        fenceChar = "";
      }
    }

    if (!inFence) {
      const h2 = line.match(/^##\s+(.+?)\s*$/);
      if (h2) {
        if (current) sections.push(current);
        const rawTitle = h2[1].trim();
        const numMatch = rawTitle.match(/^(\d{2})\s+(.+)$/);
        const idx = numMatch ? numMatch[1] : String(sections.length + 1).padStart(2, "0");
        const title = numMatch ? numMatch[2].trim() : rawTitle;
        current = { idx, title, lines: [] };
        continue;
      }
    }

    if (current) {
      current.lines.push(line);
    }
  }
  if (current) sections.push(current);

  return sections.map((sec) => ({
    idx: sec.idx,
    title: sec.title,
    md: sec.lines.join("\n").trim(),
  }));
}

const lessonCache = new Map();

/**
 * 动态读取并缓存课程 Markdown 讲义；若课程仍使用内联 sections 则直接返回。
 */
export async function loadLessonSections(lesson) {
  if (!lesson?.contentPath) {
    return lesson?.sections || [];
  }
  if (lessonCache.has(lesson.contentPath)) {
    return lessonCache.get(lesson.contentPath);
  }
  const resp = await fetch(lesson.contentPath);
  if (!resp.ok) {
    throw new Error(`无法加载讲义文件 ${lesson.contentPath}（HTTP ${resp.status}）`);
  }
  const mdText = await resp.text();
  const parsed = parseLessonMarkdown(mdText);
  lessonCache.set(lesson.contentPath, parsed);
  return parsed;
}
