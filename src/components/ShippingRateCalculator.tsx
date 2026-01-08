import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Truck, Clock, DollarSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  getShippingRates, 
  ShippingRate, 
  Address, 
  Parcel 
} from '@/services/shippingService';

interface ShippingRateCalculatorProps {
  onRateSelect?: (rate: ShippingRate) => void;
  defaultFromAddress?: Partial<Address>;
  adminMode?: boolean; // Only allow rate selection in admin mode
}

export const ShippingRateCalculator = ({ 
  onRateSelect,
  defaultFromAddress,
  adminMode = false
}: ShippingRateCalculatorProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [rates, setRates] = useState<ShippingRate[]>([]);
  const [selectedRate, setSelectedRate] = useState<ShippingRate | null>(null);
  
  const [fromAddress, setFromAddress] = useState<Address>({
    name: defaultFromAddress?.name || 'Hemp Store',
    street1: defaultFromAddress?.street1 || '123 Hemp Way',
    city: defaultFromAddress?.city || 'Denver',
    state: defaultFromAddress?.state || 'CO',
    zip: defaultFromAddress?.zip || '80202',
    country: defaultFromAddress?.country || 'US',
  });
  
  const [toAddress, setToAddress] = useState<Address>({
    name: '',
    street1: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
  });
  
  const [parcel, setParcel] = useState<Parcel>({
    weight: 16, // 1 lb
    length: 10,
    width: 8,
    height: 4,
  });

  const handleCalculateRates = async () => {
    if (!toAddress.street1 || !toAddress.city || !toAddress.state || !toAddress.zip) {
      toast({
        title: "Missing Information",
        description: "Please fill in the destination address",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setRates([]);
    setSelectedRate(null);

    try {
      const shippingRates = await getShippingRates(fromAddress, toAddress, parcel);
      setRates(shippingRates);
      toast({
        title: "Rates Retrieved",
        description: `Found ${shippingRates.length} shipping options`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to calculate shipping rates",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRate = (rate: ShippingRate) => {
    setSelectedRate(rate);
    onRateSelect?.(rate);
  };

  const getCarrierColor = (carrier: string) => {
    switch (carrier) {
      case 'USPS': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'UPS': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'FedEx': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Destination Address */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Truck className="h-5 w-5 text-primary" />
            Ship To
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Recipient Name</Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={toAddress.name}
                onChange={(e) => setToAddress({ ...toAddress, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="street">Street Address</Label>
              <Input
                id="street"
                placeholder="123 Main St"
                value={toAddress.street1}
                onChange={(e) => setToAddress({ ...toAddress, street1: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                placeholder="Los Angeles"
                value={toAddress.city}
                onChange={(e) => setToAddress({ ...toAddress, city: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  placeholder="CA"
                  maxLength={2}
                  value={toAddress.state}
                  onChange={(e) => setToAddress({ ...toAddress, state: e.target.value.toUpperCase() })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zip">ZIP Code</Label>
                <Input
                  id="zip"
                  placeholder="90001"
                  value={toAddress.zip}
                  onChange={(e) => setToAddress({ ...toAddress, zip: e.target.value })}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Package Details */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Package Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weight">Weight (oz)</Label>
              <Input
                id="weight"
                type="number"
                min={1}
                value={parcel.weight}
                onChange={(e) => setParcel({ ...parcel, weight: parseInt(e.target.value) || 1 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="length">Length (in)</Label>
              <Input
                id="length"
                type="number"
                min={1}
                value={parcel.length}
                onChange={(e) => setParcel({ ...parcel, length: parseInt(e.target.value) || 1 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="width">Width (in)</Label>
              <Input
                id="width"
                type="number"
                min={1}
                value={parcel.width}
                onChange={(e) => setParcel({ ...parcel, width: parseInt(e.target.value) || 1 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="height">Height (in)</Label>
              <Input
                id="height"
                type="number"
                min={1}
                value={parcel.height}
                onChange={(e) => setParcel({ ...parcel, height: parseInt(e.target.value) || 1 })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calculate Button */}
      <Button 
        onClick={handleCalculateRates} 
        disabled={isLoading}
        className="w-full"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Calculating Rates...
          </>
        ) : (
          <>
            <DollarSign className="mr-2 h-4 w-4" />
            Get Shipping Rates
          </>
        )}
      </Button>

      {/* Shipping Rates Results */}
      <AnimatePresence>
        {rates.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-3"
          >
            <h3 className="text-lg font-semibold text-foreground">Available Shipping Options</h3>
            <div className="grid gap-3">
              {rates.map((rate, index) => (
                <motion.div
                  key={rate.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className={`transition-all ${
                      adminMode ? 'cursor-pointer hover:border-primary/50' : ''
                    } ${
                      selectedRate?.id === rate.id 
                        ? 'border-primary bg-primary/5' 
                        : 'bg-card/50 border-border/50'
                    }`}
                    onClick={() => adminMode && handleSelectRate(rate)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge className={getCarrierColor(rate.carrier)}>
                            {rate.carrier}
                          </Badge>
                          <div>
                            <p className="font-medium text-foreground">{rate.service}</p>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Delivery by {rate.deliveryDate} ({rate.deliveryDays} day{rate.deliveryDays > 1 ? 's' : ''})
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-primary">
                            ${rate.rate.toFixed(2)}
                          </p>
                          {index === 0 && (
                            <Badge variant="secondary" className="text-xs">
                              Best Value
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
