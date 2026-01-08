import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ShieldCheck } from 'lucide-react';

const AGE_VERIFIED_KEY = 'atelier_age_verified';

export const AgeVerification = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const isVerified = localStorage.getItem(AGE_VERIFIED_KEY);
    if (!isVerified) {
      setIsOpen(true);
    }
  }, []);

  const handleConfirm = () => {
    localStorage.setItem(AGE_VERIFIED_KEY, 'true');
    setIsOpen(false);
  };

  const handleDecline = () => {
    window.location.href = 'https://www.google.com';
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent 
        className="w-[calc(100%-2rem)] max-w-sm mx-auto p-0 gap-0 rounded-2xl border-border/50 overflow-hidden [&>button]:hidden"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="bg-primary/5 p-6 pb-4 flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-center">
            Age Verification
          </h2>
          <p className="text-sm text-muted-foreground text-center mt-1">
            You must be 21+ to enter
          </p>
        </div>
        
        <div className="p-6 pt-4 space-y-5">
          <p className="text-xs text-muted-foreground text-center leading-relaxed">
            By selecting "I'm 21 or older", you confirm your age and agree to our{' '}
            <Link to="/terms" className="text-primary font-medium hover:underline">
              Terms of Service
            </Link>
            .
          </p>
          
          <div className="space-y-2.5">
            <Button 
              onClick={handleConfirm}
              className="w-full h-11 text-sm font-medium"
            >
              I'm 21 or older
            </Button>
            <Button 
              onClick={handleDecline}
              variant="ghost"
              className="w-full h-10 text-sm text-muted-foreground hover:text-foreground"
            >
              Exit site
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
