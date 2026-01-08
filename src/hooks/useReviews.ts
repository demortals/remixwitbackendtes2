// Reviews API hook with demo data fallback
import { useState, useCallback, useEffect } from 'react';
import { isBackendAvailable } from '@/config/api';
import { apiRequest } from '@/hooks/useApi';
import { useReviewStore, type Review, getProductReviews, getFeaturedReviews } from '@/store/reviewStore';

export function useReviews(productId?: string) {
  const { reviews, addReview, updateReview, removeReview } = useReviewStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredReviews = productId 
    ? getProductReviews(reviews, productId)
    : reviews;

  const fetchReviews = useCallback(async () => {
    if (!isBackendAvailable()) {
      return filteredReviews;
    }

    setLoading(true);
    try {
      const endpoint = productId ? `/reviews?productId=${productId}` : '/reviews';
      const data = await apiRequest<Review[]>(endpoint);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch reviews');
      return filteredReviews;
    } finally {
      setLoading(false);
    }
  }, [productId, filteredReviews]);

  const createReview = useCallback(async (review: Omit<Review, 'id' | 'date'>) => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        const created = await apiRequest<Review>('/reviews', {
          method: 'POST',
          body: JSON.stringify(review),
        });
        addReview(review);
        return created;
      }
      
      addReview(review);
      return review;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create review');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [addReview]);

  const editReview = useCallback(async (id: string, updates: Partial<Review>) => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        const updated = await apiRequest<Review>(`/reviews/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        updateReview(id, updates);
        return updated;
      }
      
      updateReview(id, updates);
      return { id, ...updates };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update review');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateReview]);

  const deleteReview = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        await apiRequest(`/reviews/${id}`, { method: 'DELETE' });
      }
      removeReview(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [removeReview]);

  return {
    reviews: filteredReviews,
    featuredReviews: getFeaturedReviews(reviews, 6),
    fetchReviews,
    createReview,
    editReview,
    deleteReview,
    loading,
    error,
  };
}
