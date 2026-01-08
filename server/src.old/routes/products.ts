import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth, requireAdmin, type AuthedRequest } from "../auth.js";

export const productsRouter = Router();

// Public: list products
productsRouter.get("/", async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const inStock = req.query.inStock === "true" ? true : req.query.inStock === "false" ? false : undefined;

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(category ? { category } : {}),
      ...(search ? { name: { contains: search, mode: "insensitive" } } : {}),
      ...(inStock !== undefined ? { stockQuantity: inStock ? { gt: 0 } : 0 } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  res.json(products.map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.priceCents / 100,
    originalPrice: p.originalPriceCents ? p.originalPriceCents / 100 : undefined,
    discountPercent: p.discountPercent ?? undefined,
    image: p.image,
    category: p.category,
    rating: p.rating ?? undefined,
    reviews: p.reviews ?? undefined,
    stockQuantity: p.stockQuantity ?? undefined,
    inStock: (p.stockQuantity ?? 0) > 0,
  })));
});

// Public: get product
productsRouter.get("/:id", async (req, res) => {
  const p = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!p || !p.isActive) return res.status(404).json({ message: "Not found" });
  res.json({
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.priceCents / 100,
    originalPrice: p.originalPriceCents ? p.originalPriceCents / 100 : undefined,
    discountPercent: p.discountPercent ?? undefined,
    image: p.image,
    category: p.category,
    rating: p.rating ?? undefined,
    reviews: p.reviews ?? undefined,
    stockQuantity: p.stockQuantity ?? undefined,
    inStock: (p.stockQuantity ?? 0) > 0,
  });
});

// Admin: create/update/delete
const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().default(""),
  price: z.number().positive(),
  originalPrice: z.number().positive().optional(),
  discountPercent: z.number().int().min(0).max(100).optional(),

  // ✅ allow no image for now (until /api/files exists)
  image: z.string().min(1).optional(),

  // ✅ keep required (recommended)
  category: z.string().min(1),

  rating: z.number().min(0).max(5).optional(),
  reviews: z.number().int().min(0).optional(),
  stockQuantity: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

productsRouter.post("/", requireAuth, requireAdmin, async (req: AuthedRequest, res) => {
  const result = productSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: "Validation error", issues: result.error.issues });
  }

  const body = result.data;

  const p = await prisma.product.create({
    data: {
      name: body.name,
      description: body.description ?? "",
      priceCents: Math.round(body.price * 100),
      originalPriceCents: body.originalPrice ? Math.round(body.originalPrice * 100) : null,
      discountPercent: body.discountPercent ?? null,

      // ✅ if omitted, store null (requires Prisma image field nullable)
      image: body.image ?? null,

      category: body.category,
      rating: body.rating ?? null,
      reviews: body.reviews ?? null,
      stockQuantity: body.stockQuantity ?? null,
      isActive: body.isActive ?? true,
    },
  });

  res.status(201).json({ id: p.id });
});

productsRouter.put("/:id", requireAuth, requireAdmin, async (req: AuthedRequest, res) => {
  const result = productSchema.partial().safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: "Validation error", issues: result.error.issues });
  }
  const body = result.data;

  const p = await prisma.product.update({
    where: { id: req.params.id },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.description !== undefined ? { description: body.description ?? "" } : {}),
      ...(body.price !== undefined ? { priceCents: Math.round(body.price * 100) } : {}),
      ...(body.originalPrice !== undefined
        ? { originalPriceCents: body.originalPrice ? Math.round(body.originalPrice * 100) : null }
        : {}),
      ...(body.discountPercent !== undefined ? { discountPercent: body.discountPercent ?? null } : {}),

      // if image omitted, don't touch it; if provided, allow null to clear it (optional)
      ...(body.image !== undefined ? { image: body.image ?? null } : {}),

      ...(body.category !== undefined ? { category: body.category } : {}),
      ...(body.rating !== undefined ? { rating: body.rating ?? null } : {}),
      ...(body.reviews !== undefined ? { reviews: body.reviews ?? null } : {}),
      ...(body.stockQuantity !== undefined ? { stockQuantity: body.stockQuantity ?? null } : {}),
      ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
    },
  });

  res.json({ id: p.id });
});

productsRouter.delete("/:id", requireAuth, requireAdmin, async (_req, res) => {
  await prisma.product.update({ where: { id: _req.params.id }, data: { isActive: false } });
  res.json({ ok: true });
});
