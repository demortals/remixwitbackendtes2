import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingBag, Check, Package, Star, Minus, Plus, Shield, Truck, Lock, FileText, ExternalLink } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { OptimizedImage } from '@/components/OptimizedImage';
import { EmptyState } from '@/components/ErrorState';
import { StarRating } from '@/components/StarRating';
import { SourcingDisclaimer } from '@/components/SourcingDisclaimer';
import { useProductStore } from '@/store/productStore';
import { useCartStore } from '@/store/cartStore';
import { useMiniCart } from '@/components/MiniCart';
import { useReviewStore, getFeaturedReviews } from '@/store/reviewStore';
import { toast } from 'sonner';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const product = useProductStore((state) => state.getProduct(id || ''));
  const addItem = useCartStore((state) => state.addItem);
  const openMiniCart = useMiniCart((state) => state.open);
  const reviews = useReviewStore((state) => state.reviews);
  const featuredReviews = useMemo(() => getFeaturedReviews(reviews, 3), [reviews]);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>();
  const [quantity, setQuantity] = useState(1);

  const incrementQuantity = () => {
    const maxQty = product?.trackInventory ? product.stockQuantity || 10 : 10;
    setQuantity((prev) => Math.min(prev + 1, maxQty));
  };

  const decrementQuantity = () => {
    setQuantity((prev) => Math.max(prev - 1, 1));
  };

  if (!product) {
    return (
      <Layout>
        <div className="container py-16">
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title="Product not found"
            message="This product may have been removed or doesn't exist."
            action={
              <Button onClick={() => navigate('/products')}>Browse Products</Button>
            }
          />
        </div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        variant: selectedVariant || product.variants?.[0],
      });
    }
    toast.success(`${quantity} × ${product.name} added to cart`);
    setQuantity(1);
    openMiniCart();
  };

  return (
    <Layout>
      <div className="container py-6 md:py-12">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4 md:mb-6 -ml-2 md:-ml-4"
          size="sm"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-16">
          {/* Product Visual - Shared space for 3D and Image */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative w-full"
          >
            {/* Content Container - responsive aspect ratio */}
            <div className="rounded-[16px] sm:rounded-[20px] overflow-hidden aspect-square w-full">
              <OptimizedImage
                src={product.image}
                alt={product.name}
                aspectRatio="square"
                containerClassName="rounded-[16px] sm:rounded-[20px] h-full w-full"
                className="h-full w-full object-cover"
              />
            </div>
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col"
          >
            <p className="text-xs md:text-sm text-muted-foreground uppercase tracking-widest mb-1 md:mb-2">
              {product.category}
            </p>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold tracking-tight mb-2 md:mb-4">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <span className={`text-xl md:text-2xl font-semibold ${product.discountPercent ? 'text-destructive' : ''}`}>
                ${product.price}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  ${product.originalPrice}
                </span>
              )}
              {product.discountPercent && (
                <span className="bg-destructive/10 text-destructive px-2 py-1 rounded-full text-sm font-medium">
                  Save {product.discountPercent}%
                </span>
              )}
            </div>
            
            <p className="text-sm md:text-base text-muted-foreground mb-6 md:mb-8 leading-relaxed">
              {product.description}
            </p>

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div className="mb-6 md:mb-8">
                <p className="text-sm font-medium mb-2 md:mb-3">Select Option</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <Button
                      key={variant}
                      variant={selectedVariant === variant || (!selectedVariant && product.variants?.[0] === variant) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedVariant(variant)}
                      className="rounded-full text-xs md:text-sm"
                    >
                      {selectedVariant === variant || (!selectedVariant && product.variants?.[0] === variant) ? (
                        <Check className="h-3 w-3 md:h-4 md:w-4 mr-1" />
                      ) : null}
                      {variant}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="mb-6">
              <p className="text-sm font-medium mb-3">Quantity</p>
              <div className="inline-flex items-center gap-1 bg-secondary/50 rounded-xl p-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={decrementQuantity}
                  disabled={quantity <= 1 || !product.inStock}
                  className="h-9 w-9 rounded-lg"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-medium tabular-nums">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={incrementQuantity}
                  disabled={!product.inStock || (product.trackInventory && quantity >= (product.stockQuantity || 0))}
                  className="h-9 w-9 rounded-lg"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Add to Cart */}
            <div className="mt-auto">
              <Button
                size="lg"
                variant="liquid"
                className="w-full md:w-auto md:min-w-[200px]"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingBag className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                {product.inStock ? `Add to Cart${quantity > 1 ? ` (${quantity})` : ''}` : 'Sold Out'}
              </Button>
            </div>

            {/* Lab Results & Sourcing */}
            {(product.labTestUrl || product.sourcingInfo) && (
              <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-border">
                <SourcingDisclaimer 
                  labTestUrl={product.labTestUrl}
                  sourcingInfo={product.sourcingInfo}
                />
              </div>
            )}

            {/* Trust badges */}
            <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-border">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 text-xs md:text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Truck className="h-4 w-4 text-primary flex-shrink-0" />
                  <span>Free Shipping $50+</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Shield className="h-4 w-4 text-primary flex-shrink-0" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Lock className="h-4 w-4 text-primary flex-shrink-0" />
                  <span>Encrypted Checkout</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Check className="h-4 w-4 text-primary flex-shrink-0" />
                  <span>Quality Guaranteed</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Customer Reviews Section */}
        {featuredReviews.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 md:mt-16 pt-8 md:pt-12 border-t border-border"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-warning text-warning" />
                <h2 className="text-xl md:text-2xl font-semibold">Customer Reviews</h2>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/reviews">View All</Link>
              </Button>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {featuredReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-card border border-border rounded-xl p-4"
                >
                  <StarRating rating={review.rating} size="sm" />
                  <p className="text-sm mt-2 line-clamp-3">"{review.comment}"</p>
                  <p className="text-xs text-muted-foreground mt-2">— {review.initials}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default ProductDetail;
