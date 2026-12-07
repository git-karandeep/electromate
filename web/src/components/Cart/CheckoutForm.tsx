import { useMemo, useState, type FormEvent } from 'react';
import {
  customerSchema,
  emptyCustomer,
  orderRequestSchema,
  type CustomerDetails,
  type OrderRequestItem,
  type OrderResponse,
} from '@electromate/shared';
import { ApiError, createOrder } from '../../lib/api';
import { FormField } from './FormField';

type CustomerKey = keyof CustomerDetails;

export function CheckoutForm({
  items,
  onSuccess,
  onFailure,
}: {
  items: OrderRequestItem[];
  onSuccess: (order: OrderResponse) => void;
  onFailure: () => void;
}) {
  const [customer, setCustomer] = useState<CustomerDetails>({ ...emptyCustomer });
  const [note, setNote] = useState('');
  const [website, setWebsite] = useState('');
  const [touched, setTouched] = useState<Partial<Record<CustomerKey | 'note', boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [serverFields, setServerFields] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const validation = useMemo(() => customerSchema.safeParse(customer), [customer]);
  const clientFields = useMemo(() => {
    const fields: Record<string, string> = {};
    if (!validation.success) {
      for (const issue of validation.error.issues) {
        const key = `customer.${String(issue.path[0] ?? '')}`;
        if (!fields[key]) fields[key] = issue.message;
      }
    }
    if (note.trim().length > 500) fields.note = 'Order note must be 500 characters or fewer';
    return fields;
  }, [validation, note]);

  const visibleError = (key: CustomerKey | 'note') => {
    const fieldKey = key === 'note' ? 'note' : `customer.${key}`;
    if (serverFields[fieldKey]) return serverFields[fieldKey];
    return submitAttempted || touched[key] ? clientFields[fieldKey] : undefined;
  };

  const updateField = (key: CustomerKey, value: string) => {
    setCustomer((current) => ({ ...current, [key]: value }));
    setServerFields((current) => {
      const next = { ...current };
      delete next[`customer.${key}`];
      return next;
    });
  };

  const blurField = (key: CustomerKey | 'note') => setTouched((current) => ({ ...current, [key]: true }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);
    const payload = { customer, note, items, website };
    const parsed = orderRequestSchema.safeParse(payload);
    if (!parsed.success) return;

    setPending(true);
    try {
      const order = await createOrder(parsed.data, idempotencyKey);
      setIdempotencyKey(crypto.randomUUID());
      onSuccess(order);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400 && error.fields) {
        setServerFields(error.fields);
      } else {
        onFailure();
      }
    } finally {
      setPending(false);
    }
  };

  const inputProps = (key: CustomerKey, type = 'text') => ({
    value: customer[key],
    type,
    required: true,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => updateField(key, event.target.value),
    onBlur: () => blurField(key),
    error: visibleError(key),
  });

  return (
    <form className="checkout-form" onSubmit={submit} noValidate>
      <div className="checkout-fields">
        <FormField id="name" label="Full name" autoComplete="name" {...inputProps('name')} />
        <FormField id="email" label="Email" autoComplete="email" {...inputProps('email', 'email')} />
        <FormField id="phone" label="Phone" autoComplete="tel" {...inputProps('phone', 'tel')} />
        <FormField id="addressLine1" label="Address line 1" autoComplete="address-line1" {...inputProps('addressLine1')} />
        <FormField
          id="addressLine2"
          label="Address line 2 (optional)"
          autoComplete="address-line2"
          value={customer.addressLine2}
          onChange={(event) => updateField('addressLine2', event.target.value)}
          onBlur={() => blurField('addressLine2')}
          error={visibleError('addressLine2')}
        />
        <FormField id="city" label="City" autoComplete="address-level2" {...inputProps('city')} />
        <FormField id="state" label="State/region" autoComplete="address-level1" {...inputProps('state')} />
        <FormField id="postalCode" label="Postal code" autoComplete="postal-code" {...inputProps('postalCode')} />
        <FormField id="country" label="Country" autoComplete="country-name" {...inputProps('country')} />
        <div className={`form-field note-field ${visibleError('note') ? 'invalid' : ''}`}>
          <label htmlFor="note">Order note (optional)</label>
          <input
            id="note"
            value={note}
            maxLength={500}
            aria-invalid={Boolean(visibleError('note'))}
            aria-describedby={visibleError('note') ? 'note-error note-hint' : 'note-hint'}
            onChange={(event) => setNote(event.target.value)}
            onBlur={() => blurField('note')}
          />
          <p id="note-hint" className="field-hint">Maximum 500 characters</p>
          {visibleError('note') ? <p id="note-error" className="field-error">{visibleError('note')}</p> : null}
        </div>
      </div>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" value={website} tabIndex={-1} autoComplete="off" onChange={(event) => setWebsite(event.target.value)} />
      </div>
      <button type="submit" className="checkout-button" disabled={pending || items.length === 0}>
        {pending ? 'Placing order...' : 'Place order'}
      </button>
    </form>
  );
}
