import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";

const router = Router();

const CreateReviewSchema = z.object({
  productId: z.string().cuid().nullable().optional(),
  initials: z.string().min(1).max(10),
  comment: z.string().min(1).max(2000),
  rating: z.number().int().min(1).max(5),
  featured: z.boolean().optional().default(false),
});

const UpdateReviewSchema = CreateReviewSchema.partial().extend({
  productId: z.string().cuid().nullable().optional(),
});

router.get("/", async (req, res) => {
  try {
    const productId = typeof req.query.productId === "string" ? req.query.productId : undefined;

    const reviews = await prisma.review.findMany({
      where: productId ? { productId } : undefined,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });

    res.json(reviews);
  } catch (err) {
    console.error("GET /api/reviews failed:", err);
    res.status(500).json({ error: "Failed to load reviews" });
  }
});

router.post("/", async (req, res) => {
  try {
    const data = CreateReviewSchema.parse(req.body);

    const created = await prisma.review.create({
      data: {
        productId: data.productId ?? null,
        initials: data.initials,
        comment: data.comment,
        rating: data.rating,
        featured: data.featured ?? false,
      },
    });

    res.status(201).json(created);
  } catch (err) {
    console.error("POST /api/reviews failed:", err);
    res.status(400).json({ error: "Failed to create review" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = z.string().cuid().parse(req.params.id);
    const data = UpdateReviewSchema.parse(req.body);

    const updated = await prisma.review.update({
      where: { id },
      data: {
        ...(data.productId !== undefined ? { productId: data.productId } : {}),
        ...(data.initials !== undefined ? { initials: data.initials } : {}),
        ...(data.comment !== undefined ? { comment: data.comment } : {}),
        ...(data.rating !== undefined ? { rating: data.rating } : {}),
        ...(data.featured !== undefined ? { featured: data.featured } : {}),
      },
    });

    res.json(updated);
  } catch (err) {
    console.error("PUT /api/reviews/:id failed:", err);
    res.status(400).json({ error: "Failed to update review" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = z.string().cuid().parse(req.params.id);

    await prisma.review.delete({ where: { id } });

    res.status(204).send();
  } catch (err) {
    console.error("DELETE /api/reviews/:id failed:", err);
    res.status(400).json({ error: "Failed to delete review" });
  }
});

export default router;
