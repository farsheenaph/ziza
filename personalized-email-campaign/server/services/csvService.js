import csv from "csv-parser";
import { Readable } from "node:stream";
import validator from "validator";

const normalizeHeader = (header) => header.trim().toLowerCase().replace(/[\s_-]+/g, "");
const csvError = (message) => Object.assign(new Error(message), { status: 400 });

export async function parseRecipients(buffer, maxRecipients = 200) {
  return new Promise((resolve, reject) => {
    const rows = [];
    const parser = csv();
    let nameHeader;
    let emailHeader;

    parser.on("headers", (headers) => {
      const normalized = headers.map(normalizeHeader);
      const nameIndex = normalized.findIndex((header) => header === "name" || header === "fullname");
      const emailIndex = normalized.findIndex((header) => ["email", "emailid", "emailaddress"].includes(header));

      if (nameIndex < 0 || emailIndex < 0) {
        parser.destroy(csvError('CSV must contain "Name" and "Email ID" columns.'));
        return;
      }

      nameHeader = headers[nameIndex];
      emailHeader = headers[emailIndex];
    });

    parser.on("data", (row) => {
      if (rows.length >= maxRecipients) {
        parser.destroy(csvError(`CSV exceeds the configured limit of ${maxRecipients} recipients.`));
        return;
      }

      const name = String(row[nameHeader] ?? "").trim();
      const email = String(row[emailHeader] ?? "").trim();
      const validName = name.length > 0 && name.length <= 150;
      const validEmail = validator.isEmail(email, { allow_display_name: false });
      rows.push({
        name,
        email,
        valid: validName && validEmail,
        reason: !validName ? "Name is missing or too long" : (!validEmail ? "Invalid email address" : "")
      });
    });

    parser.on("error", reject);
    parser.on("end", () => {
      const seen = new Set();
      for (const row of rows) {
        const key = row.email.toLowerCase();
        if (key && seen.has(key)) {
          row.valid = false;
          row.reason = "Duplicate email address in this CSV";
        } else if (key) {
          seen.add(key);
        }
      }

      if (!rows.length) {
        reject(csvError("CSV contains no recipient rows."));
        return;
      }

      resolve(rows);
    });

    Readable.from([buffer.toString("utf8").replace(/^\uFEFF/, "")]).pipe(parser);
  });
}
