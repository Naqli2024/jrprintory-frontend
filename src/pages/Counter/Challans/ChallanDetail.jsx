import ChallanDocument from './ChallanDocument';
import ChallanAuditTrail from './ChallanAuditTrail';

export default function ChallanDetail({ challan, company, onBack }) {
  return (
    <main className="dc-page">
      <div className="dc-page__head dc-noprint">
        <button className="dc-btn dc-btn--outline dc-btn--sm" onClick={onBack}>← Back</button>
        <button className="dc-btn dc-btn--sm" onClick={() => window.print()}>
          Print / Save PDF
        </button>
      </div>

      <ChallanDocument challan={challan} company={company} />
      {/* audit events are stored newest-first */}
      <ChallanAuditTrail events={challan.audit || []} />
    </main>
  );
}