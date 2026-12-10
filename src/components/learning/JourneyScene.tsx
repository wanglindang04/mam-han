import type { Chapter } from "@/data/curriculum";
import { PaintedScene } from "../art/PaintedScene";
import { Badge } from "../ui/Badge";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";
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
    <article
      className={`realm-row realm-${chapter.art} ${index % 2 ? "realm-reversed" : ""}`}
    >
      <div className="realm-picture">
        <span className="realm-echo" aria-hidden="true" />
        <PaintedScene variant={chapter.art} alt={chapter.title} />
        <span className="realm-seal" lang="zh-CN" aria-hidden="true">
          {["初", "行", "远"][index % 3]}
        </span>
      </div>
      <div className="realm-copy">
        <Badge tone={index === 1 ? "peach" : "jade"}>
          Chặng {index + 1} · {chapter.lessons} bài học mẫu
        </Badge>
        <p className="realm-hanzi" lang="zh-CN">
          {chapter.chinese}
        </p>
        <h3>{chapter.title}</h3>
        <p>
          {chapter.description}{" "}
          {index === 0
            ? "Làm quen âm đọc, thanh điệu và những từ đầu tiên. Mọi điều lớn lao đều bắt đầu từ đây."
            : index === 1
              ? "Mang những điều đã học vào cuộc sống. Từng câu nói mở thêm một cánh cửa."
              : "Nối những từ riêng lẻ thành câu chuyện. Nhìn lại để thấy mình đã đi xa đến thế nào."}
        </p>
        <div className="realm-meta">
          <Icon name="clock" size={18} />
          {chapter.minutes} phút cho một khám phá mới
        </div>
        <Button variant="secondary" onClick={() => onStart(chapter)}>
          Khám phá chương này <Icon name="play" size={14} />
        </Button>
      </div>
    </article>
  );
}
