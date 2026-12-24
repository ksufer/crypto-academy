import { PROJECT_PHASES } from "./data/finite-project.js";
import { finiteBlock } from "./quantum-models.js";
import { getProofDraft, setProofDraft, showToast } from "./state.js";
import { renderMarkdownMath } from "./rich.js";

const key = (name) => `finite-project-${name}`;
const notes = (phase) => getProofDraft(key(phase.id));
const checkKey = (phase, index) => key(`${phase.id}-check-${index}`);
const checked = (phase, index) => getProofDraft(checkKey(phase, index)) === "yes";
const title = "抽检越多，净增密钥越多吗？";
const renderDraft = (text) => renderMarkdownMath(text, { allowHtml: false });

function projectScore() {
  return PROJECT_PHASES.reduce((score, phase) => {
    if (!notes(phase).trim()) return score;
    return score + phase.rubric.reduce((sum, [points], i) => sum + (checked(phase, i) ? points : 0), 0);
  }, 0);
}

export function researchRows(exponent = 40) {
  const rows = [];
  for (const design of ["fixed_n", "fixed_total"]) {
    for (let k = 400; k <= 3600; k += 400) {
      const n = design === "fixed_n" ? 2100 : 4100 - k;
      const errors = k / 400;
      rows.push({ design, n, k, errors, exponent, ...finiteBlock({ n, k, errors, exponent }) });
    }
  }
  return rows;
}

function csv(rows) {
  const lines = ["design,n,k,errors,b,passed,mu,entropy_bound,length,net"];
  for (const row of rows) {
    lines.push([row.design, row.n, row.k, row.errors, row.exponent, row.accepted ? "True" : "False",
      row.margin, row.bound, row.length, row.net].join(","));
  }
  return lines.join("\n") + "\n";
}

function report(exponent) {
  const rows = researchRows(exponent);
  const sections = PROJECT_PHASES.map((phase) => `## ${phase.section}\n\n${notes(phase).trim() || "（待撰写）"}`);
  const table = rows.map((r) => `| ${r.design === "fixed_n" ? "甲" : "乙"} | ${r.n} | ${r.k} | ${r.errors} | ${r.margin.toFixed(6)} | ${r.bound.toFixed(3)} | ${r.length} | ${r.net} |`);
  return `# ${title}

${sections.join("\n\n")}

## 附录 · 课堂对照实验

甲组固定 n=2100，乙组固定 n+k=4100。理想单光子，制备质量 q=1。测试阈值 0.5%，ε=2^(-${exponent})，提取参数为 2^(-41)，正确性预算为 2^(-31)。本表各行均通过测试，并假定其余检查成功。扣除纠错、验证、提取余量共 232 位，另耗 64 位旧密钥。B 为扣除前的熵下界，单位为位。表内小数仅用于显示，计算使用完整精度。

复算命令　python qkd-check.py --report --exponent ${exponent}

| 组 | n | k | 错误数 | μ | B | 输出（位） | 净增（位） |
|---|---:|---:|---:|---:|---:|---:|---:|
${table.join("\n")}

## 文献

M. Tomamichel, C. C. W. Lim, N. Gisin, R. Renner. [Tight Finite-Key Analysis for Quantum Cryptography](https://arxiv.org/abs/1103.4130). 表 I、式 (3)、表 II、补充材料定理 2 的式 (S3) 与 (S4)。
`;
}

function download(filename, type, text) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function drawComparison(canvas, rows, selected) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  const x = (k) => 41 + (width - 66) * (k - 400) / 3200;
  const y = (net) => 20 + (height - 56) * (800 - net) / 900;
  ctx.font = '12px "Cascadia Mono", Consolas, monospace';
  ctx.textBaseline = "middle";
  for (const value of [0, 200, 400, 600, 800]) {
    ctx.fillStyle = "#acb8c8";
    ctx.textAlign = "right";
    ctx.fillText(value, 33, y(value));
    ctx.fillStyle = value ? "#333b46" : "#778394";
    ctx.fillRect(41, y(value), width - 66, 1);
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "#bac4cf";
  for (let k = 400; k <= 3600; k += width < 430 ? 800 : 400) ctx.fillText(k, x(k), height - 17);
  ctx.fillStyle = "#ffffff30";
  ctx.fillRect(x(selected) - 1, 12, 2, height - 42);
  for (const design of ["fixed_n", "fixed_total"]) {
    const group = rows.filter((r) => r.design === design);
    const fixed = design === "fixed_n";
    ctx.strokeStyle = ctx.fillStyle = fixed ? "#27deeb" : "#fffa00";
    ctx.setLineDash(fixed ? [] : [6, 4]);
    ctx.lineWidth = 2.25;
    ctx.beginPath();
    for (const row of group) ctx.lineTo(x(row.k), y(row.net));
    ctx.stroke();
    ctx.setLineDash([]);
    for (const row of group) {
      const radius = row.k === selected ? 6 : 3;
      ctx.beginPath();
      if (fixed) ctx.arc(x(row.k), y(row.net), radius, 0, 2 * Math.PI);
      else ctx.rect(x(row.k) - radius, y(row.net) - radius, 2 * radius, 2 * radius);
      ctx.fill();
    }
  }
}

function experimentPanel() {
  return `<section class="panel section-card study-experiment">
    <h2>每轮净增长与测试位数</h2>
    <div class="project-tools field">
      <label for="budget">统计参数 b</label>
      <select id="budget">
        <option value="30">30</option><option value="40">40（基准）</option><option value="50">50</option>
      </select>
      <button type="button" class="button quiet" id="export-data">下载 18 行 CSV</button>
      <a class="button quiet" href="content/labs/qkd-check.py" download>下载 Python 程序</a>
    </div>
    <figure class="project-chart">
      <figcaption>纵轴为净增位数，横轴为测试位 k</figcaption>
      <canvas role="img" aria-label="甲组固定成钥数与乙组固定总位数的净增长比较，数据见下表"></canvas>
      <div class="project-legend"><span>● 甲　固定 n</span><span>■ 乙　固定 n + k</span></div>
    </figure>
    <label for="test-count">选择对照行　<strong id="selected-k"></strong></label>
    <input id="test-count" type="range" min="400" max="3600" step="400" value="2000">
    <div id="comparison" aria-live="polite"></div>
    <details>
      <summary>查看完整数据和复算命令</summary>
      <div id="all-data" class="table-scroll"></div>
      <p>将下载的脚本放在当前目录，运行 <code id="experiment-command"></code>。输出为 CSV，可比较每个中间值。</p>
    </details>
  </section>`;
}

function mountExperiment(root, budget, onBudgetChange) {
  const selector = root.querySelector("#budget");
  const slider = root.querySelector("#test-count");
  const canvas = root.querySelector(".project-chart canvas");
  selector.value = String(budget);
  let rows = researchRows(budget);

  function displayRow() {
    const k = slider.valueAsNumber;
    root.querySelector("#selected-k").textContent = `k = ${k}`;
    slider.setAttribute("aria-valuetext", `${k} 个测试位`);
    root.querySelector("#comparison").innerHTML = rows.filter((r) => r.k === k).map((r) => `
      <p><strong>${r.design === "fixed_n" ? "甲" : "乙"}组 · 净增 ${r.net} 位</strong>　n = ${r.n}，误码 ${r.errors} 个，μ ≈ ${r.margin.toFixed(6)}，B ≈ ${r.bound.toFixed(3)} 位，输出 ${r.length} 位。</p>`).join("");
    drawComparison(canvas, rows, k);
  }
  function refreshTable() {
    root.querySelector("#experiment-command").textContent = `python qkd-check.py --report --exponent ${selector.value}`;
    root.querySelector("#all-data").innerHTML = `<table class="data-table">
      <thead><tr><th>组</th><th>n</th><th>k</th><th>误码</th><th>μ</th><th>B</th><th>输出</th><th>净增</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><td>${r.design === "fixed_n" ? "甲" : "乙"}</td><td>${r.n}</td><td>${r.k}</td>
        <td>${r.errors}</td><td>${r.margin.toFixed(6)}</td><td>${r.bound.toFixed(3)}</td><td>${r.length}</td><td>${r.net}</td></tr>`).join("")}</tbody>
    </table>`;
  }
  selector.addEventListener("change", () => {
    const value = Number(selector.value);
    onBudgetChange(value);
    rows = researchRows(value);
    refreshTable();
    displayRow();
  });
  slider.addEventListener("input", displayRow);
  root.querySelector("#export-data").addEventListener("click", () => {
    download(`qkd-comparison-b${selector.value}.csv`, "text/csv;charset=utf-8", csv(rows));
  });
  const observer = new ResizeObserver(displayRow);
  observer.observe(canvas);
  refreshTable();
  displayRow();
  return () => observer.disconnect();
}

export function renderResearch(root, phaseId, pageHead) {
  const index = Math.max(0, PROJECT_PHASES.findIndex((phase) => phase.id === phaseId));
  const phase = PROJECT_PHASES[index];
  const next = PROJECT_PHASES[index + 1];
  const budget = Number(getProofDraft(key("budget")));
  let exponent = [30, 40, 50].includes(budget) ? budget : 40;

  root.innerHTML = `
    ${pageHead({
      kicker: "科研项目 · 有限密钥分析",
      ghost: "QKD",
      title,
      desc: "核对一篇论文中的相对速率，独立证明计数界，再用两组数据写一份可复算的报告。",
      actions: '<a class="button dark" href="#/learn/qf-01">回看有限密钥讲义</a>',
    })}
    <nav aria-label="科研步骤" class="project-nav">
      ${PROJECT_PHASES.map((part, i) => `<a href="#/research/${part.id}"
        ${i === index ? 'aria-current="step"' : ""}>${i + 1}. ${part.name}</a>`).join("")}
    </nav>
    <div class="learn-layout research-layout">
      <div class="prose">
        <article class="panel section-card">
          <h2>${phase.title}</h2>
          <div class="md-body">${renderMarkdownMath(phase.guide)}</div>
        </article>
        ${phase.id === "experiment" ? experimentPanel() : ""}
        <section class="panel section-card project-editor">
          <h2><label for="project-notes">${phase.label}</label></h2>
          <textarea id="project-notes" rows="7" aria-describedby="draft-status" placeholder="${phase.placeholder}"></textarea>
          <p id="draft-status" role="status">草稿保存在当前浏览器，随学习进度一起导出。支持 Markdown 和数学公式。</p>
          <details class="project-reference">
            <summary>写完再看参考思路</summary>
            <div class="md-body">${renderMarkdownMath(phase.reference)}</div>
          </details>
        </section>
      </div>
      <aside class="prose">
        <section class="panel project-checks">
          <div class="panel-head"><h3>本步自评</h3><span class="mono" id="phase-score"></span></div>
          <div class="panel-body">
            ${phase.rubric.map(([points, requirement], i) => `<label>
              <input type="checkbox" data-check="${i}" ${checked(phase, i) ? "checked" : ""}>
              <span>${requirement}（${points} 分）</span>
            </label>`).join("")}
            <p id="project-score" role="status"></p>
            ${next ? `<a class="button primary" href="#/research/${next.id}">下一步 · ${next.name}</a>`
              : `<p id="report-config"></p><button type="button" id="export-report" class="button primary">导出 Markdown 报告</button>`}
          </div>
        </section>
        <section class="panel project-links">
          <div class="panel-head"><h3>对照材料</h3></div>
          <div class="panel-body">
            <a href="https://arxiv.org/pdf/1103.4130" target="_blank" rel="noopener">原论文与补充材料 ↗</a>
            <a href="#/learn/qd-03/04">怎样记录一篇论文的假设</a>
            <a href="#/learn/qi-01/04">条件最小熵</a>
            <a href="#/learn/qf-01/04">有限密钥实验台</a>
          </div>
        </section>
      </aside>
    </div>
    ${!next ? `<article class="panel section-card report-preview">
      <h2>报告预览</h2><div class="md-body" id="project-preview"></div></article>` : ""}
  `;

  const textarea = root.querySelector("#project-notes");
  textarea.value = notes(phase);
  const checkboxes = root.querySelectorAll("[data-check]");
  const preview = root.querySelector("#project-preview");

  function refresh() {
    const filled = Boolean(textarea.value.trim());
    const total = phase.rubric.reduce((sum, [points]) => sum + points, 0);
    let earned = 0;
    checkboxes.forEach((input, i) => {
      input.disabled = !filled;
      if (filled && input.checked) earned += phase.rubric[i][0];
    });
    root.querySelector("#phase-score").textContent = `${earned} / ${total}`;
    const drafted = PROJECT_PHASES.filter((part) => notes(part).trim()).length;
    root.querySelector("#project-score").textContent = filled
      ? `已写 ${drafted}/4 节，合计自评 ${projectScore()}/100 分。`
      : "先在正文区写下推理，再逐项核对得分。";
    if (preview) {
      root.querySelector("#report-config").textContent = `附表使用 b = ${exponent}。导出前请核对正文与附表的参数。`;
      preview.innerHTML = renderDraft(report(exponent));
    }
  }

  function save(field, value) {
    const ok = setProofDraft(field, value);
    root.querySelector("#draft-status").textContent = ok
      ? "已保存到当前浏览器，可随学习进度导出。"
      : "本地保存失败，请立即导出学习进度，避免刷新后丢失。";
  }

  textarea.addEventListener("input", () => {
    save(key(phase.id), textarea.value);
    if (!textarea.value.trim()) {
      checkboxes.forEach((input, i) => {
        input.checked = false;
        save(checkKey(phase, i), "");
      });
    }
    refresh();
  });
  checkboxes.forEach((input, i) => input.addEventListener("change", () => {
    save(checkKey(phase, i), input.checked ? "yes" : "");
    refresh();
  }));
  root.querySelector("#export-report")?.addEventListener("click", () => {
    download("有限密钥复算报告.md", "text/markdown;charset=utf-8", report(exponent));
    showToast("已导出报告和实验附表");
  });
  refresh();
  if (phase.id === "experiment") {
    return mountExperiment(root, exponent, (value) => {
      exponent = value;
      save(key("budget"), String(value));
    });
  }
  return null;
}
