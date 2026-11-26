import { useState } from "react";
import "../../../assets/styles/backoffice/settings.css";

const COMPANY_FIELDS = [
  { key: "legalName", label: "Legal name" },
  { key: "tan", label: "TAN" },
  { key: "pan", label: "PAN" },
  { key: "gstin", label: "GSTIN" },
  { key: "headOffice", label: "Head office" },
  { key: "branchOffice", label: "Branch office" },
  { key: "placeOfSupply", label: "Default place of supply" },
  { key: "bankName", label: "Bank name" },
  { key: "accountNumber", label: "Account number" },
  { key: "accountName", label: "Account name" },
  { key: "ifsc", label: "IFSC code" },
  { key: "contactPerson", label: "Contact person" },
  { key: "contactPhone", label: "Contact phone" },
  { key: "defaultNotes", label: "Default notes" },
  { key: "website", label: "Website" },
];

const INITIAL_COMPANY = {
  legalName: "JRprintory",
  tan: "MRIJ02595F",
  pan: "AAXFJ2894C",
  gstin: "",
  headOffice: "107/66, Milerpuram, Tuticorin - 628008",
  branchOffice:
    "F5, Plot No 122, Ram Nagar Ext, Madipakam, Chennai Tamil Nadu 600091",
  placeOfSupply: "Tamil Nadu (33)",
  bankName: "Bank of India",
  accountNumber: "828220110000108",
  accountName: "JRprintory",
  ifsc: "BKID0008282",
  contactPerson: "Rohit Peter",
  contactPhone: "+91 9787 737 737",
  defaultNotes: "Looking forward for your business.",
  website: "",
};

const INITIAL_BUSINESS = { name: "JR Printory", taxRate: 5 };

export default function Settings({ onResetDemo, onSignatureChange }) {
  const [business, setBusiness] = useState(INITIAL_BUSINESS);
  const [company, setCompany] = useState(INITIAL_COMPANY);
  const [signature, setSignature] = useState(null);

  const updateCompany = (key, value) =>
    setCompany((prev) => ({ ...prev, [key]: value }));

  const handleReset = () => {
    if (window.confirm("Reset all demo data?")) {
      setBusiness(INITIAL_BUSINESS);
      setCompany(INITIAL_COMPANY);
      setSignature(null);
      onResetDemo?.();
    }
  };

  const handleSignature = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSignature(reader.result);
      onSignatureChange?.(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="stg-page">
      <h1 className="stg-title">Settings</h1>
      <p className="stg-subtitle">Business details and defaults.</p>

      <section className="stg-panel">
        <div className="stg-grid stg-grid--two">
          <div className="stg-field">
            <label className="stg-label" htmlFor="business-name">
              Business name
            </label>
            <input
              id="business-name"
              className="stg-input"
              value={business.name}
              onChange={(e) =>
                setBusiness({ ...business, name: e.target.value })
              }
            />
          </div>
          <div className="stg-field">
            <label className="stg-label" htmlFor="tax-rate">
              Tax rate (%)
            </label>
            <input
              id="tax-rate"
              className="stg-input"
              type="number"
              value={business.taxRate}
              onChange={(e) =>
                setBusiness({ ...business, taxRate: Number(e.target.value) || 0 })
              }
            />
          </div>
        </div>
        <button
          type="button"
          className="stg-btn stg-btn--outline"
          onClick={handleReset}
        >
          Reset demo data
        </button>
      </section>

      <section className="stg-panel">
        <h2 className="stg-heading">Company details on quotes and invoices</h2>
        <div className="stg-grid stg-grid--six">
          {COMPANY_FIELDS.map(({ key, label }) => (
            <div className="stg-field" key={key}>
              <label className="stg-label" htmlFor={`co-${key}`}>
                {label}
              </label>
              <input
                id={`co-${key}`}
                className="stg-input"
                value={company[key]}
                onChange={(e) => updateCompany(key, e.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="stg-panel">
        <h2 className="stg-heading">Authorised signature</h2>
        <p className="stg-subtitle">
          Shown above “Authorized Signature” on every quote and invoice.
        </p>
        <input
          className="stg-input stg-input--file"
          type="file"
          accept="image/*"
          onChange={handleSignature}
        />
        {signature && (
          <img className="stg-signature-preview" src={signature} alt="Signature preview" />
        )}
      </section>
    </main>
  );
}