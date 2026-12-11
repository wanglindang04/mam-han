async (page) => {
  const results = [];
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
    results.push(message);
  };
  await page.goto("http://127.0.0.1:57100");
  await page.evaluate(() => localStorage.removeItem("mam-han-study-v1"));
  await page.reload();
  await page.getByRole("heading", { level: 1 }).waitFor();
  // Trigger below-fold lazy assets before capturing full-page evidence.
  await page.evaluate(async () => { await Promise.all([...document.images].map(async img => { img.loading='eager'; await img.decode(); })); await document.fonts.ready; });
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
    ["small", 360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => scrollTo(0, 0));
    const metrics = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      broken: [...document.images]
        .filter((i) => !i.complete || i.naturalWidth === 0)
        .map((i) => i.src),
    }));
    assert(
      metrics.scrollWidth <= metrics.width,
      `Landing ${width}px: không overflow ngang`,
    );
    assert(!metrics.broken.length, `Landing ${width}px: đồ họa tải đầy đủ`);
    await page.screenshot({
      path: `evidence/implementation-${name}-hero.png`,
      animations: "disabled",
    });
    await page.screenshot({
      path: `evidence/implementation-${name}-full.png`,
      fullPage: true,
      animations: "disabled",
    });
  }
  const menuToggle = page.getByRole("button", { name: "Mở menu", exact: true });
  const menu = page.locator("#mobile-nav");
  await menuToggle.click();
  assert(await menu.isVisible(), "Menu mobile mở");
  assert(await menu.getByRole("link", { name: "Đăng nhập" }).getAttribute("href") === "/login", "Mobile có đường vào trang đăng nhập");
  await page.keyboard.press("Escape");
  assert(!(await menu.isVisible()) && await menuToggle.evaluate((element) => document.activeElement === element),
    "Escape đóng menu và trả focus");
  await menuToggle.click();
  await page.evaluate(() => { window.landingNavCheck = true; });
  await menu.getByRole("link", { name: "Lộ trình", exact: true }).click();
  await page.waitForFunction(() => document.activeElement?.id === "journey");
  assert(
    !(await menu.isVisible()) && await page.evaluate(() => window.landingNavCheck === true),
    "Mục Lộ trình đóng menu và cuộn trong SPA",
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
  const header = page.getByRole("navigation", { name: "Điều hướng chính" });
  assert(await header.getByRole("link", { name: "Vào lớp" }).getAttribute("href") === "/learn", "Vào lớp dẫn đến hành trình có tài khoản");
  assert(await header.getByRole("link", { name: "Đăng nhập" }).isVisible(), "Desktop có nút đăng nhập riêng");
  assert(await header.getByRole("link", { name: "Lộ trình" }).getAttribute("aria-current") === "location", "Menu đánh dấu mục đang chọn");
  assert(await page.getByRole("link", { name: "Học thử 3 câu", exact: true }).getAttribute("href") === "/trial", "CTA học thử dẫn đến bài 3 câu");
  await page.getByRole("radio", { name: "HSK 3", exact: true }).check();
  assert(
    await page
      .getByRole("heading", { name: "Những câu chuyện nhỏ", exact: true })
      .isVisible(),
    "Chọn HSK 3 cập nhật chương học",
  );
  await page.getByRole("radio", { name: "HSK 3", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  assert(
    await page.getByRole("radio", { name: "HSK 4", exact: true }).isChecked(),
    "LevelPicker hỗ trợ phím mũi tên",
  );
  await page.getByRole("radio", { name: "HSK 1", exact: true }).check();
  const practice = page.locator("#practice");
  await practice.getByRole("button", { name: "Lật thẻ để xem nghĩa" }).click();
  assert(
    (await practice.locator(".vocabulary-meaning").innerText()) === "Xin chào",
    "Thẻ từ hiện đáp án",
  );
  await practice
    .getByRole("checkbox", { name: "Pinyin", exact: true })
    .uncheck();
  assert(
    (await practice.locator(".vocabulary-pinyin").innerText()) === "· · ·",
    "Ẩn pinyin",
  );
  await practice.getByRole("button", { name: "Từ tiếp theo" }).click();
  assert(
    (await practice.locator(".vocabulary-hanzi").innerText()) === "谢谢",
    "Chuyển từ và đặt lại trạng thái thẻ",
  );
  assert(
    (await practice
      .getByRole("button", { name: "Lật thẻ để xem nghĩa" })
      .count()) === 1,
    "Thẻ tiếp theo ẩn nghĩa",
  );
  await practice.getByRole("button", { name: "Nghe phát âm" }).click();
  assert(
    (await practice.locator("[role=status]").innerText()).length > 0,
    "Nghe phát âm có phản hồi trạng thái",
  );
  const flashcardButton = practice.getByRole("button", { name: "Ôn 3 thẻ từ", exact: true });
  await flashcardButton.click();
  const dialog = page.getByRole("dialog");
  assert(await dialog.isVisible(), "CTA mở dialog");
  assert(
    await page.evaluate(() =>
      document.querySelector("dialog").contains(document.activeElement),
    ),
    "Focus chuyển vào dialog",
  );
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press("Tab");
    if (
      !(await page.evaluate(() =>
        document.querySelector("dialog").contains(document.activeElement),
      ))
    )
      throw new Error("Focus thoát dialog");
  }
  results.push("Tab giữ focus trong dialog");
  await page.keyboard.press("Escape");
  assert(!(await dialog.isVisible()), "Escape đóng dialog");
  assert(
    await flashcardButton.evaluate((e) => document.activeElement === e),
    "Đóng dialog trả focus về CTA",
  );
  await flashcardButton.click();
  await dialog.getByRole("button", { name: "Xem đáp án", exact: true }).click();
  await dialog
    .getByRole("button", { name: "Cần ôn thêm", exact: true })
    .click();
  for (let i = 0; i < 2; i++) {
    await dialog
      .getByRole("button", { name: "Xem đáp án", exact: true })
      .click();
    await dialog.getByRole("button", { name: "Đã nhớ", exact: true }).click();
  }
  assert(
    (await dialog.locator(".vocabulary-hanzi").innerText()) === "你好",
    "Từ chưa nhớ được đưa vào vòng ôn lại",
  );
  await dialog.getByRole("button", { name: "Xem đáp án", exact: true }).click();
  await dialog.getByRole("button", { name: "Đã nhớ", exact: true }).click();
  assert(
    await dialog
      .getByRole("heading", { name: "Một bước nhỏ, thật đáng nhớ." })
      .isVisible(),
    "Hoàn tất cả ba từ hiển thị kết quả",
  );
  assert(
    (await page.evaluate(() => localStorage.getItem("mam-han-study-v1"))) ===
      "1",
    "Hoàn tất lưu đúng một phiên",
  );
  await page.screenshot({
    path: "evidence/implementation-review-complete.png",
    animations: "disabled",
  });
  await dialog.getByRole("button", { name: "Hoàn thành", exact: true }).click();
  await page.reload();
  assert(
    (await page.locator(".local-progress").innerText()).includes("1 phiên"),
    "Reload giữ tiến độ",
  );
  const detail = page.locator("#method details").nth(1);
  await detail.locator("summary").click();
  assert(
    await detail.evaluate((e) => e.open),
    "Accordion mở bằng summary native",
  );
  for (const id of ["journey", "method", "practice"])
    await page
      .locator("#" + id)
      .screenshot({
        path: `evidence/implementation-${id}.png`,
        animations: "disabled",
      });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => scrollTo(0, 0));
  const floating = await page
    .locator(".wind-leaf")
    .first()
    .evaluate((e) => getComputedStyle(e).animationName);
  assert(floating === "none", "Reduced motion tắt chuyển động lá");
  await page.goto("http://127.0.0.1:57100/showcase");
  await page.getByRole("heading", { name: "Những mảnh ghép nhỏ." }).waitFor();
  await page.evaluate(async () => { await Promise.all([...document.images].map(async img => { img.loading='eager'; await img.decode(); })); });
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
    ["small", 360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Showcase ${width}px: không overflow ngang`,
    );
    await page.screenshot({
      path: `evidence/showcase-${name}.png`,
      fullPage: true,
      animations: "disabled",
    });
  }
  await page.getByRole("button", { name: "Primary", exact: true }).click();
  assert(
    await page.getByText("Primary đã được nhấn.", { exact: true }).isVisible(),
    "Showcase button callback hoạt động",
  );
  assert(
    await page
      .getByRole("button", { name: "Disabled", exact: true })
      .isDisabled(),
    "Showcase disabled state",
  );
  assert(
    (await page
      .getByRole("button", { name: "Đang tải", exact: true })
      .getAttribute("aria-busy")) === "true",
    "Showcase loading aria-busy",
  );
  await page
    .getByRole("button", { name: "Mở phiên ôn tập", exact: true })
    .click();
  assert(
    await dialog.isVisible(),
    "Review dialog dùng được độc lập trong showcase",
  );
  await page.keyboard.press("Escape");
  assert(errors.length === 0, "Không có JavaScript runtime error");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("http://127.0.0.1:57100");
  return { passed: results.length, results, errors };
}
