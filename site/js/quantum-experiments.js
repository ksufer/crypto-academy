import { PALETTE as color, drawText, drawDot, drawArrow, drawPill, clamp } from "./anim-engine.js";
import { projection, bellDistribution, finiteBlock, opticalLink } from "./quantum-models.js";

const radians = (degrees) => degrees * Math.PI / 180;
const percent = (p) => (100 * p).toFixed(2) + "%";
const center = (ctx, text, x, y, ink = color.ink, size = 13) =>
  drawText(ctx, text, x, y, ink, size, "center");

function line(ctx, x, y, x2, y2, ink, width = 1.5, dash = []) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function circle(ctx, x, y, r, ink) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function meter(ctx, label, x, y, width, value, ink) {
  drawText(ctx, label, x, y, color.ink, 12);
  drawText(ctx, percent(value), x + width, y, ink, 12, "right");
  ctx.fillStyle = color.axis;
  ctx.fillRect(x, y + 12, width, 7);
  ctx.fillStyle = ink;
  ctx.fillRect(x, y + 12, value * width, 7);
}

function experiment(title, captions, controls, describe, draw) {
  return {
    title, layout: "stage", duration: 9,
    cues: captions.map((text, index) => ({ t: 3 * index, text })),
    controls, describe, draw,
  };
}

export const phaseExperiment = experiment(
  "相对相位怎样改变加号出口的概率？",
  ["蓝色向量是第一项振幅 1/2。", "黄色向量是第二项，转角由相对相位决定。", "绿色线段是向量和。它的长度平方给出加号概率。"],
  [{ key: "angle", label: "相对相位", min: 0, max: 360, initial: 90, unit: "°" }],
  ({ angle }) => `Z 基读 0 始终为 50%。X 基读加号为 ${percent(projection(angle / 2, 0))}。`,
  (ctx, w, h, t, duration, { angle = 90 } = {}) => {
    const cx = w * 0.13, cy = h / 2, r = Math.min(w * 0.185, h * 0.32);
    const x = cx + r + r * Math.cos(radians(angle));
    const y = cy - r * Math.sin(radians(angle));
    center(ctx, "复平面上的两项振幅", w / 2, 22);
    circle(ctx, cx + r, cy, r, color.axis);
    line(ctx, 12, cy, w * 0.55, cy, color.axis);
    line(ctx, cx, cy - r, cx, cy + r, color.axis);
    drawArrow(ctx, cx, cy, cx + r, cy, color.ice, 2.6);
    if (t >= 3) drawArrow(ctx, cx + r, cy, x, y, color.sun, 2.6);
    if (t >= 6) {
      line(ctx, cx, cy, x, y, color.green, 2.5);
      drawDot(ctx, x, y, 4, color.green);
    }
    const prob = projection(angle / 2, 0);
    meter(ctx, "Z · 0", w * 0.58, cy - 34, w * 0.37, 0.5, color.ice);
    if (t >= 6) meter(ctx, "X · +", w * 0.58, cy + 15, w * 0.37, prob, color.green);
    center(ctx, `φ = ${angle}°`, w / 2, h - 20, color.sun);
  },
);

export const polarization = experiment(
  "转动偏振方向和测量轴",
  ["黄线标出制备方向，蓝线是 0 端测量轴。", "虚线把制备向量的端点投影到测量轴上。", "绿色投影的长度取平方，得到 0 端概率。"],
  [{ key: "theta", label: "制备角 θ", min: 0, max: 180, initial: 30, unit: "°" },
   { key: "alpha", label: "测量轴 α", min: 0, max: 180, initial: 0, unit: "°" }],
  ({ theta, alpha }) => `两角相差 ${Math.abs(theta - alpha)}°。0 端概率 ${percent(projection(theta, alpha))}，1 端概率 ${percent(1 - projection(theta, alpha))}。`,
  (ctx, w, h, t, duration, { theta = 30, alpha = 0 } = {}) => {
    const cx = w * 0.27, cy = h / 2, r = Math.min(w * 0.205, h * 0.34);
    const vx = cx + r * Math.cos(radians(theta)), vy = cy - r * Math.sin(radians(theta));
    const dx = r * Math.cos(radians(alpha)), dy = -r * Math.sin(radians(alpha));
    const c = Math.cos(radians(theta - alpha));
    center(ctx, `制备 ${theta}°`, cx, 21, color.sun);
    center(ctx, `测量轴 ${alpha}°`, w * 0.76, 21, color.ice);
    circle(ctx, cx, cy, r, color.axis);
    line(ctx, cx - r, cy, cx + r, cy, color.axis, 1, [3, 3]);
    line(ctx, cx - dx, cy - dy, cx + dx, cy + dy, color.ice, 2);
    drawArrow(ctx, cx, cy, vx, vy, color.sun, 2.4);
    if (t >= 3) {
      line(ctx, vx, vy, cx + dx * c, cy + dy * c, color.muted, 1.5, [4, 3]);
      line(ctx, cx, cy, cx + dx * c, cy + dy * c, color.green, 3.5);
      drawDot(ctx, cx + dx * c, cy + dy * c, 3, color.green);
    }
    if (t >= 6) {
      meter(ctx, "0 端", w * 0.56, cy - 36, w * 0.39, c * c, color.green);
      meter(ctx, "1 端", w * 0.56, cy + 16, w * 0.39, 1 - c * c, color.orange);
    }
    center(ctx, `振幅 cos(θ − α) = ${c.toFixed(3)}`, w / 2, h - 20, color.ink);
  },
);

export const bell = experiment(
  "Φ⁺ 的联合读数与边缘概率",
  ["先看甲读到 0 的两个可能结果。", "再补上甲读到 1 的一行。每个圆的面积与概率成正比。", "把每行相加，甲的边缘分布保持均匀。"],
  [{ key: "alpha", label: "甲的测量轴", min: 0, max: 90, step: 0.5, initial: 0, unit: "°" },
   { key: "beta", label: "乙的测量轴", min: -45, max: 90, step: 0.5, initial: 0, unit: "°" }],
  ({ alpha, beta }) => {
    const same = projection(alpha, beta);
    return `两端同值 ${percent(same)}，相关量 E = ${(2 * same - 1).toFixed(4)}。甲单独读到 0 的概率始终为 50%。`;
  },
  (ctx, w, h, t, duration, { alpha = 0, beta = 0 } = {}) => {
    const values = bellDistribution(alpha, beta);
    const size = Math.min(w * 0.218, (h - 84) / 2);
    const left = w / 2 - 1.1 * size;
    center(ctx, "乙 0", left + size / 2, 25, color.ice);
    center(ctx, "乙 1", left + 1.5 * size, 25, color.ice);
    center(ctx, "行和", left + 2 * size + 32, 25, color.muted);
    for (let row = 0; row < 2; row++) {
      if (row === 1 && t < 3) continue;
      const y = h / 2 + (row - 0.5) * size;
      center(ctx, `甲 ${row}`, left - 25, y, color.sun);
      for (let col = 0; col < 2; col++) {
        const x = left + (col + 0.5) * size;
        const p = values[row * 2 + col];
        ctx.strokeStyle = color.axis;
        ctx.strokeRect(x - size / 2, y - size / 2, size, size);
        if (p > 0.000001) drawDot(ctx, x, y, size * 0.44 * Math.sqrt(2 * p), row === col ? "#126956" : "#47468d");
        center(ctx, percent(p), x, y, color.ink, size < 66 ? 10 : 12);
      }
      if (t >= 6) center(ctx, "50%", left + 2 * size + 32, y, color.green);
    }
    center(ctx, `甲乙同值  ${percent(values[0] + values[3])}`, w / 2, h - 20);
  },
);

export const density = experiment(
  "混合比例、矩阵与可区分性",
  ["Z 基下两个对角元各为 1/2。", "非对角元随纯加态所占的比例改变。", "与 I/2 比较。迹距离为 r/2，等先验最佳猜中率为 (1+D)/2。"],
  [{ key: "pure", label: "加态比例 r", min: 0, max: 100, initial: 100, unit: "%" }],
  ({ pure }) => `其余为均匀混合。迹距离 ${(pure / 200).toFixed(3)}，等先验最佳猜中率 ${percent(0.5 + pure / 400)}。`,
  (ctx, w, h, t, duration, { pure = 100 } = {}) => {
    const side = Math.min(w * 0.195, (h - 88) / 2), off = pure / 200;
    center(ctx, "密度矩阵 ρ", w * 0.265, 25, color.ice);
    center(ctx, "与 I/2 比较", w * 0.745, 25, color.muted);
    for (let i = 0; i < 4; i++) {
      const diag = i === 0 || i === 3;
      if (!diag && t < 3) continue;
      const x = w * 0.265 + ((i % 2) - 0.5) * side;
      const y = h / 2 + (Math.floor(i / 2) - 0.5) * side;
      ctx.fillStyle = diag ? "#125760" : `rgba(179,136,255,${0.1 + off})`;
      ctx.fillRect(x - side / 2 + 1, y - side / 2 + 1, side - 2, side - 2);
      center(ctx, (diag ? 0.5 : off).toFixed(3), x, y, color.ink, 12);
    }
    if (t >= 6) {
      meter(ctx, "距离", w * 0.54, h / 2 - 35, w * 0.42, off, color.purple);
      meter(ctx, "猜中", w * 0.54, h / 2 + 15, w * 0.42, 0.5 + off / 2, color.green);
    }
    center(ctx, `X 基的加号概率  ${percent(0.5 + off)}`, w / 2, h - 21);
  },
);

export const finite = experiment(
  "抽检多少位，能保留多少秘密位？",
  ["先核对测试误码率是否超过 0.5%。", "曲线表示若通过检查，在不同 k 下可以取的长度。成钥位固定为 2100。", "圆点是本轮交付量。扣掉本轮已消耗的 64 位才是库存变化。"],
  [{ key: "k", label: "测试位 k", min: 200, max: 8000, step: 200, initial: 2000 },
   { key: "errors", label: "测试误码数", min: 0, max: 45, initial: 8 },
   { key: "exponent", label: "ε = 2⁻ᵇ 中的 b", min: 20, max: 60, initial: 40 }],
  (values) => {
    const r = finiteBlock(values);
    if (!r.accepted) return `测试误码率 ${percent(r.observed)}，超过 0.5%，本轮中止。已用旧钥 64 位，净变化 −64 位。`;
    return `通过抽检。μ ≈ ${r.margin.toFixed(6)}，熵下界约 ${r.bound.toFixed(3)} 位。其余检查通过时输出 ${r.length} 位，净变化 ${r.net} 位。`;
  },
  (ctx, w, h, t, duration, { k = 2000, errors = 8, exponent = 40 } = {}) => {
    const r = finiteBlock({ k, errors, exponent });
    const x = (count) => 45 + (w - 70) * count / 8000;
    const y = (value) => h - 67 - (h - 123) * value / 1100;
    center(ctx, `抽查 ${errors}/${k}   ${percent(r.observed)}   ${r.accepted ? "通过" : "中止"}`, w / 2, 21, r.accepted ? color.green : color.orange);
    for (const value of [0, 500, 1000]) {
      line(ctx, x(0), y(value), x(8000), y(value), color.axis, 1);
      drawText(ctx, String(value), 38, y(value), color.muted, 11, "right");
    }
    for (const count of [0, 2000, 4000, 6000, 8000]) center(ctx, String(count), x(count), h - 50, color.muted, 10);
    drawText(ctx, "输出 / 位", 13, 42, color.ice, 11);
    drawText(ctx, "横轴为测试位 k", w - 12, 42, color.muted, 11, "right");
    const end = Math.round(80 * clamp((t - 2.5) / 3));
    for (let i = 2; i < end; i++) {
      const count = i * 100;
      const prev = finiteBlock({ k: count, errors: 0, exponent });
      const next = finiteBlock({ k: count + 100, errors: 0, exponent });
      line(ctx, x(count), y(prev.length), x(count + 100), y(next.length), color.ice, 2.5);
    }
    if (t >= 6) {
      line(ctx, x(k), y(0), x(k), y(r.length), color.sun, 1, [4, 3]);
      drawDot(ctx, x(k), y(r.length), 5, r.accepted ? color.sun : color.orange);
      center(ctx, `交付 ${r.length} 位   库存变化 ${r.net} 位`, w / 2, h - 20, color.sun);
    }
  },
);

export const fiber = experiment(
  "光源、光纤和探测器",
  ["每秒发送一百万个等强度脉冲。光点只表示传播方向。", "光纤每公里损耗 0.2 dB，探测效率还要单独计算。", "按泊松模型计算每秒至少有一个光子被探测的脉冲数。"],
  [{ key: "distance", label: "光纤长度", min: 0, max: 150, step: 5, initial: 50, unit: " km" },
   { key: "intensity", label: "平均光子数 μ", min: 0, max: 1, step: 0.05, initial: 0.5 },
   { key: "efficiency", label: "探测效率", min: 0, max: 100, step: 5, initial: 50, unit: "%" }],
  ({ distance, intensity, efficiency }) => {
    const link = opticalLink(distance, intensity, efficiency / 100);
    return `光纤透过率 ${percent(link.transmission)}。预计每秒点击 ${Math.round(link.clicks)} 次，还需筛基和后处理。`;
  },
  (ctx, w, h, t, duration, { distance = 50, intensity = 0.5, efficiency = 50 } = {}) => {
    const link = opticalLink(distance, intensity, efficiency / 100);
    const y = h * 0.38;
    center(ctx, `光纤 ${distance} km · 损耗 ${(0.2 * distance).toFixed(1)} dB`, w / 2, 22);
    drawPill(ctx, 12, y - 20, 56, 40, "#26374b", color.ice);
    drawPill(ctx, w - 68, y - 20, 56, 40, "#26374b", color.green);
    center(ctx, "光源", 40, y, color.ice);
    center(ctx, "探测器", w - 40, y, color.green);
    center(ctx, `μ=${intensity}`, 40, y + 37, color.muted, 11);
    center(ctx, `${efficiency}%`, w - 40, y + 37, color.muted, 11);
    line(ctx, 68, y, w - 68, y, color.axis, 8);
    if (intensity > 0) {
      for (let i = 0; i < 4; i++) {
        const position = (t / 3 + i / 4) % 1;
        const power = intensity * link.transmission ** position;
        drawDot(ctx, 70 + (w - 140) * position, y, 1.5 + 4 * Math.sqrt(power), color.sun);
      }
    }
    if (t >= 3) meter(ctx, "单光子总探测概率", 22, h - 78, w - 44, link.efficiencyTotal, color.ice);
    if (t >= 6) center(ctx, `预计 ${Math.round(link.clicks)} 次点击 / 秒`, w / 2, h - 24, color.green, 14);
  },
);

export const middleStation = experiment(
  "两个发送端与中间测量站",
  ["甲、乙各自发出信号。这里假设每秒一百万对，两个通道独立。", "只有两端同时到达的事件才计入本例的联合测量。", "成功公告给出候选事件。还需认证、筛选和估计误差。"],
  [{ key: "left", label: "甲到达率", min: 0, max: 100, initial: 20, unit: "%" },
   { key: "right", label: "乙到达率", min: 0, max: 100, initial: 10, unit: "%" },
   { key: "success", label: "同时到达后成功率", min: 0, max: 50, initial: 25, unit: "%" }],
  ({ left, right, success }) => `每秒约 ${100 * left * right} 对同时到达，预计公告 ${left * right * success} 次成功。公告数与最终密钥长度使用不同单位。`,
  (ctx, w, h, t, duration, { left = 20, right = 10, success = 25 } = {}) => {
    const cx = w / 2, top = 69, bottom = h - 95;
    center(ctx, "中间站 · 允许不可信", cx, 23, color.orange);
    drawPill(ctx, cx - 38, top - 19, 76, 38, "#452922", color.orange);
    center(ctx, "联合测量", cx, top, color.ink, 12);
    for (const [x, title, rate, sign] of [[42, "甲", left, -1], [w - 42, "乙", right, 1]]) {
      drawPill(ctx, x - 27, bottom - 16, 54, 32, "#123d43", color.ice);
      center(ctx, title, x, bottom, color.ice);
      const dest = cx + sign * 29;
      drawArrow(ctx, x, bottom - 20, dest, top + 22, color.ice, 1.6);
      const part = (t % 3) / 3;
      if (rate) drawDot(ctx, x + (dest - x) * part, bottom - 20 + (top + 42 - bottom) * part, 4, color.sun);
      center(ctx, `${rate}%`, x, bottom + 33, color.muted, 11);
    }
    if (t >= 3) center(ctx, `${100 * left * right} 对/秒`, cx, bottom, color.ink, 12);
    if (t >= 6) center(ctx, `成功公告  ${left * right * success} 次/秒`, cx, h - 23, color.green);
  },
);

export const inventory = experiment(
  "两段链路怎样共同供应密钥？",
  ["每交付一位，从两段各取一位。期初库存为 12,000 位。", "按连续供给估算，较慢的一段决定净供给上限。", "供给小于需求时，用库存除以每秒缺口即可得到耗尽时间。"],
  [{ key: "first", label: "甲到 M（位/秒）", min: 0, max: 8000, step: 500, initial: 6000 },
   { key: "second", label: "M 到乙（位/秒）", min: 0, max: 8000, step: 500, initial: 4000 },
   { key: "need", label: "需求（位/秒）", min: 0, max: 8000, step: 500, initial: 5000 }],
  ({ first, second, need }) => {
    const deficit = need - Math.min(first, second);
    return deficit > 0 ? `每秒缺 ${deficit} 位，库存约能维持 ${(12000 / deficit).toFixed(2)} 秒。` : "在连续供给假设下，当前库存不会减少。";
  },
  (ctx, w, h, t, duration, { first = 6000, second = 4000, need = 5000 } = {}) => {
    const supply = Math.min(first, second);
    const x = (seconds) => 26 + (w - 52) * seconds / 24;
    const y = (seconds) => h - 54 - (h - 125) * Math.max(0, 12000 + (supply - need) * seconds) / Math.max(12000, 12000 + (supply - need) * 24);
    center(ctx, `净供给 ${supply} 位/秒 · 需求 ${need} 位/秒`, w / 2, 22, color.ink, 12);
    drawText(ctx, "库存 / 位", 14, 46, color.muted, 11);
    drawText(ctx, "时间 / 秒", w - 14, 46, color.muted, 11, "right");
    line(ctx, x(0), h - 54, x(24), h - 54, color.axis);
    for (const sec of [0, 6, 12, 18, 24]) center(ctx, String(sec), x(sec), h - 39, color.muted, 11);
    const elapsed = 24 * clamp(t / 6);
    const stop = need > supply ? Math.min(elapsed, 12000 / (need - supply)) : elapsed;
    line(ctx, x(0), y(0), x(stop), y(stop), color.green, 3);
    drawDot(ctx, x(stop), y(stop), 4, color.sun);
    center(ctx, `${stop.toFixed(1)} 秒时余 ${Math.round(12000 + (supply - need) * stop)} 位`, w / 2, h - 16, color.green, 12);
  },
);
