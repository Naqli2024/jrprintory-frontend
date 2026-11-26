export const VENDORS = ["jrpixel", "Sri Murugan Printers", "Alpha Acrylics", "Gulf Packaging LLC"];
export const JOBS = Array.from({ length: 12 }, (_, i) => `MJO-2026-${String(53 - i).padStart(4, "0")}`);
export const GST_RATES = [0, 5, 12, 18, 40];

// Defaults are applied when the category changes; each can still be overridden.
export const CATEGORIES = [
  { label: "Raw materials (paper, ink, board)", ledger: "Materials purchased", rate: 18, rcm: 0, blocked: 0, tds: "none" },
  { label: "Outsourced printing / job work", ledger: "Job work", rate: 18, rcm: 0, blocked: 0, tds: "c2" },
  { label: "Freight – transport agency (GTA, reverse charge)", ledger: "Freight", rate: 5, rcm: 1, blocked: 0, tds: "none" },
  { label: "Labour / contract wages", ledger: "Labour", rate: 0, rcm: 0, blocked: 0, tds: "c1" },
  { label: "Rent – building", ledger: "Rent", rate: 18, rcm: 0, blocked: 0, tds: "rb" },
  { label: "Professional fees (CA, designer, consultant)", ledger: "Professional fees", rate: 18, rcm: 0, blocked: 0, tds: "pf" },
  { label: "Legal fees (advocate, reverse charge)", ledger: "Legal fees", rate: 18, rcm: 1, blocked: 0, tds: "none" },
  { label: "Electricity", ledger: "Electricity", rate: 0, rcm: 0, blocked: 0, tds: "none" },
  { label: "Repairs & maintenance", ledger: "Repairs", rate: 18, rcm: 0, blocked: 0, tds: "none" },
  { label: "Packing & courier", ledger: "Packing & courier", rate: 18, rcm: 0, blocked: 0, tds: "none" },
  { label: "Office & stationery", ledger: "Stationery", rate: 18, rcm: 0, blocked: 0, tds: "none" },
  { label: "Telephone & internet", ledger: "Telephone", rate: 18, rcm: 0, blocked: 0, tds: "none" },
  { label: "Advertising", ledger: "Advertising", rate: 18, rcm: 0, blocked: 0, tds: "none" },
  { label: "Staff food & beverages (credit blocked)", ledger: "Staff welfare", rate: 5, rcm: 0, blocked: 1, tds: "none" },
  { label: "Motor vehicle running (credit blocked)", ledger: "Vehicle running", rate: 18, rcm: 0, blocked: 1, tds: "none" },
  { label: "Bank charges", ledger: "Bank charges", rate: 18, rcm: 0, blocked: 0, tds: "none" },
  { label: "Other", ledger: "Other expenses", rate: 18, rcm: 0, blocked: 0, tds: "none" },
];

export const TDS_RULES = {
  none: { label: "No TDS", rate: 0 },
  c1: { label: "Contractor – individual/HUF 1%", rate: 1, perBill: 30000, perYear: 100000 },
  c2: { label: "Contractor – other 2%", rate: 2, perBill: 30000, perYear: 100000 },
  pf: { label: "Professional fees 10%", rate: 10, perBill: Infinity, perYear: 50000 },
  tf: { label: "Technical services 2%", rate: 2, perBill: Infinity, perYear: 50000 },
  rb: { label: "Rent – land/building 10%", rate: 10, perBill: 50000, perYear: Infinity },
  rp: { label: "Rent – plant/machinery 2%", rate: 2, perBill: 50000, perYear: Infinity },
};

export const TABLE_HEADINGS = ["No", "Date", "Vendor", "Category", "Taxable", "GST", "TDS", "Net payable", "Status", ""];
