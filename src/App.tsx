import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ArrowRight, ArrowUpRight, ChevronDown, CircleHelp, Menu, MessageCircle, X } from 'lucide-react'
import Booking from './Booking'
import Hero from './Hero'
import Story from './Story'
import { CoreMint, Desktop, Film, FloatingChat, Inside, Products, Services, Why } from './Sections'
import { address, email, googleReviewUrl, hours, dataRecovery, phone, questions, tagline, telephone, whatsapp } from './siteContent'

gsap.registerPlugin(ScrollTrigger)

const recoveryPage = location.pathname.replace(/\/+$/, '') === dataRecovery.path.slice(0, -1)
const homeLink = (anchor: string) => recoveryPage ? '/' + anchor : anchor
const params = new URLSearchParams(location.search)
const recoveryRequested = params.get('service') === dataRecovery.slug
const recoveryBooking = '/?service=' + dataRecovery.slug
const enquiry = whatsapp('Hi Soni Tech Touch, I’d like to make an enquiry.')

const menus: Record<string, [string, string][]> = {
  Products: [['Laptops', '#laptops'], ['Desktops', '#desktops'], ['Upgrades', '#upgrades'], ['All products', '#products']],
  Services: [['Service & repair', '#services'], [dataRecovery.title, dataRecovery.path], ['Book a service', '#booking']],
}
const links: [string, string][] = [['About', '#about'], ['CoreMint Technologies', '#coremint'], ['Video', '#video'], ['Contact', '#contact']]
const resolve = (href: string) => href.startsWith('#') ? homeLink(href) : href

function Brand() {
  return <a className="brand" href={homeLink('#top')}>
    <img src="/media/logo-icon.webp" alt="" width="38" height="42" />
    <span><strong>Soni Tech Touch</strong><small>{tagline}</small></span>
  </a>
}

function ArrowLink({ href, children }: { href: string; children: string }) {
  return <a className="arrow-link" href={href}>{children}<ArrowUpRight size={15} aria-hidden="true" /></a>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState('')
  const [solid, setSolid] = useState(false)
  const header = useRef<HTMLElement>(null)
  const close = () => { setOpen(false); setMenu('') }

  useEffect(() => {
    const scroll = () => setSolid(scrollY > 30)
    const outside = (e: Event) => { if (!header.current?.contains(e.target as Node)) close() }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    scroll()
    addEventListener('scroll', scroll, { passive: true })
    document.addEventListener('pointerdown', outside)
    addEventListener('keydown', key)
    return () => { removeEventListener('scroll', scroll); document.removeEventListener('pointerdown', outside); removeEventListener('keydown', key) }
  }, [])

  return <header className={'site-header' + (solid || open ? ' is-solid' : '')} ref={header}>
    <div className="shell header-inner">
      <Brand />
      <button className="menu-button" type="button" aria-expanded={open} aria-controls="main-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => { setOpen(!open); setMenu('') }}>{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
      <nav id="main-nav" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        {Object.entries(menus).map(([name, items]) => <div className="dropdown" key={name}>
          <button type="button" aria-expanded={menu === name} onClick={() => setMenu(menu === name ? '' : name)}>{name} <ChevronDown size={14} aria-hidden="true" /></button>
          <LazyMotion features={domAnimation}><AnimatePresence>{menu === name && <m.div className="dropdown-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .18 }}>
            {items.map(([label, href]) => <a key={label} href={resolve(href)} onClick={close}>{label}</a>)}
          </m.div>}</AnimatePresence></LazyMotion>
        </div>)}
        {links.map(([name, href]) => <a key={name} href={homeLink(href)} onClick={close}>{name}</a>)}
        <a className="button primary nav-cta" href={homeLink('#booking')} onClick={close}>Book a Service <ArrowRight size={16} aria-hidden="true" /></a>
      </nav>
    </div>
  </header>
}

function FAQ() {
  return <section className="section faq-section" id="faq" aria-labelledby="faq-title">
    <div className="shell faq-layout">
      <div><p className="eyebrow">Frequently asked questions</p><h2 id="faq-title">How can we <em>help?</em></h2><ArrowLink href="#contact">Ask us a question</ArrowLink></div>
      <div className="faq-list">{questions.map(([question, answer]) => <details key={question}>
        <summary><CircleHelp size={19} aria-hidden="true" />{question}<ChevronDown size={18} aria-hidden="true" /></summary>
        <p>{answer}</p>
      </details>)}</div>
    </div>
  </section>
}

function Footer() {
  return <footer className="footer"><div className="shell">
    <div className="footer-main">
      <div><Brand /><p>Computer &amp; laptop sales and service.<br />Power. Precision. Performance.</p></div>
      <nav aria-label="Footer navigation">
        {[...menus.Products.slice(0, 3), ...menus.Services.slice(0, 2), ...links, ['FAQs', '#faq']].map(([name, href]) => <a href={resolve(href)} key={name}>{name}</a>)}
      </nav>
      <div className="footer-contact"><a href={telephone}>{phone}</a><a href={enquiry} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} aria-hidden="true" /> WhatsApp</a><a href={'mailto:' + email}>{email}</a><p>{address}<br />{hours}</p><a href={googleReviewUrl} target="_blank" rel="noopener noreferrer">Review us on Google</a><a href={homeLink('#privacy')}>Privacy notice</a></div>
    </div>
    <div className="footer-meta"><span>&copy; {new Date().getFullYear()} Soni Tech Touch</span><a href="#top">Back to top <ArrowUpRight size={14} aria-hidden="true" /></a></div>
  </div></footer>
}

function RecoveryDetails() {
  return <section className="section recovery-section" id="top" aria-labelledby="recovery-title">
    <div className="shell">
      <ArrowLink href="/#services">All services</ArrowLink>
      <div className="recovery-intro">
        <div className="card-icon"><dataRecovery.icon size={24} strokeWidth={1.55} aria-hidden="true" /></div>
        <h1 id="recovery-title">{dataRecovery.title}</h1>
        <p className="section-copy">{dataRecovery.description}</p>
        <div className="actions">
          <a className="button primary" href={recoveryBooking + '#booking'}>Book a Service <ArrowUpRight size={17} aria-hidden="true" /></a>
          <a className="button secondary" href={recoveryBooking + '&enquiry=1#booking'}>Ask about your options</a>
        </div>
      </div>
      <div className="recovery-guides">
        <article className="service-card">
          <h2>Lost or inaccessible files</h2>
          <p>Tell us the device and what happened, such as accidental deletion, formatting, or a drive that no longer opens. Include the storage type if you know it, such as a hard disk, SSD, external drive, USB drive or memory card.</p>
          <p>What can be recovered depends on the device and its condition. We’ll confirm the options for your case after reviewing the details.</p>
        </article>
        <article className="service-card">
          <h2>Personal and business backups</h2>
          <p>Tell us what you need to protect, how often it changes, and how quickly you need to get back to work after a loss.</p>
          <p>If you’re considering cloud or automated backup, moving data to a new device, or planning for business disruptions, mention that in your enquiry so we can discuss what’s suitable and available.</p>
        </article>
      </div>
    </div>
  </section>
}

export default function App() {
  const [mode, setMode] = useState<'booking' | 'contact'>(recoveryRequested && params.has('enquiry') ? 'contact' : 'booking')
  const [service, setService] = useState(recoveryRequested ? dataRecovery.title : '')
  const requestId = 0

  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ anchors: true })
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)

      return () => { gsap.ticker.remove(tick); lenis.destroy() }
    })
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      const clean = gsap.utils.toArray<HTMLElement>('.magnetic').map(el => {
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .28, duration: .3 })
        }
        const leave = () => gsap.to(el, { x: 0, y: 0, duration: .5 })
        el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
        return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
      })
      return () => clean.forEach(f => f())
    })
    return () => mm.revert()
  }, [])

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header />
    <main id="main" tabIndex={-1}>
      {recoveryPage ? <RecoveryDetails /> : <>
        <Hero />
        <Services />
        <Products />
        <Story />
        <Inside />
        <Desktop />
        <Why />
        <CoreMint />
        <Film />
        <FAQ />
        <Booking requestId={requestId} mode={mode} service={service} onMode={setMode} onService={setService} />
        <section className="shell privacy-notice" id="privacy" aria-labelledby="privacy-title"><h2 id="privacy-title">Privacy notice</h2><p>The booking form prepares an enquiry in your browser. Your message is shared with Soni Tech Touch when you choose to send it through WhatsApp. Please do not include passwords, payment details or other sensitive information. If you allow optional Google Analytics, we measure visits and enquiry clicks without sending your form contents or WhatsApp messages. You can <a href="#privacy" data-analytics-preferences>change your analytics preferences</a> at any time. For privacy questions, contact <a href={'mailto:' + email}>{email}</a>.</p></section>
      </>}
    </main>
    <Footer />
    <FloatingChat />
  </>
}
