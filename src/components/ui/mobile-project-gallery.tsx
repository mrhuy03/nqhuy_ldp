import { useRef, useState } from "react"
import { mobileImage } from "./landing-content"

const photos = [
  { file: "project-01.jpg", alt: "Hệ thống điện mặt trời trên mái công trình, nhìn từ trên cao" },
  { file: "project-02.jpg", alt: "Cụm thiết bị điện mặt trời và pin lưu trữ lắp trên tường" },
  { file: "project-03.jpg", alt: "Hệ thống điện mặt trời trên mái nhà xưởng" },
  { file: "project-04.jpg", alt: "Dãy thiết bị điện bên trong tủ" },
  { file: "project-05.jpg", alt: "Thiết bị điện và hệ thống lưu trữ lắp trên tường" },
  { file: "project-06.jpg", alt: "Dãy tủ thiết bị ngoài trời" },
  { file: "project-07.jpg", alt: "Dãy tấm pin mặt trời lắp trên khu đất" },
  { file: "project-08.jpg", alt: "Cụm thiết bị điện và lưu trữ bên trong nhà" },
]

export default function MobileProjectGallery() {
  const trackRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)

  const goTo = (index: number) => {
    const track = trackRef.current
    const slide = track?.children[index] as HTMLElement | undefined
    if (!track || !slide) return
    track.scrollTo({
      left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  return (
    <div className="gf-project-gallery" role="group" aria-label="Ảnh dự án">
      <ul
        ref={trackRef}
        id="gf-project-photos"
        className="gf-project-photos"
        aria-label="Vuốt ngang để chuyển ảnh dự án"
        tabIndex={0}
        onScroll={({ currentTarget: track }) => {
          const [first, second] = Array.from(track.children) as HTMLElement[]
          const step = second.offsetLeft - first.offsetLeft
          if (step > 0) setActive(Math.min(photos.length - 1, Math.max(0, Math.round(track.scrollLeft / step))))
        }}
      >
        {photos.map(({ file, alt }, index) => (
          <li key={file} data-position={index === active ? "center" : index < active ? "left" : "right"}>
            <img src={mobileImage(file)} alt={alt} width={560} height={420} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
      <div className="gf-project-gallery-controls">
        <button type="button" aria-label="Ảnh trước" aria-controls="gf-project-photos" disabled={active === 0} onClick={() => goTo(active - 1)}>
          <span aria-hidden="true">←</span>
        </button>
        <output aria-label="Vị trí ảnh">{active + 1} / {photos.length}</output>
        <button type="button" aria-label="Ảnh tiếp theo" aria-controls="gf-project-photos" disabled={active === photos.length - 1} onClick={() => goTo(active + 1)}>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}
