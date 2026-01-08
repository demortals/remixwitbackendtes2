import { motion } from 'framer-motion';
import { Gift, Sparkles, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const MysteryBoxSection = () => {
  return (
    <section className="py-12 md:py-16">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/5 via-background to-primary/10 border border-primary/20 p-8 md:p-12"
        >
          {/* Animated background sparkles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
              className="absolute top-1/4 left-1/4 text-primary/20"
              animate={{ 
                rotate: 360,
                scale: [1, 1.2, 1],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="h-16 w-16" />
            </motion.div>
            <motion.div
              className="absolute bottom-1/4 right-1/4 text-primary/15"
              animate={{ 
                rotate: -360,
                scale: [1, 1.3, 1],
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="h-12 w-12" />
            </motion.div>
          </div>

          <div className="relative z-10 text-center max-w-2xl mx-auto">
            <Badge className="mb-4 gap-1" variant="secondary">
              <Clock className="h-3 w-3" />
              Coming Soon
            </Badge>
            
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-4">
                <Gift className="h-12 w-12 text-primary" />
              </div>
            </motion.div>

            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Mystery Box
            </h2>
            
            <p className="text-lg text-muted-foreground mb-6">
              Get ready for the ultimate surprise! Our Mystery Boxes will feature a curated selection of premium products at unbeatable prices. Sign up to be notified when they drop.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" disabled className="gap-2 opacity-75">
                <Gift className="h-5 w-5" />
                Coming Soon
              </Button>
              <p className="text-sm text-muted-foreground">
                Be the first to know when Mystery Boxes launch!
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-background/50 border border-border">
                <p className="text-2xl font-bold text-primary">50%+</p>
                <p className="text-sm text-muted-foreground">Savings Guaranteed</p>
              </div>
              <div className="p-4 rounded-xl bg-background/50 border border-border">
                <p className="text-2xl font-bold text-primary">4-6</p>
                <p className="text-sm text-muted-foreground">Premium Products</p>
              </div>
              <div className="p-4 rounded-xl bg-background/50 border border-border">
                <p className="text-2xl font-bold text-primary">Limited</p>
                <p className="text-sm text-muted-foreground">Monthly Drops</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
