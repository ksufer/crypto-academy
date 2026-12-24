/**
 * anim-sections-3b.js — RS-01..03 与 PK-01..03 全部 30 个小节的一对一 3B1B 动画配置
 */

import { PALETTE } from "./anim-engine.js";
import { SCENES_PART3 } from "./anim-scenes-part3.js";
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

export const SECTION_SCENES_3B = {
  /* ── RS-01: Schnorr 交互式身份证明与零知识 (5 节: 01~05) ── */
  "rs-01:01": makeClockRingScene({
    title: "陈述与见证：模 23 子群里公开 y = 2⁴ mod 23 = 16，私藏指数 w = 4",
    header: "G = ⟨2⟩ (mod 23, 阶 q = 11)：指数按模 11 算，群元素按模 23 算",
    mod: 23,
    highlight: [1, 2, 4, 8, 16],
    edges: [
      { from: 1, to: 2, color: PALETTE.ice },
      { from: 2, to: 4, color: PALETTE.ice },
      { from: 4, to: 8, color: PALETTE.green },
      { from: 8, to: 16, color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "从 1 出发连乘 4 次底数 g = 2：1 → 2 → 4 → 8 → 16 (mod 23)。" },
      { t: 5.0, text: "验证者只拿到公开题面 y = 16；证明者藏着见证 w = 4，要在不泄密的前提下答对随机盘问。" },
    ],
  }),
  "rs-01:02": SCENES_PART3["rs-01"],
  "rs-01:03": makeTableTraceScene({
    title: "谁在什么时候决定消息？",
    header: "按诚实交互的顺序核对记录",
    columns: ["顺序", "发出者", "动作"],
    rows: [
      ["第一步", "证明方", "先交首消息"],
      ["第二步", "验证方", "独立抽取挑战"],
      ["第三步", "证明方", "给出响应"],
    ],
    cues: [
      { step: 0, text: "首消息先于挑战确定。" },
      { step: 1, text: "挑战从协议指定的集合中均匀抽取。" },
      { step: 2, text: "验证者依据公开等式做出决定。" },
    ],
  }),
  "rs-01:04": makeTableTraceScene({
    title: "同一份记录 (13, 3, 8)：分别数条件概率和联合概率",
    header: "q = 11，w = 4。每一对 (c, z) 都唯一确定 a。",
    columns: ["抽样方式", "命中条件", "真实与模拟"],
    rows: [
      ["已知 c = 3", "z = 8；此时 a = 13", "1/11"],
      ["c 也要抽取", "先 c = 3，再 z = 8", "1/11 × 1/11 = 1/121"],
    ],
    cues: [
      { step: 0, text: "固定 c = 3，只数这一列的 11 个回答。真实对话中 z = r + 1，r = 7 时得到 8；模拟器直接抽中 8。条件概率都是 1/11。" },
      { step: 1, text: "从整次会话开始数，还要抽中 c = 3。11 列各有 11 个回答，指定合法记录的联合概率为 1/121；a 由 c、z 决定，无须再抽。" },
    ],
  }),
  "rs-01:05": makeTableTraceScene({
    title: "Fiat–Shamir 转换：把验证者现场抛挑战，换成公开哈希重算挑战",
    header: "使用同一套编码，按所选协议与模型分析哈希挑战",
    columns: ["对比环节", "交互式 Schnorr", "Fiat–Shamir 非交互"],
    rows: [
      ["挑战 c 来源", "验证者收到 a 后现场抽样", "c = H(协议标识, 群参数, y, a, 上下文)"],
      ["通信消息", "三条消息：a → c → z", "单条记录：直接给出 (a, z)"],
      ["验证者动作", "发 c、收 z、验 gᶻ = a·yᶜ", "按约定编码重算 c、验 gᶻ = a·yᶜ"],
      ["零知识证明", "模拟器自由先挑 c", "常见证明在随机预言机中编程"],
    ],
    cues: [
      { step: 0, text: "Fiat–Shamir 用公开哈希替代现场抽样，协议标识、题面和首消息必须按统一规则编码。" },
      { step: 2, text: "验证者拿到整份记录后，先重算挑战 c，再单独验算群等式 gᶻ = a·yᶜ。" },
      { step: 3, text: "由于模拟器不能再随意挑 c，原分布证明不能照抄，常见论证改在随机预言机模型中分析。" },
    ],
  }),

  /* ── RS-02: 算术化、R1CS 与多项式承诺 (5 节: 01~05) ── */
  "rs-02:01": makeFlowPipelineScene({
    title: "有限域关系：在 𝔽₁₇ 上从秘密 x = 3 一路算到公开输出 y = x³ + x + 5 = 1",
    header: "贯穿例 (𝔽₁₇)：秘密见证 x = 3 → 公开陈述 y = 1",
    nodes: [
      { top: "秘密 x = 3", sub: "证明者私有", color: PALETTE.orange },
      { top: "u = x² = 9", sub: "第 1 次乘法", color: PALETTE.ice },
      { top: "v = u·x = 10", sub: "27 mod 17 = 10", color: PALETTE.green },
      { top: "y = v+x+5 = 1", sub: "18 mod 17 = 1 (公开)", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "在有限域 𝔽₁₇ 上取秘密输入 x = 3：先算平方 u = 9，再算立方 v = 27 ≡ 10 (mod 17)。" },
      { t: 4.8, text: "最后加上 x 和常数 5 得 18 ≡ 1 (mod 17)。算术化就是把这条计算拆成可逐条核对的代数等式。" },
    ],
  }),
  "rs-02:02": makeTableTraceScene({
    title: "R1CS 逐行约束：用赋值向量 z = (1, y, x, u, v) 统一写成 (A·z)(B·z) = C·z",
    header: "贯穿例 z = (1, 1, 3, 9, 10) ∈ 𝔽₁₇⁵，把常数 1 放首位方便表达 +5",
    columns: ["行号", "约束等式", "左×右 (mod 17)", "输出 C·z", "残差"],
    rows: [
      ["第 1 行", "x · x = u", "3 × 3 = 9", "9", "0 ✓"],
      ["第 2 行", "u · x = v", "9 × 3 = 27 ≡ 10", "10", "0 ✓"],
      ["第 3 行", "1·(v+x+5) = y", "1 × 18 ≡ 1", "1", "0 ✓"],
      ["第 3 行系数", "A=(1,0,0,0,0)", "B=(5,0,1,0,1)", "C=(0,1,0,0,0)", "统一模板 ✓"],
    ],
    cues: [
      { step: 0, text: "每行只做一次乘法：第 1 行算 u = x²，第 2 行复用导线 u 算 v = u·x。" },
      { step: 2, text: "第 3 行本来只有加法，左边补乘常数 1，就把三条约束统成了同一套点积模板。" },
      { step: 3, text: "因为向量第 1 格固定放常数 1，+5 就能直接写进 B = (5, 0, 1, 0, 1) 的首位权重里。" },
    ],
  }),
  "rs-02:03": SCENES_PART3["rs-02"],
  "rs-02:04": makeBarCompareScene({
    title: "绑定与低次检验：一次式 f(X) = 2X + 1 在 0,1,2,3 处评估表 (1,3,5,7) 遭篡改",
    header: "表在 4 个点求值。若只改末项，与原一次式相差 1 格。",
    labels: ["f(0)", "f(1)", "f(2)", "点 3 的表值"],
    startVals: [1, 3, 5, 7],
    changeAt: 4.8,
    endVals: [1, 3, 5, 8],
    maxVal: 10,
    formatValue: (v) => Math.round(v).toString(),
    cues: [
      { t: 0, text: "在 𝔽₁₇ 上，一次多项式 f(X) = 2X + 1 的评估表是 (1, 3, 5, 7)，前两格已把直线定死。" },
      { t: 4.8, text: "把末项改为 8，表就有 1/4 的位置偏离原一次式。绑定限制事后改表；FRI 检验的是与低次评估表的接近程度。" },
    ],
  }),
  "rs-02:05": makeTableTraceScene({
    title: "关系规格自查：题目改成 y = x³ + x + 6 后，固定中间值核对三行残差",
    header: "固定 x = 3、u = 9、v = 10。末行残差为 v+x+k−y (mod 17)。",
    columns: ["常数 k", "输出 y", "x²−u", "ux−v", "v+x+k−y"],
    rows: [
      ["5（原题）", "1", "0", "0", "0"],
      ["6（新题）", "2", "0", "0", "0"],
      ["6（新题）", "1", "0", "0", "1"],
    ],
    cues: [
      { step: 0, text: "常数项只出现在最后一行，前两行的平方和立方约束完全不受影响。" },
      { step: 1, text: "把 +5 改成 +6 后，正确公开输出变为 y = 10 + 3 + 6 ≡ 2 (mod 17)，三行残差全为 0。" },
      { step: 2, text: "如果忘了改 y 仍填 1，三行残差立刻变成 (0, 0, 1)，一眼定位出问题在第 3 行。" },
    ],
  }),

  /* ── RS-03: Bellare–Rogaway PRP/PRF 切换引理复现 (5 节: 01~05) ── */
  "rs-03:01": makeBipartiteMapScene({
    title: "两张理想表：随机函数 RF 可以重复使用输出，随机置换 RP 每个输出只用一次",
    header: "图为 RF 的一条记录：3 个互异输入中有 2 个输出相同。",
    leftTitle: "3 次互异输入",
    rightTitle: "输出集合 {0,1,2,3}",
    left: ["输入 x₁ = 0", "输入 x₂ = 1", "输入 x₃ = 2"],
    right: ["输出 0", "输出 1", "输出 2", "输出 3"],
    arrows: [
      [0, 0, PALETTE.ice],
      [1, 2, PALETTE.green],
      [2, 2, PALETTE.orange],
    ],
    cues: [
      { t: 0, text: "把论文里的 oracle 看成一张只允许正向查格子的表：随机函数抽完放回，两个输入可能撞到同一输出。" },
      { t: 4.5, text: "图里的两条箭头落在同一格；这样的记录在随机置换里不会出现。置换无放回抽样，三个不同输入的输出必然各不相同，因此事件 E 在置换游戏里概率恒为 1。" },
    ],
  }),
  "rs-03:02": makeFlowPipelineScene({
    title: "耦合游戏与 identical-until-bad：共用同一份随机源，撞车前两游戏完全同步",
    header: "N = 4 验证边缘分布：未用值被置换选中的概率 = 1/4 + (1/4)(1/3) = 1/3",
    nodes: [
      { top: "1. 均匀抽样 y", sub: "两游戏共用随机源", color: PALETTE.ice },
      { top: "2. y 未用过?", sub: "两游戏同步采用 y", color: PALETTE.green },
      { top: "3. 撞旧值 → bad", sub: "RF 保留 / RP 重抽", color: PALETTE.orange },
      { top: "4. 边缘分布校验", sub: "1/4+(1/4)(1/3)=1/3", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "两个游戏共用同一份随机源：只要抽到的输出还没用过，两边记录一字不差地同步前进。" },
      { t: 4.8, text: "首次撞上旧值才触发 bad 分道扬镳，且重抽后剩余 3 个值概率各为 1/3，于是概率差 ≤ Pr[bad]。" },
    ],
  }),
  "rs-03:03": SCENES_PART3["rs-03"],
  "rs-03:04": makeTableTraceScene({
    title: "小规模穷举实验：固定输入 0, 1, 2，精确分数算得概率差 5/8",
    header: "固定三个互异输入，分别计算两个世界中事件 E 的概率。",
    columns: ["枚举范围", "满足 E", "总数", "Pr[E]"],
    rows: [
      ["随机函数 RF", "24", "64", "24/64 = 3/8"],
      ["随机置换 RP", "24", "24", "24/24 = 1"],
      ["两种概率之差", "—", "—", "1 − 3/8 = 5/8"],
    ],
    cues: [
      { step: 0, text: "函数侧穷举全部 4³ = 64 条三元组，其中 24 条三项互异，无碰撞概率正好是 3/8。" },
      { step: 1, text: "置换侧全部 24 条无放回三元组都互不相同，概率为 1；未查的第 4 格补法数恒定，刚好约掉。" },
      { step: 2, text: "两相减得到精确概率差 5/8；小实例验证贴紧了精确界，一般规模仍靠概率证明担保。" },
    ],
  }),
  "rs-03:05": makeBarCompareScene({
    title: "复现报告数据核对：N = 4 下 q = 1, 2, 3 的精确差与联合界，及重复查询变式 0, 0, 1",
    header: "q = 1,2,3 精确差 0, 1/4, 5/8 vs 联合界 0, 1/4, 3/4；变式 0,0,1 差值 1/4",
    labels: ["q=1 精确", "q=2 精确", "q=3 精确", "q=3 联合界", "变式 0,0,1"],
    endVals: [0, 0.25, 0.625, 0.75, 0.25],
    maxVal: 1.0,
    formatValue: (v) => v.toFixed(3),
    cues: [
      { t: 0, text: "在 N = 4 上，q = 1, 2, 3 时精确概率差依次是 0、0.25、0.625，联合界依次是 0、0.25、0.75。" },
      { t: 4.8, text: "变式查询 0, 0, 1 实际只有 2 个互异输入，输出形如 (U, U, V)，函数侧碰撞 4/16 = 0.25，置换侧为 0。" },
    ],
  }),

  /* ── PK-01: ElGamal 公钥加密与 DDH 归约 (5 节: 01~05) ── */
  "pk-01:01": makeTableTraceScene({
    title: "概率加密手算：同一消息 m = 9 换两次随机数 r = 4, 5，得到两份截然不同的密文",
    header: "模 23 子群 (g = 2, q = 11)，私钥 x = 3，公钥 X = 2³ = 8，明文 m = 9",
    columns: ["随机数 r", "公开前半 U = gʳ", "本地掩码 Xʳ", "公开密文 (U, mXʳ)"],
    rows: [
      ["r = 4", "2⁴ ≡ 16", "8⁴ ≡ 2", "(16, 18)"],
      ["r = 5", "2⁵ ≡ 9", "8⁵ ≡ 16", "(9, 6)"],
      ["规律总结", "换一次新 r", "换一层新掩码", "r 与 Xʳ 绝不上线 ✓"],
    ],
    cues: [
      { step: 0, text: "取 r = 4 时，U = 16，掩码 X⁴ = 8⁴ ≡ 2 (mod 23)，明文 9 乘掩码得密文 (16, 18)。" },
      { step: 1, text: "同一条明文 m = 9 换成 r = 5，掩码变成 16，密文变为 (9, 6)。这两次算术展示了加密随机数对密文的影响。" },
      { step: 2, text: "发送方保留随机数 r，线上传 (U, V)。掩码本身无需传输，收件人稍后会用私钥算出同一值。" },
    ],
  }),
  "pk-01:02": makeFlowPipelineScene({
    title: "解密正确性手算：收到密文 (16, 18)，用私钥 x = 3 算回掩码并求逆还原 m = 9",
    header: "Uˣ = (gʳ)ˣ = gˣʳ = Xʳ：两次幂的指数相乘，xr = rx",
    nodes: [
      { top: "收到密文 (16, 18)", sub: "U = 16, V = 18", color: PALETTE.ice },
      { top: "算回掩码 Uˣ", sub: "16³ mod 23 = 2", color: PALETTE.green },
      { top: "求掩码逆元", sub: "2⁻¹ mod 23 = 12", color: PALETTE.orange },
      { top: "剥离掩码还原 m", sub: "18×12 mod 23 = 9", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "收件人不知道随机数 r，但手里有私钥 x = 3，直接算 Uˣ = 16³ ≡ 2 (mod 23)，刚好等于发送方的掩码 Xʳ。" },
      { t: 4.8, text: "在模 23 乘法群里 2 的逆元是 12，把 V = 18 乘上 12 模 23 刚好还原出明文 9。" },
    ],
  }),
  "pk-01:03": makeFlowPipelineScene({
    title: "IND-CPA 安全游戏与 DDH 假设：衡量攻击者把胜率推离 1/2 多远",
    header: "DDH 区分 (g, gᵃ, gᵗ, gᵃᵗ) 与 (g, gᵃ, gᵗ, gᶻ)；优势 = |Pr[b' = b] − 1/2|",
    nodes: [
      { top: "1. 发公钥 X = gᵃ", sub: "不提供解密接口", color: PALETTE.ice },
      { top: "2. A 挑 m₀, m₁", sub: "两条合法群元素", color: PALETTE.green },
      { top: "3. 抛币 b 加密", sub: "回传 (gᵗ, m_b·gᵃᵗ)", color: PALETTE.orange },
      { top: "4. 猜 b' 计优势", sub: "|Pr[b'=b] − 1/2|", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "IND-CPA 让攻击者自己挑两条消息 m₀, m₁，挑战者抛公平硬币 b 加密其中一条发回。" },
      { t: 4.8, text: "瞎猜也能拿 1/2 胜率，所以看的是偏离 1/2 的优势；后面会靠 DDH 假设证明这个优势微乎其微。" },
    ],
  }),
  "pk-01:04": SCENES_PART3["pk-01"],
  "pk-01:05": makeTableTraceScene({
    title: "真实掩码和独立随机掩码各有怎样的分布",
    header: "q = 11，a、t、z 各自独立均匀取 0 到 10。",
    columns: ["观察什么", "真实 T = gᵃᵗ", "随机 T = gᶻ"],
    rows: [
      ["T 为单位元", "21/121", "11/121"],
      ["T 为指定非单位元", "10/121", "11/121"],
      ["固定 X、U", "T 已由 X、U 确定", "T 仍独立均匀"],
      ["挑战 (U, m_b·T)", "由 DDH 假设联系右列", "猜中率 = 1/2"],
    ],
    cues: [
      { step: 0, text: "共有 121 对 (a,t)。使 at = 0 的有 a = 0 的 11 对和 t = 0 的 11 对，减去重复的 (0,0)，共 21 对。随机分支每个群元素等可能。" },
      { step: 1, text: "对于指定非零乘积 k，每个非零 a 只配一个 t = k/a，共 10 对。所以真实分支的每个非单位元各占 10/121。" },
      { step: 2, text: "给定 X = gᵃ、U = gᵗ，真实掩码在数学上已经确定。随机分支的 z 独立于这两个量，给定它们后 T 仍均匀。" },
      { step: 3, text: "随机分支中，乘上 m_b 的运算是双射，故猜中率为 1/2。由 DDH 约束的是两个联合分布对高效算法的可区分程度。" },
    ],
  }),

  /* ── PK-02: 数字签名、Schnorr 签名与 EUF-CMA (5 节: 01~05) ── */
  "pk-02:01": makeTableTraceScene({
    title: "三人核验公告：为什么共享 MAC 密钥解决不了转发后的来源指认",
    header: "甲发成绩单、乙转给丙：只有把“签发权”与“验真权”拆到两把钥匙，丙才能指认甲",
    columns: ["所持材料", "能否签发新消息", "能否验证公告", "丙能否确认来自甲"],
    rows: [
      ["共享 MAC 密钥", "甲、乙、丙都能算", "能", "不能（乙也能自己算）"],
      ["签名私钥 sk", "甲用私钥签发", "可配公钥验证", "签发权锁在甲手里"],
      ["真实公钥 vk", "无签发接口", "任何人都能独立验", "能独立核验 ✓"],
    ],
    cues: [
      { step: 0, text: "用共享 MAC 密钥时，乙手里也有同一把钥匙，自己就能造出有效认证码，丙分不清是甲还是乙发的。" },
      { step: 1, text: "数字签名只给甲签发私钥，验证公钥可以公开分发。" },
      { step: 2, text: "乙和丙只拿甲的真实公钥 vk，就能各自独立验真，在满足 EUF-CMA 的方案中，高效算法伪造新文件签名的概率可忽略。" },
    ],
  }),
  "pk-02:02": makeFlowPipelineScene({
    title: "Schnorr 签名三算法与公开等式：把秘密算式 s = r + cx 搬到指数上核对",
    header: "gˢ = g^(r+cx) = gʳ·(gˣ)ᶜ = R·Xᶜ：验证者全程只用公开量",
    nodes: [
      { top: "KeyGen", sub: "私钥 x, 公钥 X = gˣ", color: PALETTE.ice },
      { top: "Sign: 承诺与哈希", sub: "R=gʳ, c=H(…,R,m)", color: PALETTE.green },
      { top: "Sign: 算回答 s", sub: "s = r + cx mod q", color: PALETTE.orange },
      { top: "Verify: 公开验签", sub: "重算 c, 查 gˢ ≟ R·Xᶜ", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "签名者先算承诺 R = gʳ，把协议参数、公钥、R 和消息规范编码后哈希得 c，再算 s = r + cx mod q。" },
      { t: 4.8, text: "验证者看不到 x，只要把 s = r + cx 搬到 g 的指数上，指数加法变成群乘法，就得到公开等式 gˢ = R·Xᶜ。" },
    ],
  }),
  "pk-02:03": SCENES_PART3["pk-02"],
  "pk-02:04": makeTableTraceScene({
    title: "EUF-CMA 裁判演练：查询集 Q = {m₁, m₂}，谁交的卷才算真正攻破？",
    header: "胜利条件：Verify(vk, m*, σ*) = 1 且 m* ∉ Q（两条必须同时成立）",
    columns: ["交卷人", "提交内容", "验签通过?", "新消息 m*∉Q?", "裁判判定"],
    rows: [
      ["甲", "m₂ + 有效签名", "是 ✓", "否 ✗ (在 Q 内)", "不算赢（已查询）"],
      ["乙", "全新 m₃ + 无效签名", "否 ✗", "是 ✓", "不算赢（验签失败）"],
      ["丙", "全新 m₄ + 有效签名", "是 ✓", "是 ✓", "仅丙获胜 ✓"],
    ],
    cues: [
      { step: 0, text: "甲拿回已经问过的 m₂，哪怕签名完全有效，也不满足新消息条件；签名本身是否与历史签名相同不影响判定。" },
      { step: 1, text: "乙虽然换了全新消息 m₃，但签名字节通不过公钥核验，同样不算赢。" },
      { step: 2, text: "只有丙同时满足“没问过的新消息 m₄”和“原公钥验签通过”，才算在 EUF-CMA 游戏里获胜。" },
    ],
  }),
  "pk-02:05": makeFlowPipelineScene({
    title: "分层表述三类结论：别拿正确性等式 gˢ = R·Xᶜ 冒充 EUF-CMA 安全证明",
    header: "补上主语一眼分清：诚实运行 vs 第三方验签 vs 任意高效攻击者",
    nodes: [
      { top: "1. 正确性", sub: "主语: 诚实运行 / 代入 gˢ=RXᶜ", color: PALETTE.ice },
      { top: "2. 公开可验证", sub: "主语: 第三方 / 仅凭公钥重算 c", color: PALETTE.green },
      { top: "3. EUF-CMA 安全", sub: "高效攻击者 / 可忽略胜率", color: PALETTE.orange },
      { top: "4. 完整归约", sub: "须定散列模型 + 群困难假设", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "代入 gˢ = R·Xᶜ 只能证“诚实运行一定通过”（正确性），主语不是可以自由出招的攻击者。" },
      { t: 4.8, text: "要宣称满足 EUF-CMA，必须选定散列模型与困难假设，给出归约来回答自适应查询并约束伪造胜率。" },
    ],
  }),

  /* ── PK-03: HPKE 混合公钥加密 RFC 9180 (5 节: 01~05) ── */
  "pk-03:01": makeFlowPipelineScene({
    title: "HPKE 三层分工：KEM 建共享秘密、KDF 派生密钥材料、AEAD 密封字节串",
    header: "传输 enc 和密文；应用另约定 AAD 随包发送或由两端重建。",
    nodes: [
      { top: "1. KEM 封装", sub: "pkR → enc(上线) + S(本地)", color: PALETTE.ice },
      { top: "2. KDF 日程", sub: "(S, info) → K, N₀ (本地)", color: PALETTE.green },
      { top: "3. AEAD 密封", sub: "(K, N, aad, 正文) → ct", color: PALETTE.orange },
      { top: "工程好处", sub: "恢复原始字节串和长度", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "只按整数编码会丢掉前导零。HPKE 把字节串正文交给 AEAD，在所选算法的长度限制内密封。" },
      { t: 4.8, text: "KEM 只负责在两端建立短小的共享秘密 S，KDF 绑定 info 派生 (K, N₀)，共享秘密和密钥都无需发送；接收端还要拿到或重建同一份 AAD 才能打开密文。" },
    ],
  }),
  "pk-03:02": SCENES_PART3["pk-03"],
  "pk-03:03": makeTableTraceScene({
    title: "RFC 9180 附录 A.1.1 向量核对：Nᵢ = N₀ ⊕ I2OSP(i, Nₙ) 与 16 字节认证标签",
    header: "基础 N₀ 末两字节 4b7d；明文 29 字节、AAD 7 字节 → 密文 45 字节 (多 16 字节标签)",
    columns: ["序号 i", "I2OSP 末2字节", "4b7d 异或结果", "核对要点"],
    rows: [
      ["i = 0", "0000", "4b7d", "首条记录直接用基础 N₀"],
      ["i = 1", "0001", "4b7c", "末比特翻转，序号不同绝不撞车"],
      ["i = 256", "0100", "4a7d", "变化落在倒数第 2 字节（大端序）"],
      ["向量长度", "明文29 / AAD 7", "密文 45 字节", "45 − 29 = 16 字节 AEAD 标签 ✓"],
    ],
    cues: [
      { step: 0, text: "基础 nonce N₀ 末两字节是 4b7d；序号 0 异或 0000 保持 4b7d，序号 1 异或 0001 翻成 4b7c。" },
      { step: 2, text: "序号 256 的定宽大端编码末两字节是 0100，异或后变 4a7d，刚好检查字节序有没有写反。" },
      { step: 3, text: "核对字节数：明文 29 字节、AAD 7 字节、密文 45 字节，多出的 16 字节正是 AEAD 认证标签。" },
    ],
  }),
  "pk-03:04": makeTableTraceScene({
    title: "有效密文说明了谁的身份：AAD 里写“来自乙”为什么乙和丙都能通过？",
    header: "乙、丙都可以为甲建立 Base 上下文。认证记录和确认乙的身份要分开。",
    columns: ["采用机制", "发送过程", "核验依据", "可核验者"],
    rows: [
      ["HPKE Base", "乙、丙均可封装", "当前上下文的 AEAD 标签", "甲能核验记录"],
      ["HPKE Auth", "乙用发送私钥封装", "与乙可信绑定的发送公钥", "收件人甲"],
      ["另加数字签名", "乙签署约定字段", "与乙可信绑定的验签公钥", "取得签名及所签字段的第三方"],
    ],
    cues: [
      { step: 0, text: "在 Base 模式下，乙和丙都拿着甲的公钥，往 AAD 里写“来自乙”都能在自己的上下文中生成有效密文。甲分别打开，两条记录的 AEAD 认证都通过。" },
      { step: 1, text: "只想让收件人确认发件身份，改用 HPKE Auth 模式，并让甲用可信绑定到乙的发送公钥建立接收上下文。" },
      { step: 2, text: "如果需要让第三方事后也能独立核验，就要配合 PK-02 的数字签名明确签名覆盖字段，同时让第三方取得与乙身份可信绑定的验证公钥。" },
    ],
  }),
  "pk-03:05": makeFlowPipelineScene({
    title: "两次游戏转换给出单记录 CPA 保密界：G₀ → G₁ → G₂ 与三角不等式",
    header: "|P₀ − 1/2| ≤ |P₀ − P₁| + |P₁ − P₂| ≤ ε_setup + ε_priv（要求 m₀, m₁ 等长）",
    nodes: [
      { top: "G₀: 真实游戏", sub: "真实 (K, N₀) 密封 m_b", color: PALETTE.ice },
      { top: "G₁: 换真随机材料", sub: "差值 ≤ ε_setup (KEM+KDF)", color: PALETTE.green },
      { top: "G₂: 改封固定 m₀", sub: "差值 ≤ ε_priv (须等长)", color: PALETTE.orange },
      { top: "终点 P₂ = 1/2", sub: "与 b 脱钩, 只能盲猜", color: PALETTE.sun },
    ],
    cues: [
      { t: 0, text: "第一步 G₀ → G₁ 把封装派生的 (K, N₀) 换成独立均匀随机值，凑齐 AEAD 定理的前提，误差至多 ε_setup。" },
      { t: 4.8, text: "第二步 G₁ → G₂ 改封固定等长的 m₀，误差至多 ε_priv；到了 G₂ 与 b 彻底无关，胜率恰好 1/2。" },
    ],
  }),
};
