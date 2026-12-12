import express from "express";
import cors from "cors";
import multer from "multer";
import rateLimit from "express-rate-limit";
import campaignRoutes from "./routes/campaignRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { uploadCsv } from "./controllers/campaignController.js";

const app = express();
app.set("trust proxy", 1);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
const uploadLimiter = rateLimit({ windowMs: 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = file.originalname.toLowerCase().endsWith(".csv") || file.mimetype === "text/csv";
    if (!ok) {
      const error = new Error("Only CSV files are accepted.");
      error.status = 400;
      cb(error);
      return;
    }
    cb(null, true);
  }
});
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.post("/api/campaign/upload", uploadLimiter, upload.single("file"), uploadCsv);
app.use("/api/campaign", campaignRoutes);
app.use((req, res) => res.status(404).json({ error: "API route not found." }));
app.use(errorHandler);
export default app;
