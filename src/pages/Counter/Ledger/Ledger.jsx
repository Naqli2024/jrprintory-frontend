import { useMemo, useState } from "react";
import "../../../assets/styles/counter/ledger.css";

const round2 = (n) => Math.round(n * 100) / 100;
const fmt = (n) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

// Seed trial balance: ledger -> [debit, credit]
const SEED_LEDGERS = {
  "Bank": [1245.5, 3540],
  "Cash": [1876.75, 400],
  "GST payable (RCM)": [72, 72],
  "Input GST": [612, 72],
  "Legal fees": [400, 400],
  "Materials purchased": [3000, 0],
  "Output GST": [4.5, 120.28],
  "Payables – Alpha Acrylics": [800, 800],
  "Payables – Sri Murugan Printers": [3540, 3540],
  "Receivables – John Doe": [325.5, 325.5],
  "Receivables – Mike Brown": [42.3, 0],
  "Receivables – Sarah Wilson": [410, 410],
  "Receivables – Walk-in Customer": [2318.25, 2081.25],
  "Sales": [600, 2885.77],
  "Sales returns": [90, 690],
  "Rent": [0, 0],
  "Salaries": [0, 0],
  "Freight": [0, 0],
};

// Seed day book: each side is a list of [ledger, amount]
const row = (date, type, ref, debit, credit) => ({ date, type, ref, debit, credit });
const SEED_DAYBOOK = [
  row("23/11/2026", "Payment", "", [["Sales", 600]], [["Sales returns", 600]]),
  row("23/11/2026", "Reversal", "EV/2026-27/0002", [["Cash", 400]], [["Payables – Alpha Acrylics", 400]]),
  row("23/11/2026", "Reversal", "EV/2026-27/0002",
    [["Payables – Alpha Acrylics", 400], ["GST payable (RCM)", 72]],
    [["Legal fees", 400], ["Input GST", 72]]),
  row("21/11/2026", "Payment", "EV/2026-27/0002", [["Payables – Alpha Acrylics", 400]], [["Cash", 400]]),
  row("21/11/2026", "Expense", "EV/2026-27/0002",
    [["Legal fees", 400], ["Input GST", 72]],
    [["Payables – Alpha Acrylics", 400], ["GST payable (RCM)", 72]]),
  row("21/11/2026", "Payment", "EV/2026-27/0001", [["Payables – Sri Murugan Printers", 3540]], [["Bank", 3540]]),
  row("21/11/2026", "Expense", "EV/2026-27/0001",
    [["Materials purchased", 3000], ["Input GST", 540]],
    [["Payables – Sri Murugan Printers", 3540]]),
  row("21/11/2026", "Reversal", "CN/2026-27/0001",
    [["Receivables – Walk-in Customer", 94.5]],
    [["Sales returns", 90], ["Output GST", 4.5]]),
  row("21/11/2026", "Credit Note", "CN/2026-27/0001",
    [["Sales returns", 90], ["Output GST", 4.5]],
    [["Receivables – Walk-in Customer", 94.5]]),
  row("23/11/2026", "Sales", "INV-1024", [["Receivables – Mike Brown", 42.3]], [["Sales", 40.29], ["Output GST", 2.01]]),
  row("23/11/2026", "Receipt", "INV-1025", [["Cash", 85.75]], [["Receivables – Walk-in Customer", 85.75]]),
  row("23/11/2026", "Sales", "INV-1025", [["Receivables – Walk-in Customer", 85.75]], [["Sales", 81.67], ["Output GST", 4.08]]),
  row("23/11/2026", "Receipt", "INV-1026", [["Bank", 410]], [["Receivables – Sarah Wilson", 410]]),
  row("23/11/2026", "Sales", "INV-1026", [["Receivables – Sarah Wilson", 410]], [["Sales", 390.48], ["Output GST", 19.52]]),
  row("23/11/2026", "Receipt", "INV-1027", [["Bank", 325.5]], [["Receivables – John Doe", 325.5]]),
  row("23/11/2026", "Sales", "INV-1027", [["Receivables – John Doe", 325.5]], [["Sales", 310], ["Output GST", 15.5]]),
  row("23/11/2026", "Receipt", "INV-1028", [["Cash", 560]], [["Receivables – Walk-in Customer", 560]]),
  row("23/11/2026", "Sales", "INV-1028", [["Receivables – Walk-in Customer", 560]], [["Sales", 533.33], ["Output GST", 26.67]]),
  row("19/11/2026", "Receipt", "INV-1029", [["Cash", 368]], [["Receivables – Walk-in Customer", 368]]),
  row("19/11/2026", "Sales", "INV-1029", [["Receivables – Walk-in Customer", 368]], [["Sales", 350], ["Output GST", 18]]),
  row("19/11/2026", "Receipt", "INV-1030", [["Bank", 368]], [["Receivables – Walk-in Customer", 368]]),
  row("19/11/2026", "Sales", "INV-1030", [["Receivables – Walk-in Customer", 368]], [["Sales", 350], ["Output GST", 18]]),
  row("19/11/2026", "Sales", "INV-1031", [["Receivables – Walk-in Customer", 142]], [["Sales", 150], ["Output GST", -8]]),
  row("20/11/2026", "Receipt", "INV-1033", [["Cash", 95]], [["Receivables – Walk-in Customer", 95]]),
  row("20/11/2026", "Sales", "INV-1033", [["Receivables – Walk-in Customer", 95]], [["Sales", 90], ["Output GST", 5]]),
];

const VOUCHER_TYPES = ["Payment", "Receipt", "Journal", "Contra"];
const EMPTY_FORM = { type: "Payment", debit: "", credit: "", amount: "", narration: "" };

function EntryLines({ lines }) {
  return lines.map(([ledger, amt], i) => (
    <div key={i}>
      {ledger} {fmt(amt)}
    </div>
  ));
}

export default function Ledger() {
  const [balances, setBalances] = useState(SEED_LEDGERS);
  const [dayBook, setDayBook] = useState(SEED_DAYBOOK);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const ledgerNames = useMemo(() => Object.keys(balances).sort(), [balances]);

  const { totalDebit, totalCredit } = useMemo(() => {
    let d = 0;
    let c = 0;
    Object.values(balances).forEach(([dr, cr]) => {
      d += dr;
      c += cr;
    });
    return { totalDebit: round2(d), totalCredit: round2(c) };
  }, [balances]);

  const isBalanced = totalDebit === totalCredit;

  const updateField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const postVoucher = () => {
    const debit = form.debit.trim();
    const credit = form.credit.trim();
    const amount = round2(parseFloat(form.amount));

    if (!debit || !credit) return setError("Choose both a debit and a credit ledger.");
    if (debit === credit) return setError("Debit and credit ledgers must be different.");
    if (!amount || amount <= 0) return setError("Enter an amount greater than zero.");

    setBalances((prev) => {
      const next = { ...prev };
      const [dDr, dCr] = next[debit] || [0, 0];
      const [cDr, cCr] = next[credit] || [0, 0];
      next[debit] = [round2(dDr + amount), dCr];
      next[credit] = [cDr, round2(cCr + amount)];
      return next;
    });

    setDayBook((prev) => [
      row(
        new Date().toLocaleDateString("en-GB"),
        form.type,
        form.narration.trim(),
        [[debit, amount]],
        [[credit, amount]]
      ),
      ...prev,
    ]);

    setForm(EMPTY_FORM);
    setError("");
  };

  return (
    <main className="lgr-page">
      <header className="lgr-header">
        <h1 className="lgr-title">Ledger &amp; vouchers</h1>
      </header>
      <p className="lgr-subtitle">
        Double-entry view. Invoices, receipts and issued credit notes post automatically; add
        Payment, Journal or Contra entries below.
      </p>

      {/* Summary */}
      <section className="lgr-stats">
        <div className="lgr-panel">
          <small className="lgr-stat-label">Total debits</small>
          <b className="lgr-stat-value">{fmt(totalDebit)}</b>
        </div>
        <div className="lgr-panel">
          <small className="lgr-stat-label">Total credits</small>
          <b className="lgr-stat-value">{fmt(totalCredit)}</b>
        </div>
        <div className="lgr-panel">
          <small className="lgr-stat-label">Trial balance</small>
          <b className={`lgr-stat-value ${isBalanced ? "lgr-ok" : "lgr-bad"}`}>
            {isBalanced ? "Balanced" : "Out of balance"}
          </b>
        </div>
      </section>

      {/* New voucher */}
      <section className="lgr-panel">
        <h2 className="lgr-panel-title">New voucher</h2>
        <div className="lgr-form-grid">
          <div className="lgr-field">
            <label className="lgr-label" htmlFor="lgr-type">Type</label>
            <select id="lgr-type" className="lgr-input" value={form.type} onChange={updateField("type")}>
              {VOUCHER_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="lgr-field">
            <label className="lgr-label" htmlFor="lgr-debit">Debit ledger</label>
            <input id="lgr-debit" className="lgr-input" list="lgr-ledger-list" value={form.debit} onChange={updateField("debit")} />
          </div>
          <div className="lgr-field">
            <label className="lgr-label" htmlFor="lgr-credit">Credit ledger</label>
            <input id="lgr-credit" className="lgr-input" list="lgr-ledger-list" value={form.credit} onChange={updateField("credit")} />
          </div>
          <div className="lgr-field">
            <label className="lgr-label" htmlFor="lgr-amount">Amount (₹)</label>
            <input id="lgr-amount" className="lgr-input" type="number" min="0" step="0.01" value={form.amount} onChange={updateField("amount")} />
          </div>
          <div className="lgr-field">
            <label className="lgr-label" htmlFor="lgr-narration">Narration</label>
            <input id="lgr-narration" className="lgr-input" value={form.narration} onChange={updateField("narration")} />
          </div>
        </div>

        <datalist id="lgr-ledger-list">
          {ledgerNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>

        {error && <p className="lgr-error">{error}</p>}
        <p>
          <button type="button" className="lgr-btn-primary" onClick={postVoucher}>
            Post voucher
          </button>
        </p>
      </section>

      {/* Trial balance */}
      <section className="lgr-panel">
        <h2 className="lgr-panel-title">Trial balance</h2>
        <div className="lgr-scroll">
          <table className="lgr-table">
            <thead>
              <tr>
                <th>Ledger</th>
                <th>Debit</th>
                <th>Credit</th>
              </tr>
            </thead>
            <tbody>
              {ledgerNames
                .filter((name) => balances[name][0] || balances[name][1])
                .map((name) => {
                  const [dr, cr] = balances[name];
                  return (
                    <tr key={name}>
                      <td>{name}</td>
                      <td className="lgr-num">{dr ? fmt(dr) : ""}</td>
                      <td className="lgr-num">{cr ? fmt(cr) : ""}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Day book */}
      <section className="lgr-panel">
        <h2 className="lgr-panel-title">Day book (latest 25)</h2>
        <div className="lgr-scroll">
          <table className="lgr-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Ref</th>
                <th>Debit</th>
                <th>Credit</th>
              </tr>
            </thead>
            <tbody>
              {dayBook.slice(0, 25).map((r, i) => (
                <tr key={i}>
                  <td>{r.date}</td>
                  <td>{r.type}</td>
                  <td>{r.ref}</td>
                  <td><EntryLines lines={r.debit} /></td>
                  <td><EntryLines lines={r.credit} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}