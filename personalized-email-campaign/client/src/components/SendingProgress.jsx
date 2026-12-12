export default function SendingProgress({ campaign }) {
  if (!campaign) return null;
  const completed = campaign.completed || 0;
  const percentage = campaign.total ? Math.round((completed / campaign.total) * 100) : 0;

  return (
    <section className="panel progress-panel" aria-live="polite">
      <div className="section-heading">
        <div>
          <p className="eyebrow">CAMPAIGN STATUS</p>
          <h2>Sending progress</h2>
          <p>{campaign.status.replaceAll("-", " ")}</p>
        </div>
      </div>

      <div
        className="progress"
        role="progressbar"
        aria-label="Campaign sending progress"
        aria-valuemin="0"
        aria-valuemax={campaign.total}
        aria-valuenow={completed}
      >
        <div className="progress-bar" style={{ width: `${percentage}%` }} />
      </div>
      <div className="progress-meta">
        <span>{completed} of {campaign.total} processed</span>
        <strong>{percentage}%</strong>
      </div>

      {campaign.error && <p className="campaign-error">{campaign.error}</p>}

      <div className="table-wrap progress-table">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Recipient</th>
              <th scope="col">Email address</th>
              <th scope="col">Status</th>
              <th scope="col">Details</th>
            </tr>
          </thead>
          <tbody>
            {campaign.recipients.map((recipient) => (
              <tr key={recipient.email}>
                <td>{recipient.name}</td>
                <td>{recipient.email}</td>
                <td>
                  <span
                    className={`status ${
                      recipient.status === "failed"
                        ? "invalid"
                        : recipient.status === "pending"
                          ? "pending"
                          : "valid"
                    }`}
                  >
                    {recipient.status}
                  </span>
                </td>
                <td className="error-detail">{recipient.error || recipient.messageId || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
