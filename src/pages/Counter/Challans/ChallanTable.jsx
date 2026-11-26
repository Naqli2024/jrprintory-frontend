import StatusBadge from './StatusBadge';
import { NEXT_STEP } from './ChallanUtils';

export default function ChallanTable({ challans, onOpen, onAdvance, onCancel }) {
  return (
    <div className="dc-panel">
      <div className="dc-table-wrap">
        <table className="dc-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Date</th>
              <th>Consignee</th>
              <th>Ref</th>
              <th>Purpose</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {challans.map((c) => {
              const next = NEXT_STEP[c.status];
              const canCancel = c.status !== 'Cancelled' && c.status !== 'Delivered';
              return (
                <tr key={c.id}>
                  <td>
                    <a
                      href="#"
                      className="dc-table__link"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpen(c.id);
                      }}
                    >
                      {c.no}
                    </a>
                  </td>
                  <td>{c.date}</td>
                  <td>{c.cust}</td>
                  <td>{c.ref || '—'}</td>
                  <td>{c.purpose}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td >
                    <div className="dc-table__actions">
                    {next && (
                      <button className="dc-btn dc-btn--sm" onClick={() => onAdvance(c.id, next.to)}>
                        {next.label}
                      </button>
                    )}
                    {canCancel && (
                      <button
                        className="dc-btn dc-btn--outline dc-btn--sm"
                        onClick={() => onCancel(c.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  </td>
                </tr>
              );
            })}
            {challans.length === 0 && (
              <tr>
                <td colSpan={7} className="dc-table__empty">
                  No challans yet. Create one from a job order or invoice.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}