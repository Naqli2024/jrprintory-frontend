import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Pencil, Mail, ChevronDown, ArrowUpRight, Printer, ArrowDownToLine, MoreHorizontal, Sparkles, Copy, Trash2, MessageCircle,
} from "lucide-react";
import "../../../assets/styles/counter/invoices.css";

/* ---------- sample data (replace with API / store) ---------- */
const INVENTORY = [
  { name: "Wall Calendar 12-sheet (A3)", rate: 250, gst: 18 },
  { name: "Table Calendar (desk)", rate: 120, gst: 18 },
  { name: "Custom Diary A5 (hard bound)", rate: 220, gst: 18 },
  { name: "Visiting Cards (box of 100)", rate: 180, gst: 18 },
  { name: "Corporate Gift Box", rate: 350, gst: 5 },
  { name: "Ball Pen (stocked)", rate: 10, gst: 12 },
];

const INITIAL_INVOICES = [
  { id: "INV-1034", customer: "Walk-in Customer", date: "20/11/2026", due: "20/11/2026", status: "Paid", total: 368,
    items: [{ name: "Corporate Gift Box", hsn: "", qty: 1, rate: 350, gst: 5 }], roundOff: 0.5 },
  { id: "INV-1033", customer: "Walk-in Customer", date: "20/11/2026", due: "20/11/2026", status: "Paid", total: 95, items: [], roundOff: 0 },
  { id: "INV-1031", customer: "Walk-in Customer", date: "19/11/2026", due: "19/11/2026", status: "Overdue", total: 142, items: [], roundOff: 0 },
  { id: "INV-1030", customer: "Walk-in Customer", date: "19/11/2026", due: "19/11/2026", status: "Paid", total: 368, items: [], roundOff: 0 },
  { id: "INV-1027", customer: "John Doe", date: "20/11/2026", due: "20/11/2026", status: "Paid", total: 325.5, items: [], roundOff: 0 },
  { id: "INV-1024", customer: "Mike Brown", date: "20/11/2026", due: "20/11/2026", status: "Sent", total: 42.3, items: [], roundOff: 0 },
];

const FILTERS = [
  ["all", "All Invoices"], ["Draft", "Draft Invoices"], ["Sent", "Sent Invoices"],
  ["Overdue", "Overdue Invoices"], ["Paid", "Paid Invoices"],
];

const TERM_DAYS = { "Due on Receipt": 0, "Net 15": 15, "Net 30": 30, "Net 45": 45, "Net 60": 60 };
const toIso = (d) => { const [dd, mm, yy] = d.split("/"); return `${yy}-${mm}-${dd}`; };
const dueFrom = (iso, terms) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + (TERM_DAYS[terms] ?? 0));
  return d.toLocaleDateString("en-GB");
};
const shareText = (inv) =>
  inv.status === "Paid"
    ? `Hi ${inv.customer}, invoice ${inv.id} for ₹${inv.total} has been paid. Thank you.`
    : `Hi ${inv.customer}, invoice ${inv.id} for ₹${inv.total} is due on ${inv.due}. Thank you, JR Printory.`;
const waLink = (inv) => `https://wa.me/?text=${encodeURIComponent(shareText(inv))}`;

const money = (n) => `₹${Number(n.toFixed(2))}`;
const balanceOf = (inv) => (inv.status === "Paid" ? 0 : inv.total);
const statusClass = (s) => ({ Paid: "ok", Overdue: "bad", Sent: "warn", Draft: "idle" }[s] || "idle");

/* ---------- main module ---------- */
export default function Invoices() {
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null); // null = list view
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const nextNumber = `INV-${Math.max(...invoices.map((i) => Number(i.id.split("-")[1]))) + 1}`;
  const patch = (id, changes) => setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, ...changes } : i)));
  const markSent = (id) => patch(id, { status: "Sent" });
  const recordPayment = (id) => patch(id, { status: "Paid" });
  const cloneInvoice = (inv) => {
    const copy = { ...inv, id: nextNumber, status: "Draft" };
    setInvoices((prev) => [copy, ...prev]);
    setSelectedId(copy.id);
  };
  const deleteInvoice = (id) => {
    if (!window.confirm(`Delete ${id}?`)) return;
    setInvoices((prev) => prev.filter((i) => i.id !== id));
    setSelectedId(null);
  };

  const location = useLocation();
  const navigate = useNavigate();

  // invoice sent from POS "Charge" arrives in location.state
  useEffect(() => {
    const incoming = location.state?.newInvoice;
    if (!incoming) return;
    setInvoices((prev) => (prev.some((i) => i.id === incoming.id) ? prev : [incoming, ...prev]));
    setFilter("all");
    setSelectedId(incoming.id); // open it straight away
    navigate(location.pathname, { replace: true, state: null }); // refresh won't re-add
  }, [location.state]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = useMemo(
    () => (filter === "all" ? invoices : invoices.filter((i) => i.status === filter)),
    [invoices, filter]
  );
  const selected = invoices.find((i) => i.id === selectedId);

  const filterSelect = (
    <select className="ivx-filter" aria-label="Filter invoices" value={filter} onChange={(e) => setFilter(e.target.value)}>
      {FILTERS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
    </select>
  );

  if (creating || editingId) {
    const editing = invoices.find((i) => i.id === editingId);
    return (
      <InvoiceForm
        key={editingId || "new"}
        initial={editing}
        nextNumber={nextNumber}
        onCancel={() => { setCreating(false); setEditingId(null); }}
        onSave={(inv) => {
          setInvoices((prev) => (editing ? prev.map((i) => (i.id === editingId ? inv : i)) : [inv, ...prev]));
          setCreating(false); setEditingId(null); setSelectedId(inv.id);
        }}
      />
    );
  }

  /* detail: list on the left, document on the right */
  if (selected) {
    return (
      <main className="ivx-split">
        <aside className="ivx-side">
          <div className="ivx-side__head">
            {filterSelect}
            <button className="ivx-btn ivx-btn--icon" aria-label="New invoice" onClick={() => setCreating(true)}>+</button>
          </div>
          {visible.map((inv) => (
            <button key={inv.id}
              className={`ivx-side__item ${inv.id === selectedId ? "is-active" : ""}`}
              onClick={() => setSelectedId(inv.id)}>
              <span className="ivx-row"><b>{inv.customer}</b><b className="ivx-num">{money(inv.total)}</b></span>
              <span className="ivx-muted">{inv.id} · {inv.date}</span>
              <span className={`ivx-status ivx-status--${statusClass(inv.status)}`}>{inv.status.toUpperCase()}</span>
            </button>
          ))}
        </aside>
        <InvoiceDetail
          invoice={selected}
          onClose={() => setSelectedId(null)}
          onEdit={() => setEditingId(selected.id)}
          onSend={() => markSent(selected.id)}
          onPay={() => recordPayment(selected.id)}
          onClone={() => cloneInvoice(selected)}
          onDelete={() => deleteInvoice(selected.id)}
        />
      </main>
    );
  }

  /* list view */
  const outstanding = invoices.reduce((s, i) => s + balanceOf(i), 0);
  const overdue = invoices.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.total, 0);
  const dueToday = invoices.filter((i) => i.status === "Sent").reduce((s, i) => s + i.total, 0);

  return (
    <main className="ivx-page">
      <div className="ivx-row ivx-page__head">
        {filterSelect}
        <button className="ivx-btn" onClick={() => setCreating(true)}>+ New</button>
      </div>

      <section className="ivx-panel ivx-summary">
        <Stat label="Total Outstanding Receivables" value={money(outstanding)} lead="↙" />
        <Stat label="Due Today" value={money(dueToday)} tone="warn" />
        <Stat label="Due Within 30 Days" value="₹0" />
        <Stat label="Overdue Invoice" value={money(overdue)} />
        <Stat label="Average No. of Days for Getting Paid" value="0 Days" />
      </section>

      <section className="ivx-panel ivx-panel--flush ivx-scroll">
        <table className="ivx-table">
          <thead>
            <tr>
              <th>Date</th><th>Invoice#</th><th>Order number</th><th>Customer name</th>
              <th>Status</th><th>Due date</th>
              <th className="ivx-right ivx-money-col">Amount</th>
              <th className="ivx-right ivx-money-col">Balance due</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((inv) => (
              <tr key={inv.id} className="ivx-table__row" onClick={() => { setSelectedId(inv.id); window.scrollTo(0, 0); }}>
                <td>{inv.date}</td>
                <td><b className="ivx-link">{inv.id}</b></td>
                <td></td>
                <td>{inv.customer}</td>
                <td><span className={`ivx-pill ivx-pill--${statusClass(inv.status)}`}>{inv.status}</span></td>
                <td>{inv.due}</td>
                <td className="ivx-right ivx-num ivx-money-col">{money(inv.total)}</td>
                <td className="ivx-right ivx-num ivx-money-col">{money(balanceOf(inv))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

function Stat({ label, value, tone, lead }) {
  return (
    <div className="ivx-stat">
      {lead && <span className="ivx-stat__icon">{lead}</span>}
      <div>
        <div className="ivx-muted">{label}</div>
        <b className={tone ? `ivx-tone--${tone}` : undefined}>{value}</b>
      </div>
    </div>
  );
}

/* ---------- invoice document ---------- */
function InvoiceDetail({ invoice, onClose, onEdit, onSend, onPay, onClone, onDelete }) {
  const sub = invoice.items.reduce((s, i) => s + i.qty * i.rate, 0);
  const discount = invoice.discount || 0;
  const rawTax = invoice.items.reduce((s, i) => s + (i.qty * i.rate * i.gst) / 100, 0);
  const tax = sub > 0 ? rawTax * ((sub - discount) / sub) : 0; // GST on discounted value
  const paid = invoice.status === "Paid";

  return (
    <section className="ivx-detail">
      <div className="ivx-row ivx-detail__head">
        <h2>{invoice.id}</h2>
        <button className="ivx-btn ivx-btn--ghost ivx-btn--icon" aria-label="Close" onClick={onClose}>✕</button>
      </div>

      <div className="ivx-toolbar ivx-noprint">
        <button disabled={paid} onClick={onEdit}><Pencil size={16} /> Edit</button>
        <Menu trigger={<><Mail size={16} /> Send <ChevronDown size={14} /></>}>
          <button onClick={onSend}><Mail size={15} /> Send invoice to customer</button>
          <a href={waLink(invoice)} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> Open WhatsApp now</a>
        </Menu>
        <a className="ivx-toolbar__link" href={waLink(invoice)} target="_blank" rel="noopener noreferrer">
          <ArrowUpRight size={16} /> Share
        </a>
        <Menu trigger={<><Printer size={16} /> PDF/Print <ChevronDown size={14} /></>}>
          <button onClick={() => window.print()}><Printer size={15} /> Print or save as PDF</button>
        </Menu>
        <button disabled={paid} onClick={onPay}><ArrowDownToLine size={16} /> Record Payment</button>
        <Menu trigger={<MoreHorizontal size={18} />} label="More">
          <button onClick={onClone}><Copy size={15} /> Clone</button>
          <button onClick={onDelete}><Trash2 size={15} /> Delete</button>
        </Menu>
      </div>

      {!paid && (
        <div className="ivx-next ivx-noprint">
          <span><Sparkles size={16} /> <b>WHAT’S NEXT?</b>{" "}
            {invoice.status === "Draft"
              ? "Send this invoice to your customer or mark it as Sent."
              : "Record the payment once your customer pays."}
          </span>
          <span className="ivx-next__actions">
            {invoice.status === "Draft" ? (
              <>
                <button className="ivx-btn ivx-btn--sm" onClick={onSend}>Send Invoice</button>
                <button className="ivx-btn ivx-btn--sm ivx-btn--ghost" onClick={onSend}>Mark As Sent</button>
              </>
            ) : (
              <button className="ivx-btn ivx-btn--sm" onClick={onPay}>Record Payment</button>
            )}
          </span>
        </div>
      )}

      <div className="ivx-scroll">
        <article className="ivx-sheet">
          {paid && <div className="ivx-ribbon">Paid</div>}

          <header className="ivx-sheet__top">
            <div className="ivx-sheet__co">
              <b>JRprintory</b><br />
              TAN: MRIJ02595F<br />PAN: AAXFJ2894C<br />
              HO : 107/66, Milerpuram, Tuticorin - 628008<br />
              BO : F5, Plot No 122, Ram Nagar Ext, Madipakam, Chennai Tamil Nadu 600091<br />India
            </div>
            <div className="ivx-sheet__title">TAX INVOICE</div>
          </header>

          <div className="ivx-sheet__meta">
            <dl>
              <div><dt>#</dt><dd>: {invoice.id}</dd></div>
              <div><dt>Invoice Date</dt><dd>: {invoice.date}</dd></div>
              <div><dt>Terms</dt><dd>: Due on Receipt</dd></div>
            </dl>
            <dl><div><dt>Place Of Supply</dt><dd>: Tamil Nadu (33)</dd></div></dl>
          </div>

          <div className="ivx-sheet__label">Bill To</div>
          <div className="ivx-sheet__bill"><b>{invoice.customer}</b></div>

          <table className="ivx-sheet__table">
            <thead>
              <tr>
                <th rowSpan="2">#</th><th rowSpan="2">Item &amp; Description</th>
                <th rowSpan="2">HSN<br />/SAC</th><th rowSpan="2" className="ivx-right">Qty</th>
                <th rowSpan="2" className="ivx-right">Rate</th>
                <th colSpan="2" className="ivx-center">CGST</th><th colSpan="2" className="ivx-center">SGST</th>
                <th rowSpan="2" className="ivx-right">Amount</th>
              </tr>
              <tr><th className="ivx-right">%</th><th className="ivx-right">Amt</th><th className="ivx-right">%</th><th className="ivx-right">Amt</th></tr>
            </thead>
            <tbody>
              {invoice.items.map((it, n) => {
                const half = (it.qty * it.rate * it.gst) / 200;
                return (
                  <tr key={n}>
                    <td>{n + 1}</td><td>{it.name}</td><td>{it.hsn}</td>
                    <td className="ivx-right">{it.qty.toFixed(2)}</td>
                    <td className="ivx-right">{it.rate.toFixed(2)}</td>
                    <td className="ivx-right">{it.gst / 2}%</td><td className="ivx-right">{half.toFixed(2)}</td>
                    <td className="ivx-right">{it.gst / 2}%</td><td className="ivx-right">{half.toFixed(2)}</td>
                    <td className="ivx-right">{(it.qty * it.rate).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="ivx-sheet__foot">
            <div className="ivx-sheet__notes">
              Total In Words<br /><b><i>Rupees {Math.round(invoice.total)} Only</i></b><br /><br />
              Notes<br />Looking forward for your business.<br /><br />
              <b>Bank Name: Bank of India<br />Account Number : 828220110000108<br />
              Account Name : JRprintory<br />IFSC Code :BKID0008282</b><br /><br />
              <b>Rohit Peter<br />+91 9787 737 737</b>
            </div>
            <div className="ivx-sheet__totals">
              <TotalLine label="Sub Total" value={sub.toFixed(2)} />
              {discount > 0 && <TotalLine label="Discount" value={`-${discount.toFixed(2)}`} />}
              <TotalLine label="CGST (half of GST)" value={(tax / 2).toFixed(2)} />
              <TotalLine label="SGST (half of GST)" value={(tax / 2).toFixed(2)} />
              <TotalLine label="Round off" value={invoice.roundOff.toFixed(2)} />
              <TotalLine label="Total" value={`₹${invoice.total.toFixed(2)}`} strong />
              <div className="ivx-sheet__sign">Authorized Signature</div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

function Menu({ trigger, label, children }) {
  return (
    <details className="ivx-menu">
      <summary aria-label={label}>{trigger}</summary>
      <div className="ivx-menu__list" onClick={(e) => e.currentTarget.parentElement.removeAttribute("open")}>
        {children}
      </div>
    </details>
  );
}

const TotalLine = ({ label, value, strong }) => (
  <div className={`ivx-totalline ${strong ? "is-strong" : ""}`}><span>{label}</span><span>{value}</span></div>
);

/* ---------- new invoice form ---------- */
const emptyRow = () => ({ name: "", hsn: "", qty: 1, rate: 0, gst: 18 });
const GST_OPTIONS = [0, 5, 12, 18, 28];

function InvoiceForm({ initial, nextNumber, onSave, onCancel }) {
  const base = {
    customer: "", billing: "", shipping: "", gstTreatment: "Registered Business - Regular",
    gstin: "", place: "Tamil Nadu (33)", number: nextNumber, order: "",
    date: "2026-11-20", terms: "Due on Receipt", salesperson: "Rohit Peter",
    notes: "Looking forward for your business.", discount: 0,
  };
  const [form, setForm] = useState(
    initial
      ? { ...base, ...initial.form, customer: initial.customer, number: initial.id,
          date: toIso(initial.date), discount: initial.discount || 0 }
      : base
  );
  const [rows, setRows] = useState(initial?.items?.length ? initial.items.map((i) => ({ ...i })) : [emptyRow()]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setRow = (i, k, v) => setRows(rows.map((r, n) => (n === i ? { ...r, [k]: v } : r)));

  const sub = rows.reduce((s, r) => s + r.qty * r.rate, 0);
  const taxable = Math.max(sub - Number(form.discount || 0), 0);
  const gstRaw = rows.reduce((s, r) => s + (r.qty * r.rate * r.gst) / 100, 0);
  const gstTotal = sub > 0 ? gstRaw * (taxable / sub) : 0; // GST on discounted value
  const total = taxable + gstTotal;
  const qtyTotal = rows.reduce((s, r) => s + Number(r.qty || 0), 0);

  const addFromInventory = (e) => {
    const item = INVENTORY[e.target.value];
    if (item) setRows([...rows.filter((r) => r.name || r.rate), { ...emptyRow(), ...item }]);
  };

  const save = (send) => {
    if (!form.customer.trim()) return alert("Customer name is required");
    const [y, m, d] = form.date.split("-");
    const status = send && (!initial || initial.status === "Draft") ? "Sent" : initial?.status ?? "Draft";
    const { customer, number, date, discount, ...extra } = form;
    onSave({
      id: number, customer, date: `${d}/${m}/${y}`, due: dueFrom(form.date, form.terms),
      status, total: Math.round(total), items: rows, roundOff: Math.round(total) - total,
      discount: Number(discount || 0), form: extra,
    });
  };

  return (
    <main className="ivx-page ivx-form">
      <h1 className="ivx-form__title">{initial ? "Edit Invoice" : "New Invoice"}</h1>

      <section className="ivx-panel">
        <Field label="Customer Name" required>
          <div className="ivx-row ivx-row--start">
            <input className="ivx-input ivx-input--wide" list="ivx-clients" value={form.customer} onChange={set("customer")} />
            <span className="ivx-badge">INR</span>
          </div>
          <datalist id="ivx-clients">
            <option value="ABC Corporation" /><option value="Greenleaf Hotels" /><option value="Nova Retail" />
          </datalist>
        </Field>
        <Field label="">
          <div className="ivx-twocol">
            <label className="ivx-stack">Billing address<textarea className="ivx-input" rows="3" value={form.billing} onChange={set("billing")} /></label>
            <label className="ivx-stack">Shipping address<textarea className="ivx-input" rows="3" value={form.shipping} onChange={set("shipping")} /></label>
          </div>
        </Field>
        <Field label="GST Treatment">
          <select className="ivx-input" value={form.gstTreatment} onChange={set("gstTreatment")}>
            {["Registered Business - Regular", "Registered Business - Composition", "Unregistered Business", "Consumer", "Overseas"]
              .map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="GSTIN"><input className="ivx-input" value={form.gstin} onChange={set("gstin")} /></Field>
        <Field label="Place of Supply" required><input className="ivx-input" value={form.place} onChange={set("place")} /></Field>
      </section>

      <section className="ivx-panel">
        <Field label="Invoice#" required><input className="ivx-input" value={form.number} onChange={set("number")} /></Field>
        <Field label="Order Number"><input className="ivx-input" value={form.order} onChange={set("order")} /></Field>
        <Field label="Invoice Date" required><input className="ivx-input" type="date" value={form.date} onChange={set("date")} /></Field>
        <Field label="Terms">
          <div className="ivx-row ivx-row--start">
            <select className="ivx-input ivx-input--mid" value={form.terms} onChange={set("terms")}>
              {Object.keys(TERM_DAYS).map((o) => <option key={o}>{o}</option>)}
            </select>
            <span className="ivx-muted">Due Date</span>
            <input className="ivx-input ivx-input--mid" readOnly value={dueFrom(form.date, form.terms)} />
          </div>
        </Field>
        <Field label="Salesperson"><input className="ivx-input" value={form.salesperson} onChange={set("salesperson")} /></Field>
      </section>

      <section className="ivx-panel ivx-scroll">
        <div className="ivx-row ivx-form__itemhead">
          <h2>Item Table</h2>
          <select className="ivx-input ivx-input--auto" value="" onChange={addFromInventory}>
            <option value="">Add from inventory</option>
            {INVENTORY.map((it, i) => <option key={it.name} value={i}>{it.name}</option>)}
          </select>
        </div>
        <table className="ivx-table ivx-table--edit">
          <thead>
            <tr><th>Item details</th><th>HSN/SAC</th><th>Quantity</th><th>Rate</th><th>GST %</th><th className="ivx-right ivx-money-col">Amount</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td><textarea className="ivx-input" rows="2" value={r.name} onChange={(e) => setRow(i, "name", e.target.value)} /></td>
                <td><input className="ivx-input" value={r.hsn} onChange={(e) => setRow(i, "hsn", e.target.value)} /></td>
                <td><input className="ivx-input" type="number" value={r.qty} onChange={(e) => setRow(i, "qty", Number(e.target.value))} /></td>
                <td><input className="ivx-input" type="number" value={r.rate} onChange={(e) => setRow(i, "rate", Number(e.target.value))} /></td>
                <td>
                  <select className="ivx-input" value={r.gst} onChange={(e) => setRow(i, "gst", Number(e.target.value))}>
                    {GST_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </td>
                <td className="ivx-right ivx-num ivx-money-col">{(r.qty * r.rate).toFixed(2)}</td>
                <td>
                  <button className="ivx-btn ivx-btn--ghost ivx-btn--icon" aria-label="Remove row"
                    onClick={() => setRows(rows.length > 1 ? rows.filter((_, n) => n !== i) : [emptyRow()])}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="ivx-btn ivx-btn--ghost" onClick={() => setRows([...rows, emptyRow()])}>+ Add New Row</button>
      </section>

      <div className="ivx-twocol ivx-twocol--even">
        <section className="ivx-panel">
          <label className="ivx-stack">Customer Notes
            <textarea className="ivx-input" rows="3" value={form.notes} onChange={set("notes")} />
          </label>
        </section>
        <section className="ivx-panel">
          <div className="ivx-row">
            <label>Discount (₹)</label>
            <input className="ivx-input ivx-input--short" type="number" value={form.discount} onChange={set("discount")} />
          </div>
          <div className="ivx-sum">
            <TotalLine label="Sub Total" value={sub.toFixed(2)} />
            <TotalLine label="CGST" value={(gstTotal / 2).toFixed(2)} />
            <TotalLine label="SGST" value={(gstTotal / 2).toFixed(2)} />
            <TotalLine label="Total" value={`₹${total.toFixed(2)}`} strong />
          </div>
        </section>
      </div>

      <footer className="ivx-actionbar">
        <button className="ivx-btn" onClick={() => save(false)}>Save</button>
        <button className="ivx-btn ivx-btn--ghost" onClick={() => save(true)}>Save and Send</button>
        <button className="ivx-btn ivx-btn--ghost" onClick={onCancel}>Cancel</button>
        <div className="ivx-grow" />
        <div className="ivx-right">
          <b>Total Amount: ₹ {total.toFixed(2)}</b><br />
          <span className="ivx-muted">Total Quantity: {qtyTotal}</span>
        </div>
      </footer>
    </main>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="ivx-field">
      <div className={required ? "ivx-field__label is-required" : "ivx-field__label"}>{label}{required && "*"}</div>
      <div>{children}</div>
    </div>
  );
}