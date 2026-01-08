import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WholesaleOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  variant?: string;
}

export interface WholesaleOrder {
  id: string;
  orderNumber: string;
  accountId: string;
  companyName: string;
  email: string;
  items: WholesaleOrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  notes: string;
  trackingNumber?: string;
  trackingCarrier?: string;
}

interface WholesaleOrderState {
  orders: WholesaleOrder[];
  
  // CRUD operations - these are stubs for database integration
  // TODO: Replace with actual API calls to your backend
  addOrder: (order: Omit<WholesaleOrder, 'id' | 'orderNumber' | 'createdAt'>) => Promise<WholesaleOrder>;
  updateOrder: (id: string, updates: Partial<WholesaleOrder>) => Promise<void>;
  updateOrderStatus: (id: string, status: WholesaleOrder['status']) => Promise<void>;
  getOrdersByAccount: (accountId: string) => WholesaleOrder[];
  getOrdersByEmail: (email: string) => WholesaleOrder[];
  
  // For database integration
  fetchOrders: () => Promise<void>;
}

// Generate order number
const generateOrderNumber = () => {
  const prefix = 'WS';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

// Demo orders
const demoOrders: WholesaleOrder[] = [
  {
    id: '1',
    orderNumber: 'WS-ABC123-XYZ',
    accountId: '1',
    companyName: 'Demo Wholesale Co',
    email: 'wholesale@demo.com',
    items: [
      { productId: '1', productName: 'Premium Widget', quantity: 100, unitPrice: 8.50 },
      { productId: '2', productName: 'Deluxe Gadget', quantity: 50, unitPrice: 15.00 },
    ],
    subtotal: 1600,
    discount: 240,
    total: 1360,
    status: 'delivered',
    createdAt: '2024-01-10',
    notes: 'Rush delivery requested',
    trackingNumber: 'TRACK123456',
    trackingCarrier: 'UPS',
  },
  {
    id: '2',
    orderNumber: 'WS-DEF456-ABC',
    accountId: '1',
    companyName: 'Demo Wholesale Co',
    email: 'wholesale@demo.com',
    items: [
      { productId: '3', productName: 'Standard Item', quantity: 200, unitPrice: 5.00 },
    ],
    subtotal: 1000,
    discount: 150,
    total: 850,
    status: 'shipped',
    createdAt: '2024-01-20',
    notes: '',
    trackingNumber: 'TRACK789012',
    trackingCarrier: 'FedEx',
  },
  {
    id: '3',
    orderNumber: 'WS-GHI789-DEF',
    accountId: '2',
    companyName: 'Bulk Buyers LLC',
    email: 'bulk@example.com',
    items: [
      { productId: '1', productName: 'Premium Widget', quantity: 75, unitPrice: 9.00 },
    ],
    subtotal: 675,
    discount: 67.50,
    total: 607.50,
    status: 'processing',
    createdAt: '2024-01-25',
    notes: 'Contact before shipping',
  },
];

export const useWholesaleOrderStore = create<WholesaleOrderState>()(
  persist(
    (set, get) => ({
      orders: demoOrders,

      // TODO: Replace with API call - POST /api/wholesale/orders
      addOrder: async (orderData) => {
        const newOrder: WholesaleOrder = {
          ...orderData,
          id: crypto.randomUUID(),
          orderNumber: generateOrderNumber(),
          createdAt: new Date().toISOString().split('T')[0],
        };
        
        set((state) => ({
          orders: [newOrder, ...state.orders],
        }));
        
        return newOrder;
      },

      // TODO: Replace with API call - PUT /api/wholesale/orders/:id
      updateOrder: async (id, updates) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id ? { ...order, ...updates } : order
          ),
        }));
      },

      updateOrderStatus: async (id, status) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id ? { ...order, status } : order
          ),
        }));
      },

      getOrdersByAccount: (accountId) => {
        return get().orders.filter((order) => order.accountId === accountId);
      },

      getOrdersByEmail: (email) => {
        return get().orders.filter(
          (order) => order.email.toLowerCase() === email.toLowerCase()
        );
      },

      // TODO: Replace with API call - GET /api/wholesale/orders
      fetchOrders: async () => {
        // Stub for database fetch
        // const response = await fetch('/api/wholesale/orders');
        // const data = await response.json();
        // set({ orders: data });
      },
    }),
    {
      name: 'wholesale-orders',
    }
  )
);
