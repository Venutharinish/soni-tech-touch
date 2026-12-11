import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

const portraitQuery = '(max-width: 800px)'

function playVideo(video: HTMLVideoElement) {
  if (!video.hasAttribute('src') || video.error) {
    video.src = matchMedia(portraitQuery).matches
      ? '/media/hero-loop-mobile.mp4'
      : '/media/hero-loop-desktop.mp4'
  }
  video.muted = true
  // An autoplay policy may require the viewer to use the play button.
  void video.play().catch(() => {})
}

export default function HeroBackdrop({ enabled = true }: { enabled?: boolean }) {
  const scene = useRef<HTMLDivElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const playbackChoice = useRef<'auto' | 'play' | 'pause'>('auto')
  const [playing, setPlaying] = useState(false)
  const [hasFrame, setHasFrame] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const player = video.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    let visible = true
    let ready = false
    let active = true
    let playbackTimer: number | undefined

    function syncPlayback() {
      const choice = playbackChoice.current
      if (!visible || document.hidden || choice === 'pause' || (choice === 'auto' && reduced.matches)) {
        player.pause()
      } else if (choice === 'play' || (ready && !connection?.saveData)) {
        playVideo(player)
      }
    }

    function posterReady() {
      if (!active || playbackTimer !== undefined) return
      playbackTimer = window.setTimeout(() => {
        ready = true
        syncPlayback()
      }, 240)
    }

    const fallbackTimer = window.setTimeout(posterReady, 1600)
    if (poster.current?.decode) void poster.current.decode().then(posterReady, posterReady)
    else posterReady()

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting)
        syncPlayback()
      }, { threshold: 0.12 })
      : undefined
    if (scene.current) observer?.observe(scene.current)
    reduced.addEventListener('change', syncPlayback)
    document.addEventListener('visibilitychange', syncPlayback)

    return () => {
      active = false
      window.clearTimeout(fallbackTimer)
      window.clearTimeout(playbackTimer)
      observer?.disconnect()
      reduced.removeEventListener('change', syncPlayback)
      document.removeEventListener('visibilitychange', syncPlayback)
      player.pause()
    }
  }, [enabled])

  function togglePlayback() {
    const player = video.current!
    if (player.paused) {
      playbackChoice.current = 'play'
      playVideo(player)
    } else {
      playbackChoice.current = 'pause'
      player.pause()
    }
  }

  return <>
    <div className="hero-scene" ref={scene} aria-hidden="true">
      <div className="hero-parallax">
        <picture>
          <source media={portraitQuery} srcSet="/media/hero-portrait-480.webp 480w, /media/hero-portrait-768.webp 768w" sizes="100vw" />
          <img ref={poster} className="hero-image" src="/media/hero-cinema-1024.webp" srcSet="/media/hero-cinema-640.webp 640w, /media/hero-cinema-1024.webp 1024w, /media/hero-cinema-1440.webp 1440w" sizes="100vw" width="1440" height="810" alt="" fetchPriority="high" />
        </picture>
        <video
          ref={video}
          className={'hero-video' + (hasFrame ? ' has-frame' : '')}
          muted
          playsInline
          loop
          preload="none"
          onPlaying={() => { setHasFrame(true); setPlaying(true) }}
          onPause={() => setPlaying(false)}
          onError={() => { setPlaying(false); setHasFrame(false) }}
        />
      </div>
    </div>
    {enabled && <button
      className="hero-video-toggle"
      type="button"
      onClick={togglePlayback}
      aria-label={playing ? 'Pause background video' : 'Play background video'}
      title={playing ? 'Pause background video' : 'Play background video'}
    >{playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}</button>}
  </>
}
