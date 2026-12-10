async (page) => {
  // Do not save cookies, localStorage, request headers, user profile or page text.
  const report = {};
  const collect = () => ({
    url: location.origin + location.pathname,
    title: document.title,
    viewport: {
      width: innerWidth,
      height: innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
    },
    structure: [
      ...document.querySelectorAll("main,section,canvas,svg,video"),
    ].map((e) => ({
      tag: e.tagName,
      id: e.id,
      class: e.getAttribute("class"),
      width: e.getBoundingClientRect().width,
      height: e.getBoundingClientRect().height,
    })),
    graphics: {
      canvas: document.querySelectorAll("canvas").length,
      svg: document.querySelectorAll("svg").length,
      video: document.querySelectorAll("video").length,
      images: [...document.images]
        .filter((e) => !/(avatar|profile)/i.test(e.src + " " + e.alt))
        .map((e) => ({
          url: e.currentSrc.split("?")[0],
          alt: e.alt,
          width: e.naturalWidth,
          height: e.naturalHeight,
        })),
      backgrounds: [
        ...new Set(
          [...document.querySelectorAll("*")]
            .map((e) => getComputedStyle(e).backgroundImage)
            .filter((s) => s !== "none"),
        ),
      ],
    },
    animations: document
      .getAnimations()
      .map((a) => ({
        type: a.constructor.name,
        name: a.animationName,
        target: a.effect?.target?.tagName,
        class: a.effect?.target?.getAttribute("class"),
        timing: a.effect?.getTiming(),
        properties: [
          ...new Set(
            (a.effect?.getKeyframes() ?? []).flatMap((f) => Object.keys(f)),
          ),
        ],
      })),
    resources: performance
      .getEntriesByType("resource")
      .filter(
        (e) =>
          /\.(png|jpg|jpeg|webp|svg|gif|mp4|webm|json)(\?|$)/.test(e.name) &&
          !/(avatar|profile|user)/i.test(e.name),
      )
      .map((e) => ({ url: e.name.split("?")[0], type: e.initiatorType })),
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(1200);
  report.adventure = await page.evaluate(collect);
  await page.screenshot({
    path: "evidence/reference-adventure-desktop.png",
    mask: [page.locator("nav")],
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  report.adventureMobile = await page.evaluate(collect);
  await page.screenshot({
    path: "evidence/reference-adventure-mobile.png",
    mask: [page.locator("nav")],
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("https://marumori.io/home");
  await page.waitForTimeout(1500);
  report.home = await page.evaluate(collect);
  // No account screenshot: home can contain the account's name and study history.
  return report;
}
