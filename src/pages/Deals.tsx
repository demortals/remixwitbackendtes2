import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Tag, Percent, ArrowRight } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { ProductCard } from '@/components/ProductCard';
import { useProductStore } from '@/store/productStore';

const Deals = () => {
  const products = useProductStore((state) => state.products);
  
  const discountedProducts = useMemo(() => {
    return products.filter((p) => p.discountPercent && p.discountPercent > 0);
  }, [products]);

  return (
    <Layout>
      {/* Banner */}
      <section className="bg-destructive/10 border-b border-destructive/20">
        <div className="container py-8 md:py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4"
          >
            <div className="p-3 rounded-full bg-destructive/20">
              <Tag className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
                Special Offers
              </h1>
              <p className="text-muted-foreground mt-1">
                Limited-time deals on top products from our trusted suppliers
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Deals Grid */}
      <section className="container py-12 md:py-16">
        {discountedProducts.length > 0 ? (
          <>
            <div className="flex items-center gap-2 mb-8">
              <Percent className="h-5 w-5 text-destructive" />
              <span className="text-sm font-medium text-muted-foreground">
                {discountedProducts.length} deal{discountedProducts.length !== 1 ? 's' : ''} available
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
              {discountedProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <Tag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-medium mb-2">No deals available right now</h2>
            <p className="text-muted-foreground mb-6">
              Check back soon for new special offers!
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-primary hover:underline"
            >
              Browse all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>
    </Layout>
  );
};

export default Deals;
