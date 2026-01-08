// Products API hook with demo data fallback
import { useState, useEffect, useCallback } from 'react';
import { API_CONFIG, isBackendAvailable } from '@/config/api';
import { apiRequest } from '@/hooks/useApi';
import { useProductStore, type Product } from '@/store/productStore';

export interface ProductFilters {
  category?: string;
  search?: string;
  inStock?: boolean;
  minPrice?: number;
  maxPrice?: number;
}

export function useProducts(filters?: ProductFilters) {
  const localProducts = useProductStore(s => s.products);
  const [products, setProducts] = useState<Product[]>(localProducts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    // Use demo data if no backend
    if (!isBackendAvailable()) {
      let filtered = localProducts;
      if (filters?.category) {
        filtered = filtered.filter(p => p.category === filters.category);
      }
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(q) || 
          p.description.toLowerCase().includes(q)
        );
      }
      if (filters?.inStock !== undefined) {
        filtered = filtered.filter(p => p.inStock === filters.inStock);
      }
      setProducts(filtered);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.set('category', filters.category);
      if (filters?.search) params.set('search', filters.search);
      if (filters?.inStock !== undefined) params.set('inStock', String(filters.inStock));
      
      const data = await apiRequest<Product[]>(`/products?${params.toString()}`);
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
      // Fallback to local data on error
      setProducts(localProducts);
    } finally {
      setLoading(false);
    }
  }, [filters, localProducts]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, loading, error, refetch: fetchProducts };
}

export function useProduct(id: string) {
  const getLocalProduct = useProductStore(s => s.getProduct);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProduct() {
      // Use demo data if no backend
      if (!isBackendAvailable()) {
        const local = getLocalProduct(id);
        setProduct(local || null);
        setLoading(false);
        return;
      }

      try {
        const data = await apiRequest<Product>(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch product');
        // Fallback to local
        setProduct(getLocalProduct(id) || null);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id, getLocalProduct]);

  return { product, loading, error };
}

// Admin: Create/Update/Delete products
export function useProductAdmin() {
  const { addProduct, updateProduct, removeProduct } = useProductStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProduct = useCallback(async (product: Omit<Product, 'id'>) => {
    setLoading(true);
    setError(null);
    
    try {
      if (isBackendAvailable()) {
        const created = await apiRequest<Product>('/products', {
          method: 'POST',
          body: JSON.stringify(product),
        });
        addProduct(created);
        return created;
      } else {
        // Demo mode: add locally
        const newProduct = { ...product, id: crypto.randomUUID() } as Product;
        addProduct(newProduct);
        return newProduct;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create product');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [addProduct]);

  const editProduct = useCallback(async (id: string, updates: Partial<Product>) => {
    setLoading(true);
    setError(null);
    
    try {
      if (isBackendAvailable()) {
        const updated = await apiRequest<Product>(`/products/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        updateProduct(id, updated);
        return updated;
      } else {
        updateProduct(id, updates);
        return updates;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update product');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateProduct]);

  const deleteProduct = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    
    try {
      if (isBackendAvailable()) {
        await apiRequest(`/products/${id}`, { method: 'DELETE' });
      }
      removeProduct(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [removeProduct]);

  return { createProduct, editProduct, deleteProduct, loading, error };
}
