import { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StarRating } from '@/components/StarRating';
import { useReviewStore, getFeaturedReviews } from '@/store/reviewStore';

interface FeaturedReviewsProps {
  limit?: number;
  showTitle?: boolean;
}

export const FeaturedReviews = ({ limit = 5, showTitle = true }: FeaturedReviewsProps) => {
  const reviews = useReviewStore((state) => state.reviews);
  const featuredReviews = useMemo(() => getFeaturedReviews(reviews, limit), [reviews, limit]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 320;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (featuredReviews.length === 0) return null;

  return (
    <section className="py-12 md:py-16">
      <div className="container">
        {showTitle && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-8"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Star className="h-4 w-4 fill-warning text-warning" />
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                  Customer Reviews
                </p>
              </div>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
                What Our Customers Say
              </h2>
            </div>
            <div className="hidden md:flex gap-2">
              <Button
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={() => scroll('left')}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={() => scroll('right')}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* Carousel */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {featuredReviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex-shrink-0 w-[280px] md:w-[320px] snap-start"
            >
              <div className="bg-card border border-border rounded-xl p-5 h-full">
                <div className="flex items-center justify-between mb-3">
                  <StarRating rating={review.rating} size="sm" />
                </div>
                <p className="text-sm text-foreground mb-4 line-clamp-4">
                  "{review.comment}"
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <p className="text-sm font-medium text-muted-foreground">— {review.initials}</p>
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.date).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedReviews;
