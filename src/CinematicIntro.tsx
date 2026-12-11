import { useEffect, useRef, useState } from 'react'
import { Pause, Play, SkipForward, Volume2, VolumeX } from 'lucide-react'

const duration = 30
const chapters = [
  { start: 0, title: 'Power meets possibility' },
  { start: 3, title: 'Discover performance' },
  { start: 7, title: 'Built for your needs' },
  { start: 11, title: 'Precision in every detail' },
  { start: 16, title: 'Expert sales & service' },
  { start: 21, title: 'Work. Learn. Play.' },
  { start: 25, title: 'Soni Tech Touch' },
]

type Props = {
  exiting: boolean
  onPrepare: () => void
  onExit: (skipped: boolean) => void
}

export default function CinematicIntro({ exiting, onPrepare, onExit }: Props) {
  const player = useRef<HTMLVideoElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLProgressElement>(null)
  const prepared = useRef(false)
  const started = useRef(false)
  const pauseChoice = useRef(false)
  const [chapter, setChapter] = useState(0)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(true)
  const [source] = useState(() => matchMedia('(max-width: 800px)').matches
    ? '/media/homepage-intro-mobile.mp4'
    : '/media/homepage-intro-desktop.mp4')

  useEffect(() => {
    const video = player.current!
    video.muted = true
    let visible = true
    let active = true
    let autoplayRejected = false

    function sync() {
      if (!visible || document.hidden) video.pause()
      else if (!pauseChoice.current && !autoplayRejected) {
        void video.play().catch((error: unknown) => {
          if (active && error instanceof DOMException && error.name === 'NotAllowedError') {
            autoplayRejected = true
            setPaused(true)
          }
        })
      }
    }

    sync()
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => { visible = Boolean(entry?.isIntersecting); sync() }, { threshold: 0 })
      : undefined
    if (root.current) observer?.observe(root.current)
    document.addEventListener('visibilitychange', sync)
    const fallback = window.setTimeout(() => {
      if (!started.current && !autoplayRejected) onExit(false)
    }, 9000)

    return () => {
      active = false
      window.clearTimeout(fallback)
      observer?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      video.pause()
    }
  }, [onExit])

  useEffect(() => {
    if (exiting) player.current?.pause()
  }, [exiting])

  function updateTime() {
    const time = player.current?.currentTime ?? 0
    if (progress.current) progress.current.value = time
    const index = chapters.reduce((current, next, position) => time >= next.start ? position : current, 0)
    setChapter(index)
    if (time >= 25 && !prepared.current) {
      prepared.current = true
      onPrepare()
    }
  }

  function togglePlayback() {
    const video = player.current!
    pauseChoice.current = !video.paused
    if (pauseChoice.current) video.pause()
    else void video.play().catch(() => setPaused(true))
  }

  function toggleSound() {
    const video = player.current!
    video.muted = !video.muted
    setMuted(video.muted)
  }

  const brandReveal = chapter === chapters.length - 1

  return <div ref={root} className={'cinematic-intro' + (exiting ? ' is-exiting' : '')} inert={exiting}>
    <video
      ref={player}
      className="intro-video"
      src={source}
      muted={muted}
      playsInline
      preload="auto"
      aria-hidden="true"
      onTimeUpdate={updateTime}
      onPlaying={() => { started.current = true; setPaused(false) }}
      onPause={() => setPaused(true)}
      onEnded={() => onExit(false)}
      onError={() => onExit(false)}
    />
    <div className={'intro-copy' + (brandReveal ? ' intro-brand' : '')} key={chapter}>
      {brandReveal && <img src="/media/logo-icon.webp" alt="" width="68" height="68" />}
      <p id="intro-heading">{chapters[chapter].title}</p>
      {brandReveal && <>
        <strong>Power. Precision. Performance.</strong>
        <span>Your technology. Our expertise.</span>
        <span>sonitechtouch.in</span>
      </>}
    </div>
    <div className="intro-controls shell" aria-label="Introduction controls">
      <progress ref={progress} className="intro-progress" max={duration} value={0} aria-label="Introduction progress" />
      <button type="button" className="intro-control" aria-label={paused ? 'Play intro' : 'Pause intro'} onClick={togglePlayback}>
        {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
      </button>
      <button type="button" className="intro-control" aria-label={muted ? 'Unmute intro' : 'Mute intro'} onClick={toggleSound}>
        {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
      </button>
      <button type="button" className="intro-skip" onClick={() => onExit(true)}>
        Skip Intro <SkipForward size={16} aria-hidden="true" />
      </button>
    </div>
  </div>
}
