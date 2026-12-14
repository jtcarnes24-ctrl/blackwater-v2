import { useEffect, useRef, useState } from 'react'

/**
 * Shared hero for every inner page (Dec 14 2026, Jack's "HARUN" reference).
 * Black screen, the page's own name huge and centred in the site title font,
 * one small label above its left end and one below its right end, social
 * icons bottom left (with the service's orb on service pages) and a vertical
 * "Scroll" marker bottom right. Replaces the Nov 27 photo heroes; their
 * photos, facts and paragraphs stay in pageHeroes.js but are not shown.
 *
 * Props used: name (big word), title (h1 for screen readers and search),
 * kicker (top-left label), meta[1] (bottom-right label), orb.
 */
export function PageHero({ name, word, title, kicker, meta = [], orb }) {
  const rootRef = useRef(null)
  const big = name || word
  const sub = meta[1] || meta[0]

  // The service orb loops only while the hero is on screen; otherwise, and
  // under reduced motion, it shows its still frame.
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = rootRef.current
    if (!el || !orb) return
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [orb])

  // One size for every page; a long name ("Landing Pages") shrinks to fit.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const fit = () => {
      const W = el.clientWidth, H = el.clientHeight
      let size = Math.min(W * (W < 768 ? 0.2 : 0.125), H * 0.22)
      el.style.setProperty('--ph-size', `${size}px`)
      const w = el.querySelector('.ph-word-text').getBoundingClientRect().width
      const max = W * (W < 768 ? 0.88 : 0.84)
      if (w > max) { size *= max / w; el.style.setProperty('--ph-size', `${size}px`) }
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    requestAnimationFrame(() => el.classList.add('is-in'))
    return () => ro.disconnect()
  }, [big])

  return (
    <section ref={rootRef} className="ph" aria-label={title}>
      <style>{CSS}</style>

      <div className="ph-center">
        <p className="ph-top" aria-hidden="true">{kicker}</p>
        <h1 style={SR}>{title}</h1>
        <p className="ph-word" aria-hidden="true"><span className="ph-word-text">{big}</span></p>
        {sub && <p className="ph-sub" aria-hidden="true">{sub}</p>}
      </div>

      <ul className="ph-social" aria-label="Social links">
        {orb && (
          <li className="ph-orb" aria-hidden="true">
            <picture>
              <source srcSet={`/orbs/sm/${orb}-still.webp`} media="(prefers-reduced-motion: reduce)" />
              <img src={`/orbs/sm/${orb}${live ? '' : '-still'}.webp`} alt="" width="40" height="40" decoding="async" />
            </picture>
          </li>
        )}
        <li>
          <a href="https://www.instagram.com/blackwatermrkting/" target="_blank" rel="noreferrer" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
        </li>
        <li>
          <a href="https://www.youtube.com/@thejackcarnes" target="_blank" rel="noreferrer" aria-label="YouTube">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="M10 9.2v5.6l5-2.8z" fill="currentColor" stroke="none" />
            </svg>
          </a>
        </li>
      </ul>

      <p className="ph-scroll" aria-hidden="true"><span>Scroll</span><i /></p>
    </section>
  )
}

const SR = { position: 'absolute', margin: 0, width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }

const CSS = `
.ph { --ph-pad:clamp(1.25rem,2.8vw,2.5rem); --ph-size:min(12.5vw, 22vh);
      position:relative; height:100svh; min-height:560px; max-height:1100px; overflow:hidden; background:#080808; color:#fff;
      display:grid; place-items:center; font-family:'Space Grotesk',sans-serif; }
.ph p, .ph ul { margin:0; }
.ph ul { list-style:none; padding:0; }

.ph-center { position:relative; display:flex; flex-direction:column; align-items:center; }
.ph-word { margin:0; font-family:'Inter',system-ui,sans-serif; font-weight:600; text-transform:uppercase; white-space:nowrap;
           font-size:var(--ph-size); line-height:.8; letter-spacing:-.035em; color:#fff; }
.ph-top, .ph-sub { font-size:clamp(.6rem,.75vw,.72rem); letter-spacing:.2em; text-transform:uppercase; color:rgba(255,255,255,.5); white-space:nowrap; }
.ph-top { align-self:flex-start; margin:0 0 calc(var(--ph-size) * .14) calc(var(--ph-size) * .32) !important; }
.ph-sub { align-self:flex-end; margin:calc(var(--ph-size) * .16) calc(var(--ph-size) * .02) 0 0 !important; }

.ph-social { position:absolute; left:var(--ph-pad); bottom:clamp(1.5rem,5vh,3rem); display:flex; flex-direction:column; align-items:center; gap:.9rem; }
.ph-social a { position:relative; display:grid; place-items:center; width:24px; height:24px; color:rgba(255,255,255,.75); transition:color .2s; }
.ph-social a::before { content:''; position:absolute; inset:-10px; }
@media (hover:hover) { .ph-social a:hover { color:#fff; } }
.ph-orb img { display:block; width:40px; height:40px; object-fit:contain; }

.ph-scroll { position:absolute; right:var(--ph-pad); bottom:clamp(1.5rem,5vh,3rem); display:flex; flex-direction:column; align-items:center; gap:.8rem;
             font-size:.6rem; letter-spacing:.22em; text-transform:uppercase; color:rgba(255,255,255,.5); }
.ph-scroll span { writing-mode:vertical-rl; transform:rotate(180deg); }
.ph-scroll i { display:block; width:1px; height:2.4rem; background:rgba(255,255,255,.35); }

/* Entrance: word rises in, labels and corners follow */
.ph-word, .ph-top, .ph-sub, .ph-social, .ph-scroll { opacity:0; transform:translateY(14px);
  transition:opacity .9s ease, transform 1.1s cubic-bezier(.16,1,.3,1); }
.ph.is-in :is(.ph-word, .ph-top, .ph-sub, .ph-social, .ph-scroll) { opacity:1; transform:none; }
.ph.is-in :is(.ph-top, .ph-sub) { transition-delay:.35s; }
.ph.is-in :is(.ph-social, .ph-scroll) { transition-delay:.6s; }
@media (prefers-reduced-motion: reduce) {
  .ph-word, .ph-top, .ph-sub, .ph-social, .ph-scroll { transition:none; transform:none; opacity:1; }
}
`

export default PageHero
