import { useEffect, useRef, useState } from 'react'
import { SERVICES } from '../lib/services'

/**
 * Homepage services block (Dec 14 2026), laid out after Jack's "OUR SERVICES"
 * bento reference: big heading, copy left and a pill + circle-arrow button
 * right, then five outlined rounded boxes in that exact arrangement:
 *
 *   [ 01 tall ][ 02 wide          ]
 *   [        ][ 04     ][ view all ]
 *   [ 03 white ][        ][        ]
 *
 * The little numbered circles in each box's corner are the service orbs.
 * The four shown are the ones online store owners ask for most; the rest
 * are one click away on /services/: the fifth box is that link (Dec 14:
 * it used to hold a big orb).
 *
 * Orbs play their animated loop only while the section is on screen (and
 * never under reduced motion); otherwise they show a still frame.
 */
const PICK = [
  ['/services/paid-ads/', 'a'],
  ['/services/creative-strategy/', 'b'],
  ['/services/landing-pages/', 'c'],
  ['/services/email-sms/', 'd'],
]
const CARDS = PICK.map(([href, area], i) => ({ ...SERVICES.find((s) => s.href === href), area, num: `0${i + 1}` }))

function Orb({ name, size, live, className }) {
  return (
    <picture className={className} aria-hidden="true">
      <source srcSet={`/orbs/sm/${name}-still.webp`} media="(prefers-reduced-motion: reduce)" />
      <img src={`/orbs/sm/${name}${live ? '' : '-still'}.webp`} alt="" width={size} height={size} loading="lazy" decoding="async" />
    </picture>
  )
}

export function ServicesSection() {
  const ref = useRef(null)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} id="services" className="sb" aria-labelledby="sb-title">
      <style>{CSS}</style>
      <div className="sb-wrap">
        <header className="sb-head">
          <h2 id="sb-title" className="sb-h">Our <span className="emph">services</span></h2>
          <div className="sb-row">
            <p className="sb-lede">Ads, websites, emails and texts. One team does it all, so nothing gets missed between six different companies.</p>
            <a className="sb-more" href="/services/">
              <span className="sb-pill">View all services</span>
              <span className="sb-circle" aria-hidden="true">→</span>
            </a>
          </div>
        </header>

        <div className="sb-grid">
          {CARDS.map((c) => (
            <a key={c.href} href={c.href} className={`sb-box sb-${c.area}`}>
              <Orb name={c.orb} size={44} live={live} className="sb-chip" />
              <div className="sb-text">
                <h3>{c.label}</h3>
                <p>{c.p}</p>
              </div>
            </a>
          ))}
          <a href="/services/" className="sb-box sb-e">
            <span className="sb-go" aria-hidden="true">→</span>
            <div className="sb-text">
              <h3>View all services</h3>
              <p>Funnels, CRM, B2B and the rest of what we do.</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  )
}

const CSS = `
.sb { background:#080808; color:#fff; padding:clamp(5rem,10vw,8rem) clamp(1.25rem,5vw,4rem); }
.sb-wrap { max-width:1240px; margin:0 auto; }
.sb-h { margin:0 0 clamp(1.25rem,2.5vw,2rem); font-family:'Inter',system-ui,sans-serif; font-weight:500; text-transform:uppercase;
        font-size:clamp(2.6rem,6.4vw,5.6rem); line-height:.95; letter-spacing:-.04em; }
.sb-h .emph { text-transform:none; letter-spacing:-.01em; }
.sb-row { display:flex; align-items:flex-end; justify-content:space-between; gap:2rem; margin-bottom:clamp(2rem,4vw,3rem); }
.sb-lede { margin:0; max-width:46ch; font-family:'Space Grotesk',sans-serif; font-size:clamp(.88rem,1vw,.98rem); line-height:1.6; color:rgba(255,255,255,.68); }
.sb-more { display:inline-flex; align-items:center; gap:.35rem; text-decoration:none; flex-shrink:0; }
.sb-pill { display:inline-flex; align-items:center; height:2.6rem; padding:0 1.6rem; border-radius:999px; background:#fff; color:#080808;
           font-family:'Space Grotesk',sans-serif; font-size:.85rem; font-weight:500; transition:background .2s; }
.sb-circle { display:grid; place-items:center; width:2.6rem; height:2.6rem; border-radius:50%; border:1px solid rgba(255,255,255,.55); color:#fff;
             font-size:1rem; transition:background .2s, color .2s, transform .3s cubic-bezier(.22,1,.36,1); }
@media (hover:hover) { .sb-more:hover .sb-circle { background:#fff; color:#080808; transform:rotate(-45deg); } .sb-more:hover .sb-pill { background:#e4e4e4; } }
.sb-more:focus-visible { outline:2px solid #fff; outline-offset:4px; border-radius:999px; }

/* The reference's arrangement: left column 40%, right column split in two */
.sb-grid { display:grid; gap:clamp(.75rem,1.2vw,1rem);
           grid-template-columns:1.3fr 1fr 1fr;
           grid-template-rows:minmax(14rem,auto) 5rem minmax(13.5rem,auto);
           grid-template-areas:"a b b" "a d e" "c d e"; }
.sb-a { grid-area:a; } .sb-b { grid-area:b; } .sb-c { grid-area:c; } .sb-d { grid-area:d; } .sb-e { grid-area:e; }
.sb-box { position:relative; display:flex; flex-direction:column; justify-content:space-between; gap:1.5rem; min-width:0;
          padding:clamp(1.1rem,1.6vw,1.5rem); border:1px solid rgba(255,255,255,.38); border-radius:16px; color:#fff; text-decoration:none;
          transition:border-color .25s, background .25s, transform .35s cubic-bezier(.22,1,.36,1); }
a.sb-box:hover { border-color:#fff; background:rgba(255,255,255,.03); }
a.sb-box:focus-visible { outline:2px solid #fff; outline-offset:3px; }
.sb-c { background:#fff; color:#080808; border-color:#fff; }
a.sb-c:hover { background:#ececec; }
.sb-chip img { display:block; width:44px; height:44px; object-fit:contain; }
.sb-text h3 { margin:0 0 .55rem; font-family:'Inter',system-ui,sans-serif; font-weight:500; font-size:clamp(.95rem,1.2vw,1.1rem);
              text-transform:uppercase; letter-spacing:.01em; }
.sb-text p { margin:0; max-width:44ch; font-family:'Space Grotesk',sans-serif; font-size:clamp(.8rem,.9vw,.86rem); line-height:1.55; color:rgba(255,255,255,.68); }
.sb-c .sb-text p { color:rgba(8,8,8,.68); }
.sb-go { display:grid; place-items:center; width:44px; height:44px; border-radius:50%; border:1px solid rgba(255,255,255,.55);
         font-size:1.05rem; transition:background .25s, color .25s, transform .35s cubic-bezier(.22,1,.36,1); }
@media (hover:hover) { .sb-e:hover .sb-go { background:#fff; color:#080808; transform:rotate(-45deg); } }

@media (max-width:899px) {
  .sb-row { flex-direction:column; align-items:flex-start; }
  .sb-grid { grid-template-columns:1fr 1fr; grid-template-rows:none; grid-template-areas:"a a" "b b" "c c" "d e"; }
  .sb-box { min-height:13rem; }
}
@media (max-width:559px) {
  .sb-grid { grid-template-columns:1fr; grid-template-areas:"a" "b" "c" "d" "e"; }
  .sb-box { min-height:11.5rem; }
}
`
