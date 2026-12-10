async (page) => {
  const out = {};
  for (const [label, width, height] of [
    ["mobile", 390, 844],
    ["tablet", 768, 1024],
    ["desktop", 1440, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(800);
    out[label] = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      nav: [...document.querySelectorAll("nav a,nav button")].map((e) => ({
        text: e.textContent.trim(),
        right: e.getBoundingClientRect().right,
      })),
      h1: getComputedStyle(document.querySelector("h1")).fontSize,
    }));
  }
  const b = page.getByRole("button", { name: /3 Grammar SRS Exercises/ });
  await b.click();
  out.accordion = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => !a.animationName)
      .map((a) => ({
        type: a.constructor.name,
        timing: a.effect.getTiming(),
        frames: a.effect.getKeyframes(),
      })),
  );
  out.svg = await page.evaluate(() =>
    [...document.querySelectorAll("svg")]
      .slice(0, 12)
      .map((e) => ({
        parent: e.parentElement.outerHTML.slice(0, 400),
        viewBox: e.getAttribute("viewBox"),
        images: [...e.querySelectorAll("image")].map((i) =>
          i.getAttribute("href"),
        ),
        clip: [...e.querySelectorAll("clipPath")].map((c) => c.id),
      })),
  );
  out.tokens = await page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    return Object.fromEntries(
      [...s]
        .filter((k) => k.startsWith("--"))
        .map((k) => [k, s.getPropertyValue(k)]),
    );
  });
  out.sourceHints = [];
  const urls = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .filter((n) => /\.js($|\?)/.test(n) && n.startsWith(location.origin)),
  );
  for (const url of urls) {
    const body = await (await page.request.get(url)).text();
    for (const term of [
      "Typewriter",
      "parallax",
      "gsap",
      "lottie",
      "typeSpeed",
      "deleteSpeed",
      "pauseFor",
    ]) {
      const i = body.indexOf(term);
      if (i >= 0)
        out.sourceHints.push({
          url,
          term,
          snippet: body.slice(Math.max(0, i - 70), i + 180),
        });
    }
  }
  return out;
}
