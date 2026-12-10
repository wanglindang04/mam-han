async (page) => {
  await page.addInitScript(() => {
    window.__researchContexts = [];
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      const value = original.call(this, type, ...args);
      window.__researchContexts.push({
        type,
        success: !!value,
        width: this.width,
        height: this.height,
      });
      return value;
    };
  });
  await page.goto("https://marumori.io/adventure");
  await page.waitForTimeout(1800);
  const result = await page.evaluate(() => ({
    contexts: window.__researchContexts,
    canvas: [...document.querySelectorAll("canvas")].map((e) => ({
      width: e.width,
      height: e.height,
      parent: e.parentElement.outerHTML.slice(0, 650),
    })),
    mapElements: [...document.querySelectorAll("[class]")]
      .filter((e) =>
        /overworld|anim_cloud|lottie/i.test(e.getAttribute("class")),
      )
      .slice(0, 20)
      .map((e) => ({
        tag: e.tagName,
        class: e.getAttribute("class"),
        transform: getComputedStyle(e).transform,
        touchAction: getComputedStyle(e).touchAction,
      })),
    animationFrames: document
      .getAnimations()
      .filter((a) => /arrow|cloud/.test(a.animationName))
      .slice(0, 3)
      .map((a) => ({ name: a.animationName, frames: a.effect.getKeyframes() })),
    json: performance
      .getEntriesByType("resource")
      .filter((e) => /\.json($|\?)/.test(e.name))
      .map((e) => e.name.split("?")[0]),
  }));
  const urls = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .filter((n) => /\.js($|\?)/.test(n) && n.startsWith(location.origin)),
  );
  result.bundleHints = [];
  for (const url of urls) {
    const body = await (await page.request.get(url)).text();
    for (const term of [
      "lottie",
      "Lottie",
      "pixi",
      "Phaser",
      "createjs",
      "WebGLRenderer",
      "CanvasRenderer",
      'renderer:"canvas"',
      'renderer:"svg"',
    ]) {
      const i = body.indexOf(term);
      if (i >= 0)
        result.bundleHints.push({
          url,
          term,
          snippet: body.slice(Math.max(0, i - 40), i + 100),
        });
    }
  }
  return result;
}
