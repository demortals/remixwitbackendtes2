import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { sendMailerooEmail } from "../services/maileroo.js";

export const webhooksRouter = Router();

// OxaPay webhook payload varies; capture minimum fields we need
const oxapayWebhookSchema = z.object({
  trackId: z.string().min(1).optional(),
  track_id: z.string().min(1).optional(),
  status: z.string().min(1).optional(),
  amount: z.any().optional(),
  currency: z.any().optional(),
}).passthrough();

webhooksRouter.post("/oxapay", async (req, res) => {
  const payload = oxapayWebhookSchema.parse(req.body);
  const trackId = payload.trackId ?? payload.track_id;
  const status = (payload.status ?? "").toString().toLowerCase();

  if (!trackId) return res.status(400).json({ message: "Missing trackId" });

  const order = await prisma.order.findFirst({ where: { paymentRef: trackId } });
  if (!order) return res.status(404).json({ message: "Order not found" });

  // OxaPay commonly uses statuses like: paid, confirming, underpaid, overpaid, expired, etc.
  const isPaid = status === "paid" || status === "confirmed" || status === "confirming";

  if (isPaid && order.status !== "PAID") {
    await prisma.order.update({ where: { id: order.id }, data: { status: "PAID" } });

    // Rewards: +1 point per $1 (simple starter rule)
    const points = Math.floor(order.totalCents / 100);
    if (order.userId) {
      await prisma.rewardLedger.create({
        data: { userId: order.userId, points, reason: `Order ${order.id} paid` },
      }).catch(() => {});
    }

    // Send confirmation email
    try {
      await sendMailerooEmail({
        to: order.email,
        subject: `Payment received for order ${order.id}`,
        html: `<p>Payment received. We'll process your order shortly.</p><p>Order: ${order.id}</p>`,
      });
    } catch (e) {
      console.warn("Maileroo confirmation failed:", (e as any)?.message);
    }
  }

  res.json({ ok: true });
});
