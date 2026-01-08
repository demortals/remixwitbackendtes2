import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthedRequest } from "../auth.js";

export const rewardsRouter = Router();

rewardsRouter.get("/balance", requireAuth, async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const agg = await prisma.rewardLedger.aggregate({
    where: { userId },
    _sum: { points: true },
  });
  res.json({ points: agg._sum.points ?? 0 });
});
