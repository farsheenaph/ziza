import nodemailer from "nodemailer";
import { escapeHtml, personalize, textToHtml } from "../utils/templateEngine.js";

let transporter;
export function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP configuration is incomplete. Set SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS in server/.env.");
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: String(SMTP_SECURE).toLowerCase() === "true",
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000
    });
  }
  return transporter;
}

export async function verifySmtp() {
  await getTransporter().verify();
  return true;
}

export async function sendOne({ recipient, subject, body }) {
  const to = recipient.email;
  const renderedSubject = personalize(subject, recipient);
  const renderedBody = personalize(body, recipient);
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;
  const info = await getTransporter().sendMail({
    from, to, subject: renderedSubject,
    text: renderedBody,
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6">${textToHtml(renderedBody)}</div>`,
    headers: { "X-Mailer": "Ziza Personalized Campaign" }
  });
  return { messageId: info.messageId, accepted: info.accepted?.length > 0 };
}

export async function sendTest({ to, subject, body, sampleName = "Test Recipient" }) {
  const recipient = { name: sampleName, email: to };
  return sendOne({ recipient, subject, body });
}
