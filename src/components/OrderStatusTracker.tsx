import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Clock, 
  Package, 
  Truck, 
  PackageCheck,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

interface TrackingInfo {
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string;
}

interface OrderStatusTrackerProps {
  status: OrderStatus;
  trackingInfo?: TrackingInfo;
  className?: string;
  compact?: boolean;
}

const statusSteps = [
  { key: 'pending', icon: Clock, label: 'Order Placed' },
  { key: 'processing', icon: Package, label: 'Processing' },
  { key: 'shipped', icon: Truck, label: 'Shipped' },
  { key: 'delivered', icon: PackageCheck, label: 'Delivered' },
] as const;

const carrierUrls: Record<string, (trackingNumber: string) => string> = {
  ups: (tn) => `https://www.ups.com/track?tracknum=${tn}`,
  fedex: (tn) => `https://www.fedex.com/fedextrack/?trknbr=${tn}`,
  usps: (tn) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${tn}`,
  dhl: (tn) => `https://www.dhl.com/us-en/home/tracking/tracking-express.html?submit=1&tracking-id=${tn}`,
};

const getTrackingUrl = (carrier: string, trackingNumber: string, customUrl?: string): string => {
  if (customUrl) return customUrl;
  const normalizedCarrier = carrier.toLowerCase();
  const urlGenerator = carrierUrls[normalizedCarrier];
  return urlGenerator ? urlGenerator(trackingNumber) : `https://www.google.com/search?q=${carrier}+tracking+${trackingNumber}`;
};

export const OrderStatusTracker = ({ 
  status, 
  trackingInfo, 
  className,
  compact = false 
}: OrderStatusTrackerProps) => {
  const isCancelled = status === 'cancelled';
  const currentIndex = statusSteps.findIndex(s => s.key === status);

  const getStepState = (stepIndex: number) => {
    if (isCancelled) return 'cancelled';
    if (stepIndex < currentIndex) return 'complete';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Status Progress */}
      <div className={cn(
        'flex items-center justify-between',
        compact ? 'gap-1' : 'gap-2'
      )}>
        {statusSteps.map((step, index) => {
          const state = getStepState(index);
          const StepIcon = step.icon;
          const isLastStep = index === statusSteps.length - 1;

          return (
            <div key={step.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    'flex items-center justify-center rounded-full border-2 transition-colors',
                    compact ? 'h-8 w-8' : 'h-10 w-10',
                    state === 'complete' && 'bg-primary border-primary text-primary-foreground',
                    state === 'current' && 'bg-primary border-primary text-primary-foreground ring-4 ring-primary/20',
                    state === 'upcoming' && 'bg-muted border-muted text-muted-foreground',
                    state === 'cancelled' && 'bg-destructive/10 border-destructive text-destructive'
                  )}
                >
                  {state === 'complete' ? (
                    <CheckCircle2 className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
                  ) : (
                    <StepIcon className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
                  )}
                </motion.div>
                {!compact && (
                  <span className={cn(
                    'text-xs mt-2 text-center font-medium',
                    state === 'current' && 'text-foreground',
                    state === 'complete' && 'text-muted-foreground',
                    state === 'upcoming' && 'text-muted-foreground',
                    state === 'cancelled' && 'text-destructive'
                  )}>
                    {step.label}
                  </span>
                )}
              </div>
              {!isLastStep && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: index * 0.1 + 0.05, duration: 0.3 }}
                  className={cn(
                    'flex-1 h-0.5 mx-2 origin-left',
                    index < currentIndex && !isCancelled
                      ? 'bg-primary'
                      : 'bg-muted'
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Compact labels */}
      {compact && (
        <div className="flex justify-between text-xs text-muted-foreground">
          {statusSteps.map((step, index) => (
            <span 
              key={step.key} 
              className={cn(
                'text-center flex-1',
                getStepState(index) === 'current' && 'text-foreground font-medium'
              )}
            >
              {step.label}
            </span>
          ))}
        </div>
      )}

      {/* Tracking Info - shown when shipped or delivered */}
      {trackingInfo && (status === 'shipped' || status === 'delivered') && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border"
        >
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium capitalize">{trackingInfo.carrier}</p>
              <p className="text-xs text-muted-foreground font-mono">
                {trackingInfo.trackingNumber}
              </p>
            </div>
          </div>
          <a
            href={getTrackingUrl(trackingInfo.carrier, trackingInfo.trackingNumber, trackingInfo.trackingUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
          >
            Track Package
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      )}

      {/* Cancelled notice */}
      {isCancelled && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm text-center">
          This order has been cancelled
        </div>
      )}
    </div>
  );
};

export default OrderStatusTracker;
