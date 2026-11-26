export default function FormField({ label, children }) {
  return (
    <div className="dc-field">
      <label className="dc-field__label">{label}</label>
      {children}
    </div>
  );
}
