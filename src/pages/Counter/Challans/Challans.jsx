import { useState } from 'react';
import ChallanList from './ChallanList';
import ChallanForm from './ChallanForm';
import ChallanDetail from './ChallanDetail';
import { REFERENCES } from './ChallanData';
import '../../../assets/styles/counter/challans.css'; 

const DEFAULT_COMPANY = {
  name: 'JRprintory',
  gstin: '',
  address: '107/66, Milerpuram, Tuticorin - 628008',
};

const today = () => new Date().toLocaleDateString('en-GB'); // 21/11/2026


export default function Challans({
  initialChallans = [],
  company = DEFAULT_COMPANY,
  references = REFERENCES,
  consignees = [],
  referenceData = {},
  onCreate,
  onAdvance,
  onCancel,
}) {
  const [challans, setChallans] = useState(initialChallans);
  const [mode, setMode] = useState('list'); // 'list' | 'new' | 'detail'
  const [openId, setOpenId] = useState(null);

  const openChallan = challans.find((c) => c.id === openId);

  const handleCreate = (form, status) => {
    const n = String(challans.length + 1).padStart(4, '0');
    const challan = {
      ...form,
      id: crypto.randomUUID(),
      no: `DC/2026-27/${n}`,
      date: today(),
      status,
      audit: [{ date: today(), text: `Created as ${status}` }],
    };
    setChallans((list) => [challan, ...list]); // newest first
    onCreate?.(challan);
    setMode('list');
  };

  const update = (id, patch, auditText) => {
    let updated;
    setChallans((list) =>
      list.map((c) => {
        if (c.id !== id) return c;
        updated = {
          ...c,
          ...patch,
          audit: [{ date: today(), text: auditText }, ...(c.audit || [])],
        };
        return updated;
      })
    );
    return updated;
  };

  const handleAdvance = (id, status) => {
    const c = update(id, { status }, `Moved to ${status}`);
    if (c) onAdvance?.(c); // e.g. deduct stock when c.status === 'Dispatched'
  };

  const handleCancel = (id) => {
    const reason = window.prompt('Reason for cancelling?');
    if (!reason) return;
    const c = update(id, { status: 'Cancelled' }, `Cancelled: ${reason}`);
    if (c) onCancel?.(c, reason);
  };

  if (mode === 'new') {
    return (
      <ChallanForm
        references={references}
        consignees={consignees}
        getReferenceData={(ref) => referenceData[ref] || {}}
        onSave={handleCreate}
        onCancel={() => setMode('list')}
      />
    );
  }

  if (mode === 'detail' && openChallan) {
    return (
      <ChallanDetail challan={openChallan} company={company} onBack={() => setMode('list')} />
    );
  }

  return (
    <ChallanList
      challans={challans}
      onCreate={() => setMode('new')}
      onOpen={(id) => {
        setOpenId(id);
        setMode('detail');
      }}
      onAdvance={handleAdvance}
      onCancel={handleCancel}
    />
  );
}