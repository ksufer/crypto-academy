export const LATTICE_LESSONS = {
  "la-06": {
    objectives: [
      "写出搜索 LWE 与判定 LWE 的输入、目标和采样条件",
      "按模圆距离判断解码边界，并从误差分布推导出尾概率上界",
      "把标量、多项式环与模格上的带误差等式对应到 ML-KEM 的三个接口",
    ],
    slides: [
      {
        kicker: "LA-06 // LWE 样本",
        title: "秘密固定，每行独立重采",
        md: String.raw`取 $q=17,s=(2,3),a=(1,2),e=1$，算出 $b=\langle a,s\rangle+e=9$。多行样本共用同一个秘密，但每行各自独立重抽均匀向量与误差。`,
        revealTitle: "判定实验拿什么和真实样本对比？",
        revealContent: String.raw`对比 $(A,As+e)$ 与 $(A,u)$。两边的 $A$ 服从相同分布，第二种里的 $u$ 是独立均匀随机向量。`,
      },
      {
        kicker: "LA-06 // 正确性",
        title: "沿模 17 的圆周量距离",
        md: String.raw`两个比特中心分别设在 0 和 8。接收方拿到 $u=(1,2),v=1$，代入秘密 $s=(2,3)$ 算出残差 $v-\langle u,s\rangle\equiv10$。`,
        revealTitle: "10 会解成哪一位？4 又会怎样？",
        revealContent: String.raw`10 离 8 只有 2 步、离 0 有 7 步，解为 1；4 到两中心等距（都是 4 步），需要平局规则。只要总误差绝对值严格小于 4，就能唯一正确解码。`,
      },
      {
        kicker: "LA-06 // 误差分布",
        title: "四枚硬币的尾事件",
        md: String.raw`四个独立均匀的 $\pm1$ 相加得到总误差 $E$。先数出 $|E|\ge4$ 的组合数，再和指数尾界 $2e^{-2}$ 对比。`,
        revealTitle: "平局判 0 时，这两种尾部结果都会译错吗？",
        revealContent: String.raw`发 0 时，两个边界落点 4、13 都判 0。发 1 时，落在 4 会错，落在 12 仍正确。若两个比特等可能且与噪声独立，32 种组合只错 1 次，失败率是 $1/32$。尾概率 $2/16$ 给出了上界。若四项共用一次抛币，误差恒为 $\pm4$，尾概率变成 1，原先拆分期望的独立性也随之消失。`,
      },
      {
        kicker: "LA-06 // 读标准",
        title: "ML-KEM 的一次封装往返",
        md: String.raw`画出 KeyGen、Encaps、Decaps 三个接口框，在箭头上标出封装密钥、密文和共享密钥；再给底层带误差矩阵关系标上系数环。`,
        revealTitle: "从 ML-KEM-512 升到 ML-KEM-768，模秩怎么变？",
        revealContent: String.raw`模秩 $k$ 从 2 升到 3，两者共用同一个环 $\mathbb Z_{3329}[X]/(X^{256}+1)$。模秩、噪声参数和压缩配置均由标准参数集固定。`,
      },
    ],
  },
};
