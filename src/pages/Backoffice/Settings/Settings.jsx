
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getUserDetails } from "../../../redux/Authentication/AuthSlice";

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
  legalName: "",
  tan: "",
  pan: "",
  gstin: "",
  headOffice: "",
  branchOffice: "",
  placeOfSupply: "",
  bankName: "",
  accountNumber: "",
  accountName: "",
  ifsc: "",
  contactPerson: "",
  contactPhone: "",
  defaultNotes: "",
  website: "",
};

export default function Settings({ onResetDemo, onSignatureChange }) {
  const dispatch = useDispatch();

  // Redux state
  const { user, loading} = useSelector(
    (state) => state.authAdmin
  );

  const [business, setBusiness] = useState({
    name: "",
    taxRate: 5,
  });

  const [company, setCompany] = useState(INITIAL_COMPANY);
  const [signature, setSignature] = useState(null);

  // Fetch user details using logged-in user ID
  useEffect(() => {
    const userId = user?._id || user?.id;

    if (userId && !user?.businessId?.businessName) {
      dispatch(getUserDetails(userId));
    }
  }, [dispatch, user?._id, user?.id, user?.businessId?.businessName]);

  // Populate business details from API response
  useEffect(() => {
    if (user?.businessId) {
      const businessDetails = user.businessId;

      setBusiness((prev) => ({
        ...prev,
        name: businessDetails.businessName || "",
      }));

      setCompany((prev) => ({
        ...prev,
        legalName: businessDetails.businessName || "",
        gstin: businessDetails.gstNo || "",
        headOffice: businessDetails.address || "",
        contactPhone: businessDetails.mobileNumber || "",
        contactPerson:user.name || ""
      }));
    }
  }, [user]);

  // Update company fields
  const updateCompany = (key, value) => {
    setCompany((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Reset demo data
  const handleReset = () => {
    if (window.confirm("Reset all demo data?")) {
      setBusiness({
        name: "",
        taxRate: 5,
      });

      setCompany(INITIAL_COMPANY);
      setSignature(null);

      onResetDemo?.();
    }
  };

  // Signature upload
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

      <p className="stg-subtitle">
        Business details and defaults.
      </p>

      {loading && <p>Loading business details...</p>}

      
      {/* Business details */}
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
                setBusiness({
                  ...business,
                  name: e.target.value,
                })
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
                setBusiness({
                  ...business,
                  taxRate: Number(e.target.value) || 0,
                })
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

      {/* Company details */}
      <section className="stg-panel">
        <h2 className="stg-heading">
          Company details on quotes and invoices
        </h2>

        <div className="stg-grid stg-grid--six">
          {COMPANY_FIELDS.map(({ key, label }) => (
            <div className="stg-field" key={key}>
              <label
                className="stg-label"
                htmlFor={`co-${key}`}
              >
                {label}
              </label>

              <input
                id={`co-${key}`}
                className="stg-input"
                value={company[key]}
                onChange={(e) =>
                  updateCompany(key, e.target.value)
                }
              />
            </div>
          ))}
        </div>
      </section>

      {/* Authorised signature */}
      <section className="stg-panel">
        <h2 className="stg-heading">
          Authorised signature
        </h2>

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
          <img
            className="stg-signature-preview"
            src={signature}
            alt="Signature preview"
          />
        )}
      </section>
    </main>
  );
}
