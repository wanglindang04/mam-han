import { useState } from "react";
import { chapters, levelNames, type Level } from "@/data/curriculum";
import { LevelPicker } from "../learning/LevelPicker";
import { JourneyScene } from "../learning/JourneyScene";
import { useStudy } from "../learning/StudyProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../motion/Reveal";
export function Journey() {
  const [level, setLevel] = useState<Level>(1);
  const { start } = useStudy();
  return (
    <section id="journey" className="realm-section" tabIndex={-1}>
      <div className="container">
        <SectionHeading
          eyebrow="THẾ GIỚI CỦA MẦM"
          title="Bạn sẽ đi đến đâu hôm nay?"
          description="Qua rừng tre, bên dòng sông, lên những đỉnh núi. Ở mỗi nơi, một điều mới đang chờ bạn khám phá."
        />
        <LevelPicker value={level} onChange={setLevel} />
        <p className="level-description" aria-live="polite">
          HSK {level} · {levelNames[level]}
        </p>
        <div className="realm-list">
          {chapters[level].map((chapter, i) => (
            <Reveal key={chapter.id}>
              <JourneyScene
                chapter={chapter}
                index={i}
                onStart={() => start("Ôn thẻ từ mẫu")}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
