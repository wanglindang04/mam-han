async (page) => {
  const checks = [];
  const assert = (pass, message) => {
    if (!pass) throw new Error(message);
    checks.push(message);
  };
  const heading = (name) => page.getByRole("heading", { name, exact: true });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const base = "http://127.0.0.1:57100";

  await page.goto(base);
  const email = await page.evaluate(() => sessionStorage.getItem("mam-han-qa-email")) ?? `trial-qa-${Date.now()}@example.com`;
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole("link", { name: "Học thử 3 câu", exact: true }).click();
  await heading("Học thử tiếng Trung").waitFor();
  assert(page.url().endsWith("/trial"), "Landing leads to the guest trial");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Trial fits at 360px");
  await button("Bắt đầu học thử").click();
  await heading("Chào bạn!").waitFor();

  const firstAnswer = page.getByRole("radio", { name: "你好", exact: true });
  await firstAnswer.focus();
  await page.keyboard.press("Space");
  assert(await firstAnswer.isChecked(), "Guest can answer with the keyboard");
  await button("Kiểm tra").click();
  await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
  await page.reload();
  await heading("Chữ nào có nghĩa là “tôi”?").waitFor();
  assert(await page.getByText("1/3 câu đã trả lời", { exact: true }).isVisible(), "Guest attempt resumes after reload");
  await page.getByRole("radio", { name: "我", exact: true }).check();
  await button("Kiểm tra").click();
  await button("Tiếp tục").click();
  await page.getByRole("textbox", { name: "Pinyin", exact: true }).fill("ni3");
  await button("Kiểm tra").click();
  await button("Tiếp tục").click();
  await heading("Đã xong bài học thử").waitFor();
  assert(await page.getByText("3/3", { exact: true }).isVisible(), "Guest sees the server result");
  await page.locator(".academy-trial-feedback summary").click();
  assert(await page.getByText(/Bạn cũng có thể gõ ni3/).isVisible(), "Guest can revisit feedback");
  const { attemptId } = await page.evaluate(async () => {
    const { attempt } = await fetch("/api/v1/trial").then((response) => response.json());
    return { attemptId: attempt.id };
  });

  await button("Lưu kết quả").click();
  await page.getByRole("link", { name: "Tạo tài khoản để lưu", exact: true }).click();
  await page.getByLabel("Tên hiển thị").fill("Khách QA");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill("qa guest temporary passphrase 123");
  await page.getByRole("checkbox", { name: /Tôi đồng ý lưu dữ liệu/ }).check();
  await button("Tạo tài khoản").click();
  await heading("Mục tiêu học").waitFor();
  await page.getByRole("link", { name: "Để sau", exact: true }).click();
  await button("Bảng tiến độ").click();
  await page.getByText("40 XP", { exact: true }).waitFor();
  assert(await heading("Chào, Khách QA!").isVisible(), "Registration merges the guest reward");
  await page.goto(base + "/trial");
  await page.getByRole("status").filter({ hasText: "Kết quả đã được lưu vào tài khoản." }).waitFor();
  assert(await page.getByRole("link", { name: "Vào lớp", exact: true }).isVisible(), "Claimed guest trial guides the learner back to class");
  return { passed: checks.length, checks, attemptId };
}
