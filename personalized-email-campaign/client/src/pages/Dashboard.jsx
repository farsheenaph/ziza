import { useEffect, useRef, useState } from "react";
import CampaignStats from "../components/CampaignStats.jsx";
import CsvUploader from "../components/CsvUploader.jsx";
import EmailEditor from "../components/EmailEditor.jsx";
import EmailPreview from "../components/EmailPreview.jsx";
import RecipientTable from "../components/RecipientTable.jsx";
import SendingProgress from "../components/SendingProgress.jsx";
import { getCampaignStatus, sendTestEmail, startCampaign, uploadCsv } from "../services/api.js";

const defaultSubject = "Welcome to Ziza's First Coding Round!";
const defaultBody = `Dear {Name},

Welcome to Ziza's First Coding Round!

We are excited to have you participate. Best of luck!

Regards,
Team Ziza`;
const terminalStatuses = new Set(["completed", "completed-with-errors", "failed"]);

function getErrorMessage(error) {
  return error.response?.data?.error || error.message || "An unexpected error occurred.";
}

export default function Dashboard() {
  const [fileBusy, setFileBusy] = useState(false);
  const [uploadId, setUploadId] = useState("");
  const [recipients, setRecipients] = useState([]);
  const [summary, setSummary] = useState(null);
  const [subject, setSubject] = useState(defaultSubject);
  const [body, setBody] = useState(defaultBody);
  const [campaign, setCampaign] = useState(null);
  const [testTo, setTestTo] = useState("");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const pollTimeout = useRef(null);

  function stopCampaignPolling() {
    if (pollTimeout.current) {
      window.clearTimeout(pollTimeout.current);
      pollTimeout.current = null;
    }
  }

  useEffect(() => stopCampaignPolling, []);

  function notify(type, text) {
    setNotice({ type, text });
  }

  async function handleUpload(file) {
    stopCampaignPolling();
    setFileBusy(true);
    setNotice(null);
    setCampaign(null);

    try {
      const data = await uploadCsv(file);
      setUploadId(data.uploadId);
      setRecipients(data.recipients);
      setSummary(data.summary);
      notify(
        "success",
        `CSV loaded. ${data.summary.valid} valid recipient(s), ${data.summary.invalid} invalid.`
      );
    } catch (error) {
      setUploadId("");
      setRecipients([]);
      setSummary(null);
      notify("error", getErrorMessage(error));
    } finally {
      setFileBusy(false);
    }
  }

  async function handleTest() {
    if (!testTo.trim()) {
      notify("error", "Enter an address to receive the test email.");
      return;
    }

    setBusy(true);
    try {
      const result = await sendTestEmail({ to: testTo, subject, body });
      notify("success", result.message);
    } catch (error) {
      notify("error", getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function pollCampaign(campaignId) {
    try {
      const { campaign: updatedCampaign } = await getCampaignStatus(campaignId);
      setCampaign(updatedCampaign);

      if (terminalStatuses.has(updatedCampaign.status)) {
        pollTimeout.current = null;
        return;
      }

      pollTimeout.current = window.setTimeout(() => pollCampaign(campaignId), 1000);
    } catch (error) {
      pollTimeout.current = null;
      notify("error", `Campaign status could not be refreshed. ${getErrorMessage(error)}`);
    }
  }

  async function handleSend() {
    if (!uploadId) {
      notify("error", "Upload and validate a CSV first.");
      return;
    }
    if (!summary?.valid) {
      notify("error", "There are no valid recipients to process.");
      return;
    }
    if (!window.confirm("Send individual emails to all valid recipients now?")) return;

    stopCampaignPolling();
    setBusy(true);
    try {
      const result = await startCampaign({ uploadId, subject, body });
      setCampaign(result.campaign);
      notify("success", result.message);
      pollTimeout.current = window.setTimeout(() => pollCampaign(result.campaignId), 1000);
    } catch (error) {
      notify("error", getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="dashboard">
      <div className="page-intro">
        <p className="eyebrow">EMAIL CAMPAIGN</p>
        <h1>Prepare and send a campaign</h1>
        <p>Import recipients, review your message, and send emails individually.</p>
      </div>

      {notice && (
        <div className={`notice notice-${notice.type}`} role="alert">
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notification">
            ×
          </button>
        </div>
      )}

      <CampaignStats summary={summary} campaign={campaign} />

      <div className="workspace-grid">
        <div className="left-column">
          <CsvUploader onFile={handleUpload} loading={fileBusy} />
          <RecipientTable recipients={recipients} />
          <EmailEditor
            subject={subject}
            setSubject={setSubject}
            body={body}
            setBody={setBody}
          />
        </div>

        <div className="right-column">
          <EmailPreview recipients={recipients} subject={subject} body={body} />

          <section className="panel send-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">SEND</p>
                <h2>Launch campaign</h2>
                <p>Send one message per valid recipient.</p>
              </div>
            </div>

            <label className="field-label" htmlFor="test-recipient">
              Test recipient email
            </label>
            <div className="test-row">
              <input
                id="test-recipient"
                className="form-control custom-input"
                type="email"
                value={testTo}
                onChange={(event) => setTestTo(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
              <button
                className="btn btn-secondary"
                type="button"
                disabled={busy || fileBusy}
                onClick={handleTest}
              >
                Send test
              </button>
            </div>

            <button
              className="btn launch-btn"
              type="button"
              onClick={handleSend}
              disabled={busy || fileBusy}
            >
              {busy ? "Working…" : "Send campaign"}
            </button>
            <p className="safe-note">
              Each recipient receives a separate email and cannot see other addresses.
            </p>
          </section>
        </div>
      </div>

      <SendingProgress campaign={campaign} />
      <footer className="page-footer">Ziza Campaigns · React · Node.js · SMTP</footer>
    </main>
  );
}
