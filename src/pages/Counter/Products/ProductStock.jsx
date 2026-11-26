import { useMemo, useState } from "react";
import "../../../assets/styles/counter/product-stock.css";

const INITIAL_PRODUCTS = [
  { id: 1, name: "Wall Calendar 12-sheet (A3)", category: "Calendars", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,180],[50,150],[100,120],[500,95]] },
  { id: 2, name: "Table Calendar (desk)", category: "Calendars", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,120],[50,95],[100,80],[500,62]] },
  { id: 3, name: "Planner Calendar A4", category: "Calendars", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,150],[50,125],[200,100],[500,85]] },
  { id: 4, name: "Custom Diary A5 (hard bound)", category: "Diaries", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,420],[25,360],[100,300],[500,260]] },
  { id: 5, name: "Pocket Diary A6", category: "Diaries", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,220],[50,180],[200,150],[500,125]] },
  { id: 6, name: "Spiral Notebook A5", category: "Stationery", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,90],[50,70],[200,55],[1000,42]] },
  { id: 7, name: "Visiting Cards (box of 100)", category: "Stationery", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,250],[5,200],[20,165],[50,140]] },
  { id: 8, name: "Letterhead Pad A4", category: "Stationery", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,140],[10,115],[50,95]] },
  { id: 9, name: "Corporate Gift Box", category: "Gifting", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,350],[50,290],[200,240]] },
  { id: 10, name: "Acrylic Trophy / Signage", category: "Fabrication", type: "Made to order", stock: 0, reorder: 0, step: 1, tiers: [[1,1500],[10,1300],[50,1100]] },
  { id: 11, name: "Ball Pen (stocked)", category: "Stationery", type: "Stocked", stock: 450, reorder: 200, step: 1, tiers: [[1,10],[100,7],[500,5.5]] },
  { id: 12, name: "A4 Paper Ream (stocked)", category: "Paper", type: "Stocked", stock: 60, reorder: 15, step: 1, tiers: [[1,290],[10,265],[50,245]] },
];

const EMPTY_FORM = { name: "", category: "", tiers: "", type: "Made to order", stock: 0, reorder: 0, step: 1 };

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const tiersToText = (tiers) => tiers.map(([q, p]) => `${q}:${p}`).join(", ");
const tiersToLabel = (tiers) => tiers.map(([q, p]) => `${q}+ ${inr(p)}`).join(" · ");

function parseTiers(text) {
  return text
    .split(",")
    .map((part) => part.split(":").map((x) => parseFloat(x.trim())))
    .filter(([q, p]) => Number.isFinite(q) && Number.isFinite(p))
    .sort((a, b) => a[0] - b[0]);
}

export default function ProductStock() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);   // pricing editor
  const [tierText, setTierText] = useState("");
  const [adjustId, setAdjustId] = useState(null);     // stock adjuster
  const [adjustQty, setAdjustQty] = useState("");

  const isLow = (p) => p.type === "Stocked" && p.stock <= p.reorder;

  const stats = useMemo(() => ({
    total: products.length,
    value: products
      .filter((p) => p.type === "Stocked")
      .reduce((s, p) => s + p.stock * (p.tiers[0]?.[1] || 0), 0),
    low: products.filter(isLow).length,
    madeToOrder: products.filter((p) => p.type === "Made to order").length,
  }), [products]);

  const setField = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const saveProduct = () => {
    const tiers = parseTiers(form.tiers);
    if (!form.name.trim() || !tiers.length) {
      alert("Enter a name and at least one price tier, e.g. 1:180, 50:150");
      return;
    }
    const stocked = form.type === "Stocked";
    setProducts([
      ...products,
      {
        id: Date.now(),
        name: form.name.trim(),
        category: form.category.trim() || "General",
        type: form.type,
        stock: stocked ? Number(form.stock) || 0 : 0,
        reorder: stocked ? Number(form.reorder) || 0 : 0,
        step: Number(form.step) || 1,
        tiers,
      },
    ]);
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  const openPricing = (p) => { setEditingId(p.id); setTierText(tiersToText(p.tiers)); };
  const savePricing = () => {
    const tiers = parseTiers(tierText);
    if (!tiers.length) return alert("Use the format min:price, e.g. 1:180, 50:150");
    setProducts(products.map((p) => (p.id === editingId ? { ...p, tiers } : p)));
    setEditingId(null);
  };

  const applyAdjust = () => {
    const qty = parseInt(adjustQty, 10);
    if (!Number.isFinite(qty)) return;
    setProducts(products.map((p) =>
      p.id === adjustId ? { ...p, stock: Math.max(0, p.stock + qty) } : p));
    setAdjustId(null);
    setAdjustQty("");
  };

  return (
    <main className="pk-page">
      <header className="pk-head">
        <div>
          <h1 className="pk-title">Products &amp; stock</h1>
          <p className="pk-subtitle">
            Product list with quantity-based pricing. Stocked items fall with every sale and rise
            on purchase receipt; made-to-order items are priced per quantity and never run out.
          </p>
        </div>
        <button className="pk-btn pk-btn--primary" onClick={() => setShowForm(!showForm)}>
          Add product
        </button>
      </header>

      <section className="pk-stats">
        <div className="pk-panel pk-stat"><span className="pk-stat__label">Products</span><b className="pk-stat__value">{stats.total}</b></div>
        <div className="pk-panel pk-stat"><span className="pk-stat__label">Stocked value</span><b className="pk-stat__value">{inr(stats.value)}</b></div>
        <div className="pk-panel pk-stat">
          <span className="pk-stat__label">Low stock</span>
          <b className={`pk-stat__value ${stats.low ? "pk-stat__value--bad" : "pk-stat__value--good"}`}>{stats.low}</b>
        </div>
        <div className="pk-panel pk-stat"><span className="pk-stat__label">Made to order</span><b className="pk-stat__value">{stats.madeToOrder}</b></div>
      </section>

      {showForm && (
        <section className="pk-panel pk-form">
          <div className="pk-form__grid">
            <label className="pk-field"><span>Name</span>
              <input className="pk-input" value={form.name} onChange={setField("name")} /></label>
            <label className="pk-field"><span>Category</span>
              <input className="pk-input" placeholder="Calendars, Diaries…" value={form.category} onChange={setField("category")} /></label>
            <label className="pk-field"><span>Price by quantity (min:price)</span>
              <input className="pk-input" placeholder="1:180, 50:150, 100:120" value={form.tiers} onChange={setField("tiers")} /></label>
            <label className="pk-field"><span>Type</span>
              <select className="pk-input" value={form.type} onChange={setField("type")}>
                <option>Made to order</option><option>Stocked</option>
              </select></label>
            <label className="pk-field"><span>Opening stock</span>
              <input className="pk-input" type="number" value={form.stock} onChange={setField("stock")} /></label>
            <label className="pk-field"><span>Reorder level</span>
              <input className="pk-input" type="number" value={form.reorder} onChange={setField("reorder")} /></label>
            <label className="pk-field"><span>POS +/− step</span>
              <input className="pk-input" type="number" value={form.step} onChange={setField("step")} /></label>
          </div>
          <button className="pk-btn pk-btn--primary" onClick={saveProduct}>Save product</button>
        </section>
      )}

      <section className="pk-panel pk-tablewrap">
        <table className="pk-table">
          <thead>
            <tr>
              <th>Product</th><th>Category</th><th>Price by quantity</th><th>Type</th>
              <th>In stock</th><th>Reorder at</th><th>Status</th><th />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const stocked = p.type === "Stocked";
              const low = isLow(p);
              return (
                <tr key={p.id}>
                  <td><b>{p.name}</b></td>
                  <td>{p.category}</td>
                  <td>{tiersToLabel(p.tiers)}</td>
                  <td>{p.type}</td>
                  <td>{stocked ? p.stock : "—"}</td>
                  <td>{stocked ? p.reorder : "—"}</td>
                  <td><span className={`pk-badge ${low ? "pk-badge--low" : "pk-badge--ok"}`}>{low ? "Low" : "OK"}</span></td>
                  <td className="pk-actions">
                    <button className="pk-btn pk-btn--outline pk-btn--sm" onClick={() => openPricing(p)}>Pricing</button>
                    {stocked && (
                      <button className="pk-btn pk-btn--outline pk-btn--sm" onClick={() => setAdjustId(p.id)}>Adjust</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {editingId && (
        <div className="pk-overlay" onClick={() => setEditingId(null)}>
          <div className="pk-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="pk-modal__title">Edit pricing</h2>
            <label className="pk-field"><span>Price by quantity (min:price)</span>
              <input className="pk-input" value={tierText} onChange={(e) => setTierText(e.target.value)} /></label>
            <div className="pk-modal__foot">
              <button className="pk-btn pk-btn--outline" onClick={() => setEditingId(null)}>Cancel</button>
              <button className="pk-btn pk-btn--primary" onClick={savePricing}>Save pricing</button>
            </div>
          </div>
        </div>
      )}

      {adjustId && (
        <div className="pk-overlay" onClick={() => setAdjustId(null)}>
          <div className="pk-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="pk-modal__title">Adjust stock</h2>
            <label className="pk-field"><span>Quantity (use − to reduce)</span>
              <input className="pk-input" type="number" autoFocus value={adjustQty} onChange={(e) => setAdjustQty(e.target.value)} /></label>
            <div className="pk-modal__foot">
              <button className="pk-btn pk-btn--outline" onClick={() => setAdjustId(null)}>Cancel</button>
              <button className="pk-btn pk-btn--primary" onClick={applyAdjust}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}