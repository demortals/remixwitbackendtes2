import { http } from "./http";

export type Review = {
  id: string;
  productId: string;
  rating: number;
  title?: string | null;
  body?: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateReviewInput = {
  productId: string;
  rating: number;
  title?: string;
  body?: string;
  isPublished?: boolean;
};

export const reviewsApi = {
  list: () => http<Review[]>("/api/reviews"),
  create: (input: CreateReviewInput) =>
    http<Review>("/api/reviews", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, patch: Partial<CreateReviewInput>) =>
    http<Review>(`/api/reviews/${id}`, { method: "PUT", body: JSON.stringify(patch) }),
  remove: (id: string) =>
    http<void>(`/api/reviews/${id}`, { method: "DELETE" }),
};
