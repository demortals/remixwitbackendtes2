import { useEffect } from 'react';
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { Package, LogOut, ShoppingCart, DollarSign, Percent, Box, TrendingUp, History, Truck } from "lucide-react";
import { useWholesaleAuth } from "@/store/wholesaleAuthStore";
import { useProductStore } from "@/store/productStore";
import { useCartStore } from "@/store/cartStore";
import { useWholesaleOrderStore } from "@/store/wholesaleOrderStore";
import { toast } from "sonner";

// Wholesale pricing tiers (percentage off retail)
const WHOLESALE_DISCOUNTS: Record<number, number> = {
  10: 15,   // 10+ units = 15% off
  25: 20,   // 25+ units = 20% off
  50: 25,   // 50+ units = 25% off
  100: 30,  // 100+ units = 30% off
};

const orderStatusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-600',
  confirmed: 'bg-blue-500/20 text-blue-600',
  processing: 'bg-orange-500/20 text-orange-600',
  shipped: 'bg-primary/20 text-primary',
  delivered: 'bg-green-500/20 text-green-600',
  cancelled: 'bg-destructive/20 text-destructive',
};

const WholesaleDashboard = () => {
  const { user, isAuthenticated, logout } = useWholesaleAuth();
  const { products } = useProductStore();
  const { addItem } = useCartStore();
  const { getOrdersByEmail } = useWholesaleOrderStore();
  const navigate = useNavigate();

  // Use useEffect for redirect to avoid React warning
  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate("/wholesale/login");
    }
  }, [isAuthenticated, user, navigate]);

  // Return null while redirecting
  if (!isAuthenticated || !user) {
    return null;
  }

  const userOrders = getOrdersByEmail(user.email);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/wholesale");
  };

  const handleAddToCart = (productId: string, quantity: number = 10) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      // Add items one at a time to work with cart store's quantity handling
      for (let i = 0; i < quantity; i++) {
        addItem({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
        });
      }
      toast.success(`Added ${quantity}x ${product.name} to cart`);
    }
  };

  const getWholesalePrice = (retailPrice: number, quantity: number) => {
    let discount = 0;
    for (const [minQty, disc] of Object.entries(WHOLESALE_DISCOUNTS).sort((a, b) => Number(b[0]) - Number(a[0]))) {
      if (quantity >= Number(minQty)) {
        discount = disc;
        break;
      }
    }
    return retailPrice * (1 - discount / 100);
  };

  const inStockProducts = products.filter(p => p.inStock);

  return (
    <Layout>
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <Package className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">Wholesale Dashboard</h1>
                <p className="text-muted-foreground">
                  Welcome back, <span className="text-foreground font-medium">{user.companyName}</span>
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </motion.div>

          {/* Discount Tiers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Percent className="h-5 w-5 text-primary" />
                  Wholesale Discount Tiers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(WHOLESALE_DISCOUNTS).map(([qty, discount]) => (
                    <div
                      key={qty}
                      className="text-center p-4 rounded-xl bg-background/50 border border-border"
                    >
                      <p className="text-2xl font-bold text-primary">{discount}% OFF</p>
                      <p className="text-sm text-muted-foreground">{qty}+ units</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Inventory Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <Card variant="glass">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <Box className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Products Available</p>
                    <p className="text-2xl font-bold">{inStockProducts.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card variant="glass">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Your Tier</p>
                    <Badge className="mt-1 capitalize">{user.discountTier}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card variant="glass">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Orders</p>
                    <p className="text-2xl font-bold">{userOrders.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tabs for Inventory and Order History */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Tabs defaultValue="inventory" className="space-y-6">
              <TabsList>
                <TabsTrigger value="inventory" className="gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Inventory
                </TabsTrigger>
                <TabsTrigger value="orders" className="gap-2">
                  <History className="h-4 w-4" />
                  Order History
                </TabsTrigger>
              </TabsList>

              {/* Inventory Tab */}
              <TabsContent value="inventory">
                <Card variant="glass">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5 text-primary" />
                      Available Inventory
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Product</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Category</th>
                            <th className="text-right py-3 px-4 font-medium text-muted-foreground">Retail</th>
                            <th className="text-right py-3 px-4 font-medium text-muted-foreground">10+ Units</th>
                            <th className="text-right py-3 px-4 font-medium text-muted-foreground">50+ Units</th>
                            <th className="text-center py-3 px-4 font-medium text-muted-foreground">Stock</th>
                            <th className="text-center py-3 px-4 font-medium text-muted-foreground">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inStockProducts.map((product) => (
                            <tr key={product.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-12 h-12 rounded-lg object-cover"
                                  />
                                  <span className="font-medium">{product.name}</span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge variant="outline">{product.category}</Badge>
                              </td>
                              <td className="py-4 px-4 text-right">
                                ${product.price.toFixed(2)}
                              </td>
                              <td className="py-4 px-4 text-right text-primary font-medium">
                                ${getWholesalePrice(product.price, 10).toFixed(2)}
                              </td>
                              <td className="py-4 px-4 text-right text-primary font-medium">
                                ${getWholesalePrice(product.price, 50).toFixed(2)}
                              </td>
                              <td className="py-4 px-4 text-center">
                                {product.stockQuantity === -1 ? (
                                  <Badge variant="default">Unlimited</Badge>
                                ) : (
                                  <Badge variant={product.stockQuantity > 20 ? "default" : "secondary"}>
                                    {product.stockQuantity} units
                                  </Badge>
                                )}
                              </td>
                              <td className="py-4 px-4 text-center">
                                <Button
                                  size="sm"
                                  onClick={() => handleAddToCart(product.id, 10)}
                                  className="flex items-center gap-1"
                                >
                                  <ShoppingCart className="h-3 w-3" />
                                  Add 10
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    
                    {inStockProducts.length === 0 && (
                      <div className="text-center py-12 text-muted-foreground">
                        <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No products currently available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Order History Tab */}
              <TabsContent value="orders">
                <Card variant="glass">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <History className="h-5 w-5 text-primary" />
                      Your Order History
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {userOrders.length > 0 ? (
                      <div className="space-y-4">
                        {userOrders.map((order) => (
                          <div
                            key={order.id}
                            className="p-4 rounded-lg border border-border bg-background/50 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-medium">{order.orderNumber}</span>
                                  <Badge className={orderStatusColors[order.status]}>
                                    {order.status}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Placed on {order.createdAt}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-lg">${order.total.toFixed(2)}</p>
                                <p className="text-sm text-green-600">Saved ${order.discount.toFixed(2)}</p>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-border">
                              <p className="text-sm text-muted-foreground mb-2">Items:</p>
                              <div className="space-y-1">
                                {order.items.map((item, i) => (
                                  <div key={i} className="flex justify-between text-sm">
                                    <span>{item.quantity}x {item.productName}</span>
                                    <span>${(item.quantity * item.unitPrice).toFixed(2)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {order.trackingNumber && (
                              <div className="flex items-center gap-2 pt-2 border-t border-border">
                                <Truck className="h-4 w-4 text-primary" />
                                <span className="text-sm">
                                  <span className="text-muted-foreground">Tracking: </span>
                                  {order.trackingCarrier} - {order.trackingNumber}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No orders yet</p>
                        <p className="text-sm mt-1">Your wholesale orders will appear here</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>

          {/* Contact CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center py-6"
          >
            <p className="text-muted-foreground mb-4">
              Need custom pricing or larger orders? We're here to help.
            </p>
            <Button asChild variant="outline">
              <a href="/contact">Contact Support</a>
            </Button>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default WholesaleDashboard;
