import { motion } from 'framer-motion';
import { Bitcoin, Sparkles, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { usePromotionStore } from '@/store/promotionStore';

export const CryptoBanner = () => {
  const [isDismissed, setIsDismissed] = useState(false);
  const getActivePromotions = usePromotionStore((state) => state.getActivePromotions);
  
  const cryptoPromo = getActivePromotions('crypto')[0];

  useEffect(() => {
    const dismissed = sessionStorage.getItem('crypto-banner-dismissed');
    if (dismissed) {
      setIsDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem('crypto-banner-dismissed', 'true');
  };

  if (!cryptoPromo || isDismissed) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border-b border-primary/20"
    >
      <div className="container py-2 px-4 flex items-center justify-center gap-3 relative">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Bitcoin className="h-4 w-4 text-primary" />
          <Sparkles className="h-3 w-3 text-primary animate-pulse" />
          <span className="text-foreground">{cryptoPromo.message}</span>
        </div>
        <button
          onClick={handleDismiss}
          className="absolute right-4 p-1 hover:bg-primary/10 rounded-full transition-colors"
          aria-label="Dismiss"
        >
          <X className="h-3 w-3 text-muted-foreground" />
        </button>
      </div>
    </motion.div>
  );
};
