import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { ZodError } from "zod";

import { env } from "./env.js";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";
import { webhooksRouter } from "./routes/webhooks.js";
import { rewardsRouter } from "./routes/rewards.js";
import { paymentsRouter } from "./routes/payments.js";
import { filesRouter } from "./routes/files.js"; // ✅ REQUIRED
import reviewsRouter from "./routes/reviews.js";
import faqsRouter from "./routes/faqs.js";
import notificationsRouter from "./routes/notifications.js";
import couponsRouter from "./routes/coupons.js";
const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));


app.get("/api/health", (_req, res) => res.json({ ok: true }));


// ✅ Serve uploaded files (public URLs)
app.use("/uploads", express.static(path.resolve("/app/uploads")));

// ✅ API routes
app.use("/api/auth", authRouter);
app.use("/api/files", filesRouter);     // ✅ THIS FIXES YOUR UI
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/webhooks", webhooksRouter);
app.use("/api/rewards", rewardsRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/faqs", faqsRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/coupons", couponsRouter);

// ✅ Global error handler (Zod-safe)
app.use(
  (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof ZodError || err?.name === "ZodError") {
      return res.status(400).json({
        message: "Validation error",
        issues: err.issues ?? err.errors ?? [],
      });
    }

    console.error(err);
    return res.status(500).json({ message: err?.message ?? "Server error" });
  }
);

app.listen(env.PORT, () => {
  console.log(`API listening on :${env.PORT}`);
});