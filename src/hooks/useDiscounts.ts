// Discounts/Coupons API hook with demo data fallback
import { useState, useCallback, useEffect } from 'react';
import { isBackendAvailable } from '@/config/api';
import { apiRequest } from '@/hooks/useApi';
import { useCouponStore, type Coupon } from '@/store/couponStore';

export function useDiscounts() {
  const { coupons, addCoupon, updateCoupon, removeCoupon, validateCoupon } = useCouponStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDiscounts = useCallback(async () => {
    if (!isBackendAvailable()) {
      return coupons;
    }

    setLoading(true);
    try {
      const data = await apiRequest<Coupon[]>('/admin/discounts');
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch discounts');
      return coupons;
    } finally {
      setLoading(false);
    }
  }, [coupons]);

  const createDiscount = useCallback(async (coupon: Omit<Coupon, 'id' | 'usedCount'>) => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        const created = await apiRequest<Coupon>('/admin/discounts', {
          method: 'POST',
          body: JSON.stringify(coupon),
        });
        addCoupon(created);
        return created;
      }
      
      // Demo mode - addCoupon generates id and currentUses
      addCoupon(coupon);
      return { ...coupon, id: crypto.randomUUID(), currentUses: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create discount');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [addCoupon]);

  const editDiscount = useCallback(async (id: string, updates: Partial<Coupon>) => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        const updated = await apiRequest<Coupon>(`/admin/discounts/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        updateCoupon(id, updates);
        return updated;
      }
      
      updateCoupon(id, updates);
      return { id, ...updates };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update discount');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateCoupon]);

  const deleteDiscount = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        await apiRequest(`/admin/discounts/${id}`, { method: 'DELETE' });
      }
      removeCoupon(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete discount');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [removeCoupon]);

  const applyDiscount = useCallback(async (code: string, orderTotal: number) => {
    if (!isBackendAvailable()) {
      return validateCoupon(code, orderTotal);
    }

    try {
      const result = await apiRequest<{ valid: boolean; discount: number; message?: string }>(
        '/discounts/validate',
        {
          method: 'POST',
          body: JSON.stringify({ code, orderTotal }),
        }
      );
      return result;
    } catch {
      return validateCoupon(code, orderTotal);
    }
  }, [validateCoupon]);

  return {
    discounts: coupons,
    fetchDiscounts,
    createDiscount,
    editDiscount,
    deleteDiscount,
    applyDiscount,
    loading,
    error,
  };
}
