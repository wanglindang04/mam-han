import { Spot } from "@/components/art/Spot";
import { PaintedIcon } from "@/components/art/PaintedIcon";
import { methods } from "@/data/curriculum";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
export function Method() {
  return (
    <section id="method" className="discovery-method container" tabIndex={-1}>
      <SectionHeading
        eyebrow="CÁCH CHÚNG MÌNH HỌC"
        title="Hiểu từng chút. Nhớ thật lâu."
        description="Không phải một danh sách từ để học thuộc. Là những điều bạn có thể nghe, hiểu và dùng mỗi ngày."
      />
      <div className="discovery-method-list">
        {methods.map((item, i) => (
          <details
            key={item.id}
            className="method-item discovery-detail"
            open={i === 0}
          >
            <summary>
              <span className="method-step">{i + 1}</span>
              <span>{item.title}</span>
              <Icon name="chevron" size={20} />
            </summary>
            <div className="method-detail-body">
              <div className="method-detail-text">
                <p>{item.description}</p>
                <span className="method-detail-note">
                  {
                    [
                      "Bắt đầu bằng một lời chào.",
                      "Mỗi nét chữ đều có một câu chuyện.",
                      "Gặp lại đúng lúc, ghi nhớ lâu hơn.",
                    ][i]
                  }
                </span>
              </div>
              <div className={`method-lesson-preview preview-${i}`}>
                {i === 0 ? (
                  <>
                    <span className="preview-caption">
                      <PaintedIcon name="sound" size={22} />
                      LÀM QUEN THANH ĐIỆU
                    </span>
                    <div className="tone-example">
                      <span lang="zh-CN">你好</span>
                      <span>nǐ hǎo</span>
                    </div>
                    <div
                      className="tone-chart"
                      aria-label="Bốn thanh điệu: ngang, lên, xuống rồi lên, xuống"
                    >
                      <span>
                        mā
                        <svg viewBox="0 0 60 30">
                          <path d="M8 9H52" />
                        </svg>
                      </span>
                      <span>
                        má
                        <svg viewBox="0 0 60 30">
                          <path d="M8 25 52 5" />
                        </svg>
                      </span>
                      <span>
                        mǎ
                        <svg viewBox="0 0 60 30">
                          <path d="M8 9 27 26 52 6" />
                        </svg>
                      </span>
                      <span>
                        mà
                        <svg viewBox="0 0 60 30">
                          <path d="M8 5 52 26" />
                        </svg>
                      </span>
                    </div>
                  </>
                ) : i === 1 ? (
                  <>
                    <span className="preview-caption">
                      <Spot name="brush" size="1.4rem" />
                      GHÉP NHỮNG ĐIỀU ĐƠN GIẢN
                    </span>
                    <div className="hanzi-equation" lang="zh-CN">
                      <span>
                        日<small>mặt trời</small>
                      </span>
                      <b>+</b>
                      <span>
                        月<small>mặt trăng</small>
                      </span>
                      <b>=</b>
                      <span>
                        明<small>sáng</small>
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="preview-caption">
                      <PaintedIcon name="review" size={22} />
                      MỘT CHÚT ÔN TẬP MỖI NGÀY
                    </span>
                    <div className="mini-review">
                      <span lang="zh-CN">朋友</span>
                      <span>péng you · bạn bè</span>
                      <span>
                        <PaintedIcon name="done" size={20} />
                        Thêm một từ đã nhớ
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
