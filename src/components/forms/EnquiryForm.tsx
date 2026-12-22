import { useId, useRef, useState, type FormEvent } from 'react';
import { CircleCheck, Send } from 'lucide-react';
import type { Product } from '@/types';
import { sendEnquiry } from '@/api/client';
import { maxLen, required, validate, type Rule } from '@/lib/validation';
import { Button } from '@/components/common/Button';
import { DemoBanner, Field, FieldError, Spinner } from './FormBits';

interface Values { name: string; contact: string; subject: string; quantity: string; message: string; }

const contactRule: Rule<unknown> = (v) =>
  !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || /^\+?[\d\s()-]{8,18}$/.test(v.trim())
    ? null
    : 'Enter a valid email address or phone number';

export function EnquiryForm({ product, defaultSubject = '' }: { product?: Product; defaultSubject?: string }) {
  const uid = useId();
  const busy = useRef(false);
  const [values, setValues] = useState<Values>({
    name: '', contact: '', subject: product ? `Enquiry: ${product.name}` : defaultSubject, quantity: '1', message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [state, setState] = useState<{ kind: 'idle' | 'sending' | 'done' | 'error'; ref?: string; demo?: boolean; error?: string }>({ kind: 'idle' });

  const schema = {
    name: [required('Your name'), maxLen(80)],
    contact: [required('Email or phone'), contactRule],
    subject: [required('Subject'), maxLen(120)],
    message: product ? [maxLen(1000)] : [required('Message'), maxLen(1000)],
  };
  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    const errs = validate(values, schema);
    setErrors(errs);
    const firstBad = Object.keys(errs)[0];
    if (firstBad) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    busy.current = true;
    setState({ kind: 'sending' });
    const res = await sendEnquiry({
      name: values.name.trim(),
      contact: values.contact.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
      productId: product?.id,
      quantity: product ? Math.max(1, Number(values.quantity) || 1) : undefined,
    });
    busy.current = false;
    setState(res.ok ? { kind: 'done', ref: res.reference, demo: res.demo } : { kind: 'error', error: res.error });
  }

  if (state.kind === 'done') {
    return (
      <div className="text-center" role="status">
        <CircleCheck className="mx-auto h-14 w-14 text-forest" aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-bold">{state.demo ? 'Demo request recorded' : 'Enquiry received'}</h3>
        <p className="mt-2 text-muted">
          {state.demo
            ? 'This was a demo — nothing was sent. Connect the enquiry API to receive real messages.'
            : 'Thank you! We’ll get back to you as soon as we can.'}
        </p>
        <p className="mt-3 text-sm text-muted">Reference: <span className="font-mono font-semibold text-charcoal">{state.ref}</span></p>
      </div>
    );
  }

  const id = (k: string) => `${uid}-${k}`;
  const err = (k: keyof Values) => ({ 'aria-invalid': Boolean(errors[k]) || undefined, 'aria-describedby': errors[k] ? id(k + '-err') : undefined });

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <DemoBanner what="enquiries" />
      <Field label="Your name" htmlFor={id('name')}>
        <input id={id('name')} name="name" className="field" autoComplete="name" value={values.name} onChange={set('name')} {...err('name')} />
        <FieldError id={id('name-err')} message={errors.name} />
      </Field>
      <Field label="Email or phone" htmlFor={id('contact')}>
        <input id={id('contact')} name="contact" className="field" autoComplete="email" value={values.contact} onChange={set('contact')} {...err('contact')} />
        <FieldError id={id('contact-err')} message={errors.contact} />
      </Field>
      {product ? (
        <Field label="Quantity" htmlFor={id('quantity')}>
          <input id={id('quantity')} name="quantity" type="number" min={1} max={99} inputMode="numeric" className="field" value={values.quantity} onChange={set('quantity')} />
        </Field>
      ) : (
        <Field label="Subject" htmlFor={id('subject')}>
          <input id={id('subject')} name="subject" className="field" value={values.subject} onChange={set('subject')} {...err('subject')} />
          <FieldError id={id('subject-err')} message={errors.subject} />
        </Field>
      )}
      <Field label="Message" htmlFor={id('message')} optional={Boolean(product)}>
        <textarea id={id('message')} name="message" rows={4} className="field resize-y" value={values.message} onChange={set('message')} {...err('message')} />
        <FieldError id={id('message-err')} message={errors.message} />
      </Field>
      {state.kind === 'error' && <p className="field-error" role="alert">{state.error}</p>}
      <Button type="submit" className="w-full" size="lg" disabled={state.kind === 'sending'} icon={state.kind === 'sending' ? <Spinner /> : <Send className="h-4 w-4" aria-hidden="true" />}>
        {state.kind === 'sending' ? 'Sending…' : 'Send enquiry'}
      </Button>
    </form>
  );
}
