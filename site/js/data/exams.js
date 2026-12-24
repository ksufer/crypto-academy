/**
 * data/exams.js — 阶段考试与随堂测验卷库
 */

import { MODULE_EXAMS } from "./module-exams.js";

export const EXAMS = [
  {
    id: "exam-m1-01",
    code: "EXAM-NT-01",
    lessonIds: ["nt-01", "nt-02"],
    title: "初等数论阶段测验（NT-01 & NT-02：整除、GCD、贝祖与模逆元）",
    description: "用前两讲学到的除法、最大公约数和贝祖等式，判断逆元是否存在并数出同余方程的解。",
    durationMinutes: 15,
    passScore: 80,
    questions: [
      {
        id: "q1",
        lessonId: "nt-01",
        kind: "mcq",
        points: 20,
        prompt: String.raw`按照数学带余除法规范（余数 $r$ 满足 $0 \le r < m$），$-17 \bmod 5$ 的值是多少？`,
        options: [
          { key: "A", text: "$-2$" },
          { key: "B", text: "$2$" },
          { key: "C", text: "$3$" },
          { key: "D", text: "$4$" },
        ],
        correctKey: "C",
        explanation: String.raw`$-17 = (-4) \times 5 + 3$，满足 $0 \le 3 < 5$，因此数学模运算结果为 $3$。`,
      },
      {
        id: "q2",
        lessonId: "nt-01",
        kind: "mcq",
        points: 20,
        prompt: "欧几里得算法能够在毫秒级处理 2048 位大整数，其核心递推不变式是？",
        options: [
          { key: "A", text: String.raw`$\gcd(a, b) = \gcd(a - b, a + b)$` },
          { key: "B", text: String.raw`$\gcd(a, b) = \gcd(b, a \bmod b)$` },
          { key: "C", text: String.raw`$\gcd(a, b) = \gcd(a / 2, b / 2)$` },
          { key: "D", text: String.raw`$\gcd(a, b) = a \cdot b \bmod (a + b)$` },
        ],
        correctKey: "B",
        explanation: String.raw`由带余除法 $a = qb + r$ 可知 $(a, b)$ 与 $(b, r)$ 拥有完全相同的公约数集合，故 $\gcd(a, b) = \gcd(b, a \bmod b)$。`,
      },
      {
        id: "q3",
        lessonId: "nt-02",
        kind: "mcq",
        points: 20,
        prompt: String.raw`若 $\gcd(a, m) = 3\ (m > 3)$，则线性同余方程 $ax \equiv 1 \pmod m$ 在 $[0, m-1]$ 内解的个数为？`,
        options: [
          { key: "A", text: "0 个（无解）" },
          { key: "B", text: "1 个" },
          { key: "C", text: "3 个" },
          { key: "D", text: "无穷多个" },
        ],
        correctKey: "A",
        explanation: String.raw`$ax + my$ 的值恒为 $\gcd(a, m) = 3$ 的倍数，不可能等于 $1$，因此方程无解（模逆元不存在）。`,
      },
      {
        id: "q4",
        lessonId: "nt-02",
        kind: "input",
        points: 20,
        prompt: String.raw`求 $19^{-1} \bmod 101$ 的最小正整数值。`,
        placeholder: "输入整数",
        answerSha256: "b17ef6d19c7a5b1ee83b907c595526dcb1eb06db8227d650d5dda0a9f4ce8cd9",
        explanation: String.raw`$19 \times 16 = 304 = 3 \times 101 + 1 \equiv 1 \pmod{101}$，因此 $19^{-1} \bmod 101 = 16$。`,
      },
      {
        id: "q5",
        lessonId: "nt-02",
        kind: "input",
        points: 20,
        prompt: String.raw`$12x\equiv6\pmod{18}$ 在 $0\le x<18$ 内有多少个整数解？`,
        placeholder: "输入解的个数",
        answerSha256: "e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683",
        explanation: String.raw`最大公约数是 6，能整除右端。三项同除以 6，得到 $2x\equiv1\pmod3$。所以 $x$ 除以 3 余 2，共有 2、5、8、11、14、17 六个解。`,
      },
    ],
  },
  ...MODULE_EXAMS,
  {
    id: "exam-qd",
    code: "EXAM-QD",
    lessonIds: ["qd-01", "qd-02", "qd-03", "qd-04"],
    title: "量子密钥速学自测",
    description: "用五个新场景检查测量、抽样、密钥账本、吞吐量和设备假设。每题 20 分，答对四题及格。",
    durationMinutes: 5,
    passScore: 80,
    questions: [
      {
        id: "qd-measure", lessonId: "qd-01", kind: "mcq", points: 20,
        prompt: "甲制备减态。若乙用 X 基，读出 1 的概率是多少？若另取一份相同制备改用 Z 基，读出 1 的概率又是多少？",
        options: [{ key: "A", text: "1 和 1" }, { key: "B", text: "1 和 1/2" }, { key: "C", text: "1/2 和 0" }],
        correctKey: "B", explanation: "减态是 X 基中代表 1 的态。投影到 Z 基的任一态，振幅模平方均为 1/2。",
      },
      {
        id: "qd-sample", lessonId: "qd-02", kind: "mcq", points: 20,
        prompt: "120 个同基位置中随机公开检查 24 个，发现 2 处不符。可以直接写入实验记录的结论是哪一个？",
        options: [{ key: "A", text: "剩余 96 位里恰有 8 个错误。" }, { key: "B", text: "样本误码率为 2/120，剩余串可以直接使用。" }, { key: "C", text: "样本误码率为 2/24，剩余 96 位的误差还要估计。" }],
        correctKey: "C", explanation: "分母是实际做了比对的 24 位。公开过的位置应删去；有限抽样必须留出统计余量。",
      },
      {
        id: "qd-ledger", lessonId: "qd-02", kind: "mcq", points: 20,
        prompt: "熵下界为 500 位，尚未扣任何后续泄漏。纠错和验证共占 80 位，提取余量为 60 位，经典认证另耗旧密钥 24 位。净增多少位？",
        options: [{ key: "A", text: "336" }, { key: "B", text: "360" }, { key: "C", text: "416" }],
        correctKey: "A", explanation: "最终输出为 500−80−60=360 位。净增长还要扣除 24 位认证支出，得到 336 位。",
      },
      {
        id: "qd-units", lessonId: "qd-03", kind: "mcq", points: 20,
        prompt: "双方独立公平选基，只用 Z/Z 成钥，每秒共探测 800 次。假定每成钥位提取 0.3 位，暂不计中止和有限长度，渐近输出约多少位/秒？",
        options: [{ key: "A", text: "240" }, { key: "B", text: "120" }, { key: "C", text: "60" }],
        correctKey: "C", explanation: "800 是探测数。双方同选 Z 的概率为 1/4，每秒约 200 个成钥位，再乘 0.3 得 60 位/秒。",
      },
      {
        id: "qd-trust", lessonId: "qd-04", kind: "mcq", points: 20,
        prompt: "机房计划把 MDI-QKD 的中间测量交给第三方。评估方案时，哪个判断成立？",
        options: [{ key: "A", text: "只要中间站不可信，就不能证明保密性。" }, { key: "B", text: "可允许中间测量不可信，仍需核实发送端制备和经典通道认证，并评估中止造成的产量损失。" }, { key: "C", text: "中间站发来成功公告就能替代双方的身份认证。" }],
        correctKey: "B", explanation: "MDI 改变的是测量端的信任要求。端点假设、认证和可用性仍各自需要核查。",
      },
    ],
  },
];
