export default function CampaignStats({ summary, campaign }) {
  const stats = [
    { label: "Recipients", value: summary?.total ?? 0 },
    { label: "Valid", value: summary?.valid ?? 0 },
    { label: "Sent", value: campaign?.sent ?? "—" },
    { label: "Failed", value: campaign?.failed ?? 0 }
  ];
  return (
    <section className="stats-grid" aria-label="Campaign summary">
      {stats.map(({ label, value }) => (
        <div className="stat-card" key={label}>
          <span className="stat-label">{label}</span>
          <strong className="stat-value">{value}</strong>
        </div>
      ))}
    </section>
  );
}
