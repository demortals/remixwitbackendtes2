import dotenv from "dotenv";
dotenv.config();

function req(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 8787),
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  JWT_SECRET: req("JWT_SECRET"),

  // Payments
  OXAPAY_MERCHANT_KEY: process.env.OXAPAY_MERCHANT_KEY ?? "",
  OXAPAY_SANDBOX: (process.env.OXAPAY_SANDBOX ?? "false").toLowerCase() === "true",
  OXAPAY_WEBHOOK_SECRET: process.env.OXAPAY_WEBHOOK_SECRET ?? "",

  // Email
  MAILEROO_API_KEY: process.env.MAILEROO_API_KEY ?? "",
  MAILEROO_FROM_EMAIL: process.env.MAILEROO_FROM_EMAIL ?? "",
  MAILEROO_FROM_NAME: process.env.MAILEROO_FROM_NAME ?? "Store",

  // Shipping
  EASYPOST_API_KEY: process.env.EASYPOST_API_KEY ?? "",

  // App
  APP_PUBLIC_URL: process.env.APP_PUBLIC_URL ?? "http://localhost:5173",
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "http://localhost:5173",
};
