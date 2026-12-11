import { Link } from "react-router-dom";
import { useApiResource } from "@/features/learning/useApiResource";
import { Sticker } from "@/components/art/Sticker";
import { AdminHeading, AdminError, StatusBadge } from "./AdminUI";
import { AdminIcon } from "./AdminIcon";
import { useAdmin } from "./useAdmin";

interface Dashboard {
  stats: {
    users: number;
    activeSessions: number;
    completions: number;
    averageScore: number;
    pendingReviews: number;
    publishedContent: number;
    openCases: number;
    scheduled: number;
  };
  activity: { day: string; registrations: number; completions: number }[];
  content: { status: string; count: number }[];
}
export default function AdminDashboard() {
  const resource = useApiResource<Dashboard>("/admin/dashboard");
  const { admin, can } = useAdmin();
  const data = resource.data;
  return (
    <>
      <AdminHeading
        title="Tổng quan"
        sticker={<Sticker pose="wave" size="5rem" tint="sun" bob />}
        description={`Chào ${admin.displayName}, đây là hoạt động thực tế của Mầm Hán.`}
      >
        <span className="admin-date-chip">
          {new Date().toLocaleDateString("vi-VN", { dateStyle: "long" })}
        </span>
      </AdminHeading>
      {resource.error ? (
        <AdminError error={resource.error} retry={resource.reload} />
      ) : !data ? (
        <p role="status">Đang tải tổng quan…</p>
      ) : (
        <>
          <div className="admin-metrics">
            {[
              {
                label: "Tổng người dùng",
                value: data.stats.users,
                detail: "Tài khoản trong hệ thống",
              },
              {
                label: "Đang đăng nhập",
                value: data.stats.activeSessions,
                detail: "Người dùng có session còn hạn",
              },
              {
                label: "Bài đã hoàn tất",
                value: data.stats.completions,
                detail: `Điểm trung bình ${data.stats.averageScore}%`,
              },
              {
                label: "Đang chờ duyệt",
                value: data.stats.pendingReviews,
                detail: `${data.stats.scheduled} nội dung có lịch xuất bản`,
              },
            ].map((metric) => (
              <section className="admin-metric" key={metric.label}>
                <span>{metric.label}</span>
                <strong>{metric.value.toLocaleString("vi-VN")}</strong>
                <p>{metric.detail}</p>
              </section>
            ))}
          </div>
          <div className="admin-dashboard-grid">
            <section className="admin-section admin-activity">
              <div className="admin-card-heading">
                <div>
                  <h2>Hoạt động học tập</h2>
                  <p>Đăng ký và hoàn tất bài · 14 ngày gần nhất</p>
                </div>
                <span className="admin-chart-legend">
                  <i />
                  Hoàn tất bài
                </span>
              </div>
              <div
                className="admin-bar-chart"
                role="img"
                aria-label="Số người đăng ký và bài hoàn tất theo ngày"
              >
                {data.activity.map((day) => {
                  const max = Math.max(
                    1,
                    ...data.activity.flatMap((item) => [
                      item.registrations,
                      item.completions,
                    ]),
                  );
                  return (
                    <div
                      className="admin-chart-day"
                      key={day.day}
                      title={`${day.day}: ${day.registrations} đăng ký, ${day.completions} bài hoàn tất`}
                    >
                      <div>
                        <span
                          style={{
                            height: `${Math.max(day.registrations ? 3 : 0, (day.registrations / max) * 100)}%`,
                          }}
                        />
                        <b
                          style={{
                            height: `${Math.max(day.completions ? 3 : 0, (day.completions / max) * 100)}%`,
                          }}
                        />
                      </div>
                      <small>{day.day.slice(8)}</small>
                    </div>
                  );
                })}
              </div>
              <div className="admin-chart-key">
                <span>Đăng ký</span>
                <span>Hoàn tất bài</span>
                <span>Dữ liệu theo ngày máy chủ</span>
              </div>
            </section>
            <section className="admin-section admin-raised">
              <div className="admin-card-heading">
                <div>
                  <h2>Học liệu</h2>
                  <p>Trạng thái biên tập hiện tại</p>
                </div>
              </div>
              <div className="admin-content-summary">
                {data.content.map((item) => (
                  <div key={item.status}>
                    <StatusBadge status={item.status} />
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
              {can("Content.Read") && (
                <Link className="admin-text-link" to="/admin/content">
                  Quản lý học liệu <AdminIcon name="arrow" size={16} />
                </Link>
              )}
            </section>
          </div>
          <div className="admin-quick-grid">
            {can("Content.Read") && (
              <Link
                className="admin-quick-card"
                to="/admin/content?status=in_review"
              >
                <AdminIcon name="edit" size={28} />
                <div>
                  <h3>{data.stats.pendingReviews} nội dung cần duyệt</h3>
                  <p>Rà soát bản nháp, xem lịch sử phiên bản.</p>
                </div>
                <AdminIcon name="arrow" />
              </Link>
            )}
            {can("Case.Manage") && (
              <Link className="admin-quick-card" to="/admin/cases">
                <AdminIcon name="message" size={28} />
                <div>
                  <h3>{data.stats.openCases} yêu cầu đang mở</h3>
                  <p>Theo dõi hỗ trợ và vấn đề học liệu.</p>
                </div>
                <AdminIcon name="arrow" />
              </Link>
            )}
          </div>
        </>
      )}
    </>
  );
}
