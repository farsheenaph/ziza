import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  campaignHistory,
  campaignStatus,
  listRecipients,
  preview,
  sendCampaign,
  testEmail
} from "../controllers/campaignController.js";

const router = Router();
const campaignLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false
});

router.get("/recipients", listRecipients);
router.post("/preview", preview);
router.post("/test-email", campaignLimiter, testEmail);
router.post("/send", campaignLimiter, sendCampaign);
router.get("/status/:campaignId", campaignStatus);
router.get("/history", campaignHistory);

export default router;
