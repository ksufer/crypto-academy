/**
 * labs.js — 交互式密码实验台组件（可嵌入课程页，也可在讲课模式中一键弹窗演示）
 */

import { egcdTrace, modInverse, solveLinearCongruence } from "./crypto.js";

function parseBigIntSafe(raw) {
  const cleaned = String(raw ?? "").trim().replace(/[_\s,]/g, "");
  if (!/^-?\d+$/.test(cleaned)) return null;
  try {
    return BigInt(cleaned);
  } catch {
    return null;
  }
}

export function renderExgcdLab(container, lessonId) {
  if (!container) return;
  const [a, b] = lessonId === "nt-01" ? [17, 5] : lessonId === "nt-02" ? [21, 15] : [17, 3120];
  container.innerHTML = `
    <div class="panel lab-panel">
      <div class="panel-head">
        <div>
          <span class="kicker">// INTERACTIVE LAB</span>
          <h3>辗转相除与同余方程</h3>
        </div>
        <div class="tabs-pill" role="tablist" aria-label="实验台模式">
          <button class="tab-btn active" data-lab-tab="exgcd" role="tab" aria-selected="true">最大公约数</button>
          <button class="tab-btn" data-lab-tab="modinv" role="tab" aria-selected="false">模逆元求逆</button>
          <button class="tab-btn" data-lab-tab="linear" role="tab" aria-selected="false">线性同余求解</button>
        </div>
      </div>
      <div class="panel-body">
        <div id="lab-pane-exgcd">
          <div class="lab-controls">
            <div class="field">
              <label for="lab-a">整数 a（支持任意大整数）</label>
              <input id="lab-a" value="${a}" autocomplete="off">
            </div>
            <div class="field">
              <label for="lab-b">整数 b</label>
              <input id="lab-b" value="${b}" autocomplete="off">
            </div>
            <button class="button primary" id="lab-run-exgcd">推演步骤</button>
          </div>
          <div class="lab-presets">
            <span class="kicker">快捷案例：</span>
            <button class="preset-chip" data-preset-a="17" data-preset-b="5">余数 (17, 5)</button>
            <button class="preset-chip" data-preset-a="21" data-preset-b="15">回代 (21, 15)</button>
            <button class="preset-chip" data-preset-a="17" data-preset-b="3120">长表 (17, 3120)</button>
            <button class="preset-chip" data-preset-a="23" data-preset-b="9">独立练习 (23, 9)</button>
            <button class="preset-chip" data-preset-a="66528" data-preset-b="52920">非互素 (66528, 52920)</button>
          </div>
          <div id="lab-exgcd-out"></div>
        </div>

        <div id="lab-pane-modinv" hidden>
          <div class="lab-controls">
            <div class="field">
              <label for="lab-inv-a">底数 a</label>
              <input id="lab-inv-a" value="17" autocomplete="off">
            </div>
            <div class="field">
              <label for="lab-inv-m">模数 m（m &gt; 1）</label>
              <input id="lab-inv-m" value="3120" autocomplete="off">
            </div>
            <button class="button primary" id="lab-run-inv">求模逆元</button>
          </div>
          <div class="lab-presets">
            <span class="kicker">快捷案例：</span>
            <button class="preset-chip" data-inv-a="3" data-inv-m="13">3⁻¹ mod 13</button>
            <button class="preset-chip" data-inv-a="17" data-inv-m="3120">长表 17⁻¹ mod 3120</button>
            <button class="preset-chip" data-inv-a="6" data-inv-m="15">无解示例 6⁻¹ mod 15</button>
          </div>
          <div id="lab-inv-out"></div>
        </div>

        <div id="lab-pane-linear" hidden>
          <div class="lab-controls cols-3">
            <div class="field">
              <label for="lab-lin-a">系数 a</label>
              <input id="lab-lin-a" value="14" autocomplete="off">
            </div>
            <div class="field">
              <label for="lab-lin-b">常数 b</label>
              <input id="lab-lin-b" value="21" autocomplete="off">
            </div>
            <div class="field">
              <label for="lab-lin-m">模数 m（m &gt; 1）</label>
              <input id="lab-lin-m" value="35" autocomplete="off">
            </div>
            <button class="button primary" id="lab-run-lin">求解方程</button>
          </div>
          <div class="lab-presets">
            <span class="kicker">快捷案例：</span>
            <button class="preset-chip" data-lin-a="14" data-lin-b="21" data-lin-m="35">多解：14x ≡ 21 (mod 35)</button>
            <button class="preset-chip" data-lin-a="6" data-lin-b="1" data-lin-m="15">无解：6x ≡ 1 (mod 15)</button>
            <button class="preset-chip" data-lin-a="17" data-lin-b="1" data-lin-m="3120">唯一解：17x ≡ 1 (mod 3120)</button>
          </div>
          <div id="lab-lin-out"></div>
        </div>
      </div>
    </div>
  `;

  const paneExgcd = container.querySelector("#lab-pane-exgcd");
  const paneInv = container.querySelector("#lab-pane-modinv");
  const paneLin = container.querySelector("#lab-pane-linear");
  const tabBtns = container.querySelectorAll("[data-lab-tab]");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.labTab;
      tabBtns.forEach((b) => {
        const active = b.dataset.labTab === target;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      paneExgcd.hidden = target !== "exgcd";
      paneInv.hidden = target !== "modinv";
      paneLin.hidden = target !== "linear";
    });
  });

  const runExgcd = () => {
    const a = parseBigIntSafe(container.querySelector("#lab-a").value);
    const b = parseBigIntSafe(container.querySelector("#lab-b").value);
    const out = container.querySelector("#lab-exgcd-out");
    if (a === null || b === null) {
      out.innerHTML = `<div class="feedback-msg err">请输入合法整数（支持正负号与任意位数大整数）。</div>`;
      return;
    }
    if (a === 0n && b === 0n) {
      out.innerHTML = `<div class="feedback-msg err">a 和 b 不能同时为 0。</div>`;
      return;
    }
    const res = egcdTrace(a, b);
    const check = res.a * res.x + res.b * res.y;
    const rows = res.steps
      .map((st, idx) => {
        const isAnswer = idx === res.steps.length - 2;
        return `
          <tr class="${isAnswer ? "row-highlight" : ""}">
            <td>${st.step}</td>
            <td>${st.q === null ? "—" : st.q.toString()}</td>
            <td>${st.r.toString()}</td>
            <td>${st.s.toString()}</td>
            <td>${st.t.toString()}</td>
            <td>${st.note}</td>
          </tr>
        `;
      })
      .join("");

    out.innerHTML = `
      <div class="lab-result">
        <div class="lab-result-main">gcd(${res.a}, ${res.b}) = ${res.g}</div>
        <div class="lab-result-sub">先看余数列，最后一个非零数就是最大公约数。再看同一行的 s 和 t，代回原数检查。</div>
        <div class="lab-result-sub mono">
          贝祖等式：(${res.a}) × (${res.x}) + (${res.b}) × (${res.y}) = ${check}
          ${res.g === 1n ? ` · 互素 ✓` : ` · 不互素（公因子 ${res.g}）`}
        </div>
      </div>
      <div style="overflow-x:auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>步</th>
              <th>商 q</th>
              <th>余数 r</th>
              <th>系数 s</th>
              <th>系数 t</th>
              <th>当前除法关系</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  };

  const runInv = () => {
    const a = parseBigIntSafe(container.querySelector("#lab-inv-a").value);
    const m = parseBigIntSafe(container.querySelector("#lab-inv-m").value);
    const out = container.querySelector("#lab-inv-out");
    if (a === null || m === null) {
      out.innerHTML = `<div class="feedback-msg err">请输入合法整数。</div>`;
      return;
    }
    const res = modInverse(a, m);
    if (!res.ok) {
      out.innerHTML = `<div class="feedback-msg err">${res.reason}</div>`;
      return;
    }
    const prod = res.a * res.inv;
    const rem = prod % res.m;
    out.innerHTML = `
      <div class="lab-result">
        <div class="lab-result-main">${a}⁻¹ mod ${m} = ${res.inv}</div>
        <div class="lab-result-sub mono">
          验算：${res.a} × ${res.inv} = ${prod} ≡ ${rem} (mod ${res.m}) ✓
        </div>
      </div>
    `;
  };

  const runLin = () => {
    const a = parseBigIntSafe(container.querySelector("#lab-lin-a").value);
    const b = parseBigIntSafe(container.querySelector("#lab-lin-b").value);
    const m = parseBigIntSafe(container.querySelector("#lab-lin-m").value);
    const out = container.querySelector("#lab-lin-out");
    if (a === null || b === null || m === null) {
      out.innerHTML = `<div class="feedback-msg err">请输入合法整数。</div>`;
      return;
    }
    let res;
    try {
      res = solveLinearCongruence(a, b, m);
    } catch (err) {
      out.innerHTML = `<div class="feedback-msg err">求解失败：${err?.message || "输入异常"}</div>`;
      return;
    }
    if (!res.ok) {
      out.innerHTML = `<div class="feedback-msg err">${res.reason}</div>`;
      return;
    }
    const solText = res.solutions.map((s) => s.toString()).join(", ") + (res.truncated ? ", …" : "");
    out.innerHTML = `
      <div class="lab-result">
        <div class="lab-result-main">共有 ${res.count} 个解 · 通解：x ≡ ${res.base} (mod ${res.step})</div>
        <div class="lab-result-sub mono">
          化简依据：gcd(${a}, ${m}) = ${res.gcd}，同除以 ${res.gcd} 得步长 m/d = ${res.step}<br>
          模 ${m} 下的解集：{ ${solText} }
        </div>
      </div>
    `;
  };

  container.querySelector("#lab-run-exgcd").addEventListener("click", runExgcd);
  container.querySelector("#lab-run-inv").addEventListener("click", runInv);
  container.querySelector("#lab-run-lin").addEventListener("click", runLin);

  container.querySelectorAll("[data-preset-a]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelector("#lab-a").value = btn.dataset.presetA;
      container.querySelector("#lab-b").value = btn.dataset.presetB;
      runExgcd();
    });
  });
  container.querySelectorAll("[data-inv-a]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelector("#lab-inv-a").value = btn.dataset.invA;
      container.querySelector("#lab-inv-m").value = btn.dataset.invM;
      runInv();
    });
  });
  container.querySelectorAll("[data-lin-a]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelector("#lab-lin-a").value = btn.dataset.linA;
      container.querySelector("#lab-lin-b").value = btn.dataset.linB;
      container.querySelector("#lab-lin-m").value = btn.dataset.linM;
      runLin();
    });
  });

  runExgcd();
  runInv();
  runLin();
}
