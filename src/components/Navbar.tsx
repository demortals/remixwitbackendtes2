import { Link } from 'react-router-dom';
import { ShoppingBag, Menu, X, User, ChevronDown, Leaf, Cookie, Wind, Disc3, Package } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useCartStore } from '@/store/cartStore';
import { useAuth } from '@/contexts/AuthContext';
import logo420 from '@/assets/logo-420.png';

const shopSubLinks = [
  { to: '/products', label: 'All Products', icon: Package },
  { to: '/products?category=Flower', label: 'Flower', icon: Leaf },
  { to: '/products?subcategory=Pre-Rolls', label: 'Pre-Rolls', icon: Wind, indent: true },
  { to: '/products?category=Edibles', label: 'Edibles', icon: Cookie },
  { to: '/products?subcategory=Chocolate', label: 'Chocolate', icon: Cookie, indent: true },
  { to: '/products?subcategory=Gummies', label: 'Gummies', icon: Cookie, indent: true },
  { to: '/products?category=Disposables', label: 'Disposables', icon: Wind },
  { to: '/products?category=Carts', label: 'Carts', icon: Disc3 },
  { to: '/accessories', label: 'Accessories', icon: Package },
];

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const totalItems = useCartStore((state) => state.totalItems());
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/40">
      <nav className="container flex items-center justify-between h-14 md:h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <img 
            src={logo420} 
            alt="fourtwenty" 
            className="h-10 md:h-14 w-auto dark:invert transition-all object-contain"
          />
        </Link>

        {/* Desktop Navigation - Centered */}
        <div className="hidden lg:flex items-center gap-6 absolute left-1/2 -translate-x-1/2">
          {/* Shop with Dropdown */}
          <div 
            className="relative"
            onMouseEnter={() => setShopDropdownOpen(true)}
            onMouseLeave={() => setShopDropdownOpen(false)}
          >
            <Link
              to="/products"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
            >
              Shop
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${shopDropdownOpen ? 'rotate-180' : ''}`} />
            </Link>
            
            <AnimatePresence>
              {shopDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.12 }}
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-52 bg-background border border-border/60 rounded-xl shadow-xl z-50 overflow-hidden"
                >
                  <div className="py-1.5">
                    {shopSubLinks.map((link) => {
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.to}
                          to={link.to}
                          className={`flex items-center gap-2.5 px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors ${link.indent ? 'pl-8' : ''}`}
                        >
                          <Icon className="h-4 w-4 opacity-60" />
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Other nav links */}
          <Link
            to="/deals"
            className="text-sm font-medium text-destructive hover:text-destructive/80 transition-colors"
          >
            Deals
          </Link>
          <Link
            to="/faq"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            FAQ
          </Link>
          <Link
            to="/reviews"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Reviews
          </Link>
          <Link
            to="/contact"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Contact
          </Link>
          <Link
            to="/wholesale"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Wholesale
          </Link>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-1">
          <ThemeToggle />
          
          {/* Account Link */}
          {isAuthenticated ? (
            <Link to="/account">
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                <User className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <Link to="/login" className="hidden lg:block">
              <Button variant="ghost" size="sm" className="h-9 px-3 text-sm">
                Sign In
              </Button>
            </Link>
          )}
          
          <Link to="/cart">
            <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-full">
              <ShoppingBag className="h-4 w-4" />
              {totalItems > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-medium"
                >
                  {totalItems}
                </motion.span>
              )}
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-9 w-9 rounded-full"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-b border-border/40 bg-background"
          >
            <div className="container py-3 flex flex-col gap-0.5">
              {/* Shop with expandable sub-menu */}
              <div>
                <button
                  onClick={() => setMobileShopOpen(!mobileShopOpen)}
                  className="w-full py-2.5 px-3 text-sm font-medium text-foreground rounded-lg transition-colors hover:bg-accent/50 flex items-center justify-between"
                >
                  Shop
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${mobileShopOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {mobileShopOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <div className="py-1 space-y-0.5">
                        {shopSubLinks.map((link) => {
                          const Icon = link.icon;
                          return (
                            <Link
                              key={link.to}
                              to={link.to}
                              onClick={() => setIsOpen(false)}
                              className={`flex items-center gap-2.5 py-2 px-3 text-sm text-muted-foreground hover:text-foreground rounded-lg transition-colors hover:bg-accent/50 ${link.indent ? 'ml-4' : ''}`}
                            >
                              <Icon className="h-4 w-4 opacity-60" />
                              {link.label}
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Other nav links */}
              <Link
                to="/deals"
                onClick={() => setIsOpen(false)}
                className="py-2.5 px-3 text-sm font-medium text-destructive rounded-lg transition-colors hover:bg-accent/50"
              >
                Deals
              </Link>
              <Link
                to="/faq"
                onClick={() => setIsOpen(false)}
                className="py-2.5 px-3 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors hover:bg-accent/50"
              >
                FAQ
              </Link>
              <Link
                to="/reviews"
                onClick={() => setIsOpen(false)}
                className="py-2.5 px-3 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors hover:bg-accent/50"
              >
                Reviews
              </Link>
              <Link
                to="/contact"
                onClick={() => setIsOpen(false)}
                className="py-2.5 px-3 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors hover:bg-accent/50"
              >
                Contact
              </Link>
              <Link
                to="/wholesale"
                onClick={() => setIsOpen(false)}
                className="py-2.5 px-3 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors hover:bg-accent/50"
              >
                Wholesale
              </Link>
              
              <div className="border-t border-border/40 pt-2 mt-2">
                {isAuthenticated ? (
                  <Link
                    to="/account"
                    onClick={() => setIsOpen(false)}
                    className="py-2.5 px-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2 rounded-lg hover:bg-accent/50"
                  >
                    <User className="h-4 w-4" />
                    My Account
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="py-2.5 px-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-accent/50 block"
                  >
                    Sign In / Register
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};