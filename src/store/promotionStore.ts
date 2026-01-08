import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Promotion {
  id: string;
  title: string;
  message: string;
  type: 'checkout' | 'review' | 'banner' | 'crypto';
  discountCode?: string;
  discountPercent?: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

interface PromotionStore {
  promotions: Promotion[];
  addPromotion: (promotion: Omit<Promotion, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updatePromotion: (id: string, updates: Partial<Promotion>) => void;
  removePromotion: (id: string) => void;
  toggleActive: (id: string) => void;
  getActivePromotions: (type?: Promotion['type']) => Promotion[];
}

// Default promotions
const defaultPromotions: Promotion[] = [
  {
    id: 'promo-crypto',
    title: 'Crypto Savings',
    message: 'Pay with crypto and save 5% on all orders!',
    type: 'crypto',
    discountPercent: 5,
    isActive: true,
    startDate: '2024-01-01',
    endDate: '2026-12-31',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'promo-review',
    title: 'Review Discount',
    message: 'Leave a review and get 5% off your next purchase!',
    type: 'review',
    discountCode: 'REVIEWED5',
    discountPercent: 5,
    isActive: true,
    startDate: '2024-01-01',
    endDate: '2026-12-31',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const usePromotionStore = create<PromotionStore>()(
  persist(
    (set, get) => ({
      promotions: defaultPromotions,

      addPromotion: (promotion) => {
        const now = new Date().toISOString();
        const newPromotion: Promotion = {
          ...promotion,
          id: `promo-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          promotions: [...state.promotions, newPromotion],
        }));
      },

      updatePromotion: (id, updates) => {
        set((state) => ({
          promotions: state.promotions.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      removePromotion: (id) => {
        set((state) => ({
          promotions: state.promotions.filter((p) => p.id !== id),
        }));
      },

      toggleActive: (id) => {
        set((state) => ({
          promotions: state.promotions.map((p) =>
            p.id === id ? { ...p, isActive: !p.isActive, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      getActivePromotions: (type) => {
        const now = new Date();
        return get().promotions.filter((p) => {
          if (!p.isActive) return false;
          if (type && p.type !== type) return false;
          const start = new Date(p.startDate);
          const end = new Date(p.endDate);
          return now >= start && now <= end;
        });
      },
    }),
    {
      name: 'admin-promotions',
    }
  )
);
