import { TABLE_HEADINGS } from "./ExpenseData";
import { fmtDate, inr } from "./ExpenseFormat";

const BADGE = { Paid: "paid", Unpaid: "unpaid", Draft: "draft", Cancelled: "void" };

export default function ExpenseList({ vouchers, onNew, onCancel }) {
  const live = vouchers.filter((v) => v.status !== "Cancelled" && v.status !== "Draft");
  const sum = (list, key) => list.reduce((s, v) => s + v[key], 0);

  const tiles = [
    { label: "Booked", value: sum(live, "gross"), tone: "" },
    { label: "Unpaid to vendors", value: sum(live.filter((v) => v.status === "Unpaid"), "net"), tone: "amber" },
    { label: "TDS to remit", value: sum(live, "tds"), tone: "red" },
    { label: "Input GST claimable", value: sum(live, "credit"), tone: "green" },
  ];

  return (
    <main className="xv-root">
      <header className="xv-titlebar">
        <h1 className="xv-title">Expense vouchers</h1>
        <button className="xv-btn" onClick={onNew}>+ New expense voucher</button>
      </header>

      <p className="xv-intro">
        Vendor bills and expenses with GST input credit, reverse charge and TDS. Posting updates payables, GST, TDS
        and the job cost ledger. Credit must be claimed by 30 November after the financial year of the bill (Section
        16(4)); unpaid bills older than 180 days need the credit reversed.
      </p>

      <section className="xv-tiles">
        {tiles.map((t) => (
          <div className="xv-tile" key={t.label}>
            <span className="xv-tile-label">{t.label}</span>
            <b className={`xv-tile-value ${t.tone ? `xv-tone-${t.tone}` : ""}`}>{inr(t.value)}</b>
          </div>
        ))}
      </section>

      <section className="xv-panel">
        <div className="xv-scroll">
          <table className="xv-table">
            <thead>
              <tr>{TABLE_HEADINGS.map((h, i) => <th key={i}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {vouchers.length === 0 && (
                <tr>
                  <td colSpan={TABLE_HEADINGS.length} className="xv-empty">
                    No vouchers yet. Create one with “New expense voucher”.
                  </td>
                </tr>
              )}
              {vouchers.map((v) => {
                const cancelled = v.status === "Cancelled";
                const showClaim = v.credit > 0 && !cancelled && v.status !== "Draft";
                return (
                  <tr key={v.no} className={cancelled ? "is-cancelled" : ""}>
                    <td>{v.no}</td>
                    <td>{fmtDate(v.date)}</td>
                    <td>{v.vendor || "—"}</td>
                    <td>{v.ledger}</td>
                    <td className="xv-num">{inr(v.tx)}</td>
                    <td className="xv-num">{inr(v.gst)}{v.rcm === 1 ? " RCM" : ""}</td>
                    <td className="xv-num">{inr(v.tds)}</td>
                    <td className="xv-num">{inr(v.net)}</td>
                    <td>
                      <span className={`xv-badge xv-badge--${BADGE[v.status]}`}>{v.status}</span>{" "}
                      {showClaim && <span className="xv-muted" title="Claim by">claim by {v.claimBy}</span>}
                    </td>
                    <td>
                      {!cancelled && (
                        <button className="xv-btn xv-btn--ghost xv-btn--small" onClick={() => onCancel(v.no)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="xv-note">
        TDS follows the Income-tax Act 2025 (Section 393, from 1 April 2026): contractors 1% or 2% above ₹30,000 per
        bill or ₹1,00,000 a year; professional fees 10% above ₹50,000 a year; rent 10% (land/building) or 2% (plant)
        above ₹50,000 a month; 20% where PAN is missing. Sources differ slightly on the rent threshold, so confirm
        rates with your CA.
      </p>
    </main>
  );
}
