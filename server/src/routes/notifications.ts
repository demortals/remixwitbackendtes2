import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";

const router = Router();

const CreateNotificationSchema = z.object({
  title: z.string().max(200).nullable().optional(),
  message: z.string().min(1).max(5000),
  type: z.string().min(1).max(50).optional().default("info"),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  dismissible: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
  showOnPages: z.array(z.string().min(1)).optional().default(["all"]),
});

const UpdateNotificationSchema = CreateNotificationSchema.partial();

router.get("/", async (req, res) => {
  try {
    const includeInactive = req.query.includeInactive === "true";

    const notifications = await prisma.notification.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: [{ createdAt: "desc" }],
    });

    res.json(notifications);
  } catch (err) {
    console.error("GET /api/notifications failed:", err);
    res.status(500).json({ error: "Failed to load notifications" });
  }
});

router.post("/", async (req, res) => {
  try {
    const data = CreateNotificationSchema.parse(req.body);

    const created = await prisma.notification.create({
      data: {
        title: data.title ?? null,
        message: data.message,
        type: data.type ?? "info",
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        dismissible: data.dismissible ?? true,
        isActive: data.isActive ?? true,
        showOnPages: data.showOnPages ?? ["all"],
      },
    });

    res.status(201).json(created);
  } catch (err) {
    console.error("POST /api/notifications failed:", err);
    res.status(400).json({ error: "Failed to create notification" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = z.string().cuid().parse(req.params.id);
    const data = UpdateNotificationSchema.parse(req.body);

    const updated = await prisma.notification.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title ?? null } : {}),
        ...(data.message !== undefined ? { message: data.message } : {}),
        ...(data.type !== undefined ? { type: data.type } : {}),
        ...(data.startDate !== undefined ? { startDate: new Date(data.startDate) } : {}),
        ...(data.endDate !== undefined ? { endDate: new Date(data.endDate) } : {}),
        ...(data.dismissible !== undefined ? { dismissible: data.dismissible } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.showOnPages !== undefined ? { showOnPages: data.showOnPages } : {}),
      },
    });

    res.json(updated);
  } catch (err) {
    console.error("PUT /api/notifications/:id failed:", err);
    res.status(400).json({ error: "Failed to update notification" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = z.string().cuid().parse(req.params.id);

    await prisma.notification.delete({ where: { id } });

    res.status(204).send();
  } catch (err) {
    console.error("DELETE /api/notifications/:id failed:", err);
    res.status(400).json({ error: "Failed to delete notification" });
  }
});

export default router;
