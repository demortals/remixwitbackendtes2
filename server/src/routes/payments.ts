import { Router } from "express";
import { z } from "zod";
import { createOxaPayInvoice, getOxaPayPaymentInfo } from "../services/oxapay.js";

export const paymentsRouter = Router();

paymentsRouter.post("/oxapay/invoice", async (req, res) => {
  const body = z.object({
    amount: z.number().positive(),
    currency: z.string().default("USD"),
    orderId: z.string().optional(),
    returnUrl: z.string().url(),
    callbackUrl: z.string().url(),
    lifetime: z.number().int().min(15).max(2880).optional(),
    description: z.string().optional(),
  }).parse(req.body);

  const invoice = await createOxaPayInvoice({
    amount: body.amount,
    currency: body.currency,
    orderId: body.orderId ?? `tmp-${Date.now()}`,
    returnUrl: body.returnUrl,
    callbackUrl: body.callbackUrl,
    lifetime: body.lifetime,
    description: body.description,
  });

  res.json(invoice);
});

paymentsRouter.post("/oxapay/inquiry", async (req, res) => {
  const body = z.object({ trackId: z.string().min(1) }).parse(req.body);
  const info = await getOxaPayPaymentInfo(body.trackId);
  res.json(info);
});
