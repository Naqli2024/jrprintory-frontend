import React, { useEffect } from "react";
import { LoaderCircle, LogOut, X } from "lucide-react";
import { useSelector } from "react-redux";



const ConfirmDialog = ({ open, onClose, onConfirm }) => {
  const {loading}=useSelector((state)=>state.authAdmin)
  // Close on Escape
  useEffect(() => {
    if (!open) return;

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);

    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="lm-backdrop" onClick={onClose}>
      <div
        className="lm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lm-title"
        aria-describedby="lm-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="lm-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="lm-icon">
          <LogOut size={24} />
        </div>

        <h2 id="lm-title" className="lm-title">
          Log out?
        </h2>
        <p id="lm-desc" className="lm-text">
          You will be signed out of Jrprintory and returned to the login screen.
        </p>

        <div className="lm-actions">
          <button
            type="button"
            className="lm-btn lm-btn-cancel"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="lm-btn lm-btn-confirm"
            onClick={onConfirm}
            disabled={loading}
          >
          {loading ? (<><LoaderCircle size={18} className="jp-spin" /> Logging out</>) : "Log out"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;