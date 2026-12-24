// 在独立浏览器上下文中复测首页、速学深链接、休眠计时与历史复盘。
async (page) => {
  const base = page.url().split("#")[0] + "#/";
  const results = [];
  for (const width of [390, 1280]) {
    const context = await page.context().browser().newContext({ viewport: { width, height: 844 } });
    try {
      const tab = await context.newPage();
      const errors = [];
      tab.on("pageerror", (error) => errors.push(error.message));
      for (const id of ["nt-01", "nt-02"]) {
        await tab.goto(base + "learn/" + id);
        await tab.locator("#btn-toggle-done").click();
        await tab.getByRole("button", { name: "取消已完成标记" }).waitFor();
      }
      await tab.goto(base);
      const current = await tab.locator(".metric-val").first().innerText();
      if (current !== "第 2 步") throw new Error("完成第一步后，首页显示 " + current);
      await tab.getByRole("link", { name: "按模块查找" }).click();
      await tab.locator('.path-tabs [href="#/modules"][aria-current]').waitFor();
      if (await tab.locator(".metric-val").first().innerText() !== "MODULE 02") {
        throw new Error("切换到模块目录后，续学模块不正确");
      }
      await tab.getByRole("link", { name: "初学路线", exact: true }).click();
      await tab.locator('.path-tabs [href="#/"][aria-current]').waitFor();

      await tab.locator('[data-nav="#/learn/la-02"]').click();
      await tab.locator('.study-next a[href="#/learn/ct-02"]').click();
      const starter = tab.locator('[data-starter="ct-02"]');
      await starter.locator("[data-explain]").click();
      if (!(await starter.locator('[role="status"]').innerText()).includes("8 − 2 × 3")) {
        throw new Error("缺少消元示例的计算步骤");
      }
      await starter.locator(".starter-heading a").click();
      await tab.locator("#sec-03 h2:focus").waitFor();
      await tab.reload();
      await tab.locator("#sec-03 h2:focus").waitFor();
      const resume = await tab.evaluate(() => JSON.parse(localStorage.getItem("crypto_academy.state.v1")).lastLessonId);
      if (resume !== "ct-02") throw new Error("复习时误改了学习进度");
      await tab.locator(".return-study").first().click();
      await starter.waitFor();
      await tab.goto(base);

      await tab.getByRole("link", { name: "量子密钥速学" }).click();
      await tab.locator('#sec-04 .md-body a[href="#/learn/qd-02"]').click();
      await tab.locator('#sec-04 .md-body a[href="#/learn/qd-03/02"]').click();
      await tab.locator("#sec-02 h2:focus").waitFor();
      await tab.locator('#sec-03 .md-body a[href="#/learn/qd-04/03"]').click();
      for (let i = 0; i < 3; i++) {
        if (i) await tab.reload();
        await tab.locator("#sec-03 h2:focus").waitFor();
        const gap = await tab.locator("#sec-03").evaluate(async (card) => {
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          return card.getBoundingClientRect().top - parseFloat(getComputedStyle(card).scrollMarginTop);
        });
        if (Math.abs(gap) > 2) throw new Error("刷新后小节位置偏移 " + gap + "px");
      }

      await tab.locator('#sec-04 a[href="#/exam/exam-qd"]').click();
      await tab.clock.install();
      await tab.locator('[data-start-exam="exam-qd"]').click();
      await tab.locator('[data-exam-q="qd-measure"] [data-opt="B"]').click();
      await tab.clock.fastForward(305000);
      await tab.locator("#btn-back-exams").waitFor();
      if (await tab.locator("#exam-timer").count()) throw new Error("截止后仍能作答");
      await tab.reload();
      await tab.locator("[data-review]").click();
      await tab.locator("#btn-wrong-only").click();
      const mistakes = await tab.locator("[data-result]:visible").count();
      if (mistakes !== 4) throw new Error("错题数量异常 " + mistakes);
      if (errors.length) throw new Error(errors.join("\n"));
      results.push({ width, current, mistakes });
    } finally {
      await context.close();
    }
  }
  return results;
}
