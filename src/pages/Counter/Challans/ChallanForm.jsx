import { useState } from 'react';
import FormField from './ChallanFormField';
import { EMPTY_FORM, PURPOSES } from './ChallanUtils';
import { REFERENCES } from './ChallanData';

export default function ChallanForm({ references = REFERENCES, consignees = [], getReferenceData, onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Picking a job order / invoice fills consignee, items, value, ship-to and purpose
  const handleRef = (e) => {
    const ref = e.target.value;
    if (!ref) {
      setForm((f) => ({ ...f, ref: '' }));
      return;
    }
    const data = getReferenceData?.(ref) || {};
    setForm((f) => ({
      ...f,
      ref,
      cust: data.cust ?? f.cust,
      ship: data.ship ?? f.ship,
      val: data.val ?? f.val,
      items: data.items?.length
        ? data.items.map((it) => `${it.name}, ${it.qty}`).join('\n')
        : f.items,
      purpose: ref.startsWith('MJO') ? 'Job work' : 'Sale-related movement',
    }));
  };

  return (
    <main className="dc-page">
      <div className="dc-page__head">
        <h1 className="dc-page__title">New delivery challan</h1>
      </div>

      <div className="dc-panel dc-form">
        <div className="dc-form__grid">
          <FormField label="Reference (job order or invoice)">
            <select className="dc-input" value={form.ref} onChange={handleRef}>
              <option value="">None</option>
              <optgroup label="Job orders">
                {references.jobOrders.map((r) => <option key={r}>{r}</option>)}
              </optgroup>
              <optgroup label="Invoices">
                {references.invoices.map((r) => <option key={r}>{r}</option>)}
              </optgroup>
            </select>
          </FormField>

          <FormField label="Consignee">
            <input className="dc-input" list="dc-consignees" value={form.cust} onChange={set('cust')} />
            <datalist id="dc-consignees">
              {consignees.map((c) => <option key={c}>{c}</option>)}
            </datalist>
          </FormField>

          <FormField label="Delivery purpose">
            <select className="dc-input" value={form.purpose} onChange={set('purpose')}>
              {PURPOSES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </FormField>

          <FormField label="Ship-to address">
            <input className="dc-input" value={form.ship} onChange={set('ship')} />
          </FormField>

          <FormField label="Declared value (₹)">
            <input className="dc-input" type="number" value={form.val} onChange={set('val')} />
          </FormField>

          <FormField label="Transporter">
            <input className="dc-input" value={form.tr} onChange={set('tr')} />
          </FormField>

          <FormField label="Vehicle number">
            <input className="dc-input" value={form.veh} onChange={set('veh')} />
          </FormField>

          <FormField label="LR / consignment note">
            <input className="dc-input" value={form.lr} onChange={set('lr')} />
          </FormField>

          <FormField label="E-way bill no.">
            <input className="dc-input" value={form.ew} onChange={set('ew')} />
          </FormField>

          <FormField label="Expected delivery">
            <input className="dc-input" type="date" value={form.exp} onChange={set('exp')} />
          </FormField>
        </div>

        <div className="dc-form__row">
          <FormField label="Items — one per line: name, quantity">
            <textarea
              className="dc-input dc-input--area"
              rows={5}
              value={form.items}
              onChange={set('items')}
            />
          </FormField>
        </div>

        <div className="dc-form__row">
          <FormField label="Delivery instructions">
            <input className="dc-input" value={form.ins} onChange={set('ins')} />
          </FormField>
        </div>
      </div>

      <div className="dc-form__actions">
        <button className="dc-btn dc-btn--outline" onClick={() => onSave(form, 'Draft')}>
          Save draft
        </button>
        <button className="dc-btn" onClick={() => onSave(form, 'Approved')}>
          Save &amp; approve
        </button>
        <button className="dc-btn dc-btn--outline" onClick={onCancel}>Cancel</button>
      </div>
    </main>
  );
}