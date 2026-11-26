import { dash, parseItems } from './ChallanUtils';

/** The printable sheet. Always light-themed, independent of the app theme. */
export default function ChallanDocument({ challan, company }) {
  const items = parseItems(challan.items);

  return (
    <article className="dc-sheet">
      <h2 className="dc-sheet__title">DELIVERY CHALLAN</h2>

      <p className="dc-sheet__block">
        <b>{company.name}</b> · GSTIN {dash(company.gstin)}
        <br />
        {company.address}
      </p>

      <p className="dc-sheet__block">
        No: <b>{challan.no}</b> · Date: {challan.date} · Purpose: {challan.purpose}
        <br />
        Consignee: {dash(challan.cust)}
        <br />
        Ship to: {dash(challan.ship)}
        <br />
        Ref: {dash(challan.ref)} · Declared value: ₹{challan.val || 0}
      </p>

      <table className="dc-sheet__table">
        <thead>
          <tr>
            <th>Item</th>
            <th className="dc-sheet__qty">Qty</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            <tr key={i}>
              <td>{it.name}</td>
              <td className="dc-sheet__qty">{it.qty}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="dc-sheet__block">
        Transporter: {dash(challan.tr)} · Vehicle: {dash(challan.veh)} · LR: {dash(challan.lr)} ·
        E-way: {dash(challan.ew)}
      </p>

      <p className="dc-sheet__block dc-sheet__note">
        Not a tax invoice. Copies: Original for consignee · Duplicate for transporter · Triplicate
        for consignor.
      </p>

      <p className="dc-sheet__block dc-sheet__sign">
        <span>Received by: ____________</span>
        <span>Signature: ____________</span>
      </p>
    </article>
  );
}