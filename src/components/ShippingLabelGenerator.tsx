// Admin Shipping Label Generator Component
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Truck, Download, Loader2, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useEasyPost, type EasyPostAddress, type EasyPostParcel, type EasyPostRate, type EasyPostLabel } from '@/services/easypostService';
import { isEasyPostConfigured } from '@/config/api';

interface ShippingLabelGeneratorProps {
  orderId: string;
  toAddress: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  items: Array<{ name: string; quantity: number; weight?: number }>;
  onLabelGenerated?: (label: EasyPostLabel) => void;
}

// Default from address (configure for your business)
const DEFAULT_FROM_ADDRESS: EasyPostAddress = {
  name: 'ATELIER Store',
  company: 'ATELIER',
  street1: '123 Commerce St',
  city: 'San Francisco',
  state: 'CA',
  zip: '94102',
  country: 'US',
  phone: '555-123-4567',
};

export function ShippingLabelGenerator({ orderId, toAddress, items, onLabelGenerated }: ShippingLabelGeneratorProps) {
  const { createShipment, buyLabel, isConfigured } = useEasyPost();
  
  const [step, setStep] = useState<'parcel' | 'rates' | 'confirm'>('parcel');
  const [loading, setLoading] = useState(false);
  const [rates, setRates] = useState<EasyPostRate[]>([]);
  const [selectedRate, setSelectedRate] = useState<EasyPostRate | null>(null);
  const [shipmentId, setShipmentId] = useState<string | null>(null);
  const [generatedLabel, setGeneratedLabel] = useState<EasyPostLabel | null>(null);
  
  // Parcel dimensions
  const [parcel, setParcel] = useState<EasyPostParcel>({
    length: 10,
    width: 8,
    height: 4,
    weight: items.reduce((sum, item) => sum + (item.weight || 8) * item.quantity, 0), // Default 8oz per item
  });

  const handleGetRates = async () => {
    setLoading(true);
    try {
      const easyPostTo: EasyPostAddress = {
        name: toAddress.name,
        street1: toAddress.street,
        city: toAddress.city,
        state: toAddress.state,
        zip: toAddress.zip,
        country: toAddress.country || 'US',
      };

      const shipment = await createShipment(easyPostTo, DEFAULT_FROM_ADDRESS, parcel);
      setShipmentId(shipment.id);
      setRates(shipment.rates.sort((a, b) => parseFloat(a.rate) - parseFloat(b.rate)));
      setStep('rates');
      toast.success('Shipping rates retrieved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to get rates');
    } finally {
      setLoading(false);
    }
  };

  const handleBuyLabel = async () => {
    if (!shipmentId || !selectedRate) return;
    
    setLoading(true);
    try {
      const label = await buyLabel(shipmentId, selectedRate.id);
      setGeneratedLabel(label);
      setStep('confirm');
      toast.success('Shipping label generated!');
      onLabelGenerated?.(label);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate label');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              Generate Shipping Label
            </CardTitle>
            <CardDescription>
              Order #{orderId} • {!isConfigured && <Badge variant="outline" className="ml-2">Demo Mode</Badge>}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Step 1: Parcel Details */}
        {step === 'parcel' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <h4 className="font-medium mb-2">Ship To:</h4>
                <p className="text-sm text-muted-foreground">
                  {toAddress.name}<br />
                  {toAddress.street}<br />
                  {toAddress.city}, {toAddress.state} {toAddress.zip}
                </p>
              </div>
              
              <Separator className="col-span-2" />
              
              <div>
                <Label>Length (in)</Label>
                <Input
                  type="number"
                  value={parcel.length}
                  onChange={(e) => setParcel({ ...parcel, length: Number(e.target.value) })}
                  min={1}
                />
              </div>
              <div>
                <Label>Width (in)</Label>
                <Input
                  type="number"
                  value={parcel.width}
                  onChange={(e) => setParcel({ ...parcel, width: Number(e.target.value) })}
                  min={1}
                />
              </div>
              <div>
                <Label>Height (in)</Label>
                <Input
                  type="number"
                  value={parcel.height}
                  onChange={(e) => setParcel({ ...parcel, height: Number(e.target.value) })}
                  min={1}
                />
              </div>
              <div>
                <Label>Weight (oz)</Label>
                <Input
                  type="number"
                  value={parcel.weight}
                  onChange={(e) => setParcel({ ...parcel, weight: Number(e.target.value) })}
                  min={1}
                />
              </div>
            </div>

            <div className="bg-muted/50 p-3 rounded-lg">
              <h5 className="text-sm font-medium mb-2 flex items-center gap-2">
                <Package className="h-4 w-4" />
                Items in Shipment
              </h5>
              <ul className="text-sm text-muted-foreground space-y-1">
                {items.map((item, i) => (
                  <li key={i}>
                    {item.quantity}x {item.name} {item.weight && <span className="text-xs">({item.weight}oz each)</span>}
                  </li>
                ))}
              </ul>
            </div>

            <Button onClick={handleGetRates} disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Truck className="h-4 w-4 mr-2" />}
              Get Shipping Rates
            </Button>
          </motion.div>
        )}

        {/* Step 2: Select Rate */}
        {step === 'rates' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              {rates.map((rate) => (
                <div
                  key={rate.id}
                  onClick={() => setSelectedRate(rate)}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedRate?.id === rate.id
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{rate.carrier} {rate.service}</p>
                      <p className="text-sm text-muted-foreground">
                        {rate.deliveryDays ? `${rate.deliveryDays} business days` : 'Estimated delivery varies'}
                        {rate.deliveryDateGuaranteed && (
                          <Badge variant="secondary" className="ml-2 text-xs">Guaranteed</Badge>
                        )}
                      </p>
                    </div>
                    <p className="text-lg font-bold">${rate.rate}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('parcel')} className="flex-1">
                Back
              </Button>
              <Button onClick={handleBuyLabel} disabled={!selectedRate || loading} className="flex-1">
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Purchase Label (${selectedRate?.rate || '0.00'})
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Label Generated */}
        {step === 'confirm' && generatedLabel && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4 text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            
            <div>
              <h3 className="text-lg font-semibold">Label Generated!</h3>
              <p className="text-muted-foreground">
                {generatedLabel.carrier} {generatedLabel.service} • ${generatedLabel.rate}
              </p>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Tracking Number</span>
                <span className="font-mono text-sm">{generatedLabel.trackingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Label ID</span>
                <span className="font-mono text-sm">{generatedLabel.id}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => window.open(generatedLabel.labelPdfUrl, '_blank')}
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => window.open(generatedLabel.publicTrackingUrl, '_blank')}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Track Package
              </Button>
            </div>

            {!isConfigured && (
              <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <p>Demo mode: Set VITE_EASYPOST_API_KEY for real labels</p>
              </div>
            )}
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
