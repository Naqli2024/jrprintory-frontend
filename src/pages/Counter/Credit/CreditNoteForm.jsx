import { useState } from "react";
import {
  INVOICES,
  REASONS,
  CREDIT_TYPES,
  SETTLEMENTS,
  today,
  rupee,
  calcTotals,
  alreadyCredited,
} from "./CreditNoteData";

const emptyForm = () => ({
  invoiceId: "",
  date: today(),
  reason: REASONS[0],
  creditType: CREDIT_TYPES[0],
  settlement: SETTLEMENTS[0],
  remarks: "",
});

export default function CreditNoteForm({ notes = [], onSave, onCancel }) {
  const [form, setForm] = useState(emptyForm());
  const [qtys, setQtys] = useState([]);

  const invoice = INVOICES.find((i) => i.id === form.invoiceId);
  const credited = invoice
    ? invoice.lines.map((_, i) => alreadyCredited(notes, invoice.id, i))
    : [];
  const eligible = invoice ? invoice.lines.map((l, i) => l.qty - credited[i]) : [];

  const rows = invoice
    ? invoice.lines.map((l, i) => ({ ...l, qty: qtys[i] || 0 }))
    : [];
  const totals = calcTotals(rows);

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const pickInvoice = (e) => {
    const id = e.target.value;
    const inv = INVOICES.find((i) => i.id === id);
    setForm((prev) => ({ ...prev, invoiceId: id }));
    setQtys(
      inv
        ? inv.lines.map((l, i) =>
            form.creditType === "Full" ? l.qty - alreadyCredited(notes, id, i) : 0
          )
        : []
    );
  };

  const pickType = (e) => {
    const type = e.target.value;
    setForm((prev) => ({ ...prev, creditType: type }));
    if (invoice) setQtys(type === "Full" ? eligible.slice() : eligible.map(() => 0));
  };

  const changeQty = (i, raw) => {
    const v = Math.max(0, Math.min(eligible[i], Number(raw) || 0));
    setQtys((prev) => prev.map((q, idx) => (idx === i ? v : q)));
  };

  const submit = (status) => {
    if (!invoice) {
      alert("Please select the original invoice.");
      return;
    }
    if (status !== "Draft" && totals.total <= 0) {
      alert("Enter a credit quantity for at least one line.");
      return;
    }
    onSave({ ...form, lines: rows }, status);
  };

  return (
    <main className="cnx-page">
      <div className="cnx-head">
        <h1 className="cnx-title">New credit note</h1>
      </div>

      <section className="cnx-panel">
        <div className="cnx-fields">
          <div className="cnx-field">
            <label className="cnx-label">Original invoice</label>
            <select className="cnx-input" value={form.invoiceId} onChange={pickInvoice}>
              <option value="">Select…</option>
              {INVOICES.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.id} · {inv.customer} · {rupee(inv.total)}
                </option>
              ))}
            </select>
          </div>

          <div className="cnx-field">
            <label className="cnx-label">Customer</label>
            <div className="cnx-muted cnx-static">
              {invoice ? invoice.customer : "Inherited from invoice"}
            </div>
          </div>

          <div className="cnx-field">
            <label className="cnx-label">Credit note date</label>
            <input type="date" className="cnx-input" value={form.date} onChange={setField("date")} />
          </div>

          <div className="cnx-field">
            <label className="cnx-label">Reason</label>
            <select className="cnx-input" value={form.reason} onChange={setField("reason")}>
              {REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="cnx-field">
            <label className="cnx-label">Credit type</label>
            <select className="cnx-input" value={form.creditType} onChange={pickType}>
              {CREDIT_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="cnx-field">
            <label className="cnx-label">Settlement</label>
            <select className="cnx-input" value={form.settlement} onChange={setField("settlement")}>
              {SETTLEMENTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="cnx-remarks">
          <label className="cnx-label">Remarks</label>
          <textarea
            className="cnx-input cnx-textarea"
            rows={2}
            value={form.remarks}
            onChange={setField("remarks")}
          />
        </div>
      </section>

      {invoice && (
        <section className="cnx-panel">
          <h2 className="cnx-subtitle">Lines to credit</h2>

          <div className="cnx-scroll">
            <table className="cnx-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Billed</th>
                  <th>Already credited</th>
                  <th>Eligible</th>
                  <th>Credit qty</th>
                  <th>Rate</th>
                  <th>GST</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lines.map((l, i) => (
                  <tr key={i}>
                    <td>{l.item}</td>
                    <td>{l.qty}</td>
                    <td>{credited[i]}</td>
                    <td>{eligible[i]}</td>
                    <td className="cnx-qty-cell">
                      <input
                        type="number"
                        className="cnx-input cnx-qty"
                        min={0}
                        max={eligible[i]}
                        value={qtys[i] || 0}
                        onChange={(e) => changeQty(i, e.target.value)}
                      />
                    </td>
                    <td>{rupee(l.rate)}</td>
                    <td>{l.gst}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="cnx-summary">
            Taxable {rupee(totals.taxable)} · GST {rupee(totals.gst)} ·{" "}
            <b>Total credit {rupee(totals.total)}</b>
          </p>

          <p className="cnx-muted">
            Credit quantity cannot exceed what is still eligible on the invoice (earlier credit
            notes are deducted).
          </p>
        </section>
      )}

      <div className="cnx-actions">
        <button type="button" className="cnx-btn cnx-btn--ghost" onClick={() => submit("Draft")}>
          Save draft
        </button>
        <button type="button" className="cnx-btn cnx-btn--primary" onClick={() => submit("Pending Approval")}>
          Submit for approval
        </button>
        <button type="button" className="cnx-btn cnx-btn--ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </main>
  );
}