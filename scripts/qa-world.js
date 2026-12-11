async (page) => {
  const checks = [];
  const assert = (pass, detail) => {
    if (!pass) throw new Error(detail);
    checks.push(detail);
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  const map = page.getByRole("region", { name: "Bản đồ Làng Khởi Nguyên" });
  const base = "http://127.0.0.1:57100";
  await page.goto(base + "/register");
  const email = await page.evaluate(() => sessionStorage.getItem("mam-han-qa-email")) ?? `world-qa-${Date.now()}@example.com`;
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByLabel("Tên hiển thị").fill("Học viên Bản đồ");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill("world map temporary passphrase 123");
  await page.getByRole("checkbox", { name: /Tôi đồng ý lưu dữ liệu/ }).check();
  await button("Tạo tài khoản").click();
  await page.getByRole("link", { name: "Để sau" }).click();
  await map.waitFor();
  const pinInView = (name) => page.getByRole("button", { name }).evaluate((pin) => {
    const view = pin.closest(".world-map__viewport").getBoundingClientRect();
    const box = pin.getBoundingClientRect();
    return box.top >= view.top && box.bottom <= view.bottom;
  });
  const tiles = map.locator(".journey-tile");
  assert(await tiles.evaluateAll(async (images) => {
    await Promise.all(images.map((image) => { image.loading = "eager"; return image.decode(); }));
    const stacked = images.every((image, index) => index === 0 || (image.offsetTop > images[index - 1].offsetTop && image.offsetTop < images[index - 1].offsetTop + images[index - 1].offsetHeight));
    return images.length >= 2 && images.every((image) => image.naturalWidth === 1536) && stacked;
  }), "Map is stacked from painted chunks that blend into each other at the seams");
  // Mỗi trạm phải nằm trên bãi đất cát vẽ sẵn trong khúc tranh của nó.
  assert(await map.evaluate((element) => {
    const images = [...element.querySelectorAll(".journey-tile")];
    return [...element.querySelectorAll(".world-pin")].every((pin) => {
      const x = parseFloat(pin.style.left);
      const y = parseFloat(pin.style.top);
      const image = images.find((tile) => y >= tile.offsetTop && y < tile.offsetTop + tile.offsetHeight);
      if (!image) return false;
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      const scale = image.naturalWidth / image.offsetWidth;
      let px = (x - image.offsetLeft) * scale;
      if (image.dataset.mirrored !== undefined) px = image.naturalWidth - px;
      const rx = parseFloat(pin.style.getPropertyValue("--rx")) * scale;
      const ry = parseFloat(pin.style.getPropertyValue("--ry")) * scale;
      const py = (y - image.offsetTop) * scale;
      const sandAt = (dx, dy) => {
        const sx = image.dataset.mirrored !== undefined ? px - dx : px + dx;
        const [r, g, b] = context.getImageData(Math.round(sx), Math.round(py + dy), 1, 1).data;
        // Cát có kênh lam ~65–110; cỏ vàng sáng (khúc tre) gần như không có lam nên không bị tính là cát.
        return r > 180 && g > 140 && b > 60 && b < 200 && r > b + 30;
      };
      // Tâm và mép trong của elip là cát; ngay ngoài vành đá (ít nhất một trong bốn hướng) không còn là cát.
      // Lối đi có thể chạy ngang hoặc dọc qua bãi nên không đòi cả hai bên ngang đều là cỏ.
      const inside = [[0, 0], [rx * 0.85, 0], [-rx * 0.85, 0], [0, ry * 0.8], [0, -ry * 0.8]].every(([dx, dy]) => sandAt(dx, dy));
      const rimOutside = [[rx * 1.3, 0], [-rx * 1.3, 0], [0, ry * 1.3], [0, -ry * 1.3]].some(([dx, dy]) => !sandAt(dx, dy));
      return inside && rimOutside;
    });
  }), "Every lesson node hugs the painted clearing of its chunk");
  assert(await page.evaluate(() => {
    const kinds = [...document.querySelectorAll(".world-pin")].map((pin) => pin.dataset.kind);
    return kinds.includes("vocab") && kinds.includes("quiz") && kinds.includes("test");
  }), "Map stops carry their lesson kind: new words, practice and test");
  const desktop = await map.boundingBox();
  assert(desktop.width === 1440 && desktop.height === 1000, "Desktop map fills the viewport behind the navigation");
  assert(!(await page.getByRole("dialog").isVisible()), "Map opens with the dashboard closed");
  assert(await pinInView("Xem trạm · Chào hỏi và cảm ơn · Sẵn sàng"), "Map opens at the current stop");
  const tiger = page.locator(".tiger-guide");
  await tiger.waitFor();
  assert(await tiger.evaluate((element) => {
    const pin = document.querySelector(".world-pin[data-current]").getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const partsLoaded = [...element.querySelectorAll("img")].every((image) => image.complete && image.naturalWidth > 0);
    return partsLoaded && element.querySelectorAll(".tiger-part").length === 9
      && Math.abs(box.left + box.width / 2 - (pin.left + pin.width / 2)) < pin.width * 1.6
      && element.getAttribute("aria-hidden") === "true";
  }), "Painted 2.5D tiger rig stands beside the current stop and stays out of the accessibility tree");
  await page.evaluate(() => localStorage.setItem("mam-han-tiger-trail", "8"));
  await page.reload();
  await tiger.waitFor();
  await page.waitForTimeout(1100);
  const walkStart = await tiger.evaluate((element) => ({ pose: element.dataset.pose, top: parseFloat(element.style.top) }));
  await page.waitForFunction(() => document.querySelector(".tiger-guide")?.dataset.pose === "idle", null, { timeout: 8000 });
  const walkEnd = await tiger.evaluate((element) => parseFloat(element.style.top));
  assert(walkStart.pose === "walk" && walkEnd > walkStart.top, "Tiger walks down the trail from the remembered stop to the current one");
  assert(await map.evaluate((element) => element.scrollWidth <= element.clientWidth), "Map scrolls only along the trail, never sideways");
  const screenshotDirectory = await page.evaluate(() => sessionStorage.getItem("mam-han-qa-screenshots"));
  if (screenshotDirectory) await page.screenshot({ path: screenshotDirectory + "/desktop.png", fullPage: true });
  await map.evaluate((element) => element.scrollTo({ top: element.scrollHeight }));
  await button("Về trạm đang chọn").click();
  await page.waitForFunction(() => {
    const pin = document.querySelector(".world-pin[data-current]");
    const view = pin.closest(".world-map__viewport").getBoundingClientRect();
    const box = pin.getBoundingClientRect();
    return box.top >= view.top && box.bottom <= view.bottom;
  });
  assert(true, "Recenter control scrolls back to the current stop");

  const locked = button("Xem trạm · Là, không là, ai · Chưa mở");
  await locked.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog", { name: "Là, không là, ai" }).waitFor();
  assert(await button("Chưa mở · Là, không là, ai").isDisabled(), "Keyboard selection keeps the API prerequisite locked");
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert(await locked.evaluate((node) => node === document.activeElement), "Closing the stop restores focus to its pin");
  await button("Bảng tiến độ").click();
  await page.getByRole("dialog", { name: "Bảng tiến độ" }).waitFor();
  assert(await button("Bắt đầu · Chào hỏi và cảm ơn").isEnabled(), "Dashboard exposes the same available lesson");
  assert(await button("Chưa mở · Là, không là, ai").isDisabled(), "Dashboard and map retain the same locked state");
  await button("Đóng bảng").click();

  await page.setViewportSize({ width: 360, height: 800 });
  await page.reload();
  await map.waitFor();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Mobile layout fits at 360px");
  assert(await map.evaluate((element) => element.scrollHeight > element.clientHeight && element.scrollWidth <= element.clientWidth),
    "Mobile map scrolls vertically along the trail");
  if (screenshotDirectory) await page.screenshot({ path: screenshotDirectory + "/mobile.png", fullPage: true });
  await button("Xem trạm · Chào hỏi và cảm ơn · Sẵn sàng").click();
  await page.getByRole("dialog", { name: "Chào hỏi và cảm ơn" }).waitFor();
  await button("Bắt đầu · Chào hỏi và cảm ơn").click();
  await page.waitForURL("**/lesson/attempt/*");
  const exercise = page.getByRole("dialog", { name: "Bài học" });
  await exercise.getByRole("heading", { name: "Chào hỏi và cảm ơn" }).waitFor();
  assert(await page.locator(".world-map__viewport").isVisible(), "The real lesson opens above the same map");
  const attemptUrl = page.url();
  await exercise.getByRole("heading", { name: "Từ mới trong bài" }).waitFor();
  assert(await exercise.getByText("Thẻ 1/7").isVisible(), "Vocabulary lesson starts with its word cards above the map");
  if (screenshotDirectory) await page.screenshot({ path: screenshotDirectory + "/lesson-cards.png", fullPage: true });
  await exercise.getByRole("button", { name: "Thẻ tiếp", exact: true }).click();
  assert(await exercise.locator(".intro-card__glyph").textContent() === "好", "Next card shows the following word");
  for (let card = 2; card < 7; card += 1) await exercise.getByRole("button", { name: "Thẻ tiếp", exact: true }).click();
  await exercise.getByRole("button", { name: "Bắt đầu luyện tập", exact: true }).click();
  // Chặng đầu: ghép chữ Hán với nghĩa (nội dung content/hsk30-l1, hành trình 1, nhóm từ 1).
  const meanings = { "你": "bạn, anh, chị (ngôi thứ hai)", "好": "tốt, khỏe, hay", "我": "tôi, tớ, mình", "您": "ngài, ông, bà (lịch sự)", "再见": "tạm biệt, hẹn gặp lại", "谢谢": "cảm ơn", "不客气": "đừng khách sáo, không có gì" };
  const leftColumn = exercise.getByRole("list", { name: "Chữ Hán" });
  for (const hanzi of await leftColumn.locator(".match-item span[lang]").allTextContents()) {
    await leftColumn.getByRole("button", { name: hanzi, exact: true }).click();
    await exercise.getByRole("list", { name: "Đáp án" }).getByRole("button", { name: meanings[hanzi], exact: true }).click();
  }
  await exercise.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  await exercise.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
  if (screenshotDirectory) await page.screenshot({ path: screenshotDirectory + "/lesson.png", fullPage: true });
  await exercise.getByRole("button", { name: "Về hành trình" }).click();
  await page.waitForURL("**/learn");
  await button("Xem trạm · Chào hỏi và cảm ơn · Đang học").click();
  await button("Học tiếp · Chào hỏi và cảm ơn").click();
  await page.getByText("1/16 câu đã trả lời").waitFor();
  assert(page.url() === attemptUrl, "Returning to the map preserves the saved exercise");
  const direct = await page.context().newPage();
  try {
    await direct.goto(attemptUrl);
    await direct.getByText("1/16 câu đã trả lời").waitFor();
    assert(await direct.locator(".world-map__viewport").count() === 0, "A direct attempt link still opens a standalone lesson");
  } finally {
    await direct.close();
  }
  return { passed: checks.length, checks };
}
