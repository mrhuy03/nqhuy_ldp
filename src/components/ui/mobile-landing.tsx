import { useEffect, useRef, useState } from "react"
import BkeProfileSection from "./bke-profile-section"
import CapabilitiesSection from "./capabilities-section"
import ContactGallerySection from "./contact-gallery-section"
import MobileProjectGallery from "./mobile-project-gallery"
import { equipmentTitle, equipmentWarranty, mobileImage, projectServices, projectTitle, sloganQuote } from "./landing-content"

const destinations = [
  { id: "gf-top", label: "Trang chủ" },
  { id: "gf-slogan", label: "Cam kết" },
  { id: "gf-work", label: "Dự án" },
  { id: "capabilities-title", label: "Năng lực" },
  { id: "gf-contact", label: "Liên hệ" },
]

const introPhotos = [
  "project-01.jpg",
  "huy-04.jpg",
  "project-02.jpg",
  "huy-02-final.JPEG",
]

function NextSection({ href, children }: { href: string; children: string }) {
  return (
    <a className="gf-mobile-next" href={href}>
      {children} <span aria-hidden="true">↓</span>
    </a>
  )
}

export default function MobileLanding({ headline, playIntro }: { headline: string; playIntro: boolean }) {
  const pageRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState(destinations[0].id)

  useEffect(() => {
    const sections = Array.from(pageRef.current?.querySelectorAll<HTMLElement>("main > section[id]") ?? [])
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      const firstVisible = sections.find((section) => visible.has(section))
      if (firstVisible) {
        setActive(firstVisible.id === "gf-bke-solar" ? "capabilities-title" : firstVisible.id)
      }
    }, { rootMargin: "-64px 0px -55% 0px" })
    sections.forEach((section) => observer.observe(section))

    const initialSection = sections.find((section) => "#" + section.id === window.location.hash)
    if (window.scrollY === 0) initialSection?.scrollIntoView({ block: "start", behavior: "instant" })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const dismiss = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener("pointerdown", dismiss)
    return () => document.removeEventListener("pointerdown", dismiss)
  }, [menuOpen])

  return (
    <div ref={pageRef} className="gf-mobile">
      <nav
        ref={menuRef}
        className="gf-mobile-nav"
        aria-label="Điều hướng chính"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
        }}
        onKeyDown={(event) => {
          if (menuOpen && event.key === "Escape") {
            menuButton.current?.focus({ preventScroll: true })
            setMenuOpen(false)
          }
        }}
      >
        <a className="gf-mobile-home" href="#gf-top" aria-label="Trang chủ" onClick={() => setMenuOpen(false)}>
          <span className="gf-logo" aria-hidden="true">H<i /></span>
        </a>
        <button
          ref={menuButton}
          type="button"
          className="gf-menu-button"
          aria-controls="gf-mobile-links"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span>Mục lục</span>
          <span className="gf-menu-icon" aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
        <div id="gf-mobile-links" className="gf-mobile-links" hidden={!menuOpen}>
          {destinations.map(({ id, label }) => (
            <a key={id} href={"#" + id} aria-current={active === id ? "location" : undefined} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
        </div>
      </nav>

      <main>
        <section id="gf-top" tabIndex={-1} aria-labelledby="gf-mobile-headline" className="gf-mobile-section gf-mobile-first-screen">
          <h1 id="gf-mobile-headline">{headline}</h1>
          <NextSection href="#gf-slogan">Cuộn xuống</NextSection>
          <div className={playIntro ? "gf-mobile-photo-grid gf-mobile-intro-art" : "gf-mobile-photo-grid"} aria-hidden="true">
            {introPhotos.map((file) => (
              <img key={file} src={mobileImage(file)} alt="" width={200} height={150} decoding="async" />
            ))}
          </div>
        </section>

        <section id="gf-slogan" tabIndex={-1} aria-labelledby="gf-mobile-slogan" className="gf-mobile-section bg-slate-50">
          <h2 id="gf-mobile-slogan">
            <span className="block whitespace-nowrap">vững chuyên môn kỹ thuật điện</span>
            <span className="mt-1 block">vẹn chữ tâm làm dự án</span>
          </h2>
          <blockquote className="mx-auto mt-5 max-w-md text-[0.9375rem] leading-relaxed font-semibold text-blue-800 sm:text-base">
            {sloganQuote.map((line) => <span key={line} className="block text-pretty">{line}</span>)}
          </blockquote>
          <NextSection href="#gf-work">Dự án</NextSection>
        </section>

        <section id="gf-work" tabIndex={-1} aria-labelledby="gf-mobile-projects" className="gf-mobile-section">
          <h2 id="gf-mobile-projects">{projectTitle}</h2>
          <p className="mt-3 font-semibold text-blue-800">{projectServices}</p>
          <MobileProjectGallery />
          <div className="capabilities-blue mx-auto mt-4 max-w-md rounded-2xl px-4 py-5 text-white">
            <h3 className="text-lg font-semibold">{equipmentTitle}</h3>
            <p className="mt-1 text-sm text-blue-100">{equipmentWarranty}</p>
            <img
              className="mx-auto mt-3 w-full"
              src={mobileImage("anhto.png")}
              alt="Dãy thiết bị điện mặt trời và lưu trữ"
              width={1000}
              height={500}
              loading="lazy"
              decoding="async"
            />
          </div>
          <NextSection href="#capabilities-title">Năng lực</NextSection>
        </section>

        <CapabilitiesSection mobile />
        <BkeProfileSection mobile />
        <ContactGallerySection mobile />
      </main>
    </div>
  )
}
