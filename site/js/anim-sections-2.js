/**
 * anim-sections-2.js — Module 4–5 全部 51 个小节的一对一 3B1B 动画配置
 */

import { PALETTE } from "./anim-engine.js";
import { SCENES_PART2 } from "./anim-scenes-part2.js";
import {
  makeNumberLineScene,
  makeFlowPipelineScene,
  makeClockRingScene,
  makeTableTraceScene,
  makeBipartiteMapScene,
  makeBarCompareScene,
} from "./anim-templates.js";

export const SECTION_SCENES_2 = {
  /* ── AA-01 (5 节: 01~05) ── */
  "aa-01:01": makeFlowPipelineScene({
    title: "抽象代数 = 面向接口编程：多个具体结构共享同一套“群”接口",
    header: "一次证明（拉格朗日定理），所有实现类免费继承！",
    nodes: [
      { top: "(ℤ/mℤ, +)", sub: "模加法群", color: PALETTE.ice },
      { top: "(ℤ/mℤ)×", sub: "RSA/DH 乘法群", color: PALETTE.green },
      { top: "E(𝔽_p)", sub: "椭圆曲线点群", color: PALETTE.orange },
      { top: "Group 接口", sub: "4 条统一公理", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "无论底层是整数、模乘还是椭圆曲线点，只要满足群公理，全部定理直接复用！" },
    ],
  }),
  "aa-01:02": makeBipartiteMapScene({
    title: "双射（置换）直觉：固定密钥的 AES 是明文到密文的一一对应",
    leftTitle: "明文空间 M", rightTitle: "密文空间 C",
    left: ["m₀", "m₁", "m₂", "m₃"],
    right: ["c₀", "c₁", "c₂", "c₃"],
    arrows: [[0, 2, PALETTE.sun], [1, 0, PALETTE.ice], [2, 3, PALETTE.green], [3, 1, PALETTE.orange]],
    cues: [
      { t: 0, text: "双射既不撞车（单射，保证解密唯一）也不留空（满射），因此一定存在逆函数！" },
    ],
  }),
  "aa-01:03": SCENES_PART2["aa-01"],
  "aa-01:04": makeNumberLineScene({
    title: "非群反例演示：减法不满足结合律 (5−3)−1 = 1 ≠ 5−(3−1) = 3",
    header: "缺少任意一条公理，都不是群！",
    min: 0, max: 6,
    jumps: [
      { from: 5, to: 2, label: "5 − 3 = 2", color: PALETTE.ice },
      { from: 2, to: 1, label: "2 − 1 = 1", color: PALETTE.sun },
      { from: 5, to: 3, label: "5 − (3−1) = 3 ≠ 1!", color: PALETTE.orange, below: true },
    ],
    highlights: [{ val: 1, label: "左结合=1", color: PALETTE.sun, at: 5.0 }, { val: 3, label: "右结合=3", color: PALETTE.orange, at: 6.5 }],
    cues: [
      { t: 0, text: "仅仅换了一下括号顺序，结果就从 1 变成 3，因此 (ℤ, −) 不是群！" },
    ],
  }),
  "aa-01:05": makeFlowPipelineScene({
    title: "为什么现代密码痴迷阿贝尔群？交换律让双方算出同一个密钥",
    header: "封闭性保边界 · 逆元保解密 · 交换律撑起 DH",
    nodes: [
      { top: "封闭性", sub: "密文永不越界", color: PALETTE.ice },
      { top: "逆元存在", sub: "合法解密必可逆", color: PALETTE.green },
      { top: "交换律", sub: "g^{ab} = g^{ba}", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "三条性质直接对应密码系统的可用性、可解密性与密钥协商核心！" },
    ],
  }),

  /* ── AA-02 (5 节: 01~05) ── */
  "aa-02:01": makeClockRingScene({
    title: "子群直觉：在 12 刻度时钟里，3 的倍数 {0, 3, 6, 9} 自己形成封闭小群",
    header: "子群 H = {0, 3, 6, 9} 内部加法永远跳不出这 4 个点",
    mod: 12,
    highlight: [0, 3, 6, 9],
    edges: [{ from: 0, to: 3, color: PALETTE.sun }, { from: 3, to: 6, color: PALETTE.sun }, { from: 6, to: 9, color: PALETTE.sun }, { from: 9, to: 0, color: PALETTE.sun }],
    cues: [
      { t: 0, text: "无论在 {0, 3, 6, 9} 中怎么相加，结果依然落回这 4 个顶点构成的正方形！" },
    ],
  }),
  "aa-02:02": makeClockRingScene({
    title: "循环群与生成元：g = 1 跑遍全部 8 格，而 g = 2 只生成 4 阶子群",
    header: "⟨2⟩ = {0, 2, 4, 6}，阶 ord(2) = 4 整除 |G| = 8",
    mod: 8,
    highlight: [0, 2, 4, 6],
    edges: [{ from: 0, to: 2, color: PALETTE.ice }, { from: 2, to: 4, color: PALETTE.ice }, { from: 4, to: 6, color: PALETTE.ice }, { from: 6, to: 0, color: PALETTE.ice }],
    cues: [
      { t: 0, text: "单个元素不断自加/自乘生成的封闭集合叫循环子群，其元素个数就是该元素的阶。" },
    ],
  }),
  "aa-02:03": SCENES_PART2["aa-02"],
  "aa-02:04": makeTableTraceScene({
    title: "陪集个数必须是整数",
    header: "群中有 12 个元素",
    columns: ["子群候选大小", "12 除以大小", "结论"],
    rows: [
      ["2", "6", "六组"],
      ["3", "4", "四组"],
      ["5", "2.4", "不能等分"],
    ],
    cues: [
      { step: 0, text: "以 {0,6} 为子群，每组有 2 个元素。" },
      { step: 1, text: "以 {0,4,8} 为子群，每组有 3 个元素。" },
      { step: 2, text: "5 不整除 12，排除这种大小。" },
    ],
  }),
  "aa-02:05": makeTableTraceScene({
    title: "安全素数下的乘法群与 q 阶子群",
    header: "取 p = 23 = 2 × 11 + 1，完整乘法群的阶为 22",
    columns: ["群", "阶", "模 23 下的元素"],
    rows: [
      ["完整乘法群", "22", "1 到 22"],
      ["⟨−1⟩", "2", "{1, 22}"],
      ["⟨2⟩", "11", "2⁰, 2¹, …, 2¹⁰"],
    ],
    cues: [
      { step: 0, text: "p = 2q + 1 为安全素数时，模 p 的完整乘法群有 2q 个元素。" },
      { step: 1, text: "−1 的平方等于 1，所以 {1, −1} 总是这个群里的二阶子群。" },
      { step: 2, text: "在本例中，2¹¹ ≡ 1 (mod 23) 且 2 ≠ 1，故 2 生成 11 阶子群。协议可选定大素数阶子群，并按协议验证收到的公钥。" },
    ],
  }),

  /* ── AA-03 (5 节: 01~05) ── */
  "aa-03:01": makeBipartiteMapScene({
    title: "群同构“保结构翻译”：加法群 (ℤ/4ℤ, +) ≅ 乘法群 (ℤ/5ℤ)×",
    leftTitle: "(ℤ/4ℤ, +)", rightTitle: "((ℤ/5ℤ)×, ·)",
    left: ["0", "1", "2", "3"],
    right: ["1 (2⁰)", "2 (2¹)", "4 (2²)", "3 (2³)"],
    arrows: [[0,0,PALETTE.sun],[1,1,PALETTE.ice],[2,2,PALETTE.green],[3,3,PALETTE.orange]],
    cues: [
      { t: 0, text: "左边做 1 + 2 = 3，右边做 2 × 4 = 8 ≡ 3 (mod 5)——换了马甲，骨架完全相同！" },
    ],
  }),
  "aa-03:02": makeBipartiteMapScene({
    title: "模 4 到模 2 的加法群同态：每个非空原像都是核的陪集",
    leftTitle: "ℤ/4ℤ", rightTitle: "ℤ/2ℤ",
    left: ["0", "1", "2", "3"],
    right: ["0", "1"],
    arrows: [[0,0,PALETTE.orange],[1,1,PALETTE.ice],[2,0,PALETTE.orange],[3,1,PALETTE.ice]],
    cues: [
      { t: 0, text: "令 φ(x) = x mod 2。0 和 2 同时被送到单位元 0，所以核 K = {0, 2}，φ 不是单射。" },
      { t: 4.5, text: "1 的原像是另一个陪集 1 + K = {1, 3}。每个非空原像都与核一样大，这里各有两个元素。" },
    ],
  }),
  "aa-03:03": SCENES_PART2["aa-03"],
  "aa-03:04": makeTableTraceScene({
    title: "投影后的周期",
    header: "模 12 加法群映到模 4 加法群",
    columns: ["原元素", "模 4 的像", "是否为零"],
    rows: [
      ["1", "1", "否"],
      ["2", "2", "否"],
      ["3", "3", "否"],
      ["4", "0", "是"],
    ],
    cues: [
      { step: 0, text: "从 1 的像开始。" },
      { step: 1, text: "加法保留，继续加 1。" },
      { step: 2, text: "取模 4 以后仍有三个非零余数。" },
      { step: 3, text: "第四次回到 0。4 是 12 的因数。" },
    ],
  }),
  "aa-03:05": makeTableTraceScene({
    title: "换代表元时输出会变吗？",
    header: "按模 4 的余数分组",
    columns: ["同一组", "代表元", "像"],
    rows: [
      ["0、4、8", "0 或 4", "0"],
      ["1、5、9", "1 或 9", "1"],
      ["2、6、10", "6 或 10", "2"],
      ["3、7、11", "3 或 7", "3"],
    ],
    cues: [
      { step: 0, text: "核中的元素都映到 0。" },
      { step: 1, text: "换同一组内的代表，结果相同。" },
      { step: 2, text: "不同的组给出不同的像。" },
      { step: 3, text: "每个模 4 余数恰好对应一组。" },
    ],
  }),

  /* ── AA-04 (5 节: 01~05) ── */
  "aa-04:01": makeFlowPipelineScene({
    title: "代数结构升级阶梯：群（1 种运算）→ 环（2 种运算）→ 整环 → 域",
    header: "每加一条公理，代数世界就更规整一分",
    nodes: [
      { top: "群 Group", sub: "仅加法", color: PALETTE.muted },
      { top: "环 Ring", sub: "+ 与 × 与分配律", color: PALETTE.ice },
      { top: "整环 Domain", sub: "无非零零因子", color: PALETTE.green },
      { top: "域 Field", sub: "非零全有逆元 ✓", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "域是四则运算全部畅通无阻的完美结构，AES 与 ZKP 都工作在有限域上。" },
    ],
  }),
  "aa-04:02": makeBipartiteMapScene({
    title: "理想的“吸收性”与商环 R/I：把 m 的所有倍数压扁为 0",
    leftTitle: "环 R = ℤ", rightTitle: "商环 ℤ/mℤ",
    left: ["0, m, 2m", "1, m+1", "2, m+2"],
    right: ["[0]", "[1]", "[2]"],
    arrows: [[0,0,PALETTE.sun],[1,1,PALETTE.ice],[2,2,PALETTE.green]],
    cues: [
      { t: 0, text: "理想 I 像黑洞一样吸收任意 r·a ∈ I，模掉理想就诞生了商环 R/I！" },
    ],
  }),
  "aa-04:03": makeBipartiteMapScene({
    title: "完美对偶：整数环 ℤ 的所有数论工具原封不动搬进多项式环 F[x]",
    leftTitle: "整数环 ℤ", rightTitle: "多项式环 F[x]",
    left: ["绝对值 |a|", "素数 p", "ExGCD", "ℤ/pℤ"],
    right: ["次数 deg(f)", "不可约 p(x)", "多项式 ExGCD", "F[x]/(p(x))"],
    arrows: [[0,0,PALETTE.ice],[1,1,PALETTE.sun],[2,2,PALETTE.green],[3,3,PALETTE.orange]],
    cues: [
      { t: 0, text: "只要看懂这套一一对应，你就同时掌握了整数数论和有限域多项式代数！" },
    ],
  }),
  "aa-04:04": SCENES_PART2["aa-04"],
  "aa-04:05": makeFlowPipelineScene({
    title: "从多项式环到零知识证明（SNARKs）：次数 d 多项式至多有 d 个根",
    header: "Schwartz-Zippel 引理：随机抽一个点就能以极高概率验真！",
    nodes: [
      { top: "两多项式", sub: "P(x) ≠ Q(x)", color: PALETTE.orange },
      { top: "差多项式", sub: "至多 d 个交点", color: PALETTE.ice },
      { top: "大域随机点 r", sub: "r ← 𝔽_p", color: PALETTE.green },
      { top: "撞车率 ≤ d/p", sub: "可忽略! ✓", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "在 256 位素数域上，两个不同低次多项式在随机点撞车的概率小于 2⁻²⁰⁰！" },
    ],
  }),

  /* ── AA-05 (4 节: 01~04) ── */
  "aa-05:01": makeBarCompareScene({
    title: "为什么 AES 选 𝔽₂⁸ 而不用 ℤ/256ℤ？对比可逆非零字节数量",
    header: "255 个非零字节中，能求逆元的数量对比",
    labels: ["ℤ/256ℤ (仅奇数)", "𝔽₂₅₁ (缺5字节)", "𝔽₂⁸ (全员可逆!)"],
    startVals: [0, 0, 0],
    endVals: [128, 250, 255],
    maxVal: 270,
    cues: [
      { t: 0, text: "ℤ/256ℤ 有一半字节（偶数）无逆元；唯有 𝔽₂⁸ 让全部 255 个非零字节人人可逆！" },
    ],
  }),
  "aa-05:02": makeFlowPipelineScene({
    title: "有限域分类定理（Galois）：阶必为素数幂 p^n，且同构唯一",
    header: "存在 𝔽_2, 𝔽_4, 𝔽_8, 𝔽_9, 𝔽_{256}；绝不存在 6 阶或 10 阶域！",
    nodes: [
      { top: "选素数 p", sub: "特征 p", color: PALETTE.ice },
      { top: "选 n 次不可约", sub: "m(x) ∈ 𝔽_p[x]", color: PALETTE.orange },
      { top: "作商环", sub: "𝔽_p[x]/(m(x))", color: PALETTE.green },
      { top: "唯一 𝔽_{p^n}", sub: "乘法群循环 ✓", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "无论选哪个 8 次不可约多项式构造 𝔽₂⁸，得到的有限域在同构意义下完全相同！" },
    ],
  }),
  "aa-05:03": SCENES_PART2["aa-05"],
  "aa-05:04": makeTableTraceScene({
    title: "AES S-Box 逆元验算：在 GF(2⁸) 中 0x53⁻¹ = 0xCA",
    header: "利用乘法群阶 255：a⁻¹ = a²⁵⁴",
    columns: ["步骤", "运算", "十六进制结果", "说明"],
    rows: [
      ["1", "输入字节 a", "0x53", "x⁶+x⁴+x+1"],
      ["2", "算 a^254", "0xCA", "x⁷+x⁶+x³+x"],
      ["3", "gf256_mul(0x53,0xCA)", "0x01 ✓", "互为乘法逆元"],
      ["4", "再过仿射变换", "0xED", "AES S-Box 输出"],
    ],
    cues: [
      { t: 0, text: "利用拉格朗日推论 a²⁵⁵ = 1，直接用 8 次平方乘算出 a²⁵⁴ 即可拿到精确逆元！" },
    ],
  }),

  /* ── AA-06 (4 节: 01~04) ── */
  "aa-06:01": makeTableTraceScene({
    title: "先验证一点在不在曲线上",
    header: "模 97 的曲线 y² = x³ + 2x + 3",
    columns: ["点", "左边余数", "右边余数"],
    rows: [
      ["(3, 6)", "36", "36"],
      ["(6, 12)", "47", "37"],
    ],
    cues: [
      { step: 0, text: "两个余数相同，所以 (3,6) 是曲线上的点。" },
      { step: 1, text: "逐项加倍的坐标不满足方程。需要使用曲线的群运算。" },
    ],
  }),
  "aa-06:02": SCENES_PART2["aa-06"],
  "aa-06:03": makeTableTraceScene({
    title: "从各类横坐标统计曲线点数",
    header: "模 97 的课堂例子",
    columns: ["类别", "计数", "点数贡献"],
    rows: [
      ["非零平方", "48", "96"],
      ["零", "3", "3"],
      ["非平方", "46", "0"],
      ["无穷远点", "1", "1"],
    ],
    cues: [
      { step: 0, text: "每个非零平方对应两个不同的纵坐标。" },
      { step: 1, text: "零只给出一个纵坐标。" },
      { step: 2, text: "46 处没有合适的纵坐标。" },
      { step: 3, text: "另加一个无穷远点，总计 100 个点。" },
    ],
  }),
  "aa-06:04": makeTableTraceScene({
    title: "标量乘法倍点-点加（Double-and-Add）：算 5G（5 = 101₂）",
    header: "曲线 y² = x³ + 2x + 3 (mod 97), G = (3, 6)",
    columns: ["步骤", "二进制位", "当前累加点 R", "倍点 Q"],
    rows: [
      ["0", "初始", "𝒪 (无穷远点)", "G = (3, 6)"],
      ["1", "bit=1 (1)", "G = (3, 6)", "2G = (80, 10)"],
      ["2", "bit=0 (2)", "G = (3, 6)", "4G = (3, 91)"],
      ["3", "bit=1 (4)", "5G = G + 4G ✓", "仅 O(log k) 步"],
    ],
    cues: [
      { t: 0, text: "椭圆曲线的标量乘法 kG 与整数快速模幂完全同构，只需把乘法换成点加！" },
    ],
  }),

  /* ── LA-01 (4 节: 01~04) ── */
  "la-01:01": makeFlowPipelineScene({
    title: "为什么密码学的线性代数住在 𝔽₂ⁿ 和 𝔽_pⁿ 里？",
    header: "标量只要来自任意域 F，全部核心定理无缝迁移！",
    nodes: [
      { top: "比特串", sub: "v ∈ 𝔽₂ⁿ", color: PALETTE.ice },
      { top: "模素数向量", sub: "v ∈ 𝔽_pⁿ", color: PALETTE.green },
      { top: "线性运算", sub: "无浮点误差!", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "计算机里的数据本质是离散比特与模整数，有限域向量空间天然精确无舍入误差。" },
    ],
  }),
  "la-01:02": SCENES_PART2["la-01"],
  "la-01:03": makeTableTraceScene({
    title: "有限域直觉反例：在 𝔽₂² 中，非零向量 (1, 1) 竟然和自己垂直！",
    header: "切勿把实数长度/正交直觉盲目套到有限域上",
    columns: ["空间", "向量 v", "内积 v · v", "结论"],
    rows: [
      ["实数 ℝ²", "(1, 1)", "1² + 1² = 2 > 0", "非零向量长度必 > 0"],
      ["有限域 𝔽₂²", "(1, 1)", "1 + 1 ≡ 0 (mod 2)", "自正交! 无长度概念"],
    ],
    cues: [
      { t: 0, text: "在 𝔽₂² 里 1 + 1 = 0，导致 (1,1)·(1,1) = 0——这就是为何讨论“短向量”必须回到实数欧氏格！" },
    ],
  }),
  "la-01:04": makeFlowPipelineScene({
    title: "有限域向量空间的密码学落地：LFSR、纠错码与 Shamir 秘密共享",
    header: "把秘密藏进 𝔽_pⁿ 的线性子空间里",
    nodes: [
      { top: "LFSR 流密码", sub: "𝔽₂ⁿ 线性转移", color: PALETTE.ice },
      { top: "秘密共享", sub: "拉格朗日插值", color: PALETTE.green },
      { top: "LWE 公钥", sub: "As + e (mod q)", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "从传统流密码到后量子 LWE，核心数据结构都是有限域上的矩阵与向量乘法！" },
    ],
  }),

  /* ── LA-02 (4 节: 01~04) ── */
  "la-02:01": makeTableTraceScene({
    title: "按行与按列计算相同的结果",
    header: "矩阵的列为 (1,2) 和 (3,1)，输入为 (2,1)",
    columns: ["计算方式", "第一项", "第二项"],
    rows: [
      ["按行", "1×2+3×1", "2×2+1×1"],
      ["按列", "2+3", "4+1"],
      ["结果", "5", "5"],
    ],
    cues: [
      { step: 0, text: "每行分别与输入做点乘。" },
      { step: 1, text: "取第一列的两倍，再加第二列。" },
      { step: 2, text: "两种方法都得到 (5,5)。" },
    ],
  }),
  "la-02:02": SCENES_PART2["la-02"],
  "la-02:03": makeTableTraceScene({
    title: "𝔽₁₇ 高斯消元：把浮点除法换成“乘以主元模逆元”",
    header: "求解 2x + 3y ≡ 13,  5x + y ≡ 14 (mod 17)",
    columns: ["步骤", "行变换操作", "第 1 行", "第 2 行"],
    rows: [
      ["0", "初始增广矩阵", "[2, 3 | 13]", "[5, 1 | 14]"],
      ["1", "R1 × 2⁻¹ (×9 mod 17)", "[1, 10 | 15]", "[5, 1 | 14]"],
      ["2", "R2 ← R2 − 5·R1", "[1, 10 | 15]", "[0, 2 | 7]"],
      ["3", "R2 × 9", "[1, 10 | 15]", "[0, 1 | 12]"],
      ["4", "R1 ← R1 − 10·R2", "[1, 0 | 14]", "[0, 1 | 12]"],
    ],
    cues: [
      { step: 0, text: "在模 17 下，2 的逆元是 9。先把第一行主元化为 1，再消去第二行的 x 项。" },
      { step: 3, text: "由 2y ≡ 7 得 y ≡ 7×9 ≡ 12 (mod 17)。现在可以把 y 代回第一行。" },
      { step: 4, text: "回代得 x ≡ 15−10×12 ≡ 14。验算：2×14 + 3×12 ≡ 13，5×14 + 12 ≡ 14 (mod 17)。" },
    ],
  }),
  "la-02:04": makeBarCompareScene({
    title: "秩-零度定理：rank(A) + dim(ker(A)) = n（满秩才可逆！）",
    header: "4×4 矩阵中，秩越低，被压扁进核空间的维度越大",
    labels: ["满秩(可逆)", "秩=3(亏1)", "秩=2(亏2)", "秩=1(亏3)"],
    startVals: [4, 4, 4, 4],
    endVals: [4, 3, 2, 1],
    maxVal: 5,
    cues: [
      { t: 0, text: "一旦 rank(A) < n，核空间维数 > 0，多个不同明文会撞成同一密文，矩阵不可逆！" },
    ],
  }),

  /* ── LA-03 (5 节: 01~05) ── */
  "la-03:01": makeFlowPipelineScene({
    title: "为什么格密码要回到实数空间 ℝⁿ？因为需要度量“向量有多短”",
    header: "内积 ⟨u,v⟩ 定义夹角 · 范数 ||u|| 定义长度",
    nodes: [
      { top: "有限域 𝔽_p", sub: "无长度大小概念", color: PALETTE.muted },
      { top: "欧氏空间 ℝⁿ", sub: "有内积与距离", color: PALETTE.ice },
      { top: "短向量 SVP", sub: "寻找最小 ||v||", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "正是欧氏范数 ||v|| 赋予了“短向量”精确的几何意义！" },
    ],
  }),
  "la-03:02": makeBarCompareScene({
    title: "Cauchy-Schwarz 不等式：|⟨u, v⟩| ≤ ||u||·||v||（夹角决定投影比例）",
    header: "两向量越平行，内积越接近长度乘积；垂直时归零",
    labels: ["0°(平行)", "30°", "60°", "90°(正交)"],
    startVals: [10, 10, 10, 10],
    endVals: [10, 8.66, 5.0, 0.05],
    maxVal: 11,
    cues: [
      { t: 0, text: "夹角从 0° 转到 90° 时，投影长度从最大值平滑衰减到 0！" },
    ],
  }),
  "la-03:03": SCENES_PART2["la-03"],
  "la-03:04": makeTableTraceScene({
    title: "正交化时面积如何保持不变？",
    header: "固定 b₁ = (2, 1)，从 b₂ = (1, 3) 减去 t·b₁",
    columns: ["t", "b₂ − t·b₁", "面积 |det|"],
    rows: [
      ["0", "(1, 3)", "2×3 − 1×1 = 5"],
      ["1/2", "(0, 2.5)", "2×2.5 − 1×0 = 5"],
      ["1", "(−1, 2)", "2×2 − 1×(−1) = 5"],
    ],
    cues: [
      { step: 0, text: "两个基向量的内积是 5，b₁ 的长度平方也是 5。投影系数 μ = 1，所以最终要从 b₂ 减去一个 b₁。" },
      { step: 1, text: "先减去半个 b₁，第二列变成 (0, 2.5)。沿底边方向移动只改变形状，面积仍为 5。" },
      { step: 2, text: "减去整个 b₁ 后，两列 (2, 1) 与 (−1, 2) 垂直，各长 √5。面积为 √5 × √5 = 5。" },
    ],
  }),
  "la-03:05": makeFlowPipelineScene({
    title: "从 Gram-Schmidt 到 LLL 的关键一跃：把实数 μ 四舍五入为整数！",
    header: "实数 μ 会跳出格点；round(μ) 保证永远停留在格内！",
    nodes: [
      { top: "Gram-Schmidt", sub: "μ ∈ ℝ (跳出格!)", color: PALETTE.orange },
      { top: "取最近整数", sub: "⌈μ⌋ ∈ ℤ", color: PALETTE.ice },
      { top: "整数消减", sub: "bᵢ ← bᵢ − ⌈μ⌋bⱼ", color: PALETTE.green },
      { top: "LLL 尺寸归约", sub: "|μ| ≤ 1/2 且在格内 ✓", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "这就是格归约不能直接用 Gram-Schmidt 的全部秘密——必须用整数系数保持在格点阵中！" },
    ],
  }),

  /* ── LA-04 (5 节: 01~05) ── */
  "la-04:01": makeFlowPipelineScene({
    title: "向量空间（连续实数）vs 格（离散整数点阵）",
    header: "把线性组合系数从 ℝ 锁死到 ℤ，连续平面瞬间结晶成规则点阵",
    nodes: [
      { top: "系数 cᵢ ∈ ℝ", sub: "填满整个空间", color: PALETTE.muted },
      { top: "限制 zᵢ ∈ ℤ", sub: "离散结晶", color: PALETTE.ice },
      { top: "格 ℒ(B) = Bℤⁿ", sub: "离散周期点阵 ✓", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "格里任意两个点之间都有最小间距 λ₁ > 0，这让“找最近点/最短向量”成为有意义的难题。" },
    ],
  }),
  "la-04:02": makeBipartiteMapScene({
    title: "幺模变换 B₂ = B₁ U（|det U| = 1）：好基与坏基生成同一个格",
    leftTitle: "好基 B₁", rightTitle: "坏基 B₂ = B₁U",
    left: ["(1, 0)", "(0, 1)", "det = 1"],
    right: ["(3, 1)", "(5, 2)", "det = 1 ✓"],
    arrows: [[0,0,PALETTE.ice],[1,1,PALETTE.orange],[2,2,PALETTE.sun]],
    cues: [
      { t: 0, text: "乘以整数幺模矩阵 U 只把基向量拉长拉斜，格点阵与格行列式 det(ℒ) 完全不变！" },
    ],
  }),
  "la-04:03": SCENES_PART2["la-04"],
  "la-04:04": makeBarCompareScene({
    title: "Minkowski 第一定理上界：λ₁(ℒ) ≤ √n · det(ℒ)^{1/n}",
    header: "随着维度 n 升高，最短向量存在性上界按 √n 缓慢增长",
    labels: ["n=2", "n=4", "n=9", "n=16", "n=25"],
    startVals: [0, 0, 0, 0, 0],
    endVals: [1.41, 2.0, 3.0, 4.0, 5.0],
    maxVal: 6,
    cues: [
      { t: 0, text: "Minkowski 定理保证短向量必然存在，但它是非构造性的——高维下没人知道怎么快速找到它！" },
    ],
  }),
  "la-04:05": makeFlowPipelineScene({
    title: "二维 vs 高维分水岭：高斯归约给精确解，高维 SVP 则是 NP 困难",
    header: "切勿把二维精确归约和高维近似归约混为一谈",
    nodes: [
      { top: "2 维格", sub: "高斯归约 → 精确 λ₁", color: PALETTE.green },
      { top: "高维 n 维格", sub: "精确 SVP 极难", color: PALETTE.orange },
      { top: "退一步求近似", sub: "进入 LA-05 LLL!", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "正是高维精确 SVP 的不可解性，催生了下一讲的 LLL 近似算法与后量子密码！" },
    ],
  }),

  /* ── LA-05 (5 节: 01~05) ── */
  "la-05:01": makeFlowPipelineScene({
    title: "LLL 设计哲学：放弃精确最短，换取多项式时间内的“足够短”向量",
    header: "时间换精度：从指数时间降到多项式时间 O(n^5 log³ B)",
    nodes: [
      { top: "极坏输入基", sub: "超长尖锐向量", color: PALETTE.orange },
      { top: "尺寸归约", sub: "|μᵢ,ⱼ| ≤ 1/2", color: PALETTE.ice },
      { top: "Lovász 交换", sub: "纠正顺序衰减", color: PALETTE.green },
      { top: "短向量 b₁", sub: "≤ 2^{(n-1)/2} λ₁ ✓", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "LLL 只靠“尺寸归约 + 相邻交换”两招循环，就在多项式时间内输出优质归约基！" },
    ],
  }),
  "la-05:02": makeTableTraceScene({
    title: "LLL 尺寸归约：取最近整数后，投影系数落到哪一侧？",
    header: "每行单独演示一个系数，令 r = round(μ)",
    columns: ["原系数 μ", "最近整数 r", "新系数 μ − r"],
    rows: [
      ["4.2", "4", "0.2"],
      ["3.6", "4", "−0.4"],
      ["−2.8", "−3", "0.2"],
      ["5.1", "5", "0.1"],
    ],
    cues: [
      { step: 0, text: "从当前基向量减去 round(μ) 倍的前向量。4.2 的最近整数是 4，剩下 4.2 − 4 = 0.2。" },
      { step: 1, text: "新系数可以为负：3.6 − 4 = −0.4。取最近整数保证 |μ − round(μ)| ≤ 1/2。" },
      { step: 2, text: "负系数同样取最近整数：−2.8 − (−3) = 0.2。Lovász 条件另行检查相邻的正交高度。" },
    ],
  }),
  "la-05:03": makeBarCompareScene({
    title: "LLL 的最坏情况近似保证随维数如何变化？",
    header: "δ = 3/4 时，近似因子上界的 log₂ 等于 (n − 1)/2",
    labels: ["n=10", "n=40", "n=100", "n=512"],
    endVals: [4.5, 19.5, 49.5, 255.5],
    maxVal: 270,
    cues: [
      { step: 0, text: "柱图给出最坏情况上界的以 2 为底的对数。维数 n 每增加 2，上界就翻倍。" },
      { step: 3, text: "例如 512 维整数格的标准基已经归约，首向量长度恰为 λ₁ = 1。具体实例中的实际长度比可以远小于理论上界。" },
    ],
  }),
  "la-05:04": SCENES_PART2["la-05"],
  "la-05:05": makeTableTraceScene({
    title: "用正交基检查体积",
    header: "三根互相垂直的向量，长度为 2、3、5",
    columns: ["取前几根", "操作", "体积"],
    rows: [
      ["一根", "2", "2"],
      ["两根", "2 × 3", "6"],
      ["三根", "2 × 3 × 5", "30"],
    ],
    cues: [
      { step: 0, text: "第一根的长度是 2。" },
      { step: 1, text: "前两根的平行四边形面积为 6。" },
      { step: 2, text: "三根构成的平行六面体体积为 30。" },
    ],
  }),
};
