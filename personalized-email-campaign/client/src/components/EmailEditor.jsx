export default function EmailEditor({ subject, setSubject, body, setBody }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">MESSAGE</p>
          <h2>Compose email</h2>
          <p>Use placeholders to personalize each message.</p>
        </div>
      </div>

      <label className="field-label" htmlFor="email-subject">Subject</label>
      <input
        id="email-subject"
        className="form-control custom-input"
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        placeholder="Your subject — use {Name}"
        maxLength={998}
      />

      <label className="field-label message-label" htmlFor="email-body">Message</label>
      <textarea
        id="email-body"
        className="form-control custom-input message-editor"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows="8"
        maxLength={100000}
      />
      <div className="hint">
        <span>Placeholders</span>
        <code>{"{Name}"}</code>
        <code>{"{Email}"}</code>
      </div>
    </section>
  );
}
