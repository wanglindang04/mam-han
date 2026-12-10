async (page) => {
  const output = {};
  const measure = () => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    nav: [...document.querySelectorAll("nav a,nav button")].map((e) => ({
      text: e.textContent,
      display: getComputedStyle(e).display,
      rect: e.getBoundingClientRect().toJSON(),
    })),
    hero: getComputedStyle(document.querySelector("h1")).fontSize,
    sections: [
      ...document.querySelectorAll("#steps,#explore,#pricing,#roadmap"),
    ].map((e) => ({
      id: e.id,
      width: e.getBoundingClientRect().width,
      display: getComputedStyle(e).display,
    })),
  });
  for (const [name, width, height] of [
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
    ["small", 360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => scrollTo(0, 0));
    output[name] = await page.evaluate(measure);
    await page.screenshot({ path: `evidence/reference-${name}-hero.png` });
    await page.screenshot({
      path: `evidence/reference-${name}-full.png`,
      fullPage: true,
    });
    if (name === "mobile")
      for (const id of ["steps", "explore", "pricing", "roadmap"])
        await page
          .locator("#" + id)
          .screenshot({ path: `evidence/reference-mobile-${id}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  const cta = page.getByRole("button", {
    name: "Start Learning!",
    exact: true,
  });
  await cta.scrollIntoViewIfNeeded();
  const state = async () =>
    cta.evaluate((e) => {
      const s = getComputedStyle(e);
      return {
        transform: s.transform,
        shadow: s.boxShadow,
        transition: s.transition,
        background: s.backgroundImage,
      };
    });
  await page.mouse.move(0, 950);
  output.hoverBefore = await state();
  await cta.hover();
  await page.waitForTimeout(350);
  output.hoverAfter = await state();
  await page.evaluate(() => scrollTo(0, 0));
  const layers = () =>
    [...document.querySelectorAll("[class]")]
      .filter((e) =>
        /parallax|blob|background|header-image|hero/i.test(
          e.className.baseVal ?? e.className,
        ),
      )
      .slice(0, 45)
      .map((e) => ({
        tag: e.tagName,
        class: e.getAttribute("class"),
        transform: getComputedStyle(e).transform,
        backgroundPosition: getComputedStyle(e).backgroundPosition,
        position: getComputedStyle(e).position,
        top: e.getBoundingClientRect().top,
      }));
  output.layersBefore = await page.evaluate(layers);
  await page.evaluate(() => scrollTo(0, 450));
  await page.waitForTimeout(250);
  output.layersAfter = await page.evaluate(layers);
  await page
    .getByRole("button", { name: /2 In-Depth Grammar Lessons/ })
    .click();
  await page.waitForTimeout(500);
  await page
    .locator("#steps")
    .screenshot({ path: "evidence/reference-steps-expanded.png" });
  output.expanded = await page.locator("#steps").innerText();
  output.animations = await page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => ({
        name: a.animationName,
        timing: a.effect.getTiming(),
        target: a.effect.target.tagName,
      })),
  );
  return output;
}
