import { randomUUID } from "node:crypto";
import { sendOne } from "./emailService.js";

const uploads = new Map();
const campaigns = new Map();
const history = [];

export function saveUpload(recipients) {
  const uploadId = randomUUID();
  uploads.set(uploadId, recipients);
  return uploadId;
}

export function getUpload(uploadId) {
  return uploads.get(uploadId);
}

export function getCampaign(campaignId) {
  return campaigns.get(campaignId);
}

export function getHistory() {
  return history.slice();
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createCampaign({ uploadId, subject, body }) {
  const recipients = uploads.get(uploadId);
  if (!recipients) throw new Error("Upload session not found. Please upload the CSV again.");
  const valid = recipients.filter((r) => r.valid);
  if (!valid.length) throw new Error("There are no valid recipients to send to.");

  const campaign = {
    id: randomUUID(),
    uploadId,
    subject,
    body,
    status: "queued",
    createdAt: new Date().toISOString(),
    total: valid.length,
    sent: 0,
    failed: 0,
    recipients: valid.map((recipient) => ({
      name: recipient.name,
      email: recipient.email,
      status: "pending",
      error: ""
    }))
  };

  campaigns.set(campaign.id, campaign);
  history.unshift({ id: campaign.id, createdAt: campaign.createdAt, total: campaign.total, status: "queued" });
  history.length = Math.min(history.length, 50);

  runCampaign(campaign, valid).catch((err) => {
    campaign.status = "failed";
    campaign.error = err.message;
    const entry = history.find((item) => item.id === campaign.id);
    if (entry) entry.status = campaign.status;
  });
  return campaign;
}

async function runCampaign(campaign, recipients) {
  campaign.status = "running";
  for (let i = 0; i < recipients.length; i++) {
    const row = campaign.recipients[i];
    try {
      const result = await sendOne({ recipient: recipients[i], subject: campaign.subject, body: campaign.body });
      if (!result.accepted) throw new Error("SMTP server did not accept this recipient.");

      row.status = "submitted";
      row.messageId = result.messageId;
      campaign.sent++;
    } catch (error) {
      row.status = "failed";
      row.error = error.message;
      campaign.failed++;
    }

    campaign.completed = i + 1;
    if (i < recipients.length - 1) {
      await wait(Math.max(250, Number(process.env.SEND_DELAY_MS) || 1200));
    }
  }
  campaign.status = campaign.failed > 0 ? (campaign.sent > 0 ? "completed-with-errors" : "failed") : "completed";
  const entry = history.find((h) => h.id === campaign.id);
  if (entry) entry.status = campaign.status;
}
