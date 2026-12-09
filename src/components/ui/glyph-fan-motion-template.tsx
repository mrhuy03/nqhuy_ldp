"use client"

import * as React from "react"
import CapabilitiesSection from "./capabilities-section"
import ContactGallerySection from "./contact-gallery-section"

/* A1–A4 share the opening scroll track. B presents capability cards. */

const EQUIPMENT_IMAGE = import.meta.env.BASE_URL + "portfolio-media/anhto.png"
const NAV_LINKS = [
  ["Trang chủ", "#gf-top"],
  ["Slogan", "#gf-slogan"],
  ["Dự án", "#gf-work"],
  ["Năng lực", "#capabilities-title"],
  ["Liên hệ", "#gf-contact"],
]

export type GlyphFanMotionTemplateProps = {
  /** Height of one screen. Every pinned scene is this tall. A definite length, never a percentage. */
  height?: string
  name?: string
  /** Optional email address. The contact links otherwise jump to the contact section. */
  email?: string
  /** The intro headline. */
  headline?: string
  /** Play the card rise on load. */
  playIntro?: boolean
  className?: string
  style?: React.CSSProperties
}

/* ---------------------------------------------------------------- content */

const CARDS = [
  "huy-01.jpg",
  "bke-01.jpg",
  "huy-03.jpg",
  "bke-02.jpg",
  "huy-04.jpg",
  "bke-03.jpg",
  "huy-05.jpg",
  "bke-04.jpg",
]
// Match the mobile fan's draw order: outer left, outer right, inner left, inner right.
const MOBILE_HERO_PHOTOS = ["project-01.jpg", "huy-04.jpg", "project-02.jpg", "huy-02-final.JPEG"]

/* pile (hero): x in card widths from the centre, y as a fraction of the screen (card centre), rotation */
const PILE = [
  [-1.62, 0.94, -22], [-0.82, 0.88, -12], [0.0, 0.835, 6], [0.62, 0.905, 9],
  [1.9, 0.875, 18], [1.06, 0.875, 24], [0.3, 1.75, 0], [-0.3, 1.75, 0],
]
// The mobile hero starts with two outer and two inner cards. The rest enter when scrolling.
const PILE_MOBILE = [
  [-0.7, 0.84, -22], [0.7, 0.84, 22], [-0.24, 0.785, -8], [0.24, 0.785, 8],
  [1, 1.35, 0], [-1, 1.35, 0], [0.5, 1.35, 0], [-0.5, 1.35, 0],
]
/* scatter: x, y as fractions of the screen, rotation. Wide screens, then narrow. */
const SCATTER_WIDE = [
  [0.095, 0.585, -16], [0.29, 0.86, 13], [0.79, 0.25, -14], [0.69, 0.92, -9],
  [1.22, 0.85, 20], [0.2, 0.235, 12], [0.9, 0.58, 15], [-0.24, 0.9, -10],
]
const SCATTER_NARROW = [
  [0.17, 0.235, -12], [0.2, 0.83, 10], [0.83, 0.235, 12], [0.55, 1.0, 6],
  [1.4, 0.85, 20], [-0.4, 0.5, 12], [0.82, 0.84, -12], [-0.4, 0.9, -10],
]
/* fan slot each card takes when the fan forms (0 = centre) */
const FAN_SLOT = [1, -1, -2, 3, -3, 2, 0, 4]

/* ---------------------------------------------------------------- helpers */

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3)
const easeBack = (t: number) => {
  const c = 1.4, x = clamp(t) - 1
  return 1 + (c + 1) * x * x * x + c * x * x
}
/* A card's place on the fan: its starting slot minus how far the fan has turned, wrapped into
   [-4, 4) so a card leaving one end re-enters at the other, off-screen. */
function fanSlot(start: number, off: number) {
  return ((((start - off + 4) % 8) + 8) % 8) - 4
}
// #endregion

type Cache = Record<string, string>
const put = (el: HTMLElement, prop: string, v: string) => {
  const m: Cache = (el as unknown as { __gf?: Cache }).__gf || ((el as unknown as { __gf: Cache }).__gf = {})
  if (m[prop] === v) return
  m[prop] = v
  el.style.setProperty(prop, v)
}

/* ---------------------------------------------------------------- component */

export default function GlyphFanMotionTemplate({
  height = "100svh",
  name = "Mr. Huy",
  email = "",
  headline = "Interfaces in Motion",
  playIntro = true,
  className = "",
  style,
}: GlyphFanMotionTemplateProps) {
  const contact = email ? "mailto:" + email : "#gf-contact"
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const menuButton = React.useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = React.useState(false)

  const closeMenu = () => {
    menuButton.current?.focus({ preventScroll: true })
    setMenuOpen(false)
  }

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const q = (s: string) => root.querySelector(s) as HTMLElement
    const qa = (s: string) => Array.from(root.querySelectorAll(s)) as HTMLElement[]
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const intro = playIntro && !reduce

    const trackA = q(".gf-trackA"), stageA = q(".gf-stageA")
    const cards = qa(".gf-card")
    const navItems = qa(".gf-nav [data-n]")
    const nav = q(".gf-nav")
    const navLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>(".gf-links a, .gf-mobile-links a"))
    const hero = q(".gf-hero")
    const h2 = q(".gf-h2wrap")
    const chip = q(".gf-chip")
    const panel = q(".gf-panel")
    const dev = q(".gf-dev")
    const skyText = q(".gf-skytext")
    const contactSection = q("#gf-contact")
    const capabilitiesAnchor = q("#capabilities-title")
    const mobileLayout = window.matchMedia("(max-width: 760px)")

    /* ---- layout metrics */
    let W = 0, H = 0, cw = 0, ch = 0, nw = 240, narrow = false
    let ctaBottom = 0
    const measure = () => {
      const cta = q(".gf-h2wrap .gf-cta"), sr = stageA.getBoundingClientRect()
      ctaBottom = cta.offsetHeight ? cta.getBoundingClientRect().bottom - sr.top - parseFloat(getComputedStyle(cta).transform.split(",")[5] || "0") - (parseFloat(h2.style.marginTop) || 0) : 0
      W = stageA.clientWidth
      H = stageA.clientHeight
      narrow = W < 700
      cw = narrow ? Math.min(W * 0.3, H * 0.2) : Math.min(W * 0.17, H * 0.3, 290)
      ch = cw * (4 / 3)
      root.style.setProperty("--gf-cw", (cw * 1.15).toFixed(1) + "px")
      nw = narrow ? Math.min(W * 0.46, H * 0.27) : Math.min(W * 0.22, H * 0.38, 330)
      root.style.setProperty("--gf-nw", nw.toFixed(1) + "px")
      computeScatter()
    }
    /* where each card lands when the cards fly apart: the table's spot, nudged clear of the second
       headline block and the nav band (cards may run off the screen's edges, never over text) */
    const scat: number[][] = []
    const computeScatter = () => {
      const SC = narrow ? SCATTER_NARROW : SCATTER_WIDE
      const sr = stageA.getBoundingClientRect()
      const lift = parseFloat(h2.style.marginTop) || 0
      const T = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }
      const add = (r: DOMRect) => {
        if (r.width < 1) return
        T.l = Math.min(T.l, r.left - sr.left)
        T.r = Math.max(T.r, r.right - sr.left)
        T.t = Math.min(T.t, r.top - sr.top - lift)
        T.b = Math.max(T.b, r.bottom - sr.top - lift)
      }
      qa(".gf-h2 .gf-l > span, .gf-h2wrap .gf-cta").forEach((e) => add(e.getBoundingClientRect()))
      const sub = q(".gf-sub"), rg = document.createRange()
      rg.selectNodeContents(sub)
      add(rg.getBoundingClientRect())
      const pad = 18
      T.l -= pad; T.r += pad; T.t -= pad; T.b += pad
      const navB = (mobileLayout.matches ? 56 : nav.offsetHeight) + 10
      const sc = 1 / 1.08, cwm = cw * 1.15 * sc, chm = ch * 1.15 * sc
      SC.forEach((p, i) => {
        let x = p[0] * W, y = p[1] * H
        const a = (Math.abs(p[2]) * Math.PI) / 180
        const hw = (cwm * Math.cos(a) + chm * Math.sin(a)) / 2, hh = (cwm * Math.sin(a) + chm * Math.cos(a)) / 2
        const onX = x + hw > 0 && x - hw < W
        if (onX && y - hh < navB) y = navB + hh
        if (x + hw > T.l && x - hw < T.r && y + hh > T.t && y - hh < T.b) {
          const dx = x < W / 2 ? T.l - hw - x : T.r + hw - x
          const dy = y < (T.t + T.b) / 2 ? T.t - hh - y : T.b + hh - y
          const upOk = y + dy - hh >= navB
          if (Math.abs(dy) < Math.abs(dx) && (dy > 0 || upOk)) y += dy
          else x += dx
        }
        scat[i] = [x, y, p[2]]
      })
    }


    /* ---- eased scroll */
    let sA = 0, first = true
    let activeScene = ""
    const snapScroll = () => { first = true }
    const onNavClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a")
      if (link?.getAttribute("href")?.startsWith("#") &&
          !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        snapScroll()
      }
    }
    const prog = (track: HTMLElement, units: number) => {
      const r = track.getBoundingClientRect()
      const span = Math.max(1, r.height - H)
      return clamp(-r.top / span) * units
    }
    const UA = 6.2
    const mobileEnd = 5.05
    const mobileZoomEnd = 4.88
    let t0 = performance.now()
    let raf = 0, running = true, last = t0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!running) return
      const dt = Math.min(64, now - last)
      last = now
      const t = intro ? now - t0 : 1e9
      const mobile = mobileLayout.matches
      const k = reduce || first ? 1 : 1 - Math.pow(mobile ? 0.72 : 0.87, dt / 16.7)
      first = false
      const ta = prog(trackA, mobile ? mobileEnd : UA)
      sA += (ta - sA) * k
      if (Math.abs(ta - sA) < 1e-4) sA = ta
      const u = sA

      /* intro: nav */
      navItems.forEach((n, i) => n.classList.toggle("gf-on", t > 350 + i * 80))
      const pastProjects = mobile
        ? ta >= mobileEnd && capabilitiesAnchor.getBoundingClientRect().top <= 57
        : ta >= 5.74
      const scene = pastProjects && contactSection.getBoundingClientRect().top <= 57 ? "#gf-contact"
        : ta < 0.5 ? "#gf-top" : ta < 1.65 ? "#gf-slogan" : pastProjects ? "#capabilities-title" : "#gf-work"
      if (scene !== activeScene) {
        activeScene = scene
        h2.classList.toggle("gf-project-scene", scene === "#gf-work")
        navLinks.forEach((link) => {
          if (link.hash === scene) link.setAttribute("aria-current", "location")
          else link.removeAttribute("aria-current")
        })
      }

      /* hero headline lifts away */
      const out = Math.min(u, 0.9)
      put(hero, "transform", "translate3d(0," + (-out * H * 0.95).toFixed(1) + "px,0)")
      put(hero, "opacity", (1 - smooth(0.12, 0.36, u)).toFixed(3))
      put(hero, "visibility", u < 0.36 ? "visible" : "hidden")
      h2.classList.toggle("gf-on", u > 0.5 && u < 6.0)
      put(h2, "visibility", u > 0.35 ? "visible" : "hidden")

      /* cards: pile → scatter → fan (turning) */
      const e1 = ease(smooth(0.04, 0.95, u))
      const e2 = smooth(1.3, 2.05, u)
      const off = smooth(2.05, 3.45, u) * 3
      const R = narrow ? Math.max(W * 0.8, (cw * 1.15 * 1.12) / 0.36) : Math.max(W * 0.64, cw * 3.8)
      const dA = (cw * 1.15 * 1.08) / R
      const rise = H * (narrow ? 0.12 : 0.17) * e2
      put(h2, "margin-top", (-rise).toFixed(1) + "px")
      const arcTop = Math.max(H * (narrow ? 0.6 : 0.57) + ch * 0.5, ctaBottom - H * (narrow ? 0.12 : 0.17) + 22 + ch * 0.575)
      const cwm = cw * 1.15, chm = ch * 1.15
      const pile = mobile ? PILE_MOBILE : PILE
      const pileWidth = mobile ? Math.min(W * 0.48, H * 0.26) : cw
      const pileScale = pileWidth / cwm
      cards.forEach((el, i) => {
        const st = pile[i]
        const it = intro ? easeBack((t - (520 + i * 75)) / 760) : 1
        const px = W / 2 + st[0] * pileWidth, py = st[1] * H + (1 - it) * H * 0.55, pr = st[2]
        const sc = scat[i]
        let x = mix(px, sc[0], e1), y = mix(py, sc[1], e1), r = mix(pr, sc[2], e1), s = mix(pileScale, 1 / 1.08, e1)
        const slot = fanSlot(FAN_SLOT[i], off)
        const th = slot * dA
        const fx = W / 2 + R * Math.sin(th), fy = arcTop + R * (1 - Math.cos(th))
        x = mix(x, fx, e2)
        y = mix(y, fy, e2)
        r = mix(r, (th * 180) / Math.PI, e2)
        s = mix(s, 1, e2)
        put(el, "z-index", String(e2 > 0.5 ? 10 + Math.round((slot + 4) * 2) : 10 + i))
        put(el, "transform", "translate3d(" + (x - cwm / 2).toFixed(1) + "px," + (y - chm / 2).toFixed(1) + "px,0) rotate(" + r.toFixed(2) + "deg) scale(" + s.toFixed(4) + ")")
      })
      put(stageA, "--gf-photos-ready", "1")
      put(stageA, "--gf-last-photo-opacity", smooth(0.12, 0.55, u).toFixed(3))
      if (mobile) put(stageA, "--gf-mobile-hero-photo-opacity", (1 - smooth(0.08, 0.46, u)).toFixed(3))

      /* chip → full-screen equipment panel */
      const e3 = ease(smooth(3.45, mobile ? 3.86 : 4.15, u))
      if (e3 > 0.0005) {
        const sr = stageA.getBoundingClientRect()
        const cr = chip.getBoundingClientRect()
        const L = mix(cr.left - sr.left, 0, e3), T = mix(cr.top - sr.top, 0, e3)
        const PW = mix(cr.width, W, e3), PH = mix(cr.height, H, e3)
        put(panel, "left", L.toFixed(1) + "px")
        put(panel, "top", T.toFixed(1) + "px")
        put(panel, "width", PW.toFixed(1) + "px")
        put(panel, "height", PH.toFixed(1) + "px")
        put(panel, "border-radius", mix(cr.height * 0.2, 0, smooth(0.6, 1, e3)).toFixed(1) + "px")
        put(panel, "opacity", "1")
        chip.classList.add("gf-gone")

        /* Zoom into the center of the equipment before the capabilities panel takes over. */
        const aspect = 1774 / 887
        const zoom = mobile
          ? (reduce ? 0 : smooth(4.42, mobileZoomEnd, u))
          : smooth(5.2, 6.17, u)
        const dw0 = Math.min(PW * 0.82, PH * 0.62 * aspect)
        const dw1 = mobile ? W * 2.1 : Math.max(W, H * aspect) * 2.6
        const dw = dw0 * Math.pow(dw1 / dw0, zoom), dh = dw / aspect
        const sway = reduce ? 0 : Math.sin(now / 1400) * 3
        const ry = (mix(-14, 14, smooth(3.9, 5.2, u)) + sway) * (1 - zoom) * e3
        put(dev, "width", dw.toFixed(1) + "px")
        put(dev, "height", dh.toFixed(1) + "px")
        put(dev, "transform", "translate3d(" + ((PW - dw) / 2).toFixed(1) + "px," + ((PH - dh) / 2).toFixed(1) + "px,0) rotateY(" + ry.toFixed(2) + "deg)")
        if (mobile) {
          const labelOpacity = smooth(3.70, 3.90, u) * (1 - smooth(4.40, 4.58, u))
          put(skyText, "--gf-label-opacity", labelOpacity.toFixed(3))
          skyText.classList.toggle("gf-on", labelOpacity > 0)
        } else {
          skyText.classList.toggle("gf-on", u > 4.15 && u < 5.3)
        }
      } else {
        put(panel, "opacity", "0")
        chip.classList.remove("gf-gone")
        skyText.classList.remove("gf-on")
      }
      const reveal = mobile
        ? smooth(mobileZoomEnd, mobileEnd, u)
        : smooth(5.74, 6.17, Math.max(u, ta - 0.025))
      put(root, "--gf-capabilities-reveal", reveal.toFixed(3))
      put(root, "--gf-capabilities-visibility", reveal > 0 ? "visible" : "hidden")

    }

    const onResize = () => {
      measure()
    }
    measure()
    root.addEventListener("click", onNavClick)
    window.addEventListener("hashchange", snapScroll)
    const initialAnchor = document.getElementById(window.location.hash.slice(1))
    if (window.scrollY === 0 && initialAnchor && root.contains(initialAnchor)) {
      initialAnchor.scrollIntoView({ block: "start", behavior: "instant" })
    }
    navItems.forEach((n) => n.classList.add("gf-on"))
    t0 = performance.now()
    raf = requestAnimationFrame(frame)

    const ro = new ResizeObserver(onResize)
    ro.observe(stageA)
    const io = new IntersectionObserver((es) => {
      running = es.some((e) => e.isIntersecting)
      last = performance.now()
    })
    io.observe(root)
    const fonts = (document as unknown as { fonts?: { ready?: Promise<unknown> } }).fonts
    if (fonts && fonts.ready) fonts.ready.then(onResize)
    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener("click", onNavClick)
      window.removeEventListener("hashchange", snapScroll)
      ro.disconnect()
      io.disconnect()
    }
  }, [playIntro])

  /* ---------------------------------------------------------------- render */
  const D = (d: number) => ({ ["--d" as string]: d }) as React.CSSProperties

  return (
    <div ref={rootRef} className={"gf-root " + className} style={{ ["--gf-h" as string]: height, ...style } as React.CSSProperties}>
      <style>{CSS}</style>

      <nav
        className="gf-mobile-nav"
        aria-label="Điều hướng chính"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
        }}
        onKeyDown={(event) => {
          if (menuOpen && event.key === "Escape") closeMenu()
        }}
      >
        <a className="gf-logo" href="#gf-top" aria-label="Trang chủ" onClick={() => setMenuOpen(false)}>
          <span>H</span><i />
        </a>
        <button
          ref={menuButton}
          type="button"
          className="gf-menu-button"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          aria-controls="gf-mobile-links"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span aria-hidden="true" />
        </button>
        <div id="gf-mobile-links" className="gf-mobile-links" hidden={!menuOpen}>
          {NAV_LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={closeMenu}>{label}</a>
          ))}
        </div>
      </nav>

      {/* A1–A4 — Mở đầu, ảnh tản ra, quạt ảnh và thiết bị */}
      <section className="gf-trackA" id="gf-top">
        <span id="gf-slogan" className="gf-scene-anchor" aria-hidden="true" />
        <span id="gf-work" className="gf-scene-anchor" aria-hidden="true" />
        <div className="gf-stageA">
          <nav className="gf-nav" aria-label="Main">
            <a className="gf-logo" href="#gf-top" data-n="0" aria-label={name + ", home"}>
              <span>H</span>
              <i />
            </a>
            <div className="gf-links">
              {NAV_LINKS.map(([l, href], i) => (
                <a key={l} data-n={i + 1} href={href} aria-current={i === 0 ? "location" : undefined}>
                  {l}
                </a>
              ))}
            </div>
            <a className="gf-pill" data-n="7" href="https://zalo.me/0971602743" target="_blank" rel="noopener noreferrer">
              Alo Huy <b aria-hidden="true">→</b>
            </a>
          </nav>

          {/* A1 — Tiêu đề mở đầu */}
          <div className="gf-hero">
            <h1 className="gf-h1">{headline}</h1>
            <a className="gf-scroll-link" href="#gf-slogan">
              <span>Cuộn xuống</span><span className="gf-scroll-arrow" aria-hidden="true">↓</span>
            </a>
          </div>

          {/* A1–A3 — Ảnh theo cảnh, với ảnh riêng cho Trang chủ mobile */}
          {CARDS.map((file, index) => (
            <figure key={file} className="gf-card">
              <img src={import.meta.env.BASE_URL + "portfolio-media/" + file} alt={`Ảnh dự án ${index + 1} của Huy`} width={600} height={800} draggable={false} />
              {MOBILE_HERO_PHOTOS[index] && (
                <picture className="gf-mobile-hero-photo" aria-hidden="true">
                  <source media="(max-width: 760px)" srcSet={import.meta.env.BASE_URL + "portfolio-media/" + MOBILE_HERO_PHOTOS[index]} />
                  <img src={import.meta.env.BASE_URL + "portfolio-media/" + file} alt="" width={600} height={800} draggable={false} />
                </picture>
              )}
            </figure>
          ))}

          {/* A2–A3 — Slogan và giới thiệu dự án */}
          <div className="gf-h2wrap">
            <div className="gf-slogan-copy">
              <h2 className="gf-h2">
                <span className="gf-l">
                  <span style={D(0)}>vững</span> <span style={D(1)}>chuyên môn</span>{" "}
                  <span className="gf-chip" style={D(2)} aria-hidden="true">
                    <span className="gf-sky" />
                    <img src={EQUIPMENT_IMAGE} alt="" width={1774} height={887} />
                  </span>{" "}
                  <span style={D(3)}>kỹ thuật điện</span>
                </span>
                <span className="gf-l">
                  <span style={D(5)}>vẹn</span> <span style={D(6)}>chữ tâm</span> <span style={D(7)}>làm dự án</span>
                </span>
              </h2>
              <blockquote className="gf-sub" style={D(8)}>
                <span>“Lắp ẩu, thiết bị kém - rẻ trước mắt</span>
                <span>Chuẩn kỹ thuật, thiết bị uy tín - tiết kiệm lâu dài”</span>
              </blockquote>
              <span className="gf-cta" style={D(9)} />
            </div>
            <div className="gf-project-copy">
              <h2 className="gf-h2">kinh nghiệm dự án quy mô dân dụng/ công nghiệp</h2>
              <p className="gf-sub" style={D(0)}>Điện mặt trời | Pin lưu trữ</p>
            </div>
          </div>

          {/* A4 — Thiết bị phóng to và hai dòng chữ */}
          <div className="gf-panel" aria-hidden="true">
            <span className="gf-sky" />
            <div className="gf-devwrap">
              <div className="gf-dev">
                <img src={EQUIPMENT_IMAGE} alt="" width={1774} height={887} />
              </div>
            </div>
          </div>
          <div className="gf-skytext">
            <p className="gf-st1">
              <span className="gf-g2">thiết bị cao cấp</span>
            </p>
            <p className="gf-st2">
              <span className="gf-g2">bảo hành 10 năm</span>
            </p>
          </div>
        </div>
      </section>

      {/* B — Năng lực */}
      <CapabilitiesSection />

      {/* D — Liên hệ và ảnh BKE */}
      <ContactGallerySection />
    </div>
  )
}

/* ---------------------------------------------------------------- styles */

const FONT = "'Inter','Helvetica Neue',Helvetica,Arial,ui-sans-serif,system-ui,sans-serif"
const PAPER =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='420'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4' seed='4'/%3E%3CfeDiffuseLighting lighting-color='%23fff' surfaceScale='2.2'%3E%3CfeDistantLight azimuth='225' elevation='58'/%3E%3C/feDiffuseLighting%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const CSS =
  ".gf-root{--gut:clamp(16px,2.8vw,40px);position:relative;width:100%;font-family:" + FONT + ";color:var(--color-foreground);background:var(--color-background);-webkit-font-smoothing:antialiased;overflow-x:clip}" +
  ".gf-root *,.gf-root *::before,.gf-root *::after{box-sizing:border-box}" +
  ".gf-root img{max-width:none;display:block}" +
  ".gf-root :where(.gf-trackA,.gf-trackC) :where(a,button){color:inherit;text-decoration:none;font:inherit}" +
  ".gf-root :where(.gf-trackA,.gf-trackC) :where(h1,h2,p,figure,blockquote){margin:0;padding:0;font:inherit}" +
  /* light stage */
  ".gf-trackA{position:relative;height:calc(var(--gf-h) * 7.2)}" +
  ".gf-scene-anchor{position:absolute;left:0}" +
  "#gf-slogan.gf-scene-anchor{top:calc(var(--gf-h) * 1.1)}" +
  "#gf-work.gf-scene-anchor{top:calc(var(--gf-h) * 2.08)}" +
  ".gf-stageA{position:sticky;top:0;height:var(--gf-h);overflow:hidden;background:var(--color-background)}" +
  ".gf-nav{position:absolute;z-index:40;left:0;right:0;top:0;height:64px;padding:0 var(--gut);display:flex;align-items:center;justify-content:space-between;font-size:13px}" +
  ".gf-nav [data-n]{opacity:0;transform:translateY(-6px);transition:opacity .5s ease,transform .5s cubic-bezier(.2,.8,.2,1)}" +
  ".gf-nav [data-n].gf-on{opacity:1;transform:translateY(0)}" +
  ".gf-logo{display:flex;align-items:flex-end;gap:2px;font-weight:800;font-size:22px;letter-spacing:-.04em;line-height:1}" +
  ".gf-logo i{width:6px;height:6px;border-radius:50%;background:currentColor;margin-bottom:3px}" +
  ".gf-links{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:22px}" +
  ".gf-links a{color:var(--color-muted-foreground);transition:color .2s}" +
  ".gf-links a[aria-current]{color:var(--color-foreground);font-weight:600}" +
  ".gf-pill{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 14px;border-radius:8px;background:var(--color-foreground);color:var(--color-background) !important;font-size:12.5px;font-weight:600;white-space:nowrap}" +
  ".gf-pill b{font-weight:600;transition:transform .25s}" +
  ".gf-mobile-nav{display:none}" +
  ".gf-hero{position:absolute;z-index:20;inset-inline:0;top:calc(var(--gf-h) * .42);padding-inline:var(--gut);text-align:center;will-change:transform}" +
  ".gf-hero .gf-h1{text-wrap:balance;font-size:clamp(28px,4.2vw,72px);font-weight:500;letter-spacing:-.035em;line-height:1.1}" +
  ".gf-hero .gf-scroll-link{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:12px;padding:0 14px;border:1px solid var(--color-border);border-radius:999px;background:var(--color-background);font-size:14px;font-weight:600}" +
  ".gf-scroll-link:hover{background:#f5f5f5}.gf-scroll-arrow{font-size:18px;line-height:1}" +
  ".gf-card{position:absolute;z-index:10;left:0;top:0;width:var(--gf-cw,240px);aspect-ratio:3/4;border-radius:calc(var(--gf-cw,240px) * .06);overflow:hidden;background:#ddd;box-shadow:0 1px 1px rgba(0,0,0,.08),0 18px 36px -14px rgba(0,0,0,.35);opacity:var(--gf-photos-ready,0);will-change:transform;backface-visibility:hidden}" +
  ".gf-card:last-of-type{opacity:var(--gf-last-photo-opacity,0)}" +
  ".gf-card img{width:100%;height:100%;object-fit:cover;pointer-events:none;user-select:none}" +
  ".gf-mobile-hero-photo{display:none}" +
  ".gf-h2wrap{position:absolute;z-index:30;left:50%;top:calc(var(--gf-h) * .47);transform:translate(-50%,-50%);width:min(92%,900px);text-align:center;pointer-events:none}" +
  ".gf-project-copy{position:absolute;inset:0;display:grid;align-content:center;visibility:hidden}" +
  ".gf-project-copy .gf-h2{font-weight:600;text-wrap:balance}" +
  ".gf-project-scene .gf-slogan-copy{visibility:hidden}" +
  ".gf-project-scene .gf-project-copy{visibility:inherit}" +
  ".gf-h2wrap a{pointer-events:auto}" +
  ".gf-h2{font-size:clamp(24px,3.7vw,64px);font-weight:500;letter-spacing:-.03em;line-height:1.08}" +
  ".gf-l{display:block}" +
  ".gf-h2 [style],.gf-sub,.gf-cta{display:inline-block;opacity:0;filter:blur(6px);transform:translateY(.25em);transition:opacity .5s ease,filter .5s ease,transform .6s cubic-bezier(.2,.8,.2,1);transition-delay:0s}" +
  ".gf-h2wrap.gf-on [style],.gf-h2wrap.gf-on .gf-sub,.gf-h2wrap.gf-on .gf-cta{opacity:1;filter:blur(0);transform:translateY(0);transition-delay:calc(var(--d) * 70ms)}" +
  ".gf-chip{position:relative;display:inline-block !important;width:1.18em;height:.92em;vertical-align:-.12em;border-radius:.2em;overflow:hidden}" +
  ".gf-chip.gf-gone{visibility:hidden}" +
  ".gf-chip img{position:absolute;left:50%;top:50%;width:92%;height:auto;transform:translate(-50%,-50%)}" +
  ".gf-sky{position:absolute;inset:0;background:radial-gradient(40% 55% at 72% 45%,rgba(255,255,255,.55),rgba(255,255,255,0) 70%),radial-gradient(30% 40% at 20% 85%,rgba(255,255,255,.28),rgba(255,255,255,0) 70%),linear-gradient(180deg,#5b7fc0 0%,#7a9dd4 55%,#9bb8e2 100%)}" +
  ".gf-h2wrap .gf-sub{display:block;width:fit-content;max-width:100%;margin-left:auto;margin-right:auto}" +
  ".gf-sub{margin-top:14px;font-size:clamp(16px,1.55vw,23px);font-weight:600;line-height:1.45;color:#193eae;letter-spacing:0;text-wrap:balance}" +
  ".gf-sub span{display:block}" +
  ".gf-h2wrap .gf-cta{display:inline-flex;margin-top:18px}" +
  ".gf-panel{position:absolute;z-index:50;left:0;top:0;width:0;height:0;opacity:0;overflow:hidden;pointer-events:none}" +
  ".gf-devwrap{position:absolute;inset:0;perspective:1400px}" +
  ".gf-dev{position:absolute;left:0;top:0;filter:drop-shadow(0 30px 40px rgba(20,40,90,.35))}" +
  ".gf-dev img{width:100%;height:100%}" +
  ".gf-skytext{position:absolute;z-index:55;inset:0;pointer-events:none;color:#fff;font-size:clamp(22px,3.3vw,54px);font-weight:500;letter-spacing:-.025em;line-height:1.1}" +
  ".gf-skytext p{position:absolute}" +
  ".gf-st1{left:var(--gut);top:var(--gut)}" +
  ".gf-st2{right:var(--gut);bottom:var(--gut);text-align:right}" +
  ".gf-skytext span{display:inline-block;opacity:0;filter:blur(8px);transform:translateY(.3em);transition:opacity .55s ease,filter .55s ease,transform .6s cubic-bezier(.2,.8,.2,1)}" +
  ".gf-skytext.gf-on span{opacity:1;filter:blur(0);transform:translateY(0)}" +
  ".gf-skytext.gf-on .gf-st2 span{transition-delay:.25s}" +
  ".gf-skytext .gf-g2{color:rgba(255,255,255,.62)}" +
  /* notes */
  ".gf-trackC{position:relative;height:calc(var(--gf-h) * 2.1);background:#fff}" +
  ".gf-stageC{position:sticky;top:0;height:var(--gf-h);overflow:hidden;background:#fff;color:#161616;perspective:1200px}" +
  ".gf-ringC{position:absolute;left:8%;top:40%;width:calc(var(--gf-h) * .78);aspect-ratio:1;border-radius:50%;border:1px solid #16161614;pointer-events:none}" +
  ".gf-nhead{position:absolute;z-index:30;left:0;right:0;top:calc(var(--gf-h) * .1);text-align:center;font-size:clamp(24px,3.5vw,60px);font-weight:500;letter-spacing:-.03em;line-height:1.08}" +
  ".gf-nhead [style]{display:inline-block;opacity:0;filter:blur(6px);transform:translateY(.25em);transition:opacity .5s,filter .5s,transform .6s cubic-bezier(.2,.8,.2,1)}" +
  ".gf-nhead.gf-on [style]{opacity:1;filter:blur(0);transform:translateY(0);transition-delay:calc(var(--d) * 80ms)}" +
  ".gf-g3{color:#7a7a7a}" +
  ".gf-badges{display:inline-flex !important;vertical-align:.04em}" +
  ".gf-badges i{display:inline-grid;place-items:center;height:1.9em;min-width:1.9em;padding:0 .5em;border-radius:.95em;font-style:normal;font-size:.42em;font-weight:700;letter-spacing:0;border:.16em solid #fff;margin-left:-.35em}" +
  ".gf-b1{background:#ff5fa8;color:#fff}.gf-b2{background:#fff;color:#2747ff;transform:rotate(-8deg)}.gf-b3{background:#fff;color:#111;transform:rotate(6deg)}" +
  ".gf-note{position:absolute;z-index:20;left:0;top:0;width:var(--gf-nw,260px);aspect-ratio:1/1.3;padding:calc(var(--gf-nw,260px) * .075);display:flex;flex-direction:column;justify-content:space-between;color:#161616;background:" + PAPER + ",var(--nc);background-size:cover;background-blend-mode:multiply;box-shadow:0 30px 50px -20px rgba(0,0,0,.6);transform-origin:50% 100%;opacity:0;will-change:transform}" +
  ".gf-note blockquote{font-size:calc(var(--gf-nw,260px) * .062);line-height:1.28;letter-spacing:-.01em;font-weight:500}" +
  ".gf-note figcaption{display:flex;align-items:center;gap:.6em;font-size:calc(var(--gf-nw,260px) * .045);line-height:1.2}" +
  ".gf-note figcaption b{display:block;font-weight:600}" +
  ".gf-note figcaption small{display:block;font-size:.85em;opacity:.65}" +
  ".gf-av{display:grid;place-items:center;width:2.4em;height:2.4em;border-radius:50%;background:#161616;color:#fff;font-weight:700;font-size:.85em}" +
  /* narrow screens */
  "@media (max-width:760px){" +
    ".gf-trackA{height:calc(var(--gf-h) * 2.64)}" +
    "#gf-slogan.gf-scene-anchor{top:calc(var(--gf-h) * .34)}" +
    "#gf-work.gf-scene-anchor{top:calc(var(--gf-h) * .68)}" +
    ".gf-nav{display:none}" +
    ".gf-mobile-nav{position:fixed;z-index:70;inset:0 0 auto;display:flex;align-items:center;justify-content:space-between;height:56px;padding-inline:var(--gut);background:var(--color-background);border-bottom:1px solid var(--color-border)}" +
    ".gf-menu-button{display:grid;place-items:center;width:44px;height:44px;border-radius:8px;cursor:pointer}" +
    ".gf-menu-button span,.gf-menu-button span::before,.gf-menu-button span::after{display:block;width:20px;height:2px;border-radius:1px;background:currentColor}" +
    ".gf-menu-button span{position:relative}.gf-menu-button span::before,.gf-menu-button span::after{content:'';position:absolute;left:0}" +
    ".gf-menu-button span::before{top:-6px}.gf-menu-button span::after{top:6px}" +
    ".gf-menu-button[aria-expanded=true] span{background:transparent}" +
    ".gf-menu-button[aria-expanded=true] span::before{top:0;transform:rotate(45deg)}.gf-menu-button[aria-expanded=true] span::after{top:0;transform:rotate(-45deg)}" +
    ".gf-mobile-links{position:absolute;top:calc(100% + 4px);right:var(--gut);width:min(210px,calc(100% - 2 * var(--gut)));padding:4px;background:var(--color-background);border:1px solid var(--color-border);border-radius:12px;box-shadow:0 12px 28px #0002}" +
    ".gf-mobile-links a{display:flex;align-items:center;min-height:44px;padding:0 12px;border-radius:8px;font-size:15px}" +
    ".gf-mobile-links a:is([aria-current],:hover,:focus-visible){background:#f3f3f3}.gf-mobile-links a[aria-current]{font-weight:700}" +
    ".gf-hero{top:calc(var(--gf-h) * .34)}" +
    ".gf-mobile-hero-photo{display:block;position:absolute;inset:0;opacity:var(--gf-mobile-hero-photo-opacity,1)}" +
    ".gf-slogan-copy .gf-h2{font-size:clamp(14px,5.3vw,26px)}" +
    ".gf-slogan-copy .gf-l:first-child{white-space:nowrap}" +
    ".gf-slogan-copy .gf-sub{font-size:clamp(10px,3.45vw,16px);white-space:nowrap}" +
    ".gf-panel .gf-sky::after{content:'';position:absolute;inset:0;background:linear-gradient(#102b5a70,transparent 38%,transparent 62%,#102b5a88)}" +
    ".gf-skytext{visibility:hidden;opacity:var(--gf-label-opacity,0);font-size:clamp(18px,5.5vw,28px);font-weight:600}" +
    ".gf-skytext.gf-on{visibility:visible}" +
    ".gf-skytext.gf-on span{color:#fff;transition:none}" +
    ".gf-st1{top:calc(56px + 5%)}.gf-st2{bottom:12%}" +
    ".gf-root :is(#gf-bke-solar,#gf-contact){scroll-margin-top:56px}" +
  "}" +
  "@media (hover:hover) and (pointer:fine){.gf-links a:hover{color:var(--color-foreground)}.gf-pill:hover b{transform:translateX(3px)}}" +
  "@media (prefers-reduced-motion:reduce){.gf-root *{transition:none !important}}"
