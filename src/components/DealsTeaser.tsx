import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Tag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProductStore } from '@/store/productStore';
import { OptimizedImage } from '@/components/OptimizedImage';

export const DealsTeaser = () => {
  const products = useProductStore((state) => state.products);
  
  const dealProducts = useMemo(() => {
    return products
      .filter((p) => p.discountPercent && p.discountPercent > 0)
      .slice(0, 3);
  }, [products]);

  if (dealProducts.length === 0) return null;

  return (
    <section className="border-y border-border bg-destructive/5">
      <div className="container py-12 md:py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-destructive/20">
              <Tag className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-semibold tracking-tight">
                Hot Deals
              </h2>
              <p className="text-sm text-muted-foreground">
                Limited-time offers you don't want to miss
              </p>
            </div>
          </div>
          <Button asChild variant="ghost" className="hidden md:flex">
            <Link to="/deals">
              View All Deals
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {dealProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <Link
                to={`/product/${product.id}`}
                className="group flex gap-4 p-4 rounded-[20px] bg-card border border-border/30 shadow-[0_2px_12px_-4px_hsl(var(--foreground)/0.06)] hover:shadow-[0_8px_24px_-8px_hsl(var(--foreground)/0.12)] hover:border-border/60 transition-all duration-300"
              >
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl sm:rounded-2xl overflow-hidden bg-secondary/50">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  {product.discountPercent && (
                    <div className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 px-1.5 sm:px-2 py-0.5 bg-destructive text-destructive-foreground text-[9px] sm:text-[10px] font-bold rounded-full">
                      -{product.discountPercent}%
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 py-1">
                  <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider mb-1">
                    {product.category}
                  </p>
                  <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-destructive font-bold">
                      ${product.price}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        ${product.originalPrice}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 text-center md:hidden">
          <Button asChild variant="outline">
            <Link to="/deals">
              View All Deals
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};
