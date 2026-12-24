/**
 * anim-scenes-part3.js — 新增 14 讲密码学课程 3Blue1Brown 风格定制主动画场景
 * 覆盖：sy-02~sy-05, la-06, rs-01~rs-03, pk-01~pk-03, ct-01~ct-02, re-01
 * 全部对齐讲义具体数值算例，显式配置 steps 保证单步停靠帧与字幕 100% 同步，全比例坐标兼容窄屏与宽屏。
 */

import { PALETTE, clamp, ease, lerp, drawArrow, drawCurvedArrow, drawDot, drawPill, drawText } from "./anim-engine.js";

function fs(w, base, min = 9.5) {
  return w < 520 ? Math.max(min, Number((base * 0.84).toFixed(1))) : base;
}

function drawDashed(ctx, x1, y1, x2, y2, color, dash = [5, 4], lw = 1.5) {
  ctx.save();
  if (ctx.setLineDash) ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawXorNode(ctx, cx, cy, r, color = PALETTE.sun, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  if (ctx.arc && ctx.fill) {
    ctx.fillStyle = PALETTE.bg;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.56, cy);
  ctx.lineTo(cx + r * 0.56, cy);
  ctx.moveTo(cx, cy - r * 0.56);
  ctx.lineTo(cx, cy + r * 0.56);
  ctx.stroke();
  ctx.restore();
}

export const SCENES_PART3 = {
  /* ── 1. SY-02：OTP 完美保密动态柱状与分支图（对齐传感器异常率 1/4 算例） ── */
  "sy-02": {
    title: "一次一密（OTP）完美保密：均匀密钥如何把 3/4 : 1/4 有偏明文拉平为 1/2",
    duration: 12.5,
    layout: "stage",
    steps: [1.6, 4.8, 8.0, 11.2],
    cues: [
      { t: 0, text: "传感器平时 3/4 正常（M=0）、1/4 异常（M=1），先验分布明显偏向 0。" },
      { t: 2.2, text: "抛公平硬币 K ∈ {0,1}（各 1/2）异或加密 C = M ⊕ K，展开四条概率分支（3/8 与 1/8）。" },
      { t: 5.8, text: "汇总密文分布：Pr[C=0] = 3/8 + 1/8 = 1/2，Pr[C=1] = 3/8 + 1/8 = 1/2，完美拉平！" },
      { t: 9.0, text: "看到 C=1 后：Pr[M=1 | C=1] = (1/8)/(1/2) = 1/4 = Pr[M=1]，窃听者零信息增益！" },
    ],
    draw(ctx, w, h, t) {
      const topY = h * 0.11;
      const hasBanner = t >= 9.0;
      const shortBanner = w < 450;
      const baseY = h * (shortBanner ? 0.70 : 0.76);
      const maxBarH = Math.max(48, (baseY - topY - 18) * 0.92);

      const leftX = w * 0.17;
      const rightX = w * 0.83;
      const barW = clamp(w * 0.082, 26, 52);
      const gap = clamp(w * 0.022, 8, 18);

      drawText(ctx, "先验明文 M", leftX, topY, PALETTE.muted, fs(w, 12.5), "center");
      drawText(ctx, "公平密钥 K (各 1/2)", w * 0.50, topY, PALETTE.sun, fs(w, 12), "center");
      drawText(ctx, "密文分布 C", rightX, topY, PALETTE.muted, fs(w, 12.5), "center");

      // 左侧先验柱：M=0 (3/4), M=1 (1/4)
      const pPrior = ease(t / 1.2);
      const m0X = leftX - barW - gap / 2;
      const m1X = leftX + gap / 2;
      const hM0 = maxBarH * 0.75 * pPrior;
      const hM1 = maxBarH * 0.25 * pPrior;

      drawPill(ctx, m0X, baseY - hM0, barW, hM0, "rgba(32,192,208,0.32)", PALETTE.ice, 5);
      drawPill(ctx, m1X, baseY - hM1, barW, hM1, "rgba(248,96,56,0.34)", PALETTE.orange, 5);
      drawText(ctx, "M=0", m0X + barW / 2, baseY + 12, PALETTE.ice, fs(w, 11), "center");
      drawText(ctx, "M=1", m1X + barW / 2, baseY + 12, PALETTE.orange, fs(w, 11), "center");
      if (pPrior > 0.5) {
        drawText(ctx, "3/4", m0X + barW / 2, baseY - hM0 - 10, PALETTE.ice, fs(w, 11.5), "center");
        drawText(ctx, "1/4", m1X + barW / 2, baseY - hM1 - 10, PALETTE.orange, fs(w, 11.5), "center");
      }

      // 中间四条概率流分支
      const srcX = m1X + barW + 8;
      const dstX = rightX - barW - gap / 2 - 8;
      const yTop = topY + 24;
      const yBot = baseY - 14;
      const y0 = lerp(yTop, yBot, 0.26);
      const y1 = lerp(yTop, yBot, 0.76);

      const branches = [
        { sy: y0, dy: y0, col: PALETTE.ice, lw: 3.6, tag: "K=0 (3/8)", ty: -10 },
        { sy: y0, dy: y1, col: PALETTE.ice, lw: 3.6, tag: "K=1 (3/8)", ty: -8 },
        { sy: y1, dy: y1, col: PALETTE.orange, lw: 2.0, tag: "K=0 (1/8)", ty: 11 },
        { sy: y1, dy: y0, col: PALETTE.orange, lw: 2.0, tag: "K=1 (1/8)", ty: 9 },
      ];

      branches.forEach((b, i) => {
        const bp = ease((t - 2.1 - i * 0.28) / 1.3);
        if (bp <= 0.01) return;
        const pulse = bp > 0.95 ? ((t * 0.65 + i * 0.25) % 1) : -1;
        drawCurvedArrow(ctx, srcX, b.sy, (srcX + dstX) / 2, (b.sy + b.dy) / 2, dstX, b.dy, b.col, b.lw, bp, pulse);
        if (bp > 0.72) {
          const u = i === 1 || i === 3 ? 0.34 : 0.52;
          drawText(ctx, b.tag, lerp(srcX, dstX, u), lerp(b.sy, b.dy, u) + b.ty, b.col, fs(w, 10, 8.8), "center");
        }
      });

      // 右侧堆叠密文柱：C=0 (3/8 ice + 1/8 orange = 1/2), C=1 (3/8 ice + 1/8 orange = 1/2)
      const pOut = ease((t - 5.6) / 1.5);
      const c0X = rightX - barW - gap / 2;
      const c1X = rightX + gap / 2;
      drawText(ctx, "C=0", c0X + barW / 2, baseY + 12, PALETTE.ink, fs(w, 11), "center");
      drawText(ctx, "C=1", c1X + barW / 2, baseY + 12, PALETTE.ink, fs(w, 11), "center");

      if (pOut > 0.01) {
        const h38 = maxBarH * 0.375 * pOut;
        const h18 = maxBarH * 0.125 * pOut;
        const hHalf = h38 + h18;

        for (const cx of [c0X, c1X]) {
          drawPill(ctx, cx, baseY - h38, barW, h38, "rgba(32,192,208,0.34)", PALETTE.ice, 4);
          drawPill(ctx, cx, baseY - hHalf, barW, h18, "rgba(248,96,56,0.38)", PALETTE.orange, 4);
        }

        if (pOut > 0.75) {
          drawDashed(ctx, c0X - 8, baseY - hHalf, c1X + barW + 8, baseY - hHalf, PALETTE.sun, [4, 4], 1.7);
          drawText(ctx, "1/2", c0X + barW / 2, baseY - hHalf - 10, PALETTE.sun, fs(w, 11.5), "center");
          drawText(ctx, "1/2", c1X + barW / 2, baseY - hHalf - 10, PALETTE.sun, fs(w, 11.5), "center");
        }
      }

      if (hasBanner) {
        const a = ease((t - 9.0) / 1.0);
        const bh = shortBanner ? 34 : clamp(h * 0.11, 20, 26);
        const by = h - bh - 4;
        ctx.save();
        ctx.globalAlpha = a;
        drawPill(ctx, w * 0.05, by, w * 0.90, bh, "rgba(0,255,162,0.13)", PALETTE.green, 6, 1.5);
        if (shortBanner) {
          drawText(ctx, "Pr[M=1 | C=1] = (1/8) ÷ (1/2)", w / 2, by + 10, PALETTE.green, 11, "center");
          drawText(ctx, "= 1/4 = Pr[M=1]", w / 2, by + 25, PALETTE.green, 11, "center");
        } else {
          drawText(ctx, "Pr[M=1 | C=1] = (1/8) ÷ (1/2) = 1/4 = Pr[M=1]", w / 2, by + bh / 2, PALETTE.green, 11.5, "center");
        }
        ctx.restore();
      }
    },
  },

  /* ── 2. SY-03：种子数、像集大小与计算区分 ── */
  "sy-03": {
    title: "从 4 个种子到 8 个串：映射的覆盖率与区分优势",
    duration: 12.5,
    layout: "stage",
    steps: [1.5, 4.8, 7.6, 11.0],
    cues: [
      { t: 0, text: "两位种子有 4 个，三位输出串有 8 个。下图用一个小映射演示怎样数像集。" },
      { t: 2.2, text: "01 和 10 都映到 011。四个种子只占三个输出位置，覆盖率为 3/8，小于计数上界 4/8。" },
      { t: 5.6, text: "若从 8 个串中均匀抽取，落在这三个位置的概率为 3/8。用图中的 G 生成则一定在其中。" },
      { t: 8.6, text: "一般地，s 位种子生成 ℓ 位输出，覆盖率至多 2^(s−ℓ)。安全 PRG 还要求每个高效算法的区分优势随 s 增长而可忽略。" },
    ],
    draw(ctx, w, h, t) {
      const seedX = w * 0.16;
      const outX = [w * 0.57, w * 0.84];
      const rowY = (i) => h * (0.19 + i * 0.115);
      const outWidth = Math.min(73, w * 0.17);
      const cellHeight = Math.min(30, h * 0.072);
      const image = [0, 3, 3, 6];
      const outputs = Array.from({ length: 8 }, (_, i) => i);
      const columns = [outputs.filter(v => image.includes(v)), outputs.filter(v => !image.includes(v))];
      const outputY = (i, count) => h * (0.19 + (i / (count - 1)) * 0.345);
      drawText(ctx, "2 位种子", seedX, h * 0.065, PALETTE.sun, 12, "center");
      drawText(ctx, "输出（3 位）", (outX[0] + outX[1]) / 2, h * 0.065, PALETTE.ice, 12, "center");

      for (let s = 0; s < image.length; s++) {
        const y = rowY(s);
        drawText(ctx, s.toString(2).padStart(2, "0"), seedX, y, PALETTE.sun, 12, "center");
        const v = image[s];
        const endX = outX[0] - outWidth / 2 - 2;
        const endY = outputY(columns[0].indexOf(v), columns[0].length);
        const phase = ease((t - 2.2 - s * 0.26) / 1.0);
        if (phase > 0) {
          const color = v === 3 ? PALETTE.orange : PALETTE.ice;
          drawCurvedArrow(ctx, seedX + 16, y, w * 0.29, y, endX, endY, color, 1.8, phase);
        }
      }
      columns.forEach((values, col) => {
        const cx = outX[col];
        values.forEach((v, i) => {
          const y = outputY(i, values.length);
          const seen = image.some((value, s) => value === v && t >= 3.2 + s * 0.26);
          const color = seen ? (v === 3 ? PALETTE.orange : PALETTE.ice) : PALETTE.muted;
          drawPill(ctx, cx - outWidth / 2, y - cellHeight / 2, outWidth, cellHeight, PALETTE.bg, color, 4);
          drawText(ctx, v.toString(2).padStart(3, "0"), cx, y, color, 12, "center");
        });
      });
      if (t >= 4) {
        drawText(ctx, "01、10 → 011：覆盖率 3/8 < 4/8", w / 2, h * 0.67, PALETTE.orange, 12, "center");
      }
      if (t >= 5.6) {
        drawText(ctx, "落入像集：均匀串 3/8，G 的输出 1", w / 2, h * 0.79, PALETTE.ice, 12, "center");
      }
      if (t >= 8.6) {
        drawText(ctx, "一般上界 |Im G| / 2^ℓ ≤ 2^(s−ℓ)", w / 2, h * 0.91, PALETTE.green, 12, "center");
      }
    },
  },

  /* CBC 的串行依赖和 CTR 的消息编号 */
  "sy-04": {
    title: "CBC 与 CTR 怎样处理三个分组？",
    duration: 13.5,
    layout: "stage",
    steps: [2.2, 5.4, 8.4, 11.6],
    cues: [
      { t: 0, text: "上半区 CBC：随机 IV 与 M₁ 异或后经 E_K 得 C₁，再把 C₁ 串行链入下一块 M₂ ⊕ C₁。" },
      { t: 3.2, text: "CBC 加密必须一块等一块串行推进；但每次换随机 IV 能把相同明文打散。" },
      { t: 6.2, text: "下半区 CTR：计数器 (N,0), (N,1), (N,2) 独立送入 E_K 生成密钥流，天然支持全并行！" },
      { t: 9.6, text: "发送方为下一条消息分配新编号。每个分组输入都要唯一。" },
    ],
    draw(ctx, w, h, t) {
      const midY = h * 0.49;
      drawDashed(ctx, 14, midY, w - 14, midY, PALETTE.axis, [5, 4], 1.2);

      const cols = 3;
      const startX = w * 0.24;
      const colSpan = (w * 0.70) / cols;
      const boxW = clamp(colSpan * 0.46, 38, 70);
      const boxH = clamp(h * 0.08, 18, 28);

      // ── 上半区：CBC ──
      drawText(ctx, "CBC 串行链", 12, midY * 0.14, PALETTE.ice, fs(w, 11.5), "left");
      const yM = midY * 0.22;
      const yXor = midY * 0.44;
      const yEnc = midY * 0.67;
      const yC = midY * 0.90;

      const ivX = startX - colSpan * 0.50;
      drawPill(ctx, ivX - 18, yXor - 10, 36, 20, "rgba(255,250,0,0.16)", PALETTE.sun, 5, 1.5);
      drawText(ctx, "IV", ivX, yXor, PALETTE.sun, fs(w, 10.5), "center");

      for (let i = 0; i < cols; i++) {
        const cx = startX + i * colSpan;
        const pBlock = ease((t - (0.3 + i * 1.5)) / 1.1);
        const alpha = clamp(0.22 + pBlock * 0.78);

        ctx.save();
        ctx.globalAlpha = alpha;
        drawText(ctx, `M${i + 1}`, cx, yM, PALETTE.ink, fs(w, 11), "center");
        drawArrow(ctx, cx, yM + 7, cx, yXor - 9, PALETTE.muted, 1.5);
        drawXorNode(ctx, cx, yXor, 8, PALETTE.sun, alpha);
        drawArrow(ctx, cx, yXor + 8, cx, yEnc - boxH / 2 - 1, PALETTE.ice, 1.7);
        drawPill(ctx, cx - boxW / 2, yEnc - boxH / 2, boxW, boxH, "rgba(32,192,208,0.22)", PALETTE.ice, 5);
        drawText(ctx, "E_K", cx, yEnc, PALETTE.ice, fs(w, 11), "center");
        drawArrow(ctx, cx, yEnc + boxH / 2 + 1, cx, yC - 8, PALETTE.green, 1.7);
        drawText(ctx, `C${i + 1}`, cx, yC, PALETTE.green, fs(w, 11), "center");
        ctx.restore();

        if (i === 0 && pBlock > 0.1) {
          drawArrow(ctx, ivX + 20, yXor, lerp(ivX + 20, cx - 10, pBlock), yXor, PALETTE.sun, 1.8);
        }
        if (i < cols - 1) {
          const pChain = ease((t - (1.3 + i * 1.5)) / 0.9);
          if (pChain > 0.02) {
            const nextX = startX + (i + 1) * colSpan;
            const turnX = cx + colSpan * 0.44;
            ctx.save();
            ctx.strokeStyle = PALETTE.sun;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(cx + 11, yC);
            ctx.lineTo(turnX, yC);
            ctx.lineTo(turnX, yXor);
            ctx.lineTo(lerp(turnX, nextX - 11, pChain), yXor);
            ctx.stroke();
            ctx.restore();
            if (pChain > 0.8) drawArrow(ctx, turnX, yXor, nextX - 10, yXor, PALETTE.sun, 1.8);
          }
        }
      }

      if (t < 9.6) {
        drawText(ctx, "CTR 并行流", 12, midY + (h - midY) * 0.14, PALETTE.green, fs(w, 11.5), "left");
        const cY0 = midY + (h - midY) * 0.22;
        const cYEnc = midY + (h - midY) * 0.48;
        const cYXor = midY + (h - midY) * 0.73;
        const cYC = midY + (h - midY) * 0.91;
        const pCtr = ease((t - 6.0) / 1.4);

        for (let i = 0; i < cols; i++) {
          const cx = startX + i * colSpan;
          ctx.save();
          ctx.globalAlpha = clamp(0.18 + pCtr * 0.82);
          drawPill(ctx, cx - boxW * 0.56, cY0 - 9, boxW * 1.12, 18, "rgba(0,255,162,0.14)", PALETTE.green, 4, 1.5);
          drawText(ctx, `(N,${i})`, cx, cY0, PALETTE.green, fs(w, 10, 8.8), "center");

          const pulse = pCtr > 0.9 ? ((t * 0.9 + i * 0.1) % 1) : -1;
          drawArrow(ctx, cx, cY0 + 10, cx, cYEnc - boxH / 2 - 1, PALETTE.green, 1.7, "", pulse);
          drawPill(ctx, cx - boxW / 2, cYEnc - boxH / 2, boxW, boxH, "rgba(0,255,162,0.16)", PALETTE.green, 5);
          drawText(ctx, "E_K", cx, cYEnc, PALETTE.green, fs(w, 11), "center");

          drawArrow(ctx, cx, cYEnc + boxH / 2 + 1, cx, cYXor - 9, PALETTE.green, 1.7);
          drawXorNode(ctx, cx, cYXor, 8, PALETTE.green, 1);
          drawText(ctx, `M${i + 1}`, cx - boxW * 0.62, cYXor, PALETTE.ink, fs(w, 10.5), "center");
          drawArrow(ctx, cx - boxW * 0.42, cYXor, cx - 10, cYXor, PALETTE.muted, 1.3);

          drawArrow(ctx, cx, cYXor + 8, cx, cYC - 8, PALETTE.green, 1.7);
          drawText(ctx, `C${i + 1}`, cx, cYC, PALETTE.green, fs(w, 11), "center");
          ctx.restore();
        }
      } else {
        const half = h - midY;
        drawText(ctx, "CTR · 分配新的消息编号", w / 2, midY + half * 0.17, PALETTE.green, 12, "center");
        for (let row = 0; row < 2; row++) {
          const y = midY + half * (0.45 + 0.3 * row);
          const ink = row ? PALETTE.sun : PALETTE.ice;
          drawText(ctx, "消息 " + (row + 1), w * 0.13, y, ink, 11, "center");
          for (let i = 0; i < cols; i++) {
            const x = w * (0.36 + i * 0.24);
            const label = "(N" + (row + 1) + ", " + i + ")";
            drawPill(ctx, x - 31, y - 13, 62, 26, "#222933", ink, 4);
            drawText(ctx, label, x, y, ink, 11, "center");
          }
        }
      }
    },
  },

  /* ── 4. SY-05：Encrypt-then-MAC / AEAD 报文验证流水线 ── */
  "sy-05": {
    title: "Encrypt-then-MAC：收件端先验证 MAC，再解密",
    duration: 12.5,
    layout: "stage",
    steps: [2.0, 5.0, 7.8, 11.0],
    cues: [
      { t: 0, text: "发送端先将明文 M 用 K_e 加密为密文 C（Encrypt-then-MAC 组合顺序）。" },
      { t: 2.6, text: "把 A（记录号 17）和 C 无歧义地编码后，用独立的 MAC 密钥生成标签 T。" },
      { t: 5.8, text: "收件端用预期的 A 和收到的 C 重算标签。本次 T′ = T，验证 MAC 通过，接着解密取得 M。" },
      { t: 9.0, text: "再让收件端预期记录号 18。本例重算 T′ ≠ T，返回 ⊥。在安全 MAC 的假设下，高效对手使新记录被误接受的概率可忽略。" },
    ],
    draw(ctx, w, h, t) {
      const pad = clamp(w * 0.035, 10, 24);
      const midY = h * 0.47;
      drawDashed(ctx, pad, midY, w - pad, midY, PALETTE.axis, [5, 5], 1.2);

      drawText(ctx, "发送端 (Encrypt-then-MAC)", pad, midY * 0.15, PALETTE.ice, fs(w, 11.5), "left");
      const yS1 = midY * 0.44;
      const yS2 = midY * 0.80;
      const bw = clamp(w * 0.145, 52, 96);
      const bh = clamp(h * 0.095, 20, 32);

      const xM = pad + bw * 0.45;
      const xEnc = w * 0.30;
      const xC = w * 0.50;
      const xMac = w * 0.70;
      const xPkg = w * 0.89;

      const pEnc = ease(t / 1.5);
      drawPill(ctx, xM - bw * 0.42, yS1 - bh / 2, bw * 0.84, bh, "rgba(255,255,255,0.06)", PALETTE.ink, 6);
      drawText(ctx, "明文 M", xM, yS1, PALETTE.ink, fs(w, 11), "center");

      if (pEnc > 0.1) {
        drawArrow(ctx, xM + bw * 0.44, yS1, lerp(xM + bw * 0.44, xEnc - bw / 2 - 2, pEnc), yS1, PALETTE.ice, 1.9);
        drawPill(ctx, xEnc - bw / 2, yS1 - bh / 2, bw, bh, "rgba(32,192,208,0.20)", PALETTE.ice, 7);
        drawText(ctx, "Enc(K_e)", xEnc, yS1, PALETTE.ice, fs(w, 11), "center");
      }
      if (pEnc > 0.6) {
        drawArrow(ctx, xEnc + bw / 2 + 2, yS1, xC - bw * 0.38, yS1, PALETTE.ice, 1.9);
        drawPill(ctx, xC - bw * 0.36, yS1 - bh / 2, bw * 0.72, bh, "rgba(32,192,208,0.28)", PALETTE.ice, 6);
        drawText(ctx, "密文 C", xC, yS1, PALETTE.sun, fs(w, 11), "center");
      }

      const pMac = ease((t - 2.4) / 1.8);
      drawPill(ctx, xC - bw * 0.36, yS2 - bh / 2, bw * 0.72, bh, "rgba(179,136,255,0.18)", PALETTE.purple, 6);
      drawText(ctx, "A (#17)", xC, yS2, PALETTE.purple, fs(w, 10.5), "center");

      if (pMac > 0.05) {
        ctx.save();
        ctx.globalAlpha = pMac;
        drawArrow(ctx, xC + bw * 0.38, yS1 + 3, xMac - bw / 2 - 2, yS2 - 5, PALETTE.sun, 1.7);
        drawArrow(ctx, xC + bw * 0.38, yS2, xMac - bw / 2 - 2, yS2 + 3, PALETTE.purple, 1.7);
        drawPill(ctx, xMac - bw / 2, yS2 - bh / 2, bw, bh, "rgba(255,250,0,0.18)", PALETTE.sun, 7);
        drawText(ctx, "MAC(K_m)", xMac, yS2, PALETTE.sun, fs(w, 10.5), "center");
        drawArrow(ctx, xMac + bw / 2 + 2, yS2, xPkg - bw * 0.56, (yS1 + yS2) / 2, PALETTE.sun, 1.9);
        drawPill(ctx, xPkg - bw * 0.54, (yS1 + yS2) / 2 - bh * 0.62, bw * 1.08, bh * 1.24, "rgba(0,255,162,0.12)", PALETTE.green, 7);
        drawText(ctx, "(A, C, T)", xPkg, (yS1 + yS2) / 2, PALETTE.green, fs(w, 10.5, 9), "center");
        ctx.restore();
      }

      const tampered = t >= 9.0;
      const pRx = ease((t - 5.6) / 1.4);
      const yR = midY + (h - midY) * 0.50;

      drawText(
        ctx,
        tampered ? "收件端预期记录号 18" : "收件端先验证 MAC，再解密",
        pad,
        midY + (h - midY) * 0.16,
        tampered ? PALETTE.orange : PALETTE.green,
        fs(w, 11.5),
        "left"
      );

      if (pRx > 0.01) {
        ctx.save();
        ctx.globalAlpha = pRx;
        const rxIn = w * 0.14;
        const rxMac = w * 0.37;
        const rxGate = w * 0.60;
        const rxDec = w * 0.84;

        const pktCol = tampered ? PALETTE.orange : PALETTE.green;
        drawPill(ctx, rxIn - bw * 0.54, yR - bh / 2, bw * 1.08, bh, tampered ? "rgba(248,96,56,0.22)" : "rgba(0,255,162,0.12)", pktCol, 6);
        drawText(ctx, tampered ? "(18, C, T)" : "(A, C, T)", rxIn, yR, pktCol, fs(w, 10.5, 9), "center");

        drawArrow(ctx, rxIn + bw * 0.56, yR, rxMac - bw / 2 - 2, yR, pktCol, 1.9);
        drawPill(ctx, rxMac - bw / 2, yR - bh / 2, bw, bh, "rgba(255,250,0,0.15)", PALETTE.sun, 7);
        drawText(ctx, "重算 T'", rxMac, yR, PALETTE.sun, fs(w, 11), "center");

        drawArrow(ctx, rxMac + bw / 2 + 2, yR, rxGate - bw * 0.54, yR, pktCol, 1.9);
        drawPill(
          ctx,
          rxGate - bw * 0.52,
          yR - bh * 0.60,
          bw * 1.04,
          bh * 1.20,
          tampered ? "rgba(248,96,56,0.28)" : "rgba(0,255,162,0.22)",
          pktCol,
          8,
          2.1
        );
        drawText(ctx, tampered ? "T' ≠ T ✗" : "T' == T ✓", rxGate, yR, pktCol, fs(w, 11.5, 9.5), "center");

        if (!tampered) {
          drawArrow(ctx, rxGate + bw * 0.54, yR, rxDec - bw / 2 - 2, yR, PALETTE.green, 2.1, "", (t * 0.8) % 1);
          drawPill(ctx, rxDec - bw / 2, yR - bh / 2, bw, bh, "rgba(32,192,208,0.22)", PALETTE.ice, 7);
          drawText(ctx, "Dec → M", rxDec, yR, PALETTE.ice, fs(w, 11), "center");
        } else {
          drawDashed(ctx, rxGate + bw * 0.54, yR, rxDec - bw / 2 - 4, yR, "rgba(248,96,56,0.45)", [4, 4], 1.6);
          drawText(ctx, "⊘", (rxGate + bw * 0.54 + rxDec - bw / 2) / 2, yR, PALETTE.orange, fs(w, 18), "center");
          drawPill(ctx, rxDec - bw / 2, yR - bh / 2, bw, bh, "rgba(255,255,255,0.03)", PALETTE.muted, 7, 1.2);
          drawText(ctx, "输出 ⊥", rxDec, yR, PALETTE.orange, fs(w, 11), "center");
          drawText(ctx, "本例 MAC 验证失败，返回 ⊥", w / 2, h - 10, PALETTE.orange, fs(w, 10.5, 8.8), "center");
        }
        ctx.restore();
      }
    },
  },

  /* ── 5. LA-06：LWE 模 17 圆周解码（修正 12/13 距离说明与上下标签安全边距） ── */
  "la-06": {
    title: "LWE 模 17 圆周解码：绿区 {13..16,0..3}、蓝区 {5..12} 与唯一平局点 4",
    duration: 12.5,
    layout: "stage",
    steps: [1.6, 4.4, 7.8, 11.0],
    cues: [
      { t: 0, text: "模 17 圆环（0..16）：比特 0 编码在中心 0，比特 1 编码在中心 ⌊17/2⌋ = 8。" },
      { t: 2.2, text: "绿区 {13..16, 0..3} 离 0 更近（判 0）；蓝区 {5..12} 离 8 更近（判 1）。" },
      { t: 5.6, text: "加噪落点：收到 16 = 0−1 解回 0；收到 10 = 8+2 解回 1，小误差被判决扇区稳稳吸收！" },
      { t: 9.0, text: "唯一平局点 4：离 0 和 8 都是 4 步（而 13 离 0 为 4 步、离 8 为 5 步仍判 0）！" },
    ],
    draw(ctx, w, h, t) {
      const q = 17;
      const showCard = w >= 460;
      const cx = showCard ? w * 0.36 : w * 0.50;
      const cy = h * 0.52;
      const R = Math.max(42, Math.min(showCard ? w * 0.25 : w * 0.34, h * 0.34));
      const ang = (k) => -Math.PI / 2 + (k * Math.PI * 2) / q;

      const pSec = ease((t - 2.0) / 1.4);
      if (pSec > 0.01 && ctx.arc && ctx.fill) {
        ctx.save();
        ctx.globalAlpha = pSec;
        ctx.fillStyle = "rgba(0,255,162,0.15)";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, ang(12.5), ang(20.5));
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(32,192,208,0.17)";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, ang(4.5), ang(12.5));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (ctx.arc) {
        ctx.save();
        ctx.strokeStyle = PALETTE.axis;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const labelR = R + (w < 420 ? 13 : 16);
      for (let k = 0; k < q; k++) {
        const a = ang(k);
        const px = cx + Math.cos(a) * R;
        const py = cy + Math.sin(a) * R;
        const lx = cx + Math.cos(a) * labelR;
        const ly = cy + Math.sin(a) * labelR;

        let col = PALETTE.muted;
        let rad = 3.0;
        let glow = false;
        if (k === 0) {
          col = PALETTE.green;
          rad = 6;
          glow = true;
        } else if (k === 8) {
          col = PALETTE.ice;
          rad = 6;
          glow = true;
        } else if (k === 4 && t >= 8.8) {
          col = PALETTE.orange;
          rad = 5.8;
          glow = true;
        }
        drawDot(ctx, px, py, rad, col, "", 0, 0, "center", glow);
        drawText(ctx, String(k), lx, ly, col, fs(w, k === 0 || k === 8 ? 12 : 10, 8.8), "center");
      }

      // 圆心暗色表盘底座 + 标题（避免压在扇区分界线上）
      if (ctx.arc && ctx.fill) {
        ctx.save();
        ctx.fillStyle = PALETTE.bg;
        ctx.strokeStyle = "rgba(255,255,255,0.14)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(34, R * 0.44), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      drawText(ctx, "mod 17", cx, cy - 6, PALETTE.ink, fs(w, 11.5, 9.2), "center");
      drawText(ctx, "0→0 | 8→1", cx, cy + 8, PALETTE.muted, fs(w, 9.5, 8.0), "center");

      // 加噪样本演示：0 -> 16 (e=-1), 8 -> 10 (e=+2)
      const pSamp = ease((t - 5.4) / 1.4);
      if (pSamp > 0.01) {
        const a0 = lerp(ang(0), ang(-1), pSamp);
        const s0x = cx + Math.cos(a0) * (R * 0.74);
        const s0y = cy + Math.sin(a0) * (R * 0.74);
        drawDot(ctx, s0x, s0y, 5, PALETTE.sun, "", 0, 0, "center", true);
        if (pSamp > 0.7) drawText(ctx, "16 → 判0", s0x - 8, s0y + 11, PALETTE.green, fs(w, 10, 8.5), "right");

        const a1 = lerp(ang(8), ang(10), pSamp);
        const s1x = cx + Math.cos(a1) * (R * 0.74);
        const s1y = cy + Math.sin(a1) * (R * 0.74);
        drawDot(ctx, s1x, s1y, 5, PALETTE.sun, "", 0, 0, "center", true);
        if (pSamp > 0.7) drawText(ctx, "10 → 判1", s1x - 6, s1y - 11, PALETTE.ice, fs(w, 10, 8.5), "right");
      }

      if (t >= 8.8) {
        const pTie = ease((t - 8.8) / 1.0);
        const a4 = ang(4);
        drawDashed(ctx, cx, cy, cx + Math.cos(a4) * (R + 6) * pTie, cy + Math.sin(a4) * (R + 6) * pTie, PALETTE.orange, [5, 3], 2.2);
      }

      if (showCard) {
        const cardX = w * 0.67;
        const cardW = w * 0.29;
        const cardY = h * 0.14;
        const cardH = h * 0.72;
        drawPill(ctx, cardX, cardY, cardW, cardH, "rgba(255,255,255,0.03)", PALETTE.axis, 10, 1.3);
        drawText(ctx, "模 17 最近中心译码", cardX + cardW / 2, cardY + cardH * 0.14, PALETTE.ink, fs(w, 11.5), "center");
        drawText(ctx, "• 绿区 {13..16, 0..3}", cardX + 10, cardY + cardH * 0.31, PALETTE.green, fs(w, 10.5, 9), "left");
        drawText(ctx, "  离 0 更近 (13 距0为4<5)", cardX + 10, cardY + cardH * 0.43, PALETTE.muted, fs(w, 9.5, 8.5), "left");
        drawText(ctx, "• 蓝区 {5..12}", cardX + 10, cardY + cardH * 0.58, PALETTE.ice, fs(w, 10.5, 9), "left");
        drawText(ctx, "  离 8 更近 (12 距8为4<5)", cardX + 10, cardY + cardH * 0.70, PALETTE.muted, fs(w, 9.5, 8.5), "left");
        if (t >= 8.8) {
          drawText(ctx, "⚠ 平局点 4: 距0与8皆为4", cardX + 10, cardY + cardH * 0.86, PALETTE.orange, fs(w, 10, 8.5), "left");
        }
      }
    },
  },

  /* ── 6. RS-01：Sigma 协议三步交互 + 模拟器时间倒流 ── */
  "rs-01": {
    title: "Schnorr Sigma 协议三步交互（a → c → z）与模拟器时间倒流",
    duration: 13.5,
    layout: "stage",
    steps: [1.8, 4.0, 7.0, 11.8],
    cues: [
      { t: 0, text: "真实交互：证明者 P 持见证 w（公开 y = g^w），选随机 r 发送首消息 a = g^r。" },
      { t: 2.5, text: "验证者 V 抛随机挑战 c ← ℤ_q；P 计算响应 z = r + c·w mod q 返回。" },
      { t: 5.4, text: "V 公开核验 g^z == a · y^c（因 g^(r+cw) = g^r · y^c），完备性通过！" },
      { t: 8.6, text: "模拟器时间倒流（不知 w！）：先抽 (c, z)，再倒推 a = g^z · y^(−c)，分布完全一致！" },
    ],
    draw(ctx, w, h, t) {
      const simMode = t >= 8.5;
      const pSim = ease((t - 8.5) / 1.0);

      const leftX = w * 0.22;
      const rightX = w * 0.78;
      const topY = h * 0.20;
      const botY = h * 0.82;

      drawText(
        ctx,
        simMode ? "⏪ 模拟器 Sim（无见证 w，逆向合成同分布记录）" : "▶ 真实交互（证明者 P 持有秘密指数 w）",
        w / 2,
        h * 0.08,
        simMode ? PALETTE.purple : PALETTE.sun,
        fs(w, 12, 9.5),
        "center"
      );

      const pCol = simMode ? PALETTE.purple : PALETTE.ice;
      drawPill(ctx, leftX - 46, topY - 12, 92, 24, "rgba(32,192,208,0.14)", pCol, 7);
      drawText(ctx, simMode ? "Sim (无 w)" : "P (知 w)", leftX, topY, pCol, fs(w, 11.5), "center");

      drawPill(ctx, rightX - 46, topY - 12, 92, 24, "rgba(0,255,162,0.12)", PALETTE.green, 7);
      drawText(ctx, "V (y = g^w)", rightX, topY, PALETTE.green, fs(w, 11.5), "center");

      drawDashed(ctx, leftX, topY + 14, leftX, botY, PALETTE.axis, [4, 4], 1.4);
      drawDashed(ctx, rightX, topY + 14, rightX, botY, PALETTE.axis, [4, 4], 1.4);

      const y1 = lerp(topY + 24, botY - 14, 0.14);
      const y2 = lerp(topY + 24, botY - 14, 0.50);
      const y3 = lerp(topY + 24, botY - 14, 0.86);

      if (!simMode) {
        const p1 = ease(t / 1.4);
        drawArrow(ctx, leftX + 8, y1, lerp(leftX + 8, rightX - 8, p1), y1, PALETTE.sun, 2.3, "", p1 > 0.95 ? (t * 0.8) % 1 : -1);
        drawText(ctx, "① 承诺 a = g^r", w / 2, y1 - 11, PALETTE.sun, fs(w, 11.5), "center");

        const p2 = ease((t - 2.4) / 1.2);
        if (p2 > 0.01) {
          drawArrow(ctx, rightX - 8, y2, lerp(rightX - 8, leftX + 8, p2), y2, PALETTE.ice, 2.3, "", p2 > 0.95 ? (t * 0.8 + 0.3) % 1 : -1);
          drawText(ctx, "② 挑战 c ← ℤ_q", w / 2, y2 - 11, PALETTE.ice, fs(w, 11.5), "center");
        }

        const p3 = ease((t - 3.9) / 1.2);
        if (p3 > 0.01) {
          drawArrow(ctx, leftX + 8, y3, lerp(leftX + 8, rightX - 8, p3), y3, PALETTE.green, 2.3, "", p3 > 0.95 ? (t * 0.8 + 0.6) % 1 : -1);
          drawText(ctx, "③ 响应 z = r + c·w mod q", w / 2, y3 - 11, PALETTE.green, fs(w, 11.5), "center");
        }

        if (t >= 5.5) {
          const pv = ease((t - 5.5) / 0.8);
          ctx.save();
          ctx.globalAlpha = pv;
          drawPill(ctx, w * 0.20, h * 0.86, w * 0.60, h * 0.10, "rgba(0,255,162,0.14)", PALETTE.green, 6);
          drawText(ctx, "V 核验：g^z == a · y^c  ✓ 通过", w / 2, h * 0.91, PALETTE.green, fs(w, 11.5, 9.5), "center");
          ctx.restore();
        }
      } else {
        ctx.save();
        ctx.globalAlpha = pSim;
        drawPill(ctx, w * 0.24, y3 - 13, w * 0.52, 26, "rgba(179,136,255,0.22)", PALETTE.purple, 8, 1.9);
        drawText(ctx, "Step 1: 先独立均匀抽 c, z ← ℤ_q", w / 2, y3, PALETTE.purple, fs(w, 11.5, 9.2), "center");

        const pRev = ease((t - 9.4) / 1.4);
        if (pRev > 0.01) {
          drawCurvedArrow(ctx, w / 2, y3 - 15, w / 2 - 38, (y1 + y3) / 2, w / 2, y1 + 15, PALETTE.orange, 2.5, pRev, (t * 0.9) % 1);
          drawText(ctx, "逆向解出首消息 ⏪", w / 2 + 8, (y1 + y3) / 2, PALETTE.orange, fs(w, 11, 9), "left");
        }

        if (t >= 10.4) {
          const pTop = ease((t - 10.4) / 1.0);
          ctx.globalAlpha = pTop;
          drawPill(ctx, w * 0.22, y1 - 13, w * 0.56, 26, "rgba(255,250,0,0.18)", PALETTE.sun, 8, 1.9);
          drawText(ctx, "Step 2: 令 a = g^z · (y^c)⁻¹", w / 2, y1, PALETTE.sun, fs(w, 11.5, 9.2), "center");
          drawText(ctx, "模拟记录 (a, c, z) 概率同为 1/q² → 诚实验证者零知识 ✓", w / 2, h * 0.92, PALETTE.green, fs(w, 11, 9), "center");
        }
        ctx.restore();
      }
    },
  },

  /* ── 7. RS-02：模 17 的秩一约束与多项式抽查 ── */
  "rs-02": {
    title: "模 17 的秩一约束与随机点抽查",
    duration: 13.5,
    layout: "stage",
    steps: [1.8, 5.6, 8.4, 10.6, 12.5],
    cues: [
      { t: 0, text: "把 y = x³ + x + 5 拆成三条秩一约束，每行都是两个线性式相乘等于一个线性式。" },
      { t: 2.8, text: "取 x = 3，先算 u = 9，再算 v = 27 ≡ 10，最后 y = 18 ≡ 1。第一格是常数 1，第二格是公开输出 y。" },
      { t: 6.2, text: "另取两个固定的模 17 多项式演示抽查。P(x) = x²，Q(x) = P(x) + (x−2)(x−7)。17 个格子代表等可能抽到的 17 个输入。" },
      { t: 9.0, text: "第一种可能是抽到 2。差值含有因子 (2−2)，于是 P(2) = Q(2) = 4；这一次检验会通过。" },
      { t: 11.2, text: "另一种可能是抽到 4。此时 P(4) = 16，Q(4) = 16 + 2×(−3) ≡ 10。差值只在 2 和 7 为零，一次均匀抽查的漏检率是 2/17。" },
    ],
    draw(ctx, w, h, t) {
      const compact = w < 520;
      const gateW = compact ? w : w * 0.46;
      if (!compact || t < 6.2) {
        const cx = gateW / 2;
        drawText(ctx, "① 秩一约束 · x = 3", cx, h * 0.08, PALETTE.ice, 12, "center");
        const gates = [
          { at: 0, y: h * 0.25, text: "行1: u = x·x = 9", color: PALETTE.ice },
          { at: 2.6, y: h * 0.50, text: "行2: v = u·x = 27 ≡ 10", color: PALETTE.sun },
          { at: 4.0, y: h * 0.75, text: "行3: y = v+x+5 = 18 ≡ 1", color: PALETTE.green },
        ];
        const width = Math.min(gateW - 16, 205);
        const height = clamp(h * 0.14, 24, 38);
        gates.forEach((gate, i) => {
          if (t < gate.at) return;
          if (i) drawArrow(ctx, cx, gates[i - 1].y + height / 2 + 2, cx, gate.y - height / 2 - 2, gate.color, 1.6);
          drawPill(ctx, cx - width / 2, gate.y - height / 2, width, height, "rgba(255,255,255,0.04)", gate.color, 6);
          drawText(ctx, gate.text, cx, gate.y, gate.color, 12, "center");
        });
        if (t >= 5.2) drawText(ctx, "z = (1, 1, 3, 9, 10) ∈ 𝔽₁₇⁵", cx, h * 0.92, PALETTE.muted, 11.5, "center");
      }
      if (t < 6.2) return;

      const left = compact ? 0 : gateW;
      const width = w - left;
      const cx = left + width / 2;
      if (!compact) drawDashed(ctx, left, 14, left, h - 14, PALETTE.axis);
      drawText(ctx, "② 抽一个域元素 ζ", cx, h * 0.08, PALETTE.sun, 12, "center");
      drawText(ctx, "P(x) = x²", cx, h * 0.18, PALETTE.ice, 12, "center");
      drawText(ctx, "Q(x) = x² + (x−2)(x−7)  (mod 17)", cx, h * 0.25, PALETTE.orange, fs(w, 11.5), "center");

      // 每格对应一次均匀抽查的一个可能输入，描边标记两种示例结果。
      const selected = t >= 11.2 ? 4 : t >= 9.0 ? 2 : null;
      const mod17 = (n) => ((n % 17) + 17) % 17;
      const columns = 9;
      const stride = Math.min((width - 16) / columns, 34);
      const firstX = cx - (columns - 1) * stride / 2;
      let equalCount = 0;
      let selectedP;
      let selectedQ;
      for (let x = 0; x < 17; x++) {
        const p = mod17(x * x);
        const q = mod17(p + (x - 2) * (x - 7));
        const equal = p === q;
        if (equal) equalCount++;
        if (x === selected) {
          selectedP = p;
          selectedQ = q;
        }
        const px = firstX + (x % columns) * stride;
        const py = h * (0.40 + 0.14 * Math.floor(x / columns));
        const color = x === selected ? PALETTE.sun : equal ? PALETTE.green : PALETTE.muted;
        drawPill(ctx, px - stride * 0.43, py - 11, stride * 0.86, 22, equal ? "rgba(0,255,162,0.18)" : PALETTE.bg, color, 4, x === selected ? 2.6 : 1);
        drawText(ctx, String(x), px, py, color, 11.5, "center");
      }
      drawText(ctx, "相等的格子：2、7", cx, h * 0.67, PALETTE.green, 12, "center");
      if (selected !== null) {
        drawText(ctx, `ζ = ${selected}：P = ${selectedP}，Q = ${selectedQ}`, cx, h * 0.79, PALETTE.sun, 12, "center");
        const result = selectedP === selectedQ ? "此次相等，漏检" : `此次不同，一次抽查漏检率 ${equalCount}/17`;
        drawText(ctx, result, cx, h * 0.90, PALETTE.ink, 12, "center");
      }
    },
  },

  /* ── 8. RS-03：PRP/PRF 切换引理耦合采样（修正窄屏表格与底部公式零重叠） ── */
  "rs-03": {
    title: "PRP / PRF 切换引理（N=4, q=3）：耦合采样与 Bad 碰撞分叉",
    duration: 13.5,
    layout: "stage",
    steps: [2.2, 4.8, 7.8, 11.2],
    cues: [
      { t: 0, text: "在大小为 4 的集合上，两张理想表分别从全部函数、全部置换中均匀抽取。用共享随机性耦合这两个实验。" },
      { t: 2.8, text: "前 2 次互异查询抽到 0 与 2（未撞旧值）：两张表记录一字不差，完全同步！" },
      { t: 6.2, text: "第 3 个不同输入再次抽到旧值 0，触发 Bad。RF 保留 0，RP 从未用值中均匀重抽，本次为 1。" },
      { t: 9.4, text: "三个互异输入下，理想表的事件概率差至多 Pr[Bad] = 5/8 ≤ 3/4。代入具体的带密钥算法还要计入其区分优势。" },
    ],
    draw(ctx, w, h, t) {
      const tapeY = h * 0.11;
      const tapeH = clamp(h * 0.11, 20, 26);
      drawPill(ctx, w * 0.20, tapeY - tapeH / 2, w * 0.60, tapeH, "rgba(255,250,0,0.10)", PALETTE.sun, 7, 1.5);
      drawText(ctx, "共享随机抽样流 (N=4)：0 → 2 → 0", w / 2, tapeY, PALETTE.sun, fs(w, 11, 9), "center");

      const tblW = clamp(w * 0.38, 118, 250);
      const leftX = w * 0.05;
      const rightX = w - leftX - tblW;
      const tblY = h * 0.22;
      const tblH = h * 0.56;
      const rowH = tblH / 4;

      drawPill(ctx, leftX, tblY, tblW, tblH, "rgba(32,192,208,0.08)", PALETTE.ice, 8);
      drawText(ctx, "RF · 均匀随机函数", leftX + tblW / 2, tblY + rowH * 0.5, PALETTE.ice, fs(w, 11, 9), "center");

      drawPill(ctx, rightX, tblY, tblW, tblH, "rgba(0,255,162,0.08)", PALETTE.green, 8);
      drawText(ctx, "RP · 均匀随机置换", rightX + tblW / 2, tblY + rowH * 0.5, PALETTE.green, fs(w, 11, 9), "center");

      const rows = [
        { q: "x₁=0", prf: "0", prp: "0", t0: 1.0, bad: false },
        { q: "x₂=1", prf: "2", prp: "2", t0: 3.2, bad: false },
        { q: "x₃=2", prf: "0", prp: "0 → 重抽 1", t0: 6.2, bad: true },
      ];

      rows.forEach((r, i) => {
        const ry = tblY + rowH * (i + 1.5);
        const rp = ease((t - r.t0) / 1.0);
        if (rp <= 0.01) return;

        ctx.save();
        ctx.globalAlpha = rp;
        ctx.strokeStyle = PALETTE.grid;
        ctx.beginPath();
        ctx.moveTo(leftX + 6, ry - rowH / 2);
        ctx.lineTo(leftX + tblW - 6, ry - rowH / 2);
        ctx.moveTo(rightX + 6, ry - rowH / 2);
        ctx.lineTo(rightX + tblW - 6, ry - rowH / 2);
        ctx.stroke();

        const col = r.bad ? PALETTE.orange : PALETTE.ink;
        drawText(ctx, `${r.q} ↦ ${r.prf}`, leftX + tblW / 2, ry, col, fs(w, 11, 8.8), "center");
        drawText(ctx, `${r.q} ↦ ${r.prp}`, rightX + tblW / 2, ry, col, fs(w, 11, 8.8), "center");

        if (!r.bad) {
          drawText(ctx, "=", w / 2, ry, PALETTE.green, fs(w, 14), "center");
        } else {
          drawText(ctx, "≠", w / 2, ry + 3, PALETTE.orange, fs(w, 15), "center");
          drawText(ctx, "Bad!", w / 2, ry - rowH * 0.34, PALETTE.orange, fs(w, 9.5, 8.2), "center");
        }
        ctx.restore();
      });

      if (t >= 9.4) {
        const pf = ease((t - 9.4) / 1.0);
        const bY = h * 0.82;
        const bH = Math.max(20, h * 0.13);
        ctx.save();
        ctx.globalAlpha = pf;
        drawPill(ctx, w * 0.08, bY, w * 0.84, bH, "rgba(248,96,56,0.14)", PALETTE.orange, 7, 1.6);
        drawText(
          ctx,
          w < 500 ? "|Pr_RF[E] − Pr_RP[E]| ≤ 5/8 ≤ 3/4" : "|Pr_RF[E] − Pr_RP[E]| ≤ Pr[Bad] ≤ q(q−1) / (2N)",
          w / 2,
          bY + bH / 2,
          PALETTE.sun,
          fs(w, 11, 8.8),
          "center"
        );
        ctx.restore();
      }
    },
  },

  /* ── 9. PK-01：ElGamal 密文随机化与 DDH 归约转接器 ── */
  "pk-01": {
    title: "ElGamal IND-CPA 归约：无需私钥 a 的 DDH 转接器",
    duration: 13.5,
    layout: "stage",
    steps: [1.8, 5.6, 8.0, 11.2],
    cues: [
      { t: 0, text: "DDH 挑战者把 (g^a, g^t, Z) 发给归约器 B（Z 要么是真实 g^(at)，要么是随机 g^z）。" },
      { t: 3.0, text: "B 把公钥 X = g^a 交给敌手 A（B 自己没有私钥 a！），A 挑出两条消息 m₀, m₁。" },
      { t: 6.2, text: "B 直接拿 Z 当掩码拼出密文 (g^t, m_b · Z)，把 DDH 挑战无缝嵌进 CPA 游戏！" },
      { t: 9.4, text: "Z = g^(at) 对应真实加密（胜率 1/2+ε）；Z = g^z 对应独立均匀掩码（胜率严格 1/2）！" },
    ],
    draw(ctx, w, h, t) {
      const topY = h * 0.08;
      const midH = h * 0.58;
      const bw = clamp(w * 0.22, 74, 144);
      const xCh = w * 0.14;
      const xB = w * 0.50;
      const xA = w * 0.86;

      drawPill(ctx, xCh - bw / 2, topY, bw, midH, "rgba(255,250,0,0.07)", PALETTE.sun, 8);
      drawText(ctx, "DDH 挑战者", xCh, topY + midH * 0.14, PALETTE.sun, fs(w, 11, 8.8), "center");

      drawPill(ctx, xB - bw * 0.62, topY, bw * 1.24, midH, "rgba(32,192,208,0.13)", PALETTE.ice, 9, 2);
      drawText(ctx, "归约器 B", xB, topY + midH * 0.13, PALETTE.ice, fs(w, 11, 9), "center");
      drawText(ctx, "(不知私钥 a)", xB, topY + midH * 0.25, PALETTE.muted, fs(w, 9.5, 8.2), "center");

      drawPill(ctx, xA - bw / 2, topY, bw, midH, "rgba(248,96,56,0.07)", PALETTE.orange, 8);
      drawText(ctx, "CPA 敌手 A", xA, topY + midH * 0.14, PALETTE.orange, fs(w, 11, 8.8), "center");

      const y1 = topY + midH * 0.42;
      const p1 = ease(t / 1.4);
      drawArrow(ctx, xCh + bw / 2 + 2, y1, lerp(xCh + bw / 2 + 2, xB - bw * 0.62 - 2, p1), y1, PALETTE.sun, 2, "", p1 > 0.95 ? (t * 0.75) % 1 : -1);
      drawText(ctx, "(g^a, g^t, Z)", (xCh + bw / 2 + xB - bw * 0.62) / 2, y1 - 10, PALETTE.sun, fs(w, 9.8, 8.2), "center");

      const p2 = ease((t - 2.8) / 1.2);
      if (p2 > 0.01) {
        drawArrow(ctx, xB + bw * 0.62 + 2, y1, lerp(xB + bw * 0.62 + 2, xA - bw / 2 - 2, p2), y1, PALETTE.ice, 1.9);
        drawText(ctx, "X = g^a", (xB + bw * 0.62 + xA - bw / 2) / 2, y1 - 10, PALETTE.ice, fs(w, 9.8, 8.2), "center");
      }

      const y3 = topY + midH * 0.62;
      const p3 = ease((t - 4.1) / 1.1);
      if (p3 > 0.01) {
        drawArrow(ctx, xA - bw / 2 - 2, y3, lerp(xA - bw / 2 - 2, xB + bw * 0.62 + 2, p3), y3, PALETTE.orange, 1.9);
        drawText(ctx, "m₀, m₁", (xB + bw * 0.62 + xA - bw / 2) / 2, y3 - 10, PALETTE.orange, fs(w, 9.8, 8.2), "center");
      }

      const y4 = topY + midH * 0.84;
      const p4 = ease((t - 6.0) / 1.4);
      if (p4 > 0.01) {
        ctx.save();
        ctx.globalAlpha = p4;
        drawPill(ctx, xB - bw * 0.54, y4 - 11, bw * 1.08, 22, "rgba(0,255,162,0.16)", PALETTE.green, 5);
        drawText(ctx, "(g^t, m_b · Z)", xB, y4, PALETTE.green, fs(w, 10, 8.5), "center");
        drawArrow(ctx, xB + bw * 0.62 + 2, y4, lerp(xB + bw * 0.62 + 2, xA - bw / 2 - 2, p4), y4, PALETTE.green, 2, "", p4 > 0.95 ? (t * 0.8) % 1 : -1);
        ctx.restore();
      }

      if (t >= 9.2) {
        const pw = ease((t - 9.2) / 1.0);
        const cardY = topY + midH + h * 0.05;
        const cardH = Math.max(30, h - cardY - 6);
        const halfW = w * 0.44;
        ctx.save();
        ctx.globalAlpha = pw;
        drawPill(ctx, w * 0.04, cardY, halfW, cardH, "rgba(0,255,162,0.10)", PALETTE.green, 7);
        drawText(ctx, "Z = g^(at) ⇒ 真实挑战", w * 0.04 + halfW / 2, cardY + cardH * 0.36, PALETTE.green, fs(w, 10.5, 8.6), "center");
        drawText(ctx, "胜率 = 1/2 + ε", w * 0.04 + halfW / 2, cardY + cardH * 0.73, PALETTE.ink, fs(w, 10, 8.4), "center");

        drawPill(ctx, w * 0.52, cardY, halfW, cardH, "rgba(179,136,255,0.12)", PALETTE.purple, 7);
        drawText(ctx, "Z = g^z ⇒ 独立均匀掩码", w * 0.52 + halfW / 2, cardY + cardH * 0.36, PALETTE.purple, fs(w, 10.5, 8.6), "center");
        drawText(ctx, "胜率 = 1/2（双射遮蔽）", w * 0.52 + halfW / 2, cardY + cardH * 0.73, PALETTE.ink, fs(w, 10, 8.4), "center");
        ctx.restore();
      }
    },
  },

  /* ── 10. PK-02：Schnorr 数字签名与公开验证闭环（修复窄屏行高重叠） ── */
  "pk-02": {
    title: "Schnorr 签名：用同一份签名验证两条消息",
    duration: 13.5,
    layout: "stage",
    steps: [1.8, 5.2, 8.0, 11.2],
    cues: [
      { t: 0, text: "在模 23 的 11 阶子群中，g = 2。取 x = 3、r = 4，得公钥 X = 8、承诺 R = 16。" },
      { t: 2.6, text: "给定本例“开课”的挑战 c = 2。签名回答 s = 4 + 2×3 ≡ 10 (mod 11)，签名为 (16,10)。" },
      { t: 6.0, text: "验证“开课”时重算 c = 2。模 23 下左边 2¹⁰ ≡ 12，右边 16×8² ≡ 12，签名通过。" },
      { t: 9.4, text: "给定“延期”的挑战 c′ = 5。签名仍是 (16,10)，右边变为 16×8⁵ ≡ 3。挑战仅有 11 种，两条不同消息也可能得到相同挑战。" },
    ],
    draw(ctx, w, h, t) {
      const tampered = t >= 9.4;
      const pad = clamp(w * 0.035, 10, 24);
      const colW = (w - pad * 3) / 2;
      const topY = h * 0.07;
      const panelH = h * 0.72;

      drawPill(ctx, pad, topY, colW, panelH, "rgba(32,192,208,0.07)", PALETTE.ice, 9);
      drawText(ctx, "签发端 (私钥 x)", pad + colW / 2, topY + panelH * 0.12, PALETTE.ice, fs(w, 11.5, 9.2), "center");

      const lx = pad + colW / 2;
      const rH = panelH * 0.20;
      const yR1 = topY + panelH * 0.30;
      const yR2 = topY + panelH * 0.56;
      const yR3 = topY + panelH * 0.82;

      const p1 = ease(t / 1.3);
      const p2 = ease((t - 2.4) / 1.2);
      const p3 = ease((t - 3.8) / 1.1);

      if (p1 > 0.05) {
        ctx.save();
        ctx.globalAlpha = p1;
        drawPill(ctx, lx - colW * 0.43, yR1 - rH / 2, colW * 0.86, rH, "rgba(255,250,0,0.12)", PALETTE.sun, 5);
        drawText(ctx, "① r = 4，R = 16", lx, yR1, PALETTE.sun, fs(w, 10.5, 8.6), "center");
        ctx.restore();
      }
      if (p2 > 0.05) {
        ctx.save();
        ctx.globalAlpha = p2;
        drawPill(ctx, lx - colW * 0.43, yR2 - rH / 2, colW * 0.86, rH, "rgba(179,136,255,0.14)", PALETTE.purple, 5);
        drawText(ctx, "② “开课”给定 c = 2", lx, yR2, PALETTE.purple, fs(w, 10.5, 8.6), "center");
        ctx.restore();
      }
      if (p3 > 0.05) {
        ctx.save();
        ctx.globalAlpha = p3;
        drawPill(ctx, lx - colW * 0.43, yR3 - rH / 2, colW * 0.86, rH, "rgba(0,255,162,0.14)", PALETTE.green, 5);
        drawText(ctx, "③ s = 4 + 2×3 = 10", lx, yR3, PALETTE.green, fs(w, 10, 8.4), "center");
        ctx.restore();
      }

      const rx0 = pad * 2 + colW;
      const rx = rx0 + colW / 2;
      const vCol = tampered ? PALETTE.orange : PALETTE.green;
      drawPill(ctx, rx0, topY, colW, panelH, tampered ? "rgba(248,96,56,0.09)" : "rgba(0,255,162,0.06)", vCol, 9);
      drawText(ctx, "验证端 · 公钥 X = 8", rx, topY + panelH * 0.12, vCol, fs(w, 11.5, 9.2), "center");

      const pVer = ease((t - 5.8) / 1.4);
      if (pVer > 0.05) {
        ctx.save();
        ctx.globalAlpha = pVer;
        drawArrow(ctx, pad + colW + 2, yR2, rx0 - 2, yR2, PALETTE.sun, 2, "", (t * 0.8) % 1);

        drawPill(ctx, rx - colW * 0.43, yR1 - rH / 2, colW * 0.86, rH, "rgba(255,255,255,0.05)", tampered ? PALETTE.orange : PALETTE.ink, 5);
        drawText(ctx, tampered ? "“延期”与 (16,10)" : "“开课”与 (16,10)", rx, yR1, tampered ? PALETTE.orange : PALETTE.ink, fs(w, 10.5, 8.6), "center");

        drawPill(ctx, rx - colW * 0.43, yR2 - rH / 2, colW * 0.86, rH, tampered ? "rgba(248,96,56,0.18)" : "rgba(179,136,255,0.14)", tampered ? PALETTE.orange : PALETTE.purple, 5);
        drawText(ctx, tampered ? "本例重算 c′ = 5" : "本例重算 c = 2", rx, yR2, tampered ? PALETTE.orange : PALETTE.purple, fs(w, 10.5, 8.6), "center");

        drawPill(ctx, rx - colW * 0.43, yR3 - rH / 2, colW * 0.86, rH, tampered ? "rgba(248,96,56,0.24)" : "rgba(0,255,162,0.20)", vCol, 6, 1.9);
        drawText(ctx, tampered ? "12 ≠ 3，拒绝" : "12 = 12，接受", rx, yR3, vCol, fs(w, 11, 9), "center");
        ctx.restore();
      }

      if (t >= 6.6) {
        const bY = h * 0.83;
        const bH = Math.max(19, h * 0.12);
        drawPill(ctx, pad, bY, w - pad * 2, bH, tampered ? "rgba(248,96,56,0.15)" : "rgba(0,255,162,0.12)", vCol, 6);
        drawText(
          ctx,
          tampered ? "mod 23：2¹⁰ ≡ 12，16×8⁵ ≡ 3" : "mod 23：2¹⁰ ≡ 12，16×8² ≡ 12",
          w / 2,
          bY + bH / 2,
          vCol,
          fs(w, 11, 8.6),
          "center"
        );
      }
    },
  },

  /* ── 11. PK-03：混合加密（HPKE: KEM + KDF + AEAD）与游戏切换 ── */
  "pk-03": {
    title: "HPKE 混合加密（KEM + KDF + AEAD）封装流水线与两步游戏切换",
    duration: 13.5,
    layout: "stage",
    steps: [2.0, 4.8, 8.2, 11.4],
    cues: [
      { t: 0, text: "发送端用收件人公钥运行 KEM.Encap，产出公开封装 enc 与本地共享秘密 S。" },
      { t: 2.8, text: "KDF 从 S 派生出密钥 K 与基础随机数 N₀，交由 AEAD.Seal 密封任意长正文。" },
      { t: 6.2, text: "游戏转换 G₀ → G₁：把真实派生的 (K, N₀) 换成独立真随机值（差 ≤ ε_setup）。" },
      { t: 9.4, text: "游戏转换 G₁ → G₂：把密文改为密封固定等长消息 m₀（差 ≤ ε_priv），终点胜率 = 1/2！" },
    ],
    draw(ctx, w, h, t) {
      const pad = clamp(w * 0.035, 10, 24);
      const midY = h * 0.48;
      drawDashed(ctx, pad, midY, w - pad, midY, PALETTE.axis, [5, 5], 1.2);

      drawText(ctx, "HPKE 首条消息三层分工", pad, midY * 0.16, PALETTE.ice, fs(w, 11.5), "left");
      const yPipe = midY * 0.56;
      const bw = clamp(w * 0.18, 62, 116);
      const bh = clamp(h * 0.11, 22, 34);

      const xKem = w * 0.18;
      const xKdf = w * 0.48;
      const xAead = w * 0.78;

      const p1 = ease(t / 1.5);
      drawPill(ctx, xKem - bw / 2, yPipe - bh / 2, bw, bh, "rgba(32,192,208,0.18)", PALETTE.ice, 7);
      drawText(ctx, "KEM.Encap", xKem, yPipe, PALETTE.ice, fs(w, 11, 9), "center");

      if (p1 > 0.4) {
        drawText(ctx, "enc 上线 ↓", xKem, yPipe + bh / 2 + 11, PALETTE.sun, fs(w, 9.5, 8.2), "center");
        const pS = ease((t - 1.2) / 1.0);
        drawArrow(ctx, xKem + bw / 2 + 2, yPipe, lerp(xKem + bw / 2 + 2, xKdf - bw / 2 - 2, pS), yPipe, PALETTE.sun, 1.9);
        drawText(ctx, "秘密 S", (xKem + xKdf) / 2, yPipe - 11, PALETTE.sun, fs(w, 10, 8.5), "center");
      }

      const p2 = ease((t - 2.6) / 1.4);
      if (p2 > 0.02) {
        ctx.save();
        ctx.globalAlpha = p2;
        drawPill(ctx, xKdf - bw / 2, yPipe - bh / 2, bw, bh, "rgba(179,136,255,0.18)", PALETTE.purple, 7);
        drawText(ctx, "KDF 日程", xKdf, yPipe, PALETTE.purple, fs(w, 11, 9), "center");
        drawArrow(ctx, xKdf + bw / 2 + 2, yPipe, xAead - bw / 2 - 2, yPipe, PALETTE.purple, 1.9, "", (t * 0.8) % 1);
        drawText(ctx, "(K, N₀)", (xKdf + xAead) / 2, yPipe - 11, PALETTE.purple, fs(w, 10, 8.5), "center");

        drawPill(ctx, xAead - bw / 2, yPipe - bh / 2, bw, bh, "rgba(0,255,162,0.18)", PALETTE.green, 7);
        drawText(ctx, "AEAD.Seal", xAead, yPipe, PALETTE.green, fs(w, 11, 9), "center");
        drawText(ctx, "ct 上线 ↓", xAead, yPipe + bh / 2 + 11, PALETTE.green, fs(w, 9.5, 8.2), "center");
        ctx.restore();
      }

      drawText(ctx, "安全证明：两步游戏转换 (Game Hopping)", pad, midY + (h - midY) * 0.16, PALETTE.sun, fs(w, 11.5), "left");
      const gY = midY + (h - midY) * 0.54;
      const gW = clamp(w * 0.24, 78, 150);
      const gH = clamp(h * 0.17, 32, 48);
      const gXs = [w * 0.17, w * 0.50, w * 0.83];

      const games = [
        { title: "G₀ 真实封装", sub: "真实 (K, N₀) 封 m_b", col: PALETTE.ice, t0: 5.6 },
        { title: "G₁ 随机材料", sub: "(K, N₀) 换真随机", col: PALETTE.purple, t0: 6.8 },
        { title: "G₂ 脱钩终点", sub: "改封 m₀ → 胜率 1/2", col: PALETTE.green, t0: 9.4 },
      ];

      games.forEach((g, i) => {
        const gp = ease((t - g.t0) / 0.9);
        if (gp <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = gp;
        drawPill(ctx, gXs[i] - gW / 2, gY - gH / 2, gW, gH, "rgba(255,255,255,0.04)", g.col, 8, 1.8);
        drawText(ctx, g.title, gXs[i], gY - gH * 0.20, g.col, fs(w, 10.5, 8.8), "center");
        drawText(ctx, g.sub, gXs[i], gY + gH * 0.22, PALETTE.muted, fs(w, 9.5, 8.0), "center");
        ctx.restore();
      });

      if (t >= 7.0) {
        const pH1 = ease((t - 7.0) / 0.8);
        drawArrow(ctx, gXs[0] + gW / 2 + 2, gY, lerp(gXs[0] + gW / 2 + 2, gXs[1] - gW / 2 - 2, pH1), gY, PALETTE.sun, 1.8);
        drawText(ctx, "≤ ε_setup", (gXs[0] + gXs[1]) / 2, gY - 11, PALETTE.sun, fs(w, 9.5, 8), "center");
      }
      if (t >= 9.6) {
        const pH2 = ease((t - 9.6) / 0.8);
        drawArrow(ctx, gXs[1] + gW / 2 + 2, gY, lerp(gXs[1] + gW / 2 + 2, gXs[2] - gW / 2 - 2, pH2), gY, PALETTE.green, 1.8);
        drawText(ctx, "≤ ε_priv", (gXs[1] + gXs[2]) / 2, gY - 11, PALETTE.green, fs(w, 9.5, 8), "center");
        drawText(ctx, "三角不等式：|P₀ − 1/2| ≤ ε_setup + ε_priv ✓", w / 2, h - 9, PALETTE.sun, fs(w, 10.5, 8.6), "center");
      }
    },
  },

  /* ── 12. CT-01：AES 字节 0x83 * 0x02 有限域乘法位移动画 ── */
  "ct-01": {
    title: "AES 有限域乘法 0x83 · 0x02：左移溢出 0x106 ⊕ 0x11B = 0x1D",
    duration: 13.5,
    layout: "stage",
    steps: [1.6, 4.8, 7.8, 11.2],
    cues: [
      { t: 0, text: "单字节 0x83 = 10000011，对应 GF(2⁸) 多项式 x⁷ + x + 1。" },
      { t: 2.6, text: "乘以 0x02（即乘 x）使全体系数左移 1 格，最高位溢出到 x⁸，暂记为 0x106。" },
      { t: 6.0, text: "因 x⁸ 项为 1，触发与模多项式 0x11B（x⁸+x⁴+x³+x+1）按位异或，消去最高项！" },
      { t: 9.2, text: "异或结果落回 8 位：00011101 = 0x1D（十进制 29，即 x⁴+x³+x²+1）！" },
    ],
    draw(ctx, w, h, t) {
      const labelSpace = w < 420 ? 66 : 92;
      const cellW = clamp((w - labelSpace - 20) / 9, 20, 44);
      const cellH = clamp(h * 0.13, 20, 34);
      const gridW = cellW * 9;
      const startX = labelSpace + (w - labelSpace - 12 - gridW) / 2;

      const yHeader = h * 0.10;
      const yRow1 = h * 0.27;
      const yRow2 = h * 0.47;
      const yRow3 = h * 0.66;
      const yRow4 = h * 0.86;

      for (let i = 0; i < 9; i++) {
        const cx = startX + i * cellW + cellW / 2;
        drawText(ctx, `x^${8 - i}`, cx, yHeader, i === 0 ? PALETTE.orange : PALETTE.muted, fs(w, 10, 8), "center");
      }

      const drawBitRow = (bits, y, col, label, shiftPx = 0, alpha = 1, hiFirst = false) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        drawText(ctx, label, startX - 8, y, col, fs(w, 11, 8.8), "right");
        for (let i = 0; i < bits.length; i++) {
          const bx = startX + i * cellW + shiftPx;
          const isOverflow = i === 0 && hiFirst;
          const border = isOverflow ? PALETTE.orange : bits[i] === "1" ? col : PALETTE.axis;
          const fill = isOverflow
            ? "rgba(248,96,56,0.28)"
            : bits[i] === "1"
            ? "rgba(32,192,208,0.16)"
            : "rgba(255,255,255,0.03)";
          drawPill(ctx, bx + 1.5, y - cellH / 2, cellW - 3, cellH, fill, border, 4, isOverflow ? 2.1 : 1.3);
          drawText(
            ctx,
            bits[i],
            bx + cellW / 2,
            y,
            isOverflow ? PALETTE.orange : bits[i] === "1" ? PALETTE.ink : PALETTE.muted,
            fs(w, 12.5, 9.5),
            "center"
          );
        }
        ctx.restore();
      };

      drawBitRow(["", "1", "0", "0", "0", "0", "0", "1", "1"], yRow1, PALETTE.ice, "0x83");

      const pShift = ease((t - 2.4) / 1.6);
      if (t >= 2.2) {
        const shiftPx = lerp(cellW, 0, pShift);
        drawBitRow(["1", "0", "0", "0", "0", "0", "1", "1", "0"], yRow2, PALETTE.sun, "≪1 (0x106)", shiftPx, clamp(pShift * 1.4), true);
      }

      const pXor = ease((t - 5.8) / 1.3);
      if (pXor > 0.01) {
        const polyBits = ["1", "0", "0", "0", "1", "1", "0", "1", "1"];
        drawBitRow(polyBits, yRow3, PALETTE.purple, "⊕ 0x11B", 0, pXor, true);
        // 置位列异或光束
        if (pXor > 0.7) {
          [0, 4, 5, 7, 8].forEach((idx) => {
            const cx = startX + idx * cellW + cellW / 2;
            drawDashed(ctx, cx, yRow2 + cellH / 2, cx, yRow3 - cellH / 2, "rgba(255,250,0,0.45)", [2, 2], 1.3);
          });
        }
      }

      const pRes = ease((t - 9.0) / 1.3);
      if (pRes > 0.01) {
        ctx.save();
        ctx.globalAlpha = pRes;
        ctx.strokeStyle = PALETTE.sun;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(startX, (yRow3 + yRow4) / 2);
        ctx.lineTo(startX + gridW, (yRow3 + yRow4) / 2);
        ctx.stroke();
        ctx.restore();

        drawBitRow(["0", "0", "0", "0", "1", "1", "1", "0", "1"], yRow4, PALETTE.green, "= 0x1D", 0, pRes, false);
        if (pRes > 0.8) {
          drawPill(ctx, startX + cellW, yRow4 - cellH / 2 - 2, cellW * 8, cellH + 4, "rgba(0,255,162,0.05)", PALETTE.green, 6, 1.9);
        }
      }
    },
  },

  /* ── 13. CT-02：同一算式 2 × 4 在三种结构（ZZ / Zmod(8) / GF(7)）中的命运分叉（100% 对齐讲义） ── */
  "ct-02": {
    title: "同一算式 2 × 4 与方程 2x = 2 在 ZZ、Zmod(8)、GF(7) 中的命运分叉",
    duration: 12.5,
    layout: "stage",
    steps: [1.5, 4.4, 7.6, 10.8],
    cues: [
      { t: 0, text: "同一对数字 2 × 4 与方程 2x = 2，放进三种不同的运算环境，结果截然不同！" },
      { t: 2.2, text: "整数环 ZZ：2 × 4 = 8 普通增长，但 2 在整数环内没有乘法逆元（1/2 ∉ ZZ）。" },
      { t: 5.4, text: "合数模环 Zmod(8)：2 × 4 ≡ 0（非零因子撞成零！），导致 2x = 2 出现 x = 1, 5 两个解。" },
      { t: 8.6, text: "素数有限域 GF(7)：2 × 4 ≡ 1（互为乘法逆元！），两边同乘 4 立得唯一解 x = 1！" },
    ],
    draw(ctx, w, h, t) {
      const pad = clamp(w * 0.028, 8, 20);
      const topY = h * 0.11;
      const headH = clamp(h * 0.12, 20, 26);
      drawPill(ctx, w * 0.18, topY - headH / 2, w * 0.64, headH, "rgba(255,250,0,0.11)", PALETTE.sun, 7, 1.5);
      drawText(ctx, "校准算式：2 × 4 = ?   |   2x = 2 解集?", w / 2, topY, PALETTE.sun, fs(w, 11.5, 9), "center");

      const colW = (w - pad * 4) / 3;
      const cardY = h * 0.25;
      const cardH = h * 0.69;

      const worlds = [
        {
          title: "整数环 ZZ",
          col: PALETTE.ice,
          mul: "2 × 4 = 8",
          inv: "2⁻¹ ∉ ZZ",
          tag: "无模约化",
          t0: 2.0,
          mode: "Z",
        },
        {
          title: "Zmod(8)",
          col: PALETTE.orange,
          mul: "2 × 4 ≡ 0 ⚠",
          inv: "2x=2 ⇒ x=1,5",
          tag: "零因子不可除!",
          t0: 5.2,
          mode: "Z8",
        },
        {
          title: "素域 GF(7)",
          col: PALETTE.green,
          mul: "2 × 4 ≡ 1 ✓",
          inv: "2⁻¹=4 ⇒ x=1",
          tag: "非零元皆可逆",
          t0: 8.4,
          mode: "F7",
        },
      ];

      worlds.forEach((wd, i) => {
        const x0 = pad + i * (colW + pad);
        const cx = x0 + colW / 2;
        const p = ease((t - wd.t0) / 1.1);

        drawArrow(ctx, w / 2, topY + headH / 2, cx, cardY - 2, p > 0.1 ? wd.col : PALETTE.axis, 1.5);

        ctx.save();
        ctx.globalAlpha = clamp(0.20 + p * 0.80);
        drawPill(ctx, x0, cardY, colW, cardH, "rgba(255,255,255,0.03)", wd.col, 9, 1.8);
        drawText(ctx, wd.title, cx, cardY + cardH * 0.13, wd.col, fs(w, 11.5, 9.2), "center");

        const vizY = cardY + cardH * 0.43;
        const r = Math.max(16, Math.min(colW * 0.25, cardH * 0.18));
        if (wd.mode === "Z") {
          const lx0 = x0 + 10;
          const lx1 = x0 + colW - 10;
          ctx.strokeStyle = PALETTE.axis;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(lx0, vizY);
          ctx.lineTo(lx1, vizY);
          ctx.stroke();
          for (let k = 0; k <= 8; k += 2) {
            const px = lerp(lx0, lx1, k / 8);
            drawDot(ctx, px, vizY, k === 8 ? 4.5 : 2.4, k === 8 ? PALETTE.ice : PALETTE.muted, "", 0, 0, "center", k === 8);
          }
          drawText(ctx, "0", lx0, vizY + 12, PALETTE.muted, 9, "center");
          drawText(ctx, "8", lx1, vizY + 12, PALETTE.ice, 9.5, "center");
        } else {
          const m = wd.mode === "Z8" ? 8 : 7;
          if (ctx.arc) {
            ctx.strokeStyle = PALETTE.axis;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, vizY, r, 0, Math.PI * 2);
            ctx.stroke();
          }
          for (let k = 0; k < m; k++) {
            const a = -Math.PI / 2 + (k * Math.PI * 2) / m;
            const px = cx + Math.cos(a) * r;
            const py = vizY + Math.sin(a) * r;
            const hi = (wd.mode === "Z8" && k === 0) || (wd.mode === "F7" && k === 1);
            drawDot(ctx, px, py, hi ? 4.4 : 2.3, hi ? wd.col : PALETTE.muted, "", 0, 0, "center", hi);
          }
          drawText(ctx, wd.mode === "Z8" ? "撞 0!" : "互逆 1", cx, vizY, wd.col, fs(w, 9.5, 8), "center");
        }

        drawText(ctx, wd.mul, cx, cardY + cardH * 0.70, wd.col, fs(w, 10.5, 8.5), "center");
        drawText(ctx, wd.inv, cx, cardY + cardH * 0.82, wd.mode === "F7" ? PALETTE.sun : PALETTE.ink, fs(w, 10, 8.2), "center");
        drawText(ctx, wd.tag, cx, cardY + cardH * 0.93, PALETTE.muted, fs(w, 9.5, 8), "center");
        ctx.restore();
      });
    },
  },

  /* ── 14. RE-01：Shamir 秘密分享（𝔽₇ 三取五：两份份额的相容取值与第三份消歧） ── */
  "re-01": {
    title: "Shamir 秘密分享（𝔽₇ 三门限）：2 份兼容全部 7 个秘密，第 3 份唯一锁定 s = 4",
    duration: 14,
    layout: "stage",
    steps: [1.6, 6.2, 8.4, 11.8],
    cues: [
      { t: 0, text: "在 𝔽₇ 的 7×7 点阵上，秘密 s = f(0) 位于金色纵轴 x = 0；先观测两份份额 (1,1) 与 (2,4)。" },
      { t: 2.6, text: "固定两个份额 (1,1)、(2,4)。每个候选秘密恰有一个次数至多为二的多项式相容。例如 s = 5 时，f(x) = 5 + 3x，二次系数是 0。" },
      { t: 6.6, text: "记这两个份额为观察 y。固定秘密 s，49 对等可能系数中恰有 1 对给出 y，故 Pr[Y=y | S=s] = 1/49。各秘密的似然相同，后验保留先验。均匀先验时后验为 1/7。" },
      { t: 9.6, text: "加入第三份 (3,6)，七组候选求值中只有 f(x) = 4 + x + 3x² 经过这三个点。沿同色点回到 x = 0，读得秘密 4。" },
    ],
    draw(ctx, w, h, t) {
      const showCard = w > 540;
      const padL = clamp(w * 0.10, 34, 62);
      const padR = showCard ? w * 0.31 : 22;
      const padT = h * 0.14;
      const padB = h * (showCard ? 0.15 : 0.27);
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const stepX = plotW / 6;
      const stepY = plotH / 6;

      const toX = (x) => padL + x * stepX;
      const toY = (y) => padT + (6 - y) * stepY;

      // 网格与坐标轴
      ctx.save();
      ctx.strokeStyle = PALETTE.grid;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(toX(i), padT);
        ctx.lineTo(toX(i), padT + plotH);
        ctx.moveTo(padL, toY(i));
        ctx.lineTo(padL + plotW, toY(i));
        ctx.stroke();
      }
      ctx.strokeStyle = PALETTE.sun;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toX(0), padT - 4);
      ctx.lineTo(toX(0), padT + plotH + 4);
      ctx.stroke();
      ctx.restore();

      for (let x = 0; x <= 6; x++) {
        drawText(ctx, String(x), toX(x), padT + plotH + 12, x === 0 ? PALETTE.sun : PALETTE.muted, fs(w, 10.5, 8.8), "center");
        drawText(ctx, String(x), padL - 13, toY(x), PALETTE.muted, fs(w, 10.5, 8.8), "center");
        for (let y = 0; y <= 6; y++) {
          drawDot(ctx, toX(x), toY(y), 2.0, "rgba(255,255,255,0.20)");
        }
      }
      drawText(ctx, "秘密轴 x=0", toX(0) + 4, padT - 10, PALETTE.sun, fs(w, 10.5, 8.8), "left");

      // 同色点是同一个候选多项式在七个域元素上的取值。虚线只用来追踪离散点。
      const colors = ["#ff6b6b", "#ffa94d", "#a9e34b", "#20c0d0", PALETTE.sun, "#74c0fc", "#da77f2"];
      const locked = t >= 9.6;
      const pLock = ease((t - 9.6) / 1.1);

      for (let s = 0; s < 7; s++) {
        const reveal = ease((t - (2.2 + s * 0.42)) / 0.85);
        if (reveal <= 0.01) continue;

        const isTrue = s === 4;
        const alpha = locked ? (isTrue ? 1 : lerp(0.68, 0.09, pLock)) : 0.76 * reveal;
        const lw = locked && isTrue ? 3.1 : 1.7;
        const a = (2 * s) % 7;
        const b = (4 * s + 1) % 7;

        const pts = [];
        for (let x = 0; x <= 6; x++) {
          const fy = (s + a * x + b * x * x) % 7;
          pts.push([toX(x), toY(fy), fy]);
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = colors[s];
        ctx.lineWidth = lw;
        ctx.beginPath();
        const maxSeg = 6 * reveal;
        ctx.setLineDash([3, 4]);
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let x = 1; x <= Math.floor(maxSeg); x++) {
          ctx.lineTo(pts[x][0], pts[x][1]);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        for (let x = 0; x <= Math.floor(maxSeg + 0.02); x++) {
          drawDot(
            ctx,
            pts[x][0],
            pts[x][1],
            x === 0 ? (locked && isTrue ? 6 : 4) : isTrue && locked ? 3.8 : 2.3,
            colors[s],
            "",
            0,
            0,
            "center",
            x === 0 && isTrue && locked
          );
        }
        ctx.restore();
      }

      // 初始 2 份已知份额：(1,1) 与 (2,4)
      const pShares = ease((t - 0.4) / 0.9);
      if (pShares > 0.05) {
        for (const [sx, sy, lbl, dx, dy, al] of [
          [1, 1, "(1,1)", 10, 12, "left"],
          [2, 4, "(2,4)", 0, -14, "center"],
        ]) {
          ctx.save();
          ctx.globalAlpha = pShares;
          if (ctx.arc) {
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            ctx.arc(toX(sx), toY(sy), 7.5, 0, Math.PI * 2);
            ctx.stroke();
          }
          drawDot(ctx, toX(sx), toY(sy), 4.2, PALETTE.ink);
          drawText(ctx, lbl, toX(sx) + dx, toY(sy) + dy, PALETTE.ink, fs(w, 10.5, 8.8), al);
          ctx.restore();
        }
      }

      // 第 3 份份额 (3,6) 亮起 + 锁定秘密 (0,4)
      if (locked) {
        const px3 = toX(3);
        const py3 = toY(6);
        ctx.save();
        ctx.globalAlpha = pLock;
        if (ctx.arc) {
          ctx.strokeStyle = PALETTE.green;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(px3, py3, 8.5 + (1 - pLock) * 8, 0, Math.PI * 2);
          ctx.stroke();

          const pulse = 1 + 0.22 * Math.sin((t - 9.4) * 5.5);
          ctx.strokeStyle = PALETTE.sun;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(toX(0), toY(4), 9.5 * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawDot(ctx, px3, py3, 4.8, PALETTE.green, "", 0, 0, "center", true);
        drawText(ctx, "(3,6)", px3 + 10, py3 + 4, PALETTE.green, fs(w, 10.5, 8.8), "left");
        drawText(ctx, "s = 4 ✓", toX(0) + 12, toY(4), PALETTE.sun, fs(w, 11.5, 9.5), "left");
        ctx.restore();
      }

      if (showCard) {
        const cx = padL + plotW + 16;
        const cw = w - cx - 12;
        drawPill(ctx, cx, padT, cw, plotH, "rgba(255,255,255,0.03)", PALETTE.axis, 10, 1.3);
        drawText(ctx, "𝔽₇ 上三取五", cx + cw / 2, padT + plotH * 0.09, PALETTE.ice, 11.5, "center");
        drawText(ctx, "两份的纵坐标 y=(1,4)", cx + 8, padT + plotH * 0.22, PALETTE.muted, 10, "left");
        if (t >= 6.6) {
          drawText(ctx, "Pr[Y=y | S=s] = 1/49", cx + 8, padT + plotH * 0.34, PALETTE.purple, 10, "left");
          drawText(ctx, "给定观察，后验等于先验", cx + 8, padT + plotH * 0.46, PALETTE.purple, 10, "left");
          drawText(ctx, "均匀先验时，后验为 1/7", cx + 8, padT + plotH * 0.56, PALETTE.purple, 10, "left");
        }
        if (locked) {
          drawDashed(ctx, cx + 8, padT + plotH * 0.63, cx + cw - 8, padT + plotH * 0.63, PALETTE.axis, [4, 3], 1);
          drawText(ctx, "再给第三份 (3,6)", cx + 8, padT + plotH * 0.73, PALETTE.green, 10.5, "left");
          drawText(ctx, "f(x) = 4 + x + 3x²", cx + 8, padT + plotH * 0.83, PALETTE.sun, 10.5, "left");
          drawText(ctx, "唯一解出 s = 4 ✓", cx + 8, padT + plotH * 0.94, PALETTE.green, 11, "left");
        }
      } else if (t >= 6.6) {
        drawText(ctx, "固定秘密：Pr[Y=y | S=s] = 1/49", w / 2, h * 0.86, PALETTE.purple, 11.5, "center");
        drawText(ctx, "两份下后验等于先验，均匀先验时为 1/7", w / 2, h * 0.94, PALETTE.purple, fs(w, 11.5), "center");
      }
    },
  },
};
