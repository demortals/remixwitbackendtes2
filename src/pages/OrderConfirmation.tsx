import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Package, ArrowRight, Mail } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { OrderStatusTracker } from '@/components/OrderStatusTracker';
import { useAuth } from '@/contexts/AuthContext';
import type { Order } from '@/types/auth';

// Demo order for display when no real order exists
const demoOrder: Order = {
  id: 'demo-1',
  orderNumber: 'ORD-2024-001234',
  status: 'pending',
  items: [
    { id: '1', productId: 'p1', name: 'Custom 3D Print', quantity: 1, price: 49.99 },
    { id: '2', productId: 'p2', name: 'Design Consultation', quantity: 1, price: 25.00 },
  ],
  total: 74.99,
  createdAt: new Date().toISOString(),
  shippingAddress: {
    street: '123 Main St',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    country: 'USA',
  },
};

const OrderConfirmation = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);

  const orderId = searchParams.get('orderId');

  useEffect(() => {
    // In production, fetch the actual order from your API
    // For now, use demo order
    if (orderId) {
      // Simulate API call
      setOrder({ ...demoOrder, id: orderId, orderNumber: `ORD-${orderId.slice(0, 8).toUpperCase()}` });
    } else {
      setOrder(demoOrder);
    }
  }, [orderId]);

  if (!order) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <p className="text-muted-foreground">Loading order details...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 md:py-16 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary/10 mb-6"
          >
            <CheckCircle className="h-10 w-10 text-primary" />
          </motion.div>

          <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground">
            Thank you for your order. We've received your payment.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-xl p-6 space-y-6"
        >
          {/* Order Number */}
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div>
              <p className="text-sm text-muted-foreground">Order Number</p>
              <p className="font-mono font-semibold">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="font-semibold">${order.total.toFixed(2)}</p>
            </div>
          </div>

          {/* Status Tracker */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-4">Order Status</h3>
            <OrderStatusTracker 
              status={order.status}
              trackingInfo={order.trackingNumber ? {
                carrier: order.trackingCarrier || 'Carrier',
                trackingNumber: order.trackingNumber,
                trackingUrl: order.trackingUrl,
              } : undefined}
            />
          </div>

          {/* Order Items */}
          <div className="pt-4 border-t border-border">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Items</h3>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.name} <span className="text-muted-foreground">× {item.quantity}</span>
                  </span>
                  <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="pt-4 border-t border-border">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Shipping To</h3>
            <p className="text-sm">
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}<br />
              {order.shippingAddress.country}
            </p>
          </div>

          {/* Email Confirmation Notice */}
          <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
            <Mail className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            <p className="text-sm text-muted-foreground">
              A confirmation email has been sent with your order details and tracking updates.
            </p>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 flex flex-col sm:flex-row gap-4 justify-center"
        >
          {isAuthenticated ? (
            <Button asChild>
              <Link to="/account">
                <Package className="h-4 w-4 mr-2" />
                View All Orders
              </Link>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to="/register">
                Create Account to Track Orders
              </Link>
            </Button>
          )}
          <Button variant="ghost" asChild>
            <Link to="/products">
              Continue Shopping
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </Layout>
  );
};

export default OrderConfirmation;
