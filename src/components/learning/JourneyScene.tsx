import { PaintedIcon } from "@/components/art/PaintedIcon";
import type { Chapter } from "@/data/curriculum";
import { PaintedScene } from "../art/PaintedScene";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";

const chapterStories = [
  "Làm quen âm đọc, thanh điệu và những từ đầu tiên. Mọi điều lớn lao đều bắt đầu từ đây.",
  "Mang những điều đã học vào cuộc sống. Từng câu nói mở thêm một cánh cửa.",
  "Nối những từ riêng lẻ thành câu chuyện. Nhìn lại để thấy mình đã đi xa đến thế nào.",
];
const regionSeals = ["初", "行", "远"];

export function JourneyScene({
  chapter,
  index,
  onStart,
}: {
  chapter: Chapter;
  index: number;
  onStart: (chapter: Chapter) => void;
}) {
  return (
    <article className={`realm-row realm-${chapter.art} ${index % 2 ? "realm-reversed" : ""}`}>
      <div className="realm-picture blob-frame">
        <PaintedScene variant={chapter.art} alt={chapter.title} />
        <span className="realm-seal" lang="zh-CN" aria-hidden="true">
          {regionSeals[index % 3]}
        </span>
      </div>
      <div className="realm-copy">
        <span className="tag-solid realm-tag">
          Chặng {index + 1} · {chapter.lessons} bài
        </span>
        <h3>{chapter.title}</h3>
        <p className="realm-subtitle">
          <span lang="zh-CN">{chapter.chinese}</span> · {chapter.description}
        </p>
        <p className="realm-story">{chapterStories[index % 3]}</p>
        <div className="realm-meta">
          <PaintedIcon name="time" size={22} />
          {chapter.minutes} phút cho một khám phá mới
        </div>
        <Button variant="secondary" size="sm" onClick={() => onStart(chapter)}>
          Ôn từ mẫu <Icon name="play" size={14} />
        </Button>
      </div>
    </article>
  );
}
