import { Link } from "react-router-dom";
import { useState } from "react";
import {
  Button,
  FormInput,
  Badge,
  Icon,
  ProgressBar,
  SectionHeading,
  Landscape,
  PaintedScene,
  TigerMark,
  JourneyScene,
  LevelPicker,
  JourneyCard,
  VocabularyCard,
  StudyProvider,
  useStudy,
  Reveal,
  type IconName,
} from "@/components";
import { ColorAndTypeGallery, ComponentGallery, StickerGallery } from "./showcase/DesignGallery";
import { AcademyBrand } from "@/features/learning/AcademyBrand";
import { chapters, type Level } from "@/data/curriculum";
import { vocabulary } from "@/data/vocabulary";
const icons: IconName[] = [
  "leaf",
  "sound",
  "brush",
  "cards",
  "check",
  "chevron",
  "play",
  "clock",
  "book",
  "spark",
  "close",
  "menu",
  "sun",
  "refresh",
  "mountain",
];
function ShowcaseContent() {
  const [level, setLevel] = useState<Level>(1),
    [revealed, setRevealed] = useState(false),
    [progress, setProgress] = useState(40),
    [notice, setNotice] = useState("");
  const { start, completed } = useStudy();
  return (
    <>
      <header className="container pt-7 flex items-center justify-between gap-4">
        <AcademyBrand />
        <Link className="text-link" to="/">
          Về trang chủ
        </Link>
      </header>
      <main id="main" className="container showcase-v2">
        <div className="showcase-intro">
          <p className="eyebrow">MẦM HÁN · DESIGN SYSTEM V2.1</p>
          <h1>Những mảnh ghép nhỏ.</h1>
          <p>
            Đồ họa nguyên bản, tương tác có chủ đích. Một không gian để thử từng
            component, trạng thái và cách chúng kết hợp với nhau.
          </p>
          <nav className="showcase-nav" aria-label="Mục trong showcase">
            {[
              ["tokens", "Design tokens"],
              ["controls", "Controls"],
              ["components", "Bề mặt & spot"],
              ["graphics", "Đồ họa"],
              ["learning", "Học tập"],
            ].map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
        </div>
        <section id="tokens" className="showcase-section">
          <h2>Màu sắc & typography</h2>
          <p>Design System V2 · nền sáng lạnh, màu riêng cho từng vùng đất.</p>
          <ColorAndTypeGallery />
          <SectionHeading
            eyebrow="SECTION HEADING"
            title="Học để hiểu, nhớ để dùng."
            description="Một heading có eyebrow và phần mô tả độc lập."
            align="left"
          />
        </section>
        <section id="controls" className="showcase-section">
          <h2>Controls & trạng thái</h2>
          <p>
            Nút, ô nhập và trạng thái tương tác.
          </p>
          <div className="showcase-row">
            <Button onClick={() => setNotice("Primary đã được nhấn.")}>
              <Icon name="leaf" size={18} />
              Primary
            </Button>
            <Button
              variant="secondary"
              onClick={() => setNotice("Secondary đã được nhấn.")}
            >
              Secondary
            </Button>
            <Button
              variant="ghost"
              onClick={() => setNotice("Ghost đã được nhấn.")}
            >
              Ghost
            </Button>
            <Button size="sm" onClick={() => setNotice("Small đã được nhấn.")}>
              Small
            </Button>
            <Button disabled>Disabled</Button>
            <Button loading>Đang tải</Button>
          </div>
          <div className="mt-4 grid max-w-sm gap-4">
            <FormInput label="Email" type="email" placeholder="ban@example.com" />
            <FormInput label="Tên hiển thị" defaultValue="A" error="Nhập ít nhất 2 ký tự." />
          </div>
          <p role="status">{notice || "Chưa có thao tác."}</p>
          <div className="showcase-row">
            <Badge>
              <Icon name="leaf" size={14} />
              Đang học
            </Badge>
            <Badge tone="peach">Mới khám phá</Badge>
            <Badge tone="neutral">Chưa bắt đầu</Badge>
          </div>
          <div className="showcase-row">
            {icons.map((name) => (
              <div
                key={name}
                className="flex flex-col items-center gap-2 p-3 text-xs"
              >
                <Icon name={name} />
                {name}
              </div>
            ))}
          </div>
          <label htmlFor="progress-control" className="text-sm">
            Tiến độ: {progress}%
          </label>
          <input
            id="progress-control"
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="block my-4 w-full max-w-md accent-jade"
          />
          <div className="max-w-md">
            <ProgressBar value={progress} label="Tiến độ minh họa" />
          </div>
        </section>
        <section id="components" className="showcase-section">
          <h2>Tag, bề mặt, spot và trạng thái</h2>
          <p>Những khối dựng sẵn của hệ thiết kế V2.1: nút đặc, thẻ nổi, tile tô màu, tranh spot, khung giọt nước, tiến độ và phản hồi.</p>
          <ComponentGallery />
        </section>
        <section id="graphics" className="showcase-section">
          <h2>Đồ họa nguyên bản</h2>
          <h3 className="gallery-subtitle">Tiểu Hổ · 9 sticker</h3>
          <StickerGallery />
          <h3 className="gallery-subtitle">Tranh vùng đất</h3>
          <p>
            Tranh cho từng vùng học, linh vật tiểu hổ và SVG. Tài nguyên tạo
            riêng cho dự án; không ảnh lấy từ MaruMori.
          </p>
          <div className="showcase-art">
            <Landscape variant="valley" alt="Thung lũng" />
            <Landscape variant="river" alt="Dòng sông" />
            <Landscape variant="mountain" alt="Núi xa" />
            <TigerMark />
          </div>
          <p className="mt-4 text-sm text-muted">
            SVG hình học của phiên bản đầu được giữ như asset tham khảo. Trang
            chính sử dụng bộ tranh bên dưới.
          </p>
          <div className="showcase-painted">
            <PaintedScene variant="valley" alt="Trường học giữa rừng tre" />
            <PaintedScene variant="river" alt="Phố đèn lồng ven sông" />
            <PaintedScene variant="mountain" alt="Núi trên mây" />
          </div>
          <div className="showcase-row">
            <TigerMark />
            <span>
              TigerMark · SVG độc lập cho navigation và trạng thái hoàn tất.
            </span>
          </div>
          <Reveal className="mt-6">
            <Badge>Reveal · transform + opacity · reduced motion</Badge>
          </Reveal>
        </section>
        <section id="learning" className="showcase-section">
          <h2>Component học tập</h2>
          <p>
            Chọn level, lật thẻ và mở phiên học. State của từng ví dụ độc lập.
          </p>
          <LevelPicker value={level} onChange={setLevel} />
          <JourneyScene
            chapter={chapters[level][0]}
            index={0}
            onStart={(c) => start(c.title)}
          />
          <div className="journey-grid my-6">
            {chapters[level].map((chapter) => (
              <JourneyCard
                key={chapter.id}
                chapter={chapter}
                onStart={(c) => start(c.title)}
              />
            ))}
          </div>
          <div className="showcase-learning">
            <VocabularyCard
              word={vocabulary[0]}
              revealed={revealed}
              onReveal={() => setRevealed((v) => !v)}
            />
            <div className="showcase-description">
              <h3>ReviewSession</h3>
              <p className="text-sm text-muted my-4">
                Dialog native: giữ focus, đóng bằng Escape, chỉ đánh giá sau khi
                lật đáp án. Từ chưa nhớ sẽ được hỏi lại.
              </p>
              <Button onClick={() => start()}>Mở phiên ôn tập</Button>
              <p className="text-sm text-muted mt-5" aria-live="polite">
                Đã hoàn thành: {completed} phiên. Tiến độ được lưu cục bộ.
              </p>
              <p className="text-xs text-muted mt-4">
                Đây là dữ liệu minh họa giao diện, chưa phải khóa học hay thuật
                toán SRS chính thức.
              </p>
            </div>
          </div>
        </section>
        </main>
      <footer className="container pb-8 text-center text-xs text-muted">
        Mầm Hán · Thư viện React component · React / Vite / TypeScript /
        Tailwind / Motion
      </footer>
    </>
  );
}
export default function Showcase() {
  return (
    <StudyProvider>
      <ShowcaseContent />
    </StudyProvider>
  );
}
