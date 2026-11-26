export const PURPOSES = [
  'Sale-related movement',
  'Job work',
  'Approval / sample',
  'Return',
  'Transfer',
  'Other',
];

export const EMPTY_FORM = {
  ref: '',
  cust: '',
  purpose: PURPOSES[0],
  ship: '',
  val: '',
  tr: '',
  veh: '',
  lr: '',
  ew: '',
  exp: '',
  items: '',
  ins: '',
};

/** "Custom Diary, 500" per line -> [{ name, qty }] */
export function parseItems(text = '') {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const i = line.lastIndexOf(',');
      if (i === -1) return { name: line, qty: 1 };
      return { name: line.slice(0, i).trim(), qty: Number(line.slice(i + 1)) || 1 };
    });
}

export const dash = (v) => (v === undefined || v === null || v === '' ? '—' : v);

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB') : '—');

/** status -> next step in the workflow */
export const NEXT_STEP = {
  Draft: { to: 'Approved', label: 'Approve' },
  Approved: { to: 'Dispatched', label: 'Dispatch' },
  Dispatched: { to: 'Delivered', label: 'Mark delivered' },
};