import { useState } from "react";
import { CATEGORIES } from "./ExpenseData";
import { fyOf } from "./ExpenseFormat";
import "../../../assets/styles/counter/expenses.css";
import ExpenseForm from "./ExpenseForm";
import ExpenseList from "./ExpenseList";

export default function ExpenseVouchers() {
  const [vouchers, setVouchers] = useState([]);
  const [editing, setEditing] = useState(false);

  const save = (form, p, mode) => {
    setVouchers((list) => {
      const fy = fyOf(form.date);
      const status = mode === "Draft" ? "Draft" : form.pay === "On credit" ? "Unpaid" : "Paid";
      const voucher = {
        no: `EV/${fy.label}/${String(list.length + 1).padStart(4, "0")}`,
        date: form.date,
        vendor: form.vendor,
        ledger: CATEGORIES[form.cat].ledger,
        tdsCode: form.tds,
        rcm: form.rcm,
        job: form.job,
        pay: form.pay,
        tx: p.tx,
        gst: p.gst,
        credit: p.credit,
        tds: p.tds,
        gross: p.gross,
        net: p.net,
        claimBy: fy.claimBy,
        status,
      };
      return [voucher, ...list];
    });
    setEditing(false);
  };

  const cancel = (no) =>
    setVouchers((list) => list.map((v) => (v.no === no ? { ...v, status: "Cancelled" } : v)));

  return editing ? (
    <ExpenseForm vouchers={vouchers} onSave={save} onClose={() => setEditing(false)} />
  ) : (
    <ExpenseList vouchers={vouchers} onNew={() => setEditing(true)} onCancel={cancel} />
  );
}
