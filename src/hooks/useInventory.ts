// Inventory API hook with demo data fallback
import { useState, useCallback } from 'react';
import { isBackendAvailable } from '@/config/api';
import { apiRequest } from '@/hooks/useApi';
import { useProductStore, type Product, type VariantStock } from '@/store/productStore';

export interface InventoryUpdate {
  productId: string;
  stockQuantity?: number;
  variantStock?: VariantStock[];
  trackInventory?: boolean;
}

export function useInventory() {
  const { products, updateProduct } = useProductStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getInventory = useCallback(() => {
    return products.map(p => ({
      id: p.id,
      name: p.name,
      trackInventory: p.trackInventory,
      stockQuantity: p.stockQuantity,
      variantStock: p.variantStock,
      inStock: p.inStock,
    }));
  }, [products]);

  const updateInventory = useCallback(async (update: InventoryUpdate) => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        await apiRequest(`/inventory/${update.productId}`, {
          method: 'PATCH',
          body: JSON.stringify(update),
        });
      }
      
      // Update local store
      updateProduct(update.productId, {
        stockQuantity: update.stockQuantity,
        variantStock: update.variantStock,
        trackInventory: update.trackInventory,
        inStock: update.stockQuantity === undefined || update.stockQuantity === -1 || update.stockQuantity > 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update inventory');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateProduct]);

  const decrementStock = useCallback(async (productId: string, quantity: number, variant?: string) => {
    const product = products.find(p => p.id === productId);
    if (!product || !product.trackInventory || product.stockQuantity === -1) return;

    if (variant && product.variantStock) {
      const newVariantStock = product.variantStock.map(vs => 
        vs.variant === variant 
          ? { ...vs, quantity: Math.max(0, vs.quantity - quantity) }
          : vs
      );
      await updateInventory({
        productId,
        variantStock: newVariantStock,
      });
    } else {
      await updateInventory({
        productId,
        stockQuantity: Math.max(0, product.stockQuantity - quantity),
      });
    }
  }, [products, updateInventory]);

  const getLowStockProducts = useCallback((threshold = 5): Product[] => {
    return products.filter(p => 
      p.trackInventory && 
      p.stockQuantity !== -1 && 
      p.stockQuantity <= threshold
    );
  }, [products]);

  return {
    inventory: getInventory(),
    getLowStockProducts,
    updateInventory,
    decrementStock,
    loading,
    error,
  };
}
