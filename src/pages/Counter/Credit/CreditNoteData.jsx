export const COMPANY = {
  name: "JRprintory",
  gstin: "—",
  address: "107/66, Milerpuram, Tuticorin - 628008",
};

const L = (item, qty, rate, gst = 5, hsn = "") => ({ item, qty, rate, gst, hsn });

// Sample data. Replace with your API response (same shape).
export const INVOICES = [
  { id: "INV-1037", customer: "Walk-in Customer", date: "2026-11-20", total: 95, lines: [L("Spiral Notebook A5", 1, 90)] },
  { id: "INV-1035", customer: "Walk-in Customer", date: "2026-11-19", total: 142, lines: [L("Sticker Sheet A4", 1, 135)] },
  { id: "INV-1034", customer: "Walk-in Customer", date: "2026-11-18", total: 368, lines: [L("Poster Print A3", 1, 350)] },
  { id: "INV-1033", customer: "Walk-in Customer", date: "2026-11-18", total: 95, lines: [L("Spiral Notebook A5", 1, 90)] },
  { id: "INV-1031", customer: "Walk-in Customer", date: "2026-11-17", total: 142, lines: [L("Sticker Sheet A4", 1, 135)] },
  { id: "INV-1030", customer: "Walk-in Customer", date: "2026-11-16", total: 368, lines: [L("Poster Print A3", 1, 350)] },
  { id: "INV-1029", customer: "Walk-in Customer", date: "2026-11-15", total: 368, lines: [L("Poster Print A3", 1, 350)] },
  { id: "INV-1028", customer: "Walk-in Customer", date: "2026-11-14", total: 560, lines: [L("Visiting Cards (100)", 1, 533.33)] },
  { id: "INV-1027", customer: "John Doe", date: "2026-11-13", total: 325.5, lines: [L("Flyer Print A5", 1, 310)] },
  { id: "INV-1026", customer: "Sarah Wilson", date: "2026-11-12", total: 410, lines: [L("Brochure Tri-fold", 1, 390.48)] },
  { id: "INV-1025", customer: "Walk-in Customer", date: "2026-11-11", total: 85.75, lines: [L("Photocopy Bundle", 1, 81.67)] },
  { id: "INV-1024", customer: "Mike Brown", date: "2026-11-10", total: 42.3, lines: [L("ID Card Print", 1, 40.29)] },
];

export const REASONS = ["Sales return", "Damaged goods", "Pricing adjustment", "Discount", "Cancellation", "Other"];
export const CREDIT_TYPES = ["Partial", "Full"];
export const SETTLEMENTS = ["Credit balance", "Refund", "Adjust against invoice"];

/* ---------- helpers ---------- */
const pad = (n) => String(n).padStart(2, "0");

export const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const rupee = (n) => `₹${r2(n).toLocaleString("en-IN")}`;

// Local date as yyyy-mm-dd (avoids the UTC off-by-one of toISOString)
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const fmtDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

// Indian financial year: April to March
const fyStart = (iso) => {
  const [y, m] = iso.split("-").map(Number);
  return m >= 4 ? y : y - 1;
};
export const fyLabel = (iso) => {
  const s = fyStart(iso);
  return `${s}-${pad((s + 1) % 100)}`;
};

// Report-by date: 29 November following the financial year of the supply
// (set to match the existing screens; the s.34(2) deadline itself is 30 November)
export const reportByDate = (invoiceIso) => `${fyStart(invoiceIso) + 1}-11-29`;

export const calcTotals = (rows) => {
  let taxable = 0;
  let gst = 0;
  rows.forEach((r) => {
    const v = r.qty * r.rate;
    taxable += v;
    gst += (v * r.gst) / 100;
  });
  taxable = r2(taxable);
  gst = r2(gst);
  return { taxable, gst, total: r2(taxable + gst) };
};

// Qty of an invoice line already credited by earlier (non-cancelled) notes
export const alreadyCredited = (notes = [], invoiceId, lineIdx) =>
  (notes || [])
    .filter((n) => n.invoiceId === invoiceId && n.status !== "Cancelled")
    .reduce((sum, n) => sum + (n.lines?.[lineIdx]?.qty || 0), 0);

/* ---------- Demo data matching the screenshots ---------- */
const seedLines = [{ item: "Spiral Notebook A5", hsn: "", qty: 1, rate: 90, gst: 5 }];
const seedBase = {
  date: "2026-11-21",
  invoiceId: "INV-1037",
  invoiceDate: "2026-11-20",
  customer: "Walk-in Customer",
  reason: "Sales return",
  creditType: "Partial",
  settlement: "Credit balance",
  remarks: "",
  lines: seedLines,
  totals: { taxable: 90, gst: 4.5, total: 94.5 },
  reportBy: "2027-11-29",
};

export const SEED_NOTES = [
  {
    ...seedBase,
    no: "CN/2026-27/0002",
    status: "Approved",
    audit: [
      { date: "2026-11-21", text: "Moved to Approved" },
      { date: "2026-11-21", text: "Created as Pending Approval" },
    ],
  },
  {
    ...seedBase,
    no: "CN/2026-27/0001",
    status: "Cancelled",
    audit: [
      { date: "2026-11-21", text: "Cancelled · Duplicate entry" },
      { date: "2026-11-21", text: "Created as Pending Approval" },
    ],
  },
];