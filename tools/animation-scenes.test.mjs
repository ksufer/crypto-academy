import assert from "node:assert/strict";
import test from "node:test";
import { SCENES_PART1 } from "../site/js/anim-scenes-part1.js";
import { SCENES_PART2 } from "../site/js/anim-scenes-part2.js";

const scenes = { ...SCENES_PART1, ...SCENES_PART2 };

function drawFrame(id, time, width = 326, height = 182) {
  const labels = [], rectangles = [];
  const ctx = {
    save() {}, restore() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
    arc() {}, stroke() {}, fill() {}, setLineDash() {}, fillRect() {},
    fillText(text) { labels.push(text); },
    strokeRect(x, y, w, h) { rectangles.push({ x, y, w, h }); },
  };
  scenes[id].draw(ctx, width, height, time);
  return { labels, rectangles };
}

test("生日碰撞的字幕停靠点与人数、配对数和概率一致", () => {
  const scene = scenes["sy-01"];
  const [, halfway, fiftyPeople] = scene.cues;
  assert.ok(drawFrame("sy-01", halfway.t).labels.includes("q = 23  配对 253  碰撞率 50.7%"));
  for (const time of [fiftyPeople.t, scene.duration]) {
    assert.ok(drawFrame("sy-01", time).labels.includes("q = 50  配对 1225  碰撞率 97.0%"));
  }
});

test("向量共线时维数才下降，矩阵变换在末帧保持目标面积", () => {
  for (const t of [0, 6.3, 7.19]) {
    assert.ok(drawFrame("la-01", t).labels.some(label => label.startsWith("dim = 2")));
  }
  for (const t of [7.2, 10]) {
    assert.ok(drawFrame("la-01", t).labels.some(label => label.startsWith("dim = 1")));
  }
  for (const t of [6.5, 8.5, 10]) {
    assert.ok(drawFrame("la-02", t).labels.includes("面积缩放 |det(A)| = 2.50"));
  }
  assert.ok(drawFrame("aa-02", 10).labels.includes("|G| = [G:H] × |H| = 3 × 4 = 12"));
});

test("LLL 演示只显示实际基状态，每一步保持体积且降低势能", () => {
  const seen = [];
  for (let tenth = 0; tenth <= 100; tenth++) {
    const { labels } = drawFrame("la-05", tenth / 10);
    const heights = labels.filter(value => /^\d+$/.test(value)).map(Number);
    const volume = heights.reduce((product, h) => product * h, 1);
    const potential = heights.reduce((product, h, i) => product * h ** (3 - i), 1);
    assert.equal(volume, 24);
    assert.ok(labels.includes(`格体积 = 24    势能 D = ${potential}`));
    if (seen.at(-1)?.potential !== potential) seen.push({ heights, potential });
  }
  assert.deepEqual(seen, [
    { heights: [4, 1, 2, 3], potential: 128 },
    { heights: [1, 4, 2, 3], potential: 32 },
    { heights: [1, 2, 4, 3], potential: 16 },
    { heights: [1, 2, 3, 4], potential: 12 },
  ]);
});

test("手机和桌面画布中，异或结果的全部比特均在绘图区内", () => {
  for (const [width, height] of [[260, 146], [300, 170], [326, 182], [720, 310]]) {
    for (const [id, count, result] of [["aa-04", 12, "1100"], ["aa-05", 32, "00011101"]]) {
      const { labels, rectangles } = drawFrame(id, scenes[id].duration, width, height);
      assert.equal(rectangles.length, count);
      assert.equal(labels.slice(-result.length).join(""), result);
      for (const { x, y, w, h } of rectangles) {
        assert.ok(x >= 0 && x + w <= width && y >= 0 && y + h <= height);
      }
    }
  }
});
