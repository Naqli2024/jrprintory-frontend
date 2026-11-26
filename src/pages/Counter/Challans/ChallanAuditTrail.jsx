export default function ChallanAuditTrail({ events }) {
  return (
    <section className="dc-panel dc-audit dc-noprint">
      <h2 className="dc-audit__title">Audit trail</h2>
      {events.map((e, i) => (
        <div className="dc-audit__item" key={i}>
          {e.date} · {e.text}
        </div>
      ))}
    </section>
  );
}
