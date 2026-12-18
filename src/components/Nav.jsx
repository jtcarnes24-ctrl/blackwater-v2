import { useEffect, useRef, useState } from 'react'
import { FlagIcon, FLAG_ICON_CSS } from './ui/FlagIcon'
import { useApply } from './ui/ApplyModal'
import { BrandMark } from './ui/BrandMark'
import { BoxMenu } from './ui/BoxMenu'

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

  // Dec 16 2026 (Jack): every page is black now, so the header no longer
  // samples what is behind it. White ink and a black fade, everywhere.
  const tone = 'on-dark'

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
               display:grid; grid-template-columns:1fr auto; align-items:center;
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
        .hdr-brand { position:relative; } .hdr-brand::before { content:''; position:absolute; inset:-8px -10px; }
        .hdr-mark { width:30px; }
        .hdr-links { display:flex; gap:clamp(2rem,4.4vw,4.5rem); list-style:none; margin:0; padding:0; }
        .hdr-links a, .hdr .hdr-apply, .hdr-menu { display:inline-block; padding:.5rem 0; transition:opacity .2s ease; }
        .hdr-links a:hover, .hdr .hdr-apply:hover, .hdr-menu:hover { opacity:.6; }
        .hdr-end { justify-self:end; display:flex; align-items:center; gap:clamp(1.4rem, 2.4vw, 2.2rem); }
        .hdr .hdr-apply { display:inline-flex; align-items:center; gap:.35rem; }
        .hdr-apply .mnu-arrow { width:13px; height:13px; transition:transform .3s cubic-bezier(.22,1,.36,1); }
        .hdr .hdr-apply:hover .mnu-arrow { transform:translate(2px,-2px); }
        /* The flag icon opens the full-screen box menu (BoxMenu.jsx; was the disc
           menu until Dec 16 2026), on every screen
           size since Dec 13 2026. Jack removed the centred page links the
           same day ("that's what the flag is for"); they live in the menu. */
        .hdr .hdr-menu { display:grid; place-items:center; width:31px; height:26px; padding:0; position:relative;
                         -webkit-tap-highlight-color:transparent; }
        .hdr-menu::before { content:''; position:absolute; inset:-9px; }
        .hdr-menu svg { display:block; }
        ${FLAG_ICON_CSS}
        .hdr-menu.is-hidden { visibility:hidden; }
        .hdr a:focus-visible, .hdr button:focus-visible { outline:1px solid currentColor; outline-offset:4px; }
        /* The flying preloader mark lands here, so the real one waits for it. */
        html.bw-preloading .hdr-mark, html.bw-preloading .hdr-links,
        html.bw-preloading .hdr-menu, html.bw-preloading .hdr-apply { opacity:0; }
        .hdr-links, .hdr-menu, .hdr-apply { transition:opacity .5s ease .15s; }


        /* Tablets and phones: links and pill fold into the MENU panel. */
        @media (max-width:899px) {
          .hdr .hdr-apply { display:none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hdr { transition:none; }
        }
      `}</style>

      <header className={`hdr${scrolled ? ' is-scrolled' : ''}`} data-tone={tone}>
        <a href="/#hero" className="hdr-brand" aria-label="BlackWater Marketing, home" onClick={toHero}>
          <BrandMark className="hdr-mark" />
        </a>
        <div className="hdr-end">
        <button type="button" className="hdr-apply" onClick={openApply}>
          Apply now <Arrow diagonal />
        </button>
        <button ref={menuBtn} type="button" className={`hdr-menu${open ? ' is-hidden' : ''}`} aria-label="Open menu"
                aria-haspopup="dialog" aria-expanded={open} aria-controls="site-menu"
                onClick={() => disc.current && disc.current.show()}>
          <FlagIcon />
        </button>
        </div>
      </header>

      <BoxMenu ref={disc} onApply={openApply} onOpenChange={setOpen} returnFocus={menuBtn} />
    </>
  )
}
