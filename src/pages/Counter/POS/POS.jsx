import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../../assets/styles/counter/pos.css";

const INVOICES_PATH = "/counter/invoices"; // <-- change to your Invoices route

const PRODUCTS = [
  { id: 0, name: "Wall Calendar 12-sheet (A3)", cat: "Calendars", price: 180, tiers: [{ min: 500, price: 95 }] },
  { id: 1, name: "Table Calendar (desk)", cat: "Calendars", price: 120, tiers: [{ min: 500, price: 62 }] },
  { id: 2, name: "Planner Calendar A4", cat: "Calendars", price: 150, tiers: [{ min: 50, price: 125 }, { min: 500, price: 85 }] },
  { id: 3, name: "Custom Diary A5 (hard bound)", cat: "Diaries", price: 420, tiers: [{ min: 500, price: 260 }] },
  { id: 4, name: "Pocket Diary A6", cat: "Diaries", price: 220, tiers: [{ min: 500, price: 125 }] },
  { id: 5, name: "Spiral Notebook A5", cat: "Stationery", price: 90, tiers: [{ min: 1000, price: 42 }] },
  { id: 6, name: "Visiting Cards (box of 100)", cat: "Stationery", price: 250, tiers: [{ min: 50, price: 140 }] },
  { id: 7, name: "Letterhead Pad A4", cat: "Stationery", price: 140, tiers: [{ min: 50, price: 95 }] },
  { id: 8, name: "Corporate Gift Box", cat: "Gifting", price: 350, tiers: [{ min: 200, price: 240 }] },
  { id: 9, name: "Acrylic Trophy / Signage", cat: "Fabrication", price: 1500, tiers: [{ min: 50, price: 1100 }] },
  { id: 10, name: "Ball Pen (stocked)", cat: "Stationery", price: 10, stock: 800, tiers: [{ min: 500, price: 5.5 }] },
  { id: 11, name: "A4 Paper Ream (stocked)", cat: "Paper", price: 290, stock: 60, tiers: [{ min: 50, price: 245 }] },
];

const CATEGORIES = ["All", "Calendars", "Diaries", "Stationery", "Gifting", "Fabrication", "Paper"];
const PAY_MODES = [["Cash", "Cash"], ["UPI", "UPI"], ["Card", "Card"], ["Other", "On account"]];
const GST_HALF = 0.025;

const fmt = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const unitPrice = (p, qty) =>
  p.tiers.reduce((acc, t) => (qty >= t.min ? t.price : acc), p.price);

const nextTier = (p, qty) => p.tiers.find((t) => t.min > qty);

const emptyCustomer = { phone: "", name: "", whatsapp: true };

export default function POS() {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [lines, setLines] = useState([]); // [{ id, qty }]
  const [customer, setCustomer] = useState(emptyCustomer);
  const [discType, setDiscType] = useState("%");
  const [discValue, setDiscValue] = useState("");
  const [payMode, setPayMode] = useState("Cash");
  const [cashIn, setCashIn] = useState("");
  const [billNo, setBillNo] = useState(1035); // next free number after INV-1034
  const [held, setHeld] = useState([]);

  const visible = useMemo(
    () =>
      PRODUCTS.filter(
        (p) =>
          (category === "All" || p.cat === category) &&
          p.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [category, query]
  );

  const countFor = (cat) =>
    cat === "All" ? PRODUCTS.length : PRODUCTS.filter((p) => p.cat === cat).length;

  const qtyInBill = (id) => lines.find((l) => l.id === id)?.qty || 0;

  const setQty = (id, raw) => {
    const p = PRODUCTS.find((x) => x.id === id);
    let q = Math.max(0, Math.floor(Number(raw) || 0));
    if (p.stock != null) q = Math.min(q, p.stock);
    setLines((prev) =>
      q === 0
        ? prev.filter((l) => l.id !== id)
        : prev.some((l) => l.id === id)
        ? prev.map((l) => (l.id === id ? { ...l, qty: q } : l))
        : [...prev, { id, qty: q }]
    );
  };

  const addProduct = (id) => setQty(id, qtyInBill(id) + 1);

  // ---- totals ----
  const detailed = lines.map((l) => {
    const p = PRODUCTS.find((x) => x.id === l.id);
    const rate = unitPrice(p, l.qty);
    return { ...l, p, rate, amount: rate * l.qty, upsell: nextTier(p, l.qty) };
  });
  const subtotal = detailed.reduce((s, l) => s + l.amount, 0);
  const dv = Number(discValue) || 0;
  const discount = Math.min(subtotal, discType === "%" ? (subtotal * dv) / 100 : dv);
  const taxable = subtotal - discount;
  const cgst = +(taxable * GST_HALF).toFixed(2);
  const sgst = cgst;
  const raw = taxable + cgst + sgst;
  const total = Math.round(raw);
  const roundOff = +(total - raw).toFixed(2);
  const itemCount = lines.length;
  const change = Math.max(0, (Number(cashIn) || 0) - total);

  // ---- bill actions ----
  const resetBill = () => {
    setLines([]);
    setCustomer(emptyCustomer);
    setDiscValue("");
    setCashIn("");
    setPayMode("Cash");
  };

  const hold = () => {
    if (!lines.length) return;
    setHeld((h) => [...h, { billNo, lines, customer, discType, discValue }]);
    setBillNo((n) => n + 1);
    resetBill();
  };

  const resume = () => {
    const last = held[held.length - 1];
    if (!last) return;
    setHeld((h) => h.slice(0, -1));
    setBillNo(last.billNo);
    setLines(last.lines);
    setCustomer(last.customer);
    setDiscType(last.discType);
    setDiscValue(last.discValue);
  };

  const voidBill = () => {
    if (lines.length && !window.confirm("Void this bill?")) return;
    resetBill();
  };

  const charge = () => {
    if (!total) return;

    const today = new Date().toLocaleDateString("en-GB"); // dd/mm/yyyy

    // invoice handed to the Invoices page
    const newInvoice = {
      id: `INV-${billNo}`,
      customer: customer.name || "Walk-in Customer",
      date: today,
      due: today,
      status: payMode === "Other" ? "Sent" : "Paid", // "On account" stays unpaid
      total,
      roundOff,
      discount,
      payMode,
      items: detailed.map((l) => ({
        name: l.p.name,
        hsn: "",
        qty: l.qty,
        rate: l.rate,
        gst: 5, // 2.5% CGST + 2.5% SGST
      })),
    };

    if (customer.whatsapp && /^\d{10}$/.test(customer.phone)) {
      const text = `Thank you${customer.name ? " " + customer.name : ""}! Bill ${billNo}: ${fmt(total)} paid by ${payMode}.`;
      window.open(`https://wa.me/91${customer.phone}?text=${encodeURIComponent(text)}`, "_blank");
    }

    setBillNo((n) => n + 1);
    resetBill();

    navigate(INVOICES_PATH, { state: { newInvoice } });
  };

  return (
    <main className="pz-screen">
      {/* ---------- catalogue ---------- */}
      <section className="pz-catalog">
        <label className="pz-search">
          <span aria-hidden>🔍</span>
          <input
            placeholder="Find product"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <div className="pz-chips">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`pz-chip ${category === c ? "pz-chip--active" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c} <span className="pz-chip__count">{countFor(c)}</span>
            </button>
          ))}
        </div>

        <div className="pz-grid">
          {visible.map((p) => {
            const inBill = qtyInBill(p.id);
            const last = p.tiers[p.tiers.length - 1];
            const stocked = p.stock != null;
            return (
              <button
                key={p.id}
                className={`pz-card ${inBill ? "pz-card--selected" : ""}`}
                onClick={() => addProduct(p.id)}
              >
                <div className="pz-card__title">{p.name}</div>
                <span className={`pz-tag ${stocked ? "pz-tag--stock" : "pz-tag--order"}`}>
                  {stocked ? "In stock" : "Made to order"}
                </span>
                <div className="pz-card__meta">
                  {p.cat} · {stocked ? `${p.stock} left` : "Made to order"}
                  {inBill > 0 && ` · ${inBill} in bill`}
                </div>
                <div className="pz-card__price">
                  {fmt(p.price)}
                  <small> → {fmt(last.price)} at {last.min}+</small>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ---------- bill panel ---------- */}
      <aside className="pz-bill">
        <header className="pz-bill__head">
          <div className="pz-avatar">B</div>
          <div>
            <strong>BILL-{billNo}</strong>
            <div className="pz-bill__sub">
              {customer.name || "Walk-in Customer"} · {itemCount} items
            </div>
          </div>
        </header>

        <h4 className="pz-section">Customer &amp; WhatsApp receipt</h4>
        <div className="pz-field">
          <label>Mobile</label>
          <input
            placeholder="10-digit WhatsApp no."
            inputMode="numeric"
            maxLength={10}
            value={customer.phone}
            onChange={(e) => setCustomer({ ...customer, phone: e.target.value.replace(/\D/g, "") })}
          />
        </div>
        <div className="pz-field">
          <label>Name</label>
          <input
            placeholder="Optional"
            value={customer.name}
            onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
          />
        </div>
        <label className="pz-check">
          <input
            type="checkbox"
            checked={customer.whatsapp}
            onChange={(e) => setCustomer({ ...customer, whatsapp: e.target.checked })}
          />
          Send receipt on WhatsApp
        </label>

        <h4 className="pz-section">Items ({itemCount})</h4>
        {detailed.length === 0 ? (
          <p className="pz-empty">Tap a product to add it to the bill.</p>
        ) : (
          <ul className="pz-lines">
            {detailed.map((l) => (
              <li key={l.id} className="pz-line">
                <div>
                  <strong>{l.p.name}</strong>
                  <div className="pz-stepper">
                    <button onClick={() => setQty(l.id, l.qty - 1)}>−</button>
                    <input
                      type="number"
                      min="1"
                      value={l.qty}
                      onChange={(e) => setQty(l.id, e.target.value)}
                    />
                    <button onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                  </div>
                  <div className="pz-line__hint">
                    {fmt(l.rate)} each
                    {l.upsell && ` · buy ${l.upsell.min}+ for ${fmt(l.upsell.price)} each`}
                  </div>
                </div>
                <div className="pz-line__amount">{fmt(l.amount)}</div>
              </li>
            ))}
          </ul>
        )}

        <div className="pz-discount">
          <strong>Discount</strong>
          <span className="pz-toggle">
            {["%", "₹"].map((t) => (
              <button
                key={t}
                className={discType === t ? "pz-toggle__on" : ""}
                onClick={() => setDiscType(t)}
              >
                {t}
              </button>
            ))}
          </span>
          <input
            type="number"
            min="0"
            placeholder="0"
            value={discValue}
            onChange={(e) => setDiscValue(e.target.value)}
          />
        </div>

        <div className="pz-sums">
          <Row label="Subtotal" value={fmt(subtotal)} />
          <Row label="CGST 2.5%" value={fmt(cgst)} />
          <Row label="SGST 2.5%" value={fmt(sgst)} />
          <Row label="Round off" value={`${roundOff >= 0 ? "+" : "−"}${fmt(Math.abs(roundOff))}`} />
        </div>

        <div className="pz-total">
          <span>TOTAL</span>
          <span>{fmt(total)}</span>
        </div>

        <div className="pz-modes">
          {PAY_MODES.map(([key, label]) => (
            <button
              key={key}
              className={payMode === key ? "pz-modes__on" : ""}
              onClick={() => setPayMode(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {payMode === "Cash" && (
          <div className="pz-field pz-field--cash">
            <label>Cash received</label>
            <input type="number" min="0" value={cashIn} onChange={(e) => setCashIn(e.target.value)} />
            {change > 0 && <span className="pz-change">Change {fmt(change)}</span>}
          </div>
        )}

        <button className="pz-charge" disabled={!total} onClick={charge}>
          Charge {fmt(total)}
        </button>

        <div className="pz-actions">
          <button onClick={hold}>Hold</button>
          <button onClick={resume} disabled={!held.length}>Resume ({held.length})</button>
          <button onClick={voidBill}>Void</button>
        </div>
      </aside>
    </main>
  );
}

function Row({ label, value }) {
  return (
    <div className="pz-sums__row">
      <span>{label}</span>
      <span className="pz-mono">{value}</span>
    </div>
  );
}