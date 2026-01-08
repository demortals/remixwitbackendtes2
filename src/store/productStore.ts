import { create } from 'zustand';

export interface VariantStock {
  variant: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  image: string;
  category: string;
  subcategory?: string;
  variants?: string[];
  inStock: boolean;
  supplierNotes?: string;
  // Inventory fields
  trackInventory: boolean;
  stockQuantity: number; // -1 = unlimited
  variantStock?: VariantStock[];
  // Shipping weight in ounces
  weight?: number;
  // Lab test results
  labTestUrl?: string;
  labTestDate?: string;
  sourcingInfo?: string;
}

interface ProductStore {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  getProduct: (id: string) => Product | undefined;
}

// Sample hemp products for demo
const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Premium THCA Flower - Gelato',
    description: 'Top-shelf THCA flower with a sweet, creamy flavor profile. Lab tested under 0.3% Delta-9 THC. Grown indoor hydroponically.',
    price: 39,
    originalPrice: 49,
    discountPercent: 20,
    image: '/placeholder.svg',
    category: 'Flower',
    variants: ['3.5g', '7g', '14g', '28g'],
    inStock: true,
    supplierNotes: 'Supplier: Premium Farms - Ships from Colorado, 2-3 days',
    trackInventory: true,
    stockQuantity: 50,
    variantStock: [
      { variant: '3.5g', quantity: 20 },
      { variant: '7g', quantity: 15 },
      { variant: '14g', quantity: 10 },
      { variant: '28g', quantity: 5 }
    ],
    labTestUrl: '',
    sourcingInfo: 'Indoor grown, Colorado'
  },
  {
    id: '2',
    name: 'Delta-8 Disposable Vape - Blue Dream',
    description: 'Smooth and relaxing Delta-8 THC disposable vape. 1g capacity with rechargeable battery. Lab tested for purity.',
    price: 29,
    originalPrice: 39,
    discountPercent: 26,
    image: '/placeholder.svg',
    category: 'Disposables',
    variants: ['Blue Dream', 'Sour Diesel', 'OG Kush'],
    inStock: true,
    supplierNotes: 'Supplier: Vape Co - Ships from California, 2-4 days',
    trackInventory: true,
    stockQuantity: 75,
    variantStock: [
      { variant: 'Blue Dream', quantity: 30 },
      { variant: 'Sour Diesel', quantity: 25 },
      { variant: 'OG Kush', quantity: 20 }
    ],
    labTestUrl: '',
    sourcingInfo: 'Lab tested, California'
  },
  {
    id: '3',
    name: 'Live Resin Cart - Strawberry Cough',
    description: 'Premium live resin cartridge with full-spectrum cannabinoids. 510 thread compatible. Ceramic coil for smooth hits.',
    price: 44,
    image: '/placeholder.svg',
    category: 'Carts',
    variants: ['0.5g', '1g'],
    inStock: true,
    supplierNotes: 'Supplier: Extract Labs - Ships from Oregon, 3-5 days',
    trackInventory: true,
    stockQuantity: 40,
    variantStock: [
      { variant: '0.5g', quantity: 25 },
      { variant: '1g', quantity: 15 }
    ],
    labTestUrl: '',
    sourcingInfo: 'Full-spectrum, Oregon'
  },
  {
    id: '4',
    name: 'Delta-9 THC Gummies - Mixed Fruit',
    description: 'Delicious hemp-derived Delta-9 gummies. 10mg per gummy, 20 count. Farm Bill compliant with less than 0.3% THC by weight.',
    price: 34,
    originalPrice: 44,
    discountPercent: 23,
    image: '/placeholder.svg',
    category: 'Edibles',
    subcategory: 'Gummies',
    variants: ['Mixed Fruit', 'Watermelon', 'Blue Raspberry'],
    inStock: true,
    supplierNotes: 'Supplier: Gummy Works - Ships from Texas, 2-4 days',
    trackInventory: true,
    stockQuantity: 100,
    variantStock: [
      { variant: 'Mixed Fruit', quantity: 40 },
      { variant: 'Watermelon', quantity: 35 },
      { variant: 'Blue Raspberry', quantity: 25 }
    ],
    labTestUrl: '',
    sourcingInfo: 'Farm Bill compliant, Texas'
  },
  {
    id: '5',
    name: 'THCA Pre-Rolls - Purple Punch',
    description: 'Hand-rolled THCA flower pre-rolls. Pack of 5 x 0.5g joints. Slow burning with smooth draw.',
    price: 24,
    image: '/placeholder.svg',
    category: 'Flower',
    subcategory: 'Pre-Rolls',
    inStock: true,
    supplierNotes: 'Supplier: Roll Masters - Ships from Nevada, 3-5 days',
    trackInventory: true,
    stockQuantity: 60,
    labTestUrl: '',
    sourcingInfo: 'Hand-rolled, Nevada'
  },
  {
    id: '6',
    name: 'HHC Disposable - Pineapple Express',
    description: 'Uplifting HHC disposable vape pen. 2g capacity with adjustable airflow. USB-C rechargeable.',
    price: 49,
    originalPrice: 59,
    discountPercent: 17,
    image: '/placeholder.svg',
    category: 'Disposables',
    variants: ['Pineapple Express', 'Mango Kush', 'Grape Ape'],
    inStock: true,
    supplierNotes: 'Supplier: HHC Labs - Ships from Michigan, 2-4 days',
    trackInventory: true,
    stockQuantity: 45,
    variantStock: [
      { variant: 'Pineapple Express', quantity: 20 },
      { variant: 'Mango Kush', quantity: 15 },
      { variant: 'Grape Ape', quantity: 10 }
    ],
    labTestUrl: '',
    sourcingInfo: 'Lab tested, Michigan'
  },
  {
    id: '7',
    name: 'Delta-9 Chocolate Bar - Dark Cacao',
    description: 'Rich dark chocolate infused with 100mg hemp-derived Delta-9 THC. 10 squares, 10mg each. Vegan and gluten-free.',
    price: 29,
    image: '/placeholder.svg',
    category: 'Edibles',
    subcategory: 'Chocolate',
    variants: ['Dark Cacao', 'Milk Chocolate', 'Sea Salt Caramel'],
    inStock: true,
    supplierNotes: 'Supplier: Chocolatier Co - Ships from Vermont, 3-5 days',
    trackInventory: true,
    stockQuantity: 40,
    variantStock: [
      { variant: 'Dark Cacao', quantity: 15 },
      { variant: 'Milk Chocolate', quantity: 15 },
      { variant: 'Sea Salt Caramel', quantity: 10 }
    ],
    labTestUrl: '',
    sourcingInfo: 'Vegan, gluten-free, Vermont'
  }
];

export const useProductStore = create<ProductStore>((set, get) => ({
  products: sampleProducts,
  addProduct: (product) => {
    set({ products: [...get().products, product] });
  },
  updateProduct: (id, updates) => {
    set({
      products: get().products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    });
  },
  removeProduct: (id) => {
    set({ products: get().products.filter((p) => p.id !== id) });
  },
  getProduct: (id) => get().products.find((p) => p.id === id),
}));
