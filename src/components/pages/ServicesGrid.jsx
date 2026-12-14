import { useEffect, useRef, useState } from 'react'
import { LiquidButton } from '../ui/LiquidButton'
import { useApply } from '../ui/ApplyModal'

/**
 * Services grid.
 *
 * Layout follows the reference Jack supplied: a header with an oversized
 * caps heading and a serif-italic second line, supporting copy left and a
 * pill CTA right, then a bordered 3x2 grid. Each cell carries a swatch and
 * category label, an animated orb, a two-line uppercase
 * heading, and a short paragraph.
 *
 * The orbs are looping 3D renders (glass, metal, liquid) in public/orbs/,
 * cut from their backdrops to true alpha and saved as animated WebP, so they
 * sit on the section with no box behind them. Each card gets a different
 * one so the marks read as seven different things rather than one logo
 * repeated. Under reduced motion a single still frame is served instead.
 */
const SERVICES = [
  {
    label: 'Paid Ads', orb: 'iridescent', href: '/services/paid-ads/',
    h1: 'Turn Scrollers Into', h2: 'Paying Customers.',
    p: 'We set up, run and grow your ads on Meta, TikTok and Google. We only spend more once the ads are paying off.',
  },
  {
    label: 'Funnels', orb: 'ribbon', href: '/services/funnels/',
    h1: 'A Clear Path From', h2: 'Ad To Checkout.',
    p: 'Every step between seeing your ad and buying, planned on purpose. Most brands lose more money here than in their ads.',
  },
  {
    label: 'Ad Creative', orb: 'prism', href: '/services/creative-strategy/',
    h1: 'Better Ads Find', h2: 'Better Buyers.',
    p: 'We write the ideas, hooks and scripts for your ads. Today the ad itself decides who sees it, so the ad matters most.',
  },
  {
    label: 'Email & SMS Marketing', orb: 'pearl', href: '/services/email-sms/',
    h1: 'Sell Again To', h2: 'Past Customers.',
    p: 'Emails and texts that bring people back to buy again. Someone who already bought once is the cheapest sale you will ever get.',
  },
  {
    label: 'B2B Marketing', orb: 'chrome', href: '/services/b2b-marketing/',
    h1: 'Reach The Companies', h2: 'That Buy.',
    p: 'Fewer buyers, bigger deals, longer waits. Selling to businesses takes careful targeting, not the mass tactics used for shoppers.',
  },
  {
    label: 'CRM & Conversion', orb: 'gold', href: '/services/crm-cro/',
    h1: 'Fix The Leaks', h2: 'Before You Spend More.',
    p: 'We make sure every lead gets followed up and more visitors buy. Sending more traffic to a leaky site just wastes more money.',
  },
  {
    label: 'Web Design & Landing Pages', orb: 'rock', href: '/services/landing-pages/',
    h1: 'Pages That Turn', h2: 'Clicks Into Sales.',
    p: 'Fast, simple pages built for people coming from your ads. When sales cost too much, the page is often the problem, not the ad.',
  },
]

/* Props exist so the homepage can render the same grid cut to six cards
   with its own heading and a link through to this page. Every default
   reproduces the services page as it was, so that layout is untouched. */
export function ServicesGrid({
  headingLevel = 'h1',
  title = 'Our Marketing',
  emph = 'services',
  lede = 'Everything an online store needs to get more sales, done by one team. Every account follows the same tested playbook.',
  limit,
  footer = null,
}) {
  const Heading = headingLevel
  const { openApply } = useApply()
  const rootRef = useRef(null)
  // Each orb plays only while it is itself near the screen; otherwise it
  // shows its still frame. Seven animated WebPs decoding all the time was
  // steady background work on phones, and on a phone, where the cards stack
  // in one column, only one or two are ever in view (Dec 4 2026: was the
  // whole grid at once).
  const [live, setLive] = useState(() => new Set())
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const orbs = [...root.querySelectorAll('.sg-orb')]
    const io = new IntersectionObserver((entries) => {
      setLive((prev) => {
        const next = new Set(prev)
        entries.forEach((e) => {
          const k = orbs.indexOf(e.target)
          if (e.isIntersecting) next.add(k); else next.delete(k)
        })
        return next
      })
    }, { rootMargin: '120px 0px' })
    orbs.forEach((o) => io.observe(o))
    return () => io.disconnect()
  }, [limit])
  const items = limit ? SERVICES.slice(0, limit) : SERVICES

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const cells = [...root.querySelectorAll('[data-reveal]')]

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cells.forEach((c) => c.setAttribute('data-revealed', 'true'))
      return
    }

    const show = (el, i) => {
      if (el.getAttribute('data-revealed') === 'true') return
      el.style.transitionDelay = `${(i % 3) * 80}ms`
      el.setAttribute('data-revealed', 'true')
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        show(e.target, cells.indexOf(e.target))
        io.unobserve(e.target)
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 })
    cells.forEach((c) => io.observe(c))

    // Anything already in view or scrolled past reveals immediately.
    // Stops listening once every card has shown, instead of measuring all
    // of them on every scroll event for the rest of the visit.
    const sweep = () => {
      let left = 0
      cells.forEach((c, i) => {
        if (c.getAttribute('data-revealed') === 'true') return
        const r = c.getBoundingClientRect()
        if (r.top < window.innerHeight && r.bottom > -1) { show(c, i); io.unobserve(c) }
        else left++
      })
      if (!left) window.removeEventListener('scroll', sweep)
    }
    sweep()
    window.addEventListener('scroll', sweep, { passive: true })

    return () => { io.disconnect(); window.removeEventListener('scroll', sweep) }
  }, [limit])

  return (
    <section ref={rootRef} id="services" aria-label="What we do" style={{ background: '#080808' }}>
      <style>{`
        .sg-wrap { max-width:1240px; margin:0 auto; padding: clamp(7rem,12vw,10rem) clamp(1.5rem,5vw,4rem) clamp(6rem,10vw,9rem); }

        .sg-head { display:grid; gap:2rem; margin-bottom:3.5rem; }
        @media (min-width:900px){ .sg-head { grid-template-columns: 1fr auto; align-items:end; } }
        .sg-eyebrow { font-family:'Space Grotesk',sans-serif; font-size:.7rem; font-weight:600;
                      letter-spacing:.3em; text-transform:uppercase; color:rgba(255,255,255,.45); margin:0 0 1.25rem; }
        .sg-h1 { font-family:'Inter', system-ui, sans-serif; font-weight:800; text-transform:uppercase;
                 font-size:clamp(2.2rem,5.5vw,4rem); line-height:1; letter-spacing:-.03em; color:#fff; margin:0; }
        .sg-h1 .emph { display:block; text-transform:none; }
        .sg-lede { font-family:'Space Grotesk',sans-serif; font-size:clamp(.98rem,1.3vw,1.08rem);
                   line-height:1.65; color:rgba(255,255,255,.62); margin:1.5rem 0 0; max-width:54ch; }

        .sg-grid { display:grid; border:1px solid rgba(255,255,255,.14); }
        @media (min-width:700px){ .sg-grid { grid-template-columns:1fr 1fr; } }
        @media (min-width:1000px){ .sg-grid { grid-template-columns:repeat(3,1fr); } }

        .sg-cell { padding: clamp(1.8rem,3vw,2.6rem);
                   display:flex; flex-direction:column;
                   border-bottom:1px solid rgba(255,255,255,.14);
                   border-right:1px solid rgba(255,255,255,.14);
                   text-decoration:none; display:block; position:relative;
                   transition: background .35s ease;
                   will-change:opacity, transform; }
        .sg-cell:hover { background:rgba(255,255,255,.035); }
        /* A final cell that starts its own row would otherwise sit orphaned
           beside two empty columns. */
        @media (min-width:1000px){
          .sg-cell:last-child:nth-child(3n+1) { grid-column:1 / -1; }
        }
        @media (min-width:700px) and (max-width:999px){
          .sg-cell:last-child:nth-child(2n+1) { grid-column:1 / -1; }
        }

        .sg-label { display:flex; align-items:center; gap:.6rem; margin-bottom:clamp(2rem,4vw,3rem); }
        /* Fixed box so a card's heading sits on the same baseline as its
           neighbours no matter which orb state is inside it. */
        .sg-orb { height:96px; display:flex; align-items:center;
                  margin:0 0 clamp(1.6rem,3vw,2.4rem); }
        .sg-orb img { display:block; width:96px; height:96px; background:none; }
        .sg-swatch { width:9px; height:9px; background:#14477f; flex:none; }
        .sg-label span { font-family:'Space Grotesk',sans-serif; font-size:.62rem; font-weight:600;
                         letter-spacing:.22em; text-transform:uppercase; color:rgba(255,255,255,.62); }

        .sg-title { font-family:'Inter', system-ui, sans-serif; font-weight:700; text-transform:uppercase;
                    font-size:clamp(1rem,1.5vw,1.15rem); line-height:1.25; letter-spacing:-.01em;
                    color:#fff; margin:0 0 .9rem; }
        .sg-title span { display:block; }
        .sg-body { font-family:'Space Grotesk',sans-serif; font-size:.86rem; line-height:1.7;
                   color:rgba(255,255,255,.58); margin:0 0 1.75rem; }
        .sg-more { margin-top:auto; display:inline-flex; align-items:center; gap:.5rem;
                   font-family:'Space Grotesk',sans-serif; font-size:.7rem; font-weight:700;
                   letter-spacing:.18em; text-transform:uppercase; color:#ffffff; }
        .sg-arrow { display:inline-block; transition:transform .3s cubic-bezier(.22,1,.36,1); }
        .sg-cell:hover .sg-arrow, .sg-cell:focus-visible .sg-arrow { transform:translateX(5px); }
        .sg-cell:focus-visible { outline:2px solid #fff; outline-offset:-3px; }

        .sg-foot { display:flex; justify-content:center; margin-top:clamp(2.5rem,5vw,3.5rem); }
        .sg-viewall { display:inline-flex; align-items:center; gap:.6rem;
                      font-family:'Space Grotesk',sans-serif; font-size:.74rem; font-weight:700;
                      letter-spacing:.2em; text-transform:uppercase; color:#fff; text-decoration:none;
                      border:1px solid rgba(255,255,255,.3); border-radius:999px;
                      padding:1.05rem 2.2rem; transition:background .3s ease, border-color .3s ease; }
        .sg-viewall:hover { background:rgba(255,255,255,.07); border-color:#fff; }
        .sg-viewall:focus-visible { outline:2px solid #fff; outline-offset:3px; }
        .sg-viewall:hover .sg-arrow { transform:translateX(5px); }

        [data-reveal] { opacity:0; transform:translateY(20px);
                        transition:opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1); }
        [data-reveal][data-revealed='true'] { opacity:1; transform:translateY(0); }
        @media (prefers-reduced-motion: reduce){ [data-reveal]{ transition:none; } }
      `}</style>

      <div className="sg-wrap">
        <header className="sg-head">
          <div>
            <Heading className="sg-h1">
              {title}
              <span className="emph">{emph}</span>
            </Heading>
            <p className="sg-lede">{lede}</p>
          </div>
          <div>
            <LiquidButton onClick={openApply} variant="solid">Apply Now →</LiquidButton>
          </div>
        </header>

        <div className="sg-grid">
          {items.map((s, k) => (
            <a className="sg-cell" href={s.href} key={s.label} data-reveal>
              <div className="sg-label">
                <span className="sg-swatch" aria-hidden="true" />
                <span>{s.label}</span>
              </div>
              <div className="sg-orb" aria-hidden="true">
                <picture>
                  <source srcSet={`/orbs/${s.orb}-still.webp`} media="(prefers-reduced-motion: reduce)" />
                  <img src={`/orbs/${s.orb}${live.has(k) ? '' : '-still'}.webp`} alt="" width="96" height="96" loading="lazy" decoding="async" />
                </picture>
              </div>
              <h3 className="sg-title">
                <span>{s.h1}</span>
                <span>{s.h2}</span>
              </h3>
              <p className="sg-body">{s.p}</p>
              <span className="sg-more" aria-hidden="true">
                Read more <span className="sg-arrow">→</span>
              </span>
            </a>
          ))}
        </div>

        {footer && <div className="sg-foot">{footer}</div>}
      </div>
    </section>
  )
}
