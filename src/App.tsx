import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Heart, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
const Universe = lazy(() => import('./components/Universe').then((module) => ({ default: module.Universe })))
import { loveLetter, scenes, secretLetter } from './data/story'

type SceneVisual = (typeof scenes)[number]['visual'] | 'intro' | 'secret'

function AudioControls({ active }: { active: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(0.48)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !active) return
    audio.volume = 0
    audio.play().catch(() => setUnavailable(true))
  }, [active])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !active || audio.paused) return
    let frame = 0
    const start = performance.now()
    const from = audio.volume
    const fade = (now: number) => {
      const progress = Math.min((now - start) / 2600, 1)
      audio.volume = from + (volume - from) * progress
      if (progress < 1) frame = requestAnimationFrame(fade)
    }
    frame = requestAnimationFrame(fade)
    return () => cancelAnimationFrame(frame)
  }, [active, playing, volume])

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      setPlaying(false)
      return
    }
    audio.volume = 0
    try {
      await audio.play()
      setUnavailable(false)
      setPlaying(true)
    } catch {
      setUnavailable(true)
      setPlaying(false)
    }
  }

  return (
    <div className="audio-controls">
      <audio ref={audioRef} src={`${import.meta.env.BASE_URL}audio/eclipsis.mp3`} preload="none" loop onError={() => setUnavailable(true)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
      <button className="icon-button audio-toggle" type="button" onClick={toggle} aria-label={playing ? 'Pausar música' : 'Reproducir música'} title={playing ? 'Pausar música' : 'Reproducir música'}>
        {playing ? <Pause size={15} /> : <Play size={15} />}
      </button>
      <Volume2 className="volume-icon" size={15} aria-hidden="true" />
      <label className="sr-only" htmlFor="music-volume">Volumen de la música</label>
      <input id="music-volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="Volumen de la música" />
      {unavailable && <span className="audio-note" role="status"><VolumeX size={13} /> Añade eclipsis.mp3 a public/audio</span>}
    </div>
  )
}

function LetterDialog({ onClose, secret = false }: { onClose: () => void; secret?: boolean }) {
  const content = secret ? secretLetter : loveLetter
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])
  return (
    <div className="letter-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className={`letter-sheet ${secret ? 'secret-sheet' : ''}`} role="dialog" aria-modal="true" aria-labelledby="letter-title">
        <button className="icon-button letter-close" type="button" onClick={onClose} aria-label="Cerrar carta"><X size={18} /></button>
        <div className="letter-stamp"><Heart size={17} fill="currentColor" /></div>
        <p className="eyebrow">UNA CARTA DESDE MI UNIVERSO</p>
        <h2 id="letter-title">Para mi estrella favorita</h2>
        <div className="letter-copy" tabIndex={0}>{content}</div>
        <p className="letter-signoff">Con todo mi amor, siempre.</p>
      </section>
    </div>
  )
}

function SceneArtwork({ visual }: { visual: SceneVisual }) {
  if (visual === 'letter') return <div className="artwork-letter" aria-hidden="true"><div className="letter-orbit"><span className="letter-envelope"><i /></span></div><span className="orbit-dot" /></div>
  if (visual === 'finale') return <div className="artwork-finale" aria-hidden="true"><span className="final-star star-left" /><span className="final-star star-right" /><span className="heart-orbit" /></div>
  if (visual === 'secret') return <div className="artwork-secret" aria-hidden="true"><span className="portal-ring" /><span className="portal-star" /></div>
  return <div className={`artwork-orbit artwork-${visual}`} aria-hidden="true"><span className="planet planet-large" /><span className="planet planet-small" /><span className="planet-ring" /><span className="orbit-track" /></div>
}

export default function App() {
  const [started, setStarted] = useState(false)
  const [sceneIndex, setSceneIndex] = useState(0)
  const [letterOpen, setLetterOpen] = useState(false)
  const [secretOpen, setSecretOpen] = useState(false)
  const [secretFound, setSecretFound] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const activeScene = scenes[sceneIndex]
  const visual: SceneVisual = secretFound ? 'secret' : started ? activeScene.visual : 'intro'

  const goToScene = (next: number) => {
    if (transitioning) return
    setTransitioning(true)
    window.setTimeout(() => {
      setSceneIndex(Math.max(0, Math.min(scenes.length - 1, next)))
      setTransitioning(false)
    }, 380)
  }

  const begin = () => setStarted(true)
  const revealSecret = () => {
    setSecretFound(true)
    window.setTimeout(() => setSecretOpen(true), 900)
  }

  return (
    <main className={`experience scene-${visual} ${transitioning ? 'is-transitioning' : ''}`}>
      {started && <Suspense fallback={<div className="universe universe-loading" aria-hidden="true" />}><Universe scene={secretFound ? 6 : sceneIndex} pose={sceneIndex === 2 ? 'apart' : sceneIndex === 5 || secretFound ? 'together' : 'meet'} /></Suspense>}
      <div className="ambient-grain" aria-hidden="true" />
      {started && <header className="topbar">
        <div className="brand-mark"><span className="brand-star">✳</span><span>Y · ∞ · T</span></div>
        <div className="chapter-count">{String(sceneIndex + 2).padStart(2, '0')} <span>/</span> 07</div>
        <AudioControls active={started} />
      </header>}

      {!started && <section className="intro-screen" aria-labelledby="main-title">
        <p className="intro-overline"><span /> UNA HISTORIA ESCRITA ENTRE ESTRELLAS <span /></p>
        <div className="intro-star" aria-hidden="true"><span /></div>
        <p className="intro-preface">En un universo tan inmenso, entre millones de estrellas y mundos desconocidos, existe una historia que quiero contarte.</p>
        <p className="intro-subline">Una historia que comenzó con una casualidad y que hoy sigue teniendo un lugar enorme en mi corazón.</p>
        <h1 id="main-title">Entre infinitas galaxias,<br /><em>te volvería a elegir.</em></h1>
        <p className="dedication">PARA YONSU SELE CRUZ MAMANI</p>
        <button className="primary-action" type="button" onClick={begin}>Comenzar nuestro universo <ArrowRight size={16} /></button>
        <p className="intro-hint">UNA EXPERIENCIA PARA RECORRER SIN PRISA</p>
      </section>}

      {started && !secretFound && <>
        <div className="scene-caption" key={sceneIndex}>
          <p className="eyebrow"><span className="eyebrow-line" />{activeScene.eyebrow}</p>
          <SceneArtwork visual={activeScene.visual} />
          <h1 className="scene-title">{activeScene.title}</h1>
          <div className="story-copy">
            {activeScene.paragraphs.map((paragraph, index) => <p key={paragraph} className={`story-line line-${index}`}>{paragraph}</p>)}
          </div>
          {activeScene.visual === 'letter' && <button className="letter-action" type="button" onClick={() => setLetterOpen(true)}><span className="letter-action-icon"><Heart size={14} /></span>Abrir mi carta <ArrowRight size={15} /></button>}
          {activeScene.visual === 'finale' && <div className="birthday-note">FELIZ CUMPLEAÑOS, MI AMORSHITO <span>TE AMO, YONSU</span></div>}
        </div>
        <footer className="scene-footer">
          <div className="progress-track" aria-label={`Escena ${sceneIndex + 2} de 7`}>
            {scenes.map((scene, index) => <button type="button" key={scene.eyebrow} className={`progress-dot ${index === sceneIndex ? 'current' : ''} ${index < sceneIndex ? 'visited' : ''}`} onClick={() => goToScene(index)} aria-label={`Ir a escena ${index + 2}: ${scene.eyebrow}`} aria-current={index === sceneIndex ? 'step' : undefined} />)}
          </div>
          <p className="scene-marker">{activeScene.marker}</p>
          <div className="scene-navigation">
            <button className="nav-back" type="button" onClick={() => goToScene(sceneIndex - 1)} disabled={sceneIndex === 0} aria-label="Escena anterior"><ArrowLeft size={17} /></button>
            {sceneIndex < scenes.length - 1 ? <button className="nav-next" type="button" onClick={() => goToScene(sceneIndex + 1)}>{sceneIndex === 4 ? 'Continuar' : 'Seguir viajando'} <ArrowRight size={16} /></button> : <span className="end-note">Quédate un momento <Heart size={13} /></span>}
          </div>
        </footer>
        {sceneIndex === scenes.length - 1 && <button className="secret-star" type="button" onClick={revealSecret} aria-label="Descubrir una estrella secreta" title="Una estrella diferente"><span /><span className="secret-tooltip">Todavía hay una estrella más…</span></button>}
      </>}

      {secretFound && <section className="secret-scene">
        <p className="eyebrow"><span className="eyebrow-line" />UNA ÚLTIMA ESTRELLA</p>
        <SceneArtwork visual="secret" />
        <h1 className="scene-title">Hay algo más que quiero decirte…</h1>
        <p className="secret-intro">Un pequeño secreto que guardé para el final.</p>
        <button className="letter-action" type="button" onClick={() => setSecretOpen(true)}><span className="letter-action-icon"><Sparkles size={15} /></span>Leer mi último secreto <ArrowRight size={15} /></button>
        <p className="secret-footer">EN TODOS LOS UNIVERSOS, TE VOLVERÍA A ELEGIR</p>
      </section>}

      {letterOpen && <LetterDialog onClose={() => setLetterOpen(false)} />}
      {secretOpen && <LetterDialog secret onClose={() => setSecretOpen(false)} />}
      {!started && <div className="intro-sound-note"><Volume2 size={13} /> La música comienza cuando tú quieras</div>}
      <div className="screen-reader-only" aria-live="polite">{started && !secretFound ? `Escena ${sceneIndex + 2}: ${activeScene.eyebrow}` : secretFound ? 'Una última estrella' : ''}</div>
    </main>
  )
}
