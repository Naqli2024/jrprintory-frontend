export const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export const fmtDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

// Financial year starts 1 April. Credit must be claimed by 30 Nov after FY end (Sec 16(4)).
export const fyOf = (iso) => {
  const [y, m] = iso.split("-").map(Number);
  const start = m >= 4 ? y : y - 1;
  return { label: `${start}-${String(start + 1).slice(2)}`, claimBy: `30/11/${start + 2}` };
};
