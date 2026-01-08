import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Package, MapPin, Clock, Truck, CheckCircle2 } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { OrderStatusTracker, type OrderStatus } from '@/components/OrderStatusTracker';
import { useEasyPost } from '@/services/easypostService';
import { toast } from 'sonner';

interface TrackingEvent {
  datetime: string;
  message: string;
  city: string;
  state: string;
}

interface TrackingResult {
  carrier: string;
  trackingNumber: string;
  status: OrderStatus;
  estimatedDelivery: string | null;
  events: TrackingEvent[];
}

// Demo tracking data
const demoTrackingData: Record<string, TrackingResult> = {
  'DEMO123456': {
    carrier: 'USPS',
    trackingNumber: 'DEMO123456',
    status: 'shipped',
    estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    events: [
      { datetime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), message: 'In transit to destination', city: 'Phoenix', state: 'AZ' },
      { datetime: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), message: 'Departed regional facility', city: 'Los Angeles', state: 'CA' },
      { datetime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), message: 'Arrived at regional facility', city: 'Los Angeles', state: 'CA' },
      { datetime: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(), message: 'Shipment picked up', city: 'San Francisco', state: 'CA' },
    ],
  },
};

const TrackOrder = () => {
  const [trackingInput, setTrackingInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackingResult | null>(null);
  const { getTracking, isConfigured } = useEasyPost();

  const handleTrack = async () => {
    if (!trackingInput.trim()) {
      toast.error('Please enter a tracking number');
      return;
    }

    setLoading(true);
    try {
      // Check demo data first
      const demoResult = demoTrackingData[trackingInput.toUpperCase()];
      if (demoResult) {
        setResult(demoResult);
        setLoading(false);
        return;
      }

      // Try EasyPost API
      const tracking = await getTracking('', trackingInput.trim());
      
      // Map EasyPost status to OrderStatus
      const statusMap: Record<string, OrderStatus> = {
        'pre_transit': 'processing',
        'in_transit': 'shipped',
        'out_for_delivery': 'shipped',
        'delivered': 'delivered',
        'return_to_sender': 'cancelled',
        'failure': 'cancelled',
        'unknown': 'processing',
      };

      setResult({
        carrier: 'Carrier',
        trackingNumber: trackingInput.trim(),
        status: statusMap[tracking.status] || 'shipped',
        estimatedDelivery: tracking.estimatedDelivery,
        events: tracking.events,
      });
    } catch (error) {
      // Fallback to demo mode
      toast.info('Showing demo tracking data. Enter "DEMO123456" for a sample.');
      setResult({
        carrier: 'Demo Carrier',
        trackingNumber: trackingInput.trim(),
        status: 'shipped',
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        events: [
          { datetime: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), message: 'Package in transit', city: 'Distribution Center', state: '' },
          { datetime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), message: 'Shipment created', city: 'Origin', state: '' },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (message: string) => {
    if (message.toLowerCase().includes('delivered')) return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    if (message.toLowerCase().includes('transit') || message.toLowerCase().includes('departed')) return <Truck className="h-4 w-4 text-primary" />;
    if (message.toLowerCase().includes('arrived') || message.toLowerCase().includes('facility')) return <Package className="h-4 w-4 text-muted-foreground" />;
    return <Clock className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <Layout>
      <div className="container max-w-3xl py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="text-center space-y-3">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Track Your Order</h1>
            <p className="text-muted-foreground">
              Enter your tracking number to see the latest status of your shipment
            </p>
          </div>

          {/* Search Input */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Enter tracking number (e.g., DEMO123456)"
                    value={trackingInput}
                    onChange={(e) => setTrackingInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
                    className="pl-10"
                  />
                </div>
                <Button onClick={handleTrack} disabled={loading}>
                  {loading ? 'Tracking...' : 'Track'}
                </Button>
              </div>
              {!isConfigured && (
                <p className="text-xs text-muted-foreground mt-2">
                  Demo mode: Try tracking number "DEMO123456"
                </p>
              )}
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Status Tracker */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Order Status</span>
                    <span className="text-sm font-normal text-muted-foreground capitalize">
                      {result.carrier}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <OrderStatusTracker 
                    status={result.status}
                    trackingInfo={{
                      carrier: result.carrier,
                      trackingNumber: result.trackingNumber,
                    }}
                  />
                  
                  {result.estimatedDelivery && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <Clock className="h-4 w-4 text-primary" />
                      <span className="text-sm">
                        Estimated delivery: <strong>{formatDate(result.estimatedDelivery)}</strong>
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Tracking Events */}
              <Card>
                <CardHeader>
                  <CardTitle>Tracking History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-0">
                    {result.events.map((event, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="relative flex gap-4 pb-6 last:pb-0"
                      >
                        {/* Timeline line */}
                        {index < result.events.length - 1 && (
                          <div className="absolute left-[11px] top-6 h-full w-0.5 bg-border" />
                        )}
                        
                        {/* Icon */}
                        <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-background border-2 border-border">
                          {getStatusIcon(event.message)}
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{event.message}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span>{formatDate(event.datetime)}</span>
                            {(event.city || event.state) && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {[event.city, event.state].filter(Boolean).join(', ')}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Help Section */}
          <Card className="bg-muted/50">
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <h3 className="font-medium">Need Help?</h3>
                <p className="text-sm text-muted-foreground">
                  If you have questions about your order, please{' '}
                  <a href="/contact" className="text-primary hover:underline">contact us</a>{' '}
                  with your order number.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default TrackOrder;
