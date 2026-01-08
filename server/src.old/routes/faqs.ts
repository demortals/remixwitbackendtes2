import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";

const router = Router();

const CreateFaqSchema = z.object({
  question: z.string().min(1).max(500),
  answer: z.string().min(1).max(5000),
  order: z.number().int().optional().default(0),
});

const UpdateFaqSchema = CreateFaqSchema.partial();

router.get("/", async (_req, res) => {
  try {
    const faqs = await prisma.faq.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    res.json(faqs);
  } catch (err) {
    console.error("GET /api/faqs failed:", err);
    res.status(500).json({ error: "Failed to load FAQs" });
  }
});

router.post("/", async (req, res) => {
  try {
    const data = CreateFaqSchema.parse(req.body);

    const created = await prisma.faq.create({
      data: {
        question: data.question,
        answer: data.answer,
        order: data.order ?? 0,
      },
    });

    res.status(201).json(created);
  } catch (err) {
    console.error("POST /api/faqs failed:", err);
    res.status(400).json({ error: "Failed to create FAQ" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = z.string().cuid().parse(req.params.id);
    const data = UpdateFaqSchema.parse(req.body);

    const updated = await prisma.faq.update({
      where: { id },
      data: {
        ...(data.question !== undefined ? { question: data.question } : {}),
        ...(data.answer !== undefined ? { answer: data.answer } : {}),
        ...(data.order !== undefined ? { order: data.order } : {}),
      },
    });

    res.json(updated);
  } catch (err) {
    console.error("PUT /api/faqs/:id failed:", err);
    res.status(400).json({ error: "Failed to update FAQ" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = z.string().cuid().parse(req.params.id);

    await prisma.faq.delete({ where: { id } });

    res.status(204).send();
  } catch (err) {
    console.error("DELETE /api/faqs/:id failed:", err);
    res.status(400).json({ error: "Failed to delete FAQ" });
  }
});

export default router;
