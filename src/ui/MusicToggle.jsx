import { useRef, useState, useCallback } from 'react'

// Ambient space music from mp3.
// Audio plays persistently once started — toggle controls gain (mute/unmute).
// Loops with: fade out near end → 2s silence → fade in from start.

const FADE_DURATION = 3
const SILENCE_GAP = 2
const VOLUME = 0.35

export default function MusicToggle() {
  const [muted, setMuted] = useState(true)
  const audioRef = useRef(null)
  const gainRef = useRef(null)
  const ctxRef = useRef(null)
  const mutedRef = useRef(true) // mirror for rAF/event callbacks
  const rafRef = useRef(null)

  // Lazy init on first click — avoids autoplay policy issues
  const ensureInit = useCallback(() => {
    if (ctxRef.current) return

    const audio = new Audio('/ambient-space.mp3')
    audio.loop = false
    audio.preload = 'auto'
    audioRef.current = audio

    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ctxRef.current = ctx
    const source = ctx.createMediaElementSource(audio)
    const gain = ctx.createGain()
    gain.gain.value = 0
    gainRef.current = gain
    source.connect(gain)
    gain.connect(ctx.destination)

    // Loop with silence gap
    audio.addEventListener('ended', () => {
      setTimeout(() => {
        audio.currentTime = 0
        audio.play().catch(() => {})
        if (!mutedRef.current) {
          const now = ctx.currentTime
          gain.gain.setValueAtTime(0, now)
          gain.gain.linearRampToValueAtTime(VOLUME, now + FADE_DURATION)
        }
      }, SILENCE_GAP * 1000)
    })

    // Per-frame: fade out near end of track
    function checkFade() {
      if (audio.duration && audio.currentTime > audio.duration - FADE_DURATION) {
        const remaining = audio.duration - audio.currentTime
        const fadeGain = Math.max(0, (remaining / FADE_DURATION) * VOLUME)
        if (!mutedRef.current) {
          gain.gain.setValueAtTime(fadeGain, ctx.currentTime)
        }
      }
      rafRef.current = requestAnimationFrame(checkFade)
    }
    rafRef.current = requestAnimationFrame(checkFade)

    audio.play().catch(() => {})
  }, [])

  const toggle = useCallback(() => {
    ensureInit()

    const ctx = ctxRef.current
    const gain = gainRef.current
    const audio = audioRef.current
    if (!ctx || !gain || !audio) return

    if (ctx.state === 'suspended') ctx.resume()
    if (audio.paused) audio.play().catch(() => {})

    if (muted) {
      // Unmute
      mutedRef.current = false
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(VOLUME, now + 1.5)
      setMuted(false)
    } else {
      // Mute
      mutedRef.current = true
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(gain.gain.value, now)
      gain.gain.linearRampToValueAtTime(0, now + 0.5)
      setMuted(true)
    }
  }, [muted, ensureInit])

  return (
    <button
      onClick={toggle}
      title={muted ? 'Play ambient music' : 'Mute music'}
      style={{
        position: 'absolute',
        top: 24,
        right: 24,
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: !muted ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)',
        border: `1px solid rgba(255,255,255,${!muted ? 0.25 : 0.1})`,
        color: !muted ? '#fff' : 'rgba(255,255,255,0.4)',
        cursor: 'pointer',
        fontSize: 14,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
        fontFamily: 'monospace',
      }}
    >
      {!muted ? '\u266B' : '\u266A'}
    </button>
  )
}
