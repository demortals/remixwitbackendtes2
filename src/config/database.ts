/**
 * Database Configuration
 * 
 * This file pre-configures the connection settings for a PostgreSQL database.
 * Currently using local state management - ready for backend integration.
 * 
 * To enable full backend connectivity:
 * 1. Set environment variables for PostgreSQL connection
 * 2. Migrate local store data to database tables
 * 3. Update API hooks to use database queries
 */

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl: boolean;
}

// PostgreSQL connection configuration
// These will be populated via environment variables when backend is enabled
export const databaseConfig: DatabaseConfig = {
  host: import.meta.env.VITE_PG_HOST || 'localhost',
  port: parseInt(import.meta.env.VITE_PG_PORT || '5432', 10),
  database: import.meta.env.VITE_PG_DATABASE || 'shopfourtwenty',
  user: import.meta.env.VITE_PG_USER || '',
  password: import.meta.env.VITE_PG_PASSWORD || '',
  ssl: import.meta.env.VITE_PG_SSL === 'true',
};

// Check if database is configured
export const isDatabaseConfigured = (): boolean => {
  return !!(databaseConfig.host && databaseConfig.user && databaseConfig.password);
};

// Table schemas for future migration
export const tableSchemas = {
  products: {
    name: 'products',
    columns: [
      'id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
      'name TEXT NOT NULL',
      'description TEXT',
      'price DECIMAL(10,2) NOT NULL',
      'original_price DECIMAL(10,2)',
      'discount_percent INTEGER',
      'image TEXT',
      'category TEXT NOT NULL',
      'subcategory TEXT',
      'variants JSONB',
      'in_stock BOOLEAN DEFAULT true',
      'track_inventory BOOLEAN DEFAULT false',
      'stock_quantity INTEGER DEFAULT -1',
      'variant_stock JSONB',
      'weight INTEGER',
      'lab_test_url TEXT',
      'lab_test_date TIMESTAMPTZ',
      'sourcing_info TEXT',
      'supplier_notes TEXT',
      'created_at TIMESTAMPTZ DEFAULT now()',
      'updated_at TIMESTAMPTZ DEFAULT now()',
    ],
  },
  orders: {
    name: 'orders',
    columns: [
      'id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
      'user_id UUID REFERENCES auth.users(id)',
      'status TEXT DEFAULT \'pending\'',
      'items JSONB NOT NULL',
      'subtotal DECIMAL(10,2) NOT NULL',
      'discount DECIMAL(10,2) DEFAULT 0',
      'shipping_cost DECIMAL(10,2) DEFAULT 0',
      'total DECIMAL(10,2) NOT NULL',
      'shipping_address JSONB',
      'payment_method TEXT',
      'payment_status TEXT DEFAULT \'pending\'',
      'tracking_number TEXT',
      'notes TEXT',
      'created_at TIMESTAMPTZ DEFAULT now()',
      'updated_at TIMESTAMPTZ DEFAULT now()',
    ],
  },
  users: {
    name: 'user_profiles',
    columns: [
      'id UUID PRIMARY KEY REFERENCES auth.users(id)',
      'email TEXT NOT NULL',
      'first_name TEXT',
      'last_name TEXT',
      'phone TEXT',
      'address JSONB',
      'is_wholesale BOOLEAN DEFAULT false',
      'wholesale_tier TEXT',
      'created_at TIMESTAMPTZ DEFAULT now()',
      'updated_at TIMESTAMPTZ DEFAULT now()',
    ],
  },
  reviews: {
    name: 'reviews',
    columns: [
      'id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
      'product_id UUID REFERENCES products(id)',
      'user_id UUID REFERENCES auth.users(id)',
      'rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5)',
      'title TEXT',
      'content TEXT',
      'verified_purchase BOOLEAN DEFAULT false',
      'helpful_count INTEGER DEFAULT 0',
      'created_at TIMESTAMPTZ DEFAULT now()',
    ],
  },
  coupons: {
    name: 'coupons',
    columns: [
      'id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
      'code TEXT UNIQUE NOT NULL',
      'discount_type TEXT NOT NULL',
      'discount_value DECIMAL(10,2) NOT NULL',
      'min_order DECIMAL(10,2) DEFAULT 0',
      'max_uses INTEGER',
      'used_count INTEGER DEFAULT 0',
      'expires_at TIMESTAMPTZ',
      'is_active BOOLEAN DEFAULT true',
      'created_at TIMESTAMPTZ DEFAULT now()',
    ],
  },
  faqs: {
    name: 'faqs',
    columns: [
      'id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
      'question TEXT NOT NULL',
      'answer TEXT NOT NULL',
      'order_index INTEGER DEFAULT 0',
      'is_active BOOLEAN DEFAULT true',
      'created_at TIMESTAMPTZ DEFAULT now()',
      'updated_at TIMESTAMPTZ DEFAULT now()',
    ],
  },
};

// Helper to check connection status
export const checkDatabaseConnection = async (): Promise<{
  connected: boolean;
  error?: string;
}> => {
  if (!isDatabaseConfigured()) {
    return { connected: false, error: 'Database not configured' };
  }
  
  // This will be implemented when backend is enabled
  // For now, return not connected
  return { connected: false, error: 'Backend integration pending' };
};
