import { Photo } from './Photo'

export function Gallery({ photos, alt }: { photos: string[]; alt: string }) {
  if (!photos.length) return <div className="gallery"><div /></div>
  const shown = [...photos]
  while (shown.length < 5) shown.push(photos[shown.length % photos.length])
  return (
    <div className="gallery">
      {shown.slice(0, 5).map((p, i) => (
        <div key={i}><Photo src={p} alt={alt} /></div>
      ))}
    </div>
  )
}
