import { useMemo, useState } from "react";
import { CATEGORIES, GST_RATES, JOBS, TDS_RULES, VENDORS } from "./ExpenseData";
import { inr } from "./ExpenseFormat";
import { blankForm, buildJournal, calcPosting } from "./ExpensePosting";

export default function ExpenseForm({ vouchers, onSave, onClose }) {
  const [form, setForm] = useState(blankForm);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setNum = (key) => (e) => setForm((f) => ({ ...f, [key]: Number(e.target.value) }));

  // choosing a category fills in its defaults; each can still be overridden
  const pickCategory = (e) => {
    const i = Number(e.target.value);
    const c = CATEGORIES[i];
    setForm((f) => ({ ...f, cat: i, rate: c.rate, rcm: c.rcm, blocked: c.blocked, tds: c.tds }));
  };

  const p = useMemo(() => calcPosting(form, vouchers), [form, vouchers]);
  const journal = buildJournal(form, p);

  return (
    <main className="xv-root">
      <header className="xv-titlebar">
        <h1 className="xv-title">New expense voucher</h1>
      </header>
      <p className="xv-intro">Book a vendor bill or expense. Defaults come from the category and you can override each one.</p>

      <section className="xv-panel">
        <div className="xv-fields">
          <label className="xv-field">
            <span className="xv-field-label">Voucher date</span>
            <input className="xv-input" type="date" value={form.date} onChange={set("date")} />
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Vendor</span>
            <input className="xv-input" list="xv-vendor-list" value={form.vendor} onChange={set("vendor")} />
            <datalist id="xv-vendor-list">
              {VENDORS.map((v) => <option key={v} value={v} />)}
            </datalist>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Vendor GST status</span>
            <select className="xv-input" value={form.gstStatus} onChange={set("gstStatus")}>
              <option>Registered</option>
              <option>Unregistered</option>
            </select>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Vendor bill no.</span>
            <input className="xv-input" value={form.bill} onChange={set("bill")} />
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Expense category</span>
            <select className="xv-input" value={form.cat} onChange={pickCategory}>
              {CATEGORIES.map((c, i) => <option key={c.label} value={i}>{c.label}</option>)}
            </select>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Taxable amount (₹)</span>
            <input className="xv-input" type="number" min="0" value={form.tx} onChange={set("tx")} />
          </label>

          <label className="xv-field">
            <span className="xv-field-label">GST rate %</span>
            <select className="xv-input" value={form.rate} onChange={setNum("rate")}>
              {GST_RATES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Reverse charge (you pay the GST)</span>
            <select className="xv-input" value={form.rcm} onChange={setNum("rcm")}>
              <option value={0}>No</option>
              <option value={1}>Yes</option>
            </select>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Input credit blocked?</span>
            <select className="xv-input" value={form.blocked} onChange={setNum("blocked")}>
              <option value={0}>No — claim credit</option>
              <option value={1}>Yes — add to cost</option>
            </select>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">TDS</span>
            <select className="xv-input" value={form.tds} onChange={set("tds")}>
              {Object.entries(TDS_RULES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
            </select>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">PAN of vendor available?</span>
            <select className="xv-input" value={form.pan} onChange={setNum("pan")}>
              <option value={1}>Yes</option>
              <option value={0}>No (20% TDS)</option>
            </select>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Charge to job (optional)</span>
            <select className="xv-input" value={form.job} onChange={set("job")}>
              <option value="">None</option>
              {JOBS.map((j) => <option key={j}>{j}</option>)}
            </select>
          </label>

          <label className="xv-field">
            <span className="xv-field-label">Payment</span>
            <select className="xv-input" value={form.pay} onChange={set("pay")}>
              <option>On credit</option>
              <option>Cash</option>
              <option>Bank</option>
            </select>
          </label>
        </div>
      </section>

      <section className="xv-panel">
        <h2 className="xv-panel-title">Posting preview</h2>
        <p className="xv-preview-lines">
          Taxable {inr(p.tx)} · GST {inr(p.gst)} · Input credit <b>{inr(p.credit)}</b>
          <br />
          TDS <b>{inr(p.tds)}</b> {p.tdsNote}
          <br />
          Net payable to vendor <b>{inr(p.net)}</b>
        </p>
        <p className="xv-journal">{journal.join(" · ")}</p>
      </section>

      <div className="xv-actions">
        <button className="xv-btn xv-btn--ghost" onClick={() => onSave(form, p, "Draft")}>Save draft</button>
        <button className="xv-btn" onClick={() => onSave(form, p, "Posted")}>Approve &amp; post</button>
        <button className="xv-btn xv-btn--ghost" onClick={onClose}>Cancel</button>
      </div>
    </main>
  );
}
