import { PaintedIcon } from "@/components/art/PaintedIcon";
import type { Chapter } from "@/data/curriculum";
import { PaintedScene } from "../art/PaintedScene";
import { Icon } from "../ui/Icon";
export function JourneyCard({
  chapter,
  onStart,
}: {
  chapter: Chapter;
  onStart: (chapter: Chapter) => void;
}) {
  return (
    <article className={`journey-card journey-${chapter.art}`}>
      <div className="journey-image">
        <PaintedScene variant={chapter.art} />
        <span className="journey-chinese" lang="zh-CN">
          {chapter.chinese}
        </span>
      </div>
      <div className="journey-copy">
        <p className="eyebrow">{chapter.tag}</p>
        <h3>{chapter.title}</h3>
        <p>{chapter.description}</p>
        <div className="journey-meta">
          <span>
            <PaintedIcon name="lesson" size={20} />
            {chapter.lessons} bài học mẫu
          </span>
          <span>
            <PaintedIcon name="time" size={20} />
            {chapter.minutes} phút / bài
          </span>
        </div>
        <button className="chapter-button" onClick={() => onStart(chapter)}>
          Khám phá chương này <Icon name="play" size={15} />
        </button>
      </div>
    </article>
  );
}
