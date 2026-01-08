import { http } from "./http";

export type Faq = {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateFaqInput = {
  question: string;
  answer: string;
  isActive?: boolean;
  sortOrder?: number;
};

export const faqsApi = {
  list: () => http<Faq[]>("/api/faqs"),
  create: (input: CreateFaqInput) =>
    http<Faq>("/api/faqs", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, patch: Partial<CreateFaqInput>) =>
    http<Faq>(`/api/faqs/${id}`, { method: "PUT", body: JSON.stringify(patch) }),
  remove: (id: string) =>
    http<void>(`/api/faqs/${id}`, { method: "DELETE" }),
};
