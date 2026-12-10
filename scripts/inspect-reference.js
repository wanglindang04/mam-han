async (page) => {
  await page.evaluate(() => document.fonts.ready);
  const result = await page.evaluate(() => {
    const all = [...document.querySelectorAll("*")];
    const style = (el) => {
      const s = getComputedStyle(el);
      return Object.fromEntries(
        [
          "display",
          "position",
          "fontFamily",
          "fontSize",
          "fontWeight",
          "color",
          "backgroundColor",
          "backgroundImage",
          "borderRadius",
          "boxShadow",
          "transform",
          "transition",
          "animation",
          "width",
          "height",
          "gap",
          "padding",
        ].map((k) => [k, s[k]]),
      );
    };
    const rules = [];
    const inaccessible = [];
    const walk = (list) => {
      for (const r of list) {
        rules.push(r.cssText);
        if (r.cssRules) walk(r.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try {
        walk(sheet.cssRules);
      } catch {
        inaccessible.push(sheet.href);
      }
    }
    return {
      url: location.href,
      capturedAt: new Date().toISOString(),
      title: document.title,
      framework: {
        scripts: [...document.scripts].map((s) => ({
          src: s.src,
          type: s.type,
          inlineStart: s.src ? undefined : s.textContent.slice(0, 180),
        })),
        roots: [...document.body.children].map((e) => ({
          tag: e.tagName,
          id: e.id,
          class: e.className,
        })),
        vueNodes: all.filter((e) => e.__vue__ || e.__vueParentComponent).length,
        nuxt: !!window.__NUXT__,
        next: !!window.__NEXT_DATA__,
      },
      headings: [...document.querySelectorAll("h1,h2,h3")].map((el) => ({
        text: el.textContent,
        tag: el.tagName,
        parent: el.parentElement.outerHTML.slice(0, 350),
        style: style(el),
      })),
      sections: all
        .filter((e) => e.id)
        .map((e) => ({
          tag: e.tagName,
          id: e.id,
          class: e.className,
          rect: {
            y: e.getBoundingClientRect().y + scrollY,
            height: e.getBoundingClientRect().height,
          },
        })),
      graphics: {
        svg: document.querySelectorAll("svg").length,
        canvas: document.querySelectorAll("canvas").length,
        video: document.querySelectorAll("video").length,
        images: [...document.images].map((e) => ({
          src: e.currentSrc,
          alt: e.alt,
          width: e.naturalWidth,
          height: e.naturalHeight,
        })),
        backgrounds: [
          ...new Set(
            all
              .map((e) => getComputedStyle(e).backgroundImage)
              .filter((s) => s !== "none"),
          ),
        ],
      },
      resources: performance
        .getEntriesByType("resource")
        .map((e) => ({
          url: e.name,
          type: e.initiatorType,
          size: e.transferSize,
        })),
      animations: document
        .getAnimations()
        .map((a) => ({
          type: a.constructor.name,
          name: a.animationName,
          target: a.effect?.target?.outerHTML.slice(0, 280),
          timing: a.effect?.getTiming(),
          frames: a.effect?.getKeyframes(),
        })),
      controls: [...document.querySelectorAll("button,a")]
        .slice(0, 28)
        .map((e) => ({
          text: e.textContent,
          tag: e.tagName,
          class: e.className,
          style: style(e),
        })),
      css: { inaccessible, rules },
    };
  });
  await page.screenshot({
    path: "evidence/reference-desktop-full.png",
    fullPage: true,
  });
  for (const id of ["steps", "explore", "pricing", "roadmap"]) {
    const el = page.locator("#" + id);
    if (await el.count())
      await el.screenshot({
        path: "evidence/reference-desktop-" + id + ".png",
      });
  }
  await page
    .locator("footer")
    .screenshot({ path: "evidence/reference-desktop-footer.png" });
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: "evidence/reference-desktop-hero.png" });
  return result;
}
