import ChallanStats from './ChallanStats';
import ChallanTable from './ChallanTable';

export default function ChallanList({ challans, onCreate, onOpen, onAdvance, onCancel }) {
  return (
    <main className="dc-page">
      <div className="dc-page__head">
        <h1 className="dc-page__title">Delivery challans</h1>
        <button className="dc-btn" onClick={onCreate}>+ Create challan</button>
      </div>
      <p className="dc-page__sub">
        A challan moves goods without being a sale. Dispatch deducts stock; it does not book
        revenue. Create one from a job order or invoice reference.
      </p>
      <ChallanStats challans={challans|| []} />
      <ChallanTable
        challans={challans||[]}
        onOpen={onOpen}
        onAdvance={onAdvance}
        onCancel={onCancel}
      />
    </main>
  );
}