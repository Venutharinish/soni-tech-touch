import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUpRight, Check, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { address, email, hours, mapUrl, phone, services, telephone, whatsapp } from './siteContent'

type BookingProps = {
  requestId: number
  mode: 'booking' | 'contact'
  service: string
  onMode: (mode: BookingProps['mode']) => void
  onService: (service: string) => void
}

type Field = 'name' | 'phone' | 'email' | 'service' | 'message'
type Errors = Partial<Record<Field, string>>

export default function Booking({ requestId, mode, service, onMode, onService }: BookingProps) {
  const [errors, setErrors] = useState<Errors>({})
  const [prepared, setPrepared] = useState<{ id: number; text: string } | null>(null)
  const draft = prepared?.id === requestId ? prepared.text : ''
  const confirmation = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const booking = mode === 'booking'

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const read = (field: Field) => String(data.get(field) ?? '').trim()
    const name = read('name')
    const telephoneNumber = read('phone')
    const email = read('email')
    const text = read('message')
    const digits = telephoneNumber.replace(/\D/g, '')
    const nextErrors: Errors = {}
    if (!name) nextErrors.name = 'Enter your name.'
    if (!/^[+\d() -]+$/.test(telephoneNumber) || digits.length < 7 || digits.length > 15) nextErrors.phone = 'Enter a phone number with 7 to 15 digits.'
    const emailInput = form.elements.namedItem('email') as HTMLInputElement
    if (email && emailInput.validity.typeMismatch) nextErrors.email = 'Enter a valid email address.'
    if (booking && !service) nextErrors.service = 'Choose a service.'
    if (text.length < 10) nextErrors.message = 'Enter at least 10 characters about what you need.'
    setErrors(nextErrors)
    const firstError = Object.keys(nextErrors)[0]
    if (firstError) {
      const field = form.elements.namedItem(firstError) as HTMLElement | null
      field?.focus()
      return
    }
    const draftText = [
      booking ? 'Hi Soni Tech Touch, I’d like to request a service booking.' : 'Hi Soni Tech Touch, I’d like to get in touch.',
      'Name: ' + name,
      'Phone: ' + telephoneNumber,
      email ? 'Email: ' + email : '',
      service ? 'Service: ' + service : '',
      'Details: ' + text,
    ].filter(Boolean).join('\n')
    setPrepared({ id: requestId, text: draftText })
    document.dispatchEvent(new CustomEvent('stt:analytics', { detail: booking ? 'booking_request_prepared' : 'enquiry_request_prepared' }))
    requestAnimationFrame(() => confirmation.current?.focus())
  }

  function edit() {
    setPrepared(null)
    requestAnimationFrame(() => (formRef.current?.elements.namedItem('name') as HTMLElement)?.focus())
  }

  function chooseMode(nextMode: BookingProps['mode']) {
    onMode(nextMode)
    setErrors({})
    setPrepared(null)
  }

  function fieldState(field: Field) {
    return { 'aria-invalid': Boolean(errors[field]), 'aria-describedby': errors[field] ? 'error-' + field : undefined }
  }

  function fieldError(field: Field) {
    return errors[field] && <small className="field-error" id={'error-' + field}>{errors[field]}</small>
  }

  return <section className="section contact-section" id="contact" aria-labelledby="contact-title">
    <div className="shell contact-layout">
      <div>
        <p className="eyebrow">Contact &amp; booking</p>
        <h2 id="contact-title">Let’s talk <em>technology.</em></h2>
        <p className="section-copy">Request a repair, ask about a system, or tell us what your business needs.</p>
        <div className="contact-links">
          <a href={telephone}><Phone size={19} aria-hidden="true" /><span><small>Call Soni Tech Touch</small>{phone}</span><ArrowUpRight size={16} aria-hidden="true" /></a>
          <a href={whatsapp('Hi Soni Tech Touch, I’d like to make an enquiry.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden="true" /><span><small>Send us a message</small>Chat on WhatsApp</span><ArrowUpRight size={16} aria-hidden="true" /></a>
          <a href={mapUrl} target="_blank" rel="noopener noreferrer"><MapPin size={19} aria-hidden="true" /><span><small>Visit our shop · Get directions</small>{address}</span><ArrowUpRight size={16} aria-hidden="true" /></a>
          <div className="contact-info"><Clock size={19} aria-hidden="true" /><span><small>Working hours</small>{hours}</span></div>
          <a href={'mailto:' + email}><Mail size={19} aria-hidden="true" /><span><small>Email</small>{email}</span><ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="booking-panel" id="booking">
        <div className="booking-modes" role="group" aria-label="Request type">
          <button type="button" aria-pressed={booking} onClick={() => chooseMode('booking')}>Book a service</button>
          <button type="button" aria-pressed={!booking} onClick={() => chooseMode('contact')}>General enquiry</button>
        </div>
        <form ref={formRef} onSubmit={prepare} onInput={event => {
          const target = event.target
          if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) return
          const field = target.name as Field
          if (errors[field]) setErrors(current => ({ ...current, [field]: undefined }))
        }} noValidate hidden={Boolean(draft)}>
          <div className="form-grid">
            <label>Full name<input name="name" autoComplete="name" maxLength={80} required {...fieldState('name')} />{fieldError('name')}</label>
            <label>Phone number<input type="tel" name="phone" autoComplete="tel" maxLength={24} required {...fieldState('phone')} />{fieldError('phone')}</label>
            <label>Email <span className="optional">(optional)</span><input type="email" name="email" autoComplete="email" maxLength={160} {...fieldState('email')} />{fieldError('email')}</label>
            <label>Service {!booking && <span className="optional">(optional)</span>}<select name="service" value={service} onChange={event => onService(event.target.value)} required={booking} {...fieldState('service')}>
              <option value="">{booking ? 'Select a service' : 'Choose a topic, if relevant'}</option>
              {services.map(({ title }) => <option key={title}>{title}</option>)}
            </select>{fieldError('service')}</label>
            <label className="form-full">{booking ? 'Tell us what you need' : 'Your message'}
              <textarea name="message" rows={4} minLength={10} maxLength={1000} required {...fieldState('message')} />
              {fieldError('message')}
            </label>
          </div>
          <button type="submit" className="button primary">Prepare {booking ? 'booking request' : 'message'} <ArrowUpRight size={17} aria-hidden="true" /></button>
          <p className="form-note">Review your details here, then send your request on WhatsApp. Service bookings are confirmed by our team. <a href="#privacy">Privacy notice</a>.</p>
        </form>
        {draft && <section className="booking-confirmation" aria-labelledby="confirmation-title">
          <Check size={24} aria-hidden="true" />
          <h3 id="confirmation-title" ref={confirmation} tabIndex={-1}>Ready to send</h3>
          <p>Review the details below, then send your request on WhatsApp.</p>
          <details className="draft-preview"><summary>Preview your message</summary><p>{draft}</p></details>
          <div className="actions">
            <a className="button primary" href={whatsapp(draft)} data-analytics-event={booking ? 'booking_whatsapp_click' : 'whatsapp_click'} target="_blank" rel="noopener noreferrer">Send on WhatsApp <ArrowUpRight size={17} aria-hidden="true" /></a>
            <button className="button secondary" type="button" onClick={edit}>Edit details</button>
          </div>
        </section>}
      </div>
    </div>
  </section>
}
