import { rupee, fmtDate } from "./CreditNoteData";

// Label of the forward action for each status
const ADVANCE_LABEL = {
  Draft: "Submit",
  "Pending Approval": "Approve",
  Approved: "Approve & issue",
};


export default function CreditNoteList({ notes, onCreate, onOpen, onAdvance, onCancelNote }) {
  const issued = notes.filter((n) => n.status === "Issued");
  const awaiting = notes.filter(
    (n) => n.status === "Pending Approval" || n.status === "Approved"
  );
  const creditedValue = issued.reduce((sum, n) => sum + n.totals.total, 0);

  return (
    <main className="cnx-page">
      <div className="cnx-head">
        <h1 className="cnx-title">Credit notes</h1>
        <button type="button" className="cnx-btn cnx-btn--primary" onClick={onCreate}>
          + Create credit note
        </button>
      </div>

      <p className="cnx-intro">
        Linked to the original invoice (GST Rule 53). The GST reduction must be reported by 30
        November after the financial year of the supply (Section 34(2)). Issued notes are locked;
        use Cancel with a reason to correct.
      </p>

      <div className="cnx-stats">
        <div className="cnx-panel">
          <small className="cnx-stat-label">Issued</small>
          <b className="cnx-stat-value">{issued.length}</b>
        </div>
        <div className="cnx-panel">
          <small className="cnx-stat-label">Awaiting action</small>
          <b className="cnx-stat-value cnx-stat-value--warn">{awaiting.length}</b>
        </div>
        <div className="cnx-panel">
          <small className="cnx-stat-label">Credited value</small>
          <b className="cnx-stat-value">{rupee(creditedValue)}</b>
        </div>
      </div>

      <section className="cnx-panel">
        <div className="cnx-scroll">
          <table className="cnx-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Date</th>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Reason</th>
                <th>Total</th>
                <th>Status</th>
                <th>Report by</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {notes.length === 0 ? (
                <tr>
                  <td colSpan={9} className="cnx-muted">
                    No credit notes yet.
                  </td>
                </tr>
              ) : (
                notes.map((n) => (
                  <tr key={n.no}>
                    <td>
                      <button type="button" className="cnx-link" onClick={() => onOpen(n.no)}>
                        {n.no}
                      </button>
                    </td>
                    <td>{fmtDate(n.date)}</td>
                    <td>{n.invoiceId}</td>
                    <td>{n.customer}</td>
                    <td>{n.reason}</td>
                    <td className="cnx-mono">{rupee(n.totals.total)}</td>
                    <td>
                      <span className="cnx-tag">{n.status}</span>
                    </td>
                    <td>{fmtDate(n.reportBy)}</td>
                    <td>
                      <div className="cnx-row-actions">
                        {ADVANCE_LABEL[n.status] && (
                          <button
                            type="button"
                            className="cnx-btn cnx-btn--primary cnx-btn--sm"
                            onClick={() => onAdvance(n.no)}
                          >
                            {ADVANCE_LABEL[n.status]}
                          </button>
                        )}
                        {n.status !== "Cancelled" && (
                          <button
                            type="button"
                            className="cnx-btn cnx-btn--ghost cnx-btn--sm"
                            onClick={() => onCancelNote(n.no)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}