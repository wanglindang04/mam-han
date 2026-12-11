import type { Learner } from "@/features/learning/types";
export interface AdminUser extends Learner {
  mustChangePassword: boolean;
  mfaEnabled: boolean;
  mfaAuthenticated: boolean;
}
export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
export type ContentKind =
  | "character"
  | "vocabulary"
  | "grammar"
  | "sentence"
  | "exercise"
  | "lesson"
  | "curriculum";
export const kindLabels: Record<ContentKind, string> = {
  character: "Ngân hàng chữ Hán",
  vocabulary: "Từ vựng",
  grammar: "Ngữ pháp",
  sentence: "Câu ví dụ",
  exercise: "Ngân hàng bài tập",
  lesson: "Bài học",
  curriculum: "Chương trình học",
};
export const stateLabels: Record<string, string> = {
  draft: "Bản nháp",
  in_review: "Chờ duyệt",
  changes_requested: "Cần chỉnh sửa",
  approved: "Đã duyệt",
  scheduled: "Đã lên lịch",
  published: "Đã xuất bản",
  retired: "Ngừng phát hành",
  open: "Mới",
  in_progress: "Đang xử lý",
  resolved: "Đã giải quyết",
  rejected: "Đã từ chối",
};
export interface ContentItem {
  reviewNotes?: {
    action: string;
    reason: string;
    createdAt: string;
    reviewer: string | null;
  }[];
  id: string;
  kind: ContentKind;
  slug: string;
  title: string;
  summary: string;
  status: string;
  revision: number;
  publishedVersion: number | null;
  authorId?: string;
  author?: string;
  reviewer?: string;
  updatedAt: string;
  body: Record<string, unknown>;
  versions?: {
    version: number;
    title: string;
    summary: string;
    body: Record<string, unknown>;
    publishedAt: string;
  }[];
}
export const moduleLinks = [
  {
    to: "/admin",
    label: "Tổng quan",
    icon: "grid",
    permission: "Admin.Dashboard",
    group: "TỔNG QUAN",
  },
  {
    to: "/admin/users",
    label: "Người dùng",
    icon: "users",
    permission: "User.SupportRead",
    group: "QUẢN LÝ",
  },
  {
    to: "/admin/roles",
    label: "Vai trò & phân quyền",
    icon: "shield",
    permission: "User.SupportRead",
    group: "QUẢN LÝ",
  },
  ...Object.entries(kindLabels).map(([kind, label]) => ({
    to: `/admin/content?kind=${kind}`,
    label,
    icon: kind === "lesson" ? "book" : kind === "curriculum" ? "map" : "file",
    permission: "Content.Read",
    group: "HỌC LIỆU",
  })),
  {
    to: "/admin/map",
    label: "Bản đồ hành trình",
    icon: "map",
    permission: "Curriculum.Manage",
    group: "HỌC LIỆU",
  },
  {
    to: "/admin/media",
    label: "Thư viện media",
    icon: "image",
    permission: "Media.Read",
    group: "HỌC LIỆU",
  },
  {
    to: "/admin/cases",
    label: "Hỗ trợ & báo cáo",
    icon: "message",
    permission: "Case.Manage",
    group: "VẬN HÀNH",
  },
  {
    to: "/admin/audit",
    label: "Nhật ký hoạt động",
    icon: "clock",
    permission: "Audit.Read",
    group: "VẬN HÀNH",
  },
  {
    to: "/admin/system",
    label: "Cấu hình hệ thống",
    icon: "settings",
    permission: "System.Configure",
    group: "VẬN HÀNH",
  },
];
export function dateText(value: string) {
  return new Date(value).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
