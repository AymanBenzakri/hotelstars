import { useEffect, useState } from 'react'
import './LoadingScreen.css'

const PROGRESS_DURATION = 2450
const EXIT_DELAY = 2600
const FADE_DURATION = 400

const particles = [
  { x: 16, y: 27, delay: 0.2, size: 2 },
  { x: 23, y: 68, delay: 1.1, size: 3 },
  { x: 32, y: 18, delay: 0.8, size: 2 },
  { x: 39, y: 79, delay: 1.7, size: 2 },
  { x: 47, y: 24, delay: 1.3, size: 3 },
  { x: 54, y: 73, delay: 0.4, size: 2 },
  { x: 62, y: 16, delay: 1.9, size: 2 },
  { x: 69, y: 66, delay: 0.9, size: 3 },
  { x: 77, y: 30, delay: 1.5, size: 2 },
  { x: 84, y: 72, delay: 0.6, size: 2 },
  { x: 90, y: 40, delay: 1.2, size: 3 },
  { x: 11, y: 51, delay: 2.1, size: 2 },
]

function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const progressDuration = reducedMotion ? 500 : PROGRESS_DURATION
    const exitDelay = reducedMotion ? 550 : EXIT_DELAY
    const fadeDuration = reducedMotion ? 100 : FADE_DURATION
    const startedAt = Date.now()
    const progressTimer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt
      setProgress(Math.min(100, Math.floor((elapsed / progressDuration) * 100)))
    }, 25)
    const exitTimer = window.setTimeout(() => setLeaving(true), exitDelay)
    const completeTimer = window.setTimeout(onComplete, exitDelay + fadeDuration)

    return () => {
      window.clearInterval(progressTimer)
      window.clearTimeout(exitTimer)
      window.clearTimeout(completeTimer)
    }
  }, [onComplete])

  return (
    <div
      className={`loading-screen${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Chargement de HOTEL STAR, ${progress} pour cent`}
    >
      <div className="loading-particles" aria-hidden="true">
        {particles.map((particle, index) => (
          <span
            key={index}
            style={{
              '--particle-x': `${particle.x}%`,
              '--particle-y': `${particle.y}%`,
              '--particle-delay': `${particle.delay}s`,
              '--particle-size': `${particle.size}px`,
            }}
          />
        ))}
      </div>

      <div className="loading-center">
        <div className="loading-emblem">
          <svg className="loading-ring" viewBox="0 0 230 230" aria-hidden="true">
            <circle className="loading-ring-track" cx="115" cy="115" r="105" />
            <circle className="loading-ring-progress" cx="115" cy="115" r="105" />
          </svg>
          <div className="loading-wordmark">
            <span className="loading-star" aria-hidden="true">✦</span>
            <div className="loading-title"><span>HOTEL</span> <b>STAR</b></div>
            <div className="loading-location">MARRAKECH · MAROC</div>
          </div>
        </div>
        <p className="loading-tagline">L’EXCELLENCE DE L’HOSPITALITÉ</p>
      </div>

      <div className="loading-progress" aria-hidden="true">
        <div className="loading-progress-label">
          <span>PRÉPARATION DE VOTRE SÉJOUR</span>
          <span>{progress}%</span>
        </div>
        <div className="loading-progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}

export default LoadingScreen
