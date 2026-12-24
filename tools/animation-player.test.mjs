import assert from "node:assert/strict";
import test from "node:test";
import { getStepTimes } from "../site/js/anim-engine.js";

test("单字幕动画也能逐步前进并停在终帧", () => {
  assert.deepEqual(getStepTimes({ cues: [{ t: 0 }] }, 12), [0, 3, 6, 9, 12]);
});

test("优先停在作者定义的绘图阶段，否则使用字幕时间", () => {
  const scene = { cues: [{ t: 0 }, { t: 4 }, { t: 8 }] };
  assert.deepEqual(getStepTimes(scene, 10), [0, 4, 8, 10]);
  assert.deepEqual(getStepTimes({ ...scene, steps: [6, 2, 2, 12] }, 10), [0, 2, 6, 10]);
});
