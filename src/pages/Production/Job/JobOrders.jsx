import { useRef, useState } from "react";
import "../../../assets/styles/production/job-orders.css";

const STAGES = ["Planning", "Design approval", "Ready", "In production", "QC", "Dispatched", "Closed"];
const ROUTES = { in: "In-house", ext: "External vendor", sis: "Sister concern", none: "Not required" };
const PARTY = { in: "Internal team", ext: "External vendor", sis: "Sister concern" };
const COST_KINDS = ["Material", "Labour", "Vendor", "Intercompany", "Overhead"];

const COMPANY = "JR Printory";
const DEFAULT_TERMS = "Payment within 30 days of receipt. Goods must match the approved sample.";
const today = () => new Date().toISOString().slice(0, 10);
const stamp = () => new Date().toLocaleString("en-IN");
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

function parseProducts(text) {
  return text
    .split("\n")
    .map((l) => l.split(","))
    .filter((p) => p[0].trim())
    .map((p) => ({ name: p[0].trim(), qty: parseInt(p[1], 10) || 0 }));
}

function buildPlan(no, f) {
  const n = String(no).padStart(4, "0");
  const ops = [];
  const docs = [];
  const addDoc = (type, op, note) =>
    docs.push({ ref: `${{ "Design Job Card": "DC", "Internal Job Card": "IJC", "Material Requisition": "MR", "Vendor PO": "PO", "QC Record": "QC", "Dispatch Note": "DN" }[type]}-${n}-${docs.length + 1}`, type, op, note, date: new Date().toLocaleDateString("en-IN"), deliverBy: f.deadline, spec: "", terms: DEFAULT_TERMS, images: [], sentAt: null, status: "Draft" });
  const addOp = (name, route, party, docTypes) => {
    ops.push({ name, route, party, status: "Pending" });
    docTypes.forEach((t) => addDoc(t, name));
  };
  const routed = (name, route, first) => {
    if (route === "none") return;
    if (route === "in") addOp(name, route, PARTY.in, [first, ...(f.requisitions && name !== "Design" ? ["Material Requisition"] : [])]);
    else addOp(name, route, PARTY[route], ["Vendor PO"]);
  };
  routed("Design", f.design, "Design Job Card");
  routed("Printing", f.printing, "Internal Job Card");
  routed("Fabrication", f.fabrication, "Internal Job Card");
  if (f.assembly) {
    ops.push({ name: "Assembly and packing", route: "in", party: PARTY.in, status: "Pending" });
    addDoc("Internal Job Card", "Assembly and packing", "Final assembly");
  }
  if (f.qc) addOp("Quality inspection", "in", "QC team", ["QC Record"]);
  addOp("Dispatch", "in", "Stores", ["Dispatch Note"]);
  return { ops, docs };
}

// Status only ever moves forward on its own, based on what has happened.
function deriveStage(job) {
  const byName = (n) => job.ops.find((o) => o.name === n);
  let idx = 0;
  const design = byName("Design");
  if (!design || design.status === "Done") idx = 1;
  if (idx === 1 && job.docs.every((d) => d.status === "Approved")) idx = 2;
  const building = ["Printing", "Fabrication", "Assembly and packing"].map(byName).filter(Boolean);
  if (building.some((o) => o.status !== "Pending")) idx = 3;
  const qc = byName("Quality inspection");
  if (qc && qc.status !== "Pending") idx = 4;
  if (byName("Dispatch").status === "Done") idx = 5;
  return Math.max(idx, STAGES.indexOf(job.stage));
}

export default function JobOrders() {
  const [jobs, setJobs] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const nextNo = useRef(42);

  const current = jobs.find((j) => j.id === openId);

  const update = (id, fn, logLine) =>
    setJobs((list) =>
      list.map((j) => {
        if (j.id !== id) return j;
        const next = fn({ ...j, ops: j.ops.map((o) => ({ ...o })), docs: j.docs.map((d) => ({ ...d })) });
        next.stage = STAGES[deriveStage(next)];
        if (logLine) next.audit = [{ at: stamp(), text: logLine }, ...next.audit];
        return next;
      })
    );

  const createJob = (f) => {
    const id = nextNo.current++;
    const plan = buildPlan(id, f);
    setJobs((l) => [
      { id, no: `MJO-2026-${String(id).padStart(4, "0")}`, ...f, products: parseProducts(f.products), stage: "Planning", rev: 1, costs: [], ...plan, audit: [{ at: stamp(), text: `Created with ${plan.ops.length} operations and ${plan.docs.length} documents` }] },
      ...l,
    ]);
    setShowForm(false);
    setOpenId(id); // open the new job so its generated plan is visible straight away
  };

  if (current) return <JobDetail job={current} update={update} onBack={() => setOpenId(null)} onDelete={() => { setJobs((l) => l.filter((j) => j.id !== current.id)); setOpenId(null); }} />;

  return (
    <main className="jx-page">
      <header className="jx-head">
        <div>
          <h1>Job orders</h1>
          <p className="jx-muted">One master record per customer order. Documents, vendor POs and costs all hang off it.</p>
        </div>
        <button className="jx-btn" onClick={() => setShowForm((v) => !v)}>New job order</button>
      </header>
      {showForm && <NewJobForm onCreate={createJob} />}
      <section className="jx-panel jx-scroll">
        {jobs.length === 0 ? (
          <p className="jx-muted jx-empty">No job orders yet. Choose New job order to create the first one.</p>
        ) : (
          <table className="jx-table">
            <thead><tr>{["Job", "Customer", "Project", "Deadline", "Value", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id} className="jx-row-link" onClick={() => setOpenId(j.id)}>
                  <td><b>{j.no}</b></td>
                  <td>{j.customer}</td>
                  <td>{j.project}</td>
                  <td className={j.deadline < today() && j.stage !== "Closed" ? "jx-late" : ""}>{j.deadline}</td>
                  <td>{inr(j.value)}</td>
                  <td><span className="jx-chip jx-chip--info">{j.stage}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

function NewJobForm({ onCreate }) {
  const [f, setF] = useState({
    customer: "ABC Corporation", project: "Annual Corporate Gift Set", deadline: today(), value: 300000,
    products: "Custom Diary, 500\nGift Box, 500\nAcrylic Trophy, 25",
    design: "in", printing: "in", fabrication: "in", requisitions: true, assembly: true, qc: true,
  });
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = () => {
    if (!f.project.trim()) return setError("Enter a project name.");
    if (f.deadline < today()) return setError("The delivery deadline is in the past. Pick today or a later date.");
    if (!(Number(f.value) > 0)) return setError("Enter an order value above zero.");
    if (parseProducts(f.products).length === 0) return setError("Add at least one product.");
    setError("");
    onCreate({ ...f, value: Number(f.value) });
  };

  const routeSelect = (k, label) => (
    <label className="jx-field">{label}
      <select value={f[k]} onChange={set(k)}>{Object.entries(ROUTES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </label>
  );

  return (
    <section className="jx-panel jx-form">
      <div className="jx-grid4">
        <label className="jx-field">Customer (approved only)
          <select value={f.customer} onChange={set("customer")}><option>ABC Corporation</option></select>
        </label>
        <label className="jx-field">Project<input value={f.project} onChange={set("project")} /></label>
        <label className="jx-field">Delivery deadline<input type="date" min={today()} value={f.deadline} onChange={set("deadline")} /></label>
        <label className="jx-field">Order value (₹)<input type="number" value={f.value} onChange={set("value")} /></label>
      </div>
      <label className="jx-field jx-field--products">Products, one per line as name, quantity
        <textarea rows={3} value={f.products} onChange={set("products")} />
      </label>
      <div className="jx-grid3">{routeSelect("design", "Design")}{routeSelect("printing", "Printing")}{routeSelect("fabrication", "Fabrication")}</div>
      {[["requisitions", "Material requisitions for in-house work"], ["assembly", "Final assembly and packing job"], ["qc", "QC required before dispatch"]].map(([k, t]) => (
        <label key={k} className="jx-check"><input type="checkbox" checked={f[k]} onChange={set(k)} /> {t}</label>
      ))}
      {error && <p className="jx-error" role="alert">{error}</p>}
      <button className="jx-btn" onClick={submit}>Generate job plan</button>
    </section>
  );
}

function JobDetail({ job, update, onBack, onDelete }) {
  const [cost, setCost] = useState({ kind: "Material", note: "", amount: "" });
  const [notice, setNotice] = useState("");
  const [openDoc, setOpenDoc] = useState(null);

  if (openDoc !== null && job.docs[openDoc])
    return <DocView job={job} doc={job.docs[openDoc]} index={openDoc} update={update} onBack={() => setOpenDoc(null)} />;

  const booked = job.costs.reduce((s, c) => s + c.amount, 0);
  const pct = (booked / job.value) * 100;
  const done = job.ops.filter((o) => o.status === "Done").length;
  const stageIdx = STAGES.indexOf(job.stage);
  const overdue = job.deadline < today() && job.stage !== "Closed";

  const docsFor = (opName) => job.docs.filter((d) => d.op === opName);

  const advanceOp = (i) => {
    const op = job.ops[i];
    if (op.status === "Pending") {
      const unapproved = docsFor(op.name).filter((d) => d.status !== "Approved");
      if (unapproved.length) return setNotice(`Approve ${unapproved.map((d) => d.ref).join(", ")} before starting ${op.name}.`);
    }
    setNotice("");
    const to = op.status === "Pending" ? "In progress" : "Done";
    update(job.id, (j) => { j.ops[i].status = to; return j; }, `${op.name}: ${to}`);
  };

  const approveDoc = (i) => update(job.id, (j) => { j.docs[i].status = "Approved"; return j; }, `${job.docs[i].ref} approved`);

  const changeStage = (to) => {
    const target = STAGES.indexOf(to);
    if (Math.abs(target - stageIdx) !== 1) return setNotice(`Status moves one step at a time. From ${job.stage} choose ${STAGES[stageIdx + 1] || STAGES[stageIdx - 1]}.`);
    if (target === STAGES.length - 1 && job.ops.some((o) => o.status !== "Done")) return setNotice("Finish every operation before closing the job.");
    setNotice("");
    update(job.id, (j) => { j.stage = to; return j; }, `Status set to ${to}`);
  };

  const revise = () => {
    const reason = window.prompt("Reason for revising the specification");
    if (!reason) return;
    const released = job.docs.filter((d) => d.status === "Approved").length;
    update(job.id, (j) => { j.rev += 1; j.docs.forEach((d) => (d.status = "Draft")); return j; },
      `Revision ${job.rev + 1}: ${reason}. ${released} approved document(s) sent back to Draft` + (released === 0 ? " (none had been approved yet)" : ""));
  };

  const bookCost = () => {
    const amount = Number(cost.amount);
    if (!(amount > 0)) return setNotice("Enter a cost amount above zero.");
    setNotice("");
    update(job.id, (j) => { j.costs = [...j.costs, { kind: cost.kind, note: cost.note, amount }]; return j; }, `Cost booked: ${cost.kind} ${inr(amount)}`);
    setCost({ ...cost, note: "", amount: "" });
  };

  return (
    <main className="jx-page">
      <header className="jx-sticky">
      <button className="jx-btn jx-btn--ghost jx-btn--sm" onClick={onBack}>Back to job orders</button>
      <h1 className="jx-title">{job.no} · {job.project}</h1>
      <p className="jx-muted">{job.customer} · Specification revision {job.rev}</p>

      <ol className="jx-track">
        {STAGES.map((s, i) => <li key={s} className={i === stageIdx ? "is-current" : i < stageIdx ? "is-past" : ""}>{s}</li>)}
      </ol>
      </header>

      <div className="jx-stats">
        <div className="jx-panel jx-stat"><small>Order value</small><b>{inr(job.value)}</b></div>
        <div className="jx-panel jx-stat"><small>Deadline</small><b className={overdue ? "jx-late" : ""}>{job.deadline}{overdue && " (overdue)"}</b></div>
        <div className="jx-panel jx-stat"><small>Cost booked</small><b className="jx-warn">{inr(booked)} ({pct.toFixed(2)}%)</b></div>
        <div className="jx-panel jx-stat"><small>Operations done</small><b className="jx-good">{Math.round((done / job.ops.length) * 100)}%</b></div>
      </div>

      {notice && <p className="jx-error" role="alert">{notice}</p>}

      <div className="jx-panel jx-bar">
        <label className="jx-inline">Job status
          <select value={job.stage} onChange={(e) => changeStage(e.target.value)}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <div className="jx-actions">
          <button className="jx-btn jx-btn--ghost jx-btn--sm" onClick={revise}>Revise specification</button>
          <button className="jx-btn jx-btn--danger jx-btn--sm" onClick={() => window.confirm("Delete this job order?") && onDelete()}>Delete job</button>
        </div>
      </div>

      <section className="jx-panel jx-scroll">
        <h2>Products</h2>
        <table className="jx-table"><thead><tr><th>Product</th><th>Quantity</th></tr></thead>
          <tbody>{job.products.map((p) => <tr key={p.name}><td>{p.name}</td><td>{p.qty}</td></tr>)}</tbody></table>
      </section>

      <section className="jx-panel jx-scroll">
        <h2>Operations</h2>
        <table className="jx-table"><thead><tr><th>#</th><th>Operation</th><th>Route</th><th>Party</th><th>Status</th><th /></tr></thead>
          <tbody>{job.ops.map((o, i) => (
            <tr key={o.name}>
              <td>{i + 1}</td><td>{o.name}</td><td>{ROUTES[o.route]}</td><td>{o.party}</td>
              <td><span className={`jx-chip ${o.status === "Done" ? "jx-chip--info" : "jx-chip--wait"}`}>{o.status}</span></td>
              <td>{o.status !== "Done" && <button className="jx-btn jx-btn--sm" onClick={() => advanceOp(i)}>{o.status === "Pending" ? "Start" : "Finish"}</button>}</td>
            </tr>))}</tbody></table>
      </section>

      <section className="jx-panel jx-scroll">
        <h2>Generated documents</h2>
        <p className="jx-muted">Each one carries {job.no}. An approved document changes only through a revision.</p>
        <table className="jx-table"><thead><tr><th>Reference</th><th>Type</th><th>Operation</th><th>Status</th><th /></tr></thead>
          <tbody>{job.docs.map((d, i) => (
            <tr key={d.ref}>
              <td><b>{d.ref}</b></td>
              <td>{d.type}{d.note && <><br /><span className="jx-muted">{d.note}</span></>}</td>
              <td>{d.op}</td>
              <td><span className={`jx-chip ${d.status === "Approved" ? "jx-chip--ok" : "jx-chip--idle"}`}>{d.status}</span></td>
              <td>
                <div className="jx-actions">
                  <button className="jx-btn jx-btn--ghost jx-btn--sm" onClick={() => setOpenDoc(i)}>Open</button>
                  {d.status === "Draft" && <button className="jx-btn jx-btn--sm" onClick={() => approveDoc(i)}>Approve</button>}
                </div>
              </td>
            </tr>))}</tbody></table>
      </section>

      <div className="jx-split">
        <section className="jx-panel">
          <h2>Job cost ledger</h2>
          {job.costs.length === 0 ? <p className="jx-muted">No costs booked yet.</p> : (
            <table className="jx-table"><tbody>{job.costs.map((c, i) => <tr key={i}><td>{c.kind}</td><td className="jx-muted">{c.note}</td><td>{inr(c.amount)}</td></tr>)}</tbody></table>
          )}
          <div className="jx-grid3 jx-gap-top">
            <select value={cost.kind} onChange={(e) => setCost({ ...cost, kind: e.target.value })}>{COST_KINDS.map((k) => <option key={k}>{k}</option>)}</select>
            <input placeholder="Note" value={cost.note} onChange={(e) => setCost({ ...cost, note: e.target.value })} />
            <input type="number" placeholder="Amount (₹)" value={cost.amount} onChange={(e) => setCost({ ...cost, amount: e.target.value })} />
          </div>
          <button className="jx-btn jx-gap-top" onClick={bookCost}>Book cost</button>
        </section>
        <section className="jx-panel">
          <h2>Audit trail</h2>
          <ul className="jx-log">{job.audit.map((a, i) => <li key={i}>{a.at} · {a.text}</li>)}</ul>
        </section>
      </div>
    </main>
  );
}

function DocView({ job, doc, index, update, onBack }) {
  const locked = doc.status !== "Draft";
  const [flash, setFlash] = useState("");
  const party = job.ops.find((o) => o.name === doc.op)?.party || "Internal team";
  const patch = (p, log) => update(job.id, (j) => { Object.assign(j.docs[index], p); return j; }, log);

  const products = job.products.map((p) => `${p.name} x ${p.qty}`).join(", ");
  const msg = `${doc.type} ${doc.ref} from ${COMPANY}\nJob: ${job.no}, ${job.project}\nProducts: ${products}\nDelivery by: ${doc.deliverBy}\n\nSpecification:\n${doc.spec.trim() || "(see document)"}\n\nTerms: ${doc.terms}`;
  const subject = `${doc.type} ${doc.ref}, ${job.no}`;

  const addImages = async (e) => {
    const files = [...e.target.files].slice(0, 6 - doc.images.length);
    const urls = await Promise.all(files.map((f) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); })));
    patch({ images: [...doc.images, ...urls] });
    e.target.value = "";
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(msg); setFlash("Message copied."); } catch { setFlash("Copy failed. Select the text and copy it yourself."); }
  };

  return (
    <main className="jx-page">
      <button className="jx-btn jx-btn--ghost jx-btn--sm" onClick={onBack}>Back to job</button>
      <h1 className="jx-title">{doc.type} · {doc.ref}</h1>
      <p className="jx-muted">{job.no} · Status: {doc.status}</p>
      {locked && <p className="jx-muted">This document is approved. It changes only through a revision of the job specification.</p>}

      <div className="jx-docgrid jx-gap-top">
        <div className="jx-docside">
          <section className="jx-panel jx-form">
            <h2>Describe the work</h2>
            <label className="jx-field">Delivery by
              <input type="date" disabled={locked} value={doc.deliverBy} onChange={(e) => patch({ deliverBy: e.target.value })} />
            </label>
            <label className="jx-field">Specification: size, material, finish, colours, packing
              <textarea rows={6} disabled={locked} value={doc.spec} onChange={(e) => patch({ spec: e.target.value })} />
            </label>
            <label className="jx-field">Terms
              <textarea rows={3} disabled={locked} value={doc.terms} onChange={(e) => patch({ terms: e.target.value })} />
            </label>
            <label className="jx-field">Reference images (up to 6)
              <input type="file" accept="image/*" multiple disabled={locked || doc.images.length >= 6} onChange={addImages} />
            </label>
            {doc.images.length > 0 && (
              <ul className="jx-thumbs">
                {doc.images.map((src, k) => (
                  <li key={k}>
                    <img src={src} alt={`Reference ${k + 1}`} />
                    {!locked && <button className="jx-thumb-x" aria-label={`Remove image ${k + 1}`} onClick={() => patch({ images: doc.images.filter((_, n) => n !== k) })}>×</button>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="jx-panel jx-form">
            <h2>Send to vendor</h2>
            <p className="jx-muted">{doc.sentAt ? `Marked as sent on ${doc.sentAt}.` : "Not sent yet."}</p>
            <textarea className="jx-msg" readOnly rows={8} value={msg} />
            <div className="jx-actions jx-gap-top">
              <a className="jx-btn jx-btn--sm jx-link" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(msg)}`}>WhatsApp</a>
              <a className="jx-btn jx-btn--ghost jx-btn--sm jx-link" href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`}>Email</a>
              <button className="jx-btn jx-btn--ghost jx-btn--sm" onClick={copy}>Copy message</button>
              <button className="jx-btn jx-btn--sm" onClick={() => patch({ sentAt: stamp() }, `${doc.ref} marked as sent`)}>Mark as sent</button>
            </div>
            {flash && <p className="jx-muted" role="status">{flash}</p>}
            <p className="jx-muted">These links carry the text only. The images stay in the order document, so share that with the vendor or attach the pictures yourself.</p>
          </section>
        </div>

        <article className="jx-paper">
          <div className="jx-paper-top">
            <div>
              <h2>{doc.type.toUpperCase()}</h2>
              <div>{doc.ref} · {doc.date}</div>
            </div>
            <div className="jx-right"><b>{COMPANY}</b><br />Job {job.no}</div>
          </div>
          <hr className="jx-paper-hr" />
          <div className="jx-paper-top">
            <div><small>To</small><br /><b>{party}</b></div>
            <div className="jx-right"><small>Deliver by</small><br /><b>{doc.deliverBy}</b><br />{job.customer} order</div>
          </div>
          <table className="jx-paper-table">
            <thead><tr><th>Product</th><th>Quantity</th></tr></thead>
            <tbody>{job.products.map((p) => <tr key={p.name}><td>{p.name}</td><td>{p.qty}</td></tr>)}</tbody>
          </table>
          <h3>Specification</h3>
          <div className="jx-pre">{doc.spec.trim() || "No description added yet."}</div>
          <h3>Terms</h3>
          <div>{doc.terms}</div>
          {doc.images.length > 0 && <div className="jx-paper-imgs">{doc.images.map((src, k) => <img key={k} src={src} alt={`Reference ${k + 1}`} />)}</div>}
          <div className="jx-paper-sign"><span>Authorised by: __________</span><span>Vendor acknowledgement: __________</span></div>
        </article>
      </div>
    </main>
  );
}