import { useState } from "react";
import "../../../assets/styles/production/purchase.css";

const VENDORS = ["Sri Murugan Printers"];

const PRODUCTS = [
  "Wall Calendar 12-sheet (A3)",
  "Table Calendar (desk)",
  "Planner Calendar A4",
  "Custom Diary A5 (hard bound)",
  "Pocket Diary A6",
  "Spiral Notebook A5",
  "Visiting Cards (box of 100)",
  "Letterhead Pad A4",
  "Corporate Gift Box",
  "Acrylic Trophy / Signage",
  "Ball Pen (stocked)",
  "A4 Paper Ream (stocked)",
];

const STATUS_CLASS = {
  Received: "po-badge po-badge--done",
  Ordered: "po-badge po-badge--pending",
  Draft: "po-badge po-badge--draft",
};

const INITIAL_ORDERS = [
  { id: 7, vendor: "Sri Murugan Printers", item: "Wall Calendar 12-sheet (A3)", qty: 20, value: 600, status: "Received" },
  { id: 6, vendor: "Sri Murugan Printers", item: "Wall Calendar 12-sheet (A3)", qty: 20, value: 600, status: "Received" },
  { id: 5, vendor: "Sri Murugan Printers", item: "Wall Calendar 12-sheet (A3)", qty: 20, value: 600, status: "Received" },
  { id: 4, vendor: "To be assigned", item: "Annual Corporate Gift Set: Printing", qty: 1025, value: 0, status: "Draft" },
  { id: 1, vendor: "Sri Murugan Printers", item: "Bread", qty: 20, value: 600, status: "Received" },
];

const formatPO = (n) => `PO-${String(n).padStart(4, "0")}`;
const formatINR = (n) => `₹${n.toLocaleString("en-IN")}`;

export default function Purchase() {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    vendor: VENDORS[0],
    product: 0,
    qty: 20,
    rate: 30,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const raisePO = () => {
    const qty = Number(form.qty);
    const rate = Number(form.rate);
    if (!qty || qty <= 0 || !rate || rate <= 0) return;

    setOrders((prev) => {
      const nextId = Math.max(0, ...prev.map((o) => o.id)) + 1;
      const newOrder = {
        id: nextId,
        vendor: form.vendor,
        item: PRODUCTS[Number(form.product)],
        qty,
        value: qty * rate,
        status: "Ordered",
      };
      return [newOrder, ...prev];
    });
    setShowForm(false);
  };

  const receiveGoods = (id) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: "Received" } : o))
    );
  };

  return (
    <main className="po-page">
      <header className="po-head">
        <div>
          <h1 className="po-title">Purchase</h1>
          <p className="po-hint">
            Only fully approved vendors can receive a purchase order.
          </p>
        </div>
        <button
          type="button"
          className="po-btn"
          onClick={() => setShowForm((v) => !v)}
        >
          New purchase order
        </button>
      </header>

      {showForm && (
        <section className="po-panel">
          <div className="po-form-grid">
            <div className="po-field">
              <label htmlFor="po-vendor">Vendor</label>
              <select
                id="po-vendor"
                name="vendor"
                value={form.vendor}
                onChange={handleChange}
              >
                {VENDORS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="po-field">
              <label htmlFor="po-product">Product</label>
              <select
                id="po-product"
                name="product"
                value={form.product}
                onChange={handleChange}
              >
                {PRODUCTS.map((p, i) => (
                  <option key={p} value={i}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="po-field">
              <label htmlFor="po-qty">Quantity</label>
              <input
                id="po-qty"
                name="qty"
                type="number"
                min="1"
                value={form.qty}
                onChange={handleChange}
              />
            </div>

            <div className="po-field">
              <label htmlFor="po-rate">Rate (₹)</label>
              <input
                id="po-rate"
                name="rate"
                type="number"
                min="1"
                value={form.rate}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="button" className="po-btn po-form-submit" onClick={raisePO}>
            Raise PO
          </button>
        </section>
      )}

      <section className="po-panel po-panel--table">
        <table className="po-table">
          <thead>
            <tr>
              <th>PO</th>
              <th>Vendor</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Value</th>
              <th>Status</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="po-table__id">{formatPO(o.id)}</td>
                <td>{o.vendor}</td>
                <td>{o.item}</td>
                <td>{o.qty}</td>
                <td>{formatINR(o.value)}</td>
                <td>
                  <span className={STATUS_CLASS[o.status]}>{o.status}</span>
                </td>
                <td>
                  {o.status === "Ordered" && (
                    <button
                      type="button"
                      className="po-btn po-btn--small"
                      onClick={() => receiveGoods(o.id)}
                    >
                      Receive goods
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}