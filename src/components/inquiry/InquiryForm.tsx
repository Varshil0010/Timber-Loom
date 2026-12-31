'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Forminit } from 'forminit';

import type { CartItem } from '@/lib/types';
import type { Product } from '@/lib/types';
import { subscribeCustomerSessionEvents } from '@/lib/customer-session-events';

type Field = 'quantity' | 'name' | 'email' | 'contactNumber' | 'comments' | 'items';
type Props =
  | { kind: 'single'; product: Product; initialQuantity?: number; showProductSummary?: boolean; items?: never; onSaved?: never }
  | { kind: 'list'; product?: never; items: CartItem[]; onSaved: () => void; showProductSummary?: never };

const forminit = new Forminit();

function appendProducts(formData: FormData, products: Array<{ productId: number; sku: string; title: string; quantity: number }>) {
  let chunk = '';
  let chunkNumber = 1;
  for (const product of products) {
    const title = product.title.replace(/[\r\n]+/g, ' ').replace(/"/g, '""');
    const line = `${product.productId}, ${product.sku}, "${title}", ${product.quantity}`;
    const next = chunk ? `${chunk}\n${line}` : line;
    if (next.length > 5000 && chunk) {
      formData.append(chunkNumber === 1 ? 'fi-text-products' : `fi-text-products_${chunkNumber}`, chunk);
      chunkNumber += 1;
      chunk = line;
    } else {
      chunk = next;
    }
  }
  if (chunk) formData.append(chunkNumber === 1 ? 'fi-text-products' : `fi-text-products_${chunkNumber}`, chunk);
}

function prepareForminitData(
  formData: FormData,
  savedInquiryNumber: string,
  type: 'single' | 'list',
  products: Array<{ productId: number; sku: string; title: string; quantity: number }>,
) {
  formData.append('fi-text-inquiryNumber', savedInquiryNumber);
  formData.append('fi-text-inquiryType', type);
  const senderName = formData.get('fi-sender-fullName');
  if (typeof senderName === 'string') {
    const normalized = senderName.replace(/[\u2018\u2019]/g, "'");
    if (/^[\p{L}\p{N} ._'-]*$/u.test(normalized)) {
      formData.set('fi-sender-fullName', normalized);
    } else {
      formData.delete('fi-sender-fullName');
      formData.append('fi-text-name', senderName);
    }
  }
  appendProducts(formData, products);
}

export default function InquiryForm(props: Props) {
  const [quantity, setQuantity] = useState(props.kind === 'single' ? String(props.initialQuantity ?? 1) : '1');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [comments, setComments] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState('');
  const [inquiryNumber, setInquiryNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const inFlight = useRef(false);
  const customerId = useRef<number | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    let sequence = 0;
    const clearCustomerDetails = () => {
      customerId.current = null;
      setName(''); setEmail(''); setContactNumber(''); setComments('');
      setMessage(''); setInquiryNumber(''); setFieldErrors({});
    };
    const refresh = () => {
      const current = ++sequence;
      setProfileReady(false);
      void fetch('/api/customer/me', { cache: 'no-store' }).then(response => response.json()).then(result => {
        if (!alive || current !== sequence) return;
        const id = Number(result.customer?.id);
        if (!Number.isSafeInteger(id) || id < 1) {
          if (typeof customerId.current === 'number') clearCustomerDetails();
          else customerId.current = null;
          setProfileReady(true);
          return;
        }
        const changedAccount = typeof customerId.current === 'number' && customerId.current !== id;
        if (changedAccount) {
          setName(''); setEmail(''); setContactNumber(''); setComments('');
          setMessage(''); setInquiryNumber(''); setFieldErrors({});
        }
        customerId.current = id;
        setName(currentName => changedAccount || !currentName ? result.customer.name : currentName);
        setEmail(currentEmail => changedAccount || !currentEmail ? result.customer.email : currentEmail);
        setContactNumber(currentPhone => changedAccount || !currentPhone ? result.customer.contactNumber : currentPhone);
        setProfileReady(true);
      }).catch(() => { if (alive && current === sequence) { clearCustomerDetails(); setProfileReady(true); } });
    };
    const unsubscribe = subscribeCustomerSessionEvents(() => {
      // Clear old form data on either boundary. The live session may belong to
      // another account; refresh below fills only that account's profile.
      clearCustomerDetails();
      refresh();
    });
    refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 30_000);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => { alive = false; unsubscribe(); window.clearInterval(timer); window.removeEventListener('pageshow', refresh); document.removeEventListener('visibilitychange', refresh); };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    const formData = new FormData(event.currentTarget);
    setMessage('');
    setFieldErrors({});
    setSubmitting(true);
    const payload = props.kind === 'single'
      ? { type: 'single', productId: props.product.id, quantity: Number(quantity), name, email, contactNumber, comments }
      : { type: 'list', items: props.items.map(item => ({ productId: item.productId, quantity: item.quantity })), name, email, contactNumber, comments };

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { inquiryNumber?: string; error?: string; fieldErrors?: Partial<Record<Field, string>> };
      if (!response.ok || !result.inquiryNumber) {
        setFieldErrors(result.fieldErrors ?? {});
        setMessage(result.error ?? 'We could not save your inquiry. Please try again.');
        return;
      }
      setInquiryNumber(result.inquiryNumber);
      setMessage(`Your inquiry has been saved. Inquiry number: ${result.inquiryNumber}`);
      if (props.kind === 'list') props.onSaved();
      const products = props.kind === 'single'
        ? [{ productId: props.product.id, sku: props.product.sku, title: props.product.title, quantity: Number(quantity) }]
        : props.items.map(item => ({ productId: item.productId, sku: item.sku, title: item.title, quantity: item.quantity }));
      try {
        prepareForminitData(formData, result.inquiryNumber, props.kind, products);
        // Keep this public Forminit ID next to the browser-side submit call.
        const FORM_ID = '4payx8oxslt';
        const { data, error } = await forminit.submit(FORM_ID, formData);
        const formError = error ?? (typeof data?.hashId !== 'string' ? new Error('Forminit returned no submission ID.') : null);
        if (formError) {
          console.error('[forminit] Inquiry was saved to SQL Server, but Forminit did not confirm its copy.', formError);
        }
      } catch (error) {
        console.error('[forminit] Inquiry was saved to SQL Server, but sending its copy failed.', error);
      }
    } catch {
      setMessage('We could not reach the server. Your entered details are still here; please try again.');
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  const inputClass = 'mt-1 h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent';
  const error = (field: Field) => fieldErrors[field] ? <p className="mt-1 text-xs text-red-700" role="alert">{fieldErrors[field]}</p> : null;

  return (
    <section className="rounded-2xl border border-brand-border bg-brand-cream p-5 shadow-sm sm:p-7" aria-labelledby="inquiry-form-title">
      <h2 id="inquiry-form-title" className="text-xl font-bold text-brand-walnut">{inquiryNumber ? 'Thank you for reaching out' : 'Tell us what you need'}</h2>
      <p className="mt-1 text-sm text-brand-sage">{inquiryNumber ? 'Our team will be in touch shortly.' : 'Share a few details and our team will follow up with you.'}</p>
      {props.kind === 'single' && props.showProductSummary !== false && (
        <div className="mb-6 flex gap-4 rounded-xl border border-brand-border bg-white p-4">
          <Link href={`/products/${props.product.slug}`} aria-label={`View ${props.product.title}`}>
            <img src={props.product.imageRef} alt={props.product.title} className="h-24 w-24 rounded-lg object-cover" />
          </Link>
          <div>
            <h2 className="font-semibold text-brand-walnut"><Link href={`/products/${props.product.slug}`} className="hover:text-brand-accent">{props.product.title}</Link></h2>
            <p className="mt-1 text-sm text-brand-sage">SKU {props.product.sku}</p>
            {props.product.stock <= 0 && <p className="mt-1 text-sm font-medium text-brand-accent">Currently sold out; you can still inquire.</p>}
          </div>
        </div>
      )}
      {props.kind === 'list' && (
        <section className="mb-6 rounded-xl border border-brand-border bg-white p-4" aria-labelledby="inquiry-items-title">
          <h2 id="inquiry-items-title" className="font-semibold text-brand-walnut">Selected products</h2>
          {props.items.length === 0 ? (
            <p className="mt-3 text-sm text-brand-sage">Your inquiry list is empty.</p>
          ) : (
            <ul className="mt-3 divide-y divide-brand-border">
              {props.items.map(item => <li key={item.productId} className="flex items-center gap-3 py-3">
                <Link href={`/products/${item.slug ?? item.productId}`} aria-label={`View ${item.title}`}>
                  <img src={item.imageRef} alt={item.title} className="h-14 w-14 rounded-md object-cover" />
                </Link>
                <span className="flex-1 text-sm font-medium text-brand-walnut"><Link href={`/products/${item.slug ?? item.productId}`} className="hover:text-brand-accent">{item.title}</Link><span className="mt-1 block text-xs text-brand-sage">SKU {item.sku}</span></span>
                <span className="text-sm text-brand-walnut">Qty {item.quantity}</span>
              </li>)}
            </ul>
          )}
        </section>
      )}

      {inquiryNumber ? (
        <div role="status" className="mt-6 rounded-xl border border-brand-sage/40 bg-brand-cream/40 p-5">
          <p className="font-semibold text-brand-walnut">Your inquiry is in good hands.</p>
          <p className="mt-2 text-sm text-brand-sage">Inquiry number: <span className="font-bold text-brand-walnut">{inquiryNumber}</span></p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
          {!profileReady ? <p role="status" className="text-sm text-brand-sage">Checking your account…</p> : <div className="contents">
          {props.kind === 'single' && <label className="text-sm font-medium text-brand-walnut">Quantity
            <input className={inputClass} type="number" name="fi-number-quantity" min="1" step="1" required value={quantity} onChange={event => setQuantity(event.target.value)} aria-invalid={Boolean(fieldErrors.quantity)} />
            {error('quantity')}
          </label>}
          <label className="text-sm font-medium text-brand-walnut">Name
            <input className={inputClass} type="text" name="fi-sender-fullName" autoComplete="name" maxLength={120} required value={name} onChange={event => setName(event.target.value)} aria-invalid={Boolean(fieldErrors.name)} />
            {error('name')}
          </label>
          <label className="text-sm font-medium text-brand-walnut">Email
            <input className={inputClass} type="email" name="fi-sender-email" autoComplete="email" maxLength={254} required value={email} onChange={event => setEmail(event.target.value)} aria-invalid={Boolean(fieldErrors.email)} />
            {error('email')}
          </label>
          <label className="text-sm font-medium text-brand-walnut">Contact Number
            <input className={inputClass} type="tel" name="fi-text-contactNumber" autoComplete="tel" maxLength={30} required value={contactNumber} onChange={event => setContactNumber(event.target.value)} aria-invalid={Boolean(fieldErrors.contactNumber)} />
            {error('contactNumber')}
          </label>
          <label className="text-sm font-medium text-brand-walnut">Comments <span className="font-normal text-brand-sage">(optional)</span>
            <textarea className={`${inputClass} h-28 py-3`} name="fi-text-comments" maxLength={2000} value={comments} onChange={event => setComments(event.target.value)} aria-invalid={Boolean(fieldErrors.comments)} />
            {error('comments')}
          </label>
          {error('items')}
          {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
          <button type="submit" disabled={submitting || (props.kind === 'list' && props.items.length === 0)} className="h-11 rounded-full bg-brand-accent px-5 text-sm font-semibold text-white hover:bg-brand-walnut disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? 'Sending…' : props.kind === 'single' ? 'Send Product Inquiry' : 'Send Inquiry'}
          </button>
          {props.kind === 'list' && props.items.length === 0 && <p className="text-center text-xs text-brand-sage">Add a product before sending an inquiry.</p>}
          </div>}
        </form>
      )}
    </section>
  );
}
