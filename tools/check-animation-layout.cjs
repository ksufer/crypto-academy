// Run with Playwright CLI against the running course site (see README).
async (page) => {
  const base = page.url().split("#")[0];
  const failures = [];
  const summary = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (res) => {
    if (res.url().startsWith(base) && res.status() >= 400) failures.push(res.status() + " " + res.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/*", (route) => route.continue());
  await page.reload();
  const lessons = await page.evaluate(async () => {
    const { getAllLessons } = await import(new URL("./js/data/curriculum.js", document.baseURI).href);
    return getAllLessons().filter((lesson) => lesson.status === "ready").map((lesson) => lesson.id);
  });

  // This function runs inside Chrome so text metrics use the actual font, alignment and canvas size.
  function walkPlayers(mounts) {
    return mounts.map((mount) => {
      const canvas = mount.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      const next = mount.querySelector("[data-anim-next]");
      const scrubber = mount.querySelector(".anim-scrubber");
      const clipped = new Set();
      const fillText = ctx.fillText;
      ctx.fillText = function (text, x, y, ...rest) {
        if (this.globalAlpha > 0.05) {
          const m = this.measureText(text);
          const matrix = this.getTransform();
          const corners = [
            [x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent],
            [x + m.actualBoundingBoxRight, y - m.actualBoundingBoxAscent],
            [x - m.actualBoundingBoxLeft, y + m.actualBoundingBoxDescent],
            [x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent],
          ];
          const tolerance = 1; // Bitmap pixel rounding at the canvas edge.
          if (corners.some(([cx, cy]) => {
            const point = matrix.transformPoint({ x: cx, y: cy });
            return point.x < -tolerance || point.x > canvas.width + tolerance ||
              point.y < -tolerance || point.y > canvas.height + tolerance;
          })) clipped.add(text);
        }
        return fillText.call(this, text, x, y, ...rest);
      };
      let frames = 1;
      try {
        scrubber.value = "0";
        scrubber.dispatchEvent(new Event("input"));
        while (!next.disabled) {
          const previous = scrubber.value;
          next.click();
          if (scrubber.value === previous) throw new Error("下一步没有前进");
          frames++;
        }
      } finally {
        delete ctx.fillText;
      }
      return { section: mount.dataset.secAnim || "主动画", frames, clipped: [...clipped] };
    });
  }

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    const totals = { width: viewport.width, lessons: 0, sectionPlayers: 0, lecturePlayers: 0, frames: 0 };
    for (const id of lessons) {
      await page.goto(base + "#/learn/" + id);
      await page.locator("[data-sec-anim] canvas").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const sections = await page.locator("[data-sec-anim]").evaluateAll(walkPlayers);
      if (await page.locator(".katex-error").count()) failures.push(id + ": KaTeX 渲染错误");
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) {
        failures.push(id + ": 页面出现横向溢出");
      }
      await page.locator('a.dark:visible[href="#/lecture/' + id + '"]').first().click();
      await page.locator("#lec-open-anim").waitFor();
      await page.keyboard.press("a");
      await page.locator("#modal-anim-mount canvas").waitFor();
      const main = await page.locator("#modal-anim-mount").evaluateAll(walkPlayers);
      for (const player of [...sections, ...main]) {
        totals.frames += player.frames;
        for (const text of player.clipped) failures.push([viewport.width, id, player.section, text].join(" / "));
      }
      totals.lessons++;
      totals.sectionPlayers += sections.length;
      totals.lecturePlayers += main.length;
      await page.keyboard.press("Escape");
    }
    summary.push(totals);
  }
  if (failures.length) throw new Error(failures.join("\n"));
  return summary;
}
