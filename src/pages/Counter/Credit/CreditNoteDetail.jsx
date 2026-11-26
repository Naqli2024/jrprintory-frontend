import { COMPANY, rupee, fmtDate } from "./CreditNoteData";

/**
 * Props:
 *  - note
 *  - onBack()
 */
export default function CreditNoteDetail({ note, onBack }) {
  const lines = note.lines.filter((l) => l.qty > 0);

  return (
    <main className="cnx-page">
      <div className="cnx-head cnx-noprint">
        <button type="button" className="cnx-btn cnx-btn--ghost cnx-btn--sm" onClick={onBack}>
          ← Back
        </button>
        <button
          type="button"
          className="cnx-btn cnx-btn--primary cnx-btn--sm"
          onClick={() => window.print()}
        >
          Print / Save PDF
        </button>
      </div>

      <div className="cnx-paper">
        <h2 className="cnx-paper-title">CREDIT NOTE</h2>

        <p>
          <b>{COMPANY.name}</b> · GSTIN {COMPANY.gstin}
          <br />
          {COMPANY.address}
        </p>

        <p>
          No: <b>{note.no}</b> · Date: {fmtDate(note.date)}
          <br />
          Against invoice: <b>{note.invoiceId}</b> dated {fmtDate(note.invoiceDate)}
          <br />
          Customer: {note.customer}
          <br />
          Reason: {note.reason} · Status: {note.status}
        </p>

        <table className="cnx-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>HSN</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>GST</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <td>{l.item}</td>
                <td>{l.hsn}</td>
                <td>{l.qty}</td>
                <td>{rupee(l.rate)}</td>
                <td>{l.gst}%</td>
                <td>{rupee(l.qty * l.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="cnx-paper-totals">
          Taxable {rupee(note.totals.taxable)}
          <br />
          GST {rupee(note.totals.gst)}
          <br />
          <b>Total credit {rupee(note.totals.total)}</b>
        </p>

        {note.remarks && <p>Remarks: {note.remarks}</p>}
      </div>

      <section className="cnx-panel cnx-noprint">
        <h2 className="cnx-subtitle">Audit trail</h2>
        {note.audit.map((a, i) => (
          <div key={i} className="cnx-muted cnx-audit-item">
            {fmtDate(a.date)} · {a.text}
          </div>
        ))}
      </section>
    </main>
  );
}