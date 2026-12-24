/**
 * anim-scenes-part1.js — Module 1–3 数学概念动画（NT-01~NT-06, SY-01 共 7 讲）
 */

import { PALETTE, clamp, ease, lerp, drawGrid, drawArrow, drawDot, drawText } from "./anim-engine.js";

function drawRectAnimated(ctx, x, y, w, h, progress, fill, stroke, label = "") {
  const p = ease(progress);
  if (p <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = clamp(p * 1.2);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w * p, h);
  ctx.strokeRect(x, y, w * p, h);
  if (label && p > 0.75) {
    drawText(ctx, label, x + w / 2, y + h / 2, PALETTE.ink, Math.max(11, Math.min(15, w / 5)), "center");
  }
  ctx.restore();
}

function clockLayout(w, h) {
  const header = 30, labelMargin = 27;
  return { cx: w / 2, cy: (h + header) / 2, R: Math.min(w, h - header) / 2 - labelMargin };
}

export const SCENES_PART1 = {
  /* ── NT-01：欧几里得算法矩形铺砖（252 × 105 → 21） ── */
  "nt-01": {
    title: "欧几里得算法几何直觉：用正方形严丝合缝铺满 252 × 105 矩形",
    duration: 12,
    cues: [
      { t: 0, text: "目标：求 gcd(252, 105) = 找到能严丝合缝铺满 252×105 矩形的最大正方形边长。" },
      { t: 2.0, text: "第 1 步：252 = 2×105 + 42 → 先切出两个 105×105 大正方形，问题等价缩小为剩余 42×105 矩形！" },
      { t: 5.5, text: "第 2 步：105 = 2×42 + 21 → 在剩余区域切出两个 42×42 正方形，只剩 42×21！" },
      { t: 8.5, text: "第 3 步：42 = 2×21 + 0 → 两个 21×21 正方形恰好铺满！因此 gcd(252, 105) = 21。" },
    ],
    draw(ctx, w, h, t) {
      const pad = 42;
      const scale = Math.min((w - pad * 2) / 252, (h - pad * 2 - 26) / 105);
      const rw = 252 * scale;
      const rh = 105 * scale;
      const ox = (w - rw) / 2;
      const oy = (h - rh) / 2 + 12;

      drawText(ctx, "252", ox + rw / 2, oy - 18, PALETTE.muted, 13, "center");
      drawText(ctx, "105", ox - 20, oy + rh / 2, PALETTE.muted, 13, "center");

      // 外框
      ctx.strokeStyle = PALETTE.axis;
      ctx.lineWidth = 2;
      ctx.strokeRect(ox, oy, rw, rh);

      const s105 = 105 * scale;
      const s42 = 42 * scale;
      const s21 = 21 * scale;

      // 两个 105×105
      drawRectAnimated(ctx, ox, oy, s105, s105, (t - 1.5) / 1.4, "rgba(32,192,208,0.22)", PALETTE.ice, "105×105");
      drawRectAnimated(ctx, ox + s105, oy, s105, s105, (t - 2.9) / 1.4, "rgba(32,192,208,0.22)", PALETTE.ice, "105×105");

      // 两个 42×42
      const rx = ox + 2 * s105;
      drawRectAnimated(ctx, rx, oy, s42, s42, (t - 5.2) / 1.2, "rgba(248,96,56,0.25)", PALETTE.orange, "42×42");
      drawRectAnimated(ctx, rx, oy + s42, s42, s42, (t - 6.4) / 1.2, "rgba(248,96,56,0.25)", PALETTE.orange, "42×42");

      // 两个 21×21（答案高亮黄）
      const ry = oy + 2 * s42;
      drawRectAnimated(ctx, rx, ry, s21, s21, (t - 8.4) / 1.0, "rgba(255,250,0,0.34)", PALETTE.sun, "21");
      drawRectAnimated(ctx, rx + s21, ry, s21, s21, (t - 9.4) / 1.0, "rgba(255,250,0,0.34)", PALETTE.sun, "21");

      if (t > 10.2) {
        drawText(ctx, "gcd(252, 105) = 21  ✓", w / 2, oy + rh + 24, PALETTE.sun, 15, "center");
      }
    },
  },

  /* ── NT-02：贝祖硬币跳跃 + 丢番图方程 3x + 5y = 1 格点通解直线 ── */
  "nt-02": {
    title: "线性丢番图方程 3x + 5y = 1：无穷多组整数通解如何沿直线均匀排布",
    duration: 11,
    cues: [
      { t: 0, text: "直线 3x + 5y = 1 穿过二维整数格点平面，每个亮黄点都是一组整数解 (x, y)。" },
      { t: 2.5, text: "ExGCD 先锁定标准特解 (x₀, y₀) = (2, -1)：验证 3×2 + 5×(-1) = 1。" },
      { t: 5.5, text: "每次沿向量 (+5, -3) 平移（即 x = 2 + 5k, y = -1 - 3k），精准命中下一个整数解！" },
      { t: 8.5, text: "反方向平移 (-5, +3) 同样落回格点：这就是通解公式找全无穷多组解的几何本质。" },
    ],
    draw(ctx, w, h, t) {
      const cx = w * 0.48;
      const cy = h * 0.52;
      const unit = Math.min(w / 25, h / 13);
      drawGrid(ctx, w, h, cx, cy, unit);

      const toX = (x) => cx + x * unit;
      const toY = (y) => cy - y * unit;

      // 格点
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      for (let gx = -9; gx <= 9; gx++) {
        for (let gy = -5; gy <= 5; gy++) {
          ctx.beginPath();
          ctx.arc(toX(gx), toY(gy), 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 直线 3x + 5y = 1 => y = (1 - 3x)/5
      const lp = ease(t / 2.2);
      const xStart = -8;
      const xEnd = lerp(xStart, 9, lp);
      ctx.strokeStyle = PALETTE.ice;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(toX(xStart), toY((1 - 3 * xStart) / 5));
      ctx.lineTo(toX(xEnd), toY((1 - 3 * xEnd) / 5));
      ctx.stroke();

      // 特解 (2, -1)
      if (t > 2.2) {
        drawDot(ctx, toX(2), toY(-1), 6.5, PALETTE.sun, "(2, -1) k=0", 10, -10);
      }
      // 正向平移 (+5, -3) -> (7, -4)
      if (t > 5.0) {
        const p1 = ease((t - 5.0) / 1.8);
        const mx = lerp(2, 7, p1);
        const my = lerp(-1, -4, p1);
        drawArrow(ctx, toX(2), toY(-1), toX(mx), toY(my), PALETTE.green, 2.4, p1 > 0.85 ? "(+5,-3)" : "");
        if (p1 > 0.9) drawDot(ctx, toX(7), toY(-4), 6, PALETTE.sun, "(7, -4) k=1", -70, 18);
      }
      // 反向平移 (-5, +3) -> (-3, 2)
      if (t > 7.8) {
        const p2 = ease((t - 7.8) / 1.8);
        const mx = lerp(2, -3, p2);
        const my = lerp(-1, 2, p2);
        drawArrow(ctx, toX(2), toY(-1), toX(mx), toY(my), PALETTE.orange, 2.4, p2 > 0.85 ? "(-5,+3)" : "");
        if (p2 > 0.9) drawDot(ctx, toX(-3), toY(2), 6, PALETTE.sun, "(-3, 2) k=-1", 10, -10);
      }
      drawText(ctx, "3x + 5y = 1", 18, 22, PALETTE.ice, 14);
    },
  },

  /* ── SY-01：生日悖论（365 格撞车 + S 曲线在 q=23 过 50%） ── */
  "sy-01": {
    title: "生日悖论可视化：为何只需 23 人，碰撞概率就突破 50%？",
    duration: 11,
    cues: [
      { t: 0, text: "随着人数 q 增加，任意两人配对数 q(q-1)/2 呈平方级增长，碰撞概率迅速飙升！" },
      { t: 4.0, text: "23 人共有 253 对组合。黄点标出首次超过 50% 的位置，碰撞概率约为 50.7%。" },
      { t: 8.0, text: "50 人的碰撞概率约为 97.0%。同样的生日界表明，理想 n 位哈希的通用碰撞搜索约需 2^(n/2) 次尝试。" },
    ],
    draw(ctx, w, h, t) {
      const padL = 54, padR = 26, padT = 32, padB = 40;
      const gw = w - padL - padR;
      const gh = h - padT - padB;
      const maxQ = 60;
      const curQ = Math.floor(t <= 4
        ? lerp(1, 23, ease(t / 4))
        : lerp(23, 50, ease((t - 4) / 4)));

      // 坐标轴与 50% 参考线
      ctx.strokeStyle = PALETTE.axis;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, padT + gh);
      ctx.lineTo(padL + gw, padT + gh);
      ctx.stroke();

      const y50 = padT + gh * 0.5;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(255,250,0,0.45)";
      ctx.beginPath();
      ctx.moveTo(padL, y50);
      ctx.lineTo(padL + gw, y50);
      ctx.stroke();
      ctx.restore();
      drawText(ctx, "50%", padL - 10, y50, PALETTE.sun, 12, "right");
      drawText(ctx, "100%", padL - 10, padT + 4, PALETTE.muted, 11, "right");
      drawText(ctx, "人数 q", padL + gw - 10, padT + gh + 22, PALETTE.muted, 12, "right");

      const prob = (q) => {
        let p = 1;
        for (let i = 0; i < q; i++) p *= (365 - i) / 365;
        return 1 - p;
      };

      // 绘制生长曲线
      ctx.strokeStyle = PALETTE.ice;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let q = 1; q <= curQ; q++) {
        const px = padL + (q / maxQ) * gw;
        const py = padT + (1 - prob(q)) * gh;
        if (q === 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // 标记 q = 23 拐点
      if (curQ >= 23) {
        const x23 = padL + (23 / maxQ) * gw;
        const y23 = padT + (1 - prob(23)) * gh;
        drawDot(ctx, x23, y23, 6, PALETTE.sun, "q=23 (50.7%)", 10, 4);
      }

      const curP = prob(curQ);
      const cx = padL + (curQ / maxQ) * gw;
      const cy = padT + (1 - curP) * gh;
      drawDot(ctx, cx, cy, 5.5, PALETTE.green);
      drawText(ctx, `q = ${curQ}  配对 ${(curQ * (curQ - 1)) / 2}  碰撞率 ${(curP * 100).toFixed(1)}%`, 12, 18, PALETTE.ink, 13);
    },
  },

  /* ── NT-03：模 12 时钟与简化剩余系 {1,5,7,11} 乘以 5 重排动画 ── */
  "nt-03": {
    title: "乘法重排引理：在 ℤ/12ℤ 时钟上，将简化剩余系 {1, 5, 7, 11} 乘以 5",
    duration: 10,
    cues: [
      { t: 0, text: "模 12 时钟共有 12 个刻度，其中与 12 互素的简化剩余系为 {1, 5, 7, 11}（高亮绿点）。" },
      { t: 2.5, text: "把每个互素元素都乘以 5 (mod 12)：1→5, 5→1, 7→11, 11→7！" },
      { t: 6.5, text: "4 个点沿弦线完美互换位置，不重不漏落回原集合——这就是证明欧拉定理的发动机。" },
    ],
    draw(ctx, w, h, t) {
      const { cx, cy, R } = clockLayout(w, h);
      const reduced = [1, 5, 7, 11];

      ctx.strokeStyle = PALETTE.axis;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      const pos = (k) => {
        const ang = -Math.PI / 2 + (k / 12) * Math.PI * 2;
        return [cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, ang];
      };

      for (let k = 0; k < 12; k++) {
        const [x, y, ang] = pos(k);
        const isRed = reduced.includes(k);
        drawDot(ctx, x, y, isRed ? 6 : 3.5, isRed ? PALETTE.green : PALETTE.muted);
        drawText(ctx, String(k), cx + Math.cos(ang) * (R + 20), cy + Math.sin(ang) * (R + 20), isRed ? PALETTE.ink : PALETTE.muted, 12.5, "center");
      }

      const p = ease((t - 2.2) / 3.5);
      if (p > 0) {
        for (const r of reduced) {
          const target = (r * 5) % 12;
          const [x1, y1] = pos(r);
          const [x2, y2] = pos(target);
          ctx.strokeStyle = "rgba(255,250,0,0.35)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          const mx = lerp(x1, x2, p);
          const my = lerp(y1, y2, p);
          drawDot(ctx, mx, my, 6.5, PALETTE.sun);
        }
      }
      drawText(ctx, "× 5 (mod 12)  重排映射", 18, 22, PALETTE.sun, 14);
    },
  },

  /* ── NT-04：欧拉定理闭合轨道（2^k mod 13 跑完 12 步回归 1） ── */
  "nt-04": {
    title: "费马小定理 / 欧拉定理：2^k mod 13 的星形闭合轨道",
    duration: 10,
    cues: [
      { t: 0, text: "从 2^0 = 1 出发，每次乘以 2 (mod 13)，追踪光点在模 13 圆环上的跳跃轨迹。" },
      { t: 4.5, text: "光点依次经过 1 → 2 → 4 → 8 → 3 → 6 → 12 → 11 → 9 → 5 → 10 → 7…" },
      { t: 8.2, text: "第 12 步（φ(13) = 12）必然精准回归 1：2^{12} ≡ 1 (mod 13)！" },
    ],
    draw(ctx, w, h, t) {
      const pMod = 13;
      const { cx, cy, R } = clockLayout(w, h);
      const seq = [1];
      for (let i = 1; i <= 12; i++) seq.push((seq[i - 1] * 2) % pMod);

      const pos = (v) => {
        const ang = -Math.PI / 2 + (v / pMod) * Math.PI * 2;
        return [cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, ang];
      };

      for (let k = 0; k < pMod; k++) {
        const [x, y, ang] = pos(k);
        drawDot(ctx, x, y, k === 1 ? 5.5 : 3.5, k === 1 ? PALETTE.green : PALETTE.muted);
        drawText(ctx, String(k), cx + Math.cos(ang) * (R + 19), cy + Math.sin(ang) * (R + 19), PALETTE.muted, 11.5, "center");
      }

      const totalSteps = 12;
      const prog = clamp(t / 8.5) * totalSteps;
      const done = Math.floor(prog);
      const frac = ease(prog - done);

      ctx.strokeStyle = PALETTE.ice;
      ctx.lineWidth = 2;
      for (let i = 0; i < done; i++) {
        const [x1, y1] = pos(seq[i]);
        const [x2, y2] = pos(seq[i + 1]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      if (done < totalSteps) {
        const [x1, y1] = pos(seq[done]);
        const [x2, y2] = pos(seq[done + 1]);
        const mx = lerp(x1, x2, frac);
        const my = lerp(y1, y2, frac);
        ctx.strokeStyle = PALETTE.sun;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(mx, my);
        ctx.stroke();
        drawDot(ctx, mx, my, 6.5, PALETTE.sun);
      } else {
        const [x1, y1] = pos(1);
        drawDot(ctx, x1, y1, 8, PALETTE.green, "2^12 ≡ 1 ✓", 12, -10);
      }
      drawText(ctx, `k = ${done}  ·  2^k mod 13 = ${seq[done]}`, 12, 16, PALETTE.sun, 13.5);
    },
  },

  /* ── NT-05：中国剩余定理 CRT 环同构 ℤ/15ℤ ≅ ℤ/3ℤ × ℤ/5ℤ 网格扫掠 ── */
  "nt-05": {
    title: "中国剩余定理（CRT）：为什么 ℤ/15ℤ 与 3×5 环面网格一一对应",
    duration: 11,
    cues: [
      { t: 0, text: "横轴是 x mod 5（0..4），纵轴是 x mod 3（0..2），共 3×5 = 15 个格子。" },
      { t: 3.0, text: "x 从 0 开始每次 +1，光点沿 45° 对角线前进，碰壁自动折返到另一侧。" },
      { t: 8.5, text: "因 gcd(3, 5) = 1，光点不重不漏走遍全部 15 个格子——每对余数 (a, b) 都有唯一 x ∈ [0,14]！" },
    ],
    draw(ctx, w, h, t) {
      const cols = 5, rows = 3;
      const cell = Math.min((w - 120) / cols, (h - 90) / rows);
      const ox = (w - cols * cell) / 2;
      const oy = (h - rows * cell) / 2 + 12;

      const curX = Math.min(14, Math.floor(clamp(t / 9.2) * 15));

      for (let r = 0; r < rows; r++) {
        drawText(ctx, `≡${r} (m3)`, ox - 10, oy + (r + 0.5) * cell, PALETTE.muted, 11.5, "right");
        for (let c = 0; c < cols; c++) {
          const x = ox + c * cell;
          const y = oy + r * cell;
          ctx.strokeStyle = PALETTE.axis;
          ctx.strokeRect(x, y, cell, cell);
        }
      }
      for (let c = 0; c < cols; c++) {
        drawText(ctx, `≡${c} (m5)`, ox + (c + 0.5) * cell, oy - 14, PALETTE.muted, 11.5, "center");
      }

      for (let v = 0; v <= curX; v++) {
        const c = v % 5;
        const r = v % 3;
        const x = ox + c * cell;
        const y = oy + r * cell;
        const isCur = v === curX;
        ctx.fillStyle = isCur ? "rgba(255,250,0,0.32)" : "rgba(32,192,208,0.18)";
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
        drawText(ctx, String(v), x + cell / 2, y + cell / 2, isCur ? PALETTE.sun : PALETTE.ink, isCur ? 18 : 15, "center");
      }

      drawText(ctx, `x = ${curX}  ↔  (${curX % 3} mod 3, ${curX % 5} mod 5)`, 18, 20, PALETTE.sun, 13.5);
    },
  },

  /* ── NT-06：模 p=11 平方映射 x ↦ x²（成对撞击，恰好命中一半二次剩余） ── */
  "nt-06": {
    title: "二次剩余几何直觉：为什么 x² mod 11 永远只命中一半非零点？",
    duration: 10,
    cues: [
      { t: 0, text: "在模 11 的非零元素 {1..10} 中，x 与 (11 - x) 互为相反数，平方后必然撞向同一个点！" },
      { t: 3.5, text: "看！1 与 10 都射向 1；2 与 9 都射向 4；3 与 8 都射向 9；4 与 7 射向 5；5 与 6 射向 3。" },
      { t: 7.5, text: "10 个非零数两两撞车，恰好只命中 5 个二次剩余 {1, 3, 4, 5, 9}，另一半永远无法开平方！" },
    ],
    draw(ctx, w, h, t) {
      const pMod = 11;
      const { cx, cy, R } = clockLayout(w, h);
      const qrs = new Set([1, 3, 4, 5, 9]);

      const pos = (v) => {
        const ang = -Math.PI / 2 + ((v - 1) / 10) * Math.PI * 2;
        return [cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, ang];
      };

      const pairs = [[1, 10], [2, 9], [3, 8], [4, 7], [5, 6]];
      const activePairs = Math.min(5, Math.floor(clamp(t / 7.2) * 5) + 1);

      for (let idx = 0; idx < activePairs; idx++) {
        const [a, b] = pairs[idx];
        const sq = (a * a) % pMod;
        const p = ease((t - idx * 1.4) / 1.1);
        const [xa, ya] = pos(a);
        const [xb, yb] = pos(b);
        const [xt, yt] = pos(sq);
        drawArrow(ctx, xa, ya, lerp(xa, xt, p), lerp(ya, yt, p), PALETTE.ice, 1.8);
        drawArrow(ctx, xb, yb, lerp(xb, xt, p), lerp(yb, yt, p), PALETTE.orange, 1.8);
      }

      for (let v = 1; v <= 10; v++) {
        const [x, y, ang] = pos(v);
        const isQR = qrs.has(v);
        drawDot(ctx, x, y, isQR ? 6.5 : 4, isQR ? PALETTE.sun : PALETTE.muted);
        drawText(ctx, String(v), cx + Math.cos(ang) * (R + 20), cy + Math.sin(ang) * (R + 20), isQR ? PALETTE.sun : PALETTE.muted, 12.5, "center");
      }
      drawText(ctx, "黄点：二次剩余　灰点：二次非剩余", 12, 16, PALETTE.ink, 13);
    },
  },
};
