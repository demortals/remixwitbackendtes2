import { Link } from 'react-router-dom';
import logo420 from '@/assets/logo-420.png';

export const Footer = () => {
  return (
    <footer className="border-t border-border bg-muted/30 mt-auto">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="inline-block">
              <img 
                src={logo420} 
                alt="fourtwenty" 
                className="h-12 md:h-16 w-auto dark:invert transition-all object-contain"
              />
            </Link>
            <p className="mt-4 text-muted-foreground max-w-sm">
              Premium hemp-derived products. Quality flower, edibles, and more sourced from trusted farms and manufacturers.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/products" className="hover:text-foreground transition-colors">All Products</Link></li>
              <li><Link to="/products?category=Flower" className="hover:text-foreground transition-colors">Flower</Link></li>
              <li><Link to="/products?category=Disposables" className="hover:text-foreground transition-colors">Disposables</Link></li>
              <li><Link to="/products?category=Carts" className="hover:text-foreground transition-colors">Carts</Link></li>
              <li><Link to="/products?category=Edibles" className="hover:text-foreground transition-colors">Edibles</Link></li>
              <li><Link to="/wholesale" className="hover:text-foreground transition-colors">Wholesale</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/contact" className="hover:text-foreground transition-colors">Contact Us</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-foreground transition-colors">Shipping Policy</Link></li>
              <li><Link to="/how-to-buy-crypto" className="hover:text-foreground transition-colors">How to Buy Crypto</Link></li>
              <li><Link to="/crypto-beginner-guide" className="hover:text-foreground transition-colors">Crypto Beginner Guide</Link></li>
              <li><Link to="/track" className="hover:text-foreground transition-colors">Track Order</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
              <li><Link to="/faq" className="hover:text-foreground transition-colors">FAQ</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} ShopFourTwenty. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Payments via</span>
            <span className="font-medium text-foreground">BTC • Lightning • USDC</span>
          </div>
        </div>

        {/* Disclaimer Section */}
        <div className="border-t border-border mt-8 pt-8">
          <div className="text-xs text-muted-foreground space-y-4">
            <p>
              <strong>Disclaimer:</strong> By accessing ShopFourTwenty you are agreeing to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws. You must be 21 years or older to access or purchase from this website.
            </p>
            <p>
              All products displayed and sold on ShopFourTwenty contain hemp-derived cannabinoids with less than 0.3% delta-9 THC by dry weight (compliant under the 2018 Farm Bill) and are intended solely for use with legal hemp-derived products or other legal herbs/tobacco.
            </p>
            <p>
              <strong>FDA Disclaimer:</strong> These statements have not been evaluated by the Food and Drug Administration. These products are not intended to diagnose, treat, cure, or prevent any disease. The efficacy of these products has not been confirmed by FDA-approved research. All information presented here is not meant as a substitute for or alternative to information from health care practitioners. Please consult your health care professional about potential interactions or other possible complications before using any product. The Federal Food, Drug, and Cosmetic Act requires this notice.
            </p>
            <p>
              We will not ship or sell products to locations where they are deemed illegal under federal, state, or local law. See our Shipping Policy for more details.
            </p>
            <div>
              <p className="font-medium mb-1">Shipping Restrictions:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>THCA and intoxicating hemp-derived THC products (e.g., delta-8, high-THCA flower) are not shipped to states with restrictions or bans, including but not limited to: Arkansas, Hawaii, Idaho, Minnesota, Oregon, Rhode Island, and others as updated by law.</li>
                <li>Kratom products are not shipped to: Alabama, Arkansas, Indiana, Louisiana, Rhode Island (until regulations effective April 2026), Vermont, Wisconsin, and certain local jurisdictions (e.g., San Diego CA, Sarasota County FL).</li>
                <li>Amanita muscaria products are not shipped to Louisiana.</li>
              </ul>
            </div>
            <p>
              <strong>Note:</strong> Federal law changes effective November 2026 will further restrict intoxicating hemp-derived THC products nationwide. We comply with all current and upcoming regulations, including the PACT Act for applicable items.
            </p>
            <p>All shipments are discreet and compliant with carrier policies.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
