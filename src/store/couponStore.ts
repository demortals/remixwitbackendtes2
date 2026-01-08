import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DiscountType = 'percentage' | 'fixed' | 'bogo';

export interface Coupon {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number; // For BOGO, this is ignored (gets 1 free item)
  minOrderAmount: number;
  maxUses: number;
  currentUses: number;
  expiresAt: string;
  isActive: boolean;
  description: string;
  createdAt: string;
  updatedAt: string;
  bogoProductCategory?: string; // For BOGO: which category applies
}

interface CouponStore {
  coupons: Coupon[];
  addCoupon: (coupon: Omit<Coupon, 'id' | 'currentUses' | 'createdAt' | 'updatedAt'>) => void;
  updateCoupon: (id: string, updates: Partial<Coupon>) => void;
  removeCoupon: (id: string) => void;
  toggleActive: (id: string) => void;
  incrementUse: (id: string) => void;
  validateCoupon: (code: string, orderTotal: number) => { valid: boolean; coupon?: Coupon; error?: string };
  applyCoupon: (code: string, orderTotal: number) => { discount: number; coupon?: Coupon; error?: string };
}

export const useCouponStore = create<CouponStore>()(
  persist(
    (set, get) => ({
      coupons: [],

      addCoupon: (coupon) => {
        const now = new Date().toISOString();
        const newCoupon: Coupon = {
          ...coupon,
          id: `coupon-${Date.now()}`,
          code: coupon.code.toUpperCase().trim(),
          currentUses: 0,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          coupons: [...state.coupons, newCoupon],
        }));
      },

      updateCoupon: (id, updates) => {
        set((state) => ({
          coupons: state.coupons.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        }));
      },

      removeCoupon: (id) => {
        set((state) => ({
          coupons: state.coupons.filter((c) => c.id !== id),
        }));
      },

      toggleActive: (id) => {
        set((state) => ({
          coupons: state.coupons.map((c) =>
            c.id === id ? { ...c, isActive: !c.isActive, updatedAt: new Date().toISOString() } : c
          ),
        }));
      },

      incrementUse: (id) => {
        set((state) => ({
          coupons: state.coupons.map((c) =>
            c.id === id ? { ...c, currentUses: c.currentUses + 1, updatedAt: new Date().toISOString() } : c
          ),
        }));
      },

      validateCoupon: (code, orderTotal) => {
        const coupon = get().coupons.find((c) => c.code === code.toUpperCase().trim());
        
        if (!coupon) {
          return { valid: false, error: 'Invalid coupon code' };
        }
        
        if (!coupon.isActive) {
          return { valid: false, error: 'This coupon is no longer active' };
        }
        
        if (new Date() > new Date(coupon.expiresAt)) {
          return { valid: false, error: 'This coupon has expired' };
        }
        
        if (coupon.maxUses > 0 && coupon.currentUses >= coupon.maxUses) {
          return { valid: false, error: 'This coupon has reached its usage limit' };
        }
        
        if (orderTotal < coupon.minOrderAmount) {
          return { valid: false, error: `Minimum order of $${coupon.minOrderAmount} required` };
        }
        
        return { valid: true, coupon };
      },

      applyCoupon: (code, orderTotal) => {
        const validation = get().validateCoupon(code, orderTotal);
        
        if (!validation.valid || !validation.coupon) {
          return { discount: 0, error: validation.error };
        }
        
        const coupon = validation.coupon;
        let discount = 0;
        
        if (coupon.discountType === 'percentage') {
          discount = (orderTotal * coupon.discountValue) / 100;
        } else if (coupon.discountType === 'bogo') {
          // BOGO: For now return 0 - the actual discount is calculated at cart level
          // based on cheapest eligible item
          discount = 0; // Handled separately in cart
        } else {
          discount = Math.min(coupon.discountValue, orderTotal);
        }
        
        return { discount: Math.round(discount * 100) / 100, coupon };
      },
    }),
    {
      name: 'admin-coupons',
    }
  )
);
