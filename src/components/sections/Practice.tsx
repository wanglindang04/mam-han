import { Spot } from "@/components/art/Spot";
import { PaintedIcon } from "@/components/art/PaintedIcon";
import { useState } from "react";
import { vocabulary } from "@/data/vocabulary";
import { VocabularyCard } from "../learning/VocabularyCard";
import { useStudy } from "../learning/StudyProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { ProgressBar } from "../ui/ProgressBar";
import { Reveal } from "../motion/Reveal";
export function Practice() {
  const [index, setIndex] = useState(0),
    [revealed, setRevealed] = useState(false),
    [pinyin, setPinyin] = useState(true),
    [voiceNote, setVoiceNote] = useState("");
  const { start, completed } = useStudy();
  const word = vocabulary[index];
  function speak() {
    if (!("speechSynthesis" in window)) {
      setVoiceNote(
        "Thiết bị này chưa hỗ trợ đọc thành tiếng. Hãy luyện với pinyin trên thẻ.",
      );
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((v) => /^zh[-_](CN|Hans)/i.test(v.lang)) ??
      voices.find((v) => /^zh/i.test(v.lang));
    if (!voice) {
      setVoiceNote(
        "Chưa tìm thấy giọng tiếng Trung trên thiết bị. Bạn có thể đọc theo pinyin.",
      );
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word.hanzi);
    utterance.lang = "zh-CN";
    utterance.voice = voice;
    utterance.rate = 0.8;
    utterance.onerror = () =>
      setVoiceNote(
        "Chưa phát được âm thanh. Hãy thử lại hoặc đọc theo pinyin.",
      );
    utterance.onend = () => setVoiceNote("Đã đọc xong. Đến lượt bạn!");
    window.speechSynthesis.speak(utterance);
    setVoiceNote("Đang đọc từ tiếng Trung…");
  }
  return (
    <section id="practice" className="practice-section section-space" tabIndex={-1}>
      <div className="container practice-grid">
        <Reveal className="practice-copy">
          <SectionHeading
            align="left"
            eyebrow="THỬ MỘT CHÚT, NHỚ MỘT CHÚT"
            title="Một lời chào, mở đầu vạn kết nối."
            description="Chiếc thẻ nhỏ này là bước đầu tiên. Lật thẻ, nghe âm đọc và thử nói theo cách của bạn."
          />
          <div className="practice-instructions">
            <span>
              <PaintedIcon name="review" size={26} />
              Chạm vào thẻ để xem nghĩa
            </span>
            <span>
              <PaintedIcon name="sound" size={26} />
              Nghe và đọc thành tiếng
            </span>
            <span>
              <Spot name="sprout" size="1.7rem" />
              Ôn lại, để kiến thức bén rễ
            </span>
          </div>
          <Button onClick={() => start("Ôn 3 thẻ từ")}>Ôn 3 thẻ từ</Button>
          <p className="local-progress" aria-live="polite">
            {completed
              ? `Bạn đã hoàn thành ${completed} phiên học trên thiết bị này.`
              : "Hôm nay là một ngày đẹp để bắt đầu."}
          </p>
          {completed > 0 && (
            <ProgressBar
              value={Math.min(completed, 7)}
              max={7}
              label="Mục tiêu 7 phiên học"
            />
          )}
        </Reveal>
        <Reveal className="practice-demo">
          <div className="practice-toolbar">
            <span>GÓC TỪ VỰNG</span>
            <label className="pinyin-toggle">
              <input
                type="checkbox"
                checked={pinyin}
                onChange={(e) => setPinyin(e.target.checked)}
              />
              <span>Pinyin</span>
            </label>
          </div>
          <VocabularyCard
            word={word}
            revealed={revealed}
            onReveal={() => setRevealed((v) => !v)}
            showPinyin={pinyin}
          />
          <div className="practice-card-footer">
            <button
              className="sound-button"
              onClick={speak}
              aria-label="Nghe phát âm"
            >
              <Icon name="sound" size={20} />
            </button>
            <span>
              {String(index + 1).padStart(2, "0")}{" "}
              <span className="text-muted">
                / {String(vocabulary.length).padStart(2, "0")}
              </span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                window.speechSynthesis?.cancel();
                setIndex((v) => (v + 1) % vocabulary.length);
                setRevealed(false);
                setVoiceNote("");
              }}
            >
              Từ tiếp theo
            </Button>
          </div>
          <p className="voice-note" role="status">
            {voiceNote || "Giọng đọc tùy thuộc hỗ trợ của thiết bị."}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
