export default function StatusBadge({ status }) {
  return (
    <span className={`dc-badge dc-badge--${status.toLowerCase()}`}>{status}</span>
  );
}
