import { motion } from 'framer-motion';
import { Star, Gift, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePromotionStore } from '@/store/promotionStore';
import { useState } from 'react';
import { toast } from 'sonner';

export const ReviewPromotion = () => {
  const [copied, setCopied] = useState(false);
  const getActivePromotions = usePromotionStore((state) => state.getActivePromotions);
  
  const reviewPromo = getActivePromotions('review')[0];

  if (!reviewPromo) return null;

  const handleCopyCode = () => {
    if (reviewPromo.discountCode) {
      navigator.clipboard.writeText(reviewPromo.discountCode);
      setCopied(true);
      toast.success('Discount code copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-4 md:p-6 mb-6"
    >
      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Star className="h-5 w-5 text-primary fill-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-sm md:text-base">{reviewPromo.title}</h3>
            <p className="text-sm text-muted-foreground">{reviewPromo.message}</p>
          </div>
        </div>
        {reviewPromo.discountCode && (
          <div className="flex items-center gap-2 ml-auto">
            <code className="px-3 py-1.5 rounded-lg bg-background border border-border font-mono text-sm">
              {reviewPromo.discountCode}
            </code>
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopyCode}
              className="h-8 w-8"
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
