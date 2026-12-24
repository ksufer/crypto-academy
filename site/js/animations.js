/**
 * animations.js — 课程主动画和各小节动画的注册入口
 */

import { mountAnimationPlayer } from "./anim-engine.js";
import { SCENES_PART1 } from "./anim-scenes-part1.js";
import { SCENES_PART2 } from "./anim-scenes-part2.js";
import { SCENES_PART3 } from "./anim-scenes-part3.js";
import { SECTION_SCENES_1 } from "./anim-sections-1.js";
import { SECTION_SCENES_2 } from "./anim-sections-2.js";
import { SECTION_SCENES_3A } from "./anim-sections-3a.js";
import { SECTION_SCENES_3B } from "./anim-sections-3b.js";
import { QKD_MAIN_SCENES, QKD_SECTION_SCENES } from "./anim-qkd.js";
import { QUANTUM_LESSON_SCENES, QUANTUM_SECTIONS } from "./anim-quantum.js";

export const ANIMATION_SCENES = {
  ...SCENES_PART1,
  ...SCENES_PART2,
  ...SCENES_PART3,
  ...QKD_MAIN_SCENES,
  ...QUANTUM_LESSON_SCENES,
};

export const SECTION_SCENES = {
  ...SECTION_SCENES_1,
  ...SECTION_SCENES_2,
  ...SECTION_SCENES_3A,
  ...SECTION_SCENES_3B,
  ...QKD_SECTION_SCENES,
  ...QUANTUM_SECTIONS,
};

export function hasLessonAnimation(lessonId) {
  return Boolean(ANIMATION_SCENES[lessonId]);
}

export function lessonExperiments(lessonId) {
  return Object.entries(SECTION_SCENES)
    .filter(([key, scene]) => key.startsWith(lessonId + ":") && scene.controls?.length)
    .map(([key, scene]) => ({ section: key.split(":")[1], title: scene.title }));
}

export function mountLessonAnimation(container, lessonId, experimentSection) {
  const scene = experimentSection ? SECTION_SCENES[`${lessonId}:${experimentSection}`] : ANIMATION_SCENES[lessonId];
  if (!container || !scene) return () => {};
  return mountAnimationPlayer(container, scene, { startAtEnd: Boolean(experimentSection) });
}

export function mountSectionAnimation(container, lessonId, secIdx) {
  const key = `${lessonId}:${secIdx}`;
  const scene = SECTION_SCENES[key] || ANIMATION_SCENES[lessonId];
  if (!container || !scene) return () => {};
  return mountAnimationPlayer(container, scene, { compact: true });
}
