import "../../../assets/styles/admin/reports.css";

const formatINR = (value) =>
  "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const SUMMARY = [
  { id: "paid", label: "Paid sales", value: 2722.25 },
  { id: "stock", label: "Stock value at selling price", value: 36300 },
  { id: "due", label: "Outstanding", value: 279.3 },
];

const PAYMENTS = [
  { method: "Other", amount: 510 },
  { method: "Cash", amount: 1476.75 },
  { method: "Card", amount: 325.5 },
  { method: "UPI", amount: 410 },
];

export default function Reports({
  summary = SUMMARY,
  payments = PAYMENTS,
}) {
  const totalSales = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <section className="rpt-page">
      <h1 className="rpt-title">Reports</h1>
      <p className="rpt-subtitle">
        Live from invoices, stock and onboarding records.
      </p>

      <div className="rpt-summary-grid">
        {summary.map((item) => (
          <article key={item.id} className="rpt-panel rpt-stat">
            <span className="rpt-stat-label">{item.label}</span>
            <strong className="rpt-stat-value">{formatINR(item.value)}</strong>
          </article>
        ))}
      </div>

      <article className="rpt-panel rpt-breakdown">
        <h2 className="rpt-breakdown-title">Sales by payment method</h2>

        {payments.map((p) => {
          const percent = totalSales ? (p.amount / totalSales) * 100 : 0;
          return (
            <div key={p.method} className="rpt-method-row">
              <span className="rpt-method-name">{p.method}</span>
              <div
                className="rpt-track"
                role="progressbar"
                aria-valuenow={Math.round(percent)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${p.method} share of sales`}
              >
                <i className="rpt-fill" style={{ width: `${percent}%` }} />
              </div>
              <span className="rpt-method-amount">{formatINR(p.amount)}</span>
            </div>
          );
        })}
      </article>
    </section>
  );
}