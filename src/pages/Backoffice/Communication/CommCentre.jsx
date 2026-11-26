import { useMemo, useState } from "react";
import "../../../assets/styles/backoffice/commcentre.css";

const CUSTOMERS = ["XYZ textile", "ABC Corporation", "Greenleaf Hotels", "Nova Retail"];

const RULES = [
  {
    key: "order",
    title: "Order updates",
    text: "Sent when a job is confirmed, approved, in production or in quality check.",
  },
  {
    key: "ship",
    title: "Shipping updates",
    text: "Sent when a job is dispatched, with a place to add courier and tracking details.",
  },
  {
    key: "pay",
    title: "Payment reminders",
    text: "Raised for dispatched jobs and unpaid invoices, and a receipt when payment is marked received.",
  },
];

const FILTERS = [
  { key: "all", label: "All" },
  { key: "Queued", label: "Queued" },
  { key: "Sent", label: "Sent" },
  { key: "order", label: "Order updates" },
  { key: "ship", label: "Shipping" },
  { key: "pay", label: "Payments" },
];

const KIND_LABEL = { order: "Order update", ship: "Shipping", pay: "Payment", custom: "Message" };

const ORDER_TEXT = (o, tail) =>
  `Hi ABC Corporation, your order ${o} (Annual Corporate Gift Set) is confirmed. Delivery is targeted for 2026-10-30. ${tail}`;
const UPDATE_TEXT = (o, what) =>
  `Hi ABC Corporation, update on order ${o} (Annual Corporate Gift Set): ${what}. Expected delivery: 2026-10-30.`;

const confirmed = (id, order, when) => ({
  id, kind: "order", customer: "ABC Corporation", ref: order, when, status: "Queued", phone: "",
  text: ORDER_TEXT(order, "We will keep you updated here."),
});
const update = (id, order, when, what) => ({
  id, kind: "order", customer: "ABC Corporation", ref: order, when, status: "Queued", phone: "",
  text: UPDATE_TEXT(order, what),
});

const SEED = [
  {
    id: 1795157672500, kind: "pay", customer: "Walk-in Customer", ref: "INV-1037",
    when: "20/11/2026, 12:24:29 pm", status: "Sent", sentAt: "24/11/2026, 9:15:22 am", phone: "",
    text: "Hi Walk-in Customer, invoice INV-1037 for ₹95 is due on 20/11/2026. Please pay by UPI, card or bank transfer and share the confirmation here. Thank you, JR Printory.",
  },
  confirmed(1795082393479, "MJO-2026-0053", "19/11/2026, 3:29:53 pm"),
  confirmed(1795075547503, "MJO-2026-0052", "19/11/2026, 1:35:39 pm"),
  confirmed(1795072208907, "MJO-2026-0051", "19/11/2026, 12:40:04 pm"),
  update(1795071399856, "MJO-2026-0050", "19/11/2026, 12:26:30 pm", "your artwork is ready for approval"),
  confirmed(1795071391258, "MJO-2026-0050", "19/11/2026, 12:26:26 pm"),
  confirmed(1795069270243, "MJO-2026-0049", "19/11/2026, 11:51:10 am"),
  confirmed(1795068691506, "MJO-2026-0048", "19/11/2026, 11:41:22 am"),
  update(1795067186773, "MJO-2026-0046", "19/11/2026, 11:16:17 am", "your artwork is ready for approval"),
  confirmed(1795067170742, "MJO-2026-0046", "19/11/2026, 11:16:09 am"),
  confirmed(1795066034866, "MJO-2026-0045", "19/11/2026, 10:57:08 am"),
  update(1795065970545, "MJO-2026-0044", "19/11/2026, 10:56:01 am", "your order is in final quality check"),
  update(1795065965591, "MJO-2026-0044", "19/11/2026, 10:55:59 am", "your order is now in production"),
  update(1795065957879, "MJO-2026-0044", "19/11/2026, 10:55:55 am", "your order is approved and ready for production"),
  update(1795065954932, "MJO-2026-0044", "19/11/2026, 10:55:53 am", "your artwork is ready for approval"),
  confirmed(1795065944415, "MJO-2026-0044", "19/11/2026, 10:55:39 am"),
  confirmed(1795065834711, "MJO-2026-0043", "19/11/2026, 10:53:54 am"),
  {
    id: 1794999828335, kind: "pay", customer: "Mike Brown", ref: "INV-1024",
    when: "18/11/2026, 4:33:46 pm", status: "Queued", phone: "",
    text: "Hi Mike Brown, a friendly reminder from JR Printory: invoice INV-1024 for ₹42.3 is awaiting payment. Please pay by UPI, card or bank transfer and share the confirmation here. Thank you.",
  },
  confirmed(1794999782727, "MJO-2026-0042", "18/11/2026, 4:32:58 pm"),
];

const nowStamp = () =>
  new Date().toLocaleString("en-GB", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true,
  });

const waLink = (phone, text) => {
  const digits = (phone || "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

export default function CommCentre({ unpaidInvoices = 3, initialMessages = SEED }) {
  const [messages, setMessages] = useState(initialMessages);
  const [rules, setRules] = useState({ order: true, ship: true, pay: true });
  const [filter, setFilter] = useState("all");
  const [customer, setCustomer] = useState(CUSTOMERS[0]);
  const [draft, setDraft] = useState("");

  const patch = (id, changes) =>
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, ...changes } : m)));

  const addToQueue = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((list) => [
      { id: Date.now(), kind: "custom", customer, ref: "", when: nowStamp(), status: "Queued", phone: "", text },
      ...list,
    ]);
    setDraft("");
  };

  const markSent = (id) => patch(id, { status: "Sent", sentAt: nowStamp() });
  const discard = (id) => setMessages((list) => list.filter((m) => m.id !== id));

  const queuedCount = messages.filter((m) => m.status === "Queued").length;
  const sentCount = messages.filter((m) => m.status === "Sent").length;
  const rulesOn = Object.values(rules).filter(Boolean).length;

  const visible = useMemo(
    () =>
      messages.filter((m) => {
        if (filter === "all") return true;
        if (filter === "Queued" || filter === "Sent") return m.status === filter;
        return m.kind === filter;
      }),
    [messages, filter]
  );

  return (
    <main className="cm-root">
      <header className="cm-head">
        <h1 className="cm-title">💬 Communication centre</h1>
        <span className="cm-badge">WhatsApp</span>
      </header>
      <p className="cm-intro">
        Order, shipping and payment messages are written for you the moment something changes. Review, then send.
      </p>

      <section className="cm-stats">
        <div className="cm-panel cm-stat">
          <small>Waiting to send</small>
          <b className="cm-stat-warn">{queuedCount}</b>
        </div>
        <div className="cm-panel cm-stat">
          <small>Sent</small>
          <b className="cm-stat-ok">{sentCount}</b>
        </div>
        <div className="cm-panel cm-stat">
          <small>Unpaid invoices</small>
          <b className="cm-stat-bad">{unpaidInvoices}</b>
        </div>
        <div className="cm-panel cm-stat">
          <small>Rules switched on</small>
          <b>{rulesOn} of {RULES.length}</b>
        </div>
      </section>

      <section className="cm-split">
        <div className="cm-panel">
          <h2 className="cm-panel-title">Automatic messages</h2>
          {RULES.map((r) => (
            <label className="cm-rule" key={r.key}>
              <input
                type="checkbox"
                checked={rules[r.key]}
                onChange={(e) => setRules((s) => ({ ...s, [r.key]: e.target.checked }))}
              />
              <span>
                <b>{r.title}</b>
                <br />
                <span className="cm-muted">{r.text}</span>
              </span>
            </label>
          ))}
        </div>

        <div className="cm-panel">
          <h2 className="cm-panel-title">Write a message</h2>
          <div className="cm-field">
            <label htmlFor="cm-customer">Customer</label>
            <select id="cm-customer" className="cm-input" value={customer} onChange={(e) => setCustomer(e.target.value)}>
              {CUSTOMERS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="cm-field">
            <label htmlFor="cm-text">Message</label>
            <textarea
              id="cm-text"
              className="cm-input"
              rows={4}
              placeholder="Type an update for the customer"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </div>
          <button type="button" className="cm-btn cm-btn-main" onClick={addToQueue}>
            Add to queue
          </button>
        </div>
      </section>

      <nav className="cm-filters" aria-label="Filter messages">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={`cm-chip${filter === f.key ? " cm-chip-active" : ""}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </nav>

      {visible.length === 0 && <p className="cm-empty">No messages here yet.They appear when a job changes status,is dispatched,or an invoice is unpaid.</p>}

      {visible.map((m) => {
        const isSent = m.status === "Sent";
        return (
          <article className="cm-panel cm-msg" key={m.id}>
            <div className="cm-msg-top">
              <div>
                <b>{m.customer}</b>{" "}
                <span className="cm-kind">{KIND_LABEL[m.kind]}</span>{" "}
                <span className="cm-muted">
                  {m.ref && `${m.ref} · `}
                  {m.when}
                </span>
              </div>
              <span className={`cm-status ${isSent ? "cm-status-sent" : "cm-status-queued"}`}>{m.status}</span>
            </div>

            <textarea
              className="cm-input cm-msg-body"
              rows={3}
              value={m.text}
              disabled={isSent}
              onChange={(e) => patch(m.id, { text: e.target.value })}
            />

            <div className="cm-msg-actions">
              <input
                className="cm-input cm-phone"
                placeholder="WhatsApp number"
                value={m.phone}
                onChange={(e) => patch(m.id, { phone: e.target.value })}
              />
              <a
                className="cm-btn cm-btn-main cm-btn-sm cm-link"
                href={waLink(m.phone, m.text)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {isSent ? "Open chat again" : "Open WhatsApp"}
              </a>
              {isSent ? (
                <span className="cm-muted">Sent {m.sentAt}</span>
              ) : (
                <button type="button" className="cm-btn cm-btn-ghost cm-btn-sm" onClick={() => markSent(m.id)}>
                  Mark as sent
                </button>
              )}
              <button type="button" className="cm-btn cm-btn-ghost cm-btn-sm" onClick={() => discard(m.id)}>
                Discard
              </button>
            </div>
          </article>
        );
      })}

      <p className="cm-intro">
        Messages open in WhatsApp ready to send, and you confirm with Mark as sent. Sending with no tap needs the
        WhatsApp Business service and a server, which comes with the shared backend.
      </p>
    </main>
  );
}