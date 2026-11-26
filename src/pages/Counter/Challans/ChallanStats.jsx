const STATS = [
  { key: 'transit', label: 'In transit', tone: 'warn' },
  { key: 'delivered', label: 'Delivered', tone: 'ok' },
  { key: 'issue', label: 'Short / damaged', tone: 'bad' },
];

export default function ChallanStats({ challans }) {
  const counts = {
    transit: challans.filter((c) => c.status === 'Dispatched').length,
    delivered: challans.filter((c) => c.status === 'Delivered').length,
    issue: challans.filter((c) => c.status === 'Short' || c.status === 'Damaged').length,
  };

  return (
    <div className="dc-stats">
      {STATS.map((s) => (
        <div className="dc-stat" key={s.key}>
          <small className="dc-stat__label">{s.label}</small>
          <b className={`dc-stat__value dc-stat__value--${s.tone}`}>{counts[s.key]}</b>
        </div>
      ))}
    </div>
  );
}
