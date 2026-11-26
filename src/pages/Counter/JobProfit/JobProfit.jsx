import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "../../../assets/styles/counter/job-profit.css";

const inr = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const inrWhole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

// Show ₹200 instead of ₹200.00 when there are no paise, keep 2 decimals otherwise
const money = (n) => {
  const v = Number(n) || 0;
  return "₹" + (Number.isInteger(v) ? inrWhole.format(v) : inr.format(v));
};

const margin = (revenue, profit) =>
  revenue > 0 ? Math.round((profit / revenue) * 100) + "%" : "–";

// Default demo data (same as the screenshot). Replace by passing `jobs` prop.
const DEMO_JOBS = Array.from({ length: 12 }, (_, i) => {
  const id = 53 - i;
  return {
    id,
    code: `MJO-2026-${String(id).padStart(4, "0")}`,
    customer: "ABC Corporation",
    project: "Annual Corporate Gift Set",
    revenue: 254237.29,
    costMix: id === 43 ? { Material: 200 } : {},
  };
});

/**
 * jobs: [{ id, code, customer, project, revenue, costMix: { Material: 200, Labour: 50 } }]
 * Clicking a job code navigates to /job-orders/:id
 */
export default function JobProfit({ jobs = DEMO_JOBS }) {
  const navigate = useNavigate();

  const rows = useMemo(
    () =>
      jobs.map((j) => {
        const cost = Object.values(j.costMix || {}).reduce(
          (a, b) => a + Number(b || 0),
          0
        );
        return { ...j, cost, profit: j.revenue - cost };
      }),
    [jobs]
  );

  const totals = useMemo(() => {
    const revenue = rows.reduce((a, r) => a + r.revenue, 0);
    const cost = rows.reduce((a, r) => a + r.cost, 0);
    return { revenue, cost, profit: revenue - cost };
  }, [rows]);

  return (
    <section className="jp-page">
      <header className="jp-head">
        <h1 className="jp-title">Job profitability</h1>
      </header>

      <p className="jp-intro">
        Net revenue (excluding GST, after issued credit notes) against costs
        booked on each Master Job Order.
      </p>

      <div className="jp-stats">
        <div className="jp-panel jp-stat">
          <span className="jp-stat-label">Net revenue</span>
          <strong className="jp-stat-value">{money(totals.revenue)}</strong>
        </div>
        <div className="jp-panel jp-stat">
          <span className="jp-stat-label">Booked cost</span>
          <strong className="jp-stat-value jp-tone-warn">
            {money(totals.cost)}
          </strong>
        </div>
        <div className="jp-panel jp-stat">
          <span className="jp-stat-label">Gross profit</span>
          <strong className="jp-stat-value jp-tone-good">
            {money(totals.profit)}
          </strong>
        </div>
      </div>

      <div className="jp-panel">
        <div className="jp-scroll">
          <table className="jp-grid">
            <thead>
              <tr>
                <th>Job</th>
                <th>Customer</th>
                <th>Project</th>
                <th>Revenue</th>
                <th>Cost</th>
                <th>Cost mix</th>
                <th>Gross profit</th>
                <th>Margin</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td className="jp-empty" colSpan={8}>
                    No jobs with revenue yet.
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <a
                      href={`/production/job-orders/${r.id}`}
                      className="jp-joblink"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/production/job-orders/${r.id}`);
                      }}
                    >
                      {r.code}
                    </a>
                  </td>
                  <td>{r.customer}</td>
                  <td>{r.project}</td>
                  <td className="jp-num">{money(r.revenue)}</td>
                  <td className="jp-num">{money(r.cost)}</td>
                  <td className="jp-faint">
                    {Object.entries(r.costMix || {})
                      .map(([k, v]) => `${k} ${money(v)}`)
                      .join(", ")}
                  </td>
                  <td
                    className={
                      "jp-num " + (r.profit >= 0 ? "jp-tone-good" : "jp-tone-bad")
                    }
                  >
                    {money(r.profit)}
                  </td>
                  <td>{margin(r.revenue, r.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}