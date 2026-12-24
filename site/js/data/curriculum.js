/**
 * data/curriculum.js — 课程路线、独立讲义与讲课模式入口
 * 教材锚点：Victor Shoup (NTB v2) · Boneh & Shoup (Cryptobook v0.6) · Oded Regev (LLL Notes)
 */

import { SYMMETRIC_LESSONS } from "./symmetric-lessons.js";
import { LATTICE_LESSONS } from "./lattice-lesson.js";
import { RESEARCH_LESSONS } from "./research-lessons.js";
import { PUBLIC_KEY_LESSONS } from "./public-key-lessons.js";
import { REPRESENTATION_LESSONS } from "./representation-lesson.js";
import { SHARING_LESSONS } from "./sharing-lesson.js";
import { QKD_LESSONS } from "./qkd-lessons.js";
import { READING_GROUPS } from "./learning-path.js";

export const STAGES = [
  {
    id: "mod-1",
    code: "MODULE 01 // 数论（上）",
    title: "数论起点：整除、唯一分解与线性同余（2 讲）",
    period: "零基础入门 · Shoup Ch.1 & Ch.4",
    summary: "从符号翻译卡与良序公理出发，建立整除、唯一分解、贝祖定理、丢番图通解与模逆元的完整证明链。",
    lessons: [
      {
        id: "nt-01",
        code: "NT-01",
        title: "整除理论、带余除法、GCD 与算术基本定理",
        subtitle: "含零基础符号翻译卡、良序公理证带余除法、欧几里得两步减半与唯一分解定理",
        duration: "60 分钟",
        status: "ready",
        tags: ["整除", "带余除法", "GCD", "唯一分解定理"],
      },
      {
        id: "nt-02",
        code: "NT-02",
        title: "扩展欧几里得、贝祖定理、丢番图方程与模逆元",
        subtitle: "用回代构造贝祖等式，再验证线性同余方程的全部整数解",
        duration: "60 分钟",
        status: "ready",
        tags: ["ExGCD", "贝祖定理", "丢番图方程", "线性同余"],
      },
    ],
  },
  {
    id: "mod-2",
    code: "MODULE 02 // 概率与对称安全（前置）",
    title: "概率、完美保密与现代对称密码（5 讲）",
    period: "Shoup Ch.8 · Boneh–Shoup Ch.2–9",
    summary: "尽早建立“什么叫安全”的形式化语言，并补齐 PRG、工作模式、MAC 与认证加密。",
    lessons: [
      {
        id: "sy-01",
        code: "SY-01",
        title: "离散概率、条件概率、独立性与生日悖论",
        subtitle: "有限概率空间、联合界、贝叶斯公式与哈希碰撞 √N 严格上下界",
        duration: "55 分钟",
        status: "ready",
        tags: ["概率论", "条件概率", "生日悖论"],
      },
      {
        id: "sy-02",
        code: "SY-02",
        title: "一次一密（OTP）、信息熵与完美保密严格证明",
        subtitle: "从有偏明文计算后验概率，追踪密钥均匀性与独立性的作用",
        duration: "60 分钟",
        status: "ready",
        tags: ["OTP", "信息熵", "完美保密", "短证明"],
      },
      {
        id: "sy-03",
        code: "SY-03",
        title: "计算复杂性（PPT/可忽略函数）、PRG 与不可区分性",
        subtitle: "从无条件安全走向计算安全：流密码、语义安全与归约证明起步",
        duration: "65 分钟",
        status: "ready",
        tags: ["PPT", "PRG", "计算不可区分"],
      },
      {
        id: "sy-04",
        code: "SY-04",
        title: "PRF/PRP、分组密码工作模式（CBC/CTR）与 IND-CPA",
        subtitle: "从挑战游戏理解多消息保密性，比较 CBC 的随机 IV 与 CTR 的计数器要求",
        duration: "65 分钟",
        status: "ready",
        tags: ["PRF/PRP", "CBC/CTR", "IND-CPA", "CTF 高频"],
      },
      {
        id: "sy-05",
        code: "SY-05",
        title: "消息认证码（MAC）、抗碰撞哈希与认证加密（AEAD）",
        subtitle: "用消息头与正文区分保密性、完整性和关联数据，比较 MAC 与认证加密",
        duration: "65 分钟",
        status: "ready",
        tags: ["MAC", "AEAD", "GCM", "IND-CCA"],
      },
    ],
  },
  {
    id: "mod-3",
    code: "MODULE 03 // 数论（下）与经典公钥",
    title: "同余环、欧拉/CRT 与 RSA / DH（4 讲）",
    period: "Shoup Ch.2, Ch.11–12",
    summary: "补齐初等数论下半部，彻底证明 RSA 加解密正确性、CRT 环同构、二次剩余与 Diffie-Hellman。",
    lessons: [
      {
        id: "nt-03",
        code: "NT-03",
        title: "同余关系、完全剩余系与简化剩余系",
        subtitle: "等价类构造 ℤ/mℤ、零因子反例与乘法群 (ℤ/mℤ)× 重排引理",
        duration: "50 分钟",
        status: "ready",
        tags: ["同余类", "剩余系", "乘法群"],
      },
      {
        id: "nt-04",
        code: "NT-04",
        title: "欧拉函数（积性证明）、欧拉定理与费马小定理",
        subtitle: "完整证明 RSA 加解密正确性（含不互素边界）与平方乘快速模幂",
        duration: "60 分钟",
        status: "ready",
        tags: ["欧拉定理", "费马小定理", "RSA 证明"],
      },
      {
        id: "nt-05",
        code: "NT-05",
        title: "中国剩余定理（CRT）与环同构视角",
        subtitle: "合并多个余数，再把计算结果代回每一条余数记录",
        duration: "60 分钟",
        status: "ready",
        tags: ["中国剩余定理", "同构", "结果核验"],
      },
      {
        id: "nt-06",
        code: "NT-06",
        title: "元素的阶、原根、二次剩余与二次互反律",
        subtitle: "Euler 判别法、Legendre/Jacobi 符号、模素数开平方与 Diffie-Hellman",
        duration: "70 分钟",
        status: "ready",
        tags: ["原根", "二次剩余", "DLP"],
      },
    ],
  },
  {
    id: "mod-4",
    code: "MODULE 04 // 近世代数与椭圆曲线",
    title: "群、环、有限域与椭圆曲线（6 讲）",
    period: "Shoup Ch.6–7, Ch.17, Ch.19",
    summary: "从余数的加法和乘法理解群、环、域和多项式，再用有限域运算核对字节与曲线上的算例。",
    lessons: [
      {
        id: "aa-01",
        code: "AA-01",
        title: "集合、映射与群的公理化定义",
        subtitle: "群的 4 条公理、单位元/逆元唯一性证明与典型非群反例",
        duration: "55 分钟",
        status: "ready",
        tags: ["群公理", "阿贝尔群"],
      },
      {
        id: "aa-02",
        code: "AA-02",
        title: "子群、循环群、陪集与拉格朗日定理",
        subtitle: "从模 12 的加法群出发，逐个列出陪集并证明拉格朗日定理",
        duration: "60 分钟",
        status: "ready",
        tags: ["子群", "陪集", "循环群", "拉格朗日定理"],
      },
      {
        id: "aa-03",
        code: "AA-03",
        title: "群同态、同构、正规子群与商群",
        subtitle: "沿用模 12 加法群，改用模 4 的余数给元素分组，找出核与像",
        duration: "60 分钟",
        status: "ready",
        tags: ["同态基本定理", "商群", "核与像"],
      },
      {
        id: "aa-04",
        code: "AA-04",
        title: "环、整环、理想、商环与多项式环 F[x]",
        subtitle: "从整数带余除法过渡到多项式环、不可约性与多项式版 ExGCD",
        duration: "60 分钟",
        status: "ready",
        tags: ["环与理想", "多项式环"],
      },
      {
        id: "aa-05",
        code: "AA-05",
        title: "有限域 F_p 与 F_{p^n} 的构造与唯一性",
        subtitle: "用商环 F_2[x]/(x^8+x^4+x^3+x+1) 亲手实现 AES 的 F_{2^8} 乘法与求逆",
        duration: "70 分钟",
        status: "ready",
        tags: ["有限域", "AES", "Galois Field"],
      },
      {
        id: "aa-06",
        code: "AA-06",
        title: "有限域上的椭圆曲线：点加法、基点阶与点数",
        subtitle: "手算模 97 曲线上的倍点和基点阶，用 Hasse 界核对曲线点数",
        duration: "70 分钟",
        status: "ready",
        tags: ["ECC", "椭圆曲线", "Hasse 界"],
      },
    ],
  },
  {
    id: "mod-5",
    code: "MODULE 05 // 线代、格理论与后量子",
    title: "线性代数、格归约与后量子密码（6 讲）",
    period: "Shoup Ch.13–14 · Regev LLL",
    summary: "从有限域线性代数与 Gram-Schmidt 出发，经二维高斯归约过渡到高维 LLL 近似保证与 LWE。",
    lessons: [
      {
        id: "la-01",
        code: "LA-01",
        title: "向量空间、线性无关、基与维数（聚焦有限域 F_p）",
        subtitle: "辨认向量使用的标量域，手算模 2 点积中非零向量与自身正交的例子",
        duration: "55 分钟",
        status: "ready",
        tags: ["向量空间", "有限域线性代数"],
      },
      {
        id: "la-02",
        code: "LA-02",
        title: "线性变换、秩、核空间与有限域高斯消元",
        subtitle: "秩-零度定理、无浮点误差的 F_p 高斯消元 Python 实现",
        duration: "60 分钟",
        status: "ready",
        tags: ["矩阵秩", "核空间", "高斯消元"],
      },
      {
        id: "la-03",
        code: "LA-03",
        title: "内积空间、Gram-Schmidt 正交化与行列式几何意义",
        subtitle: "对齐 Regev 符号体系：正交投影系数 μ_{i,j} 与高维体积公式",
        duration: "60 分钟",
        status: "ready",
        tags: ["Gram-Schmidt", "正交化", "体积"],
      },
      {
        id: "la-04",
        code: "LA-04",
        title: "格的严格定义、二维高斯归约与 Minkowski 定理",
        subtitle: "好基/坏基与幺模变换、二维精确最短向量（高斯归约）与高维 SVP 上界",
        duration: "70 分钟",
        status: "ready",
        tags: ["Lattice", "高斯归约", "Minkowski 定理"],
      },
      {
        id: "la-05",
        code: "LA-05",
        title: "LLL 格基归约：交换、近似保证与终止",
        subtitle: "严格锚定 Regev 讲义：Lovász 条件、2^{(n-1)/2} 近似因子与势能终止证明",
        duration: "75 分钟",
        status: "ready",
        tags: ["LLL", "Lovász 条件", "势能"],
      },
      {
        id: "la-06",
        code: "LA-06",
        title: "LWE / RLWE 困难假设与 NIST 后量子标准（ML-KEM）",
        subtitle: "从随机变量集中不等式（Chernoff 界）到格加密噪声分析",
        duration: "75 分钟",
        status: "ready",
        tags: ["PQC", "LWE", "ML-KEM"],
      },
    ],
  },
  {
    id: "mod-6",
    code: "MODULE 06 // 前沿专题与科研方法",
    title: "零知识证明、SNARKs 与论文复现（3 讲）",
    period: "Boneh–Shoup Ch.20 · IACR ePrint",
    summary: "从交互记录和电路约束认识证明系统，再对照原始论文完成一次数学复现。",
    lessons: [
      {
        id: "rs-01",
        code: "RS-01",
        title: "交互式证明、Sigma 协议与 Fiat-Shamir 变换",
        subtitle: "完备性、可靠性与零知识性的形式化模拟（Simulator）证明",
        duration: "70 分钟",
        status: "ready",
        tags: ["ZKP", "Sigma 协议", "Fiat-Shamir"],
      },
      {
        id: "rs-02",
        code: "RS-02",
        title: "现代 SNARKs 导论：算术化、KZG 承诺与 FRI 低次检验",
        subtitle: "把公开陈述和私有见证写成约束，区分多项式求值验证与低次检验",
        duration: "75 分钟",
        status: "ready",
        tags: ["SNARKs", "R1CS", "多项式承诺"],
      },
      {
        id: "rs-03",
        code: "RS-03",
        title: "论文复现：PRP/PRF 切换引理与碰撞概率",
        subtitle: "用四个输出的例子复算碰撞概率，再核对切换引理的假设和上界",
        duration: "75 分钟",
        status: "ready",
        tags: ["游戏序列", "PRP/PRF 切换引理", "论文复现"],
      },
    ],
  },
  {
    id: "mod-7",
    code: "MODULE 07 // 第二轮专题",
    title: "公钥密码、计算实验与秘密分享（6 讲）",
    period: "按先修选读",
    summary: "学完多项式取余再看 CT-01，学完矩阵消元再做 CT-02 和秘密分享。公钥三讲会用到群、条件概率和消息认证。",
    lessons: [
      {
        id: "pk-01", code: "PK-01", status: "ready",
        title: "ElGamal 公钥加密与 DDH 安全归约",
        subtitle: "从 ElGamal 的加解密出发，看两类 DDH 输入如何对应两个保密实验",
        duration: "75 分钟", tags: ["ElGamal", "DDH", "IND-CPA"],
      },
      {
        id: "pk-02", code: "PK-02", status: "ready",
        title: "数字签名、公开验证与不可伪造性",
        subtitle: "从 Schnorr 交互证明过渡到数字签名，弄清公开验证与 EUF-CMA 不可伪造性",
        duration: "65 分钟", tags: ["数字签名", "Schnorr", "EUF-CMA"],
      },
      {
        id: "pk-03", code: "PK-03", status: "ready",
        title: "混合加密：从密钥封装到消息交付",
        subtitle: "顺着一封密文走完 KEM 封装、密钥派生与 AEAD，分清消息保密和发送者身份",
        duration: "75 分钟", tags: ["KEM", "AEAD", "HPKE"],
      },
      {
        id: "ct-01", code: "CT-01", status: "ready",
        title: "从定长字节串到整数与多项式",
        subtitle: "把同一串字节读成整数和多项式，再手算一次 AES 字节乘法",
        duration: "50 分钟", tags: ["字节序", "位序", "多项式表示"],
      },
      {
        id: "ct-02", code: "CT-02", status: "ready",
        title: "SageMath 实验：选定运算环境，验证方程的解",
        subtitle: "在三个环里算同一乘积，比较同一组方程在模 7 和模 5 下有多少解",
        duration: "60 分钟", tags: ["SageMath", "剩余类环", "有限域线性代数"],
      },
      {
        id: "re-01", code: "RE-01", status: "ready",
        title: "Shamir 秘密分享：插值恢复与门限隐私",
        subtitle: "用插值从三份份额恢复秘密，再数一数只有两份时还剩多少种可能",
        duration: "75 分钟", tags: ["门限", "拉格朗日插值", "完美隐私"],
      },
    ],
  },
  {
    id: "mod-8",
    code: "MODULE 08 // 量子密码",
    title: "量子密钥分发：从测量到组网（10 讲）",
    period: "45 分钟速学 · 完整路线 10 讲",
    summary: "初学从复向量和偏振实验开始。速学从 QD-01 进入。进阶时对照原论文，从抽检记录算到可用密钥，再检查光纤链路和中继节点的要求。",
    lessons: [
      { id: "qm-01", code: "QM-01", status: "ready", duration: "30 分钟",
        title: "复向量、内积与狄拉克记号", subtitle: "把同一个偏振态写成两组坐标，解释为什么内积要取复共轭", tags: ["复数", "正交基"] },
      { id: "qm-02", code: "QM-02", status: "ready", duration: "35 分钟",
        title: "量子比特与偏振测量", subtitle: "旋转测量轴，观察两个读数的概率怎样变化，再比较重复测量和重新制备", tags: ["Born 规则", "投影"] },
      { id: "qm-03", code: "QM-03", status: "ready", duration: "40 分钟",
        title: "联合测量、张量积与 Bell 态", subtitle: "从两端各自的随机结果算出联合分布，比较纠缠态与经典混合", tags: ["纠缠", "Bell 态"] },
      { id: "qd-01", code: "QD-01", status: "ready", duration: "20 分钟",
        title: "量子比特、测量与 BB84 筛基", subtitle: "从两种测量基读出概率，用一张八次收发记录得到两串筛后位", tags: ["QKD", "BB84", "测量基"] },
      { id: "qd-02", code: "QD-02", status: "ready", duration: "25 分钟",
        title: "从筛后串到可用密钥", subtitle: "抽样估错、信息协调、正确性验证和隐私放大各做什么", tags: ["QBER", "信息协调", "隐私放大"] },
      { id: "qi-01", code: "QI-01", status: "ready", duration: "40 分钟",
        title: "密度矩阵、迹距离与最小熵", subtitle: "同一张测量统计表可能来自不同的制备，如何衡量旁听者手上的信息？", tags: ["混合态", "条件熵"] },
      { id: "qd-03", code: "QD-03", status: "ready", duration: "35 分钟",
        title: "可组合安全、密钥率与有限样本", subtitle: "区分比特和相位错误，把每成钥位的理论比例折算为每秒输出", tags: ["有限密钥", "相位错误", "可组合安全"] },
      { id: "qf-01", code: "QF-01", status: "ready", duration: "50 分钟",
        title: "有限密钥分析与论文复算", subtitle: "给定 2100 个成钥位和 2000 个测试位，逐步导出 720 位熵下界与 488 位输出", tags: ["抽样", "安全预算"] },
      { id: "qd-04", code: "QD-04", status: "ready", duration: "35 分钟",
        title: "诱骗态、测量设备无关 QKD 与链路选型", subtitle: "从不同强度的点击率约束单光子贡献，检查可信设备与净密钥预算", tags: ["诱骗态", "MDI-QKD", "ML-KEM"] },
      { id: "qn-01", code: "QN-01", status: "ready", duration: "40 分钟",
        title: "光纤链路、可信中继与密钥管理", subtitle: "画出两段链路的信任边界，核算密钥库存、轮换和停机期间的供给", tags: ["密钥管理", "组网"] },
    ],
  },
];

export const DEFAULT_LESSON_ID = "nt-01";

// 跳读专题时优先接着上次学的课。学完一讲后按目录往后找，末尾再回到前面补课。
export function nextLesson({ completedLessons, lastLessonId }) {
  const ready = getAllLessons().filter((lesson) => lesson.status === "ready");
  const start = Math.max(0, ready.findIndex((lesson) => lesson.id === lastLessonId));
  return [...ready.slice(start), ...ready.slice(0, start)]
    .find((lesson) => !completedLessons.includes(lesson.id));
}

function makeMathLesson({ id, code, stageTitle, title, subtitle, duration, labId, objectives, slides }) {
  return {
    id,
    code,
    stageTitle,
    title,
    subtitle,
    duration,
    labId,
    objectives,
    contentPath: `./content/lessons/${id}.md`,
    slides,
  };
}

const mathLessons = {
  "nt-01": makeMathLesson({
    id: "nt-01",
    labId: "exgcd-suite",
    code: "NT-01",
    stageTitle: "模块一 · 数论起点（Shoup Ch.1 & §4.1）",
    title: "整除理论、带余除法、GCD 与算术基本定理",
    subtitle: "先从 17 除以 5 写出商和余数，再用同一份除法记录解释最大公约数和素数分解。",
    duration: "60 分钟",
    objectives: [
      "读懂常用数学符号（∀, ∃!, |, ∤, ⟹, ⟺）并掌握整除线性组合闭包",
      "能利用自然数良序公理完整证明带余除法定理的存在性与唯一性",
      "严格证明欧几里得算法不变式 gcd(a, b) = gcd(b, a mod b) 与两步减半复杂度",
      "掌握欧几里得引理、合数反例（6 | 4×9）与算术基本定理（唯一分解）",
    ],
    slides: [
      {
        kicker: "NT-01 // 开场问题",
        title: "17 件物品，每盒装 5 件",
        md: "装满 3 盒，剩下 2 件。先把这句话写成 17 = 3 × 5 + 2，再试试看 15 件能否恰好装完。",
        revealTitle: "写作 5 ∣ 15 时，谁整除谁？",
        revealContent: "5 整除 15，因为 15 = 5 × 3。5 不能整除 17，因为 17 除以 5 余 2。",
      },
      {
        kicker: "01 // 整除与线性组合闭包",
        title: "整除关系最核心的一条工具引理",
        md: String.raw`
$$d \mid a \ \land \ d \mid b \implies \forall u, v \in \mathbb{Z},\ d \mid (ua + vb)$$

- **边界约定**：任意非零整数均整除 $0$（$a \mid 0$）；$0$ 不整除任何非零整数。
- **核心作用**：后面的欧几里得算法、贝祖定理、欧几里得引理，每一步证明都在调用它。
`,
      },
      {
        kicker: "02 // 带余除法严格证明",
        title: "良序公理给出存在性，区间夹逼给出唯一性",
        md: String.raw`
$$a = qm + r, \qquad 0 \le r < m$$

- **存在性**：设 $m>0$，取 $S=\{a-km:k\in\mathbb Z,\ a-km\ge0\}$ 的最小元 $r$。把 $k$ 取得足够小就能得到非负值，故 $S$ 非空。若 $r\ge m$，则 $r-m$ 仍在 $S$，与最小性矛盾。
- **唯一性**：两组表示相减得 $m \mid (r_2 - r_1)$，而 $-m < r_2 - r_1 < m$，故必有 $r_1 = r_2$。
- **工程坑**：$-17 \bmod 5 = 3$（不是 C/JS 的 $-2$）。
`,
      },
      {
        kicker: "03 // 欧几里得算法",
        title: "不变式证明 + 每两步余数至少减半",
        md: String.raw`
$$\gcd(a, b) = \gcd(b, a \bmod b), \qquad a \ge b > 0 \implies (a \bmod b) < \frac{a}{2}$$

- **正确性**：$(a, b)$ 与 $(b, a \bmod b)$ 的公约数集合完全一致。
- **复杂度**：无论 $b \le \frac{a}{2}$ 还是 $b > \frac{a}{2}$，下一步余数必严格小于 $\frac{a}{2}$。
`,
      },
      {
        kicker: "04 // 素数与欧几里得引理",
        title: "素数的不可拆性：p | ab ⇒ p | a 或 p | b",
        md: String.raw`
设 $p$ 为素数且 $p\mid ab$。若 $p\nmid a$，就有 $\gcd(p,a)=1$。取整数 $x,y$ 使 $px+ay=1$，再乘以 $b$：
$$p(bx)+(ab)y=b.$$
左边两项都被 $p$ 整除，因此 $p\mid b$。

- **反例警示**：合数 $6 \mid (4 \times 9)$，但 $6 \nmid 4$ 且 $6 \nmid 9$。
`,
        revealTitle: String.raw`为什么能把 1 写成 $px+ay$？`,
        revealContent: String.raw`1 是最后一个非零余数。每行余数都可由前两项相减整数倍得到，逐行代回就能写成原数的组合。例如 $1=5-2(17-3\times5)=7\times5-2\times17$。`,
      },
      {
        kicker: "05 // 算术基本定理",
        title: "每个大于 1 的整数都有唯一的“素数指纹”",
        md: String.raw`
$$n = \prod_{i=1}^k p_i^{e_i} \text{（唯一）} \implies \gcd(a, b) \cdot \operatorname{lcm}(a, b) = |ab|$$

- **素数无穷性**：反证构造 $N = p_1 p_2 \cdots p_k + 1$，必有新素因子。
`,
        revealTitle: String.raw`随堂思考：已知 $\gcd(66528, 52920) = 1512$，如何不分解质因数秒算 $\operatorname{lcm}(66528, 52920)$？`,
        revealContent: String.raw`直接用推论 $\operatorname{lcm}(a, b) = \frac{a}{\gcd(a, b)} \times b = 44 \times 52920 = 2328480$。`,
      },
    ],
  }),

  "nt-02": makeMathLesson({
    id: "nt-02",
    labId: "exgcd-suite",
    code: "NT-02",
    stageTitle: "模块一 · 数论起点（Shoup §1.2, §2.3, §4.2–4.3）",
    title: "扩展欧几里得、贝祖定理、丢番图方程与模逆元",
    subtitle: "从整数组合求出模逆元，解释同一线性同余何时无解、何时有多个解。",
    duration: "60 分钟",
    objectives: [
      "用良序公理独立证明贝祖定理，并手算 ExGCD 循环不变式演进表",
      "严格证明线性丢番图方程 ax + by = c 的全部整数通解（含 b = 0 边界）",
      "从丢番图方程导出模逆元唯一性与一般线性同余方程的多解结构",
      "用小整数检验逆元和同余方程的解，区分一个解与全部解",
    ],
    slides: [
      {
        kicker: "NT-02 // 开场问题",
        title: "把最后的余数 3 写回原数",
        md: "21 = 15 + 6，15 = 2 × 6 + 3。先写出 3 = 15 − 2 × 6，再用第一行替换 6。",
        revealTitle: "21 和 15 各自的系数是多少？",
        revealContent: "3 = 15 − 2 × (21 − 15) = −2 × 21 + 3 × 15。两个系数依次是 −2 和 3。",
      },
      {
        kicker: "01 // 贝祖定理严格证明",
        title: "最小的正整数为什么刚好是最大公约数？",
        md: String.raw`
$$d = \min\{\,au + bv \mid u, v \in \mathbb{Z},\ au+bv>0\,\} \implies d = \gcd(a, b)$$

- 带余除法写 $a = qd + r$，余数 $r = a(1-qx) + b(-qy)$ 若大于 $0$ 则比 $d$ 更小，矛盾，故 $r = 0$。
`,
      },
      {
        kicker: "02 // ExGCD 循环不变式",
        title: "对三元组 (r, s, t) 同步做行变换",
        md: String.raw`
$$r_i = a s_i + b t_i \implies (r_{i+1}, s_{i+1}, t_{i+1}) = (r_{i-1}, s_{i-1}, t_{i-1}) - q \cdot (r_i, s_i, t_i)$$

- **现场演示**　按 **L** 先看 $(21,15)$ 对应的系数 $(-2,3)$，再切换到长表 $(17,3120)$，核对第 5 行等式。
`,
      },
      {
        kicker: "03 // 丢番图方程通解与线性同余",
        title: "何时无解？何时唯一？何时有 d 个解？",
        md: String.raw`
$$ax + by = c \text{ 有解} \iff d = \gcd(a, b) \mid c, \qquad x = x_0 + k\frac{b}{d},\ y = y_0 - k\frac{a}{d}$$

- $ax \equiv b \pmod m$ 有解 $\iff d = \gcd(a, m) \mid b$，恰有 $d$ 个模 $m$ 解。
`,
        revealTitle: String.raw`课堂演示提问：$14x \equiv 21 \pmod{35}$ 有几个解？按 L 用实验台核对`,
        revealContent: String.raw`$\gcd(14, 35) = 7$ 且 $7 \mid 21$，共有 $7$ 个解：$4, 9, 14, 19, 24, 29, 34$。`,
      },
      {
        kicker: "04 // 模逆元与代表",
        title: "同一个逆元为什么有不同的整数写法？",
        md: String.raw`
$$17(-367)+3120\cdot 2=1.$$

把等式两边按模 3120 化简。哪些整数和 −367 表示同一个逆元？
`,
        revealTitle: "把 −367 换成正的标准代表后，怎样核对？",
        revealContent: String.raw`$-367+3120=2753$，且 $17\times2753=46801=15\times3120+1$。所有代表都可写成 $2753+3120k$。`,
      },
    ],
  }),

  "sy-01": makeMathLesson({
    id: "sy-01",
    code: "SY-01",
    stageTitle: "模块二 · 概率与对称安全（Shoup Ch.8 · Boneh–Shoup Ch.2）",
    title: "离散概率、条件概率、独立性与生日悖论",
    subtitle: "用有限概率空间、联合界与生日碰撞上下界，建立现代密码学的概率安全直觉。",
    duration: "55 分钟",
    objectives: [
      "掌握有限概率空间、均匀分布记号与联合界（Union Bound）",
      "区分两两独立与相互独立，熟练运用条件概率、全概率与贝叶斯公式",
      "能够从 1 - x ≤ e^{-x} 独立推导出哈希碰撞的 √N 生日界",
    ],
    slides: [
      {
        kicker: "SY-01 // 开场问题",
        title: "抛两次硬币，可以写出几条记录？",
        md: "正面记作 1，反面记作 0。独立抛两次公平硬币，按先后顺序写下结果。",
        revealTitle: "至少有一次正面时，第一次是正面的概率是多少？",
        revealContent: "完整记录为 00、01、10、11。排除 00 后剩 3 种，其中 10 和 11 满足条件，概率为 2/3。",
      },
      {
        kicker: "SY-01 // 联合概率",
        title: "为什么把两件事的概率相加会多算一次？",
        md: "仍用 00、01、10、11。第一位为 1 的有 10、11，第二位为 1 的有 01、11。把两行的个数直接加起来，会把哪一条算两次？",
        revealTitle: "至少有一个 1 的概率是多少？",
        revealContent: "11 出现了两次，要去掉重复的一次。两件事合在一起占 2/4 + 2/4 − 1/4 = 3/4。只加前两项可以得到一个上界。",
      },
      {
        kicker: "SY-01 // 推导",
        title: "为什么两两独立仍可有整体约束",
        md: String.raw`抛两枚独立的均匀硬币，用 $X,Y\in\{0,1\}$ 记录结果，取 $Z=X\oplus Y$。

固定 $X$ 后，$Y$ 的两种取值各占一半，所以 $Z$ 仍然均匀。交换 $X,Y$ 可得另外两对变量也独立。`,
        revealTitle: String.raw`三枚变量同时为 1 的概率是多少？`,
        revealContent: String.raw`等于 0，因为 $1\oplus1=0$。若三者相互独立，该事件概率应为 $(1/2)^3=1/8$。`,
      },
      {
        kicker: "SY-01 // 课堂练习",
        title: "用补事件计算一次生日碰撞",
        md: String.raw`设日期独立均匀落在四天里。前两个人生日不同的概率是 $3/4$。在两人不同的条件下，第三人避开这两天的概率是 $2/4$。

三人至少撞上一次的概率为 $1-(3/4)(2/4)=5/8$。`,
        revealTitle: String.raw`换成一般的日期数，如何找 50% 附近的人数？`,
        revealContent: String.raw`令日期数为 $N$，用无碰撞概率的近似式 $\exp[-q(q-1)/(2N)]\approx 1/2$ 得 $q\approx\sqrt{2N\ln 2}$。取 $N=365$，精确乘积给出 23 人时约 50.7%。`,
      },
    ],
  }),

  "nt-03": makeMathLesson({
    id: "nt-03",
    code: "NT-03",
    stageTitle: "模块三 · 数论下（Shoup §2.1–2.2, §2.5）",
    title: "同余关系、完全剩余系与简化剩余系",
    subtitle: "从时钟等价类构造 ℤ/mℤ，理解零因子与乘法群 (ℤ/mℤ)× 的乘法重排引理。",
    duration: "50 分钟",
    objectives: [
      "理解等价关系与模 m 剩余类环 ℤ/mℤ 的构造",
      "区分完全剩余系与简化剩余系，理解合数模下的零因子现象",
      "掌握乘法重排引理（证明欧拉定理的直接前置定理）",
    ],
    slides: [
      {
        kicker: "NT-03 // 开场问题",
        title: "模 10 乘一个数，会把哪些输入合到一起？",
        md: "分别列出 0 至 9 乘 2、乘 3 后的余数。标出重合的箭头，写出允许消去乘数的条件。",
        revealTitle: "输入 0 和 5 在哪张图中重合？",
        revealContent: "乘 2 都得到 0。乘 3 时可以再乘 7 回到原数，因为 3×7≡1 (mod 10)，所以这张图是置换。",
      },
      {
        kicker: "NT-03 // 推导",
        title: "什么时候可以从同余式里消去公因子",
        md: String.raw`若 $ca\equiv cb\pmod m$，则 $m\mid c(a-b)$。取 $d=\gcd(c,m)$，约去 $d$ 后，$m/d$ 与 $c/d$ 互素。

因此 $m/d\mid(a-b)$。当 $d=1$ 时，消元后保留原模数。`,
        revealTitle: String.raw`从 $2a\equiv2b\pmod 6$ 能推出什么？`,
        revealContent: String.raw`能推出 $a\equiv b\pmod3$。例如 $a=1,b=4$，两者乘以 2 后模 6 同余。`,
      },
      {
        kicker: "NT-03 // 课堂练习",
        title: "为模 6 的每个类选一位代表",
        md: String.raw`用 $-3,-2,-1,0,1,2$ 依次代表余数 $3,4,5,0,1,2$。恰有六个数，每个余数只出现一次。

其中仅 $-1$ 和 $1$ 与 6 互素，这两个类构成模 6 的乘法群。`,
        revealTitle: String.raw`把右端点 3 也写进去会怎样？`,
        revealContent: String.raw`$3-(-3)=6$，所以 3 与 $-3$ 属于同一类。模偶数时，对称排布的两端只能选其一。`,
      },
    ],
  }),

  "nt-04": makeMathLesson({
    id: "nt-04",
    code: "NT-04",
    stageTitle: "模块三 · 数论下（Shoup §2.6–2.7, §4.7）",
    title: "欧拉函数、欧拉定理、费马小定理与 RSA 证明",
    subtitle: "5 行严格证明欧拉定理，完整证明 RSA 加解密正确性（含不互素边界）与快速模幂。",
    duration: "60 分钟",
    objectives: [
      "掌握欧拉函数 φ(n) 的素数幂与通用积性公式",
      "说明欧拉定理为何要求底数与模数互素，并证明对任意整数 a 都有 a^p ≡ a (mod p)，其中 p 为素数",
      "分别在模 p 与模 q 下区分消息余数为零或非零的情况，用 CRT 完成 RSA 对所有消息的正确性证明",
    ],
    slides: [
      {
        kicker: "NT-04 // 开场问题",
        title: "两条消息都恢复，为何其中一条不能直接套欧拉定理？",
        md: "取 N＝15，e＝d＝3。分别计算 2⁹ 和 3⁹ 模 15，检查证明中出现 m⁸≡1 的那一步。",
        revealTitle: "消息 3 的正确性怎样补证？",
        revealContent: "3⁸ 模 15 为 6。改在模 3、模 5 下分别计算，3⁹ 在两个模数下都与 3 同余。因为 3、5 互素，合起来也模 15 同余。",
      },
      {
        kicker: "NT-04 // 推导",
        title: "将重排引理变成欧拉定理",
        md: String.raw`设 $u_1,\ldots,u_k$ 是模 $m$ 的所有可逆剩余类，$k=\varphi(m)$。若 $a$ 可逆，则 $au_1,\ldots,au_k$ 是同一组类的重排。

两边取积得到 $a^k\prod u_i=\prod u_i$。每个 $u_i$ 都可逆，约去乘积就得 $a^k=1$。`,
        revealTitle: String.raw`模 8 时用哪个集合检验这一步？`,
        revealContent: String.raw`可取 $1,3,5,7$。乘以 3 后依次得到 $3,1,7,5$，四个可逆类各出现一次。`,
      },
      {
        kicker: "NT-04 // 课堂练习",
        title: "把大的指数缩到可以心算",
        md: String.raw`求 $7^{202}\bmod 10$。因为 $\gcd(7,10)=1$ 且 $\varphi(10)=4$，把 $202=4\cdot50+2$ 代入后，只需求 $7^2\bmod 10=9$。`,
        revealTitle: String.raw`把底数换为 2，还能用同一理由约去四次方吗？`,
        revealContent: String.raw`$2^4\equiv6\pmod{10}$，而 $\gcd(2,10)=2$。定理所需的可逆性条件在这里不成立。`,
      },
    ],
  }),

  "nt-05": makeMathLesson({
    id: "nt-05",
    code: "NT-05",
    stageTitle: "模块三 · 数论下（Shoup §2.4, §4.3）",
    title: "中国剩余定理（CRT）与环同构视角",
    subtitle: "用投影系数构造同余方程组的解，检查每个余数和规范代表。",
    duration: "60 分钟",
    objectives: [
      "掌握两两互素模数下 CRT 的显式构造公式与唯一性证明",
      "从环同构 ℤ/(mn)ℤ ≅ ℤ/mℤ × ℤ/nℤ 优雅导出 φ(mn) = φ(m)φ(n)",
      "用代回与范围检查区分满足同余条件的解和规范代表",
    ],
    slides: [
      {
        kicker: "NT-05 // 开场问题",
        title: "自己造出第一枚开关数",
        md: "寻找正整数，同时满足模 5 和 7 余 0、模 3 余 1。先用一个字母写出满足前两项的所有数。",
        revealTitle: "最后一个条件怎样决定这个字母？",
        revealContent: "候选数为 35k。由 35k≡1 (mod 3) 得 k≡2 (mod 3)，取 k＝2 即得 70。",
      },
      {
        kicker: "NT-05 // 推导",
        title: "用两枚投影系数拼回一个数",
        md: String.raw`模 3、5 合并为模 15。寻找两个系数：$10$ 模 3 为 1、模 5 为 0；$6$ 模 3 为 0、模 5 为 1。

因此 $10a+6b$ 模 3 等于 $a$，模 5 等于 $b$，可逐项验算。`,
        revealTitle: String.raw`为什么模 15 的结果唯一？`,
        revealContent: String.raw`若两个数的两个余数分别相同，它们的差同时被 3 和 5 整除。因 3、5 互素，它们的差也被 15 整除。`,
      },
      {
        kicker: "NT-05 // 课堂练习",
        title: "从两个余数恢复一个余数类",
        md: String.raw`求同时满足 $x\equiv2\pmod3$ 与 $x\equiv3\pmod5$ 的所有整数。代入投影系数得 $x\equiv10\cdot2+6\cdot3=38\equiv8\pmod{15}$。

验算 $8\bmod3=2$、$8\bmod5=3$，全部解写成 $8+15k$。`,
        revealTitle: String.raw`模数换为 4 和 6，任意余数组合都存在吗？`,
        revealContent: String.raw`有公共因子时须先检查相容性。例如模 4 余 1 要求奇数，模 6 余 2 要求偶数，两项无法同时满足。`,
      },
    ],
  }),

  "nt-06": makeMathLesson({
    id: "nt-06",
    code: "NT-06",
    stageTitle: "模块三 · 数论下（Shoup §2.8, §11.1, §12.1–12.5）",
    title: "元素的阶、原根、二次剩余与二次互反律",
    subtitle: "掌握阶的整除性、原根与 DLP、Euler 判别法、Legendre/Jacobi 符号及模素数开平方。",
    duration: "70 分钟",
    objectives: [
      "证明阶的整除性质 ord_m(a) | φ(m) 并理解原根与 Diffie-Hellman 关系",
      "掌握二次剩余、Euler 判别法、Legendre 符号与二次互反律",
      "会用 p ≡ 3 (mod 4) 显式公式求模素数平方根并辨析 Jacobi 符号陷阱",
    ],
    slides: [
      {
        kicker: "NT-06 // 开场问题",
        title: "从幂表里认出所有非零平方",
        md: "模 7 下，3 的第 0 至第 5 次幂依次为 1、3、2、6、4、5。圈出偶数次幂，再用平方表核对。",
        revealTitle: "为什么圈出的三个值恰好够用？",
        revealContent: "每个非零元素都是 3 的某次幂。平方使指数翻倍，在模 6 的指数中恰好得到 0、2、4，对应 1、2、4。",
      },
      {
        kicker: "NT-06 // 推导",
        title: "从元素的阶读出平方剩余",
        md: String.raw`模 7 的非零类由 3 生成。$3^0,3^1,\ldots,3^5$ 依次是 $1,3,2,6,4,5$。平方使指数加倍，因此平方值只落在偶指数对应的 $1,2,4$ 上。`,
        revealTitle: String.raw`为什么每个非零平方值恰有两个根？`,
        revealContent: String.raw`若 $x^2=y^2$，则 $(x-y)(x+y)=0$。域中无零因子，故 $y=x$ 或 $y=-x$。模奇素数时非零的两根互异。`,
      },
      {
        kicker: "NT-06 // 课堂练习",
        title: "在模 7 下求根并核对适用条件",
        md: String.raw`求 $x^2\equiv2\pmod7$。因为 $2^3\equiv1\pmod7$，2 是非零平方剩余。又因 $7\equiv3\pmod4$，可取 $x=2^{(7+1)/4}\equiv4$，另一个根为 3。

直接平方验证 $3^2\equiv4^2\equiv2\pmod7$。`,
        revealTitle: String.raw`对 3 和 0 应分别给出什么结果？`,
        revealContent: String.raw`$3^3\equiv-1\pmod7$，所以 3 无平方根；0 的唯一平方根是 0。`,
      },
    ],
  }),

  "aa-01": makeMathLesson({
    id: "aa-01",
    code: "AA-01",
    stageTitle: "模块四 · 近世代数（Shoup §6.1）",
    title: "集合、映射与群的公理化定义",
    subtitle: "用工程师熟悉的“运算接口”视角建立群的 4 条公理、唯一性证明与典型反例。",
    duration: "55 分钟",
    objectives: [
      "区分单射、满射与双射，说明固定密钥的分组密码为什么给出置换",
      "牢记群的 4 条公理（封闭、结合、单位元、逆元）与阿贝尔群定义",
      "能快速辨别 (ℤ, -)、(ℤ, ×)、(ℤ/6ℤ, ×) 等典型非群反例",
    ],
    slides: [
      {
        kicker: "AA-01 // 开场问题",
        title: "模 6 乘以 2，哪几个输出能取到？",
        md: "给 0 到 5 各乘以 2 后取模 6。先把陪域定为全部六个余数，再只取 0、2、4。两次能得到的输出各有哪些？",
        revealTitle: "换了陪域，单射和满射各有什么变化？",
        revealContent: "六个输出依次是 0、2、4、0、2、4。两次都有不同输入给出同一输出。第一次没有覆盖全部陪域，第二次恰好覆盖三个偶数，成了满射。",
      },
      {
        kicker: "AA-01 // 推导",
        title: "用结合律证明逆元唯一",
        md: String.raw`若 $b$、$c$ 都是 $a$ 的双侧逆元，则 $b=b e=b(ac)=(ba)c=e c=c$。

写出等号时分别指出用到了右单位元、逆元、结合律、左单位元。整个推导允许乘法次序固定。`,
        revealTitle: String.raw`在哪一步可以看出无需交换律？`,
        revealContent: String.raw`从 $b(ac)$ 到 $(ba)c$ 只移动括号，因子的顺序始终是 $b,a,c$。`,
      },
      {
        kicker: "AA-01 // 课堂练习",
        title: "在小集合上逐条检验群公理",
        md: String.raw`用加法看模 5 的剩余类。和总能化到模 5 的某一类，结合律来自整数加法，0 是单位元，类 2 的逆元是 3。

改为考虑整数上的减法，取 $5,3,1$，比较两种加括号方式。`,
        revealTitle: String.raw`减法在哪条公理上失败？`,
        revealContent: String.raw`$(5-3)-1=1$，而 $5-(3-1)=3$，结合律失败。`,
      },
    ],
  }),

  "aa-02": makeMathLesson({
    id: "aa-02",
    code: "AA-02",
    stageTitle: "模块四 · 近世代数（Shoup §6.2–6.3, §6.5）",
    title: "子群、循环群、陪集与拉格朗日定理",
    subtitle: "用陪集的大小与划分性质，解释拉格朗日定理。",
    duration: "60 分钟",
    objectives: [
      "掌握子群判定、循环群与生成元概念",
      "独立完成拉格朗日定理（|H| 整除 |G|）的三步证明",
      "根据群的大小检查候选子群的阶和指数",
    ],
    slides: [
      {
        kicker: "AA-02 // 开场问题",
        title: "第五次平移会出现新的一块吗？",
        md: "在模 12 加法群取 H＝{0,4,8}。写下 1＋H、5＋H，并为你的预测给出一个不依赖画图的理由。",
        revealTitle: "为什么两个集合完全相同？",
        revealContent: "5−1＝4 属于 H。给 H 中每个元素加 4 只是重新排列 H，所以再加 1 后仍是同一个集合。",
      },
      {
        kicker: "AA-02 // 推导",
        title: "从一个陪集构造一个双射",
        md: String.raw`固定有限群 $G$ 的子群 $H$ 和 $g\in G$。从 $H$ 到 $gH$ 的映射 $h\mapsto gh$ 有逆映射 $y\mapsto g^{-1}y$，故每个左陪集都恰有 $|H|$ 个元素。

两个左陪集只要相交就相等，因此它们把 $G$ 划分为等大的部分。`,
        revealTitle: String.raw`两个陪集有共同元素时怎样证明它们相等？`,
        revealContent: String.raw`从 $gh_1=kh_2$ 得 $k^{-1}g=h_2h_1^{-1}\in H$，故 $gH=kH$。`,
      },
      {
        kicker: "AA-02 // 课堂练习",
        title: "手算模 12 加法群的陪集",
        md: String.raw`取 $H=\langle4\rangle=\{0,4,8\}$。把 $H$ 分别平移 0、1、2、3，得到四个陪集，每个有三个元素。

$1+H=\{1,5,9\}$；再移到 $5+H$，所得集合仍是它。`,
        revealTitle: String.raw`模 12 下元素 8 的加法阶是多少？`,
        revealContent: String.raw`$8,16,24$ 模 12 依次为 $8,4,0$，所以阶为 3，生成的也是 $H$。`,
      },
    ],
  }),

  "aa-03": makeMathLesson({
    id: "aa-03",
    code: "AA-03",
    stageTitle: "模块四 · 近世代数（Shoup §6.3–6.4）",
    title: "群同态、同构、正规子群与商群",
    subtitle: "从陪集和映射图证明核的判别条件，构造从商群到像的同构。",
    duration: "60 分钟",
    objectives: [
      "掌握群同态、核 ker(φ)、像 im(φ) 与单射判别法",
      "理解商群 G/N 与群第一同构定理 G/ker(φ) ≅ im(φ)",
      "验证商群到像的映射与代表元的选取无关",
    ],
    slides: [
      {
        kicker: "AA-03 // 开场问题",
        title: "在模 12 加法群中，换一个子群会怎样分列？",
        md: "这次按模 4 的余数把 0 至 11 分为四列。哪些元素映到 0？哪些映到 2？",
        revealTitle: "为什么从每列任挑一个代表，相加后所在的列都确定？",
        revealContent: "映到 2 的是 {2,6,10}。同列的代表相差 4 的倍数，两代表分别更换后，它们的和也只改变 4 的倍数。",
      },
      {
        kicker: "AA-03 // 推导",
        title: "核如何刻画相同像的元素",
        md: String.raw`设 $\phi:G\to K$ 为群同态。$\phi(g)=\phi(h)$ 等价于 $\phi(h^{-1}g)=e$，即 $h^{-1}g\in\ker\phi$。

因此像相同的元素恰好落入核的同一左陪集。把 $g\ker\phi$ 送到 $\phi(g)$ 就给出从商群到像的同构。`,
        revealTitle: String.raw`为什么给一个陪集挑不同代表也能得到同一结果？`,
        revealContent: String.raw`另一代表可写成 $gk$，其中 $k\in\ker\phi$。所以 $\phi(gk)=\phi(g)\phi(k)=\phi(g)$。`,
      },
      {
        kicker: "AA-03 // 课堂练习",
        title: "把模 12 的加法降到模 4",
        md: String.raw`考虑 $\phi([x]_{12})=[x]_4$。因为 4 整除 12，换代表不会改变结果。映射的核为 $\{0,4,8\}$，像含全部四个余数类。

例如余数 2 的原像为 $\{2,6,10\}$，恰是核平移 2 得到的集合。`,
        revealTitle: String.raw`为什么这张映射可以保持加法？`,
        revealContent: String.raw`先模 12 相加再模 4，与分别模 4 后相加，结果都等于 $[x+y]_4$。`,
      },
    ],
  }),

  "aa-04": makeMathLesson({
    id: "aa-04",
    code: "AA-04",
    stageTitle: "模块四 · 近世代数（Shoup §7.1–7.4, §17.3）",
    title: "环、整环、理想、商环与多项式环 F[x]",
    subtitle: "从偶数理想和多项式带余除法引入商环，判断试根法的适用范围。",
    duration: "60 分钟",
    objectives: [
      "区分交换环、整环、域与理想/商环 R/I 的概念",
      "掌握多项式环 F[x] 的带余除法、不可约多项式与多项式 ExGCD",
      "熟练在二进制多项式环 F_2[x] 上用异或做多项式加减乘",
    ],
    slides: [
      {
        kicker: "AA-04 // 开场问题",
        title: "哪些性质使偶数可以用来定义模 2？",
        md: "检验两个偶数的差、任意整数乘偶数是否仍为偶数。1 是否在其中？用一个等式说明换掉代表以后乘积的奇偶性保持不变。",
        revealTitle: "这些检验如何对应理想的定义？",
        revealContent: "偶数组成加法子群，并吸收任意整数的乘法。把 a 换成 a＋2k 后，乘积差 (a＋2k)b−ab＝2kb 仍是偶数。",
      },
      {
        kicker: "AA-04 // 推导",
        title: "在多项式环中手算带余除法",
        md: String.raw`在 $\mathbb F_2[x]$ 中，将 $x^3+1$ 除以 $x^2+x+1$。先加上 $x(x^2+x+1)$ 消去三次项，得到 $x^2+x+1$；再加一次除式，余数为零。

因此 $x^3+1=(x+1)(x^2+x+1)$。`,
        revealTitle: String.raw`为什么这里每一次减法都能写成加法？`,
        revealContent: String.raw`在 $\mathbb F_2$ 中 $1+1=0$，所以每个系数都等于自己的加法逆元。`,
      },
      {
        kicker: "AA-04 // 课堂练习",
        title: "商环中的零因子从哪里来",
        md: String.raw`取 $R=\mathbb F_2[x]/(x^2+1)$。在 $\mathbb F_2$ 上 $x^2+1=(x+1)^2$，于是 $[x+1]^2=0$。

类 $[x+1]$ 非零，因为它的次数小于模多项式。因此 $R$ 有一个具体可算的非零零因子。`,
        revealTitle: String.raw`若换用不可约二次多项式会怎样？`,
        revealContent: String.raw`商环成为域。每个非零代表元都与模多项式互素，贝祖等式给出它的乘法逆元。`,
      },
    ],
  }),

  "aa-05": makeMathLesson({
    id: "aa-05",
    code: "AA-05",
    stageTitle: "模块四 · 近世代数（Shoup §19.1–19.3）",
    title: "有限域 F_p 与 F_{p^n} 的构造与唯一性",
    subtitle: "揭开 AES S-Box 面纱：用商环构造有限域 F_{2^8} 并用 Python 亲手实现乘法与求逆。",
    duration: "70 分钟",
    objectives: [
      "说明有限域的阶是素数幂，且给定阶的有限域在同构意义下唯一",
      "理解为什么 AES 选择 F_{2^8} = F_2[x]/(x^8+x^4+x^3+x+1) 而非 ℤ/256ℤ",
      "用 xtime 计算字节乘以 x，再据此实现域乘法，给非零元素求逆",
    ],
    slides: [
      {
        kicker: "AA-05 // 开场问题",
        title: "四个元素里，谁和谁互为乘法逆元？",
        md: "在四元域中取 α²＝α＋1，且 1＋1＝0。写出 α(α＋1)，再给三个非零元素逐一配对。",
        revealTitle: "哪个步骤依赖特征为 2？",
        revealContent: "α²＋α＝(α＋1)＋α＝1，因此 α 与 α＋1 互逆；1 自身为逆。两个 α 相加为 0 用到了特征 2。",
      },
      {
        kicker: "AA-05 // 推导",
        title: "亲手构造四元域的乘法",
        md: String.raw`令 $\alpha$ 为 $x$ 在 $\mathbb F_2[x]/(x^2+x+1)$ 中的类。二次多项式在 0、1 处取值都为 1，故不可约。

四个域元素为 $0,1,\alpha,\alpha+1$。利用 $\alpha^2=\alpha+1$，可算得 $\alpha(\alpha+1)=1$。`,
        revealTitle: "零没有乘法逆元，为什么 AES 的 S 盒仍给它一个输出？",
        revealContent: "在求逆这一步，AES 单独约定 0 映到 0。随后对零字节做仿射变换，线性部分仍为 0，再异或常数 0x63，因此 S 盒给出 0x63。",
      },
      {
        kicker: "AA-05 // 课堂练习",
        title: "同样多的元素可以有不同的运算结构",
        md: String.raw`比较 $\mathbb Z/4\mathbb Z$ 与四元域。前者中 $2\cdot2=0$，后者中任意两个非零元素相乘仍非零。

回到字节，模 256 的平移 $x\mapsto x+1$ 是双射；要对每个非零字节做乘法求逆，需另选合适的代数结构。`,
        revealTitle: String.raw`如何写出字节平移的逆映射？`,
        revealContent: String.raw`在模 256 下取 $y\mapsto y-1$。它将每个输出还原到唯一输入，与该输入是否有乘法逆元无关。`,
      },
    ],
  }),

  "aa-06": makeMathLesson({
    id: "aa-06",
    code: "AA-06",
    stageTitle: "模块四 · 近世代数与 ECC（Boneh–Shoup Ch.15）",
    title: "有限域上的椭圆曲线：点加法、基点阶与点数",
    subtitle: "在同一条小曲线上做点加和倍点，检验基点阶与曲线点数的关系。",
    duration: "70 分钟",
    objectives: [
      "掌握短 Weierstrass 方程、无穷远点 O 与点加/倍点代数公式",
      "用 Hasse 界约束曲线点数，再用基点阶的整除性检验候选值",
      "通过独立计数区分基点阶与整个曲线群的阶",
    ],
    slides: [
      {
        kicker: "AA-06 // 开场问题",
        title: "先验算一个倍点，再判断它属于哪个群",
        md: "在模 97 曲线 y²＝x³＋2x＋3 上取 G＝(3,6)。用斜率 29/12（模 97）求 2G，代回曲线方程。",
        revealTitle: "若另算得 5G 为无穷远点，能确定什么？",
        revealContent: "斜率为 59，倍点为 (80,10)，两边模 97 均得 3。因为 5 为素数且 G 不是单位元，G 的阶为 5。整条曲线的点数仍须另外确定。",
      },
      {
        kicker: "AA-06 // 推导",
        title: "从一条弦推导第三个交点",
        md: String.raw`在奇素数域且特征大于 3 时，取非奇异曲线 $y^2=x^3+ax+b$。过两个横坐标不同的曲线点作直线 $y=\lambda x+c$。

代入曲线方程后得到首一三次多项式，其二次项系数是 $-\lambda^2$。由根与系数关系，三个交点的横坐标之和为 $\lambda^2$。第三个交点关于横轴取负即为两点之和。`,
        revealTitle: String.raw`若两点互为负元，和是什么？`,
        revealContent: String.raw`$P+(-P)=\mathcal O$。若 $P=(x,0)$，则 $P=-P$，此处切线竖直，所以 $2P=\mathcal O$。无穷远点满足 $\mathcal O+P=P$。`,
      },
      {
        kicker: "AA-06 // 课堂练习",
        title: "手算模 7 曲线上的点加",
        md: String.raw`取曲线 $y^2=x^3+2$ 和点 $P=(0,3), Q=(3,1)$。代入可验证两点都在曲线上。斜率为 $(1-3)/(3-0)\equiv4\pmod7$。

$x_{P+Q}=4^2-0-3\equiv6$，$y_{P+Q}=4(0-6)-3\equiv1$，故 $P+Q=(6,1)$。`,
        revealTitle: String.raw`怎样检查计算出的点仍在曲线上？`,
        revealContent: String.raw`$6^3+2=218\equiv1\pmod7$，等于纵坐标 1 的平方。`,
      },
    ],
  }),

  "la-01": makeMathLesson({
    id: "la-01",
    code: "LA-01",
    stageTitle: "模块五 · 线性代数与格（Shoup §13.1, §13.4–13.5）",
    title: "向量空间、线性无关、基与维数（聚焦有限域 F_p）",
    subtitle: "把线性代数从实数迁移到有限域 F_p 与 F_2，警惕 F_2^n 上的自正交直觉反例。",
    duration: "55 分钟",
    objectives: [
      "理解任意域 F 上的向量空间、张成、线性无关、基与维数不变性",
      "理解有限域向量空间 |F_q^n| = q^n 的计数意义",
      "明确区分实数内积空间与有限域向量空间的直觉边界",
    ],
    slides: [
      {
        kicker: "LA-01 // 开场问题",
        title: "把五种份额画出来",
        md: "在模 5 下取 f(x)＝1＋ax，让 a 遍历五个值。将 (f(1),f(2)) 画成点。原点在里面吗？",
        revealTitle: "改变哪个量，会把这条直线平移过原点？",
        revealContent: "取固定秘密为 0，份额变为 (a,2a)，是线性子空间。秘密为 1 时，原来的集合是它平移 (1,1) 后的仿射集。",
      },
      {
        kicker: "LA-01 // 推导",
        title: "怎样证明两个向量构成一组基",
        md: String.raw`在 $\mathbb F_2^2$ 中取 $u=(1,0)$、$v=(1,1)$。若 $au+bv=0$，看第二个坐标得 $b=0$，再看第一个坐标得 $a=0$，故两者线性无关。

给定 $(x,y)$，取 $b=y$、$a=x-y$ 就能表示为 $au+bv$，故它们张成整个空间。`,
        revealTitle: String.raw`向量 $(0,1)$ 在这组基下的坐标是什么？`,
        revealContent: String.raw`坐标为 $(1,1)$，因为 $u+v=(0,1)$。`,
      },
      {
        kicker: "LA-01 // 课堂练习",
        title: "数一数二维空间中的直线",
        md: String.raw`$\mathbb F_3^2$ 有 9 个向量，其中 8 个非零。每条过原点的一维子空间含两个非零向量 $v,2v$，不同直线的非零向量不重合。

因此共有 $8/2=4$ 条过原点的直线。`,
        revealTitle: String.raw`换成 $\mathbb F_2^2$ 有几条？`,
        revealContent: String.raw`共有 3 条。每条只含一个非零向量，正好分别对应 $(1,0),(0,1),(1,1)$。`,
      },
    ],
  }),

  "la-02": makeMathLesson({
    id: "la-02",
    code: "LA-02",
    stageTitle: "模块五 · 线性代数与格（Shoup §14.1–14.5）",
    title: "线性变换、秩、核空间与有限域高斯消元",
    subtitle: "掌握秩-零度定理、矩阵可逆条件，并手写无浮点误差的 F_p 高斯消元求解器。",
    duration: "60 分钟",
    objectives: [
      "掌握核空间 ker(A)、像空间 im(A) 与秩-零度定理",
      "理解方阵在 F_p 上可逆的充要条件 det(A) ≢ 0 (mod p)",
      "实现素域上可逆方阵的消元求解，用增广矩阵判断奇异例是无解还是多解",
    ],
    slides: [
      {
        kicker: "LA-02 // 开场问题",
        title: "同一矩阵，两种右端",
        md: "模 5 下矩阵两行为 (1,2)、(2,4)。给右端 (1,2) 和 (1,3)，先预测解数，再用一次行变换验证。",
        revealTitle: "第二行减去第一行的二倍说明什么？",
        revealContent: "两种情形分别得到 0＝0 和 0＝1。前者任取第二个坐标，第一个由第一行确定，有五解；后者无解。",
      },
      {
        kicker: "LA-02 // 推导",
        title: "每一行对应一个模 17 的约束",
        md: String.raw`讲义例题为 $2x+3y\equiv13$、$5x+y\equiv14\pmod{17}$。由第二式得 $y\equiv14-5x$，代入第一式后得 $-13x\equiv-29\pmod{17}$。

等价于 $4x\equiv5$，而 $4^{-1}\equiv13$，所以 $x\equiv14$，再代回得 $y\equiv12$。`,
        revealTitle: String.raw`如何用原方程独立验算这组答案？`,
        revealContent: String.raw`$2\cdot14+3\cdot12=64\equiv13$，$5\cdot14+12=82\equiv14\pmod{17}$。`,
      },
      {
        kicker: "LA-02 // 课堂练习",
        title: "自由变量怎样决定核的维数",
        md: String.raw`在 $\mathbb F_5$ 上考虑 $T(x,y) = x+2y$。令 $y=t$，则 $T(x,y)=0$ 的解为 $(-2t,t)$，核由一个向量 $(-2,1)$ 生成。

任取 $s$ 都有 $T(s,0)=s$，所以像的维数也是 1。两者之和等于定义域维数 2。`,
        revealTitle: String.raw`方程 $T(x,y)=3$ 有几组解？`,
        revealContent: String.raw`$(3,0)$ 是一组特解，加上核的五个向量得到五组解。每组解都具有形式 $(3-2t,t)$。`,
      },
    ],
  }),

  "la-03": makeMathLesson({
    id: "la-03",
    code: "LA-03",
    stageTitle: "模块五 · 线性代数与格（Regev Lecture 1–2）",
    title: "内积空间、Gram-Schmidt 正交化与行列式几何意义",
    subtitle: "对齐 Regev 讲义符号，掌握正交化系数 μ_{i,j}、勾股分解与平行多面体体积公式。",
    duration: "60 分钟",
    objectives: [
      "掌握欧氏内积、范数与 Cauchy-Schwarz 不等式",
      "熟练写出 Gram-Schmidt 正交化公式与投影系数 μ_{i,j}",
      "理解 |det(B)| = ∏ ||b̃_i|| 及为何正交化向量通常不是格点",
    ],
    slides: [
      {
        kicker: "LA-03 // 开场问题",
        title: "怎样把 (3,4) 分成水平和竖直两部分？",
        md: "从原点向右走 3，再向上走 4，终点是 (3,4)。先只保留沿横轴的一段，剩下的方向是什么？",
        revealTitle: "怎样用内积检查这两个方向垂直？",
        revealContent: "沿横轴是 (3,0)，减去它得到 (0,4)。对应坐标相乘再相加，3 × 0 + 0 × 4 = 0，所以两个方向垂直。",
      },
      {
        kicker: "LA-03 // 推导",
        title: "把一个向量沿已有方向分解",
        md: String.raw`取 $b_1=(1,1)$、$b_2=(2,0)$。投影系数为 $\mu=\langle b_2,b_1\rangle/\|b_1\|^2=2/2=1$。

减去平行分量得到 $\tilde b_2=b_2-b_1=(1,-1)$，与 $b_1$ 点积为零。`,
        revealTitle: String.raw`用底乘高怎样验算平行四边形面积？`,
        revealContent: String.raw`底长 $\sqrt2$，高也是 $\sqrt2$，面积为 2，正好等于原两列组成矩阵的行列式绝对值。`,
      },
      {
        kicker: "LA-03 // 课堂练习",
        title: "减去投影后，还能用原向量的整数倍表示吗？",
        md: String.raw`把上例的第二列换成 $b_2=(1,0)$，投影系数变为 $1/2$，于是 $\tilde b_2=(1/2,-1/2)$。

原基的整数线性组合总有整数坐标，这个正交分量没有整数坐标。面积仍可用原底乘新高来计算。`,
        revealTitle: String.raw`这一次对应的面积是多少？`,
        revealContent: String.raw`$\|b_1\|=\sqrt2$，$\|\tilde b_2\|=1/\sqrt2$，乘积为 1。`,
      },
    ],
  }),

  "la-04": makeMathLesson({
    id: "la-04",
    code: "LA-04",
    stageTitle: "模块五 · 线性代数与格（Regev Lecture 1）",
    title: "格的严格定义、二维高斯归约与 Minkowski 定理",
    subtitle: "理解好基/坏基与幺模变换，严格区分二维精确高斯归约与高维 Minkowski 存在性上界。",
    duration: "70 分钟",
    objectives: [
      "掌握格的整数线性组合定义、幺模矩阵变换与格行列式不变量",
      "对二维整数基或可以统一清分母的有理基，用高斯归约求最短非零向量",
      "理解 Minkowski 第一定理给出的高维最短向量长度上界",
    ],
    slides: [
      {
        kicker: "LA-04 // 开场问题",
        title: "基已按长度排序，投影系数恰为 ±1/2 时可以停下吗？",
        md: "取 b₁＝(2,0)，b₂＝(1,2)。比较 b₂ 和 b₂−b₁ 的长度，然后重新算投影系数。",
        revealTitle: "为什么在半单位边界可以停止？",
        revealContent: "两向量长度都为 √5，系数从 1/2 变为 −1/2。基已按长度排列，系数绝对值至多 1/2，已满足二维归约条件。",
      },
      {
        kicker: "LA-04 // 推导",
        title: "整数列变换怎样保留整个格",
        md: String.raw`取格基 $b_1=(2,0)$、$b_2=(5,1)$。将第二列替换为 $b'_2=b_2-2b_1=(1,1)$。

新列是旧列的整数线性组合，旧列也可用 $b_2=b'_2+2b_1$ 恢复，因此两组基生成同一格。基的行列式绝对值均为 2。`,
        revealTitle: String.raw`最短非零向量的长度是多少？`,
        revealContent: String.raw`格中每个向量的两个坐标同奇偶，长度 1 的整数向量均不在其中。$(1,1)$ 的长度为 $\sqrt2$，达到最小值。`,
      },
      {
        kicker: "LA-04 // 课堂练习",
        title: "Minkowski 证明为什么先取一半",
        md: String.raw`设 $K$ 为原点对称凸体，体积大于 $2^n\det L$。半尺度凸体 $K/2$ 的体积大于 $\det L$。Blichfeldt 原理给出 $u,v\in K/2$，其差为非零格向量。

$2u$ 与 $-2v$ 同属 $K$；两者中点 $u-v$ 因凸性也在 $K$ 内。`,
        revealTitle: String.raw`若直接取原凸体中的两点，差还一定在里面吗？`,
        revealContent: String.raw`半径 1.2 的圆内有 $(1,0)$ 和 $(-1,0)$。它们的差 $(2,0)$ 在圆外，说明半尺度这一步至关重要。`,
      },
    ],
  }),

  "la-05": makeMathLesson({
    id: "la-05",
    code: "LA-05",
    stageTitle: "模块五 · 线性代数与格（Regev `regev-lll.pdf` 全文）",
    title: "LLL 格基归约：交换、近似保证与终止",
    subtitle: "严格对照 Regev 讲义推导尺寸归约、Lovász 条件、2^{(n-1)/2} 近似因子与势能终止证明。",
    duration: "75 分钟",
    objectives: [
      "牢记 LLL 归约基的两条定义：尺寸归约 |μ_{i,j}| ≤ 1/2 与 Lovász 条件",
      "独立推导 δ = 3/4 下的 2^{(n-1)/2} 近似短向量上界",
      "用前缀体积说明尺寸归约保持势能、交换使势能下降，并给出整数基的交换次数上界",
    ],
    slides: [
      {
        kicker: "LA-05 // 开场问题",
        title: "尺寸检查通过，为什么还要交换？",
        md: "取 δ＝3/4，两根基为 (3,0)、(1,1)。先算 μ，再比较 δ‖b₁‖² 与 ‖b₂‖²。预测交换后基本平行四边形的面积和第一根向量的长度。",
        revealTitle: "哪一个量下降？",
        revealContent: "μ＝1/3，通过尺寸检查。27/4 大于 2，Lovász 条件失败。交换后面积仍为 3；二维前缀势等于首向量长度，从 3 降到 √2。",
      },
      {
        kicker: "LA-05 // 推导",
        title: "从相邻正交长度推到首向量的上界",
        md: String.raw`取 $\delta=3/4$。尺寸归约保证 $|\mu_{i+1,i}|\le1/2$，结合 Lovász 条件与正交性得到 $\|\tilde b_{i+1}\|^2\ge(3/4-1/4)\|\tilde b_i\|^2$。

逐项相乘得 $\|b_1\|\le2^{(k-1)/2}\|\tilde b_k\|$。取最短非零格向量 $v$，设它最后一个非零基系数的下标为 $k$。投影给出 $\|\tilde b_k\|\le\|v\|=\lambda_1$。再用 $k\le n$，便得 $\|b_1\|\le2^{(n-1)/2}\lambda_1$。`,
        revealTitle: String.raw`这里用到了格系数的哪个性质？`,
        revealContent: String.raw`最高非零系数为整数，其绝对值至少为 1；把向量投影到前 $k-1$ 根基张成空间的正交补即可看出这一点。`,
      },
      {
        kicker: "LA-05 // 课堂练习",
        title: "在五维单位格上比较保证与实测",
        md: String.raw`取 $\mathbb Z^5$ 的五根标准单位向量为基。各投影系数均为 0，正交分量长度都为 1，已满足 LLL 条件。

定理保证首向量长度至多为 $4\lambda_1$，而这里实际只有 $\lambda_1=1$。`,
        revealTitle: String.raw`换成 500 维标准基，实际结果如何？`,
        revealContent: String.raw`条件仍逐项成立。首向量长度仍为 1，并且仍是精确最短长度。维度影响通用上界，具体输入决定实际结果。`,
      },
    ],
  }),
};

const additionalMaterials = {
  ...SYMMETRIC_LESSONS, ...LATTICE_LESSONS, ...RESEARCH_LESSONS,
  ...PUBLIC_KEY_LESSONS, ...REPRESENTATION_LESSONS, ...SHARING_LESSONS, ...QKD_LESSONS,
};

const byId = new Map(STAGES.flatMap((stage) => stage.lessons.map((lesson) => [
  lesson.id, { ...lesson, stageId: stage.id, stageCode: stage.code, stageTitle: stage.title },
])));

export const LEARNING_PATH = READING_GROUPS.map((group, index) => ({
  title: group.title,
  summary: group.intro,
  lessons: group.ids.map((id) => ({ ...byId.get(id), step: index + 1 })),
}));

export const LESSONS = Object.fromEntries(getAllLessons().map((entry) => [
  entry.id,
  mathLessons[entry.id] ?? makeMathLesson({ ...entry, ...additionalMaterials[entry.id] }),
]));

export function getAllLessons() {
  return LEARNING_PATH.flatMap((group) => group.lessons);
}
