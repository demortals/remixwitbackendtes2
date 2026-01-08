import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WholesaleProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  retailPrice: number;
  wholesalePrice: number;
  minOrderQuantity: number;
  stockQuantity: number;
  image: string;
  variants?: string[];
  isActive: boolean;
}

interface WholesaleInventoryState {
  products: WholesaleProduct[];
  addProduct: (product: Omit<WholesaleProduct, 'id'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<WholesaleProduct>) => Promise<void>;
  removeProduct: (id: string) => Promise<void>;
  getProduct: (id: string) => WholesaleProduct | undefined;
}

const defaultProducts: WholesaleProduct[] = [
  {
    id: 'ws-1',
    name: 'Minimalist Leather Watch',
    description: 'Premium leather band with a clean, modern dial.',
    category: 'Accessories',
    retailPrice: 149,
    wholesalePrice: 89,
    minOrderQuantity: 10,
    stockQuantity: 500,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    variants: ['Black', 'Brown', 'Tan'],
    isActive: true,
  },
  {
    id: 'ws-2',
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Immersive sound with active noise cancellation.',
    category: 'Electronics',
    retailPrice: 249,
    wholesalePrice: 149,
    minOrderQuantity: 5,
    stockQuantity: 200,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    variants: ['Matte Black', 'Silver', 'Rose Gold'],
    isActive: true,
  },
];

export const useWholesaleInventoryStore = create<WholesaleInventoryState>()(
  persist(
    (set, get) => ({
      products: defaultProducts,

      addProduct: async (product) => {
        // TODO: Replace with actual API call to your backend
        const newProduct: WholesaleProduct = {
          ...product,
          id: `ws-${Date.now()}`,
        };
        set({ products: [...get().products, newProduct] });
      },

      updateProduct: async (id, updates) => {
        // TODO: Replace with actual API call to your backend
        set({
          products: get().products.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        });
      },

      removeProduct: async (id) => {
        // TODO: Replace with actual API call to your backend
        set({ products: get().products.filter((p) => p.id !== id) });
      },

      getProduct: (id) => get().products.find((p) => p.id === id),
    }),
    {
      name: 'wholesale-inventory-storage',
    }
  )
);
