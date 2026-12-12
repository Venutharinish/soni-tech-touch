
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Cable, Check, ChevronDown, CircleHelp, ClipboardList, LifeBuoy, Menu, MessageCircle, Monitor, Play, ShieldCheck, X } from 'lucide-react'
import Booking from './Booking'
import Showcase from './Showcase'
import { dataRecovery, phone, questions, services, tagline, telephone, whatsapp } from './siteContent'

const recoveryPage = location.pathname.replace(/\/+$/, '') === dataRecovery.path.slice(0, -1)
const homeLink = (anchor: string) => recoveryPage ? '/' + anchor : anchor
const params = new URLSearchParams(location.search)
const recoveryRequested = params.get('service') === dataRecovery.slug
const recoveryBooking = '/?service=' + dataRecovery.slug
const navigation = [
  ['Home', '#top'],
  ['Products', '#products'],
  ['Services', '#services'],
  ['IT Solutions', '#it-solutions'],
  ['About Us', '#about'],
  ['Contact Us', '#contact'],
] as const

const products = [
  { title: 'Laptops', image: 'laptop', caption: 'For work, study and creative projects.', href: '#laptops', link: 'Explore laptops' },
  { title: 'Custom desktops', image: 'desktop', caption: 'Plan a system around your workflow.', href: '#booking', link: 'Discuss a build', service: services[2].title },
  { title: 'Components & upgrades', image: 'inside', caption: 'Find compatible memory and storage.', href: '#booking', link: 'Explore upgrades', service: services[3].title },
]

const reasons = [
  [ClipboardList, 'Clear recommendations', 'We explain the options so you can decide which system, repair or upgrade makes sense for you.'],
  [ShieldCheck, 'A considered approach', 'We start with your device and the problem you’re seeing, then discuss the work before it begins.'],
  [LifeBuoy, 'Help beyond the purchase', 'Ask about setup, upgrades or ongoing support as your technology needs change.'],
] as const

const process = [
  ['Tell us what you need', 'Share your device model, the issue you’re experiencing, or what you need a new system to do.'],
  ['Review the options', 'We discuss the work, timing and costs with you so you can decide how to proceed.'],
  ['Confirm the next step', 'We agree on a plan with you and keep you informed about the service or order.'],
] as const

const businessAreas = ['Workstation setup and upgrades', 'Networking and connectivity', 'Ongoing support and annual maintenance']

type Request = (service?: string) => void

function Brand() {
  return <a className="brand" href={homeLink('#top')}>
    <img src="/media/logo.png" alt="" width="379" height="417" />
    <span><strong>Soni Tech Touch</strong><small>{tagline}</small></span>
  </a>
}

function ArrowLink({ href, children, onClick }: { href: string; children: ReactNode; onClick?: () => void }) {
  return <a className="arrow-link" href={href} onClick={onClick}>{children}<ArrowUpRight size={15} aria-hidden="true" /></a>
}

function Header({ requestBooking }: { requestBooking: Request }) {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const servicesMenu = useRef<HTMLDetailsElement>(null)

  function closeMenus() {
    if (servicesMenu.current) servicesMenu.current.open = false
    setOpen(false)
  }

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) closeMenus()
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  return <header className="site-header" ref={header} onKeyDown={event => {
    if (event.key !== 'Escape') return
    if (servicesMenu.current?.open) {
      servicesMenu.current.open = false
      servicesMenu.current.querySelector('summary')?.focus()
    } else if (open) {
      setOpen(false)
      menuButton.current?.focus()
    }
  }}>
    <div className="header-inner shell">
      <Brand />
      <div className="header-actions">
        <a className="icon-button mobile-chat" aria-label="Chat on WhatsApp" href={whatsapp('Hi Soni Tech Touch, I’d like to make an enquiry.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} aria-hidden="true" /></a>
        <button ref={menuButton} className="icon-button menu-button" type="button" aria-expanded={open} aria-controls="main-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => open ? closeMenus() : setOpen(true)}>{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
      </div>
      <nav id="main-nav" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        {navigation.map(([name, href]) => href === '#services' ? <details className="nav-services" ref={servicesMenu} key={href}>
          <summary>{name} <ChevronDown size={14} aria-hidden="true" /></summary>
          <div className="nav-services-links">
            <a href={homeLink(href)} onClick={closeMenus}>All services</a>
            <a href={dataRecovery.path} aria-current={recoveryPage ? 'page' : undefined} onClick={closeMenus}>{dataRecovery.title}</a>
          </div>
        </details> : <a key={href} href={homeLink(href)} onClick={closeMenus}>{name}</a>)}
        <a href={homeLink('#booking')} className="button primary nav-book-mobile" onClick={() => { requestBooking(); closeMenus() }}>Book a Service</a>
      </nav>
      <a href={homeLink('#booking')} className="button primary nav-book-desktop" onClick={() => { requestBooking(); closeMenus() }}>Book a Service <ArrowUpRight size={15} aria-hidden="true" /></a>
    </div>
  </header>
}

function Hero() {
  return <section className="hero" id="top" aria-labelledby="hero-title">
    <picture className="hero-art">
      <source media="(max-width: 720px)" srcSet="/media/cobalt-workstation-mobile.webp" />
      <img src="/media/cobalt-workstation-960.webp" srcSet="/media/cobalt-workstation-960.webp 960w, /media/cobalt-workstation-1536.webp 1536w" sizes="100vw" width="1536" height="1024" alt="" fetchPriority="high" />
    </picture>
    <div className="hero-lines" aria-hidden="true" />
    <div className="shell hero-inner">
      <div className="hero-copy">
        <p className="eyebrow">Soni Tech Touch</p>
        <h1 id="hero-title">Technology Meets <em>Excellence.</em></h1>
        <p>Premium technology. Expert service. Exceptional experiences. Discover reliable technology solutions designed for your personal and business needs.</p>
        <div className="actions">
          <a className="button primary" href="#services">Explore Our Services <ArrowUpRight size={17} aria-hidden="true" /></a>
          <a className="button secondary" href="#contact">Contact Us</a>
        </div>
      </div>
      <a className="hero-scroll" href="#services"><ArrowDown size={16} aria-hidden="true" /> Explore STT</a>
    </div>
  </section>
}

function Services({ requestBooking }: { requestBooking: Request }) {
  return <section className="section services-section" id="services" aria-labelledby="services-title">
    <div className="shell">
      <header className="section-heading" data-reveal>
        <div><p className="eyebrow">Sales, repair &amp; support</p><h2 id="services-title">Technology services with <em>care.</em></h2></div>
        <p className="section-copy">Find the right computer, fix the one you have, or plan the IT your business needs.</p>
      </header>
      <div className="service-grid">
        {services.map(service => {
          const { title, description, icon: Icon } = service
          return <article className="service-card" key={title} data-reveal>
            <div className="card-icon"><Icon size={24} strokeWidth={1.55} aria-hidden="true" /></div>
            <h3>{title}</h3>
            <p>{description}</p>
            {'path' in service ? <a className="arrow-link service-link" href={service.path} aria-label={'Learn More about ' + title}>
              Learn More <ArrowUpRight size={15} aria-hidden="true" />
            </a> : <details className="service-detail">
              <summary aria-label={'Learn More about ' + title}>Learn More <ChevronDown size={16} aria-hidden="true" /></summary>
              <p>{service.detail}</p>
              <ArrowLink href="#booking" onClick={() => requestBooking(title)}>Request this service</ArrowLink>
            </details>}
          </article>
        })}
      </div>
    </div>
  </section>
}

function Products({ requestBooking }: { requestBooking: Request }) {
  return <section className="section products-section" id="products" aria-labelledby="products-title">
    <div className="shell">
      <header className="section-heading" data-reveal>
        <div><p className="eyebrow">Featured products</p><h2 id="products-title">Build your <em>setup.</em></h2></div>
        <p className="section-copy">Explore systems and components. Ask us for current options, compatibility and availability.</p>
      </header>
      <div className="product-grid">
        {products.map(product => <article className="product-card" key={product.title} data-reveal>
          <img src={'/media/champagne-' + product.image + '.webp'} alt="" loading="lazy" width="960" height="640" decoding="async" />
          <div>
            <h3>{product.title}</h3>
            <p>{product.caption}</p>
            <ArrowLink href={product.href} onClick={product.service ? () => requestBooking(product.service) : undefined}>{product.link}</ArrowLink>
          </div>
        </article>)}
      </div>
      <p className="fine-print">Product imagery is illustrative.</p>
    </div>
  </section>
}

function Business({ requestBooking }: { requestBooking: Request }) {
  return <section className="section business-section" id="it-solutions" aria-labelledby="business-title">
    <div className="shell business-panel" data-reveal>
      <div>
        <p className="eyebrow">Business IT solutions</p>
        <h2 id="business-title">Support for the way <em>your team works.</em></h2>
        <p className="section-copy">Tell us about your team, devices and day-to-day needs. We’ll discuss a support plan that fits your workspace.</p>
        <a className="button primary" href="#booking" onClick={() => requestBooking(services[6].title)}>Discuss Business IT <ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
      <ul className="business-list">{businessAreas.map((area, index) => {
        const Icon = [Monitor, Cable, ShieldCheck][index]
        return <li key={area}><Icon size={24} strokeWidth={1.5} aria-hidden="true" />{area}<Check size={16} aria-hidden="true" /></li>
      })}</ul>
    </div>
  </section>
}

function About() {
  return <>
    <section className="section about-section" id="about" aria-labelledby="about-title">
      <div className="shell about-layout">
        <div className="about-image" data-reveal><img src="/media/champagne-repair.webp" width="960" height="640" alt="Illustration of a technician working on laptop hardware" loading="lazy" decoding="async" /></div>
        <div data-reveal>
          <p className="eyebrow">Why choose Soni Tech Touch</p>
          <h2 id="about-title">Care in <em>every detail.</em></h2>
          <div className="reasons">
            {reasons.map(([Icon, title, description]) => <div key={title}><Icon size={22} strokeWidth={1.55} aria-hidden="true" /><div><h3>{title}</h3><p>{description}</p></div></div>)}
          </div>
        </div>
      </div>
    </section>
    <section className="section process-section" aria-labelledby="process-title">
      <div className="shell">
        <header className="section-heading" data-reveal><div><p className="eyebrow">Our service process</p><h2 id="process-title">Know what <em>comes next.</em></h2></div></header>
        <ol className="process-list">{process.map(([title, description]) => <li key={title} data-reveal><h3>{title}</h3><p>{description}</p></li>)}</ol>
      </div>
    </section>
    <section className="section trust-section" aria-labelledby="brands-title">
      <div className="shell trust-layout">
        <div data-reveal>
          <p className="eyebrow">Trusted technology brands</p>
          <h2 id="brands-title">The names behind <em>your hardware.</em></h2>
          <p className="section-copy">Ask us about compatibility, support or availability for the products you use.</p>
          <ul className="brand-list"><li>Intel</li><li>AMD</li><li>NVIDIA</li><li>Microsoft</li></ul>
        </div>
        <div className="feedback-panel" data-reveal>
          <MessageCircle size={25} strokeWidth={1.55} aria-hidden="true" />
          <h3>Customer testimonials</h3>
          <p>Have we helped with your setup or repair? Tell us about your experience.</p>
          <a className="button secondary" href={whatsapp('Hi Soni Tech Touch, I’d like to share feedback about my experience.')} target="_blank" rel="noopener noreferrer">Share your experience <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  </>
}

function Film() {
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  const player = useRef<HTMLVideoElement>(null)

  async function play() {
    const video = player.current
    if (!video) return
    setStarted(true)
    try { await video.play() } catch {
      // The browser's native play control remains available.
    }
    video.focus({ preventScroll: true })
  }

  return <section className="section film-section" id="video" aria-labelledby="film-title">
    <div className="shell film-layout">
      <div><p className="eyebrow">Brand film</p><h2 id="film-title">Technology in <em>motion.</em></h2><p className="section-copy">A 30-second look at Soni Tech Touch.</p></div>
      <div>
        <div className="film-player">
          <video ref={player} aria-label="Soni Tech Touch brand film" controls={started} tabIndex={started ? 0 : -1} playsInline preload="none" poster="/media/champagne-hero-960.webp" src="/media/soni-tech-touch-film.mp4" onError={() => setFailed(true)}>
            <track kind="captions" src="/media/film-en.vtt" srcLang="en" label="English" />
          </video>
          {!started && !failed && <button type="button" className="film-play" onClick={() => void play()}><span><Play size={22} fill="currentColor" aria-hidden="true" /></span>Watch the film</button>}
        </div>
        {failed && <p className="fine-print" role="status">The film couldn’t load. <a href="/media/soni-tech-touch-film.mp4">Open the video</a>.</p>}
      </div>
    </div>
  </section>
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
      <div><Brand /><p>Computer sales, repair and IT support.</p></div>
      <nav aria-label="Footer navigation">
        {navigation.slice(1).map(([name, href]) => <a href={homeLink(href)} key={href}>{name}</a>)}
        <a href={dataRecovery.path}>{dataRecovery.title}</a>
        <a href={homeLink('#faq')}>FAQs</a>
      </nav>
      <div className="footer-contact"><a href={telephone}>{phone}</a><a href={whatsapp('Hi Soni Tech Touch, I’d like to make an enquiry.')} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14} aria-hidden="true" /></a></div>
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
  const [requestId, setRequestId] = useState(0)

  function requestBooking(title?: string) {
    setMode('booking')
    if (title) setService(title)
    setRequestId(id => id + 1)
  }

  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        entry.target.animate([{ opacity: .72, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: 'ease-out' })
      }
    }, { threshold: .12 })
    document.querySelectorAll('[data-reveal]').forEach(element => {
      if (element.getBoundingClientRect().top >= innerHeight) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [])

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header requestBooking={requestBooking} />
    <main id="main" tabIndex={-1}>
      {recoveryPage ? <RecoveryDetails /> : <>
        <Hero />
        <Services requestBooking={requestBooking} />
        <Products requestBooking={requestBooking} />
        <Showcase />
        <Business requestBooking={requestBooking} />
        <About />
        <Film />
        <FAQ />
      </>}
      {!recoveryPage && <Booking requestId={requestId} mode={mode} service={service} onMode={setMode} onService={setService} />}
    </main>
    <Footer />
  </>
}
