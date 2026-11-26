import "../../../assets/styles/counter/ageing-gst.css";

const AGEING_BUCKETS = [
  { label: "0–30 days", amount: "₹279.3", tone: "neutral" },
  { label: "31–60 days", amount: "₹0", tone: "warn" },
  { label: "61–90 days", amount: "₹0", tone: "danger" },
  { label: "90+ days", amount: "₹0", tone: "danger" },
];

const OUTSTANDING_INVOICES = [
  { id: "INV-1037", customer: "Walk-in Customer", age: "3 days", bucket: "0–30", amount: "₹95" },
  { id: "INV-1031", customer: "Walk-in Customer", age: "4 days", bucket: "0–30", amount: "₹142" },
  { id: "INV-1024", customer: "Mike Brown", age: "0 days", bucket: "0–30", amount: "₹42.3" },
];

const GST_SUMMARY = [{ rate: "5%", taxable: "₹2,885.77", tax: "₹144.29" }];
const GST_TOTAL_TAX = "₹144.29";

function StatTile({ label, value, tone = "neutral" }) {
  return (
    <div className="rg-panel">
      <span className="rg-stat-label">{label}</span>
      <strong className={`rg-stat-value rg-tone-${tone}`}>{value}</strong>
    </div>
  );
}

export default function AgeingGst() {
  return (
    <main className="rg-page">
      <header className="rg-header">
        <h1 className="rg-title">Receivables &amp; GST</h1>
      </header>

      {/* Ageing buckets */}
      <section className="rg-stat-grid">
        {AGEING_BUCKETS.map((b) => (
          <StatTile key={b.label} label={b.label} value={b.amount} tone={b.tone} />
        ))}
      </section>

      {/* Outstanding invoices */}
      <section className="rg-panel">
        <h2 className="rg-heading">Outstanding invoices</h2>
        <div className="rg-table-wrap">
          <table className="rg-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Age</th>
                <th>Bucket</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {OUTSTANDING_INVOICES.map((inv) => (
                <tr key={inv.id}>
                  <td>{inv.id}</td>
                  <td>{inv.customer}</td>
                  <td>{inv.age}</td>
                  <td>{inv.bucket}</td>
                  <td className="rg-num">{inv.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* GST */}
      <section className="rg-panel">
        <h2 className="rg-heading">Output GST summary (net of issued credit notes)</h2>
        <div className="rg-table-wrap">
          <table className="rg-table">
            <thead>
              <tr>
                <th>GST rate</th>
                <th>Net taxable value</th>
                <th>Net output tax</th>
              </tr>
            </thead>
            <tbody>
              {GST_SUMMARY.map((row) => (
                <tr key={row.rate}>
                  <td>{row.rate}</td>
                  <td className="rg-num">{row.taxable}</td>
                  <td className="rg-num">{row.tax}</td>
                </tr>
              ))}
              <tr>
                <td>
                  <b>Total</b>
                </td>
                <td></td>
                <td className="rg-num">
                  <b>{GST_TOTAL_TAX}</b>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="rg-heading rg-heading--spaced">Input credit &amp; reverse charge</h2>
        <div className="rg-stat-grid rg-stat-grid--two">
          <StatTile label="Input GST (ITC) booked" value="₹540" />
          <StatTile label="Reverse-charge liability" value="₹0" tone="warn" />
        </div>

        <p className="rg-note">
          Indicative only; reconcile with GSTR-1 and GSTR-3B before filing.
        </p>
      </section>
    </main>
  );
}