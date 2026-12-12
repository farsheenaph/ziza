export default function RecipientTable({ recipients }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">AUDIENCE</p>
          <h2>Recipients</h2>
          <p>Review addresses before sending.</p>
        </div>
        <span className="count">{recipients.length} rows</span>
      </div>

      {!recipients.length ? (
        <p className="empty">Your recipients will appear here after you upload a CSV.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email address</th>
                <th scope="col">Validation</th>
              </tr>
            </thead>
            <tbody>
              {recipients.map((recipient, index) => (
                <tr key={`${recipient.email}-${index}`}>
                  <td>{recipient.name || "—"}</td>
                  <td>{recipient.email || "—"}</td>
                  <td>
                    <span className={`status ${recipient.valid ? "valid" : "invalid"}`}>
                      {recipient.valid ? "Valid" : recipient.reason}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
