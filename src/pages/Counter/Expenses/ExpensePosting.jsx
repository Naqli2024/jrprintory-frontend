import { CATEGORIES, TDS_RULES } from "./ExpenseData";
import { todayISO } from "./ExpenseFormat";

export const blankForm = () => ({
  date: todayISO(),
  vendor: "",
  gstStatus: "Registered",
  bill: "",
  cat: 0,
  tx: "",
  rate: CATEGORIES[0].rate,
  rcm: CATEGORIES[0].rcm,
  blocked: CATEGORIES[0].blocked,
  tds: CATEGORIES[0].tds,
  pan: 1,
  job: "",
  pay: "On credit",
});

export function calcPosting(form, vouchers) {
  const tx = Number(form.tx) || 0;
  const gst = (tx * Number(form.rate)) / 100;
  const credit = form.blocked === 1 ? 0 : gst;
  const payableGst = form.rcm === 1 ? 0 : gst; // under RCM you pay GST to govt, not the vendor

  let tds = 0;
  let tdsNote = "";
  const rule = TDS_RULES[form.tds];
  if (form.tds !== "none" && tx > 0) {
    const earlier = vouchers
      .filter((v) => v.status !== "Cancelled" && v.vendor === form.vendor && v.tdsCode === form.tds)
      .reduce((s, v) => s + v.tx, 0);
    const crosses = tx >= rule.perBill || earlier + tx > rule.perYear;
    if (!crosses) {
      tdsNote = "Below TDS threshold — no deduction yet";
    } else {
      const pct = form.pan === 1 ? rule.rate : 20;
      tds = (tx * pct) / 100;
      tdsNote = form.pan === 1 ? `${pct}% on taxable value` : "20% — PAN missing";
    }
  }
  return { tx, gst, credit, tds, tdsNote, gross: tx + payableGst, net: tx + payableGst - tds };
}

export function buildJournal(form, p) {
  return [
    `Dr ${CATEGORIES[form.cat].ledger}`,
    form.blocked === 1 || p.gst === 0 ? null : "Dr Input GST",
    form.pay === "On credit" ? "Cr Payables" : `Cr ${form.pay}`,
    form.rcm === 1 ? "Cr GST payable (RCM)" : null,
    p.tds > 0 ? "Cr TDS payable" : null,
  ].filter(Boolean);
}
