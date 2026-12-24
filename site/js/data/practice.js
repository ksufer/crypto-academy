/**
 * data/practice.js — 随堂练习、数据处理题和短证明。
 * 说明：
 * - kind: "mcq"（单选）、"input"（SHA-256 哈希校验）、"bezout"（BigInt 实时等式验证任意合法通解）、"proof"（科研短证明 + Rubric 自检）。
 */

import { TRANSFER_CHALLENGES } from "./transfer-practice.js";
import { FOUNDATIONS } from "./foundations-practice.js";
import { FORMAT_TASKS } from "./format-practice.js";

export const CHALLENGES = [
  {
    id: "p-nt1-01",
    lessonId: "nt-01",
    code: "NT01-01",
    kind: "mcq",
    category: "NT-01 概念",
    difficulty: "基础",
    title: "欧几里得引理的严格前提与反例",
    prompt: "已知 6 | (4 × 9)，但 6 ∤ 4 且 6 ∤ 9。这一反例直接说明了欧几里得引理“若 p | ab，则 p | a 或 p | b”必须依赖哪条前提？",
    options: [
      { key: "A", text: "a 和 b 必须互素" },
      { key: "B", text: "p 必须是素数（或至少与其中一个因子互素）" },
      { key: "C", text: "a 必须大于 p 且 b 必须大于 p" },
      { key: "D", text: "p 必须是奇数" },
    ],
    correctKey: "B",
    hints: [
      "把 6 分解成 2 × 3，看看 2 和 3 分别去了哪里。",
      "正是因为 6 是合数，它的因子 2 进了 4、因子 3 进了 9，所以 6 既不整除 4 也不整除 9。",
    ],
    explanation:
      "欧几里得引理要求 p 是素数（更一般地，只需 gcd(p, a) = 1 即可推出 p | b）。合数 6 = 2×3 会被拆散分别整除 4 和 9，导致结论失效。",
  },
  {
    id: "p-m1-06",
    lessonId: "nt-01",
    code: "NT01-02",
    kind: "input",
    category: "NT-01 计算",
    difficulty: "基础",
    title: "带余除法避坑：负数规范取模",
    prompt: "在带余除法定理（要求余数 r 满足 0 ≤ r < m）下，计算 (-1000) mod 97 的值。请直接提交十进制整数。",
    placeholder: "输入 0 到 96 之间的整数",
    answerSha256: "49d180ecf56132819571bf39d9b7b342522a2ac6d23c1418d3338251bfe469c8",
    hints: [
      "先算 1000 = 10×97 + 30，所以 -1000 = (-10)×97 - 30。",
      "把负余数 -30 加上一个 97 即可落回 [0, 96] 区间；在 Python 里可直接跑 (-1000) % 97。",
    ],
    explanation:
      "-1000 = (-11)×97 + 67，满足 0 ≤ 67 < 97，故 (-1000) mod 97 = 67。注意在 JS/C 中直接写 -1000 % 97 会得到 -30，必须再加 97 纠正。",
  },
  {
    id: "p-m1-02",
    lessonId: "nt-01",
    code: "NT01-03",
    kind: "input",
    category: "NT-01 计算",
    difficulty: "基础",
    title: "欧几里得算法热身：计算 GCD",
    prompt: "求两个整数的最大公约数：gcd(66528, 52920)。请直接提交十进制整数结果。",
    placeholder: "输入整数，例如 42",
    answerSha256: "66c03337b22c301d55a339a94165dc09628491c3dfe01a57ef62e3eab452e898",
    hints: [
      "可以使用本课交互式实验台的 ExGCD 模块，或在 Python 中调用 math.gcd(66528, 52920)。",
      "66528 = 1×52920 + 13608；52920 = 3×13608 + 12096；继续辗转相除直到余数为 0。",
    ],
    explanation:
      "辗转相除序列：66528 → 52920 → 13608 → 12096 → 1512 → 0，因此 gcd(66528, 52920) = 1512。",
  },
  {
    id: "p-nt1-02",
    lessonId: "nt-01",
    code: "NT01-04",
    kind: "input",
    category: "NT-01 计算",
    difficulty: "入门",
    title: "算术基本定理推论：快速求最小公倍数 LCM",
    prompt: "利用唯一分解定理的推论 gcd(a, b) · lcm(a, b) = |a · b|，求 lcm(66528, 52920) 的值。请直接提交十进制整数。",
    placeholder: "输入十进制整数",
    answerSha256: "362cb495db196bb6404441e0c23fee916b15d4d48cca5c29ccfb0de5996f7c07",
    hints: [
      "上一题已算出 gcd(66528, 52920) = 1512。",
      "直接计算 (66528 // 1512) * 52920（先除后乘可防大数中间溢出）。",
    ],
    explanation:
      "由算术基本定理推论：lcm(66528, 52920) = 66528 / 1512 × 52920 = 44 × 52920 = 2328480。",
  },
  {
    id: "p-m1-01",
    lessonId: "nt-02",
    code: "NT02-01",
    kind: "mcq",
    category: "NT-02 概念",
    difficulty: "基础",
    title: "模逆元存在的充要条件",
    prompt: "在模 m（m > 1）的剩余类环中，整数 a 存在乘法逆元 a⁻¹ mod m 的充要条件是什么？",
    options: [
      { key: "A", text: "a 必须严格小于 m" },
      { key: "B", text: "m 必须是一个素数" },
      { key: "C", text: "gcd(a, m) = 1（a 与 m 互素）" },
      { key: "D", text: "a 和 m 必须都是奇数" },
    ],
    correctKey: "C",
    hints: [
      "把同余式 a·x ≡ 1 (mod m) 改写成线性丢番图方程 a·x + m·y = 1。",
      "回忆贝祖定理：a·x + m·y 能表示出的最小正整数恰好是 gcd(a, m)。",
    ],
    explanation:
      "a·x ≡ 1 (mod m) 等价于存在整数 y 使 a·x + m·y = 1。由贝祖定理，该方程有整数解当且仅当 gcd(a, m) | 1，即 gcd(a, m) = 1。",
  },
  {
    id: "p-m1-03",
    lessonId: "nt-02",
    code: "NT02-02",
    kind: "bezout",
    category: "NT-02 计算",
    difficulty: "入门",
    title: "贝祖系数求解（任意合法通解均认可）",
    prompt:
      "已知两个素数 p = 26513，q = 32321。请找出任意一对整数 (u, v)，满足贝祖等式 26513·u + 32321·v = gcd(26513, 32321) = 1。\n请按“u, v”格式提交（例如 10245, -8404；提交由丢番图通解平移得到的任意合法解均会实时验证通过）。",
    placeholder: "输入一对整数 u, v（逗号或空格分隔）",
    bezout: { a: "26513", b: "32321", g: "1", stdU: "10245", stdV: "-8404" },
    hints: [
      "用实验台或 ExGCD 对 (26513, 32321) 求解可得标准特解 u₀ = 10245, v₀ = -8404。",
      "你也可以尝试提交平移后的通解 u = 10245 + 32321k, v = -8404 - 26513k（例如取 k = 1 得 42566, -34917），体会“解不唯一但均满足等式”。",
    ],
    explanation:
      "线性丢番图方程 26513·u + 32321·v = 1 有无穷多组整数解：u = 10245 + 32321k，v = -8404 − 26513k (k ∈ ℤ)。本系统直接按等式实时验证，避免“数学条件比判题条件宽”的不严谨出题。",
  },
  {
    id: "p-m1-07",
    lessonId: "nt-02",
    code: "NT02-03",
    kind: "input",
    category: "NT-02 计算",
    difficulty: "入门",
    title: "一般线性同余方程：找出全部多解",
    prompt:
      "求解线性同余方程 14x ≡ 21 (mod 35) 在区间 [0, 34] 内的全部整数解。请将所有解按从小到大排列，用英文逗号分隔（不含空格，例如 1,6,11）。",
    placeholder: "例如 1,6,11",
    answerSha256: "88dd1ad00991ff18e66ee10521577cf23abd34411648d99e0b2122da7e99c873",
    hints: [
      "先算 d = gcd(14, 35) = 7。因为 7 整除 21，所以方程在 [0, 34] 内共有 7 个解。",
      "三项同除以 7 化简为 2x ≡ 3 (mod 5)，求出基础解 x₀ = 4 后，每次加步长 m/d = 5 列出全部 7 个解。",
    ],
    explanation:
      "d = gcd(14, 35) = 7 且 7 | 21。两边与模数同除以 7 得 2x ≡ 3 (mod 5)，由 2⁻¹ mod 5 = 3 得 x₀ = 3×3 mod 5 = 4。加上 k·5 (k=0..6) 得全部 7 个解：4,9,14,19,24,29,34。",
  },
  {
    id: "p-proof-01",
    lessonId: "nt-02",
    code: "PROOF-01",
    kind: "proof",
    category: "科研短证明",
    difficulty: "科研训练",
    title: "独立短证明：模逆元的唯一性与互素条件追踪",
    prompt: String.raw`请合上讲义，在纸上或下方草稿区（支持 Markdown + LaTeX 实时预览）独立写出半页严谨证明，回答以下两问：
(1) 设 $\gcd(a, m) = 1\ (m > 1)$，证明满足 $ax \equiv 1 \pmod m$ 的整数 $x$ 在区间 $[0, m-1]$ 内至多只有一个（唯一性）；
(2) 明确指出你的证明中“哪一步”用到了 $\gcd(a, m) = 1$，并举一个反例说明：如果不要求互素，方程 $ax \equiv b \pmod m$ 在 $[0, m-1]$ 内可能出现多个解。`,
    hints: [
      String.raw`唯一性证明套路：假设存在两个解 $x_1, x_2 \in [0, m-1]$，满足 $ax_1 \equiv 1$ 且 $ax_2 \equiv 1 \pmod m$，两式相减。`,
      String.raw`得到 $m \mid a(x_1 - x_2)$ 后，如何安全地把因子 $a$ 消掉？回想欧几里得引理的互素推广！`,
    ],
    rubric: [
      String.raw`设 $x_1, x_2 \in [0, m-1]$ 均满足 $ax_1 \equiv 1 \pmod m$ 且 $ax_2 \equiv 1 \pmod m$，相减得 $a(x_1 - x_2) \equiv 0 \pmod m$，即 $m \mid a(x_1 - x_2)$。`,
      String.raw`【关键一步】因为 $\gcd(a, m) = 1$（互素条件用在这里！），由贝祖等式 $au + mv = 1$ 两边乘 $(x_1 - x_2)$ 得 $a(x_1 - x_2)u + m(x_1 - x_2)v = x_1 - x_2$，从而推出 $m \mid (x_1 - x_2)$。`,
      String.raw`由 $x_1, x_2 \in [0, m-1]$ 知 $-m < x_1 - x_2 < m$；该开区间内唯一被 $m$ 整除的数是 $0$，故 $x_1 = x_2$，唯一性证毕。`,
      String.raw`【反例】若去掉互素条件，例如 $2x \equiv 4 \pmod 6$（$\gcd(2, 6) = 2 \neq 1$），在 $[0, 5]$ 内有 $x = 2$ 和 $x = 5$ 两个解。`,
    ],
    explanation:
      "在密码学科研中，每读完一条安全证明，都要追问“假设条件（如互素、密钥均匀性、独立性）具体用在了证明的哪一行”。这是从会做题跨向写论文的第一步。",
  },
  ...FOUNDATIONS,
  ...TRANSFER_CHALLENGES,
  ...FORMAT_TASKS,
];
