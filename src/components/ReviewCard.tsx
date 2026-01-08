import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { StarRating } from '@/components/StarRating';
import { useProductStore } from '@/store/productStore';
import type { Review } from '@/store/reviewStore';

interface ReviewCardProps {
  review: Review;
  index?: number;
  compact?: boolean;
}

export const ReviewCard = ({ review, index = 0, compact = false }: ReviewCardProps) => {
  const getProduct = useProductStore((state) => state.getProduct);
  const product = review.productId ? getProduct(review.productId) : undefined;
  
  const formattedDate = new Date(review.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.2) }}
      className={`bg-card border border-border rounded-xl ${compact ? 'p-4' : 'p-5 md:p-6'}`}
    >
      <div className="flex items-center justify-between mb-3">
        <StarRating rating={review.rating} size={compact ? 'sm' : 'md'} />
        <span className="text-xs text-muted-foreground">{formattedDate}</span>
      </div>
      {product && (
        <Link 
          to={`/product/${product.id}`}
          className="inline-block text-xs font-medium text-primary hover:underline mb-2"
        >
          {product.name}
        </Link>
      )}
      <p className={`text-foreground ${compact ? 'text-sm line-clamp-3' : 'text-sm md:text-base'} mb-3`}>
        "{review.comment}"
      </p>
      <p className="text-sm font-medium text-muted-foreground">— {review.initials}</p>
    </motion.div>
  );
};

export default ReviewCard;
