import React, { useMemo } from "react";
import "../../../assets/styles/counter/payments.css";

const PAYMENTS = [
  { id: "PAY1035", invoice: "INV-1035", method: "Other", amount: 142, status: "Success" },
  { id: "PAY1034", invoice: "INV-1034", method: "Cash", amount: 368, status: "Success" },
  { id: "PAY1033", invoice: "INV-1033", method: "Cash", amount: 95, status: "Success" },
  { id: "PAY1030", invoice: "INV-1030", method: "Other", amount: 368, status: "Success" },
  { id: "PAY1029", invoice: "INV-1029", method: "Cash", amount: 368, status: "Success" },
  { id: "PAY1028", invoice: "INV-1028", method: "Cash", amount: 560, status: "Success" },
  { id: "PAY1027", invoice: "INV-1027", method: "Card", amount: 325.5, status: "Success" },
  { id: "PAY1026", invoice: "INV-1026", method: "UPI", amount: 410, status: "Success" },
  { id: "PAY1025", invoice: "INV-1025", method: "Cash", amount: 85.75, status: "Success" },
];

const METHODS = ["Cash", "UPI", "Card", "Other"];

const formatINR = (value) =>
  "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value);

export default function Payments() {
  const totals = useMemo(() => {
    const byMethod = Object.fromEntries(METHODS.map((m) => [m, 0]));
    let grand = 0;
    PAYMENTS.forEach((p) => {
      byMethod[p.method] += p.amount;
      grand += p.amount;
    });
    return { byMethod, grand };
  }, []);

  return (
    <section className="pay-page">
      <header className="pay-head">
        <h1 className="pay-title">Payments</h1>
        <p className="pay-subtitle">Track and manage payment transactions.</p>
      </header>

      <div className="pay-summary">
        {METHODS.map((method) => (
          <article className="pay-tile" key={method}>
            <span className="pay-tile-label">{method}</span>
            <strong className="pay-tile-value">{formatINR(totals.byMethod[method])}</strong>
          </article>
        ))}
        <article className="pay-tile">
          <span className="pay-tile-label">Total</span>
          <strong className="pay-tile-value pay-tile-value--accent">
            {formatINR(totals.grand)}
          </strong>
        </article>
      </div>

      <div className="pay-panel">
        <div className="pay-table-wrap">
          <table className="pay-table">
            <thead>
              <tr>
                <th>Payment</th>
                <th>Invoice</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {PAYMENTS.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.invoice}</td>
                  <td>{p.method}</td>
                  <td>{formatINR(p.amount)}</td>
                  <td>
                    <span
                      className={`pay-badge ${
                        p.status === "Success" ? "pay-badge--ok" : "pay-badge--pending"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}