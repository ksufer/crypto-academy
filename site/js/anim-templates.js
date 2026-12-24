/**
 * anim-templates.js — 8 套参数化 3B1B 风格数学动画模板
 * 供各小节按例题配置数学可视化，兼顾桌面宽屏与窄屏自适应排版。
 */

import { PALETTE, clamp, ease, lerp, drawArrow, drawCurvedArrow, drawDot, drawPill, drawText } from "./anim-engine.js";

// 与 drawText 的字体保持一致，按字形宽度换行，保留公式中的空格与符号。
function wrapCanvasText(ctx, text, width, size, weight = 700) {
  if (!text) return [];
  ctx.save();
  ctx.font = `${weight} ${size}px "Cascadia Mono", "Noto Sans SC", Consolas, sans-serif`;
  const lines = [];
  let line = "";
  for (const char of String(text)) {
    if (line && ctx.measureText(line + char).width > width) {
      lines.push(line.trimEnd());
      line = "";
    }
    line += char;
  }
  ctx.restore();
  if (line) lines.push(line.trimEnd());
  return lines;
}

function timeStepCaptions(cues, steps) {
  return cues?.map((cue) => (cue.step === undefined ? cue : { ...cue, t: steps[cue.step] }));
}

/* 1. 数轴跳跃动画（整除、线性组合、负数带余除法、硬币凑金额） */
export function makeNumberLineScene({ title, min, max, jumps, highlights = [], header = "", cues, duration = 9 }) {
  const per = (duration - 1.5) / Math.max(1, jumps.length);
  const stepTimes = jumps.map((_, i) => Number((0.5 + i * per + per * 0.85).toFixed(2)));
  return {
    title,
    duration,
    cues: timeStepCaptions(cues, stepTimes),
    steps: stepTimes,
    draw(ctx, w, h, t) {
      const pad = clamp(w * 0.08, 26, 44);
      const headerLines = wrapCanvasText(ctx, header, w - 28, w < 420 ? 11.5 : 13);
      headerLines.forEach((line, i) => drawText(ctx, line, 14, 15 + i * 15, PALETTE.sun, w < 420 ? 11.5 : 13));
      const topOffset = 16 + headerLines.length * 15;
      const y = topOffset + (h - topOffset) * 0.56;
      const span = Math.max(1, max - min);
      const toX = (v) => pad + ((v - min) / span) * (w - pad * 2);

      // 主数轴
      ctx.save();
      ctx.strokeStyle = PALETTE.axis;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pad - 12, y);
      ctx.lineTo(w - pad + 12, y);
      ctx.stroke();
      ctx.restore();

      const step = span > 30 ? 5 : span > 16 ? 2 : 1;
      for (let v = Math.ceil(min / step) * step; v <= max; v += step) {
        const x = toX(v);
        ctx.save();
        ctx.strokeStyle = v === 0 ? PALETTE.sun : PALETTE.axis;
        ctx.lineWidth = v === 0 ? 2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y - 6);
        ctx.lineTo(x, y + 6);
        ctx.stroke();
        ctx.restore();
        drawText(ctx, String(v), x, y + 20, v === 0 ? PALETTE.sun : PALETTE.muted, w < 420 ? 10 : 11.5, "center");
      }

      // 分步弧线跳跃 + 光子轨迹
      jumps.forEach((j, i) => {
        const p = ease((t - 0.5 - i * per) / (per * 0.85));
        if (p <= 0) return;
        const x1 = toX(j.from);
        const x2 = toX(j.to);
        const arch = Math.min(h * 0.32, Math.abs(x2 - x1) * 0.34 + 20);
        const dir = j.below ? 1 : -1;
        const col = j.color || PALETTE.ice;
        const pulse = p > 0.95 ? ((t * 0.7 + i * 0.3) % 1) : -1;
        drawCurvedArrow(ctx, x1, y, (x1 + x2) / 2, y + dir * arch, x2, y, col, 2.5, p, pulse);

        const qx = (1 - p) * (1 - p) * x1 + 2 * (1 - p) * p * ((x1 + x2) / 2) + p * p * x2;
        const qy = (1 - p) * (1 - p) * y + 2 * (1 - p) * p * (y + dir * arch) + p * p * y;
        drawDot(ctx, qx, qy, 5, col, "", 0, 0, "center", true);

        if (p > 0.68 && j.label) {
          drawText(ctx, j.label, (x1 + x2) / 2, y + dir * (arch * 0.68), col, w < 420 ? 10.5 : 12, "center");
        }
      });

      highlights.forEach((hl) => {
        if (t >= (hl.at || 0)) {
          const hx = toX(hl.val);
          const col = hl.color || PALETTE.sun;
          if (ctx.arc) {
            ctx.save();
            ctx.strokeStyle = col;
            ctx.globalAlpha = 0.45;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(hx, y, 11, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          drawDot(ctx, hx, y, 6.5, col, hl.label || String(hl.val), 0, -20, "center", true);
        }
      });
    },
  };
}

/* 2. 分步流程图 */
export function makeFlowPipelineScene({ title, nodes, header = "", cues, duration = 9 }) {
  const per = (duration - 1.2) / nodes.length;
  let layout;
  function measure(ctx, w, h) {
    const n = nodes.length;
    const cols = w < 138 * n + 30 ? Math.min(2, n) : n;
    const rows = Math.ceil(n / cols);
    const gap = 18;
    const bw = Math.min(184, (w - 24 - gap * (cols - 1)) / cols);
    const headerLines = wrapCanvasText(ctx, header, w - 24, 13);
    const top = 14 + headerLines.length * 16;
    const bh = Math.min(100, (h - top - 12 - gap * (rows - 1)) / rows);
    const ox = (w - cols * bw - (cols - 1) * gap) / 2;
    const oy = top + (h - top - rows * bh - (rows - 1) * gap) / 2;
    const boxes = nodes.map((node, i) => {
      const row = Math.floor(i / cols);
      const col = row % 2 ? cols - 1 - (i % cols) : i % cols;
      return {
        x: ox + col * (bw + gap),
        y: oy + row * (bh + gap),
        topLines: wrapCanvasText(ctx, node.top, bw - 12, 13.5),
        subLines: wrapCanvasText(ctx, node.sub || "", bw - 12, 11.5, 600),
      };
    });
    return { w, h, bw, bh, boxes, headerLines };
  }
  return {
    title,
    duration,
    cues,
    layout: "flow",
    steps: nodes.map((_, i) => Number((i * per + Math.max(0.8, per * 0.75)).toFixed(2))),
    draw(ctx, w, h, t) {
      if (!layout || layout.w !== w || layout.h !== h) layout = measure(ctx, w, h);
      const { bw, bh, boxes, headerLines } = layout;
      headerLines.forEach((line, i) => drawText(ctx, line, 12, 14 + i * 16, PALETTE.sun, 13));
      nodes.forEach((nd, i) => {
        const p = ease((t - i * per) / Math.max(0.8, per * 0.75));
        const { x, y, topLines, subLines } = boxes[i];
        const col = nd.color || (i === nodes.length - 1 ? PALETTE.sun : PALETTE.ice);

        ctx.save();
        ctx.globalAlpha = 0.22 + 0.78 * p;
        const fill = p > 0.6 ? "rgba(255,255,255,0.065)" : "rgba(255,255,255,0.025)";
        const border = p > 0.4 ? col : PALETTE.axis;
        drawPill(ctx, x, y, bw, bh, fill, border, 9, p > 0.6 ? 2.2 : 1.3);
        if (p > 0.55) {
          ctx.fillStyle = col;
          ctx.fillRect(x + 8, y, Math.max(12, (bw - 16) * p), 2.5);
        }
        let textY = y + (bh - topLines.length * 17 - subLines.length * 15 - 2) / 2;
        for (const line of topLines) {
          drawText(ctx, line, x + bw / 2, textY + 8.5, col, 13.5, "center");
          textY += 17;
        }
        for (const line of subLines) {
          drawText(ctx, line, x + bw / 2, textY + 11, PALETTE.ink, 11.5, "center", "600");
          textY += 15;
        }
        ctx.restore();

        const next = boxes[i + 1];
        if (next && p > 0.5) {
          const ap = ease((t - (i + 0.5) * per) / (per * 0.5));
          const dx = Math.sign(next.x - x);
          const dy = Math.sign(next.y - y);
          const x1 = x + bw / 2 + dx * (bw / 2 + 2);
          const y1 = y + bh / 2 + dy * (bh / 2 + 2);
          const x2 = next.x + bw / 2 - dx * (bw / 2 + 2);
          const y2 = next.y + bh / 2 - dy * (bh / 2 + 2);
          const pulse = ap > 0.95 ? ((t * 0.8 + i * 0.25) % 1) : -1;
          drawArrow(ctx, x1, y1, lerp(x1, x2, ap), lerp(y1, y2, ap), PALETTE.sun, 2.2, "", pulse);
        }
      });
    },
  };
}

/* 3. 素因子分解树与合数反例动画 */
export function makeFactorTreeScene({ title, rootLabel, splits, header = "", cues, duration = 9 }) {
  const per = (duration - 1.5) / Math.max(1, splits.length);
  const stepTimes = splits.map((_, i) => Number((0.9 + i * per + per * 0.8).toFixed(2)));
  return {
    title,
    duration,
    cues: timeStepCaptions(cues, stepTimes),
    steps: stepTimes,
    draw(ctx, w, h, t) {
      const headerLines = wrapCanvasText(ctx, header, w - 28, w < 420 ? 11.5 : 13);
      headerLines.forEach((line, i) => drawText(ctx, line, 14, 15 + i * 15, PALETTE.sun, w < 420 ? 11.5 : 13));
      const ry = 36 + headerLines.length * 15;
      const levels = splits.length + 1;
      const rowH = (h - ry - 30) / Math.max(2, levels - 0.3);
      const nodeR = w < 400 ? 18 : 22;

      const drawNode = (x, y, label, col, alpha, isLeaf = false) => {
        ctx.save();
        ctx.globalAlpha = clamp(alpha);
        if (ctx.arc && ctx.fill) {
          if (isLeaf) {
            ctx.save();
            ctx.globalAlpha = clamp(alpha) * 0.22;
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(x, y, nodeR + 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = "rgba(255,255,255,0.07)";
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(x, y, nodeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        drawText(ctx, label, x, y, col, w < 400 ? 12 : 13.5, "center");
        ctx.restore();
      };

      const rx = w / 2;
      drawNode(rx, ry, rootLabel, PALETTE.sun, ease(t / 0.8));

      splits.forEach((sp, i) => {
        const p = ease((t - 0.9 - i * per) / (per * 0.8));
        if (p <= 0) return;
        const px = w * sp.px;
        const py = ry + sp.py * rowH;
        sp.children.forEach((ch) => {
          const cx = w * ch.x;
          const cy = ry + ch.y * rowH;
          const col = ch.color || PALETTE.green;
          drawCurvedArrow(ctx, px, py + nodeR, (px + cx) / 2, (py + cy) / 2 - 4, cx, cy - nodeR, col, 2, p);
          if (p > 0.6) drawNode(cx, cy, ch.label, col, (p - 0.6) / 0.4, true);
        });
      });
    },
  };
}

/* 4. 通用模圆环动画（剩余类、零因子、乘幂轨道、陪集旋转、平方映射） */
export function makeClockRingScene({ title, mod, highlight = [], edges = [], header = "", cues, duration = 10 }) {
  const per = (duration - 1.4) / Math.max(1, edges.length);
  const stepTimes = edges.length
    ? edges.map((_, i) => Number((0.6 + i * per + Math.max(0.7, per * 0.85)).toFixed(2)))
    : [duration * 0.4, duration * 0.8];
  return {
    title,
    duration,
    cues: timeStepCaptions(cues, stepTimes),
    steps: stepTimes,
    draw(ctx, w, h, t) {
      const headerLines = wrapCanvasText(ctx, header, w - 28, w < 420 ? 11.5 : 13);
      headerLines.forEach((line, i) => drawText(ctx, line, 14, 15 + i * 15, PALETTE.sun, w < 420 ? 11.5 : 13));
      const top = 10 + headerLines.length * 15;
      const availH = h - top - 6;
      const cx = w / 2;
      const cy = top + availH / 2;
      const labelGap = w < 420 ? 14 : 18;
      const R = Math.max(36, Math.min(w * 0.35, availH / 2 - labelGap - 6));
      const hlSet = new Set(highlight);
      const pos = (k) => {
        const ang = -Math.PI / 2 + ((((k % mod) + mod) % mod) / mod) * Math.PI * 2;
        return [cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, ang];
      };

      // 双层精密圆环底座
      if (ctx.arc) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = PALETTE.axis;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 弦弧线箭头（微向圆心弯曲，避开正中心重叠）
      edges.forEach((ed, i) => {
        const p = ease((t - 0.6 - i * per) / Math.max(0.7, per * 0.85));
        if (p <= 0) return;
        const [x1, y1] = pos(ed.from);
        const [x2, y2] = pos(ed.to);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        // 若近似对径线，向法向微偏避免穿过圆心完全重合
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy) || 1;
        const bend = Math.hypot(mx - cx, my - cy) < R * 0.22 ? R * 0.24 : R * 0.12;
        const ctrlX = lerp(mx, cx, 0.28) + (-dy / dist) * bend;
        const ctrlY = lerp(my, cy, 0.28) + (dx / dist) * bend;
        const pulse = p > 0.95 ? ((t * 0.75 + i * 0.2) % 1) : -1;
        drawCurvedArrow(ctx, x1, y1, ctrlX, ctrlY, x2, y2, ed.color || PALETTE.ice, 2.2, p, pulse);
      });

      const numSize = mod > 18 || w < 400 ? 10 : 11.5;
      for (let k = 0; k < mod; k++) {
        const [x, y, ang] = pos(k);
        const isHl = hlSet.has(k);
        drawDot(ctx, x, y, isHl ? 5.8 : 3.4, isHl ? PALETTE.sun : PALETTE.muted, "", 0, 0, "center", isHl);
        drawText(
          ctx,
          String(k),
          cx + Math.cos(ang) * (R + labelGap),
          cy + Math.sin(ang) * (R + labelGap),
          isHl ? PALETTE.sun : PALETTE.muted,
          numSize,
          "center"
        );
      }
    },
  };
}

/* 5. 算法演进表逐行高亮（ExGCD、平方乘、高斯消元、CRT 开关数） */
export function makeTableTraceScene({ title, columns, rows, header = "", cues, duration = 10 }) {
  const rowStarts = rows.map((_, i) => (i * (duration - 1.2)) / rows.length);
  let layout;
  return {
    title,
    duration,
    cues: timeStepCaptions(cues, rowStarts),
    layout: "table",
    steps: rowStarts,
    draw(ctx, w, h, t) {
      const padX = 22;
      const padTop = 48;
      const colW = (w - padX * 2) / columns.length;
      const rowH = Math.min(34, (h - padTop - 20) / (rows.length + 1));
      const activeRow = Math.max(0, rowStarts.findLastIndex((start) => t >= start));
      if (!layout || layout.w !== w) {
        const stack =
          w < 450 ||
          [columns, ...rows].some((row) => row.some((value) => wrapCanvasText(ctx, value, colW - 14, 12).length > 1));
        const labelWidth = Math.min(112, w / 3);
        layout = {
          w,
          stack,
          labelWidth,
          headerLines: wrapCanvasText(ctx, header, w - 24, 13),
          valueLines: stack ? rows.map((row) => row.map((value) => wrapCanvasText(ctx, value, w - labelWidth - 38, 12.5))) : [],
        };
      }
      if (layout.stack) {
        layout.headerLines.forEach((line, i) => drawText(ctx, line, 12, 14 + i * 16, PALETTE.sun, 12.5));
        let y = 26 + layout.headerLines.length * 16;
        drawText(ctx, `第 ${activeRow + 1} / ${rows.length} 行`, 12, y, PALETTE.ice, 12);
        y += 20;
        columns.forEach((column, i) => {
          drawText(ctx, column, 12, y, PALETTE.muted, 11.5);
          const lines = layout.valueLines[activeRow][i];
          lines.forEach((line, j) => drawText(ctx, line, 24 + layout.labelWidth, y + 15.5 * j, PALETTE.ink, 12.5));
          y += Math.max(1, lines.length) * 15.5 + 7;
        });
        return;
      }

      // 表头
      ctx.fillStyle = "rgba(255,255,255,0.075)";
      ctx.fillRect(padX, padTop, w - padX * 2, rowH);
      columns.forEach((col, ci) => {
        drawText(ctx, col, padX + ci * colW + 10, padTop + rowH / 2, PALETTE.ice, 11.5);
      });

      rows.forEach((r, ri) => {
        const y = padTop + (ri + 1) * rowH;
        if (ri > activeRow) return;
        const isCur = ri === activeRow;
        if (isCur) {
          ctx.fillStyle = "rgba(255,250,0,0.14)";
          ctx.fillRect(padX, y, w - padX * 2, rowH);
          ctx.fillStyle = PALETTE.sun;
          ctx.fillRect(padX, y, 3.5, rowH);
        } else if (ri % 2 === 1) {
          ctx.fillStyle = "rgba(255,255,255,0.022)";
          ctx.fillRect(padX, y, w - padX * 2, rowH);
        }
        ctx.strokeStyle = PALETTE.grid;
        ctx.beginPath();
        ctx.moveTo(padX, y + rowH);
        ctx.lineTo(w - padX, y + rowH);
        ctx.stroke();

        r.forEach((cell, ci) => {
          drawText(ctx, String(cell), padX + ci * colW + 10, y + rowH / 2, isCur ? PALETTE.sun : PALETTE.ink, 12);
        });
      });

      if (header) drawText(ctx, header, 18, 22, PALETTE.sun, 13.5);
    },
  };
}

/* 6. 概率空间 / 文氏图联合界 / 条件概率动画 */
export function makeVennProbScene({ title, mode = "union", header = "", cues, duration = 9 }) {
  const stepTimes = [2.4, 5.2];
  return {
    title,
    duration,
    cues: timeStepCaptions(cues, stepTimes),
    steps: stepTimes,
    draw(ctx, w, h, t) {
      const headerLines = wrapCanvasText(ctx, header, w - 28, w < 420 ? 11.5 : 13);
      headerLines.forEach((line, i) => drawText(ctx, line, 14, 15 + i * 15, PALETTE.sun, w < 420 ? 11.5 : 13));
      const top = 12 + headerLines.length * 15;
      const boxTop = top + 6;
      const boxH = h - boxTop - 12;
      const cx = w / 2;
      const cy = boxTop + boxH * 0.50;
      const R = Math.min(w * 0.22, boxH * 0.30);
      const p = ease(clamp(t / 4.2));

      // 样本空间框
      drawPill(ctx, 24, boxTop, w - 48, boxH, "rgba(255,255,255,0.02)", PALETTE.axis, 10, 1.4);
      drawText(ctx, "Ω (Pr = 1)", 36, boxTop + 15, PALETTE.muted, 11.5);

      const sep = mode === "union" ? lerp(R * 1.12, R * 0.58, p) : R * 0.60;
      const drawCircle = (x, y, col, label) => {
        ctx.save();
        if (ctx.arc && ctx.fill) {
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.20;
          ctx.beginPath();
          ctx.arc(x, y, R, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
        drawText(ctx, label, x, y - R - 11, col, w < 420 ? 11 : 12.5, "center");
        ctx.restore();
      };

      drawCircle(cx - sep, cy, PALETTE.ice, mode === "cond" ? "事件 A" : "坏事件 E₁");
      drawCircle(cx + sep, cy, PALETTE.orange, mode === "cond" ? "条件 B" : "坏事件 E₂");

      // 交集高亮斜纹
      if (t > 2.2 && ctx.arc && ctx.clip) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx - sep, cy, R, 0, Math.PI * 2);
        ctx.clip();
        ctx.beginPath();
        ctx.arc(cx + sep, cy, R, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = PALETTE.sun;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.6;
        for (let d = -R * 2; d <= R * 2; d += 7) {
          ctx.beginPath();
          ctx.moveTo(cx + d - R, cy - R);
          ctx.lineTo(cx + d + R, cy + R);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (t >= 4.5) {
        const summary =
          mode === "cond" ? "新分母 = Pr[B]，仅看交集 A∩B" : "重叠区被算两次 ⇒ Pr[E₁∪E₂] ≤ Pr[E₁]+Pr[E₂]";
        const lines = wrapCanvasText(ctx, summary, w - 68, w < 420 ? 11 : 12.5);
        lines.forEach((line, idx) => {
          drawText(ctx, line, cx, boxTop + boxH - 12 - (lines.length - 1 - idx) * 14, PALETTE.sun, w < 420 ? 11 : 12.5, "center");
        });
      }
    },
  };
}

/* 7. 两组元素之间的映射 */
export function makeBipartiteMapScene({ title, left, right, arrows, leftTitle, rightTitle, header = "", cues, duration = 9 }) {
  const per = (duration - 1.8) / Math.max(1, arrows.length);
  const stepTimes = arrows.map((_, i) => Number((0.7 + i * per + Math.max(0.7, per * 0.85)).toFixed(2)));
  return {
    title,
    duration,
    cues: timeStepCaptions(cues, stepTimes),
    steps: stepTimes,
    draw(ctx, w, h, t) {
      const headerLines = wrapCanvasText(ctx, header, w - 24, w < 420 ? 11 : 12);
      headerLines.forEach((line, i) => drawText(ctx, line, 12, 13 + i * 14, PALETTE.muted, w < 420 ? 11 : 12));
      const top = 14 + headerLines.length * 14 + 22;
      const bot = h - 14;
      const lx = clamp(w * 0.31, 88, 210);
      const rx = w - lx;
      const dense = Math.max(left.length, right.length) >= 6 || w < 440;
      const itemSize = dense ? 10.5 : 12;
      const titleSize = w < 400 ? 10 : dense ? 11 : 12.5;

      // 标题居中对齐各自胶囊并留足下标安全间距，窄屏右列贴右防越界
      drawText(ctx, leftTitle || "A", (10 + lx + 14) / 2, top - 15, PALETTE.ice, titleSize, "center");
      drawText(ctx, rightTitle || "B", w < 400 ? w - 10 : (rx - 14 + w - 10) / 2, top - 15, PALETTE.sun, titleSize, w < 400 ? "right" : "center");

      // 左右集合底座胶囊
      drawPill(ctx, 10, top - 4, lx + 4, bot - top + 8, "rgba(32,192,208,0.045)", "rgba(32,192,208,0.22)", 10, 1.2);
      drawPill(ctx, rx - 14, top - 4, w - rx + 4, bot - top + 8, "rgba(255,250,0,0.035)", "rgba(255,250,0,0.20)", 10, 1.2);

      const lPos = (i) => [lx - 8, left.length === 1 ? (top + bot) / 2 : top + 10 + (i / (left.length - 1)) * (bot - top - 20)];
      const rPos = (i) => [rx + 8, right.length === 1 ? (top + bot) / 2 : top + 10 + (i / (right.length - 1)) * (bot - top - 20)];

      // 光滑贝塞尔映射箭头
      arrows.forEach(([li, ri, col], idx) => {
        const p = ease((t - 0.7 - idx * per) / Math.max(0.7, per * 0.85));
        if (p <= 0.01) return;
        const [x1, y1] = lPos(li);
        const [x2, y2] = rPos(ri);
        const sx = x1 + 8;
        const ex = x2 - 8;
        const ctrlX = (sx + ex) / 2;
        const ctrlY = lerp(y1, y2, 0.5) + (li === ri ? 0 : (ri - li) * 3);
        const pulse = p > 0.95 ? ((t * 0.7 + idx * 0.2) % 1) : -1;
        drawCurvedArrow(ctx, sx, y1, ctrlX, ctrlY, ex, y2, col || PALETTE.green, 2.1, p, pulse);
      });

      left.forEach((lb, i) => {
        const [x, y] = lPos(i);
        drawDot(ctx, x, y, dense ? 4.4 : 5.2, PALETTE.ice, "", 0, 0, "right", true);
        drawText(ctx, lb, x - 10, y, PALETTE.ink, itemSize, "right", "600");
      });
      right.forEach((lb, i) => {
        const [x, y] = rPos(i);
        drawDot(ctx, x, y, dense ? 4.6 : 5.5, PALETTE.sun, "", 0, 0, "left", true);
        drawText(ctx, lb, x + 10, y, PALETTE.ink, itemSize, "left", "600");
      });
    },
  };
}

/* 8. 动态柱状对比与收敛衰减（复杂度、φ(n)、Hasse 区间、LLL 高度） */
export function makeBarCompareScene({
  title,
  labels,
  startVals,
  endVals,
  changeAt,
  maxVal = 10,
  header = "",
  cues,
  duration = 9,
  formatValue = (value) => value.toFixed(1),
}) {
  const revealTimes = labels.map((_, i) => (i * (duration - 1.2)) / labels.length);
  let steps = revealTimes;
  if (startVals) {
    steps = changeAt === undefined
      ? [Number((duration * 0.35).toFixed(2)), Number((duration * 0.75).toFixed(2))]
      : [changeAt];
  }
  let layout;
  return {
    title,
    duration,
    cues: timeStepCaptions(cues, changeAt === undefined ? revealTimes : [0, changeAt]),
    steps,
    draw(ctx, w, h, t) {
      // 离散实验只显示切换前后的真实结果；连续量仍沿用插值。
      const p = changeAt === undefined ? ease((t - 0.8) / (duration - 2.2)) : Number(t >= changeAt);
      if (!layout || layout.w !== w) {
        const pitch = Math.min(124, (w - 20) / labels.length);
        const captions = labels.map((label) => wrapCanvasText(ctx, label, pitch - 6, 11.5));
        layout = { w, pitch, captions, headerLines: wrapCanvasText(ctx, header, w - 24, 13) };
      }
      const { pitch, captions, headerLines } = layout;
      const padB = 15 + Math.max(...captions.map((lines) => lines.length)) * 14;
      const padT = 28 + headerLines.length * 15;
      const bw = Math.min(64, pitch * 0.64);
      const ox = (w - pitch * labels.length) / 2;
      const maxH = Math.max(30, h - padB - padT);

      // 背景水平刻度参考线
      ctx.save();
      ctx.strokeStyle = PALETTE.grid;
      ctx.lineWidth = 1;
      for (const frac of [0.25, 0.5, 0.75, 1.0]) {
        const gy = h - padB - maxH * frac;
        ctx.beginPath();
        ctx.moveTo(ox, gy);
        ctx.lineTo(ox + pitch * labels.length, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = PALETTE.axis;
      ctx.beginPath();
      ctx.moveTo(ox - 4, h - padB);
      ctx.lineTo(ox + pitch * labels.length + 4, h - padB);
      ctx.stroke();
      ctx.restore();

      labels.forEach((_, i) => {
        if (!startVals && t < revealTimes[i]) return;
        const val = startVals ? lerp(startVals[i], endVals[i], p) : endVals[i];
        const bh = Math.max(2, clamp(val / maxVal, 0, 1.05) * maxH);
        const center = ox + (i + 0.5) * pitch;
        const x = center - bw / 2;
        const y = h - padB - bh;
        const col = i === 0 ? PALETTE.sun : i % 2 === 0 ? PALETTE.ice : PALETTE.green;

        if (ctx.createLinearGradient) {
          const grad = ctx.createLinearGradient(x, y, x, h - padB);
          grad.addColorStop(0, col === PALETTE.sun ? "rgba(255,250,0,0.38)" : col === PALETTE.green ? "rgba(0,255,162,0.36)" : "rgba(32,192,208,0.36)");
          grad.addColorStop(1, "rgba(255,255,255,0.03)");
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = "rgba(32,192,208,0.22)";
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.8;
        ctx.fillRect(x, y, bw, bh);
        ctx.strokeRect(x, y, bw, bh);

        // 柱顶高亮帽线
        ctx.fillStyle = col;
        ctx.fillRect(x, y, bw, 3);

        captions[i].forEach((line, j) => drawText(ctx, line, center, h - padB + 12 + j * 14, PALETTE.muted, 11.5, "center"));
        drawText(ctx, formatValue(val), center, y - 10, col, 12, "center");
      });
      headerLines.forEach((line, i) => drawText(ctx, line, 12, 13 + i * 15, PALETTE.sun, 13));
    },
  };
}
