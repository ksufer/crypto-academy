import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { getStepTimes } from "../site/js/anim-engine.js";
import { ANIMATION_SCENES, SECTION_SCENES, hasLessonAnimation } from "../site/js/animations.js";
import { getAllLessons } from "../site/js/data/curriculum.js";
import { parseLessonMarkdown } from "../site/js/rich.js";

function captureFrame(scene, time, width, height) {
  const texts = [];
  let align = "left";
  const ctx = {
    save() {},
    restore() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    arc() {},
    arcTo() {},
    clip() {},
    stroke() {},
    fill() {},
    setLineDash() {},
    fillRect() {},
    strokeRect() {},
    createLinearGradient() {
      return { addColorStop() {} };
    },
    createRadialGradient() {
      return { addColorStop() {} };
    },
    measureText(str) {
      return { width: String(str).length * 7.2 };
    },
    set textAlign(v) {
      align = v;
    },
    get textAlign() {
      return align;
    },
    fillText(text, x, y) {
      texts.push({ text: String(text), x, y, align });
    },
  };
  scene.draw(ctx, width, height, time, scene.duration || 9);
  return texts;
}

test("全部讲义与小节均已注册，两种画布上的停靠帧可以绘制且文字锚点未超出纵向范围", async () => {
  const ready = getAllLessons().filter((l) => l.status === "ready");
  assert.equal(ready.length, 42);
  let totalSections = 0;

  for (const entry of ready) {
    assert.ok(hasLessonAnimation(entry.id), `missing main animation: ${entry.id}`);
    const mainScene = ANIMATION_SCENES[entry.id];
    const mainH = mainScene.layout === "stage" ? 246 : 182;
    for (const [w, h] of [
      [326, mainH],
      [760, 380],
    ]) {
      for (const stepTime of getStepTimes(mainScene, mainScene.duration || 10)) {
        const texts = captureFrame(mainScene, stepTime, w, h);
        for (const item of texts) {
          assert.ok(
            item.y >= 2 && item.y <= h - 2,
            `main ${entry.id} @${stepTime}s (${w}x${h}) text ${JSON.stringify(item.text)} y=${item.y} out of [2, ${h - 2}]`
          );
        }
      }
    }

    const mdUrl = new URL(`../site/content/lessons/${entry.id}.md`, import.meta.url);
    const sections = parseLessonMarkdown(await readFile(mdUrl, "utf8"));
    for (const sec of sections) {
      totalSections++;
      const key = `${entry.id}:${sec.idx}`;
      const secScene = SECTION_SCENES[key];
      assert.ok(secScene, `missing section animation: ${key}`);
      const secH = ["flow", "table", "stage"].includes(secScene.layout) ? 246 : 182;
      for (const [w, h] of [
        [326, secH],
        [760, 380],
      ]) {
        for (const stepTime of getStepTimes(secScene, secScene.duration || 9)) {
          const texts = captureFrame(secScene, stepTime, w, h);
          for (const item of texts) {
            assert.ok(
              item.y >= 2 && item.y <= h - 2,
              `sec ${key} @${stepTime}s (${w}x${h}) text ${JSON.stringify(item.text)} y=${item.y} out of [2, ${h - 2}]`
            );
          }
        }
      }
    }
  }
  assert.equal(totalSections, 192);
});

test("六个主动画的指定停靠帧给出讲义中的概率、域运算及坐标", () => {
  // SY-02：对齐讲义传感器先验 Pr[M=0]=3/4, Pr[M=1]=1/4，密文拉平 1/2，后验 1/4
  const sy02 = ANIMATION_SCENES["sy-02"];
  const sy02Steps = getStepTimes(sy02, sy02.duration);
  const sy02S1 = captureFrame(sy02, sy02Steps[1], 760, 380).map((x) => x.text);
  assert.ok(sy02S1.includes("3/4") && sy02S1.includes("1/4"));
  const sy02S3 = captureFrame(sy02, sy02Steps[3], 760, 380).map((x) => x.text);
  assert.ok(sy02S3.includes("1/2"));
  const sy02S4 = captureFrame(sy02, sy02Steps[4], 760, 380).map((x) => x.text);
  assert.ok(sy02S4.some((s) => s.includes("Pr[M=1 | C=1] = (1/8) ÷ (1/2) = 1/4")));

  // SY-04：两条消息分别有三个块，每个输入由消息编号与块号确定。
  const sy04 = ANIMATION_SCENES["sy-04"];
  const sy04End = captureFrame(sy04, sy04.duration, 760, 380).map((x) => x.text);
  for (const label of ["(N1, 0)", "(N1, 1)", "(N1, 2)", "(N2, 0)", "(N2, 1)", "(N2, 2)"]) {
    assert.ok(sy04End.includes(label));
  }

  // LA-06：模 17 圆周解码精确覆盖 {13..16, 0..3}、{5..12} 与唯一平局点 4
  const la06 = ANIMATION_SCENES["la-06"];
  const la06End = captureFrame(la06, la06.duration, 760, 380).map((x) => x.text);
  assert.ok(la06End.some((s) => s.includes("{13..16, 0..3}")));
  assert.ok(la06End.some((s) => s.includes("{5..12}")));
  assert.ok(la06End.some((s) => s.includes("平局点 4")));

  // RS-02：对齐 𝔽₁₇ 贯穿例 u=9, v=10, y=1, z=(1, 1, 3, 9, 10)
  const rs02 = ANIMATION_SCENES["rs-02"];
  const rs02End = captureFrame(rs02, rs02.duration, 760, 380).map((x) => x.text);
  assert.ok(rs02End.some((s) => s.includes("27 ≡ 10")));
  assert.ok(rs02End.some((s) => s.includes("18 ≡ 1")));
  assert.ok(rs02End.some((s) => s.includes("(1, 1, 3, 9, 10)")));

  // CT-02：对齐讲义 2 × 4 在 ZZ(8)、Zmod(8)(0)、GF(7)(1)
  const ct02 = ANIMATION_SCENES["ct-02"];
  const ct02End = captureFrame(ct02, ct02.duration, 760, 380).map((x) => x.text);
  assert.ok(ct02End.includes("2 × 4 = 8"));
  assert.ok(ct02End.some((s) => s.includes("2 × 4 ≡ 0")));
  assert.ok(ct02End.some((s) => s.includes("2 × 4 ≡ 1")));

  // RE-01：第 3 点 (3,6) 锁定 s = 4
  const re01 = ANIMATION_SCENES["re-01"];
  const re01End = captureFrame(re01, re01.duration, 760, 380).map((x) => x.text);
  assert.ok(re01End.includes("(3,6)") && re01End.includes("s = 4 ✓"));
});

function labelsAt(scene, time, width = 760) {
  return captureFrame(scene, time, width, width < 500 ? 245 : 380).map((item) => item.text);
}

test("BB84 先按基筛选，再删除已公开位置；光子数柱图和泊松模型一致", () => {
  const sift = ANIMATION_SCENES["qd-01"];
  const photons = ANIMATION_SCENES["qd-04"];
  for (const width of [314, 760]) {
    assert.ok(labelsAt(sift, 5, width).includes("甲 01001   乙 01101"));
    assert.ok(labelsAt(sift, 7.5, width).includes("甲 001   乙 001"));
    for (const [time, mu] of [[0, 0.5], [photons.steps[0], 0.1]]) {
      const vacuum = Math.exp(-mu);
      const distribution = [vacuum, mu * vacuum, 1 - (1 + mu) * vacuum];
      const frame = labelsAt(photons, time, width);
      for (const p of distribution) assert.ok(frame.includes((100 * p).toFixed(2) + "%"));
    }
  }
});

test("Shamir 七根柱在切换前后显示实际相容系数数目，随字幕一起切换", () => {
  const scene = SECTION_SCENES["re-01:05"];
  const counts = [1, 2].map((shareCount) => Array.from({ length: 7 }, (_, secret) => {
    let count = 0;
    for (let a = 0; a < 7; a++) {
      for (let b = 0; b < 7; b++) {
        if ((secret + a + b) % 7 !== 1) continue;
        if (shareCount === 1 || (secret + 2 * a + 4 * b) % 7 === 4) count++;
      }
    }
    return count;
  }));
  const switchTime = scene.cues[1].t;
  assert.deepEqual(getStepTimes(scene, scene.duration), [0, switchTime, scene.duration]);
  for (const width of [314, 760]) {
    for (const time of [0, switchTime / 2, switchTime - 0.001, switchTime, switchTime + 0.001, scene.duration]) {
      const labels = labelsAt(scene, time, width);
      const values = labels.filter((label) => /^\d+(?:\.\d+)?$/.test(label)).map(Number);
      assert.deepEqual(values, counts[time < switchTime ? 0 : 1]);
    }
  }
});

test("LA-06 四枚硬币的尾概率和最近中心译码失败率有不同的分母", () => {
  const scene = SECTION_SCENES["la-06:04"];
  let tail = 0;
  const wrong = [0, 0];
  function distanceMod17(a, b) {
    const gap = Math.abs(a - b);
    return Math.min(gap, 17 - gap);
  }
  for (let pattern = 0; pattern < 16; pattern++) {
    let noise = 0;
    for (let i = 0; i < 4; i++) noise += (pattern & (1 << i)) ? 1 : -1;
    if (Math.abs(noise) >= 4) tail++;
    for (const bit of [0, 1]) {
      const received = (8 * bit + noise + 17) % 17;
      const decoded = Number(distanceMod17(received, 8) < distanceMod17(received, 0));
      if (decoded !== bit) wrong[bit]++;
    }
  }
  const fractions = [tail + "/16", wrong[0] + "/16", wrong[1] + "/16", (wrong[0] + wrong[1]) + "/32"];
  for (const [i, fraction] of fractions.entries()) {
    assert.ok(labelsAt(scene, scene.steps[i], 326).some((label) => label.includes(fraction)), fraction);
  }
});

test("RS-02 的 17 个格子和两次示例抽查都按模 17 求值", () => {
  const scene = ANIMATION_SCENES["rs-02"];
  const residues = Array.from({ length: 17 }, (_, x) => x);
  const p = (x) => x ** 2 % 17;
  const q = (x) => ((p(x) + (x - 2) * (x - 7)) % 17 + 17) % 17;
  const roots = residues.filter((x) => p(x) === q(x));
  for (const width of [314, 760]) {
    const frames = getStepTimes(scene, scene.duration).map((t) => labelsAt(scene, t, width));
    for (const x of [2, 4]) {
      const expected = `ζ = ${x}：P = ${p(x)}，Q = ${q(x)}`;
      assert.ok(frames.some((frame) => frame.includes(expected)), expected);
    }
    const final = frames.at(-1);
    assert.deepEqual(final.filter((label) => /^\d+$/.test(label)).map(Number), residues);
    assert.ok(final.some((label) => label.includes(roots.join("、"))));
    assert.ok(final.some((label) => label.includes(roots.length + "/17")));
  }
});

test("PK-01 的两张掩码表显示枚举全部指数对得到的频数", () => {
  const scene = SECTION_SCENES["pk-01:05"];
  const order = 11;
  const real = Array(order).fill(0);
  const random = Array(order).fill(0);
  for (let a = 0; a < order; a++) {
    for (let t = 0; t < order; t++) {
      real[(a * t) % order]++;
      random[t]++;
    }
  }
  assert.equal(new Set(real.slice(1)).size, 1);
  assert.equal(new Set(random).size, 1);
  for (const width of [326, 760]) {
    for (const i of [0, 1]) {
      const labels = labelsAt(scene, scene.steps[i], width);
      for (const count of [real[i], random[i]]) {
        assert.ok(labels.includes(count + "/" + order ** 2), "缺少第 " + (i + 1) + " 行的计数 " + count);
      }
    }
  }
});

test("PK-02 两次验签逐项显示同一签名在题设挑战下的模 23 结果", () => {
  const scene = ANIMATION_SCENES["pk-02"];
  const left = 2 ** 10 % 23;
  for (const width of [314, 760]) {
    const frames = getStepTimes(scene, scene.duration).map((t) => labelsAt(scene, t, width));
    for (const challenge of [2, 5]) {
      const right = 16 * 8 ** challenge % 23;
      const label = left === right ? left + " = " + right + "，接受" : left + " ≠ " + right + "，拒绝";
      assert.ok(frames.some((frame) => frame.includes(label)), label);
    }
  }
});
