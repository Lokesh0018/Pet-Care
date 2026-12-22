import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { CalendarCheck2, CircleCheck, Clock, PawPrint, RotateCcw } from 'lucide-react';
import type { BookingRequest, TimeSlot } from '@/types';
import { createBooking, getAvailability, isDemoMode } from '@/api/client';
import { services } from '@/data/services';
import { plans } from '@/data/pricing';
import { site } from '@/config/site';
import { email, futureDate, maxLen, phone, required, validate } from '@/lib/validation';
import { cn } from '@/lib/cn';
import { useBookingIntent } from '@/lib/bookingIntent';
import { sectionHref } from '@/data/navigation';
import { gsap, prefersReducedMotion } from '@/animations/gsapConfig';
import { Button } from '@/components/common/Button';
import { Img } from '@/components/common/Img';
import { DemoBanner, Field, FieldError, Spinner, newKey } from '@/components/forms/FormBits';

const bookable = services.filter((s) => s.slug !== 'store');
const PET_TYPES = ['Dog', 'Cat', 'Rabbit', 'Other'];
const today = () => new Date().toISOString().slice(0, 10);

type Values = BookingRequest;
type Errors = Partial<Record<keyof Values, string>>;

const schema = {
  customerName: [required('Your name'), maxLen(80)],
  phone: [required('Phone number'), phone],
  email: [required('Email'), email],
  petName: [required("Your pet's name"), maxLen(60)],
  petType: [required('Pet type')],
  breed: [required('Breed'), maxLen(60)],
  service: [required('Service')],
  date: [required('Preferred date'), futureDate],
  time: [required('Preferred time')],
  notes: [maxLen(800)],
};

export function BookingForm() {
  const uid = useId();
  const intent = useBookingIntent();
  const formRef = useRef<HTMLFormElement>(null);
  const busy = useRef(false);
  const key = useRef(newKey());

  const validService = (s?: string) => (s && bookable.some((b) => b.slug === s) ? s : '');
  const validPlan = (p?: string) => (p && plans.some((x) => x.id === p) ? p : '');
  const initialService = validService(intent.service);
  const initialPlan = validPlan(intent.plan);

  const [values, setValues] = useState<Values>({
    customerName: '', phone: '', email: '', petName: '', petType: '', breed: '',
    service: initialService || (initialPlan ? 'grooming' : ''), plan: initialPlan, date: '', time: '', notes: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [slots, setSlots] = useState<{ state: 'idle' | 'loading' | 'ready' | 'error'; list: TimeSlot[] }>({ state: 'idle', list: [] });
  const [submit, setSubmit] = useState<{ kind: 'idle' | 'sending' | 'error'; error?: string } | { kind: 'done'; status: 'received' | 'confirmed'; reference: string; demo: boolean }>({ kind: 'idle' });

  // A service card or pricing plan elsewhere on the page asked to book: pre-select it
  const summary = useRef<HTMLDivElement>(null);
  const seen = useRef(intent.n);
  useEffect(() => {
    if (intent.n === seen.current) return;
    seen.current = intent.n;
    const service = validService(intent.service);
    const plan = validPlan(intent.plan);
    setValues((v) => ({
      ...v,
      service: service || (plan ? v.service || 'grooming' : v.service),
      plan: plan || (service ? v.plan : ''),
    }));
    setErrors((e) => ({ ...e, service: undefined }));
    setSubmit((s) => (s.kind === 'done' ? (key.current = newKey(), { kind: 'idle' }) : s));
    if (summary.current && !prefersReducedMotion()) {
      gsap.fromTo(summary.current, { rotateY: -12, scale: 0.96 }, { rotateY: 0, scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.6)', delay: 0.6 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intent.n]);

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  // Load availability when the date changes
  const loadSlots = (date: string) => {
    setSlots({ state: 'loading', list: [] });
    getAvailability(date)
      .then((list) => setSlots({ state: 'ready', list }))
      .catch(() => setSlots({ state: 'error', list: [] }));
  };
  useEffect(() => {
    set('time', '');
    if (values.date && !futureDate(values.date, values)) loadSlots(values.date);
    else setSlots({ state: 'idle', list: [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.date]);

  const blur = (k: keyof Values) => () => {
    const rules = schema[k as keyof typeof schema];
    if (!rules) return;
    const e = validate(values, { [k]: rules } as Partial<Record<keyof Values, typeof rules>>) as Errors;
    setErrors((x) => ({ ...x, [k]: e[k] }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy.current) return; // duplicate-submission guard
    const errs = validate(values, schema) as Errors;
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    busy.current = true;
    setSubmit({ kind: 'sending' });
    const res = await createBooking(
      { ...values, customerName: values.customerName.trim(), email: values.email.trim(), phone: values.phone.trim(), notes: values.notes.trim() },
      key.current,
    );
    busy.current = false;
    if (res.ok) setSubmit({ kind: 'done', status: res.status, reference: res.reference, demo: res.demo });
    else setSubmit({ kind: 'error', error: res.error });
  }

  const svc = useMemo(() => bookable.find((s) => s.slug === values.service), [values.service]);
  const plan = plans.find((p) => p.id === values.plan);
  const id = (k: string) => `${uid}-${k}`;
  const a11y = (k: keyof Values) => ({
    id: id(k), name: k, onBlur: blur(k),
    'aria-invalid': Boolean(errors[k]) || undefined,
    'aria-describedby': errors[k] ? id(k + '-err') : undefined,
  });

  const done = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (submit.kind !== 'done' || !done.current) return;
    done.current.focus();
    if (!prefersReducedMotion()) gsap.from(done.current, { y: 30, rotateX: 10, autoAlpha: 0, duration: 0.8, ease: 'expo.out' });
  }, [submit.kind]);

  if (submit.kind === 'done') {
    const confirmed = submit.status === 'confirmed' && !submit.demo;
    return (
      <div ref={done} tabIndex={-1} role="status" className="card-surface mx-auto max-w-2xl p-8 text-center outline-none sm:p-12">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-wheat text-walnut">
          {confirmed ? <CalendarCheck2 className="h-10 w-10" aria-hidden="true" /> : <CircleCheck className="h-10 w-10" aria-hidden="true" />}
        </span>
        <h2 className="mt-6 text-3xl font-bold">
          {submit.demo ? 'Demo request complete' : confirmed ? 'Appointment confirmed' : 'Request received'}
        </h2>
        <p className="lead mx-auto mt-3 max-w-md">
          {submit.demo
            ? 'This was a demonstration — no booking was sent or made. Once the booking service is connected, requests will reach the team.'
            : confirmed
              ? `${values.petName} is booked for ${svc?.title ?? 'your appointment'} on ${values.date} at ${values.time}.`
              : `Thank you! This is not yet a confirmed appointment — we'll contact you on ${values.phone} to confirm ${values.petName}'s slot.`}
        </p>
        <p className="mt-5 text-sm text-muted">Reference: <span className="font-mono font-semibold text-charcoal">{submit.reference}</span></p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={sectionHref('top')} variant="outline" icon={null}>Back to top</Button>
          <Button
            onClick={() => { key.current = newKey(); setSubmit({ kind: 'idle' }); setValues((v) => ({ ...v, date: '', time: '', notes: '' })); }}
            icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          >
            Book another
          </Button>
        </div>
      </div>
    );
  }

  const sending = submit.kind === 'sending';
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <form ref={formRef} noValidate onSubmit={onSubmit} className="card-surface space-y-10 p-6 sm:p-10" aria-describedby={isDemoMode ? id('demo') : undefined}>
        <div id={id('demo')}><DemoBanner what="booking" /></div>

        <fieldset className="space-y-5">
          <legend className="mb-5 font-display text-xl font-semibold">1. Your details</legend>
          <Field label="Full name" htmlFor={id('customerName')}>
            <input className="field" autoComplete="name" value={values.customerName} onChange={(e) => set('customerName', e.target.value)} {...a11y('customerName')} />
            <FieldError id={id('customerName-err')} message={errors.customerName} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone number" htmlFor={id('phone')}>
              <input className="field" type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={(e) => set('phone', e.target.value)} {...a11y('phone')} />
              <FieldError id={id('phone-err')} message={errors.phone} />
            </Field>
            <Field label="Email" htmlFor={id('email')}>
              <input className="field" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} {...a11y('email')} />
              <FieldError id={id('email-err')} message={errors.email} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="mb-5 font-display text-xl font-semibold">2. Your pet</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Pet's name" htmlFor={id('petName')}>
              <input className="field" value={values.petName} onChange={(e) => set('petName', e.target.value)} {...a11y('petName')} />
              <FieldError id={id('petName-err')} message={errors.petName} />
            </Field>
            <Field label="Breed" htmlFor={id('breed')}>
              <input className="field" placeholder="e.g. Golden Retriever" value={values.breed} onChange={(e) => set('breed', e.target.value)} {...a11y('breed')} />
              <FieldError id={id('breed-err')} message={errors.breed} />
            </Field>
          </div>
          <div>
            <p className="field-label" id={id('petType-label')}>Pet type</p>
            <div role="radiogroup" aria-labelledby={id('petType-label')} aria-describedby={errors.petType ? id('petType-err') : undefined} className="flex flex-wrap gap-2">
              {PET_TYPES.map((t) => (
                <label key={t} className={cn('inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border-2 px-5 font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-honey', values.petType === t ? 'border-walnut bg-walnut text-cream' : 'border-[#e4dccd] bg-white text-charcoal hover:border-wheat-deep')}>
                  <input type="radio" name="petType" value={t} checked={values.petType === t} onChange={() => set('petType', t)} className="sr-only" />
                  <PawPrint className="h-4 w-4" aria-hidden="true" /> {t}
                </label>
              ))}
            </div>
            <FieldError id={id('petType-err')} message={errors.petType} />
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="mb-5 font-display text-xl font-semibold">3. Appointment</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Service" htmlFor={id('service')}>
              <select className="field cursor-pointer" value={values.service} onChange={(e) => set('service', e.target.value)} {...a11y('service')}>
                <option value="">Select a service</option>
                {bookable.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
              </select>
              <FieldError id={id('service-err')} message={errors.service} />
            </Field>
            <Field label="Package" htmlFor={id('plan')} optional>
              <select id={id('plan')} name="plan" className="field cursor-pointer" value={values.plan} onChange={(e) => set('plan', e.target.value)}>
                <option value="">No package</option>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Preferred date" htmlFor={id('date')}>
            <input className="field sm:max-w-xs" type="date" min={today()} value={values.date} onChange={(e) => set('date', e.target.value)} {...a11y('date')} />
            <FieldError id={id('date-err')} message={errors.date} />
          </Field>

          <div>
            <p className="field-label" id={id('time-label')}>Preferred time</p>
            {slots.state === 'idle' && <p className="rounded-xl bg-cream px-4 py-3 text-sm text-muted">Choose a date to see available times.</p>}
            {slots.state === 'loading' && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" aria-busy="true" aria-label="Loading available times">
                {Array.from({ length: 9 }, (_, i) => <span key={i} className="h-12 animate-pulse rounded-xl bg-beige" />)}
              </div>
            )}
            {slots.state === 'error' && (
              <p className="field-error">
                Couldn't load times.{' '}
                <button type="button" className="cursor-pointer font-semibold underline" onClick={() => loadSlots(values.date)}>Try again</button>
              </p>
            )}
            {slots.state === 'ready' && (
              slots.list.some((s) => s.available) ? (
                <div role="radiogroup" aria-labelledby={id('time-label')} aria-describedby={errors.time ? id('time-err') : undefined} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {slots.list.map((s) => (
                    <label
                      key={s.time}
                      className={cn(
                        'relative inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-honey',
                        !s.available && 'cursor-not-allowed border-transparent bg-beige/60 text-muted/70 line-through',
                        s.available && values.time === s.time && 'cursor-pointer border-walnut bg-walnut text-cream',
                        s.available && values.time !== s.time && 'cursor-pointer border-[#e4dccd] bg-white text-charcoal hover:border-wheat-deep',
                      )}
                    >
                      <input type="radio" name="time" value={s.time} disabled={!s.available} checked={values.time === s.time} onChange={() => set('time', s.time)} className="sr-only" />
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {s.time}
                      {!s.available && <span className="sr-only">(unavailable)</span>}
                    </label>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-cream px-4 py-3 text-sm text-muted">No times left on this date — please choose another day.</p>
              )
            )}
            <FieldError id={id('time-err')} message={errors.time} />
          </div>

          <Field label="Additional notes" htmlFor={id('notes')} optional hint="Allergies, temperament, special requests…">
            <textarea className="field resize-y" rows={4} value={values.notes} onChange={(e) => set('notes', e.target.value)} {...a11y('notes')} />
            <FieldError id={id('notes-err')} message={errors.notes} />
          </Field>
        </fieldset>

        {submit.kind === 'error' && (
          <p className="field-error rounded-xl bg-red-50 p-4" role="alert">{submit.error}</p>
        )}
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={sending} icon={sending ? <Spinner /> : undefined}>
          {sending ? 'Sending request…' : 'Request appointment'}
        </Button>
      </form>

      <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Booking summary" style={{ perspective: 1200 }}>
        <div ref={summary} className="overflow-hidden rounded-[var(--radius-card)] bg-espresso text-wheat">
          {svc && (
            <div className="aspect-[16/10] overflow-hidden">
              <Img asset={svc.image} width={720} height={450} sizes="360px" />
            </div>
          )}
          <div className="space-y-4 p-6">
            <h2 className="text-xl font-semibold text-cream">Your request</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt>Service</dt><dd className="text-right font-medium text-cream">{svc?.title ?? '—'}</dd></div>
              <div className="flex justify-between gap-3"><dt>Package</dt><dd className="text-right font-medium text-cream">{plan?.name ?? '—'}</dd></div>
              <div className="flex justify-between gap-3"><dt>Pet</dt><dd className="text-right font-medium text-cream">{values.petName || '—'}</dd></div>
              <div className="flex justify-between gap-3"><dt>Date & time</dt><dd className="text-right font-medium text-cream">{values.date ? `${values.date}${values.time ? ` · ${values.time}` : ''}` : '—'}</dd></div>
            </dl>
            <div className="rounded-2xl bg-white/5 p-4 text-sm leading-relaxed">
              <p className="font-semibold text-cream">What happens next?</p>
              <p className="mt-1">{site.name} reviews your request and contacts you to confirm the appointment. Your slot is only booked once we confirm it.</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
