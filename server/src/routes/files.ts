import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth, requireAdmin, type AuthedRequest } from "../auth.js";

export const filesRouter = Router();

// List uploaded files (admin)
filesRouter.get("/", requireAuth, requireAdmin, async (_req: AuthedRequest, res) => {
  const files = await prisma.uploadedFile.findMany({
    orderBy: { uploadedAt: "desc" },
    take: 200,
  });

  res.json(
    files.map((f) => ({
      id: f.id,
      name: f.name,
      url: f.url,
      size: f.size,
      uploadedAt: f.uploadedAt.toISOString(),
      orderId: f.orderId ?? undefined,
      userId: f.userId ?? undefined,
    }))
  );
});

// Stub upload endpoint (so UI doesn't crash)
filesRouter.post("/", requireAuth, requireAdmin, async (_req: AuthedRequest, res) => {
  res.status(501).json({ message: "Uploads not enabled yet" });
});
