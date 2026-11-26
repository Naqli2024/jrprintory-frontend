import { useState } from "react";
import "../../../assets/styles/counter/credit-notes.css";
import CreditNoteList from "./CreditNoteList";
import CreditNoteForm from "./CreditNoteForm";
import CreditNoteDetail from "./CreditNoteDetail";
import { INVOICES, SEED_NOTES, calcTotals, fyLabel, reportByDate, today } from "./CreditNoteData";

// Status workflow: Draft -> Pending Approval -> Approved -> Issued
const NEXT_STATUS = {
  Draft: "Pending Approval",
  "Pending Approval": "Approved",
  Approved: "Issued",
};

export default function CreditNotes() {
  const [notes, setNotes] = useState(SEED_NOTES); // use useState([]) once connected to your API
  const [view, setView] = useState({ name: "list" }); // list | form | detail

  const handleSave = (data, status) => {
    const invoice = INVOICES.find((i) => i.id === data.invoiceId);
    const fy = fyLabel(data.date);
    // Cancelled notes stay in the list, so numbers are never reused
    const seq = notes.filter((n) => n.no.includes(`/${fy}/`)).length + 1;

    const note = {
      no: `CN/${fy}/${String(seq).padStart(4, "0")}`,
      date: data.date,
      invoiceId: invoice.id,
      invoiceDate: invoice.date,
      customer: invoice.customer,
      reason: data.reason,
      creditType: data.creditType,
      settlement: data.settlement,
      remarks: data.remarks,
      lines: data.lines,
      totals: calcTotals(data.lines),
      status,
      reportBy: reportByDate(invoice.date),
      audit: [{ date: today(), text: `Created as ${status}` }],
    };

    setNotes((prev) => [note, ...prev]);
    setView({ name: "list" });
  };

  const updateNote = (no, change) =>
    setNotes((prev) => prev.map((n) => (n.no === no ? change(n) : n)));

  const handleAdvance = (no) =>
    updateNote(no, (n) => {
      const next = NEXT_STATUS[n.status];
      if (!next) return n;
      return {
        ...n,
        status: next,
        audit: [{ date: today(), text: `Moved to ${next}` }, ...n.audit],
      };
    });

  const handleCancelNote = (no) => {
    const reason = window.prompt("Reason for cancelling this credit note?");
    if (!reason || !reason.trim()) return;
    updateNote(no, (n) => ({
      ...n,
      status: "Cancelled",
      audit: [{ date: today(), text: `Cancelled · ${reason.trim()}` }, ...n.audit],
    }));
  };

  if (view.name === "form") {
    return (
      <CreditNoteForm
        notes={notes}
        onSave={handleSave}
        onCancel={() => setView({ name: "list" })}
      />
    );
  }

  if (view.name === "detail") {
    const note = notes.find((n) => n.no === view.no);
    if (note) {
      return <CreditNoteDetail note={note} onBack={() => setView({ name: "list" })} />;
    }
  }

  return (
    <CreditNoteList
      notes={notes}
      onCreate={() => setView({ name: "form" })}
      onOpen={(no) => setView({ name: "detail", no })}
      onAdvance={handleAdvance}
      onCancelNote={handleCancelNote}
    />
  );
}