import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bitcoin, 
  Clock, 
  Copy, 
  ExternalLink, 
  Check, 
  User, 
  LogIn,
  ShoppingBag,
  CreditCard,
  Trash2,
  Plus,
  Minus,
  Shield,
  Truck,
  Lock,
  ArrowRight,
  ChevronRight,
  Ticket,
  X,
  Tag,
  Package,
  Zap,
  Gift,
  RefreshCw,
  MapPin,
  Calendar,
  BookOpen,
  AlertCircle,
  Smartphone
} from 'lucide-react';
import { useShippingRates } from '@/hooks/useShippingRates';
import { ShippingRate } from '@/services/shippingService';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCartStore } from '@/store/cartStore';
import { useCouponStore } from '@/store/couponStore';
import { useAuth } from '@/contexts/AuthContext';
import { useOxaPayCheckout } from '@/hooks/useOxaPayCheckout';
import { isOxaPayConfigured } from '@/config/oxapay';
import { ReviewPromotion } from '@/components/ReviewPromotion';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

type CheckoutStep = 'cart' | 'details' | 'payment';

const steps: { id: CheckoutStep; label: string; number: number }[] = [
  { id: 'cart', label: 'Review', number: 1 },
  { id: 'details', label: 'Details', number: 2 },
  { id: 'payment', label: 'Pay', number: 3 },
];

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart, removeItem, updateQuantity } = useCartStore();
  const { applyCoupon, incrementUse } = useCouponStore();
  const { user, isAuthenticated } = useAuth();
  
  // OxaPay checkout integration
  const { 
    invoice, 
    isCreating, 
    error: oxaPayError, 
    createAndOpenCheckout, 
    startPolling,
    reset: resetOxaPay 
  } = useOxaPayCheckout();
  const oxaPayConfigured = isOxaPayConfigured();
  
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('cart');
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [selectedShipping, setSelectedShipping] = useState<string>('');
  const [state, setState] = useState('');
  
  // Real-time shipping rates
  const { rates: liveRates, loading: ratesLoading, error: ratesError, fetchRates } = useShippingRates();
  
  // Fallback shipping options when no address entered
  const FREE_SHIPPING_THRESHOLD = 50;
  const fallbackShippingOptions = [
    { id: 'standard', name: 'Standard Shipping', price: 5.99, days: '5-7 business days', icon: Package },
    { id: 'express', name: 'Express Shipping', price: 12.99, days: '2-3 business days', icon: Truck },
    { id: 'overnight', name: 'Overnight Shipping', price: 24.99, days: '1 business day', icon: Zap },
  ];
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    country: '',
    postalCode: '',
    notes: '',
  });

  // Auto-detect country (simplified)
  useEffect(() => {
    if (!formData.country) {
      // Use timezone to guess country
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const countryGuess = timezone.includes('America') ? 'United States' : 
                          timezone.includes('Europe') ? 'Germany' : 
                          timezone.includes('Asia') ? 'Japan' : '';
      if (countryGuess) {
        setFormData(prev => ({ ...prev, country: countryGuess }));
      }
    }
  }, []);

  // Pre-fill form if user is logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData((prev) => ({
        ...prev,
        firstName: user.firstName || prev.firstName,
        lastName: user.lastName || prev.lastName,
        email: user.email || prev.email,
        address: user.address?.street || prev.address,
        city: user.address?.city || prev.city,
        country: user.address?.country || prev.country,
        postalCode: user.address?.zip || prev.postalCode,
      }));
    }
  }, [isAuthenticated, user]);

  const subtotal = totalPrice();
  const discount = appliedCoupon?.discount || 0;
  
  // Determine which shipping options to show (live rates or fallback)
  const hasLiveRates = liveRates.length > 0;
  const displayRates = hasLiveRates ? liveRates : [];
  
  // Calculate shipping cost - free for orders $50+
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  
  // Get selected rate from live rates or fallback
  const selectedLiveRate = liveRates.find(r => r.id === selectedShipping);
  const selectedFallbackOption = fallbackShippingOptions.find(s => s.id === selectedShipping);
  
  // Calculate shipping cost
  const getShippingCost = () => {
    if (selectedLiveRate) {
      // Check if this is the cheapest option (ground/standard) for free shipping
      const cheapestRate = [...liveRates].sort((a, b) => a.rate - b.rate)[0];
      if (qualifiesForFreeShipping && selectedLiveRate.id === cheapestRate?.id) {
        return 0;
      }
      return selectedLiveRate.rate;
    }
    if (selectedFallbackOption) {
      if (qualifiesForFreeShipping && selectedFallbackOption.id === 'standard') {
        return 0;
      }
      return selectedFallbackOption.price;
    }
    return 0;
  };
  
  const shippingCost = getShippingCost();
  const selectedShippingName = selectedLiveRate 
    ? `${selectedLiveRate.carrier} ${selectedLiveRate.service}`
    : selectedFallbackOption?.name || 'Shipping';
  const orderTotal = Math.max(0, subtotal - discount + shippingCost);
  
  // Fetch live rates when address changes
  const handleFetchRates = useCallback(async () => {
    if (formData.city && formData.postalCode && formData.country) {
      const rates = await fetchRates({
        name: `${formData.firstName} ${formData.lastName}`.trim() || 'Customer',
        street1: formData.address,
        city: formData.city,
        state: state,
        zip: formData.postalCode,
        country: formData.country === 'United States' ? 'US' : formData.country,
      }, items.reduce((acc, item) => acc + item.quantity * 8, 0)); // Estimate 8oz per item
      
      // Auto-select cheapest rate
      if (rates.length > 0) {
        setSelectedShipping(rates[0].id);
      }
    }
  }, [formData.city, formData.postalCode, formData.country, formData.address, formData.firstName, formData.lastName, state, fetchRates, items]);

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }
    
    const result = applyCoupon(couponCode, subtotal);
    
    if (result.error) {
      setCouponError(result.error);
      setAppliedCoupon(null);
    } else if (result.coupon) {
      setAppliedCoupon({ code: result.coupon.code, discount: result.discount });
      setCouponError('');
      setCouponCode('');
      toast.success(`Coupon applied! You save $${result.discount.toFixed(2)}`);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
    toast.success('Coupon removed');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBuyCrypto = () => {
    window.open(`https://www.moonpay.com/buy?currencyCode=USDC&baseCurrencyAmount=${orderTotal}`, '_blank');
  };

  const canProceedToDetails = items.length > 0;
  const canProceedToPayment = formData.email && formData.firstName && formData.address;

  const goToStep = (step: CheckoutStep) => {
    if (step === 'details' && !canProceedToDetails) return;
    if (step === 'payment' && !canProceedToPayment) {
      toast.error('Please fill in required fields');
      return;
    }
    setCurrentStep(step);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canProceedToPayment) {
      toast.error('Please fill in required fields');
      setCurrentStep('details');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Increment coupon usage if one was applied
    if (appliedCoupon) {
      const couponResult = applyCoupon(appliedCoupon.code, subtotal);
      if (couponResult.coupon) {
        incrementUse(couponResult.coupon.id);
      }
    }
    
    const orderId = crypto.randomUUID();
    toast.success('Order submitted! We will verify your payment.');
    clearCart();
    setAppliedCoupon(null);
    navigate(`/order-confirmation?orderId=${orderId}`);
  };

  if (items.length === 0 && currentStep === 'cart') {
    return (
      <Layout>
        <div className="container py-16 md:py-20">
          <div className="text-center max-w-md mx-auto">
            <ShoppingBag className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
            <h1 className="text-2xl font-semibold mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-6">Looks like you haven't added anything yet.</p>
            <Button asChild size="lg">
              <Link to="/products">
                Continue Shopping
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-6 md:py-10 max-w-4xl">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => goToStep(step.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-full transition-all",
                    currentStep === step.id 
                      ? "bg-primary text-primary-foreground" 
                      : steps.findIndex(s => s.id === currentStep) > index
                        ? "bg-primary/20 text-primary cursor-pointer hover:bg-primary/30"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  <span className="w-6 h-6 rounded-full bg-background/20 flex items-center justify-center text-sm font-medium">
                    {steps.findIndex(s => s.id === currentStep) > index ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      step.number
                    )}
                  </span>
                  <span className="text-sm font-medium hidden sm:inline">{step.label}</span>
                </button>
                {index < steps.length - 1 && (
                  <ChevronRight className="h-4 w-4 text-muted-foreground mx-1 sm:mx-2" />
                )}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {/* Step 1: Review Cart */}
            {currentStep === 'cart' && (
              <motion.div
                key="cart"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <h1 className="text-2xl font-semibold">Review Your Order</h1>
                
                {/* Review Promotion Banner */}
                <ReviewPromotion />
                
                {/* Cart Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={`${item.id}-${item.variant}`}
                      className="flex gap-4 p-4 rounded-xl bg-card border border-border/50"
                    >
                      <div className="w-20 h-20 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{item.name}</h3>
                        {item.variant && (
                          <p className="text-sm text-muted-foreground">{item.variant}</p>
                        )}
                        <p className="font-semibold mt-1">${item.price}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-md"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-md"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <span className="font-semibold">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Summary */}
                <div className="p-4 rounded-xl bg-card border border-border/50 space-y-4">
                  {/* Coupon Input */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-sm">
                      <Ticket className="h-4 w-4" />
                      Have a coupon?
                    </Label>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-green-600" />
                          <span className="font-mono font-medium text-green-600">{appliedCoupon.code}</span>
                          <span className="text-sm text-green-600">(-${appliedCoupon.discount.toFixed(2)})</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-green-600 hover:text-destructive hover:bg-destructive/10"
                          onClick={handleRemoveCoupon}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          value={couponCode}
                          onChange={(e) => {
                            setCouponCode(e.target.value.toUpperCase());
                            setCouponError('');
                          }}
                          placeholder="Enter code"
                          className="font-mono"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleApplyCoupon}
                        >
                          Apply
                        </Button>
                      </div>
                    )}
                    {couponError && (
                      <p className="text-sm text-destructive">{couponError}</p>
                    )}
                  </div>

                  {/* Shipping Options */}
                  <div className="space-y-3">
                    <Label className="flex items-center gap-2 text-sm">
                      <Truck className="h-4 w-4" />
                      Shipping Method
                    </Label>
                    
                    {/* Free shipping banner */}
                    {!qualifiesForFreeShipping && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 border border-primary/20 text-sm">
                        <Gift className="h-4 w-4 text-primary" />
                        <span>
                          Add <span className="font-semibold">${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)}</span> more for free standard shipping!
                        </span>
                      </div>
                    )}
                    
                    {qualifiesForFreeShipping && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/20 text-sm text-green-600">
                        <Check className="h-4 w-4" />
                        <span>You qualify for <span className="font-semibold">FREE</span> standard shipping!</span>
                      </div>
                    )}

                    {/* Show fallback options until address is entered */}
                    {!hasLiveRates && (
                      <RadioGroup
                        value={selectedShipping}
                        onValueChange={setSelectedShipping}
                        className="space-y-2"
                      >
                        {fallbackShippingOptions.map((option) => {
                          const isFree = qualifiesForFreeShipping && option.id === 'standard';
                          const Icon = option.icon;
                          return (
                            <label
                              key={option.id}
                              className={cn(
                                "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all",
                                selectedShipping === option.id
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <RadioGroupItem value={option.id} id={option.id} />
                                <Icon className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <p className="font-medium text-sm">{option.name}</p>
                                  <p className="text-xs text-muted-foreground">{option.days}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                {isFree ? (
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs line-through text-muted-foreground">${option.price.toFixed(2)}</span>
                                    <span className="font-semibold text-green-600">FREE</span>
                                  </div>
                                ) : (
                                  <span className="font-medium">${option.price.toFixed(2)}</span>
                                )}
                              </div>
                            </label>
                          );
                        })}
                      </RadioGroup>
                    )}

                    {/* Live rates from shipping service */}
                    {hasLiveRates && (
                      <RadioGroup
                        value={selectedShipping}
                        onValueChange={setSelectedShipping}
                        className="space-y-2"
                      >
                        {displayRates.map((rate, index) => {
                          const cheapestRate = displayRates[0];
                          const isFree = qualifiesForFreeShipping && rate.id === cheapestRate?.id;
                          return (
                            <label
                              key={rate.id}
                              className={cn(
                                "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all",
                                selectedShipping === rate.id
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <RadioGroupItem value={rate.id} id={rate.id} />
                                <div className="flex flex-col">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-muted">
                                      {rate.carrier}
                                    </span>
                                    <p className="font-medium text-sm">{rate.service}</p>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                    <Calendar className="h-3 w-3" />
                                    <span>Arrives {rate.deliveryDate}</span>
                                    <span className="text-muted-foreground/50">•</span>
                                    <span>{rate.deliveryDays} day{rate.deliveryDays !== 1 ? 's' : ''}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                {isFree ? (
                                  <div className="flex flex-col items-end">
                                    <span className="text-xs line-through text-muted-foreground">${rate.rate.toFixed(2)}</span>
                                    <span className="font-semibold text-green-600">FREE</span>
                                  </div>
                                ) : (
                                  <span className="font-semibold">${rate.rate.toFixed(2)}</span>
                                )}
                              </div>
                            </label>
                          );
                        })}
                      </RadioGroup>
                    )}

                    {ratesLoading && (
                      <div className="flex items-center justify-center gap-2 p-4 text-sm text-muted-foreground">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Fetching live rates...</span>
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground">
                      {hasLiveRates 
                        ? "Real-time rates based on your location" 
                        : "Enter your address for exact shipping rates"}
                    </p>
                  </div>

                  <div className="border-t border-border pt-4 space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    {appliedCoupon && (
                      <div className="flex justify-between items-center text-sm text-green-600">
                        <span>Discount ({appliedCoupon.code})</span>
                        <span>-${appliedCoupon.discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Shipping ({selectedShippingName})</span>
                      {shippingCost === 0 ? (
                        <span className="text-green-600 font-medium">FREE</span>
                      ) : (
                        <span>${shippingCost.toFixed(2)}</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-border">
                      <span className="font-medium">Total</span>
                      <span className="text-2xl font-bold">${orderTotal.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  {/* Trust Signals */}
                  <div className="flex flex-wrap items-center justify-center gap-4 py-3 border-t border-border text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Shield className="h-4 w-4 text-primary" />
                      Secure Checkout
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-primary" />
                      Worldwide Shipping
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Lock className="h-4 w-4 text-primary" />
                      Encrypted Payment
                    </span>
                  </div>
                </div>

                <Button 
                  type="button" 
                  size="lg" 
                  className="w-full"
                  onClick={() => setCurrentStep('details')}
                >
                  Continue to Details
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            )}

            {/* Step 2: Contact & Shipping Details */}
            {currentStep === 'details' && (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <h1 className="text-2xl font-semibold">Your Details</h1>

                {/* Guest checkout hint */}
                {!isAuthenticated && (
                  <div className="p-3 rounded-xl bg-muted/50 border border-border/50 flex items-center justify-between gap-4 flex-wrap">
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Guest checkout</span> – no account needed
                    </p>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/login" state={{ from: '/checkout' }}>
                        <LogIn className="h-4 w-4 mr-2" />
                        Sign in for faster checkout
                      </Link>
                    </Button>
                  </div>
                )}

                {isAuthenticated && (
                  <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    <span>Signed in as <strong>{user?.email}</strong></span>
                  </div>
                )}

                {/* Contact Info - Minimal required fields */}
                <div className="p-4 md:p-6 rounded-xl bg-card border border-border/50 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        name="firstName"
                        autoComplete="given-name"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="mt-1.5"
                        placeholder="John"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        autoComplete="family-name"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="Doe"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="mt-1.5"
                        placeholder="john@example.com"
                      />
                      <p className="text-xs text-muted-foreground mt-1">For order confirmation</p>
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="address">Shipping Address *</Label>
                      <Input
                        id="address"
                        name="address"
                        autoComplete="street-address"
                        value={formData.address}
                        onChange={handleInputChange}
                        required
                        className="mt-1.5"
                        placeholder="123 Main Street, Apt 4B"
                      />
                    </div>
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        name="city"
                        autoComplete="address-level2"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="New York"
                      />
                    </div>
                    <div>
                      <Label htmlFor="state">State/Province</Label>
                      <Input
                        id="state"
                        name="state"
                        autoComplete="address-level1"
                        value={state}
                        onChange={(e) => setState(e.target.value.toUpperCase().slice(0, 2))}
                        className="mt-1.5"
                        placeholder="NY"
                        maxLength={2}
                      />
                    </div>
                    <div>
                      <Label htmlFor="postalCode">Postal Code</Label>
                      <Input
                        id="postalCode"
                        name="postalCode"
                        autoComplete="postal-code"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="10001"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        name="country"
                        autoComplete="country-name"
                        value={formData.country}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="United States"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Auto-detected based on your location</p>
                    </div>
                  </div>

                  {/* Shipping Rates Section */}
                  <div className="pt-4 border-t border-border space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2 text-sm">
                        <Truck className="h-4 w-4" />
                        Shipping Options
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleFetchRates}
                        disabled={ratesLoading || !formData.city || !formData.postalCode}
                      >
                        {ratesLoading ? (
                          <>
                            <RefreshCw className="h-3 w-3 mr-1.5 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <MapPin className="h-3 w-3 mr-1.5" />
                            Get Rates
                          </>
                        )}
                      </Button>
                    </div>

                    {ratesError && (
                      <p className="text-sm text-destructive">{ratesError}</p>
                    )}

                    {hasLiveRates ? (
                      <RadioGroup
                        value={selectedShipping}
                        onValueChange={setSelectedShipping}
                        className="space-y-2"
                      >
                        {displayRates.map((rate) => {
                          const cheapestRate = displayRates[0];
                          const isFree = qualifiesForFreeShipping && rate.id === cheapestRate?.id;
                          return (
                            <label
                              key={rate.id}
                              className={cn(
                                "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all",
                                selectedShipping === rate.id
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <RadioGroupItem value={rate.id} id={`details-${rate.id}`} />
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-muted">
                                      {rate.carrier}
                                    </span>
                                    <p className="font-medium text-sm">{rate.service}</p>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                                    <Calendar className="h-3 w-3" />
                                    <span>Arrives {rate.deliveryDate}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                {isFree ? (
                                  <div className="flex flex-col items-end">
                                    <span className="text-xs line-through text-muted-foreground">${rate.rate.toFixed(2)}</span>
                                    <span className="font-semibold text-green-600">FREE</span>
                                  </div>
                                ) : (
                                  <span className="font-semibold">${rate.rate.toFixed(2)}</span>
                                )}
                              </div>
                            </label>
                          );
                        })}
                      </RadioGroup>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Enter your city and postal code, then click "Get Rates" to see real-time shipping options with delivery dates.
                      </p>
                    )}

                    {qualifiesForFreeShipping && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/20 text-sm text-green-600">
                        <Gift className="h-4 w-4" />
                        <span>You qualify for <span className="font-semibold">FREE</span> shipping on the most economical option!</span>
                      </div>
                    )}
                  </div>

                  {/* Optional Notes - Hidden in accordion */}
                  <Accordion type="single" collapsible>
                    <AccordionItem value="notes" className="border-none">
                      <AccordionTrigger className="text-sm text-muted-foreground hover:no-underline py-2">
                        Add delivery instructions (optional)
                      </AccordionTrigger>
                      <AccordionContent>
                        <Textarea
                          id="notes"
                          name="notes"
                          value={formData.notes}
                          onChange={handleInputChange}
                          placeholder="Leave at door, ring bell twice, etc..."
                          rows={2}
                        />
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>

                <div className="flex gap-3">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setCurrentStep('cart')}
                  >
                    Back
                  </Button>
                  <Button 
                    type="button" 
                    size="lg" 
                    className="flex-1"
                    onClick={() => goToStep('payment')}
                  >
                    Continue to Payment
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Payment */}
            {currentStep === 'payment' && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <h1 className="text-2xl font-semibold">Complete Payment</h1>

                {/* Order Summary Mini */}
                <div className="p-4 rounded-xl bg-muted/30 border border-border/50 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{items.length} items</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between items-center text-sm text-green-600">
                      <span>Discount</span>
                      <span>-${appliedCoupon.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{selectedShippingName}</span>
                    {shippingCost === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      <span>${shippingCost.toFixed(2)}</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-border">
                    <span className="text-sm text-muted-foreground">{formData.email}</span>
                    <span className="text-2xl font-bold">${orderTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment Options */}
                <div className="p-4 md:p-6 rounded-xl bg-card border border-border/50 space-y-4">
                  {!oxaPayConfigured ? (
                    <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-center">
                      <AlertCircle className="h-8 w-8 text-amber-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                        Payment system is being configured
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Please contact support or try again later
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">
                        Pay <span className="font-semibold text-foreground">${orderTotal.toFixed(2)}</span> in crypto to complete your order
                      </p>

                      {oxaPayError && (
                        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                          {oxaPayError}
                        </div>
                      )}

                      {invoice ? (
                        <div className="p-4 rounded-xl border border-primary/50 bg-primary/5">
                          <div className="flex items-center gap-2 mb-3">
                            <Bitcoin className="h-5 w-5 text-warning" />
                            <span className="font-medium">Invoice Created</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            A payment window should have opened. Complete your payment there.
                          </p>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(invoice.paymentUrl, '_blank')}
                            >
                              Open Payment Page
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={resetOxaPay}
                            >
                              Create New Invoice
                            </Button>
                          </div>
                          <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>Status: {invoice.status || 'waiting'}</span>
                          </div>
                          
                          {/* Guardarian link for buying crypto */}
                          <div className="mt-4 pt-3 border-t border-border/50">
                            <a
                              href="https://guardarian.com/blog/how-to-buy-crypto-with-a-credit-card"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                            >
                              <CreditCard className="h-4 w-4" />
                              Need to buy crypto with a card?
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="grid sm:grid-cols-2 gap-4">
                            {/* Bitcoin / Crypto via OxaPay */}
                            <div className="p-4 rounded-xl border border-border bg-muted/30 hover:border-primary/50 transition-colors">
                              <div className="flex items-center gap-2 mb-3">
                                <Bitcoin className="h-5 w-5 text-warning" />
                                <span className="font-medium text-sm">Bitcoin / Crypto</span>
                              </div>
                              <p className="text-xs text-muted-foreground mb-3">
                                Pay with BTC, ETH, LTC, USDT, or more
                              </p>
                              <Button
                                type="button"
                                size="sm"
                                className="w-full"
                                disabled={isCreating}
                                onClick={async () => {
                                  const orderId = crypto.randomUUID();
                                  const inv = await createAndOpenCheckout({
                                    amount: orderTotal,
                                    orderId,
                                    email: formData.email,
                                    description: `Order ${items.length} items`,
                                    returnUrl: `${window.location.origin}/order-confirmation?orderId=${orderId}`,
                                  });
                                  if (inv) {
                                    startPolling(inv.trackId, (status) => {
                                      if (status === 'paid') {
                                        if (appliedCoupon) {
                                          const couponResult = applyCoupon(appliedCoupon.code, subtotal);
                                          if (couponResult.coupon) incrementUse(couponResult.coupon.id);
                                        }
                                        clearCart();
                                        navigate(`/order-confirmation?orderId=${orderId}`);
                                      }
                                    });
                                  }
                                }}
                              >
                                {isCreating ? 'Creating Invoice...' : 'Pay with Crypto'}
                              </Button>
                            </div>

                            {/* Card via MoonPay */}
                            <div className="p-4 rounded-xl border border-border bg-muted/30 hover:border-primary/50 transition-colors">
                              <div className="flex items-center gap-2 mb-3">
                                <CreditCard className="h-5 w-5 text-primary" />
                                <span className="font-medium text-sm">Buy Crypto with Card</span>
                              </div>
                              <p className="text-xs text-muted-foreground mb-3">
                                New to crypto? Buy with your credit card
                              </p>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={handleBuyCrypto}
                              >
                                Buy with Card
                                <ExternalLink className="h-3 w-3 ml-1" />
                              </Button>
                            </div>
                          </div>

                          {/* Coming Soon Payment Options */}
                          <div className="border-t border-border pt-4">
                            <p className="text-xs text-muted-foreground mb-3 font-medium">Coming Soon</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {/* Credit/Debit Cards */}
                              <div className="p-3 rounded-lg border border-dashed border-border/60 bg-muted/20 opacity-60">
                                <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
                                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-xs font-medium text-muted-foreground">Credit/Debit</span>
                                </div>
                                <p className="text-[10px] text-muted-foreground/70 text-center sm:text-left">Direct card payments</p>
                              </div>
                              
                              {/* Apple Pay */}
                              <div className="p-3 rounded-lg border border-dashed border-border/60 bg-muted/20 opacity-60">
                                <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
                                  <Smartphone className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-xs font-medium text-muted-foreground">Apple Pay</span>
                                </div>
                                <p className="text-[10px] text-muted-foreground/70 text-center sm:text-left">Quick mobile checkout</p>
                              </div>
                              
                              {/* Subscription + Points */}
                              <div className="p-3 rounded-lg border border-dashed border-border/60 bg-muted/20 opacity-60">
                                <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
                                  <RefreshCw className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-xs font-medium text-muted-foreground">Subscribe & Save</span>
                                </div>
                                <p className="text-[10px] text-muted-foreground/70 text-center sm:text-left">Weekly/monthly + earn points</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Trust Signals */}
                <div className="flex flex-wrap items-center justify-center gap-4 py-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-primary" />
                    256-bit Encryption
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Lock className="h-4 w-4 text-primary" />
                    Secure Transaction
                  </span>
                </div>

                {/* Crypto Beginner's Guide Link */}
                <div className="p-4 rounded-xl bg-muted/30 border border-border/50 text-center">
                  <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground">
                    <Link to="/crypto-beginner-guide">
                      <BookOpen className="h-4 w-4 mr-2" />
                      New to crypto? Read our Beginner's Guide
                    </Link>
                  </Button>
                </div>

                <div className="flex gap-3">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setCurrentStep('details')}
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    size="lg" 
                    className="flex-1"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>Processing...</>
                    ) : (
                      <>
                        Complete Order
                        <Check className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  We'll verify your payment and send confirmation to {formData.email}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </Layout>
  );
};

export default Checkout;