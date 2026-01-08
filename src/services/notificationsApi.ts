import { http } from "./http";

export type AdminNotification = {
  id: string;
  title: string;
  message: string;
  level: "info" | "success" | "warning" | "error";
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateNotificationInput = {
  title: string;
  message: string;
  level?: AdminNotification["level"];
  isRead?: boolean;
};

export const notificationsApi = {
  list: () => http<AdminNotification[]>("/api/notifications"),
  create: (input: CreateNotificationInput) =>
    http<AdminNotification>("/api/notifications", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, patch: Partial<CreateNotificationInput>) =>
    http<AdminNotification>(`/api/notifications/${id}`, { method: "PUT", body: JSON.stringify(patch) }),
  remove: (id: string) =>
    http<void>(`/api/notifications/${id}`, { method: "DELETE" }),
};
