import type { CSSProperties } from "react";
import { Spot, type SpotName } from "@/components/art/Spot";
import { Sticker, type StickerPose, type StickerTint } from "@/components/art/Sticker";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";

// Dữ liệu minh hoạ cho thư viện Design System V2 (docs/DESIGN_SYSTEM_V2.md).

type Swatch = { name: string; token: string; hex: string; note: string };

const baseColors: Swatch[] = [
  { name: "Paper", token: "--color-paper", hex: "#f7f9fc", note: "Nền trang" },
  { name: "Surface", token: "--color-surface", hex: "#ffffff", note: "Thẻ, panel" },
  { name: "Ink", token: "--color-ink", hex: "#2f3a45", note: "Chữ chính" },
  { name: "Muted", token: "--color-muted", hex: "#7d8896", note: "Mô tả" },
  { name: "Line", token: "--color-line", hex: "#e4e9f0", note: "Phân cách dòng" },
  { name: "Primary", token: "--color-primary", hex: "#2f80ed", note: "Hành động" },
  { name: "Primary 2", token: "--color-primary-2", hex: "#5aa9f0", note: "Mép đáy nút 3D" },
  { name: "Primary soft", token: "--color-primary-soft", hex: "#e8f2fe", note: "Nền nhấn" },
];

const regions: { name: string; token: TintName; hex: string; level: string }[] = [
  { name: "Sun", token: "sun", hex: "#ffb938", level: "HSK 1 · XP" },
  { name: "Leaf", token: "leaf", hex: "#3fbf7f", level: "HSK 2 · đúng" },
  { name: "Sea", token: "sea", hex: "#22b5b0", level: "HSK 3 · nghe" },
  { name: "Plum", token: "plum", hex: "#8b6cf0", level: "HSK 4 · thành tựu" },
  { name: "Coral", token: "coral", hex: "#ff6b5e", level: "HSK 5 · sai" },
  { name: "Rose", token: "rose", hex: "#f06292", level: "HSK 6" },
];

type TintName = Exclude<StickerTint, "primary">;

const tones = regions.map(({ name, token, level }) => ({ name, token, level }));

const spots: SpotName[] = [
  "lantern", "seal", "cards", "map", "gate", "key", "envelope", "shield", "book", "devices",
  "globe", "brush", "hourglass", "teacup", "briefcase", "kite", "sprout", "flag", "medal", "compass",
];

const stickers: { pose: StickerPose; tint: StickerTint; use: string }[] = [
  { pose: "wave", tint: "primary", use: "Chào / đăng nhập" },
  { pose: "read", tint: "sun", use: "Đang học" },
  { pose: "cheer", tint: "leaf", use: "Đúng / hoàn thành" },
  { pose: "think", tint: "coral", use: "Sai / lỗi" },
  { pose: "sleep", tint: "plum", use: "Trống / 404" },
  { pose: "write", tint: "sea", use: "Luyện viết" },
  { pose: "map", tint: "sun", use: "Bản đồ / đăng ký" },
  { pose: "shield", tint: "sea", use: "Bảo mật" },
  { pose: "lantern", tint: "rose", use: "Khám phá" },
];

function colorStyle(name: string, property: string): CSSProperties {
  return { [property]: `var(--color-${name})` } as CSSProperties;
}

/* #region Màu và chữ */
export function ColorAndTypeGallery() {
  return (
    <>
      <h3 className="gallery-subtitle">Màu nền tảng</h3>
      <div className="swatch-grid">
        {baseColors.map(({ name, token, hex, note }) => (
          <div className="swatch" key={token}>
            <span className="swatch-chip" style={{ background: `var(${token})` }} />
            <strong>{name}</strong>
            <code>{hex}</code>
            <small>{note}</small>
          </div>
        ))}
      </div>
      <h3 className="gallery-subtitle">Màu vùng đất</h3>
      <div className="swatch-grid swatch-grid-regions">
        {regions.map(({ name, token, hex, level }) => (
          <div className="swatch swatch-region" key={token} style={colorStyle(token, "--swatch")}>
            <span className="swatch-chip swatch-chip-region">
              <span className="swatch-soft" style={{ background: `var(--color-${token}-soft)` }} />
            </span>
            <strong>{name}</strong>
            <code>{hex}</code>
            <small>{level}</small>
          </div>
        ))}
      </div>
      <h3 className="gallery-subtitle">Chữ</h3>
      <div className="type-grid">
        <div className="raised type-card">
          <small>Display · M PLUS Rounded 1c 800</small>
          <p className="type-display">Mỗi ngày một chút.</p>
        </div>
        <div className="raised type-card">
          <small>Body · Nunito 400–800</small>
          <p className="type-body">Học để hiểu, nhớ để dùng. Mỗi bài chỉ vài phút, đủ để bạn tiến thêm một bước.</p>
        </div>
        <div className="raised type-card">
          <small>Hanzi · Noto Sans SC</small>
          <p className="type-hanzi" lang="zh-CN">你好，朋友！</p>
        </div>
        <div className="raised type-card">
          <small>Pinyin · Nunito 700</small>
          <p className="type-pinyin">nǐ hǎo, péngyou</p>
        </div>
      </div>
    </>
  );
}
/* #endregion */

/* #region Tag, bề mặt, spot, khung blob, tiến độ, trạng thái */
export function ComponentGallery() {
  return (
    <>
      <h3 className="gallery-subtitle">Tag</h3>
      <div className="showcase-row">
        {regions.map(({ name, token }) => (
          <span className="tag-solid" key={token} style={colorStyle(token, "--tag-color")}>
            {name}
          </span>
        ))}
        <span className="badge badge-jade">Nền nhạt</span>
      </div>

      <h3 className="gallery-subtitle">Nút đặc, mép đáy 3D</h3>
      <div className="showcase-row">
        <Button>Nút chính</Button>
        <Button variant="secondary">Nút phụ</Button>
        <Button variant="ghost">Nút nhẹ</Button>
      </div>
      <p className="gallery-note">Không gradient. Chiều sâu chỉ đến từ mép dưới đậm hơn.</p>

      <h3 className="gallery-subtitle">Bề mặt nổi (.raised)</h3>
      <div className="surface-demo-row">
        <article className="raised surface-demo">
          <h4>Thẻ nổi</h4>
          <p>Nền trắng, không viền, chỉ có bóng. Dùng cho khối độc lập.</p>
        </article>
        <article className="raised raised-interactive surface-demo">
          <h4>Thẻ bấm được</h4>
          <p>Rê chuột để thấy thẻ nhấc lên và bóng đậm hơn.</p>
        </article>
      </div>

      <h3 className="gallery-subtitle">Tile tô màu (.tile)</h3>
      <div className="tile-demo-grid">
        {tones.map(({ name, token, level }) => (
          <article className="tile tile-demo" data-tone={token} key={token}>
            <span className="tile-label">{name}</span>
            <p>{level}</p>
          </article>
        ))}
      </div>
      <p className="gallery-note">Cả bề mặt tô màu nhạt, không viền, không bóng. Mỗi màn chỉ một nhóm tile.</p>

      <h3 className="gallery-subtitle">Tranh spot thay icon</h3>
      <div className="spot-grid">
        {spots.map((name) => (
          <figure className="spot-item" key={name}>
            <Spot name={name} size="4.5rem" />
            <figcaption>{name}</figcaption>
          </figure>
        ))}
      </div>

      <h3 className="gallery-subtitle">Khung giọt nước</h3>
      <div className="blob-grid">
        {(["primary", "leaf", "plum"] as const).map((color, i) => (
          <div className="blob-frame blob-demo" key={color} style={colorStyle(color, "--blob-color")}>
            <img
              src={["/art/painted/valley-tiger.webp", "/art/painted/river-tiger.webp", "/art/painted/mountain-tiger.webp"][i]}
              alt=""
              loading="lazy"
            />
          </div>
        ))}
      </div>

      <h3 className="gallery-subtitle">Tiến độ theo vùng</h3>
      <div className="progress-stack">
        {regions.map(({ name, token }, i) => (
          <div key={token} style={{ "--progress-color": `var(--color-${token})`, "--progress-color-2": `var(--color-${token})` } as CSSProperties}>
            <ProgressBar value={25 + i * 14} label={`Tiến độ vùng ${name}`} />
          </div>
        ))}
      </div>

      <h3 className="gallery-subtitle">Trạng thái đúng / sai</h3>
      <div className="feedback-demo">
        <p className="academy-feedback">
          <strong>Chính xác.</strong> 你好 nghĩa là “xin chào”.
        </p>
        <p className="feedback-wrong">
          <strong>Chưa đúng.</strong> Thử lại với chữ 我 nhé.
        </p>
      </div>
      <div className="state-demo">
        <EmptyState pose="sleep" tint="plum" title="Chưa có gì ở đây" description="Bắt đầu một bài học để lấp đầy trang này." />
      </div>
    </>
  );
}
/* #endregion */

/* #region 9 sticker */
export function StickerGallery() {
  return (
    <div className="sticker-grid">
      {stickers.map(({ pose, tint, use }) => (
        <figure className="sticker-tile" key={pose}>
          <Sticker pose={pose} tint={tint} size="7rem" />
          <figcaption>
            <strong>{pose}</strong>
            <small>{use}</small>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
/* #endregion */
