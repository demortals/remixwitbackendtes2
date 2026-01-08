import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, MessageSquare } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ReviewCard } from '@/components/ReviewCard';
import { StarRating } from '@/components/StarRating';
import { EmptyState } from '@/components/ErrorState';
import { ReviewPromotion } from '@/components/ReviewPromotion';
import { useReviewStore } from '@/store/reviewStore';
import { useProductStore } from '@/store/productStore';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Reviews = () => {
  const { isAuthenticated, user } = useAuth();
  const reviews = useReviewStore((state) => state.reviews);
  const addReview = useReviewStore((state) => state.addReview);
  const products = useProductStore((state) => state.products);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedProductId) {
      toast.error('Please select a product to review');
      return;
    }
    
    if (!newComment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    if (newComment.trim().length < 10) {
      toast.error('Comment must be at least 10 characters');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    // Generate initials from user name or email
    const initials = user?.firstName 
      ? `${user.firstName[0]}.${user.lastName?.[0] || 'X'}.`
      : `${user?.email?.[0].toUpperCase() || 'A'}.${user?.email?.[1]?.toUpperCase() || 'B'}.`;
    
    addReview({
      rating: newRating,
      initials,
      comment: newComment.trim(),
      userId: user?.id,
      productId: selectedProductId,
    });

    setNewComment('');
    setNewRating(5);
    setSelectedProductId('');
    setIsSubmitting(false);
    toast.success('Thank you for your review!');
  };

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '0';
    return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  }, [reviews]);

  return (
    <Layout>
      <div className="container py-6 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="mb-8 md:mb-12">
            <h1 className="text-2xl md:text-4xl font-semibold tracking-tight mb-2">
              Customer Reviews
            </h1>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-warning text-warning" />
                <span className="font-semibold text-lg">{averageRating}</span>
              </div>
              <span className="text-muted-foreground">
                Based on {reviews.length} reviews
              </span>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-4">
              {/* Review Promotion Banner */}
              <ReviewPromotion />
              
              {reviews.length > 0 ? (
                reviews.map((review, index) => (
                  <ReviewCard key={review.id} review={review} index={index} />
                ))
              ) : (
                <EmptyState
                  icon={<MessageSquare className="h-6 w-6" />}
                  title="No reviews yet"
                  message="Be the first to share your experience!"
                />
              )}
            </div>

            {/* Write Review Form */}
            <div className="lg:col-span-1">
              <div className="lg:sticky lg:top-24">
                <div className="bg-card border border-border rounded-xl p-5 md:p-6">
                  <h2 className="font-semibold text-lg mb-4">Write a Review</h2>
                  
                  {isAuthenticated ? (
                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">
                          Select Product *
                        </Label>
                        <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose a product to review" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((product) => (
                              <SelectItem key={product.id} value={product.id}>
                                {product.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">
                          Your Rating
                        </Label>
                        <StarRating
                          rating={newRating}
                          size="lg"
                          interactive
                          onChange={setNewRating}
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="comment">Your Review</Label>
                        <Textarea
                          id="comment"
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Share your experience with us..."
                          rows={4}
                          className="mt-1.5 resize-none"
                          maxLength={500}
                        />
                        <p className="text-xs text-muted-foreground mt-1 text-right">
                          {newComment.length}/500
                        </p>
                      </div>

                      <Button 
                        type="submit" 
                        className="w-full"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? 'Submitting...' : 'Submit Review'}
                      </Button>
                    </form>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground mb-4">
                        Sign in to leave a review
                      </p>
                      <Button asChild variant="outline" className="w-full">
                        <Link to="/login" state={{ from: '/reviews' }}>
                          Sign In
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Reviews;
