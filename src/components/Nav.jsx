import { useEffect, useRef, useState } from 'react'
import { useApply } from './ui/ApplyModal'
import { BrandMark } from './ui/BrandMark'
import { DiscMenu } from './ui/DiscMenu'

/**
 * Header and menu, modelled on cyphercapital.com (Jack's pick, Oct 23 2026).
 *
 * The bar is just type on the page: the mark and "BlackWater" top left, "Menu"
 * dead centre, and a quiet "Apply now" on the right. Cypher's bar has nothing
 * on the right; the apply link was kept so the one action that matters is
 * never more than a click away.
 *
 * "Menu" drops a light panel down from the top, centred: big page links on
 * hairline rules, the service pages beneath in small type, and two contact
 * rows with arrows. Its own "Close" sits exactly where "Menu" was.
 *
 * The bar has no background, so its ink follows whatever is painted behind
 * it: white over the dark hero, near-black over the white sections.
 */

const PRIMARY = [
  { label: 'The Method', href: '/the-method/' },
  { label: 'Services', href: '/services/' },
  { label: 'Results', href: '/results/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
]

/* Drawn arrow. The ↗ character it replaces is rendered as an emoji on
   iPhones, which read as decoration rather than "this goes somewhere". */
function Arrow({ diagonal = false }) {
  return (
    <svg className="mnu-arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"
         fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {diagonal
        ? <><path d="M5 11 11 5" /><path d="M6 5h5v5" /></>
        : <><path d="M3 8h10" /><path d="M9 4l4 4-4 4" /></>}
    </svg>
  )
}

export function Nav() {
  const [open, setOpen] = useState(false)
  const [tone, setTone] = useState('on-dark')
  const { openApply } = useApply()
  const menuBtn = useRef(null)
  const disc = useRef(null)
  // Bare type has nothing behind it, so once the page moves the words would
  // sit on top of content. Past the top, a soft fade in the page's own colour
  // sits behind them. The bar never hides: Jack wants it on screen the moment
  // the homepage video lands (Nov 28 2026). At the very top it is plain type
  // on the hero, as in the reference.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let raf = 0
    const run = () => { raf = 0; setScrolled(window.scrollY > 80) }
    const on = () => { if (!raf) raf = requestAnimationFrame(run) }
    run()
    window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); if (raf) cancelAnimationFrame(raf) }
  }, [])

  // Sample what is actually painted behind the bar, just below it, at both
  // edges, and pick the ink that reads on it.
  useEffect(() => {
    const luminance = (c) => {
      const m = c.match(/[\d.]+/g)
      if (!m) return null
      const [r, g, b, a = 1] = m.map(Number)
      if (a < 0.5) return null                    // transparent: keep looking
      const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const surfaceAt = (x, y) => {
      let n = document.elementFromPoint(x, y)
      while (n && n !== document.documentElement) {
        const l = luminance(getComputedStyle(n).backgroundColor)
        if (l !== null) return l
        n = n.parentElement
      }
      return luminance(getComputedStyle(document.body).backgroundColor) ?? 0
    }
    let raf = 0, confirm = 0, pending = null, current = 'on-dark'
    const sample = () => {
      raf = 0
      // Skip while the preloader's white curtain is up, or the bar would
      // settle on dark ink for a page that opens on the dark hero.
      if (document.documentElement.classList.contains('bw-preloading')) return
      // A section that knows what is behind the bar (the homepage hero while
      // it fills the screen) says so, and the page is not measured at all.
      const locked = document.documentElement.dataset.hdrLock
      if (locked) { pending = null; if (current !== locked) { current = locked; setTone(locked) } return }
      const w = document.documentElement.clientWidth || window.innerWidth
      const l = (surfaceAt(12, 92) + surfaceAt(w / 2, 92) + surfaceAt(w - 12, 92)) / 3
      const next = l > 0.4 ? 'on-light' : 'on-dark'
      if (next === current) { pending = null; return }
      // A pinned section repositions between frames mid-scroll, and for that
      // instant the page behind it can show through. Flip only when a second
      // look a moment later agrees, so the bar never blinks to the wrong ink.
      if (pending === next) { pending = null; current = next; setTone(next); return }
      pending = next
      clearTimeout(confirm)
      confirm = setTimeout(() => { if (!raf) raf = requestAnimationFrame(sample) }, 120)
    }
    // Sampling forces the browser to work out layout (elementFromPoint plus
    // computed styles up the tree), so it runs at most every 140ms rather
    // than on every scroll frame. The trailing call still catches where the
    // scroll comes to rest.
    let last = 0, timer = 0
    const queue = () => {
      const wait = 140 - (performance.now() - last)
      if (wait <= 0) { last = performance.now(); if (!raf) raf = requestAnimationFrame(sample) }
      else if (!timer) timer = setTimeout(() => { timer = 0; last = performance.now(); if (!raf) raf = requestAnimationFrame(sample) }, wait)
    }
    sample()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    // Re-sample when the preloader finishes and the page underneath shows.
    const mo = new MutationObserver(queue)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-hdr-lock'] })
    return () => {
      if (raf) cancelAnimationFrame(raf)
      clearTimeout(timer)
      clearTimeout(confirm)
      mo.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])

  // The logo skips the intro: on the homepage it jumps to the finished hero,
  // elsewhere /#hero opens the homepage already there (HeroSection, Preloader).
  const toHero = (e) => {
    if (window.location.pathname !== '/') return
    e.preventDefault()
    window.dispatchEvent(new Event('bw:hero'))
  }

  return (
    <>
      <style>{`
        /* Header after the NESTORA reference (Nov 28 2026): no bar, no chips.
           The mark sits alone top left, the page links are plain small type
           dead centre, and "Apply now" is a quiet text link on the right (the
           reference keeps a phone number in that slot). Phones keep the mark
           and a plain "Menu"; the links fold into the panel below. */
        .hdr { position:fixed; top:0; left:0; right:0; z-index:100; pointer-events:none;
               height:clamp(64px,6vw,84px); padding:0 clamp(1.25rem,3.4vw,3rem);
               display:grid; grid-template-columns:1fr auto 1fr; align-items:center;
               font-family:'Inter',system-ui,sans-serif; font-size:.8rem; font-weight:400; letter-spacing:-.005em;
               color:#fff; transition:color .35s ease; }
        .hdr[data-tone='on-light'] { color:#141414; }
        .hdr::before { content:''; position:absolute; inset:0 0 -28px; z-index:-1; pointer-events:none;
               background:linear-gradient(rgba(8,8,8,.88) 55%, rgba(8,8,8,0)); opacity:0; transition:opacity .35s ease; }
        .hdr[data-tone='on-light']::before { background:linear-gradient(rgba(250,250,250,.92) 55%, rgba(250,250,250,0)); }
        .hdr.is-scrolled::before { opacity:1; }
        /* Over the homepage video the footage is dark already; no fade. */
        html[data-hdr-lock] .hdr::before { opacity:0; }
        .hdr a, .hdr button { pointer-events:auto; color:inherit; text-decoration:none; background:none;
               border:0; padding:0; font:inherit; letter-spacing:inherit; cursor:pointer; }
        .hdr-brand { justify-self:start; display:inline-flex; align-items:center; padding:.4rem 0; }
        .hdr-mark { width:30px; }
        .hdr-links { display:flex; gap:clamp(2rem,4.4vw,4.5rem); list-style:none; margin:0; padding:0; }
        .hdr-links a, .hdr .hdr-apply, .hdr-menu { display:inline-block; padding:.5rem 0; transition:opacity .2s ease; }
        .hdr-links a:hover, .hdr .hdr-apply:hover, .hdr-menu:hover { opacity:.6; }
        .hdr .hdr-apply, .hdr-menu { justify-self:end; }
        .hdr .hdr-apply { display:inline-flex; align-items:center; gap:.35rem; }
        .hdr-apply .mnu-arrow { width:13px; height:13px; transition:transform .3s cubic-bezier(.22,1,.36,1); }
        .hdr .hdr-apply:hover .mnu-arrow { transform:translate(2px,-2px); }
        /* Phones: a thin three-line icon opens the disc menu (DiscMenu.jsx). */
        .hdr .hdr-menu { display:none; place-items:center; width:31px; height:26px; padding:0; position:relative;
                         -webkit-tap-highlight-color:transparent; }
        .hdr-menu::before { content:''; position:absolute; inset:-9px; }
        .hdr-menu svg { display:block; }
        .hdr-menu.is-hidden { visibility:hidden; }
        .hdr a:focus-visible, .hdr button:focus-visible { outline:1px solid currentColor; outline-offset:4px; }
        /* The flying preloader mark lands here, so the real one waits for it. */
        html.bw-preloading .hdr-mark, html.bw-preloading .hdr-links,
        html.bw-preloading .hdr-menu, html.bw-preloading .hdr-apply { opacity:0; }
        .hdr-links, .hdr-menu, .hdr-apply { transition:opacity .5s ease .15s; }


        /* Tablets and phones: links and pill fold into the MENU panel. */
        @media (max-width:899px) {
          .hdr { grid-template-columns:1fr auto; }
          .hdr-nav, .hdr .hdr-apply { display:none; }
          .hdr .hdr-menu { display:grid; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hdr { transition:none; }
        }
      `}</style>

      <header className={`hdr${scrolled ? ' is-scrolled' : ''}`} data-tone={tone}>
        <a href="/#hero" className="hdr-brand" aria-label="BlackWater Marketing, home" onClick={toHero}>
          <BrandMark className="hdr-mark" />
        </a>
        <nav className="hdr-nav" aria-label="Main">
          <ul className="hdr-links">
            {PRIMARY.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
          </ul>
        </nav>
        <button type="button" className="hdr-apply" onClick={openApply}>
          Apply now <Arrow diagonal />
        </button>
        <button ref={menuBtn} type="button" className={`hdr-menu${open ? ' is-hidden' : ''}`} aria-label="Open menu"
                aria-haspopup="dialog" aria-expanded={open} aria-controls="site-menu"
                onClick={() => disc.current && disc.current.show()}>
          {/* Flag-style menu icon (Dec 13 2026, Jack's "Controlboard" reference):
              a solid canton with two short stripes beside it and two full
              stripes under it. Reads as the American flag; still the menu. */}
          <svg width="31" height="20" viewBox="0 0 31 20" fill="currentColor" aria-hidden="true">
            <rect x="0" y="0" width="9" height="9" />
            <rect x="11" y="0" width="20" height="3" />
            <rect x="11" y="6" width="20" height="3" />
            <rect x="0" y="11.5" width="31" height="3" />
            <rect x="0" y="17" width="31" height="3" />
          </svg>
        </button>
      </header>

      <DiscMenu ref={disc} onApply={openApply} onOpenChange={setOpen} returnFocus={menuBtn} />
    </>
  )
}
