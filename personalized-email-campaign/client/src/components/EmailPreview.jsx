export default function EmailPreview({ recipients, subject, body }) {
  const person = recipients.find((recipient) => recipient.valid);
  const personalize = (template) =>
    String(template ?? "")
      .replaceAll("{Name}", person?.name || "")
      .replaceAll("{Email}", person?.email || "");

  return (
    <section className="panel preview-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">PREVIEW</p>
          <h2>Personalized email</h2>
          <p>Rendered for the first valid recipient.</p>
        </div>
      </div>

      {!person ? (
        <p className="empty">Upload a CSV with a valid recipient to preview the message.</p>
      ) : (
        <div className="mail-preview">
          <div className="mail-label">TO</div>
          <div className="mail-value">{person.name} &lt;{person.email}&gt;</div>
          <div className="mail-label">SUBJECT</div>
          <div className="mail-value subject-preview">{personalize(subject)}</div>
          <hr />
          <div className="mail-body">{personalize(body)}</div>
        </div>
      )}
    </section>
  );
}
