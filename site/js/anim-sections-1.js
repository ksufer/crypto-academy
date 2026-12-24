/**
 * anim-sections-1.js — Module 1–3 全部 36 个小节的一对一 3B1B 动画配置
 */

import { PALETTE } from "./anim-engine.js";
import { SCENES_PART1 } from "./anim-scenes-part1.js";
import {
  makeNumberLineScene,
  makeFlowPipelineScene,
  makeFactorTreeScene,
  makeClockRingScene,
  makeTableTraceScene,
  makeVennProbScene,
  makeBipartiteMapScene,
  makeBarCompareScene,
} from "./anim-templates.js";

export const SECTION_SCENES_1 = {
  /* ── NT-01 (6 节: 00~05) ── */
  "nt-01:00": makeFlowPipelineScene({
    title: "把 17 件物品装进盒子",
    header: "每盒放 5 件，先算装满几盒，再看剩下几件",
    nodes: [
      { top: "17 件", sub: "每盒 5 件", color: PALETTE.ice },
      { top: "装满 3 盒", sub: "3 × 5 = 15", color: PALETTE.green },
      { top: "剩 2 件", sub: "17 − 15 = 2", color: PALETTE.sun },
      { top: "5 ∤ 17", sub: "余数不为 0", color: PALETTE.orange },
    ],
    cues: [
      { t: 0, text: "一共 17 件，每盒装 5 件。" },
      { t: 1.95, text: "3 盒装了 15 件，装满的盒数 3 是商。" },
      { t: 3.9, text: "还剩 2 件，再装一盒就不够了。2 是余数。" },
      { t: 5.85, text: "5 整除 15，写作 5 ∣ 15。5 不能整除 17，写作 5 ∤ 17。" },
    ],
  }),
  "nt-01:01": makeNumberLineScene({
    title: "整除线性组合闭包：3 | 6 且 3 | 9 ⇒ 3 整除任意 6u + 9v",
    header: "步长为 3 的等距网格永远封闭",
    min: -12, max: 18,
    jumps: [
      { from: 0, to: 6, label: "+6 (2×3)", color: PALETTE.ice },
      { from: 6, to: 15, label: "+9 (3×3)", color: PALETTE.green },
      { from: 15, to: 3, label: "−12 (−4×3)", color: PALETTE.orange, below: true },
    ],
    highlights: [{ val: 3, label: "仍在 3 的倍数上 ✓", color: PALETTE.sun, at: 6.5 }],
    cues: [
      { t: 0, text: "6 和 9 都是 3 的整数倍，无论怎么加减组合，落点永远踩在步长 3 的刻度上！" },
      { t: 5.5, text: "这就是定理 1.1（线性组合闭包）：d|a 且 d|b ⇒ d|(ua + vb)。" },
    ],
  }),
  "nt-01:02": makeNumberLineScene({
    title: "怎样在数轴上求 −17 除以 5 的余数？",
    header: "在 −17 左边找最近的 5 的倍数",
    min: -22, max: 6,
    jumps: [
      { from: 0, to: -15, label: "(−3)×5 = −15", color: PALETTE.orange },
      { from: -15, to: -20, label: "再向左 5 格", color: PALETTE.ice, below: true },
      { from: -20, to: -17, label: "+3 (r = 3 ∈ [0,4])", color: PALETTE.sun },
    ],
    highlights: [{ val: -17, label: "-17 = (-4)×5 + 3", color: PALETTE.green, at: 6.0 }],
    cues: [
      { t: 0, text: "−15 在 −17 的右边。从 −15 出发向左走两步，差是 −2。" },
      { t: 4.5, text: "要让余数在 0 到 4 之间，应从 −20 出发。向右三步到 −17，余数为 3。" },
    ],
  }),
  "nt-01:03": SCENES_PART1["nt-01"],
  "nt-01:04": makeFactorTreeScene({
    title: "算术基本定理与反例：合数 6 = 2×3 拆散藏进 4×9，素数却不可拆",
    header: "唯一分解树：36 = 2² × 3²",
    rootLabel: "36",
    splits: [
      { px: 0.5, py: 0, children: [{ x: 0.3, y: 1, label: "4", color: PALETTE.ice }, { x: 0.7, y: 1, label: "9", color: PALETTE.orange }] },
      { px: 0.3, py: 1, children: [{ x: 0.2, y: 2, label: "2", color: PALETTE.sun }, { x: 0.4, y: 2, label: "2", color: PALETTE.sun }] },
      { px: 0.7, py: 1, children: [{ x: 0.6, y: 2, label: "3", color: PALETTE.green }, { x: 0.8, y: 2, label: "3", color: PALETTE.green }] },
    ],
    cues: [
      { t: 0, text: "36 = 4 × 9，叶子节点是唯一的素数指纹：2, 2, 3, 3。" },
      { t: 5.0, text: "合数 6 = 2×3 的两个因子分别藏进了 4 和 9，故 6|36 但 6∤4 且 6∤9；素数不可拆，故满足欧几里得引理！" },
    ],
  }),
  "nt-01:05": makeBarCompareScene({
    title: "唯一分解推论：gcd 取素因子指数 min，lcm 取 max",
    header: "gcd(a,b) · lcm(a,b) = |a·b| 的指数守恒",
    labels: ["2 的指数", "3 的指数", "5 的指数", "7 的指数"],
    startVals: [6, 3, 2, 2],
    endVals: [3, 3, 0, 1],
    maxVal: 8,
    cues: [
      { t: 0, text: "高柱代表 lcm 的素因子指数 max(eᵢ, fᵢ)，低柱代表 gcd 的指数 min(eᵢ, fᵢ)。" },
      { t: 4.5, text: "每一根素因子柱都满足 min + max = eᵢ + fᵢ，因此 gcd(a,b)·lcm(a,b) 恒等于 |a·b|！" },
    ],
  }),

  /* ── NT-02 (5 节: 01~05) ── */
  "nt-02:01": makeNumberLineScene({
    title: "贝祖定理凑硬币直觉：用 15 元和 21 元筹码精准凑出最小正金额 3",
    header: "15×3 + 21×(-2) = 45 − 42 = 3 = gcd(15, 21)",
    min: -5, max: 48,
    jumps: [
      { from: 0, to: 15, label: "+15", color: PALETTE.ice },
      { from: 15, to: 30, label: "+15", color: PALETTE.ice },
      { from: 30, to: 45, label: "+15 (×3)", color: PALETTE.ice },
      { from: 45, to: 24, label: "-21", color: PALETTE.orange, below: true },
      { from: 24, to: 3, label: "-21 (×-2)", color: PALETTE.orange, below: true },
    ],
    highlights: [{ val: 3, label: "最小正金额 = 3 ✓", color: PALETTE.sun, at: 7.0 }],
    cues: [
      { t: 0, text: "向前跳 3 步 +15 到达 45，再向后找零 2 步 -21 精准落在 3！" },
      { t: 5.5, text: "3 是 S = {15u + 21v > 0} 的最小元素，由良序公理必等于 gcd(15, 21)！" },
    ],
  }),
  "nt-02:02": makeTableTraceScene({
    title: "ExGCD 循环不变式演进表：每一步均严格满足 rᵢ = 17sᵢ + 3120tᵢ",
    header: "同步行变换 next = prev − q·curr",
    columns: ["步", "商 q", "余数 r", "系数 s", "系数 t"],
    rows: [
      ["0", "—", "17", "1", "0"],
      ["1", "—", "3120", "0", "1"],
      ["2", "0", "17", "1", "0"],
      ["3", "183", "9", "-183", "1"],
      ["4", "1", "8", "184", "-1"],
      ["5 ✓", "1", "1", "-367", "2"],
    ],
    cues: [
      { t: 0, text: "前两行是初始平凡恒等式，之后每行用商 q 同步消减 r, s, t。" },
      { t: 6.5, text: "第 5 行 r = 1 即得 17×(-367) + 3120×2 = 1，直接算出 17⁻¹ ≡ 2753 (mod 3120)！" },
    ],
  }),
  "nt-02:03": SCENES_PART1["nt-02"],
  "nt-02:04": makeClockRingScene({
    title: "一般线性同余多解结构：14x ≡ 21 (mod 35) 在模 35 圆环上均匀分布 7 个解",
    header: "gcd(14, 35) = 7 ⇒ 步长 35/7 = 5，共 7 个解",
    mod: 35,
    highlight: [4, 9, 14, 19, 24, 29, 34],
    edges: [
      { from: 4, to: 9, color: PALETTE.sun },
      { from: 9, to: 14, color: PALETTE.sun },
      { from: 14, to: 19, color: PALETTE.sun },
      { from: 19, to: 24, color: PALETTE.sun },
      { from: 24, to: 29, color: PALETTE.sun },
      { from: 29, to: 34, color: PALETTE.sun },
      { from: 34, to: 4, color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "基础解 x₀ = 4，之后每次顺时针跨 5 格，精准连成正七边形！" },
      { t: 5.5, text: "7 个黄点 {4, 9, 14, 19, 24, 29, 34} 就是全部解——这正是定理 2.3 的几何画面。" },
    ],
  }),
  "nt-02:05": makeTableTraceScene({
    title: "用代回检查全部解",
    header: "6x ≡ 3 (mod 15)",
    columns: ["x", "6x", "余数"],
    rows: [
      ["3", "18", "3"],
      ["8", "48", "3"],
      ["13", "78", "3"],
    ],
    cues: [
      { step: 0, text: "将方程约成模 5 下的 2x ≡ 1。" },
      { step: 1, text: "从 3 起每次加 5，即可得到另一个代表。" },
      { step: 2, text: "三项代回原式的余数全为 3。" },
    ],
  }),

  /* ── SY-01 (5 节: 01~05) ── */
  "sy-01:01": makeBarCompareScene({
    title: "猜一次均匀随机的 k 位密钥，成功概率是多少？",
    header: "每增加 1 位，候选密钥翻倍，单次猜中概率减半",
    labels: ["k=2", "k=3", "k=4", "k=6", "k=8"],
    endVals: [2, 3, 4, 6, 8].map((bits) => 100 / 2 ** bits),
    maxVal: 25,
    formatValue: (percent) => `${Number(percent.toFixed(2))}%`,
    cues: [
      { step: 0, text: "2 位密钥有 4 种等可能的取值，猜一次的成功概率是 1/4，即 25%。" },
      { step: 4, text: "8 位密钥有 256 种等可能的取值，猜一次的成功概率是 1/256，约为 0.39%。" },
    ],
  }),
  "sy-01:02": makeVennProbScene({
    title: "联合界（Union Bound）几何直觉：为什么 Pr[E₁ ∪ E₂] ≤ Pr[E₁] + Pr[E₂]？",
    mode: "union",
    header: "两圆重叠区域被重复计算，故并集面积永远 ≤ 面积之和",
    cues: [
      { t: 0, text: "两个坏事件 E₁ 与 E₂ 相互靠近并产生重叠交集。" },
      { t: 4.5, text: "无论它们是否独立或互斥，并集总面积绝不会超过两者面积直接相加！" },
    ],
  }),
  "sy-01:03": makeVennProbScene({
    title: "条件概率 Pr[A | B]：已知事件 B 发生后，样本空间瞬间收缩到 B",
    mode: "cond",
    header: "截获密文 B 后，只需在 B 的内部重新衡量明文 A 的占比",
    cues: [
      { t: 0, text: "原始概率看整个框 Ω；一旦得知事件 B 发生，B 之外的世界全部作废。" },
      { t: 4.5, text: "条件概率 Pr[A|B] = Pr[A∩B] / Pr[B] 就是交集在 B 中的新比例！" },
    ],
  }),
  "sy-01:04": SCENES_PART1["sy-01"],
  "sy-01:05": makeBarCompareScene({
    title: "蒙特卡洛模拟 vs 理论精确值 vs 联合界上界（q = 23, N = 365）",
    header: "三组数据互相印证（单位：%）",
    labels: ["精确理论值", "1万次模拟", "联合界上界", "20人碰撞", "30人碰撞"],
    startVals: [0, 0, 0, 0, 0],
    endVals: [50.7, 50.8, 69.3, 41.1, 70.6],
    maxVal: 80,
    cues: [
      { t: 0, text: "10000 次 Python 蒙特卡洛模拟结果（50.8%）与精确公式（50.7%）高度吻合。" },
      { t: 4.5, text: "联合界 q(q-1)/(2N) = 69.3% 虽略宽松，但计算极简，在安全证明里最好用！" },
    ],
  }),

  /* ── NT-03 (5 节: 01~05) ── */
  "nt-03:01": makeClockRingScene({
    title: "时钟算术直觉：10 点过 5 小时 = 15 ≡ 3 (mod 12)",
    header: "把无限整数轴卷成 12 刻度圆环",
    mod: 12,
    highlight: [10, 3],
    edges: [{ from: 10, to: 11, color: PALETTE.ice }, { from: 11, to: 0, color: PALETTE.ice }, { from: 0, to: 1, color: PALETTE.ice }, { from: 1, to: 2, color: PALETTE.ice }, { from: 2, to: 3, color: PALETTE.sun }],
    cues: [
      { t: 0, text: "从刻度 10 出发顺时针走 5 步，越过 0 点折返，稳稳停在刻度 3！" },
      { t: 5.0, text: "相差 12 的整数（3, 15, 27, -9）全部落在同一个刻度抽屉里。" },
    ],
  }),
  "nt-03:02": makeNumberLineScene({
    title: "同余乘法消元反例：2×3 ≡ 2×8 (mod 10) 消去 2 时模数必须同除以 2",
    header: "模 10 下 3 与 8 不相等，但模 5 下 3 ≡ 8 成立！",
    min: 0, max: 18,
    jumps: [
      { from: 0, to: 6, label: "2×3 = 6", color: PALETTE.ice },
      { from: 6, to: 16, label: "+10 ⇒ 2×8 = 16", color: PALETTE.sun },
      { from: 3, to: 8, label: "消去2后步长缩为 +5!", color: PALETTE.green, below: true },
    ],
    highlights: [{ val: 3, label: "3", color: PALETTE.green, at: 5.0 }, { val: 8, label: "8", color: PALETTE.green, at: 6.0 }],
    cues: [
      { t: 0, text: "6 和 16 相差 10（模 10 同余）；两边同除以 2 后，3 和 8 只相差 5！" },
      { t: 5.0, text: "消去公因子 c 时，模数 m 必须同步除以 gcd(c, m)！" },
    ],
  }),
  "nt-03:03": makeClockRingScene({
    title: "合数模下的零因子现象：在 ℤ/6ℤ 中 2 × 3 ≡ 0 (mod 6)",
    header: "两个非零抽屉相乘竟然撞回了 0！",
    mod: 6,
    highlight: [0, 2, 3],
    edges: [{ from: 2, to: 4, color: PALETTE.orange }, { from: 4, to: 0, color: PALETTE.sun }],
    cues: [
      { t: 0, text: "在 ℤ/6ℤ 中，从 2 开始连续加 2（即 2×3）：2 → 4 → 0！" },
      { t: 5.0, text: "2 和 3 都是零因子，永远不可能拥有乘法逆元。" },
    ],
  }),
  "nt-03:04": SCENES_PART1["nt-03"],
  "nt-03:05": makeBipartiteMapScene({
    title: "乘法重排双射验证：在 (ℤ/12ℤ)× 中乘以 5 形成完美一一对应",
    leftTitle: "原集合 R", rightTitle: "5·R mod 12",
    left: ["1", "5", "7", "11"],
    right: ["1", "5", "7", "11"],
    arrows: [[0, 1, PALETTE.sun], [1, 0, PALETTE.ice], [2, 3, PALETTE.green], [3, 2, PALETTE.orange]],
    cues: [
      { t: 0, text: "1↔5、7↔11，既无碰撞也无遗漏，整体连乘积模 12 必然不变！" },
    ],
  }),

  /* ── NT-04 (5 节: 01~05) ── */
  "nt-04:01": makeFlowPipelineScene({
    title: "明文与 N 互素时，用欧拉定理说明 RSA 如何还原 m",
    header: "gcd(m, N) = 1，且 ed = 1 + k·φ(N)",
    nodes: [
      { top: "明文 m", sub: "0 ≤ m < N", color: PALETTE.ice },
      { top: "加密 m^e", sub: "公钥 e", color: PALETTE.orange },
      { top: "解密 (m^e)^d", sub: "m^(1+kφ(N))", color: PALETTE.green },
      { top: "还原 m ✓", sub: "欧拉定理", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "明文 m 与 N 互素，所以 m^φ(N) ≡ 1 (mod N)。把 ed 写成 1 + k·φ(N)，就得到 m^ed ≡ m。" },
      { t: 7, text: "所有明文都能正确还原。对与 N 有公因子的明文，见本讲 §04 的分模 p、q 证明。" },
    ],
  }),
  "nt-04:02": makeBarCompareScene({
    title: "欧拉函数 φ(n) 占比：素数几乎全互素，合数被素因子筛掉",
    header: "对比 n 与 φ(n) 的大小",
    labels: ["p=7", "p²=9", "n=12", "n=15", "p=17"],
    startVals: [7, 9, 12, 15, 17],
    endVals: [6, 6, 4, 8, 16],
    maxVal: 18,
    cues: [
      { t: 0, text: "初始柱高为 n，筛去与 n 有公因子的数后，留下的高度就是 φ(n)！" },
      { t: 4.5, text: "素数只筛掉 1 个数（φ(p)=p-1）；n=12 同时被 2 和 3 筛，只剩 4 个！" },
    ],
  }),
  "nt-04:03": SCENES_PART1["nt-04"],
  "nt-04:04": makeFlowPipelineScene({
    title: "RSA 全边界正确性证明：当 p | m 不互素时，分模 p、模 q 合并！",
    header: "避免漏掉 gcd(m, N) > 1 的经典证明漏洞",
    nodes: [
      { top: "p | m 边界", sub: "无法直接套欧拉", color: PALETTE.orange },
      { top: "模 p 验证", sub: "0^ed ≡ 0 ≡ m", color: PALETTE.ice },
      { top: "模 q 验证", sub: "费马小定理 ✓", color: PALETTE.green },
      { top: "合并模 pq", sub: "m^ed ≡ m (mod N)", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "即使 m 碰巧是 p 的倍数，分开在模 p 和模 q 下各自验证成立，再用互素合并即得证！" },
    ],
  }),
  "nt-04:05": makeTableTraceScene({
    title: "二进制平方乘（Square-and-Multiply）：计算 3^13 mod 17（13 = 1101₂）",
    header: "只需 O(log e) 步，2048 位指数毫秒出结果",
    columns: ["二进制位", "操作", "base (平方)", "res (累乘)"],
    rows: [
      ["初始", "e = 1101₂", "3", "1"],
      ["bit=1 (1)", "乘 base", "9", "3"],
      ["bit=0 (2)", "跳过", "13", "3"],
      ["bit=1 (4)", "乘 base", "16", "5"],
      ["bit=1 (8)", "乘 base ✓", "1", "12 (3^13 mod 17)"],
    ],
    cues: [
      { t: 0, text: "每读一位就把 base 平方取模；遇到比特 1 就把当前 base 乘进结果 res！" },
      { t: 5.5, text: "4 步即算出 3^13 ≡ 12 (mod 17)，完全不需要算 1594323！" },
    ],
  }),

  /* ── NT-05 (5 节: 01~05) ── */
  "nt-05:01": makeTableTraceScene({
    title: "韩信点兵开关数构造：三个通道互不干扰，线性叠加出解 23",
    header: "e₁=70 (仅模3余1), e₂=21 (仅模5余1), e₃=15 (仅模7余1)",
    columns: ["开关数", "mod 3", "mod 5", "mod 7", "加权贡献"],
    rows: [
      ["e₁ = 70", "1 ✓", "0", "0", "2 × 70 = 140"],
      ["e₂ = 21", "0", "1 ✓", "0", "3 × 21 = 63"],
      ["e₃ = 15", "0", "0", "1 ✓", "2 × 15 = 30"],
      ["总和", "2 ✓", "3 ✓", "2 ✓", "233 ≡ 23 (mod 105)"],
    ],
    cues: [
      { t: 0, text: "每个开关数只在自己的模数下为 1，在其余模数下全为 0（正交开关）！" },
      { t: 5.5, text: "按余数加权求和 140 + 63 + 30 = 233 ≡ 23 (mod 105)，三组条件同时满足！" },
    ],
  }),
  "nt-05:02": SCENES_PART1["nt-05"],
  "nt-05:03": makeBipartiteMapScene({
    title: "环同构 ℤ/6ℤ ≅ ℤ/2ℤ × ℤ/3ℤ：可逆元素一一对应，证出 φ(6)=φ(2)φ(3)",
    leftTitle: "ℤ/6ℤ", rightTitle: "ℤ/2ℤ × ℤ/3ℤ",
    left: ["0", "1*", "2", "3", "4", "5*"],
    right: ["(0,0)", "(1,1)*", "(0,2)", "(1,0)", "(0,1)", "(1,2)*"],
    arrows: [[0,0,PALETTE.muted],[1,1,PALETTE.sun],[2,2,PALETTE.muted],[3,3,PALETTE.muted],[4,4,PALETTE.muted],[5,5,PALETTE.sun]],
    cues: [
      { t: 0, text: "带星号的可逆元素（1 和 5）恰好对应两侧分量都可逆的 (1,1) 和 (1,2)！" },
    ],
  }),
  "nt-05:04": makeTableTraceScene({
    title: "两条余数记录怎样核对？",
    header: "除以 3 余 2，除以 5 余 3",
    columns: ["计数", "模 3", "模 5"],
    rows: [
      ["8", "2", "3"],
      ["11", "2", "1"],
      ["23", "2", "3"],
    ],
    cues: [
      { step: 0, text: "8 在 0 到 14 之间，同时满足两条记录。" },
      { step: 1, text: "11 只满足第一条。" },
      { step: 2, text: "23 满足两条记录，减去 15 得到规范代表 8。" },
    ],
  }),
  "nt-05:05": makeTableTraceScene({
    title: "三次累加与取余",
    header: "模数 3、5、7 的乘积为 105",
    columns: ["步骤", "本次加入", "累计模 105"],
    rows: [
      ["模 3", "2 × 70", "35"],
      ["模 5", "3 × 21", "98"],
      ["模 7", "2 × 15", "23"],
    ],
    cues: [
      { step: 0, text: "35 除以 3 余 2。" },
      { step: 1, text: "新项是 3 的倍数，不会改变第一条余数。" },
      { step: 2, text: "最终得到 23，三条余数依次为 2、3、2。" },
    ],
  }),

  /* ── NT-06 (5 节: 01~05) ── */
  "nt-06:01": makeClockRingScene({
    title: "原根 3 跑遍模 7 全体非零点 vs 非原根 2 只跑 3 个点就闭合",
    header: "ord₇(3) = 6（原根）  vs  ord₇(2) = 3（子群循环）",
    mod: 7,
    highlight: [1, 2, 4],
    edges: [
      { from: 1, to: 2, color: PALETTE.orange },
      { from: 2, to: 4, color: PALETTE.orange },
      { from: 4, to: 1, color: PALETTE.orange },
    ],
    cues: [
      { t: 0, text: "2 的幂次只在 {1, 2, 4} 三个点间打转（阶为 3）；而原根 3 会跑遍全部 6 个非零刻度！" },
    ],
  }),
  "nt-06:02": makeTableTraceScene({
    title: "用周期核对幂的余数",
    header: "在模 7 下从 1 开始，每次乘 2",
    columns: ["指数", "余数", "与起点比较"],
    rows: [
      ["1", "2", "不同"],
      ["2", "4", "不同"],
      ["3", "1", "回到起点"],
    ],
    cues: [
      { step: 0, text: "从 1 乘 2 得到 2。" },
      { step: 1, text: "再乘 2 得 4。" },
      { step: 2, text: "8 除以 7 余 1，因此最小正周期为 3。" },
    ],
  }),
  "nt-06:03": SCENES_PART1["nt-06"],
  "nt-06:04": makeFlowPipelineScene({
    title: "模素数开平方（p ≡ 3 mod 4）：一行公式 x = ±a^{(p+1)/4} mod p",
    header: "验算：x² = a^{(p+1)/2} = a · a^{(p-1)/2} ≡ a · 1 = a",
    nodes: [
      { top: "查 Legendre", sub: "a^{(p-1)/2} ≡ 1", color: PALETTE.ice },
      { top: "取指数", sub: "e = (p+1)/4 ∈ ℤ", color: PALETTE.green },
      { top: "算根 x", sub: "a^e mod p", color: PALETTE.sun },
      { top: "另一根", sub: "p − x", color: PALETTE.orange },
    ],
    cues: [
      { t: 0, text: "因为 Euler 判别法保证二次剩余满足 a^{(p-1)/2} ≡ 1，多乘一次 a 刚好凑出偶数指数 (p+1)/2！" },
    ],
  }),
  "nt-06:05": makeTableTraceScene({
    title: "Python 验算：p = 23 (≡ 3 mod 4) 下求 √6 mod 23",
    header: "(23 + 1) / 4 = 6，因此先算 6⁶ mod 23",
    columns: ["步骤", "表达式", "计算结果", "意义"],
    rows: [
      ["1", "6^11 mod 23", "1 ✓", "确认为二次剩余"],
      ["2", "(23+1)//4", "6", "开方指数"],
      ["3", "6⁶ ≡ (6³)²", "9² ≡ 12", "所得根 x = 12"],
      ["4", "23 − x", "11", "另一根 −x ≡ 11"],
    ],
    cues: [
      { step: 0, text: "6 是模 23 的非零二次剩余。因为 23 ≡ 3 (mod 4)，用指数 (23 + 1)/4 = 6 求根。" },
      { step: 2, text: "6³ ≡ 9，故 6⁶ ≡ 81 ≡ 12 (mod 23)。这是模幂算法求出的根。" },
      { step: 3, text: "另一根是 23 − 12 = 11。验算：12² = 144，11² = 121，二者除以 23 的余数都是 6。" },
    ],
  }),
};
