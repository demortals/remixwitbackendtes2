import { motion } from 'framer-motion';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { 
  CreditCard, 
  MapPin, 
  Users, 
  ShoppingCart, 
  Lightbulb, 
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Smartphone,
  Wallet,
  Shield,
  Star,
  Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
const CryptoBeginnerGuide = () => {
  return (
    <Layout>
      <div className="container py-12 md:py-20 max-w-4xl">
        {/* Back Link */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Button variant="ghost" asChild className="gap-2">
            <Link to="/how-to-buy-crypto">
              <ArrowLeft className="w-4 h-4" />
              Back to Quick Options
            </Link>
          </Button>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <BookOpen className="w-4 h-4" />
            Step-by-Step Instructions
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight mb-4 px-2">
            Complete Beginner's Guide to Buying Crypto
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto px-4">
            Simple steps for new users – we'll walk you through everything, one step at a time.
          </p>
        </motion.div>

        {/* Main Accordion Sections */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {/* MoonPay Guide */}
            <AccordionItem 
              value="moonpay" 
              className="border border-border/50 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm px-6 data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
                    <CreditCard className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">Buy with MoonPay (Card or Apple Pay)</h3>
                      <Badge className="bg-green-500/20 text-green-600 border-green-500/30 text-xs">
                        <Zap className="w-3 h-3 mr-1" />
                        Easiest
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Fastest option – buy in under 5 minutes</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="space-y-6">
                  {/* YouTube Embed */}
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted/50">
                    <iframe
                      src="https://www.youtube.com/embed/Fj16ioXB4jQ"
                      title="MoonPay Tutorial"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>

                  {/* Steps */}
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      Step-by-Step Instructions
                    </h4>
                    <ul className="space-y-3">
                      {[
                        'Go to MoonPay.com or click "Buy with MoonPay" on our How to Buy Crypto page',
                        'Select the crypto you want (Bitcoin or USDC work great for our store)',
                        'Enter the amount you want to purchase in your local currency',
                        'Add your payment method – credit card, debit card, or Apple Pay all work',
                        'Complete identity verification (usually just a photo ID – takes 2 minutes)'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button asChild>
                    <a href="https://www.moonpay.com/buy" target="_blank" rel="noopener noreferrer">
                      Open MoonPay
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Bitcoin ATM Guide */}
            <AccordionItem 
              value="atm" 
              className="border border-border/50 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm px-6 data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold">Find & Use a Bitcoin ATM</h3>
                    <p className="text-sm text-muted-foreground">Buy with cash at a machine near you</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="space-y-6">
                  {/* YouTube Embed */}
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted/50">
                    <iframe
                      src="https://www.youtube.com/embed/T2AGHLUAZqM"
                      title="Bitcoin ATM Tutorial"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>

                  {/* Steps */}
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      Step-by-Step Instructions
                    </h4>
                    <ul className="space-y-3">
                      {[
                        'Use the ATM locator on our How to Buy Crypto page to find a Bitcoin ATM nearby',
                        'Bring cash and your phone – you\'ll need a crypto wallet app (we recommend BlueWallet or Muun)',
                        'At the ATM, select "Buy Bitcoin" and scan your wallet\'s QR code',
                        'Insert your cash – the ATM will show you how much crypto you\'ll receive',
                        'Confirm the transaction – your Bitcoin arrives in your wallet within minutes'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button asChild variant="outline">
                    <Link to="/how-to-buy-crypto">
                      Find an ATM Near You
                      <MapPin className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Cash App Guide */}
            <AccordionItem 
              value="cashapp" 
              className="border border-border/50 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm px-6 data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
                    <Smartphone className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">Buy & Send Bitcoin with Cash App</h3>
                      <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">
                        <Star className="w-3 h-3 mr-1" />
                        Recommended
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Easy mobile app – buy, send, and receive Bitcoin</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="space-y-6">
                  {/* YouTube Embed */}
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted/50">
                    <iframe
                      src="https://www.youtube.com/embed/7gHtUDQnILM"
                      title="Cash App Bitcoin Tutorial"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>

                  {/* Steps */}
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      Step-by-Step Instructions
                    </h4>
                    <ul className="space-y-3">
                      {[
                        'Download Cash App from the App Store or Google Play and create an account',
                        'Verify your identity with a photo ID (required to buy and send Bitcoin)',
                        'Tap the Bitcoin tab (₿) on the home screen and select "Buy BTC"',
                        'Enter the amount you want to purchase and confirm with your payment method',
                        'To send Bitcoin: tap "Send" and enter the wallet address or scan the QR code'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button asChild>
                    <a href="https://cash.app/bitcoin" target="_blank" rel="noopener noreferrer">
                      Get Cash App
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Venmo Guide */}
            <AccordionItem 
              value="venmo" 
              className="border border-border/50 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm px-6 data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
                    <Wallet className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold">Buy & Send Bitcoin with Venmo</h3>
                    <p className="text-sm text-muted-foreground">Use your Venmo balance to buy crypto</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="space-y-6">
                  {/* YouTube Embed */}
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted/50">
                    <iframe
                      src="https://www.youtube.com/embed/vyDvQo6MHik"
                      title="Venmo Bitcoin Tutorial"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>

                  {/* Steps */}
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      Step-by-Step Instructions
                    </h4>
                    <ul className="space-y-3">
                      {[
                        'Open the Venmo app and tap "Crypto" from the menu',
                        'Complete identity verification if prompted (required for crypto)',
                        'Select Bitcoin and tap "Buy" – enter the amount you want to purchase',
                        'Confirm the purchase using your Venmo balance, bank, or debit card',
                        'To send: tap "Send" and enter the recipient wallet address or scan QR code'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button asChild>
                    <a href="https://venmo.com/about/crypto/" target="_blank" rel="noopener noreferrer">
                      Learn More on Venmo
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* HodlHodl P2P Guide */}
            <AccordionItem 
              value="p2p" 
              className="border border-border/50 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm px-6 data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">Buy Peer-to-Peer with HodlHodl</h3>
                      <Badge className="bg-orange-500/20 text-orange-600 border-orange-500/30 text-xs">
                        <Shield className="w-3 h-3 mr-1" />
                        No KYC
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">More privacy, no KYC required</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="space-y-6">
                  {/* YouTube Embed */}
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted/50">
                    <iframe
                      src="https://www.youtube.com/embed/epLslPQC-EA"
                      title="HodlHodl P2P Tutorial"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>

                  {/* Steps */}
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      Step-by-Step Instructions
                    </h4>
                    <ul className="space-y-3">
                      {[
                        'Visit HodlHodl.com and create a free account (only email needed)',
                        'Browse available offers – filter by payment method (bank transfer, PayPal, etc.)',
                        'Select an offer with good reviews and a price you like',
                        'Start the trade – the seller\'s Bitcoin is locked in escrow for your protection',
                        'Send payment to the seller, then confirm – Bitcoin is released to your wallet'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button asChild>
                    <a href="https://hodlhodl.com" target="_blank" rel="noopener noreferrer">
                      Visit HodlHodl
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Guardarian USDT Non-KYC Guide */}
            <AccordionItem 
              value="guardarian" 
              className="border border-border/50 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm px-6 data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">Buy USDT (No KYC) & Send to Exodus Wallet</h3>
                      <Badge className="bg-orange-500/20 text-orange-600 border-orange-500/30 text-xs">
                        <Shield className="w-3 h-3 mr-1" />
                        No KYC
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Complete guide: buy USDT privately and store in Exodus</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="space-y-6">
                  {/* State Availability Warning */}
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Guardarian is NOT available in: New York, Hawaii, Texas (sometimes), Vermont, Nevada, and Washington (in some cases)
                    </p>
                  </div>

                  {/* Part 1: Buy on Guardarian */}
                  <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                    <h4 className="font-medium flex items-center gap-2 mb-4">
                      <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center">1</span>
                      Buy USDT on Guardarian (No ID Required)
                    </h4>
                    
                    {/* YouTube Embed for Guardarian */}
                    <div className="aspect-video rounded-lg overflow-hidden bg-muted/50 mb-4">
                      <iframe
                        src="https://www.youtube.com/embed/GuardianTutorial"
                        title="Guardarian No KYC Tutorial"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    </div>

                    <ul className="space-y-3">
                      {[
                        'Go to Guardarian.com and select "Buy Crypto"',
                        'Choose USDT (Tether) as the crypto you want to receive',
                        'Enter the amount in your local currency (USD, EUR, etc.)',
                        'Select your payment method – card payments work for smaller amounts without KYC',
                        'Enter your USDT wallet address (from Exodus - see Part 2 below)',
                        'Complete the payment – USDT arrives in your wallet within minutes'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground text-sm">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Part 2: Set up Exodus */}
                  <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                    <h4 className="font-medium flex items-center gap-2 mb-4">
                      <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center">2</span>
                      Set Up Exodus Wallet & Receive USDT
                    </h4>
                    
                    {/* YouTube Embed for Exodus */}
                    <div className="aspect-video rounded-lg overflow-hidden bg-muted/50 mb-4">
                      <iframe
                        src="https://www.youtube.com/embed/uC7K3my4z6w"
                        title="Exodus Wallet USDT Setup Tutorial"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    </div>

                    <ul className="space-y-3">
                      {[
                        'Download Exodus Wallet from exodus.com (desktop) or app stores (mobile)',
                        'Create a new wallet and write down your 12-word recovery phrase – keep it safe!',
                        'In Exodus, go to your wallet and enable USDT (search for Tether)',
                        'Tap "Receive" on USDT to get your wallet address – this is what you paste in Guardarian',
                        'Once Guardarian sends the USDT, it will appear in your Exodus wallet',
                        'From Exodus, you can send USDT to pay for your order using the QR code at checkout'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground text-sm">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button asChild>
                      <a href="https://guardarian.com/buy-crypto-without-verification" target="_blank" rel="noopener noreferrer">
                        Buy on Guardarian
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </a>
                    </Button>
                    <Button asChild variant="outline">
                      <a href="https://www.exodus.com/download/" target="_blank" rel="noopener noreferrer">
                        Download Exodus
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </a>
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* OxaPay Multi-Crypto Guide */}
            <AccordionItem 
              value="oxapay" 
              className="border border-border/50 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm px-6 data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
                    <Wallet className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">Pay with USDT, Solana, or Litecoin</h3>
                      <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30 text-xs">
                        Multi-Crypto
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Use OxaPay to pay with multiple cryptocurrencies</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="space-y-6">
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className="text-sm text-muted-foreground">
                      We accept payments through OxaPay, which supports <strong>Bitcoin (BTC)</strong>, <strong>Ethereum (ETH)</strong>, <strong>USDT (Tether)</strong>, <strong>Solana (SOL)</strong>, <strong>Litecoin (LTC)</strong>, and other popular cryptocurrencies. The payment process is simple and fast.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      How It Works
                    </h4>
                    <ul className="space-y-3">
                      {[
                        'At checkout, click "Pay with Crypto" to create an invoice',
                        'A payment page will open with your payment address and QR code',
                        'Select your preferred cryptocurrency from the available options',
                        'Send the exact amount shown from your wallet (Exodus, Trust Wallet, Coinbase, etc.)',
                        'Your order is confirmed automatically once the payment is verified'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50 text-center">
                      <p className="font-semibold text-sm">USDT (Tether)</p>
                      <p className="text-xs text-muted-foreground">Stablecoin pegged to USD</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50 text-center">
                      <p className="font-semibold text-sm">Solana (SOL)</p>
                      <p className="text-xs text-muted-foreground">Fast & low fees</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50 text-center">
                      <p className="font-semibold text-sm">Litecoin (LTC)</p>
                      <p className="text-xs text-muted-foreground">Bitcoin alternative</p>
                    </div>
                  </div>

                  <Button asChild>
                    <a href="https://oxapay.com" target="_blank" rel="noopener noreferrer">
                      Learn More About OxaPay
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem 
              value="checkout" 
              className="border border-border/50 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm px-6 data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
                    <ShoppingCart className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold">From Start to Finish: Buying on Our Site</h3>
                    <p className="text-sm text-muted-foreground">Complete walkthrough of the checkout process</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="space-y-6">
                  {/* YouTube Embed - Placeholder */}
                  {/* NOTE: Replace this video URL with your own custom tutorial video */}
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted/50">
                    <iframe
                      src="https://www.youtube.com/embed/vm0hqZvb71E"
                      title="Checkout Tutorial"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>

                  {/* Steps */}
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      Step-by-Step Instructions
                    </h4>
                    <ul className="space-y-3">
                      {[
                        'Browse our products and add items to your cart',
                        'Go to checkout and enter your shipping information',
                        'Select your payment method – we accept Bitcoin, Lightning, and USDC',
                        'Scan the QR code with your wallet app or copy the payment address',
                        'Once confirmed, you\'ll receive an order confirmation email with tracking'
                      ].map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button asChild>
                    <Link to="/products">
                      Start Shopping
                      <ShoppingCart className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </motion.div>

        {/* Tips Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-12"
        >
          <div className="rounded-xl border border-border/50 bg-gradient-to-br from-primary/5 via-card/50 to-card/80 backdrop-blur-sm p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-primary/10">
                <Lightbulb className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Helpful Tips for Beginners</h3>
            </div>
            <ul className="grid gap-4 md:grid-cols-2">
              {[
                { tip: 'Start small – buy a small amount first to learn how it works' },
                { tip: 'Double-check addresses – crypto transactions can\'t be reversed' },
                { tip: 'Keep your wallet backup safe – write down your recovery phrase' },
                { tip: 'Bitcoin and USDC are both great for payments on our site' },
                { tip: 'Lightning Network payments are fastest (instant) and cheapest' },
                { tip: 'Reach out via our Contact page if you need any help!' }
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3 p-3 rounded-lg bg-background/50">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground text-sm">{item.tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 text-center"
        >
          <p className="text-muted-foreground mb-4">
            Still have questions? We're here to help.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild variant="outline">
              <Link to="/faq">View FAQ</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/contact">Contact Us</Link>
            </Button>
            <Button asChild>
              <Link to="/products">Browse Products</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default CryptoBeginnerGuide;
