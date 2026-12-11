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
  // Đáp án lấy từ content/hsk30-l1 (hành trình 1): chữ → [nghĩa tiếng Việt, pinyin].
  const words = {"你":["bạn, anh, chị (ngôi thứ hai)","nǐ"],"好":["tốt, khỏe, hay","hǎo"],"我":["tôi, tớ, mình","wǒ"],"您":["ngài, ông, bà (lịch sự)","nín"],"再见":["tạm biệt, hẹn gặp lại","zàijiàn"],"谢谢":["cảm ơn","xièxie"],"不客气":["đừng khách sáo, không có gì","bùkèqi"],"是":["là","shì"],"不":["không, chẳng","bù"],"他":["anh ấy, ông ấy, cậu ấy","tā"],"她":["cô ấy, chị ấy, bà ấy","tā"],"人":["người","rén"],"谁":["ai","shéi"],"吗":["trợ từ cuối câu hỏi có/không","ma"]};
  const hanziByMeaning = Object.fromEntries(Object.entries(words).map(([hanzi, [meaning]]) => [meaning, hanzi]));
  const toneDigits = { "ā": "a1", "á": "a2", "ǎ": "a3", "à": "a4", "ē": "e1", "é": "e2", "ě": "e3", "è": "e4", "ī": "i1", "í": "i2", "ǐ": "i3", "ì": "i4", "ō": "o1", "ó": "o2", "ǒ": "o3", "ò": "o4", "ū": "u1", "ú": "u2", "ǔ": "u3", "ù": "u4" };
  // "zàijiàn" → "zai4jian4": số thanh gõ sau âm tiết để kiểm tra bộ chuyển dấu thanh.
  const asDigits = (pinyin) => pinyin.replace(/([āáǎàēéěèīíǐìōóǒòūúǔù])([a-z]*?)(?=[bcdfghjklmnpqrstwxyz][aeiouāáǎàēéěèīíǐìōóǒòūúǔù]|$)/g,
    (match, mark, rest) => toneDigits[mark][0] + rest + toneDigits[mark][1]);
  const plain = (pinyin) => pinyin.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  /** Trả lời đúng câu hỏi đang hiện, dựa vào đề và gợi ý. */
  async function answerCurrent() {
    const prompt = await page.locator(".question-prompt").textContent();
    const cue = await page.locator(".academy-cue").textContent();
    if (prompt === "Từ này có nghĩa là gì?") await page.getByRole("radio", { name: words[cue][0], exact: true }).check();
    else if (prompt === "Chọn chữ Hán đúng với nghĩa này.") await page.getByRole("radio", { name: hanziByMeaning[cue], exact: true }).check();
    else if (prompt === "Gõ pinyin có dấu thanh cho từ này.") await page.getByRole("textbox", { name: "Pinyin", exact: true }).fill(asDigits(words[cue][1]));
    else if (prompt === "Gõ chữ Hán cho từ này.") {
      const [pinyin, meaning] = cue.split(" · ");
      await page.getByRole("combobox", { name: "Chữ Hán" }).pressSequentially(plain(pinyin));
      await page.getByRole("listbox", { name: "Gợi ý chữ Hán" }).getByRole("option", { name: hanziByMeaning[meaning], exact: true }).click();
    } else throw new Error(`Dạng câu hỏi lạ: ${prompt}`);
    await button("Kiểm tra").click();
    await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
    await button("Tiếp tục").click();
  }

  const firstLesson = "Chào hỏi và cảm ơn";
  const secondLesson = "Là, không là, ai";
  const locked = button(`Chưa mở · ${secondLesson}`);
  await locked.waitFor();
  assert(await locked.isDisabled(), "Prerequisite is locked");
  assert(await page.getByText("0/10 bài trong hành trình").first().isVisible(), "Dashboard shows the journey progress");
  await button(`Bắt đầu · ${firstLesson}`).click();
  await heading(firstLesson).waitFor();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Player fits at 360px");

  // Thẻ từ mới trước câu hỏi.
  await heading("Từ mới trong bài").waitFor();
  assert(await page.getByText("Thẻ 1/7").isVisible(), "Vocabulary lesson opens with its new-word cards");
  assert(await page.locator(".intro-card__glyph").textContent() === "你" && await page.getByText("bạn, anh, chị (ngôi thứ hai)").isVisible(), "Card shows the word with its meaning");
  assert(await page.locator(".intro-card__example-zh").isVisible(), "Card shows an example sentence");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Word cards fit at 360px");
  for (let card = 1; card < 7; card += 1) await button("Thẻ tiếp").click();
  assert(await page.getByText("Thẻ 7/7").isVisible(), "Cards can be paged to the last word");
  await button("Bắt đầu luyện tập").click();

  const radio = page.getByRole("radio", { name: words["你"][0], exact: true });
  await radio.focus();
  await page.keyboard.press("Space");
  assert(await radio.isChecked(), "MCQ selectable by keyboard");
  await button("Kiểm tra").click();
  await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
  const attemptUrl = page.url();
  await page.reload();
  await heading("Từ này có nghĩa là gì?").waitFor();
  assert(page.url() === attemptUrl, "Deep link resumes the same attempt");
  assert(await page.getByText("1/10 câu đã trả lời").isVisible(), "Saved step restored after refresh without the cards");
  for (let step = 1; step < 10; step += 1) await answerCurrent();

  await button("Nộp bài").click();
  await heading("Đã hoàn thành bài học!").waitFor();
  assert(await page.getByRole("dialog", { name: "Kết quả" }).isVisible(), "Result stays above the journey map");
  assert(await page.getByText("+40 XP", { exact: true }).isVisible(), "Result shows authoritative XP");
  await page.getByRole("link", { name: "Xem thẻ đến hạn" }).click();
  await heading("Thẻ đến hạn").waitFor();
  await page.locator(".academy-review-card").first().waitFor();
  assert(await page.locator(".academy-review-card").count() === 9, "Nine cards (word × skill) loaded from the review queue");
  const summary = page.locator(".academy-review-card summary").first();
  await summary.focus();
  await page.keyboard.press("Enter");
  assert(await page.locator(".academy-review-card[open]").count() === 1, "Review card opens by keyboard");
  await page.getByRole("link", { name: "Hành trình", exact: true }).click();
  await button("Bảng tiến độ").click();
  await button(`Bắt đầu · ${secondLesson}`).waitFor();
  assert(await button(`Bắt đầu · ${secondLesson}`).isEnabled(), "First pass unlocks the next lesson");
  assert(await page.getByText("1/10 bài trong hành trình").first().isVisible(), "Journey progress counts the passed lesson");

  // Bộ gõ: phím dấu thanh cho pinyin, gợi ý chữ Hán khi gõ pinyin.
  await button(`Bắt đầu · ${secondLesson}`).click();
  await heading(secondLesson).waitFor();
  for (let card = 1; card < 7; card += 1) await button("Thẻ tiếp").click();
  await button("Bắt đầu luyện tập").click();
  for (let step = 0; step < 10; step += 1) {
    const prompt = await page.locator(".question-prompt").textContent();
    const cue = await page.locator(".academy-cue").textContent();
    if (prompt === "Gõ pinyin có dấu thanh cho từ này.") {
      const pinyinBox = page.getByRole("textbox", { name: "Pinyin", exact: true });
      await pinyinBox.fill("ni3");
      assert(await pinyinBox.inputValue() === "nǐ", "Tone number after a syllable becomes a tone mark");
      await pinyinBox.fill("");
      await pinyinBox.pressSequentially(plain(words[cue][1]));
      const accents = { "\u0304": 1, "\u0301": 2, "\u030c": 3, "\u0300": 4 };
      const [, tone] = Object.entries(accents).find(([accent]) => words[cue][1].normalize("NFD").includes(accent));
      await page.getByRole("button", { name: `Thanh ${tone}: ${words[cue][1]}` }).click();
      assert(await pinyinBox.inputValue() === words[cue][1], "Tone key marks the syllable being typed");
      await button("Kiểm tra").click();
      await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
      await button("Tiếp tục").click();
    } else if (prompt === "Gõ chữ Hán cho từ này.") {
      const hanziBox = page.getByRole("combobox", { name: "Chữ Hán" });
      const suggestions = page.getByRole("listbox", { name: "Gợi ý chữ Hán" });
      await hanziBox.pressSequentially("ni");
      await suggestions.getByRole("option", { name: "你", exact: true }).waitFor();
      await page.keyboard.press("1");
      assert(await hanziBox.inputValue() === "你", "Number key picks a suggestion");
      await page.keyboard.press("Backspace");
      const [pinyin, meaning] = cue.split(" · ");
      const expected = hanziByMeaning[meaning];
      await hanziBox.pressSequentially(plain(pinyin));
      await suggestions.getByRole("option", { name: expected, exact: true }).waitFor();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Suggestions fit at 360px");
      assert((await suggestions.getByRole("option").first().textContent()) === `1${expected}`, "Course word is the first suggestion");
      await page.keyboard.press("Space");
      assert(await hanziBox.inputValue() === expected, "Space picks the highlighted suggestion");
      await button("Kiểm tra").click();
      await page.getByRole("status").filter({ hasText: "Chính xác." }).waitFor();
      await button("Tiếp tục").click();
    } else await answerCurrent();
  }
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
  const traditionalCard = page.locator(".academy-review-card").filter({ hasText: "謝謝" }).first();
  await traditionalCard.waitFor();
  assert(await traditionalCard.locator("[lang='zh-Hant']").textContent() === "謝謝", "Review displays the available traditional glyph");
  assert(!(await traditionalCard.locator("[lang='zh-Latn']").isVisible()), "Pinyin stays hidden before opening the card");
  await traditionalCard.locator("summary").click();
  assert(await traditionalCard.getByText("cảm ơn").isVisible() && await traditionalCard.getByText("xièxie").isVisible(), "Opening the card reveals Vietnamese meaning and Pinyin");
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
