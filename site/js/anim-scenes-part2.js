/**
 * anim-scenes-part2.js — Module 4–5 数学概念动画（AA-01~AA-06, LA-01~LA-05 共 11 讲）
 */

import { PALETTE, clamp, ease, lerp, drawGrid, drawArrow, drawDot, drawText } from "./anim-engine.js";

// Each entry is a different integer multiple of a coordinate vector, so μ = 0
// and the Gram–Schmidt heights are the norms of the current ordered basis.
const lllBasis = [
  { height: 4, color: PALETTE.sun },
  { height: 1, color: PALETTE.ice },
  { height: 2, color: PALETTE.green },
  { height: 3, color: PALETTE.orange },
];
const lllSteps = [
  { t: 0, order: [0, 1, 2, 3], text: "以 (4e₁, e₂, 2e₃, 3e₄) 为格基。四个方向正交，各柱就是相应基向量的长度，格体积为 4 × 1 × 2 × 3 = 24。" },
  { t: 2.8, order: [1, 0, 2, 3], text: "取 δ = 3/4。本例投影系数 μ = 0，相邻两柱若满足 后高² < δ × 前高²，就交换。1² < 12，交换高度 4 和 1，势能从 128 降到 32。" },
  { t: 5.4, order: [1, 2, 0, 3], text: "接下来 2² < (3/4) × 4² = 12，交换高度 4 和 2。格体积仍为 24，势能从 32 降到 16。" },
  { t: 8, order: [1, 2, 3, 0], text: "最后 3² < 12，交换高度 4 和 3。势能从 16 降到 12，全部相邻对满足 Lovász 条件。这组基的首向量 e₂ 长度为 1，恰好是该格的最短非零长度。" },
];

export const SCENES_PART2 = {
  /* ── AA-01：群的 4 条公理（正方形对称群 D4 旋转、复合与求逆） ── */
  "aa-01": {
    title: "群的几何本质：正方形对称变换（旋转 → 复合 → 逆元撤销）",
    duration: 10,
    cues: [
      { t: 0, text: "初始态 e（单位元）：顶点按 1-2-3-4 排列，任何“不做变换”都是单位元。" },
      { t: 2.0, text: "施加群元素 r（顺时针转 90°）：图形仍与原轮廓完全重合（封闭性！）。" },
      { t: 5.0, text: "再施加一次 r（复合 r² = 180°）：群运算满足结合律且仍在对称群内。" },
      { t: 7.5, text: "施加逆元 r⁻²（逆时针转 180°）：精准撤销回到初始态 e！" },
    ],
    draw(ctx, w, h, t) {
      const cx = w / 2, cy = h / 2 + 8;
      const R = Math.min(w, h) * 0.27;
      let angle = 0;
      let label = "状态：单位元 e (0°)";
      if (t >= 2 && t < 5) {
        angle = lerp(0, Math.PI / 2, ease((t - 2) / 2));
        label = "施加 r：顺时针旋转 90°";
      } else if (t >= 5 && t < 7.5) {
        angle = lerp(Math.PI / 2, Math.PI, ease((t - 5) / 1.8));
        label = "复合 r · r = r²：累计旋转 180°";
      } else if (t >= 7.5) {
        angle = lerp(Math.PI, 0, ease((t - 7.5) / 2));
        label = "施加逆元 (r²)⁻¹：撤销回到 e (0°)";
      }

      // 虚线参考轮廓
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = PALETTE.axis;
      ctx.strokeRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();

      const corners = [
        [-R, -R, "1", PALETTE.sun],
        [R, -R, "2", PALETTE.ice],
        [R, R, "3", PALETTE.green],
        [-R, R, "4", PALETTE.orange],
      ];
      const pts = corners.map(([x, y, name, col]) => {
        const rx = x * Math.cos(angle) - y * Math.sin(angle);
        const ry = x * Math.sin(angle) + y * Math.cos(angle);
        return [cx + rx, cy + ry, name, col];
      });

      ctx.fillStyle = "rgba(32,192,208,0.12)";
      ctx.strokeStyle = PALETTE.ice;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      pts.forEach(([x, y, name, col]) => drawDot(ctx, x, y, 7, col, name, 10, -10));
      drawText(ctx, label, 18, 22, PALETTE.sun, 14);
    },
  },

  /* ── AA-02：陪集划分与拉格朗日定理（12 刻度圆环切出 3 个等大正方陪集） ── */
  "aa-02": {
    title: "拉格朗日定理几何证明：子群 H = {0,3,6,9} 将 ℤ/12ℤ 严密切成 3 块等大陪集",
    duration: 10,
    cues: [
      { t: 0, text: "先标出子群 H = {0, 3, 6, 9}（4 个元素，连成发光黄色正方形）。" },
      { t: 3.0, text: "把 H 整体旋转 +1 格，得到左陪集 1 + H = {1, 4, 7, 10}（冰蓝正方形，大小同为 4）。" },
      { t: 6.0, text: "再旋转 +2 格，得到 2 + H = {2, 5, 8, 11}（翠绿正方形）——不重叠、铺满全群，故 4 | 12！" },
    ],
    draw(ctx, w, h, t) {
      const header = 30, labelMargin = 27;
      const cx = w / 2, cy = (h + header) / 2;
      const R = Math.min(w, h - header) / 2 - labelMargin;
      const pos = (k) => {
        const ang = -Math.PI / 2 + (k / 12) * Math.PI * 2;
        return [cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, ang];
      };

      for (let k = 0; k < 12; k++) {
        const [x, y, ang] = pos(k);
        drawDot(ctx, x, y, 4, PALETTE.muted);
        drawText(ctx, String(k), cx + Math.cos(ang) * (R + 20), cy + Math.sin(ang) * (R + 20), PALETTE.muted, 12, "center");
      }

      const drawCoset = (shift, col, alpha) => {
        if (alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = clamp(alpha);
        ctx.strokeStyle = col;
        ctx.fillStyle = col.replace(")", ",0.12)").replace("rgb", "rgba");
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const [x, y] = pos((i * 3 + shift) % 12);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const [x, y] = pos((i * 3 + shift) % 12);
          drawDot(ctx, x, y, 6.5, col);
        }
        ctx.restore();
      };

      drawCoset(0, PALETTE.sun, ease(t / 1.5));
      if (t > 2.8) drawCoset(ease((t - 2.8) / 1.5) * 1, PALETTE.ice, ease((t - 2.8) / 1.0));
      if (t > 5.8) drawCoset(ease((t - 5.8) / 1.5) * 2, PALETTE.green, ease((t - 5.8) / 1.0));

      drawText(ctx, "|G| = [G:H] × |H| = 3 × 4 = 12", w / 2, 16, PALETTE.sun, 13, "center");
    },
  },

  /* ── AA-03：群同态与第一同构定理（ℤ/12ℤ → ℤ/4ℤ 坍缩映射） ── */
  "aa-03": {
    title: "群第一同构定理：同态 φ(x) = x mod 4 将核 {0,4,8} 与各陪集坍缩为商群",
    duration: 10,
    cues: [
      { t: 0, text: "左侧是 12 个元素 ℤ/12ℤ，按 mod 4 的余数染成 4 种颜色（即 4 个陪集）。" },
      { t: 2.8, text: "同态 φ(x) = x mod 4 启动：相同颜色的 3 个点沿轨迹聚拢飞向右侧同一目标！" },
      { t: 7.0, text: "核 ker(φ) = {0, 4, 8} 全部坍缩到 0；商群 (ℤ/12ℤ)/ker(φ) 与像 ℤ/4ℤ 完美一一对应！" },
    ],
    draw(ctx, w, h, t) {
      const cols = [PALETTE.sun, PALETTE.ice, PALETTE.green, PALETTE.orange];
      const lx = w * 0.22, rx = Math.min(w * 0.78, w - 86);
      const p = ease((t - 2.5) / 4.0);

      for (let r = 0; r < 4; r++) {
        const ty = h * 0.22 + r * (h * 0.19);
        drawDot(ctx, rx, ty, 8, cols[r], `${r} (mod 4)`, 14, 4);
      }

      for (let x = 0; x < 12; x++) {
        const r = x % 4;
        const sy = h * 0.1 + x * ((h * 0.8) / 11);
        const ty = h * 0.22 + r * (h * 0.19);
        drawDot(ctx, lx, sy, 4.5, cols[r], String(x), -22, 4);

        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.beginPath();
        ctx.moveTo(lx, sy);
        ctx.lineTo(rx, ty);
        ctx.stroke();

        if (p > 0) {
          const mx = lerp(lx, rx, p);
          const my = lerp(sy, ty, p);
          drawDot(ctx, mx, my, 5.5, cols[r]);
        }
      }
      drawText(ctx, "G = ℤ/12ℤ", lx, 18, PALETTE.muted, 12.5, "center");
      drawText(ctx, "im(φ) = ℤ/4ℤ", rx, 18, PALETTE.sun, 12.5, "center");
    },
  },

  /* ── AA-04：多项式环 𝔽₂[x] 异或加法与无进位乘法 ── */
  "aa-04": {
    title: "二进制多项式环 𝔽₂[x]：把系数变成发光比特，加法就是按位异或（无进位）",
    duration: 9,
    cues: [
      { t: 0, text: "A(x) = x³ + x + 1 对应比特 [1, 0, 1, 1]；B(x) = x² + x + 1 对应 [0, 1, 1, 1]。" },
      { t: 3.0, text: "在 𝔽₂[x] 中做加法：同幂次系数直接异或（1⊕1 = 0，绝不向高位进位！）。" },
      { t: 6.2, text: "结果 A(x) + B(x) = x³ + x² = [1, 1, 0, 0]——偶数次抵消，加法和减法完全等价！" },
    ],
    draw(ctx, w, h, t) {
      const A = [1, 0, 1, 1];
      const B = [0, 1, 1, 1];
      const C = A.map((v, i) => v ^ B[i]);
      const labels = ["x³", "x²", "x¹", "1"];
      const gap = 8, rowGap = 12, top = 32;
      const box = Math.min(58, (w - 88 - 3 * gap) / 4, (h - top - 2 * rowGap - 9) / 3);
      const ox = (w + 56 - (4 * box + 3 * gap)) / 2;

      const drawRow = (bits, y, title, col, alpha = 1) => {
        ctx.save();
        ctx.globalAlpha = clamp(alpha);
        drawText(ctx, title, ox - 18, y + box / 2, col, 13, "right");
        bits.forEach((b, i) => {
          const x = ox + i * (box + gap);
          ctx.fillStyle = b ? "rgba(255,250,0,0.22)" : "rgba(255,255,255,0.04)";
          ctx.strokeStyle = b ? col : PALETTE.axis;
          ctx.lineWidth = 2;
          ctx.fillRect(x, y, box, box);
          ctx.strokeRect(x, y, box, box);
          drawText(ctx, String(b), x + box / 2, y + box / 2, b ? col : PALETTE.muted, 18, "center");
        });
        ctx.restore();
      };

      labels.forEach((lb, i) => drawText(ctx, lb, ox + i * (box + gap) + box / 2, top - 14, PALETTE.muted, 13, "center"));
      drawRow(A, top, "A(x)", PALETTE.ice, 1);
      drawRow(B, top + box + rowGap, "B(x)", PALETTE.orange, ease(t / 1.5));

      const p = ease((t - 3.0) / 2.2);
      if (p > 0) {
        drawRow(C, top + 2 * (box + rowGap), "A ⊕ B", PALETTE.sun, p);
      }
    },
  },

  /* ── AA-05：AES 有限域 𝔽₂⁸ 的 xtime 左移与 0x1B 溢出折返 ── */
  "aa-05": {
    title: "AES 有限域 𝔽₂⁸：字节 0x83 左移乘 x 溢出 x⁸，触发 0x1B 异或折返",
    duration: 10,
    cues: [
      { t: 0, text: "字节 0x83 = [1,0,0,0,0,0,1,1] 表示多项式 x⁷ + x + 1。" },
      { t: 2.5, text: "乘以 x（左移 1 位）：最高位 1 溢出到 x⁸ 位，超出了 8 位字节范围！" },
      { t: 5.5, text: "因 x⁸ ≡ x⁴ + x³ + x + 1 (0x1B)，用 0x1B 与低 8 位按位异或折返！" },
      { t: 8.0, text: "最终结果 0x06 ⊕ 0x1B = 0x1D，完美落回 𝔽₂⁸ 字节域内！" },
    ],
    draw(ctx, w, h, t) {
      const bits0 = [1, 0, 0, 0, 0, 0, 1, 1]; // 0x83
      const bits1 = [0, 0, 0, 0, 0, 1, 1, 0]; // 0x06 (低8位)
      const mod1b = [0, 0, 0, 1, 1, 0, 1, 1]; // 0x1B
      const res1d = [0, 0, 0, 1, 1, 1, 0, 1]; // 0x1D
      const rowGap = 8, top = 32;
      const bw = Math.min(42, (w - 130) / 8, (h - top - rowGap * 3 - 9) / 4);
      const ox = (w + 64 - (8 * bw + 7 * 4)) / 2;

      const drawBits = (arr, y, label, col, alpha = 1, shiftX = 0) => {
        ctx.save();
        ctx.globalAlpha = clamp(alpha);
        drawText(ctx, label, ox + shiftX - 10, y + bw / 2, col, 12.5, "right");
        arr.forEach((b, i) => {
          const x = ox + i * (bw + 4) + shiftX;
          ctx.fillStyle = b ? "rgba(32,192,208,0.22)" : "rgba(255,255,255,0.04)";
          ctx.strokeStyle = b ? col : PALETTE.axis;
          ctx.lineWidth = 1.8;
          ctx.fillRect(x, y, bw, bw);
          ctx.strokeRect(x, y, bw, bw);
          drawText(ctx, String(b), x + bw / 2, y + bw / 2, b ? col : PALETTE.muted, 15, "center");
        });
        ctx.restore();
      };

      const shiftP = ease((t - 2.2) / 1.8);
      drawBits(bits0, top, "0x83", PALETTE.ice, 1, -shiftP * (bw + 4));
      if (shiftP > 0.6) {
        drawText(ctx, "x⁸ 溢出", ox - bw / 2 - 4, top - 12, PALETTE.orange, 12, "center");
      }
      if (t > 4.8) {
        drawBits(bits1, top + bw + rowGap, "低8位", PALETTE.muted, ease((t - 4.8) / 0.8));
        drawBits(mod1b, top + (bw + rowGap) * 2, "⊕0x1B", PALETTE.orange, ease((t - 5.4) / 0.8));
      }
      if (t > 7.4) {
        drawBits(res1d, top + (bw + rowGap) * 3, "0x1D ✓", PALETTE.sun, ease((t - 7.4) / 1.0));
      }
    },
  },

  /* ── AA-06：椭圆曲线弦切法点加几何动画（y² = x³ - 2x + 2） ── */
  "aa-06": {
    title: "椭圆曲线点加（弦切法）：过 P、Q 画直线交于 R'，镜像翻转得 P + Q = R",
    duration: 11,
    cues: [
      { t: 0, text: "光滑椭圆曲线 y² = x³ − 2x + 2 关于 x 轴上下对称，选定曲线上两点 P 与 Q。" },
      { t: 2.5, text: "第 1 步：过 P、Q 作直线延伸，由于方程是三次的，直线必然与曲线相交于第三点 R'。" },
      { t: 6.2, text: "第 2 步：将 R' 沿竖直虚线关于 x 轴做镜像翻转，即定义群加法结果 R = P + Q！" },
      { t: 9.0, text: "这套几何规则搬到有限域 𝔽_p 上，就是保护比特币和 TLS 的 ECC 点群运算！" },
    ],
    draw(ctx, w, h, t) {
      const cx = w * 0.44, cy = h * 0.52;
      const sx = Math.min(w, h) / 6.2;
      const sy = sx * 0.72;
      drawGrid(ctx, w, h, cx, cy, sx * 0.5);

      const toX = (x) => cx + x * sx;
      const toY = (y) => cy - y * sy;

      // 绘制曲线 y^2 = x^3 - 2x + 2 (实根约 -1.769)
      ctx.strokeStyle = PALETTE.ice;
      ctx.lineWidth = 2.6;
      for (const sign of [1, -1]) {
        ctx.beginPath();
        let started = false;
        for (let x = -1.769; x <= 2.65; x += 0.02) {
          const v = x * x * x - 2 * x + 2;
          if (v < 0) continue;
          const y = sign * Math.sqrt(v);
          const px = toX(x), py = toY(y);
          if (!started) { ctx.moveTo(px, py); started = true; }
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // 选定 P = (-1, 1.732), Q = (0, 1.414) -> 直线斜率 lam = (1.414 - 1.732)/1 = -0.3178
      // x3 = lam^2 - x1 - x2 = 0.101 + 1 = 1.101, y_line = 1.414 - 0.3178*1.101 = 1.064
      const x1 = -1, y1 = Math.sqrt(3);
      const x2 = 0, y2 = Math.sqrt(2);
      const lam = (y2 - y1) / (x2 - x1);
      const x3 = lam * lam - x1 - x2;
      const y3_prime = y1 + lam * (x3 - x1);
      const y3 = -y3_prime;

      drawDot(ctx, toX(x1), toY(y1), 6, PALETTE.sun, "P", -18, -10);
      drawDot(ctx, toX(x2), toY(y2), 6, PALETTE.sun, "Q", 10, -10);

      if (t > 2.2) {
        const lp = ease((t - 2.2) / 2.6);
        const xe = lerp(x1, x3 + 0.6, lp);
        const ye = y1 + lam * (xe - x1);
        ctx.strokeStyle = PALETTE.orange;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(toX(x1 - 0.5), toY(y1 + lam * (-0.5)));
        ctx.lineTo(toX(xe), toY(ye));
        ctx.stroke();
        if (lp > 0.72) {
          drawDot(ctx, toX(x3), toY(y3_prime), 6, PALETTE.orange, "R'", 10, -10);
        }
      }

      if (t > 6.0) {
        const fp = ease((t - 6.0) / 2.2);
        const curY = lerp(y3_prime, y3, fp);
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = PALETTE.green;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(toX(x3), toY(y3_prime));
        ctx.lineTo(toX(x3), toY(curY));
        ctx.stroke();
        ctx.restore();
        drawDot(ctx, toX(x3), toY(curY), 7, PALETTE.green, fp > 0.85 ? "R = P + Q" : "", 10, 6);
      }
      drawText(ctx, "y² = x³ − 2x + 2", 18, 22, PALETTE.ice, 13.5);
    },
  },

  /* ── LA-01：向量空间张成与线性相关坍缩（3B1B 经典） ── */
  "la-01": {
    title: "线性无关 vs 线性相关：当两向量共线时，整个二维平面瞬间坍缩成一条线",
    duration: 10,
    cues: [
      { t: 0, text: "v₁ 与 v₂ 不共线。它们线性无关，线性组合 c₁v₁ + c₂v₂ 可以张成整个二维平面。" },
      { t: 4.5, text: "现在慢慢旋转 v₂ 直到与 v₁ 共线（线性相关）…" },
      { t: 7.5, text: "整个二维网格瞬间压扁成一条直线——失去一个维度，span(v₁, v₂) 的维数从 2 降为 1！" },
    ],
    draw(ctx, w, h, t) {
      const cx = w / 2, cy = h / 2;
      const u = Math.min(w, h) / 7;
      drawGrid(ctx, w, h, cx, cy, u);

      const v1 = [1.4, 0.5];
      const collinear = t >= 7.2;
      const collapse = ease((t - 4.2) / 3.0);
      const ang = lerp(Math.PI * 0.58, Math.atan2(v1[1], v1[0]), collapse);
      const v2 = [Math.cos(ang) * 1.3, Math.sin(ang) * 1.3];

      // 绘制张成网格
      ctx.save();
      ctx.strokeStyle = collinear ? "rgba(248,96,56,0.5)" : "rgba(32,192,208,0.28)";
      ctx.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + (i * v1[0] - 3 * v2[0]) * u, cy - (i * v1[1] - 3 * v2[1]) * u);
        ctx.lineTo(cx + (i * v1[0] + 3 * v2[0]) * u, cy - (i * v1[1] + 3 * v2[1]) * u);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + (-3 * v1[0] + i * v2[0]) * u, cy - (-3 * v1[1] + i * v2[1]) * u);
        ctx.lineTo(cx + (3 * v1[0] + i * v2[0]) * u, cy - (3 * v1[1] + i * v2[1]) * u);
        ctx.stroke();
      }
      ctx.restore();

      drawArrow(ctx, cx, cy, cx + v1[0] * u, cy - v1[1] * u, PALETTE.sun, 3, "v₁");
      drawArrow(ctx, cx, cy, cx + v2[0] * u, cy - v2[1] * u, PALETTE.orange, 3, "v₂");
      drawText(ctx, collinear ? "dim = 1（线性相关，张成直线）" : "dim = 2（线性无关，张成平面）", 12, 18, collinear ? PALETTE.orange : PALETTE.green, 13.5);
    },
  },

  /* ── LA-02：矩阵线性变换与行列式面积缩放（3B1B 经典） ── */
  "la-02": {
    title: "矩阵即空间变换：观察单位正方形如何在矩阵 A 作用下变形并按 |det(A)| 缩放面积",
    duration: 10,
    cues: [
      { t: 0, text: "初始基向量 î = (1, 0), ĵ = (0, 1) 围成面积为 1 的单位正方形。" },
      { t: 2.5, text: "施加矩阵变换 A = [[2, 1], [0.5, 1.5]]：网格线保持平行且等距，单位正方形变成平行四边形！" },
      { t: 6.5, text: "新面积 = |det(A)| = 2×1.5 − 1×0.5 = 2.5 ≠ 0，矩阵可逆，核空间只有零向量！" },
    ],
    draw(ctx, w, h, t) {
      const cx = w / 2, cy = h / 2 + 10;
      const u = Math.min(w, h) / 7;
      drawGrid(ctx, w, h, cx, cy, u);

      const p = ease((t - 1.8) / 3.4);
      const a = lerp(1, 2, p), b = lerp(0, 1, p);
      const c = lerp(0, 0.5, p), d = lerp(1, 1.5, p);
      const tx = (x, y) => [cx + (a * x + b * y) * u, cy - (c * x + d * y) * u];

      // 变形后网格
      ctx.strokeStyle = "rgba(32,192,208,0.25)";
      ctx.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) {
        const [x1, y1] = tx(i, -3), [x2, y2] = tx(i, 3);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        const [x3, y3] = tx(-3, i), [x4, y4] = tx(3, i);
        ctx.beginPath(); ctx.moveTo(x3, y3); ctx.lineTo(x4, y4); ctx.stroke();
      }

      // 单位正方形变形面积
      const p0 = tx(0, 0), p1 = tx(1, 0), p2 = tx(1, 1), p3 = tx(0, 1);
      ctx.fillStyle = "rgba(255,250,0,0.25)";
      ctx.strokeStyle = PALETTE.sun;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(...p0); ctx.lineTo(...p1); ctx.lineTo(...p2); ctx.lineTo(...p3);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      drawArrow(ctx, cx, cy, ...p1, PALETTE.green, 2.8, p === 1 ? "Aî" : "v₁");
      drawArrow(ctx, cx, cy, ...p3, PALETTE.orange, 2.8, p === 1 ? "Aĵ" : "v₂");
      const det = a * d - b * c;
      drawText(ctx, `${p === 1 ? "面积缩放 |det(A)|" : "当前面积"} = ${det.toFixed(2)}`, 12, 18, PALETTE.sun, 14);
    },
  },

  /* ── LA-03：Gram-Schmidt 正交化投影“掰直坐标轴” ── */
  "la-03": {
    title: "Gram-Schmidt 正交化：减去影子（投影 μ·b̃₁），把歪斜基向量 b₂ 掰直为 b̃₂",
    duration: 10,
    cues: [
      { t: 0, text: "给定歪斜基向量 b₁（黄色）与 b₂（橙色），先保留 b̃₁ = b₁。" },
      { t: 2.5, text: "第 1 步：作 b₂ 到 b̃₁ 上的垂直投影 μ₂,₁·b̃₁（冰蓝向量）。" },
      { t: 5.8, text: "第 2 步：把投影减去，得到垂直于 b̃₁ 的正交分量 b̃₂ = b₂ − μ₂,₁·b̃₁（翠绿向量）！" },
      { t: 8.4, text: "注意：底边 ||b̃₁|| × 高 ||b̃₂|| 与原平行四边形面积 |det(B)| 完全相等！" },
    ],
    draw(ctx, w, h, t) {
      const cx = w * 0.28, cy = h * 0.72;
      const u = Math.min(w, h) / 4.2;
      drawGrid(ctx, w, h, cx, cy, u * 0.5);

      const b1 = [2.4, 0];
      const b2 = [1.5, 1.6];
      const mu = (b2[0] * b1[0] + b2[1] * b1[1]) / (b1[0] * b1[0] + b1[1] * b1[1]);
      const proj = [mu * b1[0], mu * b1[1]];
      const orth = [b2[0] - proj[0], b2[1] - proj[1]];

      const toP = ([x, y]) => [cx + x * u, cy - y * u];

      // 平行四边形底色
      ctx.fillStyle = "rgba(255,250,0,0.08)";
      ctx.beginPath();
      ctx.moveTo(...toP([0, 0]));
      ctx.lineTo(...toP(b1));
      ctx.lineTo(...toP([b1[0] + b2[0], b1[1] + b2[1]]));
      ctx.lineTo(...toP(b2));
      ctx.closePath();
      ctx.fill();

      drawArrow(ctx, ...toP([0, 0]), ...toP(b1), PALETTE.sun, 3, "b̃₁ = b₁");
      drawArrow(ctx, ...toP([0, 0]), ...toP(b2), PALETTE.orange, 3, "b₂");

      if (t > 2.2) {
        const p1 = ease((t - 2.2) / 2.0);
        const curProj = [proj[0] * p1, proj[1] * p1];
        drawArrow(ctx, ...toP([0, 0]), ...toP(curProj), PALETTE.ice, 2.6, p1 > 0.85 ? "μ·b̃₁" : "");
        if (p1 > 0.7) {
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = PALETTE.muted;
          ctx.beginPath();
          ctx.moveTo(...toP(b2));
          ctx.lineTo(...toP(proj));
          ctx.stroke();
          ctx.restore();
        }
      }

      if (t > 5.5) {
        const p2 = ease((t - 5.5) / 2.2);
        const start = [lerp(proj[0], 0, p2), lerp(proj[1], 0, p2)];
        const end = [lerp(b2[0], orth[0], p2), lerp(b2[1], orth[1], p2)];
        drawArrow(ctx, ...toP(start), ...toP(end), PALETTE.green, 3, p2 > 0.8 ? "b̃₂ (垂直!)" : "");
      }
      drawText(ctx, `投影系数 μ₂,₁ = ${mu.toFixed(2)}`, 18, 22, PALETTE.ice, 13.5);
    },
  },

  /* ── LA-04：二维格点阵上的高斯归约（坏基 → 好基 + 最短向量） ── */
  "la-04": {
    title: "二维格高斯归约：格点阵丝毫不动，把极尖锐“坏基”一步步收缩成最短“好基”",
    duration: 11,
    cues: [
      { t: 0, text: "满屏白点是同一个格 ℒ，但初始坏基 b₁=(3,1), b₂=(5,2) 夹角尖锐、向量很长。" },
      { t: 2.8, text: "第 1 步归约：b₂ ← b₂ − 2·b₁ = (-1, 0)，向量瞬间变短且仍生成完全相同的格点！" },
      { t: 6.2, text: "交换后归约：b₁ ← b₁ + 3·b₂ = (0, 1)，得到几乎正交的完美好基 (-1,0), (0,1)！" },
      { t: 8.8, text: "翠绿圆盘标出精确最短向量长度 λ₁ = 1——这就是二维高斯归约的威力。" },
    ],
    draw(ctx, w, h, t) {
      const cx = w * 0.42, cy = h * 0.62;
      const u = Math.min(w, h) / 7.5;
      drawGrid(ctx, w, h, cx, cy, u);

      const toP = ([x, y]) => [cx + x * u, cy - y * u];

      // 格点阵 Z^2
      ctx.fillStyle = "rgba(255,255,255,0.38)";
      for (let gx = -6; gx <= 7; gx++) {
        for (let gy = -4; gy <= 5; gy++) {
          const [px, py] = toP([gx, gy]);
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      let v1 = [3, 1];
      let v2 = [5, 2];
      if (t >= 2.5 && t < 6.0) {
        const p = ease((t - 2.5) / 2.2);
        v2 = [lerp(5, -1, p), lerp(2, 0, p)];
      } else if (t >= 6.0) {
        v2 = [-1, 0];
        const p = ease((t - 6.0) / 2.2);
        v1 = [lerp(3, 0, p), lerp(1, 1, p)];
      }

      drawArrow(ctx, ...toP([0, 0]), ...toP(v1), PALETTE.sun, 3, "b₁");
      drawArrow(ctx, ...toP([0, 0]), ...toP(v2), PALETTE.orange, 3, "b₂");

      if (t > 8.4) {
        ctx.save();
        ctx.strokeStyle = PALETTE.green;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, u, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawText(ctx, "λ₁(ℒ) = 1 精确最短向量 ✓", 18, 44, PALETTE.green, 13);
      }
      const len1 = Math.hypot(...v1).toFixed(2);
      const len2 = Math.hypot(...v2).toFixed(2);
      drawText(ctx, `||b₁|| = ${len1}   ||b₂|| = ${len2}`, 18, 22, PALETTE.sun, 13.5);
    },
  },

  /* ── LA-05：LLL Lovász 条件交换与势能 D 单调下降柱状图 ── */
  "la-05": {
    title: "LLL 归约：在同一个格中交换相邻基向量，观察势能逐步下降",
    duration: 10,
    cues: lllSteps,
    draw(ctx, w, h, t) {
      const stepIndex = lllSteps.findLastIndex(step => t >= step.t);
      const step = lllSteps[stepIndex];
      const previous = lllSteps[Math.max(0, stepIndex - 1)];
      const padB = 30, padT = 46;
      const bw = Math.min(72, (w - 32) / 5.35);
      const gap = bw * 0.45;
      const ox = (w - (bw * 4 + gap * 3)) / 2;
      const maxH = h - padB - padT;

      let volume = 1, potential = 1;
      step.order.forEach((id, i) => {
        const { height, color } = lllBasis[id];
        volume *= height;
        potential *= height ** (3 - i);
        const bh = (height / 4) * maxH;
        const x = ox + i * (bw + gap);
        const y = h - padB - bh;
        // Highlight the two exchanged columns while keeping the discrete basis exact.
        const highlight = previous.order[i] !== id ? 1 - ease((t - step.t) / 0.8) : 0;
        ctx.fillStyle = color;
        ctx.save();
        ctx.globalAlpha = 0.2 + 0.4 * highlight;
        ctx.fillRect(x, y, bw, bh);
        ctx.restore();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.strokeRect(x, y, bw, bh);
        drawText(ctx, `||b̃${i + 1}||`, x + bw / 2, h - 14, PALETTE.muted, 12.5, "center");
        drawText(ctx, String(height), x + bw / 2, y - 10, color, 13, "center");
      });

      drawText(ctx, `格体积 = ${volume}    势能 D = ${potential}`, w / 2, 15, PALETTE.green, 14, "center");
    },
  },
};
