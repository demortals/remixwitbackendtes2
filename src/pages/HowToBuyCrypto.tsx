import { motion } from 'framer-motion';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, MapPin, Users, Shield, Zap, ExternalLink, Search, Smartphone, Wallet } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';

const HowToBuyCrypto = () => {
  const [locationSearch, setLocationSearch] = useState('');

  const normalizedLocation = locationSearch
    .trim()
    .slice(0, 80)
    .replace(/[^a-zA-Z0-9\s,.-]/g, '');

  const coinAtmRadarUrl = normalizedLocation
    ? `https://coinatmradar.com/bitcoin-atm-near-me/?address=${encodeURIComponent(normalizedLocation)}`
    : 'https://coinatmradar.com/bitcoin-atm-near-me/';

  const googleMapsUrl = normalizedLocation
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`bitcoin atm near ${normalizedLocation}`)}`
    : 'https://www.google.com/maps/search/?api=1&query=bitcoin%20atm';

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      (document.getElementById('atm-search-primary-link') as HTMLAnchorElement | null)?.click();
    }
  };

  return (
    <Layout>
      <div className="container py-12 md:py-20 max-w-5xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            Quick & Secure Methods
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight mb-6">
            Easy Ways to Get Crypto
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Don't have crypto? Here's how to buy it securely and quickly.
          </p>
        </motion.div>

        {/* Trust Signals */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap justify-center gap-6 mb-16"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4 text-primary" />
            <span>Secure & Private Methods</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Zap className="w-4 h-4 text-primary" />
            <span>Instant Purchases Available</span>
          </div>
        </motion.div>

        <div className="space-y-8">
          {/* Section 1: Instant Buy with Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <CreditCard className="w-5 h-5 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Instant Buy with Card or Apple Pay</CardTitle>
                </div>
                <CardDescription className="text-base">
                  Buy USDC/BTC directly here – no account needed. Fast, secure, and supports most payment methods.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative rounded-xl overflow-hidden bg-muted/30 border border-border/50 p-6 md:p-8">
                  <div className="flex flex-col items-center text-center max-w-md mx-auto">
                    <CreditCard className="w-10 h-10 md:w-12 md:h-12 text-primary/50 mb-4" />
                    <h3 className="text-base md:text-lg font-medium mb-2">Buy Crypto Instantly</h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      Purchase Bitcoin, USDC, and other cryptocurrencies with your credit card, debit card, or Apple Pay.
                    </p>
                    <div className="flex flex-col gap-3 w-full max-w-sm">
                      <Button asChild className="w-full">
                        <a
                          href="https://www.moonpay.com/buy"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <CreditCard className="w-4 h-4 mr-2" />
                          Buy with MoonPay
                          <ExternalLink className="w-3 h-3 ml-2" />
                        </a>
                      </Button>
                      <Button variant="outline" asChild className="w-full">
                        <a
                          href="https://www.coinbase.com/buy-bitcoin"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Buy on Coinbase
                          <ExternalLink className="w-3 h-3 ml-2" />
                        </a>
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-4">
                      Opens in a new tab. Standard fees apply. Available in most countries.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 2: Bitcoin ATM Map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Find a Bitcoin ATM Near You</CardTitle>
                </div>
                <CardDescription className="text-base">
                  Use cash to buy Bitcoin at thousands of ATMs worldwide. Search your location below.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative rounded-xl overflow-hidden bg-muted/30 border border-border/50 p-6 md:p-8">
                  <div className="flex flex-col items-center text-center max-w-md mx-auto">
                    <MapPin className="w-10 h-10 md:w-12 md:h-12 text-primary/50 mb-4" />
                    <h3 className="text-base md:text-lg font-medium mb-2">Search Bitcoin ATMs by Location</h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      Enter your zip code or city to find Bitcoin ATMs near you. Over 38,000+ ATMs worldwide.
                    </p>
                    <div className="flex flex-col w-full max-w-sm gap-3 mb-4">
                      <Input
                        type="text"
                        placeholder="Enter zip code or city..."
                        value={locationSearch}
                        onChange={(e) => setLocationSearch(e.target.value)}
                        onKeyDown={handleKeyPress}
                        className="w-full"
                      />
                      <Button asChild className="w-full">
                        <a
                          id="atm-search-primary-link"
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center"
                        >
                          <Search className="w-4 h-4 mr-2" />
                          Search
                        </a>
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        Uses Google Maps in a new tab (works even if some ATM directories are blocked).
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                  <p className="text-xs text-muted-foreground text-center sm:text-left">
                    Map powered by Coin ATM Radar. Available in most countries.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 3: Cash App */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Smartphone className="w-5 h-5 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Buy & Send Bitcoin with Cash App</CardTitle>
                </div>
                <CardDescription className="text-base">
                  Use Cash App to buy Bitcoin instantly and send it directly to any wallet. Available in the US and UK.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative rounded-xl overflow-hidden bg-muted/30 border border-border/50 p-6 md:p-8">
                  <div className="flex flex-col items-center text-center max-w-md mx-auto">
                    <Smartphone className="w-10 h-10 md:w-12 md:h-12 text-primary/50 mb-4" />
                    <h3 className="text-base md:text-lg font-medium mb-2">Simple Mobile Bitcoin</h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      Buy Bitcoin with your debit card or bank account, then send it to any Bitcoin address in minutes.
                    </p>
                    <Button asChild className="w-full max-w-sm">
                      <a
                        href="https://cash.app/bitcoin"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Smartphone className="w-4 h-4 mr-2" />
                        Get Cash App
                        <ExternalLink className="w-3 h-3 ml-2" />
                      </a>
                    </Button>
                    <p className="text-xs text-muted-foreground mt-4">
                      Available on iOS and Android. Requires identity verification.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 4: Venmo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Wallet className="w-5 h-5 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Buy & Send Bitcoin with Venmo</CardTitle>
                </div>
                <CardDescription className="text-base">
                  Use your Venmo balance to buy Bitcoin and send it to any wallet. Available in the US.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative rounded-xl overflow-hidden bg-muted/30 border border-border/50 p-6 md:p-8">
                  <div className="flex flex-col items-center text-center max-w-md mx-auto">
                    <Wallet className="w-10 h-10 md:w-12 md:h-12 text-primary/50 mb-4" />
                    <h3 className="text-base md:text-lg font-medium mb-2">Venmo Crypto</h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      Buy Bitcoin with your Venmo balance, bank account, or debit card and transfer to external wallets.
                    </p>
                    <Button asChild className="w-full max-w-sm">
                      <a
                        href="https://venmo.com/about/crypto/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Wallet className="w-4 h-4 mr-2" />
                        Learn About Venmo Crypto
                        <ExternalLink className="w-3 h-3 ml-2" />
                      </a>
                    </Button>
                    <p className="text-xs text-muted-foreground mt-4">
                      Available on iOS and Android. US only. Requires identity verification.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 5: Peer-to-Peer Options */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Peer-to-Peer Options</CardTitle>
                </div>
                <CardDescription className="text-base">
                  Buy from others directly for more privacy – no KYC in many cases. Trade securely with escrow protection.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full h-auto py-4 md:py-6 flex-col gap-2"
                    asChild
                  >
                    <a
                      href="https://hodlhodl.com"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="font-semibold">Trade P2P on HodlHodl</span>
                      <span className="text-xs text-muted-foreground">Non-custodial • Global • No KYC</span>
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full h-auto py-4 md:py-6 flex-col gap-2"
                    asChild
                  >
                    <a
                      href="https://bisq.network"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="font-semibold">Bisq Network</span>
                      <span className="text-xs text-muted-foreground">Decentralized • Open Source</span>
                    </a>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-4 text-center">
                  Always verify seller reputation and use escrow services for safe trading.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Beginner Guide CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 md:mt-12 p-4 md:p-6 rounded-xl border border-border/50 bg-gradient-to-br from-primary/5 to-card/50 backdrop-blur-sm text-center"
        >
          <p className="text-sm md:text-base text-muted-foreground mb-4">
            Need more detailed instructions? Check out our step-by-step beginner's guide.
          </p>
          <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
            <a href="/crypto-beginner-guide">
              View Beginner's Guide
              <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-center"
        >
          <p className="text-muted-foreground mb-4">
            Already have crypto? Head to checkout and pay instantly.
          </p>
          <Button asChild size="lg">
            <a href="/products">Browse Products</a>
          </Button>
        </motion.div>
      </div>
    </Layout>
  );
};

export default HowToBuyCrypto;
