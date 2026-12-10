async (page) => {
  const checks = [];
  const assert = (pass, detail) => {
    if (!pass) throw new Error(detail);
    checks.push(detail);
  };
  const heading = (name) => page.getByRole("heading", { name, exact: true });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const map = page.getByRole("region", { name: "Bản đồ Làng Khởi Nguyên" });
  const base = "http://127.0.0.1:3000";
  await page.goto(base + "/register");
  const email = await page.evaluate(() => sessionStorage.getItem("mam-han-qa-email")) ?? `world-qa-${Date.now()}@example.com`;
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByLabel("Tên hiển thị").fill("Học viên Bản đồ");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill("world map temporary passphrase 123");
  await button("Tạo tài khoản").click();
  await page.getByRole("link", { name: "Để sau" }).click();
  await map.waitFor();
  const art = await map.locator("img").evaluate(async (element) => {
    await element.decode();
    return element.naturalWidth > 0 && element.currentSrc.includes("/world-valley");
  });
  assert(art, "Dedicated map art loads");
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
  await map.locator("img").evaluate((element) => element.decode());
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Mobile layout fits at 360px");
  const viewportBox = await map.boundingBox();
  assert((await size()).width > viewportBox.width, "Mobile map stays pannable inside its viewport");
  if (screenshotDirectory) await page.screenshot({ path: screenshotDirectory + "/mobile.png", fullPage: true });
  await button("Xem trạm · Tự giới thiệu · Sẵn sàng").click();
  await page.getByRole("dialog", { name: "Tự giới thiệu" }).waitFor();
  await button("Bắt đầu · Tự giới thiệu").click();
  await page.waitForURL("**/lesson/attempt/*");
  await heading("Tự giới thiệu").waitFor();
  assert(page.url().includes("/lesson/attempt/"), "Selected map lesson starts a real attempt");
  return { passed: checks.length, checks };
}
