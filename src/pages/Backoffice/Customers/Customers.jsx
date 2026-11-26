import { useState } from "react";
import "../../../assets/styles/backoffice/customers.css";

const STAGES = ["Lead", "Documents", "Credit terms", "Approval", "Active"];
const CHECKLISTS = [
  ["Contact person verified", "Business type captured", "Billing address captured"],
  ["GST certificate received", "PAN card received", "KYC or ID proof received"],
  ["Payment terms agreed", "Credit limit set", "Price list assigned"],
  ["Sales manager sign-off", "Accounts sign-off"],
  ["Welcome pack sent", "First order placed"],
];
const TOTAL_ITEMS = CHECKLISTS.reduce((n, l) => n + l.length, 0);

const emptyChecks = () => CHECKLISTS.map((l) => l.map(() => false));
const filled = (stagesDone, partial = {}) =>
  CHECKLISTS.map((l, i) =>
    l.map((_, j) => i < stagesDone || (partial[i] || []).includes(j))
  );
const emptyDetails = () => ({ phone: "", email: "", pan: "", address: "", bank: "" });

const SEED = [
  { id: 1, name: "XYZ textile", contact: "Johny", city: "Mumbai", gst: "", stage: 4, checks: filled(4), details: emptyDetails(), docs: [] },
  { id: 2, name: "ABC Corporation", contact: "Rahul Menon", city: "Kochi", gst: "", stage: 4, checks: filled(5), details: emptyDetails(), docs: [] },
  { id: 3, name: "Greenleaf Hotels", contact: "Anita Roy", city: "Dubai", gst: "", stage: 1, checks: filled(1, { 1: [0] }), details: emptyDetails(), docs: [] },
  { id: 4, name: "Nova Retail", contact: "Faisal K", city: "Bengaluru", gst: "", stage: 4, checks: filled(5), details: emptyDetails(), docs: [] },
];

const progressOf = (c) => Math.round((c.checks.flat().filter(Boolean).length / TOTAL_ITEMS) * 100);

export default function Customers() {
  const [customers, setCustomers] = useState(SEED);
  const [openId, setOpenId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const update = (id, fn) =>
    setCustomers((list) => list.map((c) => (c.id === id ? fn(c) : c)));

  const addCustomer = (data) => {
    if (!data.name.trim()) return;
    setCustomers((list) => [
      ...list,
      { id: Date.now(), ...data, stage: 0, checks: emptyChecks(), details: emptyDetails(), docs: [] },
    ]);
    setShowForm(false);
  };

  const current = customers.find((c) => c.id === openId);

  return (
    <div className="onb-app">
      <main className="onb-main">
        {current ? (
          <CustomerDetail
            customer={current}
            onBack={() => setOpenId(null)}
            onChange={(fn) => update(current.id, fn)}
          />
        ) : (
          <CustomerList
            customers={customers}
            showForm={showForm}
            onToggleForm={() => setShowForm((v) => !v)}
            onAdd={addCustomer}
            onOpen={setOpenId}
          />
        )}
      </main>
    </div>
  );
}

function CustomerList({ customers, showForm, onToggleForm, onAdd, onOpen }) {
  const [form, setForm] = useState({ name: "", contact: "", city: "", gst: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <div className="onb-pagehead">
        <div>
          <h1 className="onb-title">Customers</h1>
          <p className="onb-muted">Capture, verify and approve customers before credit is given.</p>
        </div>
        <button className="onb-btn" onClick={onToggleForm}>New customer</button>
      </div>

      {showForm && (
        <section className="onb-panel">
          <div className="onb-fields">
            <label className="onb-field">Business name<input value={form.name} onChange={set("name")} /></label>
            <label className="onb-field">Contact person<input value={form.contact} onChange={set("contact")} /></label>
            <label className="onb-field">City or country<input value={form.city} onChange={set("city")} /></label>
            <label className="onb-field">GST or tax ID<input value={form.gst} onChange={set("gst")} /></label>
          </div>
          <button
            className="onb-btn onb-btn--gap"
            onClick={() => {
              onAdd(form);
              setForm({ name: "", contact: "", city: "", gst: "" });
            }}
          >
            Start onboarding
          </button>
        </section>
      )}

      <section className="onb-panel onb-panel--table">
        <table className="onb-table">
          <thead>
            <tr>
              <th>Name</th><th>Contact</th><th>City</th><th>Stage</th><th>Progress</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="onb-row" onClick={() => onOpen(c.id)}>
                <td><b>{c.name}</b></td>
                <td>{c.contact}</td>
                <td>{c.city}</td>
                <td><span className="onb-chip">{STAGES[c.stage]}</span></td>
                <td className="onb-progress-cell">
                  <div className="onb-meter"><i style={{ width: `${progressOf(c)}%` }} /></div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function CustomerDetail({ customer: c, onBack, onChange }) {
  const [docLabel, setDocLabel] = useState("");
  const items = CHECKLISTS[c.stage];
  const stageChecks = c.checks[c.stage];
  const allDone = stageChecks.every(Boolean);
  const isLast = c.stage === STAGES.length - 1;

  const tick = (j, value) =>
    onChange((x) => ({
      ...x,
      checks: x.checks.map((row, i) => (i === x.stage ? row.map((v, k) => (k === j ? value : v)) : row)),
    }));

  const advance = () => onChange((x) => ({ ...x, stage: x.stage + 1 }));
  const setDetail = (k, v) => onChange((x) => ({ ...x, details: { ...x.details, [k]: v } }));

  const addImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      onChange((x) => ({
        ...x,
        docs: [...x.docs, { label: docLabel.trim() || file.name, src: reader.result }],
      }));
    reader.readAsDataURL(file);
    setDocLabel("");
    e.target.value = "";
  };

  const invite = `Hello ${c.contact}, welcome to JR Printory. To complete your customer onboarding, please send: ${items.join(", ")}.`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(invite)}`;
  const mailLink = `mailto:?subject=${encodeURIComponent("Onboarding with JR Printory")}&body=${encodeURIComponent(invite)}`;

  const detailFields = [
    ["phone", "Phone or WhatsApp"], ["email", "Email"],
    ["pan", "PAN"], ["address", "Address"], ["bank", "Bank or payment details"],
  ];

  return (
    <>
      <button className="onb-btn onb-btn--ghost onb-btn--small" onClick={onBack}>Back to customers</button>
      <h1 className="onb-title onb-title--detail">{c.name}</h1>
      <p className="onb-muted">{c.contact} · {c.city}</p>

      <div className="onb-steps" role="list">
        {STAGES.map((s, i) => {
          const state = i < c.stage ? "onb-step--done" : i === c.stage ? "onb-step--now" : "";
          return <div key={s} role="listitem" className={`onb-step ${state}`}>{s}</div>;
        })}
      </div>

      <div className="onb-grid">
        <section className="onb-panel">
          <h2 className="onb-subtitle">{STAGES[c.stage]}: checklist</h2>
          {items.map((label, j) => (
            <label key={label} className="onb-check">
              <input type="checkbox" checked={stageChecks[j]} onChange={(e) => tick(j, e.target.checked)} />
              {label}
            </label>
          ))}

          {!isLast && (
            <>
              <button className="onb-btn onb-btn--gap" disabled={!allDone} onClick={advance}>
                Move to {STAGES[c.stage + 1]}
              </button>
              <p className="onb-muted">Complete every item to move on.</p>
            </>
          )}
          {isLast && (
            <p className="onb-note">
              {allDone
                ? "✓ Onboarding is complete. This customer can now be used in billing and job orders."
                : "Finish the checklist to complete onboarding."}
            </p>
          )}
        </section>

        <section className="onb-panel">
          <h2 className="onb-subtitle">Details and documents</h2>
          <div className="onb-fields onb-fields--two">
            {detailFields.map(([key, label]) => (
              <label key={key} className="onb-field">
                {label}
                <input value={c.details[key]} onChange={(e) => setDetail(key, e.target.value)} />
              </label>
            ))}
          </div>

          <label className="onb-field onb-field--gap">Add a document (photo or scan)</label>
          <div className="onb-fields onb-fields--two">
            <input
              className="onb-input"
              placeholder="Label, for example GST certificate"
              value={docLabel}
              onChange={(e) => setDocLabel(e.target.value)}
            />
            <input className="onb-input" type="file" accept="image/*" onChange={addImage} />
          </div>

          <div className="onb-docs">
            {c.docs.map((d, i) => (
              <figure key={i} className="onb-doc">
                <img src={d.src} alt={d.label} />
                <figcaption>{d.label}</figcaption>
              </figure>
            ))}
          </div>

          <div className="onb-actions">
            <a className="onb-btn onb-btn--small" target="_blank" rel="noopener noreferrer" href={waLink}>
              Send invite on WhatsApp
            </a>
            <a className="onb-btn onb-btn--ghost onb-btn--small" href={mailLink}>
              Send invite by email
            </a>
          </div>
        </section>

        <section className="onb-panel">
          <h2 className="onb-subtitle">Completed stages</h2>
          {c.stage === 0 ? (
            <p className="onb-muted">None yet.</p>
          ) : (
            STAGES.slice(0, c.stage).map((s) => (
              <div key={s} className="onb-check onb-check--static">✓ {s}</div>
            ))
          )}
        </section>
      </div>
    </>
  );
}