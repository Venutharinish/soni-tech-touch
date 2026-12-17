import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, ArrowUpRight, ClipboardList, LifeBuoy, MessageCircle, Play, ShieldCheck, Star } from 'lucide-react'
import { coreMint, dataRecovery, whatsapp } from './siteContent'

gsap.registerPlugin(ScrollTrigger)

const picture = (name: string, sizes: string) => ({
  src: `/media/st-${name}-960.webp`, srcSet: `/media/st-${name}-480.webp 480w, /media/st-${name}-960.webp 960w`,
  sizes, width: 960, height: 640, loading: 'lazy' as const, decoding: 'async' as const,
})

function Enquire({ about, label = 'Enquire on WhatsApp', className = 'arrow-link' }: { about: string; label?: string; className?: string }) {
  return <a className={className} href={whatsapp(`Hi Soni Tech Touch, I’d like to enquire about ${about}.`)} target="_blank" rel="noopener noreferrer" aria-label={`${label}: ${about}`}>{label} <ArrowUpRight size={15} aria-hidden="true" /></a>
}

const cards = [
  ['Laptops', 'High-performance computing for work, study and creation.', 'laptop', '#laptops'],
  ['Desktops', 'Powerful and upgrade-ready computing systems.', 'desktop', '#desktops'],
  ['Upgrades', 'Explore memory, storage and performance upgrades.', 'inside', '#upgrades'],
  ['Service & Repair', 'Computer and laptop servicing and support.', 'repair', '#services'],
] as const

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 9}deg`)
  el.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 9}deg`)
}
const untilt = (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }

export function Products() {
  const reduced = useReducedMotion()
  return <LazyMotion features={domAnimation}><section className="section" id="products" aria-labelledby="products-title">
    <div className="shell">
      <header className="section-heading"><div><p className="eyebrow">Our products</p><h2 id="products-title">Technology for <em>every need.</em></h2></div>
        <p className="section-copy">Ask us for current options, compatibility and availability.</p></header>
      <div className="card-grid">{cards.map(([title, text, image, href], i) => <m.div key={title}
        initial={false} whileInView={reduced ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .55, delay: i * .08 }}>
        <a className="product-card" href={href} onPointerMove={tilt} onPointerLeave={untilt}>
          <span className="card-image"><img {...picture(image, '(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 25vw')} alt="" /></span>
          <span className="card-body"><h3>{title}</h3><span>{text}</span><i><ArrowRight size={17} aria-hidden="true" /></i></span>
        </a>
      </m.div>)}</div>
      <p className="fine-print">Product imagery is illustrative, not current stock.</p>
    </div>
  </section></LazyMotion>
}

// [problem, service, what we do, what to send us, marker x %, marker y %]
const fixes = [
  ['Slow to start or load', 'SSD upgrade', 'We check your current drive and discuss a faster solid-state drive that fits your model.', 'your laptop model and how old it is', 19, 63],
  ['Freezes with many apps open', 'Memory (RAM) upgrade', 'We check how much memory your laptop has and whether it can take more.', 'your model and the apps you use', 66, 61],
  ['Battery drains quickly', 'Battery check', 'We check the battery and charging, then discuss replacement if it is needed.', 'your model and how long a charge lasts', 48, 72],
  ['Hot or noisy', 'Cooling service', 'We look at the fan and airflow, clean out dust and check for faults.', 'your model and when it gets hot', 27, 50],
  ['Will not switch on', 'Fault diagnosis', 'We trace the fault first, then tell you the work and cost before going ahead.', 'your model and what happened before it stopped', 48, 53],
] as const

export function Inside() {
  const [active, setActive] = useState(0)
  const [, service, , , x, y] = fixes[active]
  return <section className="section inside-section" id="inside" aria-labelledby="inside-title">
    <div className="shell">
      <header className="section-heading"><div><p className="eyebrow">Repairs &amp; upgrades</p><h2 id="inside-title">Laptop trouble? <em>Start here.</em></h2></div>
        <p className="section-copy">Choose what you are seeing. We will show you how we can help.</p></header>
      <div className="inside-layout">
        <div className="inside-visual">
          <img {...picture('repair', '(max-width: 900px) 100vw, 55vw')} alt="Illustration of a technician repairing an open laptop" style={{ transformOrigin: `${x}% ${y}%` }} />
          <span className="inside-marker" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true" />
          <span className="inside-tag">{service}</span>
        </div>
        <ul className="fix-list">{fixes.map(([problem, name, text, send], i) => <li key={problem} className={i === active ? 'is-active' : undefined}>
          <button type="button" aria-expanded={i === active} onClick={() => setActive(i)}><h3>{problem}</h3><span>{name}</span></button>
          {i === active && <div className="fix-detail"><p>{text}</p><p><b>Send us:</b> {send}.</p>
            <a className="button primary" href={whatsapp(`Hi Soni Tech Touch, my laptop problem: ${problem}. I’d like to ask about ${name}.`)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>}
        </li>)}</ul>
      </div>
    </div>
  </section>
}

// [name, text, image, zoom, origin x %, origin y %]
const hardware = [
  ['Graphics card', 'For games, design and video work. Tell us your software and we will suggest a suitable class.', 'desktop', 2, 40, 55],
  ['Processor', 'The part that sets the pace for everyday and demanding workloads alike.', 'desktop', 2.3, 42, 34],
  ['Memory', 'Enough RAM keeps many apps and large files responsive.', 'inside', 1.9, 66, 32],
  ['Storage', 'Solid-state drives shorten start-up and load times compared with hard disks.', 'inside', 2.2, 52, 68],
] as const

export function Desktop() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    const triggers = gsap.utils.toArray<HTMLElement>('.hardware li', root.current).map((li, i) =>
      ScrollTrigger.create({ trigger: li, start: 'top 62%', end: 'bottom 62%', onToggle: s => { if (s.isActive) setActive(i) } }))
    return () => triggers.forEach(t => t.kill())
  }, [])
  const [, , image, zoom, x, y] = hardware[active]
  return <section className="section desktop-section" id="desktops" ref={root} aria-labelledby="desktop-title">
    <div className="shell desktop-layout">
      <div className="desktop-visual" aria-hidden="true">
        {['desktop', 'inside'].map(name => <img key={name} {...picture(name, '(max-width: 900px) 100vw, 55vw')} alt=""
          style={{ opacity: image === name ? 1 : 0, transform: image === name ? `scale(${zoom})` : 'scale(1)', transformOrigin: `${x}% ${y}%` }} />)}
        <span className="rgb-sweep" />
      </div>
      <div>
        <p className="eyebrow">Desktop computers</p>
        <h2 id="desktop-title">Built around <em>your workload.</em></h2>
        <ol className="hardware" id="upgrades">{hardware.map(([name, text], i) => <li key={name} className={i === active ? 'is-active' : undefined}>
          <button type="button" onClick={() => setActive(i)} aria-pressed={i === active}><h3>{name}</h3><p>{text}</p></button>
        </li>)}</ol>
        <Enquire about="a desktop computer" label="Enquire about a desktop" className="button primary magnetic" />
      </div>
    </div>
  </section>
}

const serviceCards = [
  ['Laptop servicing', 'Slow performance, heating, battery, screen or keyboard trouble.', 'laptop-service', 'laptop-sales-service'],
  ['Desktop servicing', 'Power, noise, temperature and stability checks.', 'desktop-service', 'desktop-sales-service'],
  ['Hardware troubleshooting', 'We trace the fault first, then discuss the fix.', 'hardware-diagnostics', 'hardware-troubleshooting'],
  ['SSD & RAM upgrades', 'Compatible storage and memory for your model.', 'ssd-ram', 'ssd-ram-upgrades'],
  ['Software support', 'Operating systems, drivers, applications and setup.', 'software-support-v2', 'software-support'],
  ['Annual Maintenance & IT Support', 'Planned computer maintenance and ongoing IT support for homes and businesses.', 'amc', 'annual-maintenance-it-support'],
  ['Chip-Level Service', 'Hardware fault diagnosis and board-level repair assessment.', 'chip-level', 'chip-level-service'],
  ['Custom & Gaming PCs', 'Build a PC around your budget, software and workload.', 'gaming-pc', 'custom-gaming-pcs'],
  ['CCTV Installation', 'Discuss surveillance requirements for homes and businesses.', 'cctv', 'cctv-installation'],
  ['Networking & NAS', 'Local networks, shared storage and business connectivity.', 'networking-nas', 'networking-nas'],
] as const

export function Services() {
  return <section className="section services-section" id="services" aria-labelledby="services-title">
    <div className="shell">
      <header className="section-heading"><div><p className="eyebrow">Service &amp; repair</p><h2 id="services-title">One place for <em>all your IT needs.</em></h2></div>
        <p className="section-copy">Tell us the model and what is happening. We discuss the work, timing and cost before we begin.</p></header>
      <div className="service-grid">{serviceCards.map(([title, text, image, slug]) => <article className="service-card" key={title}>
        <img {...picture(image, '(max-width: 700px) 100vw, 33vw')} alt="" />
        <div><h3><a href={`/services/${slug}/`}>{title}</a></h3><p>{text}</p><div className="service-card-links"><Enquire about={title} label="Enquire" /><a className="arrow-link" href={`/services/${slug}/`} aria-label={`Details about ${title}`}>Details <ArrowRight size={15} aria-hidden="true" /></a></div></div>
      </article>)}</div>
      <a className="recovery-link" href={dataRecovery.path}><dataRecovery.icon size={24} aria-hidden="true" /><span><b>{dataRecovery.title}</b>Lost files or no backup plan? Start here.</span><ArrowRight size={18} aria-hidden="true" /></a>
    </div>
  </section>
}

const reasons = [
  [Star, 'Clear recommendations', 'We explain the options so you can choose what makes sense for you.'],
  [ShieldCheck, 'Diagnosis first', 'We start with your device and the problem you are seeing.'],
  [ClipboardList, 'Agreed before we start', 'You hear the work, timing and cost before anything begins.'],
  [LifeBuoy, 'Help after purchase', 'Ask about setup, upgrades or ongoing support.'],
] as const

export function Why() {
  return <section className="section" id="about" aria-labelledby="about-title">
    <div className="shell">
      <header className="section-heading"><div><p className="eyebrow">About us</p><h2 id="about-title">Why choose <em>Soni Tech Touch?</em></h2></div>
        <p className="section-copy">Serving individuals, students, professionals and businesses in Salem since 2022. Technology advice tailored to the way you work.</p></header>
      <ul className="reason-grid">{reasons.map(([Icon, title, text]) => <li key={title}><Icon size={28} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></li>)}</ul>
    </div>
  </section>
}

export function CoreMint() {
  return <section className="section coremint-section" id="coremint" aria-labelledby="coremint-title"><div className="shell coremint-panel">
    <div><p className="eyebrow">Our digital solutions venture</p><h2 id="coremint-title">CoreMint <em>Technologies</em></h2><p className="coremint-powered">Powered by Soni Tech Touch</p><h3>Complete Digital Solution.</h3></div>
    <div><p className="section-copy">Build your business with the right digital tools.</p><ul className="coremint-list"><li><a href="/services/website-development/">Website development</a> &amp; <a href="/services/ecommerce-development/">e-commerce development</a></li><li><a href="/services/billing-accounting-software/">Billing and accounting software</a></li><li>Custom business software</li><li>Business automation</li></ul><Enquire about={coreMint} label="Enquire About CoreMint Technologies" className="button primary" /><a className="arrow-link" href="/services/coremint-technologies/">Explore CoreMint Technologies <ArrowRight size={15} aria-hidden="true" /></a></div>
  </div></section>
}

export function Film() {
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  const player = useRef<HTMLVideoElement>(null)
  async function play() {
    setStarted(true)
    try { await player.current?.play() } catch { /* native controls remain */ }
    player.current?.focus({ preventScroll: true })
  }
  return <section className="section film-section" id="video" aria-labelledby="film-title">
    <div className="shell">
      <header className="section-heading"><div><p className="eyebrow">Our film</p><h2 id="film-title">Technology in <em>motion.</em></h2></div>
        <Enquire about="your products and services" className="button secondary" /></header>
      <div className="film-player">
        <video ref={player} aria-label="Soni Tech Touch promotional film" controls={started} tabIndex={started ? 0 : -1} playsInline preload="none" poster="/media/st-film-poster.webp" src="/media/soni-tech-touch-film.mp4" onError={() => setFailed(true)}>
          <track kind="captions" src="/media/film-en.vtt" srcLang="en" label="English" />
        </video>
        {!started && !failed && <button type="button" className="film-play" onClick={() => void play()}><span><Play size={26} fill="currentColor" aria-hidden="true" /></span>Watch the film</button>}
      </div>
      {failed && <p className="fine-print" role="status">The film couldn’t load. <a href="/media/soni-tech-touch-film.mp4">Open the video</a>.</p>}
    </div>
  </section>
}

export function FloatingChat() {
  return <a className="floating-chat" href={whatsapp('Hi Soni Tech Touch, I’d like to make an enquiry.')} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={24} aria-hidden="true" /></a>
}
