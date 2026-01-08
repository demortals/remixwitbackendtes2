// Environment variables helper with type safety
export const env = {
  // Database
  DATABASE_URL: process.env.DATABASE_URL || '',
  
  // Server
  PORT: process.env.PORT || '8787',
  NODE_ENV: process.env.NODE_ENV || 'development',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost',
  
  // Session
  SESSION_SECRET: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  
  // OxaPay
  OXAPAY_API_KEY: process.env.OXAPAY_API_KEY || '',
  OXAPAY_MERCHANT_KEY: process.env.OXAPAY_MERCHANT_KEY || '',
  OXAPAY_SANDBOX: process.env.OXAPAY_SANDBOX === 'true',
  
  // BTCPay
  BTCPAY_URL: process.env.BTCPAY_URL || '',
  BTCPAY_API_KEY: process.env.BTCPAY_API_KEY || '',
  BTCPAY_STORE_ID: process.env.BTCPAY_STORE_ID || '',
  BTCPAY_WEBHOOK_SECRET: process.env.BTCPAY_WEBHOOK_SECRET || '',
  
  // Maileroo
  MAILEROO_API_KEY: process.env.MAILEROO_API_KEY || '',
  MAILEROO_FROM_EMAIL: process.env.MAILEROO_FROM_EMAIL || 'orders@shopfourtwenty.com',
  MAILEROO_FROM_NAME: process.env.MAILEROO_FROM_NAME || 'Shop Four Twenty',
  
  // EasyPost
  EASYPOST_API_KEY: process.env.EASYPOST_API_KEY || '',
  
  // File Upload
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE || '5242880'), // 5MB default
  UPLOAD_DIR: process.env.UPLOAD_DIR || './uploads'
} as const;

// Type-safe environment check
export function checkRequiredEnv(keys: (keyof typeof env)[]) {
  const missing = keys.filter(key => !env[key]);
  if (missing.length > 0) {
    console.warn(`⚠️  Missing environment variables: ${missing.join(', ')}`);
  }
}