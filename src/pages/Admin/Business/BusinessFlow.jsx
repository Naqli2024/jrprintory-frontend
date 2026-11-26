import React from "react";
import { useNavigate } from "react-router-dom";
import "../../../assets/styles/admin/business-flow.css";

// Live status values come from props (stats); fallbacks match the current screen.
const buildSections = (s = {}) => [
  {
    id: "order-to-cash",
    title: "1 · Order to cash",
    steps: [
      { label: "Onboard customer", status: s.customers ?? "2 active", note: "KYC, GST, credit terms", to: "back-office/customers" },
      { label: "Quotation", status: s.quotes ?? "1 quotes", note: "Estimate and approval", to: "counter/quotes" },
      { label: "Master Job Order", status: s.jobsOpen ?? "11 open", note: "Specs, routing, costs", to: "production/job-orders" },
      { label: "Production & QC", status: s.jobsRunning ?? "1 running", note: "Job cards, wastage", to: "production/job-orders" },
      { label: "Delivery challan", status: s.dc ?? "0 in transit", note: "Stock out, no revenue", to: "counter/challans" },
      { label: "Invoice", status: s.invoices ?? "3 unpaid", note: "Tax invoice, revenue", to: "counter/invoices" },
      { label: "Payment", status: s.payments ?? "₹279.3 due", note: "Receipt and ageing", to: "counter/payments" },
      { label: "Credit note", status: s.creditNotes ?? "0 issued", note: "Returns and corrections", to: "counter/credit-notes" },
    ],
  },
  {
    id: "procure-to-pay",
    title: "2 · Procure to pay",
    steps: [
      { label: "Onboard vendor", status: s.vendors ?? "1 approved", note: "Compliance review", to: "back-office/vendors" },
      { label: "Purchase order", status: s.po ?? "1 to approve", note: "Vendor PO", to: "production/purchase" },
      { label: "Goods in & stock", status: s.stock ?? "0 low", note: "Receipt and levels", to: "counter/products-stock" },
      { label: "Expense voucher", status: s.vouchers ?? "0 drafts", note: "GST, RCM, TDS, job cost", to: "counter/expenses" },
      { label: "Pay vendor", status: s.vendorDue ?? "₹0 unpaid", note: "Payment and TDS remittance", to: "counter/expenses" },
    ],
  },
  {
    id: "books-and-control",
    title: "3 · Books and control",
    steps: [
      { label: "Ledger & vouchers", status: s.ledger ?? "23 entries", note: "Double-entry, trial balance", to: "counter/ledger" },
      { label: "Job profitability", status: s.profit ?? "12 jobs", note: "Revenue minus job cost", to: "counter/job-profit" },
      { label: "Receivables & GST", status: "Ageing, output and input tax", note: "Ready for return filing", to: "counter/ageing-gst" },
      { label: "Reports", status: "Sales and stock", note: "Owner view", to: "admin/reports" },
    ],
  },
];

export default function BusinessFlow({ stats }) {
  const navigate = useNavigate();
  const sections = buildSections(stats);

  return (
    <main className="bflow-page">
      <header className="bflow-head">
        <h1 className="bflow-title">Business flow</h1>
      </header>
      <p className="bflow-intro">
        How an order moves through JR Printory, from first enquiry to cash and the books.
        Each step shows live status; click one to open it.
      </p>

      {sections.map((section) => (
        <section className="bflow-panel" key={section.id}>
          <h2 className="bflow-panel-title">{section.title}</h2>
          <div className="bflow-track">
            {section.steps.map((step, i) => (
              <React.Fragment key={`${section.id}-${i}`}>
                <button
                  type="button"
                  className="bflow-step"
                  onClick={() => navigate(`/${step.to}`)}
                >
                  <small className="bflow-step-no">{i + 1}</small>
                  <b className="bflow-step-name">{step.label}</b>
                  <span className="bflow-step-status">{step.status}</span>
                  <small className="bflow-step-note">{step.note}</small>
                </button>
                {i < section.steps.length - 1 && (
                  <span className="bflow-arrow" aria-hidden="true">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </section>
      ))}

      <section className="bflow-panel">
        <h2 className="bflow-panel-title">Document chain</h2>
        <p className="bflow-muted">
          Quotation → Master Job Order → Delivery challan (goods leave) → Tax invoice (revenue)
          → Receipt → Credit note (if goods return). Vendor side: PO → goods receipt → expense
          voucher → payment. Every posted document writes to the ledger and, where a job is
          named, to that job's cost.
        </p>
      </section>
    </main>
  );
}