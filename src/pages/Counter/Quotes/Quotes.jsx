import { useState, useMemo } from "react";
import "../../../assets/styles/counter/quotes.css";

const GST_RATES = [0, 5, 12, 18, 28];

const CUSTOMERS = [
  { id: "778538", name: "ABC Corporation", gstin: "", address: "" },
  { id: "779191", name: "Greenleaf Hotels", gstin: "", address: "" },
  { id: "778491", name: "Nova Retail", gstin: "", address: "" },
];

const todayISO = () => new Date().toISOString().slice(0, 10);

const emptyItem = () => ({ desc: "", hsn: "", qty: 1, rate: 0, gst: 18 });

const emptyForm = () => ({
  customerName: "",
  gstin: "",
  address: "",
  placeOfSupply: "Tamil Nadu (33)",
  date: todayISO(),
  notes: "Looking forward for your business.",
  items: [emptyItem()],
});

const calcTotal = (items) =>
  items.reduce((sum, it) => {
    const base = (Number(it.qty) || 0) * (Number(it.rate) || 0);
    return sum + base + (base * (Number(it.gst) || 0)) / 100;
  }, 0);

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

const formatDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

/* ---------- Quote list ---------- */
function QuoteList({ quotes, onNew, onOpen }) {
  return (
    <section className="qt-page">
      <header className="qt-topbar">
        <div>
          <h1 className="qt-heading">Quotes</h1>
          <p className="qt-lead">
            Estimates in our standard format. An accepted quote turns into an
            invoice in one click.
          </p>
        </div>
        <button className="qt-btn qt-btn--primary" onClick={onNew}>
          New estimate
        </button>
      </header>

      <div className="qt-panel qt-panel--scroll">
        <table className="qt-table">
          <thead>
            <tr>
              <th>Estimate</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q.id} className="qt-table__row--link" onClick={() => onOpen(q)}>
                <td>
                  <strong>{q.number}</strong>
                </td>
                <td>{q.customerName}</td>
                <td>{formatDate(q.date)}</td>
                <td className="qt-num">{inr(q.total)}</td>
                <td>
                  <span className="qt-badge qt-badge--draft">{q.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ---------- New estimate form ---------- */
function EstimateForm({ onSave, onCancel }) {
  const [form, setForm] = useState(emptyForm);

  const total = useMemo(() => calcTotal(form.items), [form.items]);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const fillCustomer = (id) => {
    const c = CUSTOMERS.find((x) => x.id === id);
    if (!c) return;
    setForm((f) => ({
      ...f,
      customerName: c.name,
      gstin: c.gstin,
      address: c.address,
    }));
  };

  const setItem = (index, key, value) =>
    setForm((f) => ({
      ...f,
      items: f.items.map((it, i) => (i === index ? { ...it, [key]: value } : it)),
    }));

  const addItem = () =>
    setForm((f) => ({ ...f, items: [...f.items, emptyItem()] }));

  const removeItem = (index) =>
    setForm((f) => {
      const items = f.items.filter((_, i) => i !== index);
      return { ...f, items: items.length ? items : [emptyItem()] };
    });

  const handleSave = () => {
    if (!form.customerName.trim()) {
      alert("Enter a customer name before saving.");
      return;
    }
    onSave({ ...form, total });
  };

  return (
    <section className="qt-page">
      <header className="qt-topbar">
        <h1 className="qt-heading">New estimate</h1>
      </header>

      {/* Customer details */}
      <div className="qt-panel">
        <div className="qt-fields">
          <div className="qt-field">
            <label className="qt-label">Fill from onboarded customer</label>
            <select
              className="qt-control"
              defaultValue=""
              onChange={(e) => fillCustomer(e.target.value)}
            >
              <option value="">Choose a customer</option>
              {CUSTOMERS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="qt-field">
            <label className="qt-label">Customer name</label>
            <input
              className="qt-control"
              value={form.customerName}
              onChange={(e) => setField("customerName", e.target.value)}
            />
          </div>

          <div className="qt-field">
            <label className="qt-label">GSTIN</label>
            <input
              className="qt-control"
              value={form.gstin}
              onChange={(e) => setField("gstin", e.target.value)}
            />
          </div>

          <div className="qt-field">
            <label className="qt-label">Place of supply</label>
            <input
              className="qt-control"
              value={form.placeOfSupply}
              onChange={(e) => setField("placeOfSupply", e.target.value)}
            />
          </div>

          <div className="qt-field">
            <label className="qt-label">Date</label>
            <input
              type="date"
              className="qt-control"
              value={form.date}
              onChange={(e) => setField("date", e.target.value)}
            />
          </div>
        </div>

        <div className="qt-field qt-field--spaced">
          <label className="qt-label">Address</label>
          <textarea
            className="qt-control qt-control--area"
            rows={3}
            value={form.address}
            onChange={(e) => setField("address", e.target.value)}
          />
        </div>
      </div>

      {/* Items */}
      <div className="qt-panel qt-panel--scroll">
        <h2 className="qt-subheading">Items</h2>
        <table className="qt-table">
          <thead>
            <tr>
              <th>Item and description</th>
              <th>HSN/SAC</th>
              <th>Qty</th>
              <th>Rate (₹)</th>
              <th>GST %</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {form.items.map((it, i) => (
              <tr key={i}>
                <td>
                  <textarea
                    className="qt-control qt-control--area qt-control--desc"
                    rows={2}
                    value={it.desc}
                    onChange={(e) => setItem(i, "desc", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    className="qt-control qt-control--hsn"
                    value={it.hsn}
                    onChange={(e) => setItem(i, "hsn", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="0"
                    className="qt-control qt-control--qty"
                    value={it.qty}
                    onChange={(e) => setItem(i, "qty", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="0"
                    className="qt-control qt-control--rate"
                    value={it.rate}
                    onChange={(e) => setItem(i, "rate", e.target.value)}
                  />
                </td>
                <td>
                  <select
                    className="qt-control qt-control--gst"
                    value={it.gst}
                    onChange={(e) => setItem(i, "gst", Number(e.target.value))}
                  >
                    {GST_RATES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    className="qt-btn qt-btn--outline qt-btn--small"
                    onClick={() => removeItem(i)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="qt-bar">
          <button
            type="button"
            className="qt-btn qt-btn--outline qt-btn--small"
            onClick={addItem}
          >
            Add item
          </button>
          <strong className="qt-total">Total {inr(total)}</strong>
        </div>
      </div>

      {/* Notes + actions */}
      <div className="qt-panel">
        <label className="qt-label">Notes</label>
        <textarea
          className="qt-control qt-control--area"
          rows={2}
          value={form.notes}
          onChange={(e) => setField("notes", e.target.value)}
        />
        <div className="qt-actions">
          <button className="qt-btn qt-btn--primary" onClick={handleSave}>
            Save estimate
          </button>
          <button className="qt-btn qt-btn--outline" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Page container ---------- */
export default function Quotes() {
  const [view, setView] = useState("list"); // "list" | "new"
  const [quotes, setQuotes] = useState([
    {
      id: 592,
      number: "EST-000592",
      customerName: "TRIO CONSOLIDATORS PVT LTD",
      date: "2026-10-20",
      total: 320370,
      status: "Draft",
    },
  ]);

  const handleSave = (data) => {
    const nextId = Math.max(0, ...quotes.map((q) => q.id)) + 1;
    setQuotes((prev) => [
      {
        id: nextId,
        number: "EST-" + String(nextId).padStart(6, "0"),
        customerName: data.customerName,
        date: data.date,
        total: data.total,
        status: "Draft",
      },
      ...prev,
    ]);
    setView("list");
  };

  return view === "new" ? (
    <EstimateForm onSave={handleSave} onCancel={() => setView("list")} />
  ) : (
    <QuoteList
      quotes={quotes}
      onNew={() => setView("new")}
      onOpen={(q) => console.log("open quote", q.id)}
    />
  );
}