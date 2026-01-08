import { http } from "./http";

export type Coupon = {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  maxUses?: number | null;
  usesCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateCouponInput = {
  code: string;
  type: Coupon["type"];
  value: number;
  isActive?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  maxUses?: number | null;
};

export const couponsApi = {
  list: () => http<Coupon[]>("/api/coupons"),
  create: (input: CreateCouponInput) =>
    http<Coupon>("/api/coupons", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, patch: Partial<CreateCouponInput>) =>
    http<Coupon>(`/api/coupons/${id}`, { method: "PUT", body: JSON.stringify(patch) }),
  remove: (id: string) =>
    http<void>(`/api/coupons/${id}`, { method: "DELETE" }),
};
