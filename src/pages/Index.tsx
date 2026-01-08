import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, Shield, CreditCard } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { ProductCard } from '@/components/ProductCard';
import { FeaturedReviews } from '@/components/FeaturedReviews';
import { DealsTeaser } from '@/components/DealsTeaser';
import { MysteryBoxSection } from '@/components/MysteryBoxSection';
import { Button } from '@/components/ui/button';
import { useProductStore } from '@/store/productStore';
import { PageTransition, FadeInSection } from '@/components/PageTransition';

const featureVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const Index = () => {
  const products = useProductStore((state) => state.products);
  const featuredProducts = products.slice(0, 4);

  return (
    <Layout>
      <PageTransition>
        {/* Hero Section with subtle liquid glass gradient */}
        <section className="relative overflow-hidden">
          {/* Animated background blobs - subtle grayscale */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
              className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-foreground/[0.02] rounded-full blur-3xl"
              animate={{
                x: [0, 50, 0],
                y: [0, 30, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -bottom-1/4 -right-1/4 w-2/3 h-2/3 bg-foreground/[0.03] rounded-full blur-3xl"
              animate={{
                x: [0, -30, 0],
                y: [0, -50, 0],
                scale: [1, 1.15, 1],
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          <div className="container py-20 md:py-32 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="max-w-2xl"
            >
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="text-sm font-medium text-foreground/70 uppercase tracking-widest mb-4"
              >
                Premium Hemp Products
              </motion.p>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-4xl md:text-6xl font-semibold tracking-tight text-balance leading-[1.1] mb-6"
              >
                Quality hemp-derived products you can trust
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-lg md:text-xl text-muted-foreground mb-8 max-w-lg"
              >
                Discover our curated selection of premium flower, edibles, vapes, and more. All products lab tested and Farm Bill compliant.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Button asChild size="lg" className="group">
                  <Link to="/products">
                    Shop Now
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button asChild variant="liquid" size="lg">
                  <Link to="/products?category=Flower">Shop Flower</Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Features with glass cards */}
        <section className="border-b border-border/50">
          <div className="container py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {[
                { icon: Truck, title: 'Discrete Shipping', desc: 'Private packaging', delay: 0.1 },
                { icon: CreditCard, title: 'Crypto Payments', desc: 'BTC, Lightning, USDC', delay: 0.2 },
                { icon: Shield, title: 'Secure Checkout', desc: 'Protected transactions', delay: 0.3 },
              ].map((feature) => (
                <motion.div
                  key={feature.title}
                  variants={featureVariants}
                  initial="initial"
                  whileInView="animate"
                  viewport={{ once: true }}
                  transition={{ delay: feature.delay, duration: 0.5 }}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/30 hover:bg-card/80 hover:shadow-card transition-all duration-300"
                >
                  <div className="p-3 rounded-xl bg-secondary">
                    <feature.icon className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="container py-16 md:py-24">
          <FadeInSection>
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-sm font-medium text-foreground/70 uppercase tracking-widest mb-2">Featured</p>
                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Best Sellers</h2>
              </div>
              <Button asChild variant="ghost" className="hidden md:flex rounded-xl hover:bg-accent/50">
                <Link to="/products">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </FadeInSection>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
          <div className="mt-8 text-center md:hidden">
            <Button asChild className="rounded-xl">
              <Link to="/products">View All Products</Link>
            </Button>
          </div>
        </section>

        {/* Deals Teaser */}
        <DealsTeaser />

        {/* Mystery Box Section */}
        <MysteryBoxSection />

        {/* Featured Reviews */}
        <FeaturedReviews limit={5} />

        {/* CTA Banner */}
        <section className="relative overflow-hidden bg-foreground text-background">
          <motion.div
            className="absolute inset-0 opacity-10"
            animate={{
              backgroundPosition: ['0% 0%', '100% 100%'],
            }}
            transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
            style={{
              backgroundImage: 'radial-gradient(circle at 50% 50%, hsl(var(--background)) 0%, transparent 50%)',
              backgroundSize: '100% 100%',
            }}
          />
          <div className="container py-16 md:py-20 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl md:text-4xl font-semibold mb-4">Pay with crypto, anywhere</h2>
              <p className="text-background/70 mb-8 max-w-md mx-auto">
                We accept Bitcoin, Lightning Network, and stablecoins. Don't have crypto? Buy instantly with card.
              </p>
              <Button asChild variant="liquid-dark" size="lg">
                <Link to="/products">Start Shopping</Link>
              </Button>
            </motion.div>
          </div>
        </section>
      </PageTransition>
    </Layout>
  );
};

export default Index;