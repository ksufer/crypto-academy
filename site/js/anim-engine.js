/**
 * anim-engine.js — 3Blue1Brown 风格高清 Canvas 数学动画播放器引擎
 * 特性：
 * - Retina DPR 高清渲染，深空径向暗角舞台 + 微点阵坐标底纹 + 辉光几何原语
 * - 统一播放/暂停（支持点击画布）、重播、上一步/下一步、关键帧锚点进度条与实时数学字幕
 * - 遵循 prefers-reduced-motion，滚出视口自动暂停帧循环，切页自动回收零泄漏
 */

export const PALETTE = {
  bg: "#111318",
  bgCenter: "#171b24",
  bgEdge: "#0d0f14",
  grid: "rgba(255, 255, 255, 0.06)",
  axis: "rgba(255, 255, 255, 0.24)",
  ink: "#f2f3f5",
  muted: "#9ea3ad",
  sun: "#fffa00",
  ice: "#20c0d0",
  green: "#00ffa2",
  orange: "#f86038",
  purple: "#b388ff",
};

export function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function ease(t) {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOut(t) {
  const x = clamp(t);
  return 1 - Math.pow(1 - x, 3);
}

export function drawBackdrop(ctx, w, h) {
  if (ctx.createRadialGradient) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    grad.addColorStop(0, PALETTE.bgCenter);
    grad.addColorStop(1, PALETTE.bgEdge);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = PALETTE.bg;
  }
  ctx.fillRect(0, 0, w, h);

  // 细腻数学坐标微点阵
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
  const step = w < 420 ? 28 : 34;
  for (let x = (w % step) / 2; x < w; x += step) {
    for (let y = (h % step) / 2; y < h; y += step) {
      ctx.fillRect(x, y, 1.2, 1.2);
    }
  }
  ctx.restore();
}

export function drawGrid(ctx, w, h, cx, cy, step = 40) {
  ctx.save();
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = cx % step; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = cy % step; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  ctx.strokeStyle = PALETTE.axis;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(w, cy);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, h);
  ctx.stroke();
  ctx.restore();
}

export function drawPill(ctx, x, y, w, h, fill, stroke, r = 8, lw = 1.8, glowColor = "") {
  ctx.save();
  if (glowColor) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12;
  }
  if (ctx.arcTo && ctx.closePath && ctx.fill) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  } else {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.strokeRect(x, y, w, h);
  }
  ctx.restore();
}

export function drawArrow(ctx, x1, y1, x2, y2, color = PALETTE.sun, width = 2.6, label = "", pulse = -1) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const ang = Math.atan2(dy, dx);
  const head = Math.min(11, len * 0.35);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(ang) * head * 0.65, y2 - Math.sin(ang) * head * 0.65);
  ctx.stroke();

  if (ctx.fill && ctx.closePath) {
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
  }

  // 沿箭头传播的信号光子脉冲
  if (pulse >= 0 && pulse <= 1 && ctx.arc && ctx.fill) {
    const px = lerp(x1, x2, pulse);
    const py = lerp(y1, y2, pulse);
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2.4, width * 0.95), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (label) {
    ctx.font = '700 13px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = color;
    ctx.fillText(label, x2 + 8, y2 - 6);
  }
  ctx.restore();
}

export function drawCurvedArrow(ctx, x1, y1, cx, cy, x2, y2, color = PALETTE.ice, width = 2.2, progress = 1, pulse = -1) {
  const p = clamp(progress);
  if (p <= 0.01) return;
  // De Casteljau 截取二次贝塞尔子段 [0, p]
  const qx1 = lerp(x1, cx, p);
  const qy1 = lerp(y1, cy, p);
  const ex = lerp(qx1, lerp(cx, x2, p), p);
  const ey = lerp(qy1, lerp(cy, y2, p), p);
  const tx = ex - qx1;
  const ty = ey - qy1;
  const tLen = Math.hypot(tx, ty);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  if (ctx.quadraticCurveTo) ctx.quadraticCurveTo(qx1, qy1, ex, ey);
  else ctx.lineTo(ex, ey);
  ctx.stroke();

  if (tLen > 0.5 && ctx.fill && ctx.closePath) {
    const ang = Math.atan2(ty, tx);
    const head = Math.min(10, Math.hypot(ex - x1, ey - y1) * 0.35);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - head * Math.cos(ang - 0.42), ey - head * Math.sin(ang - 0.42));
    ctx.lineTo(ex - head * Math.cos(ang + 0.42), ey - head * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
  }

  if (pulse >= 0 && pulse <= 1 && p > 0.9 && ctx.arc && ctx.fill) {
    const u = pulse;
    const bx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2;
    const by = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 9;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawDot(ctx, x, y, r = 5, color = PALETTE.sun, label = "", labelDx = 8, labelDy = -8, align = "left", glow = false) {
  ctx.save();
  if (ctx.arc && ctx.fill) {
    if (glow) {
      ctx.save();
      ctx.globalAlpha = (ctx.globalAlpha ?? 1) * 0.24;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (label) {
    ctx.font = '700 12.5px "Cascadia Mono", "Noto Sans SC", Consolas, monospace';
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + labelDx, y + labelDy);
  }
  ctx.restore();
}

export function drawText(ctx, text, x, y, color = PALETTE.ink, size = 14, align = "left", weight = "700") {
  ctx.save();
  ctx.font = `${weight} ${size}px "Cascadia Mono", "Noto Sans SC", Consolas, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
  ctx.restore();
}

// 显式 steps 与字幕时间都以秒为单位，首尾始终是可停留的帧。
export function getStepTimes(scene, duration) {
  const times = scene.steps ?? scene.cues?.map((cue) => cue.t) ?? [];
  let inner = times.filter((time) => Number.isFinite(time) && time > 0 && time < duration);
  if (!inner.length) inner = [duration / 4, duration / 2, 3 * duration / 4];
  return [0, ...new Set(inner.sort((a, b) => a - b)), duration];
}

/**
 * 挂载 3B1B 动画播放器到指定容器，返回清理函数 cleanup()
 * 支持 IntersectionObserver：滚出视口自动暂停帧循环，滚入视口自动恢复，多动画同页不卡顿。
 */
export function mountAnimationPlayer(container, scene, { compact = false, startAtEnd = false } = {}) {
  if (!container || !scene) return () => {};
  const totalDur = scene.duration || 9;
  const cues = scene.cues || [];
  const steps = getStepTimes(scene, totalDur);
  const controls = scene.controls ?? [];
  const parameters = Object.fromEntries(controls.map((control) => [control.key, control.initial]));
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const layoutClass = ["flow", "table", "stage"].includes(scene.layout) ? ` anim-${scene.layout}` : "";
  const innerSteps = steps.slice(1, -1);
  const stepDotsHtml = innerSteps
    .map((s) => `<span class="anim-step-dot" style="left:${((s / totalDur) * 100).toFixed(2)}%"></span>`)
    .join("");

  container.innerHTML = `
    <section class="panel anim-card ${compact ? "anim-compact" : ""} ${startAtEnd ? "anim-lab" : ""}" aria-label="${startAtEnd ? "可调参数实验" : "交互式数学概念动画"}">
      <div class="panel-head">
        <div>
          <span class="kicker">// 3B1B VISUAL · 概念演示</span>
          <h3>${scene.title}</h3>
        </div>
        <div class="anim-speed-group">
          <span class="mono anim-step-pill" data-anim-step-pill>1 / ${steps.length}</span>
          <button type="button" class="preset-chip" data-speed="0.5">0.5×</button>
          <button type="button" class="preset-chip active-speed" data-speed="1">1×</button>
          <button type="button" class="preset-chip" data-speed="1.5">1.5×</button>
        </div>
      </div>
      <div class="anim-stage-wrap${layoutClass}">
        <canvas class="anim-canvas" title="点击画布播放 / 暂停"></canvas>
      </div>
      <div class="anim-caption" data-anim-caption></div>
      ${controls.length ? `
        <div class="scene-lab">
          <div class="scene-parameters">
            ${controls.map(({ key, label, unit = "", min, max, step = 1, initial }) => `
              <label>
                <span>${label} <b data-reading="${key}">${initial}${unit}</b></span>
                <input type="range" name="${key}" aria-label="${label}" aria-valuetext="${initial}${unit}"
                  min="${min}" max="${max}" step="${step}" value="${initial}">
              </label>
            `).join("")}
          </div>
          <div class="scene-results">
            <output aria-live="polite"></output>
            <button class="button quiet anim-btn-sm" type="button" data-reset-params>恢复例值</button>
          </div>
        </div>` : ""}
      <div class="anim-controls">
        <button type="button" class="button primary anim-btn-sm" data-anim-play></button>
        <button type="button" class="button quiet anim-btn-sm" data-anim-replay>重播</button>
        <button type="button" class="button quiet anim-btn-sm" data-anim-prev>上一步</button>
        <button type="button" class="button quiet anim-btn-sm" data-anim-next>下一步</button>
        <div class="anim-scrubber-wrap">
          <input type="range" class="anim-scrubber" min="0" max="1000" value="0" aria-label="动画进度条">
          <div class="anim-step-dots" aria-hidden="true">${stepDotsHtml}</div>
        </div>
        <span class="mono anim-time" data-anim-time>0.0s / ${totalDur.toFixed(1)}s</span>
      </div>
    </section>
  `;

  const canvas = container.querySelector(".anim-canvas");
  const ctx = canvas.getContext("2d");
  const playBtn = container.querySelector("[data-anim-play]");
  const replayBtn = container.querySelector("[data-anim-replay]");
  const prevBtn = container.querySelector("[data-anim-prev]");
  const nextBtn = container.querySelector("[data-anim-next]");
  const scrubber = container.querySelector(".anim-scrubber");
  const timeEl = container.querySelector("[data-anim-time]");
  const stepPill = container.querySelector("[data-anim-step-pill]");
  const captionEl = container.querySelector("[data-anim-caption]");
  const speedBtns = container.querySelectorAll("[data-speed]");

  let playing = !startAtEnd && !motionPreference.matches;
  let inView = typeof IntersectionObserver === "undefined";
  let speed = 1;
  let t = startAtEnd ? totalDur : 0;
  let lastTs = 0;
  let rafId = 0;
  let destroyed = false;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w <= 0 || h <= 0) return null;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  };

  const getCaption = (sec) => {
    if (!cues.length) return scene.subtitle || "";
    let cur = cues[0].text;
    for (const c of cues) {
      if (sec >= c.t) cur = c.text;
    }
    return cur;
  };

  const renderFrame = () => {
    if (destroyed) return;
    const size = resize();
    if (!size) return;
    const { w, h } = size;
    drawBackdrop(ctx, w, h);
    scene.draw(ctx, w, h, t, totalDur, parameters);
    scrubber.value = String(Math.round((t / totalDur) * 1000));
    timeEl.textContent = `${t.toFixed(1)}s / ${totalDur.toFixed(1)}s`;
    const stepIdx = Math.max(0, steps.findLastIndex((s) => t + 0.02 >= s));
    if (stepPill) stepPill.textContent = `${stepIdx + 1} / ${steps.length}`;
    const caption = getCaption(t);
    if (captionEl.textContent !== caption) captionEl.textContent = caption;
    prevBtn.disabled = t <= 0;
    nextBtn.disabled = t >= totalDur;
  };

  const startLoop = () => {
    if (rafId || destroyed) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  };

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const setPlaying = (value) => {
    playing = value;
    playBtn.textContent = playing ? "暂停" : "播放";
    if (playing && inView) startLoop();
    else stopLoop();
  };

  const tick = (ts) => {
    if (destroyed) return;
    if (!inView || !playing) {
      rafId = 0;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;
    t += dt * speed;
    if (t >= totalDur) {
      if (motionPreference.matches) {
        t = totalDur;
        setPlaying(false);
        renderFrame();
        return;
      }
      t %= totalDur;
    }
    renderFrame();
    rafId = requestAnimationFrame(tick);
  };

  let observer = null;
  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) {
          renderFrame();
          if (playing) startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(canvas);
  }

  const togglePlay = () => {
    if (!playing && t >= totalDur) {
      t = 0;
      renderFrame();
    }
    setPlaying(!playing);
  };

  playBtn.addEventListener("click", togglePlay);
  if (startAtEnd) {
    canvas.removeAttribute("title");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", scene.title);
  } else {
    canvas.addEventListener("click", togglePlay);
  }

  replayBtn.addEventListener("click", () => {
    t = 0;
    renderFrame();
    setPlaying(true);
  });

  prevBtn.addEventListener("click", () => {
    setPlaying(false);
    t = steps.findLast((step) => step < t - 0.02) ?? 0;
    renderFrame();
  });

  nextBtn.addEventListener("click", () => {
    setPlaying(false);
    t = steps.find((step) => step > t + 0.02) ?? totalDur;
    renderFrame();
  });

  scrubber.addEventListener("input", () => {
    t = (Number(scrubber.value) / 1000) * totalDur;
    renderFrame();
  });

  if (controls.length) {
    const output = container.querySelector(".scene-results output");
    const updateLab = () => {
      for (const { key, unit = "" } of controls) {
        const input = container.querySelector(`input[name="${key}"]`);
        parameters[key] = input.valueAsNumber;
        const value = input.value + unit;
        input.setAttribute("aria-valuetext", value);
        container.querySelector(`[data-reading="${key}"]`).textContent = value;
      }
      output.textContent = scene.describe(parameters);
      // 手动实验直接看完整图，重播仍可按所选参数逐步讲解。
      setPlaying(false);
      t = totalDur;
      renderFrame();
    };
    output.textContent = scene.describe(parameters);
    container.querySelector(".scene-parameters").addEventListener("input", updateLab);
    container.querySelector("[data-reset-params]").addEventListener("click", () => {
      for (const { key, initial } of controls) {
        container.querySelector(`input[name="${key}"]`).value = initial;
      }
      updateLab();
    });
  }

  speedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      speed = Number(btn.dataset.speed);
      speedBtns.forEach((b) => b.classList.toggle("active-speed", b === btn));
    });
  });

  const onMotionChange = () => {
    if (motionPreference.matches) setPlaying(false);
  };
  motionPreference.addEventListener("change", onMotionChange);
  const onResize = () => renderFrame();
  window.addEventListener("resize", onResize);
  renderFrame();
  setPlaying(playing);

  return () => {
    destroyed = true;
    stopLoop();
    observer?.disconnect();
    window.removeEventListener("resize", onResize);
    motionPreference.removeEventListener("change", onMotionChange);
  };
}
