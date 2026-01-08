import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MiniCart, useMiniCart } from '@/components/MiniCart';
import { SiteNotificationBanner } from '@/components/SiteNotificationBanner';
import { CryptoBanner } from '@/components/CryptoBanner';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { isOpen, close } = useMiniCart();

  return (
    <div className="min-h-screen flex flex-col">
      <CryptoBanner />
      <Navbar />
      <div className="container pt-4">
        <SiteNotificationBanner />
      </div>
      <main className="flex-1">{children}</main>
      <Footer />
      <MiniCart isOpen={isOpen} onClose={close} />
    </div>
  );
};
