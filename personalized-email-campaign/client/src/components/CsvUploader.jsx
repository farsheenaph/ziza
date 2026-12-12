export default function CsvUploader({ onFile, loading }) {
  function handleChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFile(file);
  }

  return (
    <section className="panel upload-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">RECIPIENTS</p>
          <h2>Import a CSV</h2>
          <p>Use a file with Name and Email ID columns.</p>
        </div>
      </div>
      <input
        className="visually-hidden"
        id="recipient-file"
        type="file"
        accept=".csv,text/csv"
        disabled={loading}
        onChange={handleChange}
      />
      <label className="dropzone" htmlFor="recipient-file">
        <strong>{loading ? "Validating CSV…" : "Choose a CSV file"}</strong>
        <span>CSV format · Maximum file size 2 MB</span>
      </label>
      <div className="hint">
        <span>Required headers</span>
        <code>Name</code>
        <code>Email ID</code>
      </div>
    </section>
  );
}
