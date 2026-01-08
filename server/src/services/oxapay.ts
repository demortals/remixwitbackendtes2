import fetch from "node-fetch";
import { env } from "../env.js";

const baseUrl = env.OXAPAY_SANDBOX ? "https://sandbox.oxapay.com" : "https://api.oxapay.com";
const invoiceEndpoint = `${baseUrl}/v1/payment/invoice`; // per OxaPay docs

export type OxaPayInvoiceResponse = {
  status: number;
  message?: string;
  data?: {
    trackId: string;
    paymentUrl: string;
    expiredAt: number;
    date: number;
  };
};

export async function createOxaPayInvoice(args: {
  amount: number; // fiat amount
  currency: string; // e.g. USD
  orderId: string;
  returnUrl: string;
  callbackUrl: string;
  lifetime?: number;
  description?: string;
}): Promise<{ trackId: string; paymentUrl: string; expiredAt: number; date: number }> {
  if (!env.OXAPAY_MERCHANT_KEY) {
    throw new Error("OXAPAY_MERCHANT_KEY not configured");
  }

  const body = {
    amount: args.amount,
    currency: args.currency,
    lifetime: args.lifetime ?? 30,
    description: args.description ?? `Order ${args.orderId}`,
    orderId: args.orderId,
    callbackUrl: args.callbackUrl,
    returnUrl: args.returnUrl,
  };

  const res = await fetch(invoiceEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "merchant_api_key": env.OXAPAY_MERCHANT_KEY,
    },
    body: JSON.stringify(body),
  });

  const json = (await res.json().catch(() => null)) as OxaPayInvoiceResponse | null;
  if (!res.ok || !json?.data || json.status !== 200) {
    throw new Error(json?.message ?? `OxaPay invoice failed (HTTP ${res.status})`);
  }
  return json.data;
}

// Legacy inquiry endpoint is still commonly used for status checks
export async function getOxaPayPaymentInfo(trackId: string): Promise<any> {
  if (!env.OXAPAY_MERCHANT_KEY) throw new Error("OXAPAY_MERCHANT_KEY not configured");
  const res = await fetch(`${baseUrl}/merchants/inquiry`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "merchant_api_key": env.OXAPAY_MERCHANT_KEY,
    },
    body: JSON.stringify({ trackId }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`OxaPay inquiry failed (HTTP ${res.status})`);
  return json;
}
