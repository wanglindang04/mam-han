# Truy vết yêu cầu

[HanziWorld Product Spec](../HanziWorld_Product_Spec.md) lưu tiêu chí chi tiết. [PROGRESS](PROGRESS.md) là checklist cập nhật theo lần xác minh. Các nhóm tổng hợp dưới đây ghi rõ phạm vi code và test của lát cắt đầu tiên.

| ID spec | Milestone | Code / kiểm thử | Phạm vi |
|---|---|---|---|
| ARCH-01/02, API-01, NFR-04, DATA-01, SEC-01 | M0 | `backend/src/app.ts`, `common/`, `database/`, `.github/workflows/ci.yml`, integration health | Base, pool, migration, trace, OpenAPI. SLO production ở M5 |
| ONB-01, RBAC-01, PRIV-01 | M0 | `backend/src/identity/`, `backend/src/trial/`, `src/pages/TrialPage.tsx`, integration AC01–02 | Email/password, session, RBAC, onboarding mục tiêu và gộp bài thử. Recovery, xác minh, placement và MFA đang mở |
| LANG-01, NFR-03 | M0, M1, M3 | `src/pages/SettingsPage.tsx`, `learner-profile.service.ts`, `learning.service.ts`, integration preference | Việt/Anh cho giao diện lớp học. Review dùng preference ngôn ngữ nghĩa, giản/phồn và Pinyin. Hiển thị glyph và nét ở Hanzi Lab còn mở |
| UI-01–03, DS-01–04, NFR-02 | M0, M2, M5 | `src/features/learning/`, `src/styles/academy.css`, browser QA | Auth, hành trình, lesson/result, review queue, kiểm tra responsive từng slice |
| CUR-01/03, LES-01/02, EX-01–03, E05/E08, SEED-02 | Slice, M1–M2 | `backend/seed/demo-v1.sql`, `backend/src/learning/`, unit + integration AC09–16 | Hai node, hai renderer, câu đã trả lời bất biến, resume. Content CMS và renderer còn lại theo M1–M4 |
| SEC-02, GAME-01, SRS-01 | Slice, M3–M4 | `submission.service.ts`, `002_demo_learning.sql`, integration AC10–11/14/45 | Chốt điểm, XP first-pass, tạo và đọc thẻ đến hạn. Chính sách replay và thuật toán SRS đầy đủ còn mở |
| LANG-02/03, CUR-02, CMS-01–04, SEED-01, UI-05, EVT-01 | M1, M4, M6 | AC06–08, AC46–48 | Dữ liệu chuẩn hóa, version publish, import, outbox, bộ chuẩn HSK đối chiếu nguồn |
| HAN-01–04, PIN-01, LIST-01, VOC-01, GRM-01, TRANS-01, MAS-01, SRS-02, ERR-01 | M3 | AC04–05, AC17, AC19–23, AC26–30 | Lab, từ điển, mastery, scheduler, sổ lỗi |
| MAP-01, PLAN-01, QUEST-01, GAME-02–04, EXAM-01–05, NOT-01, ARCH-03, UI-04 | M2, M4 | AC31–43, AC47, AC52 | World, kế hoạch, quest/economy, exam, notification |
| SEC-03, ANA-01, PRIV-01, NFR-02–04 | M5 | AC45, AC49–51, AC55–56, AC60 | Beta hardening, accessibility, tải, privacy, audit |
| STORY-01, READ-01, TOUR-01, GAME-05, SPEAK-01, NFR-01, AI-01/02, FUN-01–15 | M6–M7 | AC24–25, AC38–39, AC44, AC53–54 | P1 sau gate M5 |
| HAN-05, PVP-01, SOC-01, CLASS-01, BIZ-01 | M8 | AC57–59 | P2 |

Dạng bài E01–E50 được nhóm theo phase trong [checklist](PROGRESS.md), bảng mô tả nằm ở mục 6 của spec.
