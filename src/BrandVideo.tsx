import { useState } from 'react'

const youtubeId = (url: string) =>
  url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/)?.[1]

/** Shows the photo until play is pressed, so the video never slows the page down. */
export function BrandVideo({ src, poster }: { src: string; poster: string }) {
  const [playing, setPlaying] = useState(false)
  const yt = youtubeId(src)

  return (
    <div className="video">
      {!playing && <img src={poster} alt="Nani's hand passing a pinni into a younger hand" width="705" height="989" loading="lazy" />}
      {src && !playing && (
        <button className="play" onClick={() => setPlaying(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
          Watch our film
        </button>
      )}
      {playing && yt && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`}
          title="Oye Pinni brand film"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      )}
      {playing && !yt && <video src={src} controls autoPlay playsInline />}
    </div>
  )
}
