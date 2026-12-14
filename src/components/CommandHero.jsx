import { useEffect } from 'react'
import { useApply } from './ui/ApplyModal'

/* Home hero, option 2 (Dec 13 2026), after the "Dopler" reference Jack sent:
   black page, a centred two-line headline, one small line, a small square
   white button, and the BlackWater mark rising huge out of a hairline grid,
   sharp at the top, the rest seen through frosted glass. Under the line, a
   four-cell row (the services) with light from the mark spilling onto it.

   The look Jack asked for: dark, precise, "an American defence-contractor
   brand, but for marketing". So: mono caps labels, hairline rules, corner
   ticks on the grid, nothing decorative that doesn't line up.

   Headline (Dec 13 2026, Jack picked #1 from the blackwater-copy options,
   built on the Dec 4 owner pain research: paying for months with no results).
   Subline is the live hero's words, unchanged. The mark is
   Jack's own artwork (/brand/mark-bold.webp), never redrawn. */

const CELLS = [
  { n: '01', label: 'Paid Ads', href: '/services/paid-ads/' },
  { n: '02', label: 'Ad Creative', href: '/services/creative-strategy/' },
  { n: '03', label: 'Funnels & Pages', href: '/services/landing-pages/' },
  { n: '04', label: 'Email & SMS', href: '/services/email-sms/' },
]

const Mark = () => <span className="ch-mark" aria-hidden="true" />

export function CommandHero() {
  const { openApply } = useApply()
  // The header logo links to /#hero and, on this page, fires 'bw:hero'
  // (Nav.jsx). Both just mean "back to the top".
  useEffect(() => {
    if (window.location.hash === '#hero') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      window.scrollTo(0, 0)
    }
    const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    window.addEventListener('bw:hero', toTop)
    return () => window.removeEventListener('bw:hero', toTop)
  }, [])
  return (
    <section id="hero" className="ch" aria-label="BlackWater Marketing">
      <style>{`
        .ch { --pad:clamp(1.25rem, 4vw, 4rem); --rule:rgba(255,255,255,.12); --mono:ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
              position:relative; background:#000; color:#fff;
              font-family:'Inter', system-ui, sans-serif; overflow:hidden; isolation:isolate; }

        /* Headline, mark and services row always fit the first screen; the fading column tail sits just below it. */
        .ch-main { height:100svh; min-height:640px; display:flex; flex-direction:column; }
        .ch-copy { position:relative; z-index:2; text-align:center; padding:clamp(6rem, 15vh, 9rem) var(--pad) 0; }
        .ch-tag { margin:0 0 1.6rem; font:500 .66rem/1 var(--mono); letter-spacing:.22em; text-transform:uppercase; color:rgba(255,255,255,.5); }
        .ch-tag b { color:#fff; font-weight:500; }
        .ch-h1 { margin:0 auto; max-width:none; font-family:'Inter', system-ui, sans-serif !important; font-weight:500 !important;
                 text-transform:none !important; font-size:clamp(2.4rem, 5.3vw, 5.2rem); line-height:1; letter-spacing:-.045em; }
        .ch-sub { margin:1.3rem auto 0; max-width:46ch; font-size:clamp(.88rem, 1.05vw, 1rem); line-height:1.55; color:rgba(255,255,255,.62); }
        .ch-btn { margin-top:1.9rem; display:inline-flex; align-items:center; gap:.7rem; border:0; border-radius:3px; background:#fff; color:#000;
                  font:500 .74rem/1 var(--mono); letter-spacing:.12em; text-transform:uppercase; padding:1rem 1.5rem; cursor:pointer;
                  transition:background .2s ease; }
        .ch-btn:hover { background:#d9dfe6; }
        .ch-btn i { font-style:normal; transition:transform .25s ease; }
        .ch-btn:hover i { transform:translateX(3px); }

        /* The mark, sharp, rising behind frosted glass (Jack, Dec 13 2026:
           "it doesn't fade, it's behind something and you still see it").
           Its top stands clear; a pane of frosted glass with a straight top
           edge covers the lower part, and the services row below is the same
           glass, so the rest of the mark still glows through both. */
                /* Sized by the space it has, so on any screen most of the mark stands
           clear and only its last bottom edge sinks behind the glass. */
        .ch-rise { position:relative; flex:1; min-height:190px; margin-top:clamp(1.4rem, 4vh, 3rem); }
        .ch-rise-in { position:absolute; left:50%; top:0; height:104%; aspect-ratio:1200 / 1114; max-width:86vw; transform:translateX(-50%); }
        .ch-mark { position:absolute; inset:0; background:#fff;
                   -webkit-mask:url(/brand/mark-bold.webp) center / contain no-repeat; mask:url(/brand/mark-bold.webp) center / contain no-repeat; }
        /* One pane from its straight top edge down past the services row and
           on below it (the row sits on it, see-through), so there is no seam.
           The section clips it; the tail below fades black back in over it. */
        .ch-glass { position:absolute; left:0; right:0; top:84%; bottom:-100vh; z-index:1;
                    background:rgba(255,255,255,.03); border-top:1px solid rgba(255,255,255,.07); }
        /* Speed pass Dec 13 2026: the frost is no longer a live backdrop-filter
           (re-blurred by the GPU as the page moves, heavy on phones). The mark
           is drawn twice: sharp above the glass line, and a blurred copy below
           it. A filter on a still element is worked out once and cached, and
           the result looks the same. The line sits at 84% of the space, which
           is 84/104 = 80.77% down the mark's own box. */
        .ch-sharp, .ch-frost { position:absolute; inset:0; }
        .ch-sharp { clip-path:inset(0 0 19.23% 0); }
        .ch-frost { filter:blur(28px); clip-path:inset(80.77% -90px -90px -90px); }

        /* The grid. A hairline across the page, four cells, tick marks at the corners. */
        .ch-grid { position:relative; z-index:2; border-top:1px solid var(--rule); }
        .ch-glow { position:absolute; left:50%; top:0; width:min(90vw, 900px); height:340px; transform:translate(-50%, -1px); pointer-events:none; z-index:-1;
                   background:radial-gradient(50% 70% at 50% 0%, rgba(255,255,255,.1), transparent 100%); }
        .ch-row { display:grid; grid-template-columns:repeat(4, 1fr); margin:0 var(--pad); border-left:1px solid var(--rule); }
        .ch-cell { position:relative; display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:1.25rem 1.25rem;
                   border-right:1px solid var(--rule); color:#fff; text-decoration:none; font-size:.92rem; transition:background .25s ease; }
        .ch-cell:hover { background:rgba(255,255,255,.04); }
        .ch-cell span { display:flex; align-items:baseline; gap:.9rem; }
        .ch-cell small { font:500 .62rem/1 var(--mono); letter-spacing:.16em; color:rgba(255,255,255,.45); }
        .ch-cell svg { flex:none; transition:transform .25s ease; }
        .ch-cell:hover svg { transform:translateX(3px); }
        .ch-tick { position:absolute; width:9px; height:9px; pointer-events:none; }
        .ch-tick::before, .ch-tick::after { content:''; position:absolute; background:rgba(255,255,255,.6); }
        .ch-tick::before { left:4px; top:0; width:1px; height:9px; }
        .ch-tick::after { top:4px; left:0; width:9px; height:1px; }
        /* Columns run on below the row and fade out, like the reference's footer grid. */
        /* Glass carries on under here, then black fades back in over it. */
        .ch-tail { position:relative; z-index:2; height:clamp(9rem, 26vh, 17rem); background:linear-gradient(transparent, #000 94%); }
        .ch-cols { height:100%; margin:0 var(--pad); display:grid; grid-template-columns:repeat(4, 1fr); border-left:1px solid var(--rule);
                   -webkit-mask-image:linear-gradient(#000, transparent 80%); mask-image:linear-gradient(#000, transparent 80%); }
        .ch-cols i { border-right:1px solid var(--rule); }

        @media (prefers-reduced-motion: no-preference) {
          .ch [data-in] { opacity:0; transform:translateY(16px); animation:chIn .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay:calc(var(--d, 0) * 1s + .2s); }
          .ch-rise-in { animation:chRise 1.8s cubic-bezier(.2,.7,.2,1) .35s both; }
        }
        @keyframes chIn { to { opacity:1; transform:none; } }
        @keyframes chRise { from { opacity:0; transform:translate(-50%, 22%); } to { opacity:1; transform:translate(-50%, 0); } }

        @media (max-width: 767px) {
          .ch-copy { padding-top:6.5rem; }
          .ch-h1 { font-size:clamp(2.1rem, 9.6vw, 3rem); }
          .ch-h1 br { display:none; }
          .ch-tag-x { display:none; }
          .ch-main { min-height:600px; }
          .ch-tail { height:8rem; }
          .ch-cols { grid-template-columns:repeat(2, 1fr); }
          .ch-row { grid-template-columns:repeat(2, 1fr); }
          .ch-cell { border-bottom:1px solid var(--rule); padding:1.05rem .9rem; font-size:.85rem; }
          .ch-hide-m { display:none; }
        }
      `}</style>

      <div className="ch-main">
      <div className="ch-copy">
        <p className="ch-tag" data-in style={{ '--d': 0 }}><b>BlackWater Marketing</b><span className="ch-tag-x"> &nbsp;/&nbsp; E-commerce growth</span> &nbsp;/&nbsp; U.S.A.</p>
        <h1 className="ch-h1" data-in style={{ '--d': 0.1 }}>Stop paying for ads<br /> that don’t sell.</h1>
        <p className="ch-sub" data-in style={{ '--d': 0.25 }}>We run your ads, make the videos, fix the pages, and emails behind them. One team, start to finish.</p>
        <button type="button" className="ch-btn" onClick={openApply} data-in style={{ '--d': 0.4 }}>Apply now <i aria-hidden="true">→</i></button>
      </div>

      <div className="ch-rise" aria-hidden="true">
        <div className="ch-rise-in"><div className="ch-sharp"><Mark /></div><div className="ch-frost"><Mark /></div></div>
        <div className="ch-glass" />
      </div>

      <div className="ch-grid">
        <div className="ch-glow" aria-hidden="true" />
        <nav className="ch-row" aria-label="Services">
          {CELLS.map((c) => (
            <a key={c.href} className="ch-cell" href={c.href}>
              <span><small>{c.n}</small>{c.label}</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.5 7h11M8 2.5 12.5 7 8 11.5" /></svg>
            </a>
          ))}
        </nav>
        {/* Tick marks where the rule meets the outer columns. */}
        <span className="ch-tick ch-hide-m" style={{ left: 'calc(var(--pad) - 4px)', top: -5 }} aria-hidden="true" />
        <span className="ch-tick ch-hide-m" style={{ right: 'calc(var(--pad) - 5px)', top: -5 }} aria-hidden="true" />
      </div>
      </div>
      <div className="ch-tail" aria-hidden="true"><div className="ch-cols"><i /><i /><i /><i /></div></div>
    </section>
  )
}
