import type { CSSProperties } from "react";
import { Sticker } from "@/components/art/Sticker";
import { Link } from "react-router-dom";
import { AcademyBrand } from "@/features/learning/AcademyBrand";
export default function DataNoticePage() {
  return (
    <div className="academy">
      <header className="academy-header">
        <AcademyBrand />
      </header>
      <main id="main" className="account-recovery">
        <article className="data-notice">
          <header className="data-notice-head">
            <Sticker pose="shield" tint="sea" size="7rem" bob className="recovery-sticker" />
            <h1>Thông báo về dữ liệu học tập</h1>
          </header>
          <p><span className="tag-solid data-notice-version" style={{ "--tag-color": "var(--color-sea)" } as CSSProperties}>Phiên bản learning-data-v1</span></p>
          <p>
            Mầm Hán lưu email, tên hiển thị, mật khẩu đã băm, phiên đăng nhập và
            mục tiêu học. Khi học, câu trả lời, kết quả, tiến độ và XP được lưu
            theo tài khoản trên máy chủ để bạn tiếp tục ở thiết bị khác.
          </p>
          <p>
            Khóa xác thực hai bước được mã hóa ở máy chủ. Mã dự phòng và các
            liên kết xác minh/khôi phục được lưu dưới dạng băm. Không chia sẻ
            mật khẩu hoặc mã dự phòng với người khác.
          </p>
          <p>
            Học thử không yêu cầu tài khoản. Bài thử đã hoàn thành có thể được
            gộp vào tài khoản khi bạn đăng ký hoặc đăng nhập trên cùng trình
            duyệt. Nội dung hiện là bản demo nội bộ, không cấp chứng chỉ HSK
            chính thức.
          </p>
          <p>
            Thông báo này mô tả chức năng hiện có, chưa thay thế chính sách
            quyền riêng tư hoàn chỉnh cho phát hành công khai. Tính năng
            xuất/xóa tài khoản chưa được mở trong bản demo; không nhập thông tin
            nhạy cảm không cần thiết vào tên hiển thị.
          </p>
          <div className="data-notice-links">
            <Link to="/register">Về đăng ký</Link>
            <Link to="/account">Tài khoản và bảo mật</Link>
          </div>
        </article>
      </main>
    </div>
  );
}
