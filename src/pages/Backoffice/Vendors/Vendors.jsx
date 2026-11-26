import { useState } from "react";
import "../../../assets/styles/backoffice/vendors.css";

/* ---------- config ---------- */
const STAGES = ["Invitation", "Documents", "Capability", "Compliance review", "Approved"];

const CHECKLISTS = [
  ["Contact person verified", "Category of supply defined", "NDA signed"],
  ["GST certificate received", "PAN card received", "Bank details and cancelled cheque", "MSME or trade licence"],
  ["Capacity and capability reviewed", "Rate card received", "Past work or sample reviewed"],
  ["Procurement review", "Accounts review", "Quality review"],
  ["Added to approved vendor list", "Payment terms set"],
];

const TOTAL_CHECKS = CHECKLISTS.flat().length;

const DETAIL_FIELDS = [
  ["phone", "Phone or WhatsApp"],
  ["email", "Email"],
  ["pan", "PAN"],
  ["address", "Address"],
  ["bank", "Bank or payment details"],
];

/* ---------- helpers ---------- */
const emptyChecks = () => CHECKLISTS.map((list) => list.map(() => false));
const checksUpTo = (stageCount) => CHECKLISTS.map((list, i) => list.map(() => i < stageCount));
const emptyDetails = () => ({ phone: "", email: "", pan: "", address: "", bank: "" });

const progressOf = (v) =>
  Math.round((v.checks.flat().filter(Boolean).length / TOTAL_CHECKS) * 100);

const stageDone = (v, s) => v.checks[s].every(Boolean);

const buildInviteText = (v) =>
  `Hello ${v.contact}, welcome to JR Printory. To complete your vendor onboarding, please send: ${CHECKLISTS[v.stage].join(", ")}.`;

/* ---------- seed data ---------- */
const seedVendors = () => {
  const alphaChecks = checksUpTo(2);
  alphaChecks[2][0] = true;
  return [
    { id: 298435, name: "jrpixel", contact: "jr", city: "nazareth", taxId: "9765432", stage: 4, checks: checksUpTo(4), details: emptyDetails(), docs: [] },
    { id: 779212, name: "Sri Murugan Printers", contact: "S. Murugan", city: "Sivakasi", taxId: "", stage: 4, checks: checksUpTo(5), details: emptyDetails(), docs: [] },
    { id: 778831, name: "Alpha Acrylics", contact: "D. Shah", city: "Mumbai", taxId: "", stage: 2, checks: alphaChecks, details: emptyDetails(), docs: [] },
    { id: 778905, name: "Gulf Packaging LLC", contact: "M. Hassan", city: "Sharjah", taxId: "", stage: 1, checks: checksUpTo(1), details: emptyDetails(), docs: [] },
  ];
};

/* ---------- main component ---------- */
export default function Vendors() {
  const [vendors, setVendors] = useState(seedVendors);
  const [activeId, setActiveId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState({ name: "", contact: "", city: "", taxId: "" });

  const active = vendors.find((v) => v.id === activeId);

  const patchVendor = (id, fn) =>
    setVendors((list) => list.map((v) => (v.id === id ? fn(v) : v)));

  const addVendor = () => {
    if (!draft.name.trim()) return;
    const vendor = {
      id: Date.now(),
      name: draft.name.trim(),
      contact: draft.contact.trim(),
      city: draft.city.trim(),
      taxId: draft.taxId.trim(),
      stage: 0,
      checks: emptyChecks(),
      details: emptyDetails(),
      docs: [],
    };
    setVendors((list) => [...list, vendor]);
    setDraft({ name: "", contact: "", city: "", taxId: "" });
    setFormOpen(false);
    setActiveId(vendor.id);
  };

  if (active) {
    return (
      <VendorDetail
        vendor={active}
        onBack={() => setActiveId(null)}
        onChange={(fn) => patchVendor(active.id, fn)}
      />
    );
  }

  return (
    <main className="vnd-page">
      <div className="vnd-page-head">
        <div>
          <h1 className="vnd-page-title">Vendors</h1>
          <p className="vnd-page-note">Invite, verify and approve suppliers before any PO is raised.</p>
        </div>
        <button className="vnd-btn vnd-btn--solid" onClick={() => setFormOpen((o) => !o)}>
          New vendor
        </button>
      </div>

      {formOpen && (
        <section className="vnd-panel">
          <div className="vnd-fields">
            {[
              ["name", "Business name"],
              ["contact", "Contact person"],
              ["city", "City or country"],
              ["taxId", "GST or tax ID"],
            ].map(([key, label]) => (
              <div className="vnd-field" key={key}>
                <label className="vnd-field-label">{label}</label>
                <input
                  className="vnd-input"
                  value={draft[key]}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                />
              </div>
            ))}
          </div>
          <button className="vnd-btn vnd-btn--solid vnd-btn--spaced" onClick={addVendor}>
            Start onboarding
          </button>
        </section>
      )}

      <section className="vnd-panel vnd-panel--scroll">
        <table className="vnd-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>City</th>
              <th>Stage</th>
              <th>Progress</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.id} className="vnd-row" onClick={() => setActiveId(v.id)}>
                <td><strong>{v.name}</strong></td>
                <td>{v.contact}</td>
                <td>{v.city}</td>
                <td><span className="vnd-badge">{STAGES[v.stage]}</span></td>
                <td className="vnd-progress-cell">
                  <div className="vnd-meter">
                    <i className="vnd-meter-fill" style={{ width: `${progressOf(v)}%` }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

/* ---------- detail view ---------- */
function VendorDetail({ vendor, onBack, onChange }) {
  const { stage, checks, details, docs } = vendor;
  const isLast = stage === STAGES.length - 1;
  const canAdvance = !isLast && stageDone(vendor, stage);
  const [docLabel, setDocLabel] = useState("");

  const tick = (i, value) =>
    onChange((v) => {
      const next = v.checks.map((list) => [...list]);
      next[v.stage][i] = value;
      return { ...v, checks: next };
    });

  const advance = () => onChange((v) => ({ ...v, stage: v.stage + 1 }));

  const setDetail = (key, value) =>
    onChange((v) => ({ ...v, details: { ...v.details, [key]: value } }));

  const addDoc = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const label = docLabel.trim() || file.name;
    onChange((v) => ({ ...v, docs: [...v.docs, { label, url: URL.createObjectURL(file) }] }));
    setDocLabel("");
    e.target.value = "";
  };

  const text = encodeURIComponent(buildInviteText(vendor));
  const waHref = `https://wa.me/${details.phone.replace(/\D/g, "")}?text=${text}`;
  const mailHref = `mailto:${details.email}?subject=${encodeURIComponent("Onboarding with JR Printory")}&body=${text}`;

  return (
    <main className="vnd-page">
      <button className="vnd-btn vnd-btn--outline vnd-btn--small" onClick={onBack}>
        Back to vendors
      </button>
      <h1 className="vnd-page-title vnd-page-title--detail">{vendor.name}</h1>
      <p className="vnd-page-note">
        {[vendor.contact, vendor.city, vendor.taxId].filter(Boolean).join(" · ")}
      </p>

      {/* stage pipeline */}
      <div className="vnd-pipeline">
        {STAGES.map((name, i) => (
          <div
            key={name}
            className={
              "vnd-pipeline-step" +
              (i < stage ? " vnd-pipeline-step--done" : "") +
              (i === stage ? " vnd-pipeline-step--current" : "")
            }
          >
            {name}
          </div>
        ))}
      </div>

      <div className="vnd-columns">
        {/* checklist */}
        <section className="vnd-panel">
          <h2 className="vnd-panel-title">{STAGES[stage]}: checklist</h2>
          {CHECKLISTS[stage].map((item, i) => (
            <label className="vnd-check" key={item}>
              <input type="checkbox" checked={checks[stage][i]} onChange={(e) => tick(i, e.target.checked)} />
              {item}
            </label>
          ))}
          {isLast ? (
            <p className="vnd-page-note vnd-hint">
              {stageDone(vendor, stage) ? "Onboarding complete." : "Finish the checklist to complete onboarding."}
            </p>
          ) : (
            <>
              <button className="vnd-btn vnd-btn--solid vnd-btn--spaced" disabled={!canAdvance} onClick={advance}>
                Move to {STAGES[stage + 1]}
              </button>
              <p className="vnd-page-note vnd-hint">Complete every item to move on.</p>
            </>
          )}
        </section>

        {/* details & documents */}
        <section className="vnd-panel">
          <h2 className="vnd-panel-title">Details and documents</h2>
          <div className="vnd-fields vnd-fields--pair">
            {DETAIL_FIELDS.map(([key, label]) => (
              <div className="vnd-field" key={key}>
                <label className="vnd-field-label">{label}</label>
                <input className="vnd-input" value={details[key]} onChange={(e) => setDetail(key, e.target.value)} />
              </div>
            ))}
          </div>

          <label className="vnd-field-label vnd-field-label--gap">Add a document (photo or scan)</label>
          <div className="vnd-fields vnd-fields--pair">
            <input
              className="vnd-input"
              placeholder="Label, for example GST certificate"
              value={docLabel}
              onChange={(e) => setDocLabel(e.target.value)}
            />
            <input className="vnd-input vnd-input--file" type="file" accept="image/*" onChange={addDoc} />
          </div>

          {docs.length > 0 && (
            <div className="vnd-gallery">
              {docs.map((d, i) => (
                <figure className="vnd-gallery-item" key={i}>
                  <img src={d.url} alt={d.label} />
                  <figcaption>{d.label}</figcaption>
                </figure>
              ))}
            </div>
          )}

          <div className="vnd-actions">
            <a className="vnd-btn vnd-btn--solid vnd-btn--small" href={waHref} target="_blank" rel="noopener noreferrer">
              Send invite on WhatsApp
            </a>
            <a className="vnd-btn vnd-btn--outline vnd-btn--small" href={mailHref}>
              Send invite by email
            </a>
          </div>
        </section>

        {/* completed stages */}
        <section className="vnd-panel">
          <h2 className="vnd-panel-title">Completed stages</h2>
          {STAGES.slice(0, stage).map((name) => (
            <div className="vnd-check vnd-check--done" key={name}>✓ {name}</div>
          ))}
        </section>
      </div>
    </main>
  );
}