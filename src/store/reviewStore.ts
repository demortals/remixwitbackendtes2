import { create } from 'zustand';

export interface Review {
  id: string;
  rating: number; // 1-5
  initials: string;
  date: string;
  comment: string;
  productId?: string;
  orderId?: string;
  userId?: string;
  featured?: boolean;
}

interface ReviewStore {
  reviews: Review[];
  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
  removeReview: (id: string) => void;
  updateReview: (id: string, updates: Partial<Review>) => void;
}

// Seed with demo reviews
const seedReviews: Review[] = [
  {
    id: '1',
    rating: 5,
    initials: 'A.B.',
    date: '2024-12-15',
    comment: 'Great product, fast shipping! Exceeded my expectations. Will definitely order again.',
    featured: true,
  },
  {
    id: '2',
    rating: 5,
    initials: 'M.K.',
    date: '2024-12-10',
    comment: 'Excellent quality and the crypto payment was seamless. Love supporting privacy-friendly stores!',
    featured: true,
  },
  {
    id: '3',
    rating: 4,
    initials: 'J.D.',
    date: '2024-12-08',
    comment: 'Beautiful packaging and the product looks even better in person. Highly recommend.',
    featured: true,
  },
  {
    id: '4',
    rating: 5,
    initials: 'S.T.',
    date: '2024-12-05',
    comment: 'Lightning fast delivery! Paid with Bitcoin and received tracking within hours.',
    featured: true,
  },
  {
    id: '5',
    rating: 4,
    initials: 'R.P.',
    date: '2024-12-01',
    comment: 'Premium quality products. The attention to detail is impressive.',
    featured: true,
  },
  {
    id: '6',
    rating: 5,
    initials: 'C.L.',
    date: '2024-11-28',
    comment: 'Best online shopping experience. Easy checkout with USDC, no hassle.',
    productId: '1',
  },
  {
    id: '7',
    rating: 4,
    initials: 'E.W.',
    date: '2024-11-25',
    comment: 'Solid product, exactly as described. Customer service was helpful too.',
    productId: '2',
  },
  {
    id: '8',
    rating: 5,
    initials: 'L.H.',
    date: '2024-11-20',
    comment: 'Amazing! This is now my go-to store for quality products. 10/10 would recommend.',
    productId: '3',
  },
  {
    id: '9',
    rating: 4,
    initials: 'N.G.',
    date: '2024-11-15',
    comment: 'Good value for money. Shipping took a bit longer internationally but worth the wait.',
  },
  {
    id: '10',
    rating: 5,
    initials: 'D.M.',
    date: '2024-11-10',
    comment: 'Top-notch quality. The product exceeded my expectations in every way.',
  },
];

export const useReviewStore = create<ReviewStore>((set, get) => ({
  reviews: seedReviews,
  
  addReview: (review) => {
    const newReview: Review = {
      ...review,
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
    };
    set({ reviews: [newReview, ...get().reviews] });
  },

  removeReview: (id) => {
    set({ reviews: get().reviews.filter((r) => r.id !== id) });
  },

  updateReview: (id, updates) => {
    set({
      reviews: get().reviews.map((r) =>
        r.id === id ? { ...r, ...updates } : r
      ),
    });
  },
}));

// Helper functions to derive data (use with useMemo in components)
export const getProductReviews = (reviews: Review[], productId: string) => {
  return reviews.filter((r) => r.productId === productId);
};

export const getFeaturedReviews = (reviews: Review[], limit = 5) => {
  return reviews
    .filter((r) => r.featured || r.rating >= 4)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
};
