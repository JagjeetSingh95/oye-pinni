import { Pause, Play } from 'lucide-react'
import { shop } from './config'
import { Instagram } from './icons'
import { useEffect, useRef, useState } from 'react'

/** Clips in /public/film, in playing order. Made by tools/make_film.sh. */
const CLIPS = [
  { file: 'ghee', title: 'Pure desi ghee', text: 'Straight into the pan' },
  { file: 'nuts', title: 'Dry fruits', text: 'Crushed by hand' },
  { file: 'haldi', title: 'Kachi haldi', text: 'Raw turmeric, mixed in by hand' },
  { file: 'roast', title: 'Cooked at home', text: 'In our own kitchen' },
  { file: 'shape', title: 'Shaped by hand', text: 'One pinni at a time' },
  { file: 'pack', title: 'Packed for you', text: 'Boxed and ready to go' },
]

type Connection = { saveData?: boolean; effectiveType?: string }

/**
 * The kitchen film: six short clips that play one after another, forever.
 * Each clip is a small file of its own. The first one starts as soon as it arrives and the
 * rest load behind it. On a slow connection the current clip repeats until the next is ready,
 * so the film never freezes. Two <video> elements take turns, which hides the change.
 */
export function Film() {
  const box = useRef<HTMLDivElement>(null)
  const videos = [useRef<HTMLVideoElement>(null), useRef<HTMLVideoElement>(null)]
  const urls = useRef<(string | undefined)[]>([])
  const front = useRef(0)
  const wanted = useRef(true) // false once the visitor presses pause
  const [clip, setClip] = useState(0)
  const [layer, setLayer] = useState(-1) // -1: still showing the poster
  const [playing, setPlaying] = useState(false)

  const play = () => {
    const v = videos[front.current].current
    if (!v?.src) return
    v.play().then(() => {
      setLayer(front.current)
      setPlaying(true)
    }, () => setPlaying(false)) // autoplay blocked, for example in low power mode
  }

  // Fetch the clips one by one, without competing with the page itself.
  useEffect(() => {
    const stop = new AbortController()
    const net = (navigator as Navigator & { connection?: Connection }).connection
    let size = 's'

    const load = async () => {
      for (let i = 0; i < CLIPS.length; ) {
        try {
          const start = performance.now()
          const res = await fetch(`./film/${CLIPS[i].file}-${size}.mp4`, { signal: stop.signal })
          if (!res.ok) throw new Error(String(res.status))
          const blob = await res.blob()
          urls.current[i] = URL.createObjectURL(new Blob([blob], { type: 'video/mp4' }))
          // Sharper clips only when the last one arrived quickly.
          const kbps = (blob.size * 8) / Math.max(performance.now() - start, 1)
          size = kbps > 2500 && !net?.saveData ? 'l' : 's'
          if (i === 0) {
            const v = videos[0].current
            if (!v) return
            v.src = urls.current[0]!
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) wanted.current = false
            else play()
          }
          i++
        } catch {
          if (stop.signal.aborted) return
          size = 's'
          await new Promise((r) => setTimeout(r, 4000)) // connection dropped: try again
          if (stop.signal.aborted) return
        }
      }
    }
    const begin = () => void load()
    if (document.readyState === 'complete') begin()
    else addEventListener('load', begin, { once: true })

    return () => {
      stop.abort()
      removeEventListener('load', begin)
      urls.current.forEach((u) => u && URL.revokeObjectURL(u))
      urls.current = []
    }
  }, [])

  // Rest while off screen, to save battery.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && wanted.current) play()
      else if (!e.isIntersecting) videos[front.current].current?.pause()
    })
    if (box.current) seen.observe(box.current)
    return () => seen.disconnect()
  }, [])

  const show = (next: number) => {
    const url = urls.current[next]
    const other = 1 - front.current
    const v = videos[other].current
    if (!url || !v) return play() // not here yet: repeat this one
    v.src = url
    v.play().then(() => {
      videos[front.current].current?.pause()
      front.current = other
      setLayer(other)
      setClip(next)
      setPlaying(true)
    }, () => setPlaying(false))
  }

  const toggle = () => {
    wanted.current = !playing
    if (playing) {
      videos[front.current].current?.pause()
      setPlaying(false)
    } else play()
  }

  return (
    <section className="film" id="kitchen">
      <div className="film-box" ref={box}>
        <img src="./film/poster.webp" alt="Desi ghee being poured into a pan" width="480" height="592" />
        {videos.map((ref, i) => (
          <video
            key={i}
            ref={ref}
            className={layer === i ? 'on' : ''}
            muted
            playsInline
            aria-hidden="true"
            onEnded={() => front.current === i && show((clip + 1) % CLIPS.length)}
          />
        ))}
        <div className="film-bars" aria-hidden="true">
          {CLIPS.map((c, i) => <i key={c.file} className={i <= clip ? 'on' : ''} />)}
        </div>
        <p className="film-now" aria-hidden="true"><b>{CLIPS[clip].title}</b>{CLIPS[clip].text}</p>
        <button className="film-btn" aria-label={playing ? 'Pause video' : 'Play video'} onClick={toggle}>
          {playing ? <Pause /> : <Play />}
        </button>
      </div>
      <div className="film-text">
        <h2>See how we make them</h2>
        <p>Filmed in our own kitchen, while making a real batch.</p>
        <ol>
          {CLIPS.map((c, i) => (
            <li key={c.file} className={i === clip ? 'on' : ''}><b>{c.title}</b>{c.text}</li>
          ))}
        </ol>
      </div>
      <a className="film-more" href={`https://www.instagram.com/${shop.instagram}/`} target="_blank" rel="noreferrer">
        <Instagram />See more on Instagram
      </a>
    </section>
  )
}
