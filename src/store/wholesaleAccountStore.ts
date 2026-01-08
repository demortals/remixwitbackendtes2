import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WholesaleAccount {
  id: string;
  email: string;
  password: string; // In production, this should be hashed and stored server-side
  companyName: string;
  contactName: string;
  phone: string;
  isApproved: boolean;
  discountTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  createdAt: string;
  notes: string;
}

interface WholesaleAccountState {
  accounts: WholesaleAccount[];
  
  // CRUD operations - these are stubs for database integration
  // TODO: Replace with actual API calls to your backend
  addAccount: (account: Omit<WholesaleAccount, 'id' | 'createdAt'>) => Promise<WholesaleAccount>;
  updateAccount: (id: string, updates: Partial<WholesaleAccount>) => Promise<void>;
  removeAccount: (id: string) => Promise<void>;
  toggleApproval: (id: string) => Promise<void>;
  getAccountByEmail: (email: string) => WholesaleAccount | undefined;
  
  // For database integration
  fetchAccounts: () => Promise<void>;
}

// Default demo accounts
const defaultAccounts: WholesaleAccount[] = [
  {
    id: '1',
    email: 'wholesale@demo.com',
    password: 'wholesale123', // In production, store hashed passwords
    companyName: 'Demo Wholesale Co',
    contactName: 'John Demo',
    phone: '555-123-4567',
    isApproved: true,
    discountTier: 'gold',
    createdAt: '2024-01-01',
    notes: 'Demo account for testing',
  },
  {
    id: '2',
    email: 'bulk@example.com',
    password: 'bulk2024',
    companyName: 'Bulk Buyers LLC',
    contactName: 'Jane Bulk',
    phone: '555-987-6543',
    isApproved: true,
    discountTier: 'silver',
    createdAt: '2024-01-15',
    notes: 'Monthly bulk orders',
  },
];

export const useWholesaleAccountStore = create<WholesaleAccountState>()(
  persist(
    (set, get) => ({
      accounts: defaultAccounts,

      // TODO: Replace with API call - POST /api/wholesale/accounts
      addAccount: async (accountData) => {
        const newAccount: WholesaleAccount = {
          ...accountData,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString().split('T')[0],
        };
        
        set((state) => ({
          accounts: [...state.accounts, newAccount],
        }));
        
        return newAccount;
      },

      // TODO: Replace with API call - PUT /api/wholesale/accounts/:id
      updateAccount: async (id, updates) => {
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id ? { ...acc, ...updates } : acc
          ),
        }));
      },

      // TODO: Replace with API call - DELETE /api/wholesale/accounts/:id
      removeAccount: async (id) => {
        set((state) => ({
          accounts: state.accounts.filter((acc) => acc.id !== id),
        }));
      },

      toggleApproval: async (id) => {
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id ? { ...acc, isApproved: !acc.isApproved } : acc
          ),
        }));
      },

      getAccountByEmail: (email) => {
        return get().accounts.find(
          (acc) => acc.email.toLowerCase() === email.toLowerCase()
        );
      },

      // TODO: Replace with API call - GET /api/wholesale/accounts
      fetchAccounts: async () => {
        // Stub for database fetch
        // const response = await fetch('/api/wholesale/accounts');
        // const data = await response.json();
        // set({ accounts: data });
      },
    }),
    {
      name: 'wholesale-accounts',
    }
  )
);
