import assert from "node:assert/strict";
import test from "node:test";
import { SECTION_SCENES } from "../site/js/animations.js";

function frameLabels(section, seconds = SECTION_SCENES[section].duration) {
  const labels = [];
  const ctx = {
    beginPath() {}, fillRect() {}, lineTo() {}, moveTo() {},
    restore() {}, save() {}, stroke() {}, strokeRect() {},
    fillText(label) { labels.push(String(label)); },
    measureText(label) { return { width: String(label).length * 8 }; },
  };
  SECTION_SCENES[section].draw(ctx, 960, 360, seconds);
  return labels;
}

test("SY-01 的每一帧只标注均匀密钥的真实单次猜中概率", () => {
  const expected = [2, 3, 4, 6, 8].map((k) => Number((100 / 2 ** k).toFixed(2)));
  for (const second of [0, 2, 4, 6, 8, 9]) {
    const shown = frameLabels("sy-01:01", second)
      .filter((label) => /^\d+(\.\d+)?%$/.test(label))
      .map(parseFloat);
    assert.deepEqual(shown, expected.slice(0, shown.length));
    if (second === 9) assert.deepEqual(shown, expected);
  }
});

test("LA-02 归一化的末两行给出原方程组的解", () => {
  const rows = frameLabels("la-02:03").filter((label) => /^\[\d+, \d+ \| \d+\]$/.test(label));
  const result = rows.slice(-2).map((label) => label.match(/\d+/g).map(Number));
  assert.equal(result.length, 2);
  const [[a, b, x], [c, d, y]] = result;
  assert.deepEqual([a, b, c, d], [1, 0, 0, 1]);
  assert.deepEqual([(2 * x + 3 * y) % 17, (5 * x + y) % 17], [13, 14]);
});

test("LA-03 在正交化的每一行保留面积，最终两向量垂直", () => {
  const labels = frameLabels("la-03:04");
  const vectors = labels.filter((label) => /^\([−\d.]+, [−\d.]+\)$/.test(label))
    .map((label) => label.replaceAll("−", "-").match(/-?\d+(?:\.\d+)?/g).map(Number));
  assert.equal(vectors.length, 3);
  for (const [x, y] of vectors) assert.equal(2 * y - x, 5);
  assert.equal(labels.filter((label) => label.endsWith(" = 5")).length, vectors.length);
  const [lastX, lastY] = vectors.at(-1);
  assert.equal(2 * lastX + lastY, 0);
});

test("NT-06 区分模幂算出的根及其相反数", () => {
  const labels = frameLabels("nt-06:05");
  const root = Number(labels.find((label) => label.startsWith("所得根 x = "))?.split(" = ")[1]);
  const other = Number(labels.find((label) => label.startsWith("另一根 −x ≡ "))?.split(" ≡ ")[1]);
  assert.equal(root, 6 ** 6 % 23);
  assert.equal(other, 23 - root);
  assert.equal(other ** 2 % 23, 6);
});

test("LA-05 尺寸归约各行取最近整数并保持半单位界", () => {
  const numbers = frameLabels("la-05:02").filter((label) => /^[−\d.]+$/.test(label))
    .map((label) => Number(label.replace("−", "-")));
  assert.equal(numbers.length, 12);
  for (let i = 0; i < numbers.length; i += 3) {
    const [coefficient, nearest, remainder] = numbers.slice(i, i + 3);
    assert.equal(nearest, Math.round(coefficient));
    assert.ok(Math.abs(coefficient - nearest - remainder) < 1e-12);
    assert.ok(Math.abs(remainder) <= 0.5);
  }
});

test("LA-05 的柱图展示经典参数下最坏近似界的 log₂", () => {
  const labels = frameLabels("la-05:03");
  const dimensions = labels.filter((label) => /^n=\d+$/.test(label))
    .map((label) => Number(label.slice(2)));
  assert.deepEqual(dimensions, [10, 40, 100, 512]);
  const shown = labels.filter((label) => /^\d+\.\d+$/.test(label)).map(Number);
  assert.deepEqual(shown, dimensions.map((n) => (n - 1) / 2));
});

test("手动步进到对应行或柱时，字幕同步切换", () => {
  const targets = [
    ["sy-01:01", 4, "0.39%", "1/256"],
    ["nt-06:05", 2, "9² ≡ 12", "81 ≡ 12"],
    ["aa-02:05", 1, "{1, 22}", "二阶子群"],
    ["la-02:03", 4, "[1, 0 | 14]", "回代得 x"],
    ["la-03:04", 1, "(0, 2.5)", "半个 b₁"],
    ["la-05:02", 1, "−0.4", "3.6 − 4"],
    ["la-05:03", 3, "n=512", "512 维"],
  ];
  for (const [id, step, label, caption] of targets) {
    const scene = SECTION_SCENES[id];
    const time = scene.steps[step];
    assert.ok(frameLabels(id, time).includes(label), id);
    const cue = scene.cues.findLast((item) => item.t <= time);
    assert.ok(cue?.text.includes(caption), id);
  }
});
