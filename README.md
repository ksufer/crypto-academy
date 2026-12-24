# Crypto Academy · 现代密码学学习与实验

从 **17 除以 5 还剩几** 开始，逐步学会读数学证明、核对密码协议、复算论文中的实验数据。全站为中文讲义，按先修知识排成 12 步，共 42 讲、192 个小节。每节有能暂停和逐步播放的动画。

## 在本地打开

在 GitHub 点击 **Code → Download ZIP**，解压后进入含有 `site` 目录的项目根目录。用 Python 3.10 或更高版本运行下面的命令。

```sh
python -m http.server 8011 --bind 127.0.0.1 --directory site
```

浏览器打开 [http://127.0.0.1:8011/](http://127.0.0.1:8011/)。如果系统中的命令是 `python3`，请把上面的 `python` 换成 `python3`。讲义通过 HTTP 加载，公式渲染库与字体随项目提供。

## 从哪里开始

| 学习目标 | 入口与建议 |
|---|---|
| 第一次学密码学 | 从 [NT-01 · 整除、余数和最大公约数](site/content/lessons/nt-01.md) 开始。先算一遍，再展开证明。每讲有一道课前题，遇到困难可以回看相关小节。 |
| 系统自学 | 按[初学路线](docs/learning-path.md)读完 12 步。也可切换到八个专题模块，按主题查找课程。 |
| 快速了解量子密钥分发 | 首页选择“量子密钥速学”。用 45 分钟完成四段选读，再做五分钟自测。完整十讲从 [QM-01 · 量子比特](site/content/lessons/qm-01.md) 开始。 |
| 练习与测验 | 185 道练习包括概念辨析、基础计算、独立推导、综合应用和 CTF 数据处理题。八套模块试卷和一套速学卷支持限时作答及错题复盘。 |
| 课堂演示 | 共 156 页课件。按左右方向键翻页，`A` 打开动画，支持实验的课程可按 `L` 调整参数，`Esc` 退出。 |

## 试一次有限密钥实验

在本地课程中打开 [QF-01 · 有限密钥分析](site/content/lessons/qf-01.md)，点击“本讲实验”。把 2,000 个测试位中的错误数从 8 改成 10，再改成 11。保持阈值不变，观察哪一次会中止，以及密钥库存怎样变化。

![有限密钥实验。测试位、错误数和统计参数可调，图中显示 488 位输出和 424 位净增长。](docs/finite-key.png)

侧栏的“科研项目”提供原论文定位、计数证明、两组对照实验和报告模板。可以把实验表导出为 CSV，或把四步笔记连同附表导出成 Markdown。以下命令使用 Python 标准库复算课程示例和对照数据。

```sh
python site/content/labs/qkd-check.py
python site/content/labs/qkd-check.py --report --exponent 40
```

## 进度与隐私

学习进度、答题记录、证明和报告草稿保存在当前浏览器的本地存储中。换浏览器或设备时可用侧栏的“导出进度”和“导入进度”迁移。导出的 JSON 包含自己的作答与笔记，请将它保存在个人目录。打开教材或论文链接时，浏览器会访问相应的第三方网站。

## 项目检查

在项目根目录运行以下检查。公开版使用 Python 3.13 和 Node.js 26 验证。

```sh
python tools/verify_content.py
node --test tools/*.test.mjs
```

`site/content/lessons` 存放 Markdown 讲义，`site/js/data` 存放学习路线、课件、题目和试卷。浏览器回归脚本见 [学习流程检查](tools/check-study-flow.cjs)和[动画布局检查](tools/check-animation-layout.cjs)。

## 第三方资源

公式与字体使用 [KaTeX 0.19.1](site/vendor/katex/LICENSE)，Markdown 使用 [Marked 18.4.0](site/vendor/marked/LICENSE)。相应的版权与许可说明随源码一同提供。讲义在相关章节列出教材、论文和规范出处。
