# Ziza Personalized Email Campaign

A local interview/demo application with React + Vite frontend and Node.js + Express backend. CSV recipients are validated, templates are personalized, and campaigns are submitted one recipient at a time through SMTP.

## Features

- CSV upload (`Name`, `Email ID` headers; also accepts `Email`, `Email Address`, `Full Name`)
- Duplicate and invalid-row detection
- Dynamic `{Name}` and `{Email}` placeholders
- Live message preview and SMTP test email
- Individual SMTP sends, status table, progress polling
- SMTP secrets stay on the backend

## Requirements

- Node.js 18+ (recommended Node 20 LTS)
- npm
- Gmail account with 2-Step Verification and an App Password, or another SMTP provider

## Run locally

Open two terminal windows from the project root.

### 1. Configure backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM`. Do not commit `.env`.

### 2. Start API

```bash
npm run dev
```

API defaults to `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 3. Start React

In another terminal:

```bash
cd client
npm install
npm run dev
```

Open the Vite URL shown, normally `http://localhost:5173`.

## Gmail App Password

1. Sign in to the Google Account that will send the campaign.
2. Enable 2-Step Verification.
3. Open Google Account Security and locate **App passwords** (availability may depend on account/workspace policy).
4. Create an app password for this local application and copy it.
5. Put the 16-character app password in `SMTP_PASS`; use your Gmail address for `SMTP_USER`.
6. Use `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`.
7. Restart the backend after editing `.env`.

Do not use your normal Google account password. Never share or commit the app password.

## CSV format

```csv
Name,Email ID
Taylor,taylor@example.com
Morgan,morgan@example.com
```

The upload parser accepts common variations of the email header, such as `Email`, `Email Address`, and `Email ID`. Names and email values are trimmed. Duplicate addresses (case-insensitive) are marked invalid.

## Demonstration flow

1. Upload `sample.csv`.
2. Inspect valid/invalid recipients.
3. Customize subject and body with `{Name}`.
4. Send a test email to your own inbox.
5. Review recipient status and progress.
6. Only after reviewing consent, addresses, template, and provider limits, launch the campaign.

## API

- `GET /api/health`
- `POST /api/campaign/upload` (multipart form field `file`)
- `GET /api/campaign/recipients?uploadId=...`
- `POST /api/campaign/preview`
- `POST /api/campaign/test-email`
- `POST /api/campaign/send`
- `GET /api/campaign/status/:campaignId`
- `GET /api/campaign/history`

## Environment

See `server/.env.example`. Optional `VITE_API_URL` can be set in `client/.env` (e.g. `http://localhost:5000/api`).

## Troubleshooting

- **Invalid login / 535**: verify App Password, 2-Step Verification, SMTP username, and account policy.
- **Connection timeout**: check network/firewall and SMTP host/port.
- **CSV headers missing**: ensure first row contains `Name` and `Email ID`; save as UTF-8 CSV.
- **CORS**: set `CLIENT_ORIGIN` to the exact frontend origin and restart API.
- **Upload session not found**: sessions are in memory; re-upload after backend restart.
- **Campaign history disappears**: demo campaign/upload state is memory-only and resets when server restarts.

## Design limitations and production hardening

This interview demo uses in-memory campaign state, so it is not durable across process restarts and does not provide distributed locking. For production, use a database (SQLite/Postgres), persistent idempotency keys, authentication/authorization, a durable queue (e.g. BullMQ), CSRF/security headers, audit logs, unsubscribe/consent management where applicable, and provider-specific throttling. A `submitted` status means the SMTP server accepted the message for processing; it is not proof of inbox delivery. The test endpoint validates SMTP and submits a message. Campaign sends call SMTP for every valid recipient.

Only send expected/consented communications and honor provider limits.
