import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";

const router = Router();

const CreateCouponSchema = z.object({
  code: z.string().min(1).max(50).transform((s) => s.trim().toUpperCase()),
  discountType: z.string().min(1).max(50), // e.g. "percent" | "fixed"
  discountValue: z.number().positive(),
  minOrderAmount: z.number().nonnegative().optional().default(0),
  maxUses: z.number().int().nonnegative().optional().default(0),
  currentUses: z.number().int().nonnegative().optional().default(0),
  expiresAt: z.string().datetime(),
  description: z.string().max(500).nullable().optional(),
  isActive: z.boolean().optional().default(true),
});

const UpdateCouponSchema = CreateCouponSchema.partial().extend({
  code: z.string().min(1).max(50).transform((s) => s.trim().toUpperCase()).optional(),
});

router.get("/", async (_req, res) => {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: [{ createdAt: "desc" }],
    });
    res.json(coupons);
  } catch (err) {
    console.error("GET /api/coupons failed:", err);
    res.status(500).json({ error: "Failed to load coupons" });
  }
});

router.post("/", async (req, res) => {
  try {
    const data = CreateCouponSchema.parse(req.body);

    const created = await prisma.coupon.create({
      data: {
        code: data.code,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderAmount: data.minOrderAmount ?? 0,
        maxUses: data.maxUses ?? 0,
        currentUses: data.currentUses ?? 0,
        expiresAt: new Date(data.expiresAt),
        description: data.description ?? null,
        isActive: data.isActive ?? true,
      },
    });

    res.status(201).json(created);
  } catch (err) {
    console.error("POST /api/coupons failed:", err);
    res.status(400).json({ error: "Failed to create coupon" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = z.string().cuid().parse(req.params.id);
    const data = UpdateCouponSchema.parse(req.body);

    const updated = await prisma.coupon.update({
      where: { id },
      data: {
        ...(data.code !== undefined ? { code: data.code } : {}),
        ...(data.discountType !== undefined ? { discountType: data.discountType } : {}),
        ...(data.discountValue !== undefined ? { discountValue: data.discountValue } : {}),
        ...(data.minOrderAmount !== undefined ? { minOrderAmount: data.minOrderAmount } : {}),
        ...(data.maxUses !== undefined ? { maxUses: data.maxUses } : {}),
        ...(data.currentUses !== undefined ? { currentUses: data.currentUses } : {}),
        ...(data.expiresAt !== undefined ? { expiresAt: new Date(data.expiresAt) } : {}),
        ...(data.description !== undefined ? { description: data.description ?? null } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });

    res.json(updated);
  } catch (err) {
    console.error("PUT /api/coupons/:id failed:", err);
    res.status(400).json({ error: "Failed to update coupon" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = z.string().cuid().parse(req.params.id);

    await prisma.coupon.delete({ where: { id } });

    res.status(204).send();
  } catch (err) {
    console.error("DELETE /api/coupons/:id failed:", err);
    res.status(400).json({ error: "Failed to delete coupon" });
  }
});

export default router;
