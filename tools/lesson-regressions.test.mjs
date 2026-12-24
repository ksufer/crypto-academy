import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { getAllLessons, LESSONS } from "../site/js/data/curriculum.js";
import { CHALLENGES } from "../site/js/data/practice.js";
import { parseLessonMarkdown, renderMarkdownMath, renderTextMath } from "../site/js/rich.js";

test("已发布课程按大纲顺序提供可渲染的独立讲义、讲课问答和本课练习", async () => {
  const ready = getAllLessons().filter((entry) => entry.status === "ready");
  assert.deepEqual(Object.keys(LESSONS), ready.map((entry) => entry.id));
  assert.equal(new Set(CHALLENGES.map((item) => item.id)).size, CHALLENGES.length);
  for (const { id } of ready) {
    const lesson = LESSONS[id];
    const url = new URL(`../site/${lesson.contentPath}`, import.meta.url);
    const sections = parseLessonMarkdown(await readFile(url, "utf8"));
    assert.ok(sections.length && lesson.objectives.length && lesson.slides.length, id);
    assert.equal(new Set(sections.map((s) => s.idx)).size, sections.length, id);
    const exercises = CHALLENGES.filter((item) => item.lessonId === id);
    assert.ok(exercises.length > 0, id);
    for (const text of [...sections.map((s) => s.md), ...lesson.slides.map((s) => s.md)]) {
      assert.ok(text?.trim(), id);
      assert.doesNotMatch(renderMarkdownMath(text), /class="katex-error"/, id);
    }
    for (const slide of lesson.slides.filter((s) => s.revealTitle)) {
      assert.ok(slide.revealContent, id);
      assert.doesNotMatch(renderTextMath(slide.revealContent), /class="katex-error"/, id);
    }
  }
});

test("SY-01 的抽样箭头与概率是两条完整的行内公式", () => {
  const sample = String.raw`x \xleftarrow{\$} \Omega`;
  const probability = String.raw`\Pr[E] = \frac{|E|}{|\Omega|}`;
  const source = `记作 $${sample}$，此时 $${probability}$。`;
  for (const html of [
    renderMarkdownMath(source),
    renderMarkdownMath(source, { allowHtml: false }),
    renderTextMath(source),
  ]) {
    const expressions = [...html.matchAll(/<annotation encoding="application\/x-tex">([^<]*)<\/annotation>/g)];
    assert.deepEqual(expressions.map((match) => match[1]), [sample, probability]);
  }
});

test("草稿保留 Markdown 和代码，并将用户写的 HTML 标签显示为文本", () => {
  const source = "**证明** <b>草稿</b> `$x$` [资料](https://example.org/notes)";
  const html = renderMarkdownMath(source, { allowHtml: false });
  assert.match(html, /<strong>证明<\/strong>/);
  assert.match(html, /&lt;b&gt;草稿&lt;\/b&gt;/);
  assert.ok(html.includes("<code>$x$</code>"));
  assert.ok(html.includes('<a href="https://example.org/notes">资料</a>'));
});

test("预览草稿时只显示外部图片的说明文字", () => {
  const html = renderMarkdownMath("![实验结果](https://example.org/figure.png)", { allowHtml: false });
  assert.match(html, /实验结果/);
  assert.doesNotMatch(html, /<img|example\.org/);
});

test("拒绝含非文本草稿的导入，保留全部已有记录", async (t) => {
  const data = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  const { exportStateJson, importStateJson } = await import("../site/js/state.js");
  importStateJson(JSON.stringify({
    version: 1,
    completedLessons: ["m1-l1", "la-02"],
    proofDrafts: { proof: "已有证明" },
  }));
  const snapshot = exportStateJson();
  const state = JSON.parse(snapshot);
  assert.equal(state.version, 2);
  assert.deepEqual(state.legacyCompletedLessons, ["m1-l1"]);
  assert.deepEqual(state.completedLessons, ["la-02"]);
  assert.throws(() => importStateJson(JSON.stringify({
    completedLessons: [],
    proofDrafts: { proof: "新证明", other: 7 },
  })), /草稿/);
  assert.equal(exportStateJson(), snapshot);
  assert.deepEqual(JSON.parse(data.get("crypto_academy.state.v1")), state);
});
