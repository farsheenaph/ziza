import validator from "validator";
import { parseRecipients } from "../services/csvService.js";
import { saveUpload, getUpload, createCampaign, getCampaign, getHistory } from "../services/campaignService.js";
import { sendTest, verifySmtp } from "../services/emailService.js";
import { personalize } from "../utils/templateEngine.js";

const configuredMaxRecipients = Number(process.env.MAX_RECIPIENTS);
const maxRecipients = Number.isInteger(configuredMaxRecipients) && configuredMaxRecipients > 0
  ? configuredMaxRecipients
  : 200;

function getMessageValidationError(subject, body) {
  if (typeof subject !== "string" || typeof body !== "string" || !subject.trim() || !body.trim()) {
    return "Subject and body are required.";
  }
  if (subject.length > 998) return "Subject must be 998 characters or fewer.";
  if (body.length > 100000) return "Message must be 100,000 characters or fewer.";
  return null;
}

export async function uploadCsv(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: "Choose a CSV file to upload." });

    const recipients = await parseRecipients(req.file.buffer, maxRecipients);
    const uploadId = saveUpload(recipients);
    const valid = recipients.filter((recipient) => recipient.valid).length;

    res.json({
      uploadId,
      recipients,
      summary: {
        total: recipients.length,
        valid,
        invalid: recipients.length - valid
      }
    });
  } catch (error) {
    next(error);
  }
}

export function listRecipients(req, res) {
  const recipients = getUpload(req.query.uploadId);
  if (!recipients) return res.status(404).json({ error: "Upload session not found." });
  res.json({ recipients });
}

export function preview(req, res) {
  const { uploadId, subject, body } = req.body || {};
  const recipients = getUpload(uploadId);
  if (!recipients) return res.status(404).json({ error: "Upload session not found." });

  const validationError = getMessageValidationError(subject, body);
  if (validationError) return res.status(400).json({ error: validationError });

  const previews = recipients
    .filter((recipient) => recipient.valid)
    .slice(0, 20)
    .map((recipient) => ({
      name: recipient.name,
      email: recipient.email,
      subject: personalize(subject, recipient),
      body: personalize(body, recipient)
    }));

  res.json({ previews });
}

export async function testEmail(req, res, next) {
  try {
    const { to, subject, body } = req.body || {};
    const recipientAddress = typeof to === "string" ? to.trim() : "";
    if (!validator.isEmail(recipientAddress)) return res.status(400).json({ error: "Enter a valid test email address." });

    const validationError = getMessageValidationError(subject, body);
    if (validationError) return res.status(400).json({ error: validationError });

    await verifySmtp();
    const result = await sendTest({ to: recipientAddress, subject, body });
    res.json({ message: "Test email accepted by SMTP server.", messageId: result.messageId });
  } catch (error) {
    next(error);
  }
}

export async function sendCampaign(req, res, next) {
  try {
    const { uploadId, subject, body } = req.body || {};
    const recipients = getUpload(uploadId);
    if (!recipients) return res.status(404).json({ error: "Upload session not found. Upload CSV again." });

    if (!recipients.some((recipient) => recipient.valid)) {
      return res.status(400).json({ error: "There are no valid recipients to send to." });
    }

    const validationError = getMessageValidationError(subject, body);
    if (validationError) return res.status(400).json({ error: validationError });

    await verifySmtp();
    const campaign = createCampaign({ uploadId, subject, body });
    res.status(202).json({ campaignId: campaign.id, message: "Campaign started.", campaign });
  } catch (error) {
    next(error);
  }
}

export function campaignStatus(req, res) {
  const campaign = getCampaign(req.params.campaignId);
  if (!campaign) return res.status(404).json({ error: "Campaign not found." });
  res.json({ campaign });
}

export function campaignHistory(req, res) {
  res.json({ history: getHistory() });
}
