import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingBag, Eye, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OptimizedImage } from '@/components/OptimizedImage';
import { useCartStore } from '@/store/cartStore';
import { useMiniCart } from '@/components/MiniCart';
import type { Product } from '@/store/productStore';
import { useReviewStore, getProductReviews } from '@/store/reviewStore';
import { toast } from 'sonner';
import { useState, MouseEvent, useMemo } from 'react';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const addItem = useCartStore((state) => state.addItem);
  const openMiniCart = useMiniCart((state) => state.open);
  const [ripple, setRipple] = useState<{ x: number; y: number } | null>(null);
  const reviews = useReviewStore((state) => state.reviews);
  
  const productReviews = useMemo(() => getProductReviews(reviews, product.id), [reviews, product.id]);
  const averageRating = useMemo(() => {
    if (productReviews.length === 0) return null;
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / productReviews.length).toFixed(1);
  }, [productReviews]);
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!product.inStock || (product.trackInventory && product.stockQuantity === 0)) {
      return;
    }
    
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      variant: product.variants?.[0],
    });
    toast.success(`${product.name} added to cart`);
    openMiniCart(); // Auto-open mini cart
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setRipple({ x, y });
  };

  const isOutOfStock = !product.inStock || (product.trackInventory && product.stockQuantity === 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ 
        duration: 0.5, 
        delay: Math.min(index * 0.08, 0.4),
        ease: [0.4, 0, 0.2, 1]
      }}
      className="h-full"
    >
      <Link to={`/product/${product.id}`} className="group block h-full">
        <motion.div 
          className="h-full glass-card rounded-[1.5rem] overflow-hidden relative"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setRipple(null)}
          whileHover={{ 
            scale: 1.02,
            transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] }
          }}
        >
          {/* Liquid ripple effect on hover */}
          {ripple && (
            <motion.div
              className="absolute inset-0 pointer-events-none z-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                background: `radial-gradient(circle at ${ripple.x}% ${ripple.y}%, hsl(var(--foreground) / 0.04) 0%, transparent 50%)`,
              }}
            />
          )}

          {/* Image Container */}
          <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-secondary/50 to-muted/30">
            <OptimizedImage
              src={product.image}
              alt={product.name}
              aspectRatio="auto"
              containerClassName="absolute inset-0"
              className="w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105"
            />
            
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-background/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            {/* Quick actions with liquid glass buttons */}
            <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 right-2 sm:right-3 flex gap-1.5 sm:gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-400 ease-[cubic-bezier(0.4,0,0.2,1)]">
              {!isOutOfStock ? (
                <Button
                  onClick={handleAddToCart}
                  size="sm"
                  variant="liquid"
                  className="flex-1 text-xs h-8 sm:h-9 px-2 sm:px-3"
                >
                  <ShoppingBag className="h-3.5 w-3.5 sm:mr-1.5" />
                  <span className="hidden sm:inline">Add to Cart</span>
                </Button>
              ) : (
                <Button
                  disabled
                  size="sm"
                  variant="liquid"
                  className="flex-1 text-xs h-8 sm:h-9 cursor-not-allowed"
                >
                  <span className="hidden sm:inline">Sold Out</span>
                  <span className="sm:hidden text-[10px]">Sold</span>
                </Button>
              )}
              <Button
                size="sm"
                variant="liquid"
                className="h-8 w-8 sm:h-9 sm:w-auto sm:px-3 p-0 sm:p-2"
              >
                <Eye className="h-3.5 w-3.5" />
              </Button>
            </div>
            
            {/* Badges with glass effect */}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {isOutOfStock && (
                <motion.span 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="px-3 py-1.5 bg-muted/80 backdrop-blur-md text-muted-foreground text-xs font-medium rounded-full border border-border/30"
                >
                  Sold Out
                </motion.span>
              )}
              {product.discountPercent && !isOutOfStock && (
                <motion.span 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="px-3 py-1.5 bg-destructive/90 backdrop-blur-md text-destructive-foreground text-xs font-bold rounded-full"
                >
                  -{product.discountPercent}%
                </motion.span>
              )}
            </div>
          </div>
          
          {/* Content */}
          <div className="p-4 space-y-2 relative z-10">
            <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
              {product.category}
            </p>
            <h3 className="font-semibold text-sm text-foreground leading-snug line-clamp-2 group-hover:text-foreground/80 transition-colors duration-300">
              {product.name}
            </h3>
            {product.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {product.description}
              </p>
            )}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <span className={`font-bold text-base ${product.discountPercent ? 'text-destructive' : 'text-foreground'}`}>
                  ${product.price}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-muted-foreground line-through">
                    ${product.originalPrice}
                  </span>
                )}
              </div>
              {averageRating && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{averageRating}</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
};