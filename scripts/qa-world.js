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
  const art = await map.locator(".world-scenery").evaluateAll(async (elements) => {
    await Promise.all(elements.map((element) => element.decode()));
    return new Set(elements.map((element) => element.currentSrc)).size;
  });
  assert(art === 5, "Land, landmarks, bridge and shoreline assets load as separate pieces");
  assert(await map.locator(".world-map__scene").evaluate((element) => getComputedStyle(element).backgroundImage.includes("/art/world/water.webp")),
    "Water is an independent background layer");
  const route = map.locator("canvas");
  assert(await route.evaluate((element) => {
    const pixels = element.getContext("2d").getImageData(0, 0, element.width, element.height).data;
    return pixels.some((value, index) => index % 4 === 3 && value > 0);
  }), "Map draws a connecting route between the lesson stops");
  const desktop = await map.boundingBox();
  assert(desktop.width === 1440 && desktop.height === 1000, "Desktop map fills the viewport behind the navigation");
  assert(!(await page.getByRole("dialog").isVisible()), "Map opens with the dashboard closed");
  const screenshotDirectory = await page.evaluate(() => sessionStorage.getItem("mam-han-qa-screenshots"));
  if (screenshotDirectory) await page.screenshot({ path: screenshotDirectory + "/desktop.png", fullPage: true });

  const size = () => map.evaluate((element) => ({ width: element.scrollWidth, x: element.scrollLeft }));
  const beforeZoom = await size();
  await button("Phóng to").click();
  const zoomed = await size();
  assert(zoomed.width > beforeZoom.width, "Zoom expands the map");
  const box = await map.boundingBox();
  await page.mouse.move(box.x + 250, box.y + 120);
  await page.mouse.down();
  await page.mouse.move(box.x + 145, box.y + 120, { steps: 6 });
  await page.mouse.up();
  assert((await size()).x > zoomed.x, "Mouse drag pans the zoomed map");
  await button("Về trạm đang chọn").click();
  assert((await size()).width === beforeZoom.width, "Center control restores the base zoom");

  const locked = button("Xem trạm · Chào hỏi · Chưa mở");
  await locked.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog", { name: "Chào hỏi" }).waitFor();
  assert(await button("Chưa mở · Chào hỏi").isDisabled(), "Keyboard selection keeps the API prerequisite locked");
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert(await locked.evaluate((node) => node === document.activeElement), "Closing the stop restores focus to its pin");
  await button("Bảng tiến độ").click();
  await page.getByRole("dialog", { name: "Bảng tiến độ" }).waitFor();
  assert(await button("Bắt đầu · Tự giới thiệu").isEnabled(), "Dashboard exposes the same available lesson");
  assert(await button("Chưa mở · Chào hỏi").isDisabled(), "Dashboard and map retain the same locked state");
  await button("Đóng bảng").click();

  await page.setViewportSize({ width: 360, height: 800 });
  await page.reload();
  await map.waitFor();
  await map.locator(".world-scenery").evaluateAll((elements) => Promise.all(elements.map((element) => element.decode())));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Mobile layout fits at 360px");
  const viewportBox = await map.boundingBox();
  assert((await size()).width > viewportBox.width, "Mobile map stays pannable inside its viewport");
  if (screenshotDirectory) await page.screenshot({ path: screenshotDirectory + "/mobile.png", fullPage: true });
  await button("Xem trạm · Tự giới thiệu · Sẵn sàng").click();
  await page.getByRole("dialog", { name: "Tự giới thiệu" }).waitFor();
  await button("Bắt đầu · Tự giới thiệu").click();
  await page.waitForURL("**/lesson/attempt/*");
  const exercise = page.getByRole("dialog", { name: "Bài học" });
  await exercise.getByRole("heading", { name: "Tự giới thiệu" }).waitFor();
  assert(await page.locator(".world-map__viewport").isVisible(), "The real lesson opens above the same map");
  const attemptUrl = page.url();
  await exercise.getByRole("radio", { name: "我", exact: true }).check();
  await exercise.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  await exercise.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
  if (screenshotDirectory) await page.screenshot({ path: screenshotDirectory + "/lesson.png", fullPage: true });
  await exercise.getByRole("button", { name: "Về hành trình" }).click();
  await page.waitForURL("**/learn");
  await button("Xem trạm · Tự giới thiệu · Đang học").click();
  await button("Học tiếp · Tự giới thiệu").click();
  await page.getByText("1/5 câu đã trả lời").waitFor();
  assert(page.url() === attemptUrl, "Returning to the map preserves the saved exercise");
  const direct = await page.context().newPage();
  try {
    await direct.goto(attemptUrl);
    await direct.getByText("1/5 câu đã trả lời").waitFor();
    assert(await direct.locator(".world-map__viewport").count() === 0, "A direct attempt link still opens a standalone lesson");
  } finally {
    await direct.close();
  }
  return { passed: checks.length, checks };
}
