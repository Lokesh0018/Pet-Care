import { useId, useRef, useState, type FormEvent } from 'react';
import { Check, Minus, Plus, RotateCcw, Send } from 'lucide-react';
import type { Product } from '@/types';
import { sendEnquiry } from '@/api/client';
import { maxLen, required, validate, type Rule } from '@/lib/validation';
import { Button } from '@/components/common/Button';
import { cn } from '@/lib/cn';
import { DemoBanner, Field, FieldError, Spinner } from './FormBits';

interface Values { name: string; contact: string; subject: string; quantity: string; message: string; }

const MAX_MESSAGE = 1000;

const contactRule: Rule<unknown> = (v) =>
  !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || /^\+?[\d\s()-]{8,18}$/.test(v.trim())
    ? null
    : 'Enter a valid email address or phone number';

interface Props {
  product?: Product;
  /** Shows the subject as a row of topic chips instead of a free-text field */
  topics?: string[];
  defaultSubject?: string;
}

export function EnquiryForm({ product, topics, defaultSubject = '' }: Props) {
  const uid = useId();
  const busy = useRef(false);
  const initial = (): Values => ({
    name: '',
    contact: '',
    subject: product ? `Enquiry: ${product.name}` : topics?.[0] ?? defaultSubject,
    quantity: '1',
    message: '',
  });
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [state, setState] = useState<{ kind: 'idle' | 'sending' | 'done' | 'error'; ref?: string; demo?: boolean; error?: string }>({ kind: 'idle' });

  const schema = {
    name: [required('Your name'), maxLen(80)],
    contact: [required('Email or phone'), contactRule],
    subject: [required('Subject'), maxLen(120)],
    message: product ? [maxLen(MAX_MESSAGE)] : [required('Message'), maxLen(MAX_MESSAGE)],
  };
  const setValue = (k: keyof Values, v: string) => {
    setValues((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const set = (k: keyof Values) => (e: { target: { value: string } }) => setValue(k, e.target.value);
  const qty = Math.min(99, Math.max(1, Number(values.quantity) || 1));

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
      quantity: product ? qty : undefined,
    });
    busy.current = false;
    setState(res.ok ? { kind: 'done', ref: res.reference, demo: res.demo } : { kind: 'error', error: res.error });
  }

  if (state.kind === 'done') {
    return (
      <div className="py-4 text-center" role="status">
        <span className="relative mx-auto grid h-20 w-20 place-items-center">
          <span className="absolute inset-0 rounded-full bg-honey/25 motion-safe:animate-[ping_1.6s_ease-out_1]" aria-hidden="true" />
          <span className="relative grid h-16 w-16 place-items-center rounded-full bg-honey text-espresso">
            <Check className="h-8 w-8" strokeWidth={3} aria-hidden="true" />
          </span>
        </span>
        <h3 className="mt-5 text-2xl font-bold">{state.demo ? 'Demo request recorded' : 'Enquiry received'}</h3>
        <p className="mx-auto mt-2 max-w-sm text-muted">
          {state.demo
            ? 'This was a demo — nothing was sent. Connect the enquiry API to receive real messages.'
            : 'Thank you! We’ll get back to you as soon as we can.'}
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-beige px-4 py-1.5 text-sm text-muted">
          Reference <span className="font-mono font-semibold text-charcoal">{state.ref}</span>
        </p>
        <div className="mt-6">
          <Button
            variant="outline"
            onClick={() => { setValues(initial()); setErrors({}); setState({ kind: 'idle' }); }}
            leadingIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            icon={null}
          >
            Send another message
          </Button>
        </div>
      </div>
    );
  }

  const id = (k: string) => `${uid}-${k}`;
  const err = (k: keyof Values) => ({ 'aria-invalid': Boolean(errors[k]) || undefined, 'aria-describedby': errors[k] ? id(k + '-err') : undefined });
  const sending = state.kind === 'sending';

  return (
    <form noValidate onSubmit={onSubmit} className="@container space-y-5">
      <DemoBanner what="enquiry" />

      {topics && (
        <fieldset>
          <legend className="field-label">What's it about?</legend>
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => {
              const on = values.subject === t;
              return (
                <label
                  key={t}
                  className={cn(
                    'relative inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-wheat',
                    on ? 'border-walnut bg-walnut text-cream' : 'border-[#e4dccd] bg-white text-charcoal hover:border-wheat-deep hover:bg-cream',
                  )}
                >
                  <input type="radio" name="subject" value={t} checked={on} onChange={set('subject')} className="sr-only" />
                  {on && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
                  {t}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="grid gap-5 @md:grid-cols-2 @md:gap-4">
        <Field label="Your name" htmlFor={id('name')}>
          <input id={id('name')} name="name" className="field" autoComplete="name" value={values.name} onChange={set('name')} {...err('name')} />
          <FieldError id={id('name-err')} message={errors.name} />
        </Field>
        <Field label="Email or phone" htmlFor={id('contact')}>
          <input id={id('contact')} name="contact" className="field" autoComplete="email" value={values.contact} onChange={set('contact')} {...err('contact')} />
          <FieldError id={id('contact-err')} message={errors.contact} />
        </Field>
      </div>

      {product && (
        <Field label="Quantity" htmlFor={id('quantity')}>
          <div className="inline-flex items-center rounded-full border border-[#e4dccd] bg-white p-1">
            <button type="button" onClick={() => setValue('quantity', String(qty - 1))} disabled={qty <= 1} aria-label="Decrease quantity" className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-walnut transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40">
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <input
              id={id('quantity')}
              name="quantity"
              type="number"
              min={1}
              max={99}
              inputMode="numeric"
              className="w-12 border-0 bg-transparent text-center font-display text-lg font-semibold text-charcoal [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
              value={values.quantity}
              onChange={set('quantity')}
              onBlur={() => setValue('quantity', String(qty))}
            />
            <button type="button" onClick={() => setValue('quantity', String(qty + 1))} disabled={qty >= 99} aria-label="Increase quantity" className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-walnut transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40">
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </Field>
      )}

      {!product && !topics && (
        <Field label="Subject" htmlFor={id('subject')}>
          <input id={id('subject')} name="subject" className="field" value={values.subject} onChange={set('subject')} {...err('subject')} />
          <FieldError id={id('subject-err')} message={errors.subject} />
        </Field>
      )}

      <Field label="Message" htmlFor={id('message')} optional={Boolean(product)}>
        <textarea
          id={id('message')}
          name="message"
          rows={product ? 3 : 4}
          maxLength={MAX_MESSAGE}
          placeholder={product ? 'Size, flavour, delivery or anything else' : 'Tell us a little about your pet and what you need'}
          className="field resize-y"
          value={values.message}
          onChange={set('message')}
          {...err('message')}
        />
        <div className="flex items-start justify-between gap-3">
          <FieldError id={id('message-err')} message={errors.message} />
          <span className="ml-auto mt-1.5 text-xs tabular-nums text-muted" aria-hidden="true">{values.message.length}/{MAX_MESSAGE}</span>
        </div>
      </Field>

      {state.kind === 'error' && <p className="field-error" role="alert">{state.error}</p>}
      <Button type="submit" className="w-full" size="lg" disabled={sending} icon={sending ? <Spinner /> : <Send className="h-4 w-4" aria-hidden="true" />}>
        {sending ? 'Sending…' : product ? 'Send enquiry' : 'Send message'}
      </Button>
    </form>
  );
}
