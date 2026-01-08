import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthedRequest } from "../auth.js";
import { createOxaPayInvoice } from "../services/oxapay.js";
import { sendMailerooEmail } from "../services/maileroo.js";

export const ordersRouter = Router();

const itemSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().int().min(1),
  price: z.number().positive(),
  image: z.string().optional(),
});

const shippingSchema = z.object({
  name: z.string().min(1),
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1),
  country: z.string().min(1),
  phone: z.string().optional(),
});

const createOrderSchema = z.object({
  email: z.string().email(),
  currency: z.string().default("USD"),
  items: z.array(itemSchema).min(1),
  shipping: shippingSchema,
});

// Create order + OxaPay invoice (recommended path)
ordersRouter.post("/create-oxapay", async (req, res) => {
  const body = createOrderSchema.parse(req.body);

  const totalCents = body.items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0);

  const order = await prisma.order.create({
    data: {
      email: body.email,
      totalCents,
      currency: body.currency,
      paymentProvider: "OXAPAY",
      items: {
        create: body.items.map(i => ({
          productId: i.productId,
          name: i.name,
          quantity: i.quantity,
          priceCents: Math.round(i.price * 100),
          image: i.image,
        })),
      },
      shipping: {
        create: body.shipping,
      },
    },
    include: { items: true, shipping: true },
  });

  const invoice = await createOxaPayInvoice({
    amount: totalCents / 100,
    currency: body.currency,
    orderId: order.id,
    returnUrl: `${process.env.APP_PUBLIC_URL ?? "http://localhost:5173"}/checkout?orderId=${order.id}`,
    callbackUrl: `${process.env.APP_PUBLIC_URL ?? "http://localhost:5173"}/api/webhooks/oxapay`,
    description: `Order ${order.id}`,
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { paymentRef: invoice.trackId, paymentUrl: invoice.paymentUrl },
  });

  // Optional: email “order received / awaiting payment”
  try {
    await sendMailerooEmail({
      to: body.email,
      subject: `Payment link for your order ${order.id}`,
      html: `<p>Thanks for your order.</p><p>Pay here: <a href="${invoice.paymentUrl}">${invoice.paymentUrl}</a></p>`,
    });
  } catch (e) {
    console.warn("Maileroo send failed (non-fatal):", (e as any)?.message);
  }

  res.json({
    orderId: order.id,
    invoice,
  });
});

// Authenticated: get my orders
ordersRouter.get("/", requireAuth, async (req: AuthedRequest, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.userId },
    include: { items: true, shipping: true },
    orderBy: { createdAt: "desc" },
  });

  res.json(orders.map(o => ({
    id: o.id,
    userId: o.userId ?? undefined,
    status: o.status,
    total: o.totalCents / 100,
    currency: o.currency,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map(i => ({ productId: i.productId, name: i.name, quantity: i.quantity, price: i.priceCents/100, image: i.image ?? undefined })),
    shippingAddress: o.shipping ? {
      street: o.shipping.street,
      city: o.shipping.city,
      state: o.shipping.state,
      zip: o.shipping.zip,
      country: o.shipping.country,
    } : undefined,
  })));
});
