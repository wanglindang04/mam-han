async (page) => {
  const checks = [];
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const assert = (condition, description) => {
    if (!condition) throw new Error(description);
    checks.push(description);
  };
  const heading = (name) => page.getByRole("heading", { name, exact: true });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const smokeEmail = await page.evaluate(() => sessionStorage.getItem("mam-han-qa-email"));
  const email = smokeEmail ?? `browser-${Date.now()}@example.com`;

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("http://127.0.0.1:57100/");
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name: "Vào lớp" }).click();
  await heading("Đăng nhập").waitFor();
  assert(page.url().endsWith("/login"), "Guest redirected to sign in");
  await page.getByRole("link", { name: "Tạo tài khoản" }).click();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByLabel("Tên hiển thị").fill("Học viên QA");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill("qa demo temporary password 123");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Register fits at 360px");
  await page.getByRole("checkbox", { name: /Tôi đồng ý lưu dữ liệu/ }).check();
  await button("Tạo tài khoản").click();
  await heading("Mục tiêu học").waitFor();
  await page.getByRole("group", { name: "Bạn học tiếng Trung để làm gì?" }).getByRole("radio", { name: "Giao tiếp" }).check();
  await page.getByRole("group", { name: "Bạn đã học tiếng Trung chưa?" }).getByRole("radio", { name: "Đã học cơ bản" }).check();
  await page.getByRole("group", { name: "Thời lượng mỗi ngày" }).getByRole("radio", { name: "15 phút" }).check();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Onboarding fits at 360px");
  await button("Lưu mục tiêu").click();
  await button("Bảng tiến độ").click();
  await heading("Chào, Học viên QA!").waitFor();
  assert(await page.getByRole("link", { name: "Mục tiêu 15 phút mỗi ngày" }).isVisible(), "Onboarding duration appears on the journey");
  const locked = button("Chưa mở · Chào hỏi");
  await locked.waitFor();
  assert(await locked.isDisabled(), "Prerequisite is locked");
  await button("Bắt đầu · Tự giới thiệu").click();
  await heading("Tự giới thiệu").waitFor();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Player fits at 360px");

  const radio = page.getByRole("radio", { name: "我", exact: true });
  await radio.focus();
  await page.keyboard.press("Space");
  assert(await radio.isChecked(), "MCQ selectable by keyboard");
  await button("Kiểm tra").click();
  await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
  const attemptUrl = page.url();
  await page.reload();
  await heading("Chữ này có nghĩa gì?").waitFor();
  assert(page.url() === attemptUrl, "Deep link resumes the same attempt");
  assert(await page.getByText("1/5 câu đã trả lời").isVisible(), "Saved step restored after refresh");
  for (const answer of ["bạn", "叫"]) {
    await page.getByRole("radio", { name: answer, exact: true }).check();
    await button("Kiểm tra").click();
    await button("Tiếp tục").click();
  }
  for (const [index, answer] of ["shi4", "xue2 xi2"].entries()) {
    const input = page.getByRole("textbox", { name: "Pinyin", exact: true });
    await input.fill(answer);
    if (index === 0) {
      const blocked = await input.evaluate((element) => !element.dispatchEvent(new KeyboardEvent("keydown", {
        bubbles: true, cancelable: true, key: "Enter", isComposing: true,
      })));
      assert(blocked, "Enter during an IME composition is blocked");
    }
    await button("Kiểm tra").click();
    await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
    await button("Tiếp tục").click();
  }

  await button("Nộp bài").click();
  await heading("Đã hoàn thành bài học!").waitFor();
  assert(await page.getByRole("dialog", { name: "Kết quả" }).isVisible(), "Result stays above the journey map");
  assert(await page.getByText("+40 XP", { exact: true }).isVisible(), "Result shows authoritative XP");
  await page.getByRole("link", { name: "Xem thẻ đến hạn" }).click();
  await heading("Thẻ đến hạn").waitFor();
  await page.locator(".academy-review-card").first().waitFor();
  assert(await page.locator(".academy-review-card").count() === 5, "Five cards loaded from the review queue");
  const summary = page.locator(".academy-review-card summary").first();
  await summary.focus();
  await page.keyboard.press("Enter");
  assert(await page.locator(".academy-review-card[open]").count() === 1, "Review card opens by keyboard");
  await page.getByRole("link", { name: "Hành trình", exact: true }).click();
  await button("Bảng tiến độ").click();
  await button("Bắt đầu · Chào hỏi").waitFor();
  assert(await button("Bắt đầu · Chào hỏi").isEnabled(), "First pass unlocks the next lesson");

  // Bộ gõ: phím dấu thanh cho pinyin, gợi ý chữ Hán khi gõ pinyin.
  await button("Bắt đầu · Chào hỏi").click();
  await heading("Chào hỏi").waitFor();
  await page.getByRole("radio", { name: "你好", exact: true }).check();
  await button("Kiểm tra").click();
  await button("Tiếp tục").click();
  const pinyinBox = page.getByRole("textbox", { name: "Pinyin", exact: true });
  await pinyinBox.pressSequentially("shui");
  await page.getByRole("button", { name: "Thanh 3: shuǐ" }).click();
  assert(await pinyinBox.inputValue() === "shuǐ", "Tone key marks the syllable being typed");
  await pinyinBox.fill("ni3");
  assert(await pinyinBox.inputValue() === "nǐ", "Tone number after a syllable becomes a tone mark");
  await pinyinBox.fill("shui3");
  await button("Kiểm tra").click();
  await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
  await button("Tiếp tục").click();
  const hanziBox = page.getByRole("combobox", { name: "Chữ Hán" });
  await hanziBox.pressSequentially("nihao");
  const suggestions = page.getByRole("listbox", { name: "Gợi ý chữ Hán" });
  await suggestions.getByRole("option", { name: "你好", exact: true }).waitFor();
  assert(await suggestions.getByRole("option").first().textContent() === "1你好", "Course word is the first suggestion for nihao");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Suggestions fit at 360px");
  await page.keyboard.press("Space");
  assert(await hanziBox.inputValue() === "你好", "Space picks the highlighted suggestion");
  await button("Kiểm tra").click();
  await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
  await button("Tiếp tục").click();
  await hanziBox.pressSequentially("ni");
  await suggestions.getByRole("option", { name: "你", exact: true }).waitFor();
  await page.keyboard.press("1");
  assert(await hanziBox.inputValue() === "你", "Number key picks a suggestion");
  await page.keyboard.press("Backspace");
  await hanziBox.pressSequentially("xiexie");
  await suggestions.getByRole("option", { name: "谢谢", exact: true }).click();
  assert(await hanziBox.inputValue() === "谢谢", "Clicking a suggestion inserts the word");
  await button("Kiểm tra").click();
  await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
  await button("Tiếp tục").click();
  await button("Nộp bài").click();
  await heading("Đã hoàn thành bài học!").waitFor();
  await page.getByRole("link", { name: "Về hành trình" }).click();
  await button("Bảng tiến độ").click();
  await button("Đóng bảng").waitFor();

  await button("Đóng bảng").click();
  await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
  await page.getByLabel("Ngôn ngữ giao diện lớp học").selectOption("en-US");
  await page.getByLabel("Chữ trên thẻ ôn").selectOption("traditional");
  await page.getByLabel("Pinyin", { exact: true }).selectOption("onTap");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Settings fits at 360px");
  await button("Lưu cài đặt").click();
  await heading("Settings").waitFor();
  assert(await page.locator("html").getAttribute("lang") === "en-US", "Language change applies to the learner interface");
  await page.reload();
  await heading("Settings").waitFor();
  assert(await page.getByLabel("Meaning language on review cards").inputValue() === "vi", "UI language and review meaning locale are independent");
  assert(await page.getByLabel("Script on review cards").inputValue() === "traditional", "Review display preferences persist after reload");
  await page.getByRole("link", { name: "Review", exact: true }).click();
  const traditionalCard = page.locator(".academy-review-card").filter({ hasText: "學習" });
  await traditionalCard.waitFor();
  assert(await traditionalCard.locator("[lang='zh-Hant']").textContent() === "學習", "Review displays the available traditional glyph");
  assert(!(await traditionalCard.locator("[lang='zh-Latn']").isVisible()), "Pinyin stays hidden before opening the card");
  await traditionalCard.locator("summary").click();
  assert(await traditionalCard.getByText("học tập").isVisible() && await traditionalCard.getByText("xuéxí").isVisible(), "Opening the card reveals Vietnamese meaning and Pinyin");
  await page.getByRole("link", { name: "Journey", exact: true }).click();
  await button("Dashboard").click();
  await heading("Hi, Học viên QA!").waitFor();
  await page.getByText("80 XP", { exact: true }).waitFor();
  assert(await page.getByRole("link", { name: "Daily goal: 15 minutes" }).isVisible(), "Locale change preserves XP and study goal");
  await button("Close panel").click();
  await button("Sign out").click();
  await heading("Đăng nhập").waitFor();
  assert(errors.length === 0, "No browser runtime errors");
  return { passed: checks.length, checks };
}
