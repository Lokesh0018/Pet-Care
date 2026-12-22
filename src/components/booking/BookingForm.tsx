import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { CalendarCheck2, CalendarDays, Check, CircleCheck, Clock, Package, PawPrint, Phone, RotateCcw, Sun, Sunset, UserRound, type LucideIcon } from 'lucide-react';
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
/** The next 7 bookable dates (YYYY-MM-DD), labelled in the visitor's locale */
const nextDays = () => {
  const start = new Date(today() + 'T12:00:00Z');
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start.getTime() + i * 86_400_000);
    const iso = d.toISOString().slice(0, 10);
    const local = new Date(iso + 'T12:00:00');
    return {
      iso,
      weekday: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : local.toLocaleDateString(site.locale, { weekday: 'short' }),
      day: local.toLocaleDateString(site.locale, { day: 'numeric' }),
      month: local.toLocaleDateString(site.locale, { month: 'short' }),
      full: local.toLocaleDateString(site.locale, { weekday: 'long', day: 'numeric', month: 'long' }),
    };
  });
};
const prettyDate = (iso: string) =>
  iso ? new Date(iso + 'T12:00:00').toLocaleDateString(site.locale, { weekday: 'short', day: 'numeric', month: 'short' }) : '';

const STEP_KEYS = {
  details: ['customerName', 'phone', 'email'],
  pet: ['petName', 'petType', 'breed'],
  appointment: ['service', 'date', 'time'],
} as const;

function StepHeader({ n, icon: Icon, title, text, done }: { n: number; icon: LucideIcon; title: string; text: string; done: boolean }) {
  return (
    <legend className="float-left mb-6 flex w-full items-center gap-4">
      <span className={cn('relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-colors duration-300', done ? 'bg-walnut text-cream' : 'bg-wheat text-walnut')}>
        <Icon className="h-5 w-5" aria-hidden="true" />
        <span className={cn('absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full text-[0.65rem] font-bold', done ? 'bg-honey text-espresso' : 'bg-white text-walnut shadow-sm')}>
          {done ? <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" /> : n}
        </span>
      </span>
      <span>
        <span className="block font-display text-xl font-semibold text-charcoal">{title}{done && <span className="sr-only"> (complete)</span>}</span>
        <span className="block text-sm text-muted">{text}</span>
      </span>
    </legend>
  );
}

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

  const days = useMemo(nextDays, []);
  const stepDone = (k: keyof typeof STEP_KEYS) =>
    STEP_KEYS[k].every((f) => !validate(values, { [f]: schema[f as keyof typeof schema] } as Partial<Record<keyof Values, (typeof schema)[keyof typeof schema]>>)[f as keyof Values]);
  const steps = [
    { key: 'details' as const, label: 'You' },
    { key: 'pet' as const, label: 'Your pet' },
    { key: 'appointment' as const, label: 'Appointment' },
  ].map((s) => ({ ...s, done: stepDone(s.key) }));
  const doneCount = steps.filter((s) => s.done).length;

  if (submit.kind === 'done') {
    const confirmed = submit.status === 'confirmed' && !submit.demo;
    return (
      <div ref={done} tabIndex={-1} role="status" className="relative mx-auto max-w-2xl overflow-hidden rounded-[2rem] bg-white text-center shadow-[var(--shadow-lift)] outline-none">
        <div className="bg-walnut px-8 pb-14 pt-10 text-cream">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-honey text-espresso">
            {confirmed ? <CalendarCheck2 className="h-10 w-10" aria-hidden="true" /> : <CircleCheck className="h-10 w-10" aria-hidden="true" />}
          </span>
          <h2 className="mt-6 text-3xl font-bold text-cream">
            {submit.demo ? 'Demo request complete' : confirmed ? 'Appointment confirmed' : 'Request received'}
          </h2>
        </div>
        <div className="relative -mt-6 rounded-t-[1.5rem] bg-white px-8 pb-10 pt-8 sm:px-12">
          <p className="lead mx-auto max-w-md">
            {submit.demo
              ? 'This was a demonstration — no booking was sent or made. Once the booking service is connected, requests will reach the team.'
              : confirmed
                ? `${values.petName} is booked for ${svc?.title ?? 'your appointment'} on ${prettyDate(values.date)} at ${values.time}.`
                : `Thank you! This is not yet a confirmed appointment — we'll contact you on ${values.phone} to confirm ${values.petName}'s slot.`}
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-beige px-4 py-1.5 text-sm text-muted">
            Reference <span className="font-mono font-semibold text-charcoal">{submit.reference}</span>
          </p>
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
      </div>
    );
  }

  const sending = submit.kind === 'sending';
  const chip = (on: boolean) =>
    cn(
      'transition-colors duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-wheat',
      on ? 'border-walnut bg-walnut text-cream' : 'border-[#e4dccd] bg-white text-charcoal hover:border-wheat-deep hover:bg-cream',
    );
  const morning = slots.list.filter((s) => Number(s.time.slice(0, 2)) < 12);
  const later = slots.list.filter((s) => Number(s.time.slice(0, 2)) >= 12);
  const slotGroup = (label: string, Icon: LucideIcon, list: TimeSlot[]) =>
    list.length > 0 && (
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {list.map((s) => (
            <label
              key={s.time}
              className={cn(
                'relative inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border-2 text-sm font-semibold',
                s.available ? 'cursor-pointer ' + chip(values.time === s.time) : 'cursor-not-allowed border-dashed border-[#e4dccd] bg-transparent text-muted/60 line-through',
              )}
            >
              <input type="radio" name="time" value={s.time} disabled={!s.available} checked={values.time === s.time} onChange={() => set('time', s.time)} className="sr-only" />
              {s.time}
              {!s.available && <span className="sr-only">(unavailable)</span>}
            </label>
          ))}
        </div>
      </div>
    );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_360px]">
      <form ref={formRef} noValidate onSubmit={onSubmit} className="overflow-hidden rounded-[2rem] bg-white shadow-[var(--shadow-soft)]" aria-describedby={isDemoMode ? id('demo') : undefined}>
        {/* Progress */}
        <div className="border-b border-[#efe6d6] bg-cream/70 px-6 py-5 sm:px-10">
          <div className="flex items-center justify-between gap-4">
            <p className="font-display text-sm font-semibold text-charcoal">Your request</p>
            <p className="text-sm text-muted" aria-live="polite">{doneCount} of 3 steps complete</p>
          </div>
          <ol className="mt-3 grid grid-cols-3 gap-2">
            {steps.map((s) => (
              <li key={s.key}>
                <span className="block h-1.5 overflow-hidden rounded-full bg-wheat">
                  <span className={cn('block h-full rounded-full bg-walnut transition-[width] duration-500 ease-[var(--ease-out-soft)]', s.done ? 'w-full' : 'w-0')} />
                </span>
                <span className={cn('mt-1.5 flex items-center gap-1 text-xs font-medium', s.done ? 'text-walnut' : 'text-muted')}>
                  {s.done && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
                  {s.label}
                  <span className="sr-only">{s.done ? ' — complete' : ' — not complete'}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-10 p-6 sm:p-10">
          <div id={id('demo')}><DemoBanner what="booking" /></div>

          <fieldset className="min-w-0">
            <StepHeader n={1} icon={UserRound} title="Your details" text="So we can get back to you about the request." done={steps[0].done} />
            <div className="clear-left space-y-5">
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
            </div>
          </fieldset>

          <fieldset className="min-w-0 border-t border-dashed border-wheat-deep pt-10">
            <StepHeader n={2} icon={PawPrint} title="Your pet" text="A little about who's coming in." done={steps[1].done} />
            <div className="clear-left space-y-5">
              <div>
                <p className="field-label" id={id('petType-label')}>Pet type</p>
                <div role="radiogroup" aria-labelledby={id('petType-label')} aria-describedby={errors.petType ? id('petType-err') : undefined} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {PET_TYPES.map((t) => (
                    <label key={t} className={cn('inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 font-medium', chip(values.petType === t))}>
                      <input type="radio" name="petType" value={t} checked={values.petType === t} onChange={() => set('petType', t)} className="sr-only" />
                      <PawPrint className="h-4 w-4" aria-hidden="true" /> {t}
                    </label>
                  ))}
                </div>
                <FieldError id={id('petType-err')} message={errors.petType} />
              </div>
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
            </div>
          </fieldset>

          <fieldset className="min-w-0 border-t border-dashed border-wheat-deep pt-10">
            <StepHeader n={3} icon={CalendarDays} title="Appointment" text="Pick a service and a time that suits you." done={steps[2].done} />
            <div className="clear-left space-y-7">
              {/* Service */}
              <div>
                <p className="field-label" id={id('service-label')}>Service</p>
                <div role="radiogroup" aria-labelledby={id('service-label')} aria-describedby={errors.service ? id('service-err') : undefined} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {bookable.map((s, i) => {
                    const on = values.service === s.slug;
                    return (
                      <label key={s.slug} className={cn('relative flex min-w-0 cursor-pointer items-center gap-3 rounded-2xl border-2 p-2.5 pr-4', chip(on))}>
                        <input
                          type="radio"
                          name="service"
                          value={s.slug}
                          checked={on}
                          onChange={() => set('service', s.slug)}
                          className="sr-only"
                          aria-invalid={i === 0 && errors.service ? true : undefined}
                        />
                        <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-beige">
                          <Img asset={s.image} width={112} height={112} sizes="56px" alt="" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display font-semibold">{s.title}</span>
                          <span className={cn('block truncate text-xs', on ? 'text-wheat' : 'text-muted')}>{s.short}</span>
                        </span>
                        {on && <Check className="ml-auto h-5 w-5 shrink-0 text-honey" strokeWidth={3} aria-hidden="true" />}
                      </label>
                    );
                  })}
                </div>
                <FieldError id={id('service-err')} message={errors.service} />
              </div>

              {/* Package */}
              <div>
                <p className="field-label" id={id('plan-label')}>Package <span className="font-normal text-muted">(optional)</span></p>
                <div role="radiogroup" aria-labelledby={id('plan-label')} className="flex flex-wrap gap-2">
                  {[{ id: '', name: 'No package' }, ...plans].map((p) => (
                    <label key={p.id || 'none'} className={cn('inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 px-4 text-sm font-medium', chip(values.plan === p.id))}>
                      <input type="radio" name="plan" value={p.id} checked={values.plan === p.id} onChange={() => set('plan', p.id)} className="sr-only" />
                      {values.plan === p.id && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
                      {p.name}
                    </label>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div>
                <p className="field-label" id={id('date-label')}>Preferred date</p>
                <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-labelledby={id('date-label')}>
                  {days.map((d) => {
                    const on = values.date === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => set('date', d.iso)}
                        aria-pressed={on}
                        aria-label={d.full}
                        className={cn('flex w-20 shrink-0 cursor-pointer flex-col items-center rounded-2xl border-2 py-2.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-wheat', chip(on))}
                      >
                        <span className={cn('text-[0.68rem] font-semibold uppercase tracking-wider', on ? 'text-wheat' : 'text-muted')}>{d.weekday}</span>
                        <span className="font-display text-xl font-bold leading-tight">{d.day}</span>
                        <span className={cn('text-xs', on ? 'text-wheat' : 'text-muted')}>{d.month}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label htmlFor={id('date')} className="text-sm text-muted">Or choose another date</label>
                  <input className="field max-w-[13rem] py-2.5" type="date" min={today()} value={values.date} onChange={(e) => set('date', e.target.value)} {...a11y('date')} />
                </div>
                <FieldError id={id('date-err')} message={errors.date} />
              </div>

              {/* Time */}
              <div>
                <p className="field-label" id={id('time-label')}>Preferred time</p>
                {slots.state === 'idle' && (
                  <p className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-[#e4dccd] px-4 py-4 text-sm text-muted">
                    <Clock className="h-4 w-4" aria-hidden="true" /> Choose a date to see available times.
                  </p>
                )}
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
                    <div role="radiogroup" aria-labelledby={id('time-label')} aria-describedby={errors.time ? id('time-err') : undefined} className="space-y-4">
                      {slotGroup('Morning', Sun, morning)}
                      {slotGroup('Afternoon & evening', Sunset, later)}
                    </div>
                  ) : (
                    <p className="rounded-2xl bg-cream px-4 py-4 text-sm text-muted">No times left on this date — please choose another day.</p>
                  )
                )}
                <FieldError id={id('time-err')} message={errors.time} />
              </div>

              <Field label="Additional notes" htmlFor={id('notes')} optional hint="Allergies, temperament, special requests…">
                <textarea className="field resize-y" rows={4} value={values.notes} onChange={(e) => set('notes', e.target.value)} {...a11y('notes')} />
                <FieldError id={id('notes-err')} message={errors.notes} />
              </Field>
            </div>
          </fieldset>

          {submit.kind === 'error' && (
            <p className="field-error rounded-xl bg-red-50 p-4" role="alert">{submit.error}</p>
          )}
          <div className="flex flex-col gap-4 border-t border-[#efe6d6] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-sm text-muted sm:max-w-xs">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-walnut" aria-hidden="true" />
              Nothing is booked or charged until we contact you to confirm.
            </p>
            <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={sending} icon={sending ? <Spinner /> : undefined}>
              {sending ? 'Sending request…' : 'Request appointment'}
            </Button>
          </div>
        </div>
      </form>

      {/* Summary ticket */}
      <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Booking summary" style={{ perspective: 1200 }}>
        <div ref={summary} className="overflow-hidden rounded-[2rem] bg-white shadow-[var(--shadow-lift)]">
          <div className="relative aspect-[16/7] overflow-hidden bg-walnut sm:aspect-[16/6] lg:aspect-[16/10]">
            {svc ? (
              <Img key={svc.slug} asset={svc.image} width={720} height={450} sizes="360px" />
            ) : (
              <div className="grid h-full place-items-center text-center text-wheat">
                <div>
                  <PawPrint className="mx-auto h-10 w-10 opacity-70" aria-hidden="true" />
                  <p className="mt-2 text-sm">Pick a service to see it here</p>
                </div>
              </div>
            )}
            <span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1 text-xs font-semibold text-walnut">Your request</span>
          </div>
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-charcoal">{svc?.title ?? 'Appointment request'}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                { icon: Package, k: 'Package', v: plan?.name },
                { icon: PawPrint, k: 'Pet', v: values.petName ? `${values.petName}${values.petType ? ` · ${values.petType}` : ''}` : '' },
                { icon: CalendarDays, k: 'Date', v: prettyDate(values.date) },
                { icon: Clock, k: 'Time', v: values.time },
              ].map(({ icon: Icon, k, v }) => (
                <div key={k} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-beige text-walnut"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                  <dt className="text-muted">{k}</dt>
                  <dd className={cn('ml-auto text-right font-medium', v ? 'text-charcoal' : 'text-muted/70')}>{v || '—'}</dd>
                </div>
              ))}
            </dl>
          </div>
          {/* Perforation */}
          <div className="relative h-6" aria-hidden="true">
            <span className="absolute -left-3 top-0 h-6 w-6 rounded-full bg-beige" />
            <span className="absolute -right-3 top-0 h-6 w-6 rounded-full bg-beige" />
            <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-[#e4dccd]" />
          </div>
          <div className="px-6 pb-6 pt-2 text-sm leading-relaxed">
            <p className="font-semibold text-charcoal">What happens next?</p>
            <p className="mt-1 text-muted">{site.name} reviews your request and contacts you to confirm the appointment. Your slot is only booked once we confirm it.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
