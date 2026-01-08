import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Truck, Tag, ExternalLink, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEasyPost, type EasyPostAddress, type EasyPostParcel, type EasyPostRate, type EasyPostLabel } from '@/services/easypostService';
import { toast } from 'sonner';

interface OrderAddress {
  name: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  email?: string;
  phone?: string;
}

interface AdminShippingPanelProps {
  orderId: string;
  customerAddress: OrderAddress;
  items: Array<{ name: string; quantity: number; weight?: number }>;
  onShipped?: (trackingNumber: string, carrier: string, trackingUrl: string, labelUrl: string) => void;
}

// Default business address (configure for real use)
const DEFAULT_FROM_ADDRESS: EasyPostAddress = {
  name: 'Your Store Name',
  company: 'Your Company',
  street1: '123 Business Street',
  city: 'San Francisco',
  state: 'CA',
  zip: '94102',
  country: 'US',
  phone: '555-123-4567',
};

export const AdminShippingPanel = ({ 
  orderId, 
  customerAddress, 
  items,
  onShipped 
}: AdminShippingPanelProps) => {
  const [expanded, setExpanded] = useState(false);
  const [step, setStep] = useState<'parcel' | 'rates' | 'label'>('parcel');
  const [loading, setLoading] = useState(false);
  
  // Calculate total weight safely
  const totalWeight = items?.reduce((sum, item) => sum + (item.weight || 8) * item.quantity, 0) || 16;
  
  // Parcel details
  const [parcel, setParcel] = useState<EasyPostParcel>({
    length: 10,
    width: 8,
    height: 4,
    weight: totalWeight,
  });
  
  // Don't render if no customer address
  if (!customerAddress) {
    return null;
  }
  
  // Shipping state
  const [rates, setRates] = useState<EasyPostRate[]>([]);
  const [selectedRate, setSelectedRate] = useState<EasyPostRate | null>(null);
  const [shipmentId, setShipmentId] = useState<string>('');
  const [label, setLabel] = useState<EasyPostLabel | null>(null);
  
  const { createShipment, buyLabel, isConfigured } = useEasyPost();

  const handleGetRates = async () => {
    setLoading(true);
    try {
      const toAddress: EasyPostAddress = {
        name: customerAddress.name,
        street1: customerAddress.street1,
        street2: customerAddress.street2,
        city: customerAddress.city,
        state: customerAddress.state,
        zip: customerAddress.zip,
        country: customerAddress.country || 'US',
        email: customerAddress.email,
        phone: customerAddress.phone,
      };

      const shipment = await createShipment(toAddress, DEFAULT_FROM_ADDRESS, parcel);
      setShipmentId(shipment.id);
      setRates(shipment.rates);
      setStep('rates');
      toast.success(`Found ${shipment.rates.length} shipping rates`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to get rates');
    } finally {
      setLoading(false);
    }
  };

  const handleBuyLabel = async () => {
    if (!selectedRate || !shipmentId) return;
    
    setLoading(true);
    try {
      const generatedLabel = await buyLabel(shipmentId, selectedRate.id);
      setLabel(generatedLabel);
      setStep('label');
      toast.success('Shipping label generated!');
      
      onShipped?.(
        generatedLabel.trackingCode,
        generatedLabel.carrier,
        generatedLabel.publicTrackingUrl,
        generatedLabel.labelPdfUrl
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate label');
    } finally {
      setLoading(false);
    }
  };

  const resetPanel = () => {
    setStep('parcel');
    setRates([]);
    setSelectedRate(null);
    setShipmentId('');
    setLabel(null);
  };

  return (
    <Card className="border-primary/20">
      <CardHeader 
        className="cursor-pointer py-3"
        onClick={() => setExpanded(!expanded)}
      >
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            <span>Shipping</span>
            {label && (
              <Badge variant="secondary" className="ml-2">
                Label Generated
              </Badge>
            )}
          </div>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </CardTitle>
      </CardHeader>
      
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CardContent className="pt-0 space-y-4">
              {!isConfigured && (
                <div className="text-xs text-muted-foreground p-2 bg-muted rounded">
                  Demo mode: EasyPost not configured. Using mock data.
                </div>
              )}

              {/* Step 1: Parcel Details */}
              {step === 'parcel' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <Label className="text-xs">Length (in)</Label>
                      <Input
                        type="number"
                        value={parcel.length}
                        onChange={(e) => setParcel(p => ({ ...p, length: parseFloat(e.target.value) || 0 }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Width (in)</Label>
                      <Input
                        type="number"
                        value={parcel.width}
                        onChange={(e) => setParcel(p => ({ ...p, width: parseFloat(e.target.value) || 0 }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Height (in)</Label>
                      <Input
                        type="number"
                        value={parcel.height}
                        onChange={(e) => setParcel(p => ({ ...p, height: parseFloat(e.target.value) || 0 }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Weight (oz)</Label>
                      <Input
                        type="number"
                        value={parcel.weight}
                        onChange={(e) => setParcel(p => ({ ...p, weight: parseFloat(e.target.value) || 0 }))}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground">
                    Ship to: {customerAddress.name}, {customerAddress.city}, {customerAddress.state}
                  </div>
                  
                  <Button 
                    onClick={handleGetRates} 
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? 'Getting rates...' : 'Get Shipping Rates'}
                  </Button>
                </div>
              )}

              {/* Step 2: Select Rate */}
              {step === 'rates' && (
                <div className="space-y-4">
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {rates.map((rate) => (
                      <div
                        key={rate.id}
                        onClick={() => setSelectedRate(rate)}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedRate?.id === rate.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{rate.carrier} - {rate.service}</p>
                            <p className="text-xs text-muted-foreground">
                              {rate.deliveryDays ? `${rate.deliveryDays} days` : 'Delivery time varies'}
                            </p>
                          </div>
                          <p className="font-semibold">${rate.rate}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={resetPanel} className="flex-1">
                      Back
                    </Button>
                    <Button 
                      onClick={handleBuyLabel} 
                      disabled={!selectedRate || loading}
                      className="flex-1"
                    >
                      {loading ? 'Generating...' : `Buy Label ($${selectedRate?.rate || '0'})`}
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 3: Label Generated */}
              {step === 'label' && label && (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 space-y-3">
                    <div className="flex items-center gap-2 text-green-600">
                      <Tag className="h-4 w-4" />
                      <span className="font-medium">Label Ready!</span>
                    </div>
                    
                    <div className="space-y-1 text-sm">
                      <p><span className="text-muted-foreground">Carrier:</span> {label.carrier} {label.service}</p>
                      <p><span className="text-muted-foreground">Tracking:</span> {label.trackingCode}</p>
                      <p><span className="text-muted-foreground">Cost:</span> ${label.rate}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1 gap-2"
                      onClick={() => window.open(label.labelPdfUrl, '_blank')}
                    >
                      <Download className="h-4 w-4" />
                      Download Label
                    </Button>
                    <Button 
                      variant="outline"
                      className="flex-1 gap-2"
                      onClick={() => window.open(label.publicTrackingUrl, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                      Track
                    </Button>
                  </div>
                  
                  <Button variant="ghost" onClick={resetPanel} className="w-full text-sm">
                    Generate Another Label
                  </Button>
                </div>
              )}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

export default AdminShippingPanel;
