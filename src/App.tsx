import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, Cpu, HardDrive, Laptop, Menu, MemoryStick, MessageCircle, Monitor, Phone, Play, RotateCcw, Settings, Wrench, X } from 'lucide-react'
import CinematicIntro from './CinematicIntro'
import HeroBackdrop from './HeroBackdrop'
import Showcase from './Showcase'
import { observeNearViewport } from './observeNearViewport'

const FeatureDescription = lazy(() => import('./FeatureDescription'))
const startMotion = () => import('./motion').then(({ setupMotion }) => setupMotion())
const media = '/media/'
const enquiry = (topic = 'your products and services') => 'https://wa.me/917904106535?text=' + encodeURIComponent('Hi Soni Tech Touch! I would like to enquire about ' + topic + '.')

const categories = [
  { name: 'Laptops', copy: 'High-performance computing for work, study and creation.', image: 'laptop', link: '#laptops', Icon: Laptop },
  { name: 'Desktops', copy: 'Powerful and upgrade-ready computing systems.', image: 'desktop', link: '#desktops', Icon: Monitor },
  { name: 'Upgrades', copy: 'Explore memory, storage and performance upgrades.', image: 'inside', link: '#upgrades', Icon: MemoryStick },
  { name: 'Service & Repair', copy: 'Computer and laptop servicing and support.', image: 'repair', link: '#services', Icon: Wrench },
]
const services = [
  { name: 'Laptop servicing', copy: 'Diagnostics and practical support for your everyday laptop.', Icon: Laptop },
  { name: 'Desktop servicing', copy: 'Get help with startup, reliability and performance issues.', Icon: Monitor },
  { name: 'Hardware troubleshooting', copy: 'Identify problems with components, connections and peripherals.', Icon: Cpu },
  { name: 'SSD and RAM upgrades', copy: 'Find compatible storage and memory for your system.', Icon: MemoryStick, id: 'upgrades' },
  { name: 'Software support', copy: 'Get help with operating systems, drivers and software issues.', Icon: HardDrive },
  { name: 'Computer maintenance', copy: 'Keep your machine running with cleaning and preventive care.', Icon: Settings },
]
const desktopFeatures = [
  ['Graphics', 'Explore graphics options for creative work, gaming and everyday displays.', Cpu],
  ['Processor', 'Choose a processor that suits your applications and workload.', Settings],
  ['Memory', 'Find the capacity your applications and multitasking need.', MemoryStick],
  ['Storage', 'Explore SSD and storage options for your files and applications.', HardDrive],
] as const

function WhatsApp({ children = 'Enquire on WhatsApp', topic, outline = false, compact = false }: { children?: string; topic?: string; outline?: boolean; compact?: boolean }) {
  return <a className={'button ' + (outline ? 'outline' : 'primary')} aria-label={compact ? children : undefined} href={enquiry(topic)} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" />{!compact && children}</a>
}

function Brand({ onClick }: { onClick?: () => void }) {
  return <a className="brand" href="#top" onClick={onClick} aria-label="Soni Tech Touch home"><img src={media + 'logo-icon.webp'} alt="" width="36" height="36" /><span>SONI <b>TECH TOUCH</b></span></a>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [dropdown, setDropdown] = useState('')
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function outside(event: PointerEvent | globalThis.PointerEvent) {
      if (!header.current?.contains(event.target as Node)) { setDropdown(''); setOpen(false) }
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [])
  function close() { setOpen(false); setDropdown('') }
  return <header className="site-header" ref={header} onKeyDown={(event) => {
    if (event.key !== 'Escape') return
    if (dropdown) {
      header.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"].nav-trigger')?.focus()
      setDropdown('')
    } else if (open) { close(); toggle.current?.focus() }
  }}>
    <div className="header-inner">
      <Brand onClick={close} />
      <div className="header-mobile-actions">
        <WhatsApp compact>Chat on WhatsApp</WhatsApp>
        <button ref={toggle} className="menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-controls="main-nav" aria-expanded={open} onClick={() => open ? close() : setOpen(true)}>{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
      </div>
      <nav id="main-nav" aria-label="Main navigation" className={open ? 'nav open' : 'nav'}>
        {[
          { label: 'Products', links: [['All products', '#products'], ['Laptops', '#laptops'], ['Desktops', '#desktops'], ['Upgrades', '#upgrades']] },
          { label: 'Services', links: [['All services', '#services'], ['Laptop and desktop servicing', '#services'], ['SSD and RAM upgrades', '#upgrades']] },
        ].map(({ label, links }) => <div className="nav-group" key={label}>
          <button className="nav-trigger" aria-expanded={dropdown === label} aria-controls={label.toLowerCase() + '-menu'} onClick={() => setDropdown(dropdown === label ? '' : label)}>{label}<ChevronDown size={14} /></button>
          <div className="dropdown" id={label.toLowerCase() + '-menu'} hidden={dropdown !== label}>{links.map(([text, to]) => <a key={text} href={to} onClick={close}>{text}</a>)}</div>
        </div>)}
        <a href="#video" onClick={close}>Video</a><a href="#about" onClick={close}>About</a><a href="#contact" onClick={close}>Contact</a>

      </nav>
      <div className="header-cta"><WhatsApp /></div>
    </div>
  </header>
}

function canAutoplayIntro() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  let seen = false
  try { seen = sessionStorage.getItem('soni-intro-seen') === '1' } catch { /* Storage may be disabled. */ }
  return !seen && (!location.hash || location.hash === '#top') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches && !connection?.saveData
}

function Hero() {
  const [intro, setIntro] = useState<'playing' | 'leaving' | 'finished'>(() => canAutoplayIntro() ? 'playing' : 'finished')
  const [heroReady, setHeroReady] = useState(intro === 'finished')
  const skipFocus = useRef(false)
  const prepare = useCallback(() => setHeroReady(true), [])
  const exit = useCallback((skipped: boolean) => {
    if (skipped) skipFocus.current = true
    setHeroReady(true)
    setIntro('leaving')
  }, [])

  useEffect(() => {
    if (intro !== 'leaving') return
    const timer = window.setTimeout(() => setIntro('finished'), 380)
    return () => window.clearTimeout(timer)
  }, [intro])

  useEffect(() => {
    if (intro === 'finished' && skipFocus.current) {
      skipFocus.current = false
      document.getElementById('hero-heading')?.focus({ preventScroll: true })
    }
  }, [intro])

  function replay() {
    document.getElementById('top')?.scrollIntoView({ block: 'start' })
    setIntro('playing')
  }

  useEffect(() => {
    if (intro !== 'playing') return
    try { sessionStorage.setItem('soni-intro-seen', '1') } catch { /* Storage may be disabled. */ }
  }, [intro])

  const showingIntro = intro !== 'finished'

  return <section id="top" className={'hero' + (showingIntro ? ' has-intro' : '')} aria-labelledby={intro === 'playing' ? 'intro-heading' : 'hero-heading'}>
    {heroReady && <HeroBackdrop enabled={!showingIntro} />}
    <div className="hero-grid shell" inert={intro === 'playing'}>
      <div className="hero-copy">
        <p className="eyebrow hero-reveal"><span /> COMPUTER &amp; LAPTOP SALES AND SERVICE</p>
        <h1 id="hero-heading" tabIndex={-1}><span className="hero-reveal">Power.</span><span className="hero-reveal">Precision.</span><em className="hero-reveal">Performance.</em></h1>
        <p className="hero-description hero-reveal">Shop laptops and desktops, upgrade your setup, or get help repairing the computer you already own.</p>
        <div className="actions hero-reveal">
          <a className="button primary" href="#products">Explore Products <ArrowUpRight size={17} aria-hidden="true" /></a>
          <a className="button outline" href="#services">Explore Services <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="hero-bottom">
        <a href="#products" className="scroll-link"><ArrowDown size={15} aria-hidden="true" /> Browse categories</a>
        <span className="hero-line" />
        <button type="button" className="intro-replay" onClick={replay}><RotateCcw size={15} aria-hidden="true" /> Replay Intro</button>
      </div>
    </div>
    {showingIntro && <CinematicIntro exiting={intro === 'leaving'} onPrepare={prepare} onExit={exit} />}
  </section>
}

function CategoryCard({ category }: { category: typeof categories[number] }) {
  const { name, copy, image, link, Icon } = category
  const mobileWidth = image === 'laptop' || image === 'desktop' ? '44vw' : '89vw'
  function tilt(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--rx', ((box.top + box.height / 2 - event.clientY) / box.height * 6) + 'deg')
    event.currentTarget.style.setProperty('--ry', ((event.clientX - box.left - box.width / 2) / box.width * 8) + 'deg')
  }
  return <a className="category" href={link} onPointerMove={tilt} onPointerLeave={(event) => {
    event.currentTarget.style.removeProperty('--rx')
    event.currentTarget.style.removeProperty('--ry')
  }}>
    <img src={media + image + '-480.webp'} srcSet={media + image + '-480.webp 480w, ' + media + image + '-960.webp 960w'} sizes={'(max-width: 800px) ' + mobileWidth + ', 34vw'} width="960" height="640" alt="" loading="lazy" decoding="async" />
    <span className="category-icon"><Icon size={18} aria-hidden="true" /></span>
    <div className="category-body"><h3>{name}</h3><p>{copy}</p></div>
    <span className="card-arrow" aria-hidden="true"><ArrowUpRight size={19} /></span>
  </a>
}

function Desktop() {
  const [feature, setFeature] = useState(0)
  const [interacted, setInteracted] = useState(false)
  const featureText = desktopFeatures[feature][1]
  return <section id="desktops" className="section desktop-section">
    <div className="shell split">
      <div className="desktop-art glass" data-reveal><img src={media + 'desktop-960.webp'} srcSet="/media/desktop-480.webp 480w, /media/desktop-720.webp 720w, /media/desktop-960.webp 960w" sizes="(max-width: 800px) 89vw, 43vw" alt="Illustration of a violet-lit desktop computer" loading="lazy" /><span aria-hidden="true" /></div>
      <div data-reveal>
        <p className="eyebrow"><span /> DESKTOP COMPUTERS</p>
        <h2>A desktop built around <em>you.</em></h2>
        <p className="section-copy">Explore desktops and upgrade options for home, study, creative work and beyond.</p>
        <div className="features" role="group" aria-label="Desktop components">
          {desktopFeatures.map(([name, , Icon], index) => <button type="button" key={name} aria-pressed={feature === index} onClick={() => { setFeature(index); setInteracted(true) }}><Icon size={16} />{name}</button>)}
        </div>
        <div className="feature-description" aria-live="polite">{interacted ? <Suspense fallback={<p>{featureText}</p>}><FeatureDescription text={featureText} /></Suspense> : <p>{featureText}</p>}</div>
        <WhatsApp topic="desktop computers">Enquire about desktops</WhatsApp>
      </div>
    </div>
  </section>
}

function Services() {
  return <section id="services" className="section services-section">
    <div className="shell">
      <div className="service-intro split" data-reveal>
        <div><p className="eyebrow"><span /> SERVICE &amp; REPAIR</p><h2>Keep your tech<br /><em>running.</em></h2><p className="section-copy">From routine maintenance to hardware upgrades, find help for the technology you use every day.</p><WhatsApp topic="computer and laptop service" outline>Enquire about service</WhatsApp></div>
        <img className="service-image glass" src={media + 'repair-960.webp'} srcSet="/media/repair-480.webp 480w, /media/repair-720.webp 720w, /media/repair-960.webp 960w" sizes="(max-width: 800px) 89vw, 43vw" alt="Illustration of computer hardware servicing" loading="lazy" />
      </div>
      <div className="service-list">{services.map(({ name, copy, Icon, id }) => <article key={name} id={id} className="service-card glass" data-reveal>
        <Icon size={21} aria-hidden="true" />
        <div><h3>{name}</h3><p>{copy}</p>
          <a className="text-link" aria-label={'Enquire on WhatsApp about ' + name.toLowerCase()} href={enquiry(name.toLowerCase())} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </article>)}</div>
    </div>
  </section>
}

function Film() {
  const [failed, setFailed] = useState(false)
  const [started, setStarted] = useState(false)
  const player = useRef<HTMLVideoElement>(null)
  const film = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (film.current) return observeNearViewport(film.current, () => setNear(true))
  }, [])
  async function playFilm() {
    const video = player.current
    if (!video) return
    try {
      await video.play()
      video.focus({ preventScroll: true })
    } catch {
      setStarted(true)
      video.focus({ preventScroll: true })
    }
  }
  return <section id="video" className="section film-section" ref={film}><div className="shell">
    <div className="section-heading" data-reveal><div><p className="eyebrow"><span /> BRAND FILM</p><h2>Technology in <em>motion.</em></h2></div><p className="section-copy">See the hardware and services behind Soni Tech Touch.</p></div>
    <div className="film glass"><video ref={player} controls={started} tabIndex={started ? 0 : -1} onPlay={() => setStarted(true)} playsInline preload="none" poster={near ? media + 'hero-1024.webp' : undefined} aria-label="Soni Tech Touch brand film" onError={() => setFailed(true)} src={media + 'soni-tech-touch-film.mp4'}><track kind='captions' src='/media/film-en.vtt' srcLang='en' label='English' />{'Your browser does not support video playback.'}</video>
      {!started && !failed && <button type="button" className="film-play" onClick={playFilm}>
        <span><Play size={24} fill="currentColor" aria-hidden="true" /></span>
        Watch the film <small>30 seconds</small>
      </button>}
    </div>
    {failed && <p role="status">The player could not load the film. <a href={media + 'soni-tech-touch-film.mp4'}>Open the MP4</a>.</p>}
  </div></section>
}

export default function App() {
  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    target?.scrollIntoView()
  }, [])

  useEffect(() => {
    let active = true
    let started = false
    let cleanup: void | (() => void)
    const hero = document.querySelector('.hero')
    function start() {
      if (started || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      started = true
      removeListeners()
      startMotion().then((stop) => active ? cleanup = stop : stop()).catch(console.error)
    }
    function removeListeners() {
      window.removeEventListener('scroll', start)
      hero?.removeEventListener('pointermove', start)
    }
    window.addEventListener('scroll', start, { passive: true })
    hero?.addEventListener('pointermove', start, { passive: true })
    return () => { active = false; removeListeners(); cleanup?.() }
  }, [])
  return <>
    <a className="skip-link" href="#content">Skip to content</a>
    <Header />
    <main id="content">
      <Hero />
      <section id="products" className="section products"><div className="shell">
        <div className="section-heading" data-reveal><h2>Find your <em>tech.</em></h2><p className="section-copy">Shop computers, explore upgrades, or get your device repaired.</p></div>
        <div className="category-grid">{categories.map((category) => <CategoryCard key={category.name} category={category} />)}</div>
        <p className="media-note">Product visuals are illustrative. Ask us about current availability.</p>
      </div></section>
      <Showcase />
      <Desktop />
      <Services />
      <Film />
      <section id="about" className="section about"><div className="shell split">
        <div data-reveal><p className="eyebrow"><span /> ABOUT SONI TECH TOUCH</p><h2>Your technology.<br /><em>Our expertise.</em></h2></div>
        <p className="section-copy" data-reveal>Soni Tech Touch helps you choose, upgrade and maintain the computers you rely on for work, study and everyday life. Talk to us about a new system or get help with the one you already own.</p>
      </div></section>
      <section id="contact" className="section contact"><div className="shell contact-panel glass">
        <div><h2>Let&rsquo;s talk <em>tech.</em></h2><p className="section-copy">Ask about availability, upgrades, or a repair.</p></div>
        <div className="contact-actions"><WhatsApp>Chat on WhatsApp</WhatsApp><a className="button outline" href="tel:+917904106535"><Phone size={16} aria-hidden="true" /> +91 79041 06535</a></div>
      </div></section>
    </main>
    <footer className="footer"><div className="shell">
      <div className="footer-main"><Brand /><nav aria-label="Footer navigation"><a href="#products">Products</a><a href="#services">Services</a><a href="#video">Brand film</a><a href="#contact">Contact</a></nav></div>
      <div className="footer-meta"><p>&copy; {new Date().getFullYear()} Soni Tech Touch</p><a href="#top">Back to top <ArrowUpRight size={15} aria-hidden="true" /></a></div>
    </div></footer>
  </>
}
