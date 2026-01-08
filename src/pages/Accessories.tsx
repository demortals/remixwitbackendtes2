import { motion } from 'framer-motion';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Package, Sparkles, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'sonner';

// Accessories products
const accessoriesProducts = [
  {
    id: 'acc-1',
    name: 'FourTwenty Sticker Pack',
    description: 'Premium vinyl stickers featuring original FourTwenty designs. Pack of 10 assorted stickers, weather-resistant and perfect for laptops, water bottles, and more.',
    price: 12.99,
    image: 'https://images.unsplash.com/photo-1572375992501-4b0892d50c69?w=600&q=80',
    category: 'Stickers',
    inStock: true,
  },
  {
    id: 'acc-2',
    name: 'Bamboo Rolling Tray - Large',
    description: 'Sustainably sourced bamboo rolling tray with curved edges and magnetic lid. Perfect for keeping your workspace organized.',
    price: 34.99,
    originalPrice: 44.99,
    discountPercent: 22,
    image: 'https://images.unsplash.com/photo-1587556930799-8dca1d8e9f63?w=600&q=80',
    category: 'Rolling Trays',
    inStock: true,
  },
  {
    id: 'acc-3',
    name: 'Metal Rolling Tray - FourTwenty Edition',
    description: 'Durable metal rolling tray with custom FourTwenty artwork. Easy to clean, compact size for portability.',
    price: 19.99,
    image: 'https://images.unsplash.com/photo-1569078449082-93ab0c0c295b?w=600&q=80',
    category: 'Rolling Trays',
    inStock: true,
  },
  {
    id: 'acc-4',
    name: 'Herb Grinder - 4 Piece Aluminum',
    description: 'Premium 4-piece aluminum grinder with diamond-shaped teeth, pollen catcher, and magnetic lid. Available in multiple colors.',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1587556930939-f43be6a2f1c0?w=600&q=80',
    category: 'Grinders',
    variants: ['Black', 'Silver', 'Gold', 'Rainbow'],
    inStock: true,
  },
  {
    id: 'acc-5',
    name: 'Smell-Proof Storage Bag',
    description: 'Activated carbon-lined storage bag with combination lock. Keeps contents fresh and discrete.',
    price: 29.99,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80',
    category: 'Storage',
    inStock: true,
  },
  {
    id: 'acc-6',
    name: 'Glass Ashtray - Art Deco',
    description: 'Hand-blown glass ashtray with art deco design. Heat resistant and easy to clean.',
    price: 18.99,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
    category: 'Ashtrays',
    inStock: true,
  },
];

const Accessories = () => {
  const { addItem } = useCartStore();

  const handleAddToCart = (product: typeof accessoriesProducts[0]) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
    toast.success(`${product.name} added to cart`);
  };

  return (
    <Layout>
      <div className="container py-8 md:py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold">Accessories</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Quality accessories to complement your lifestyle. From sticker packs to rolling trays, we've got you covered.
          </p>
        </motion.div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {accessoriesProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="overflow-hidden h-full flex flex-col hover:shadow-lg transition-shadow">
                <div className="relative aspect-square overflow-hidden bg-secondary">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                  />
                  {product.discountPercent && (
                    <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground">
                      {product.discountPercent}% OFF
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4 flex-1 flex flex-col">
                  <Badge variant="outline" className="w-fit mb-2">{product.category}</Badge>
                  <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4 flex-1 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold">${product.price}</span>
                      {product.originalPrice && (
                        <span className="text-sm text-muted-foreground line-through">
                          ${product.originalPrice}
                        </span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleAddToCart(product)}
                      className="gap-1"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Coming Soon Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-8 text-center">
              <Badge className="mb-4" variant="secondary">Coming Soon</Badge>
              <h2 className="text-2xl font-bold mb-4">Future Products</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
                We're working on expanding our accessories line! Soon you'll be able to get:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
                <div className="p-4 rounded-lg bg-background/50 border border-border">
                  <Package className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-medium">Custom Grinders</h3>
                  <p className="text-sm text-muted-foreground">With engraved FourTwenty logo</p>
                </div>
                <div className="p-4 rounded-lg bg-background/50 border border-border">
                  <Package className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-medium">Sticker + QR Cards</h3>
                  <p className="text-sm text-muted-foreground">Share with friends, earn rewards</p>
                </div>
                <div className="p-4 rounded-lg bg-background/50 border border-border">
                  <Package className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-medium">Apparel Line</h3>
                  <p className="text-sm text-muted-foreground">Exclusive FourTwenty merch</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Back to Products */}
        <div className="text-center">
          <Button asChild variant="outline">
            <Link to="/products" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Products
            </Link>
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default Accessories;
