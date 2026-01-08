import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useWholesaleAccountStore } from './wholesaleAccountStore';

interface WholesaleUser {
  id: string;
  email: string;
  companyName: string;
  isApproved: boolean;
  discountTier: 'bronze' | 'silver' | 'gold' | 'platinum';
}

interface WholesaleAuthState {
  user: WholesaleUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useWholesaleAuth = create<WholesaleAuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      
      login: async (email: string, password: string) => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // TODO: Replace with API call to your backend
        // POST /api/wholesale/auth/login
        const { accounts } = useWholesaleAccountStore.getState();
        const account = accounts.find(
          acc => acc.email.toLowerCase() === email.toLowerCase() && acc.password === password
        );
        
        if (account && account.isApproved) {
          set({
            user: {
              id: account.id,
              email: account.email,
              companyName: account.companyName,
              isApproved: account.isApproved,
              discountTier: account.discountTier,
            },
            isAuthenticated: true,
          });
          return true;
        }
        
        return false;
      },
      
      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: 'wholesale-auth',
    }
  )
);
