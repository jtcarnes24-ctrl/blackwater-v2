import { useEffect, useRef } from 'react'

/* Founder section (Dec 14 2026), modelled on Jack's "portfolio hero"
   reference: the full name stacked huge in white, an oval photo sitting
   over the middle of it, and one line underneath. Letters and words blur
   in once when the section scrolls into view.

   Differences from the reference, on purpose:
   - Name is in the site's title font (Inter) per the Dec 14 standing rule,
     not Fira Code, and white instead of lime.
   - No menu / theme toggle / scroll chevron: the site's own header covers it.
   - Everything is sized off the name's font-size (em), so the oval always
     sits in the same place relative to the letters at any screen width.

   Replaces FounderLanyard (the 3D badge) on the homepage, which also drops
   the three.js download from the page. */

const NAME = ['JACK', 'CARNES']
const LINE = "Founder of BlackWater. I don't take on clients I can't actually help."

export function FounderName() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Reduced motion is handled in CSS (everything shows at once).
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-on'); io.disconnect() } }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} id="founder" className="fn" aria-label="Jack Carnes, founder of BlackWater Marketing">
      <style>{`
        .fn { position:relative; background:#000; color:#fff; min-height:100svh; overflow:hidden;
              display:flex; flex-direction:column; align-items:center; justify-content:center;
              padding:clamp(6rem,14vh,9rem) 1rem clamp(4rem,10vh,7rem); }
        .fn-name { position:relative; margin:0; text-align:center; font-family:'Inter', system-ui, sans-serif; font-weight:600;
                   font-size:clamp(4.4rem, 23vw, 13.1rem); line-height:.75; letter-spacing:-.06em; text-transform:uppercase; }
        .fn-row { display:block; white-space:nowrap; }
        .fn-ch { display:inline-block; opacity:0; filter:blur(10px); transform:translateY(-20px);
                 transition:opacity .5s ease-out, filter .5s ease-out, transform .5s ease-out; transition-delay:var(--d); }
        .fn.is-on .fn-ch { opacity:1; filter:blur(0); transform:none; }
        /* Pill frame (rounded-full on a tall box), same proportions as the reference
           (129 x 218 at a 210px name). The photo file is pre-composited on the
           frame's #141414 with a soft oval fade, so its own cut edges never show. */
        .fn-photo { position:absolute; top:50%; left:50%; z-index:1; width:.615em; height:1.04em; margin:-.52em 0 0 -.3075em;
                    border-radius:9999px; overflow:hidden; background:#141414; box-shadow:0 25px 50px -12px rgba(0,0,0,.6);
                    opacity:0; transform:scale(.92); transition:opacity .7s ease-out .35s, transform .7s cubic-bezier(.22,1,.36,1) .35s; }
        .fn.is-on .fn-photo { opacity:1; transform:none; }
        .fn-photo img { display:block; width:100%; height:100%; object-fit:cover; transition:transform .3s ease; }
        .fn-photo:hover img { transform:scale(1.1); }
        .fn-line { margin:clamp(3.5rem,11vh,7rem) auto 0; max-width:34ch; display:flex; flex-wrap:wrap; justify-content:center;
                   font-family:'Space Grotesk', sans-serif; font-size:clamp(.95rem,1.5vw,1.35rem); line-height:1.5; text-align:center;
                   color:#737373; transition:color .3s ease; }
        .fn-line:hover { color:#fff; }
        .fn-w { display:inline-block; white-space:pre; opacity:0; filter:blur(10px); transform:translateY(-20px);
                transition:opacity .5s ease-out, filter .5s ease-out, transform .5s ease-out; transition-delay:var(--d); }
        .fn.is-on .fn-w { opacity:1; filter:blur(0); transform:none; }
        @media (prefers-reduced-motion: reduce) {
          .fn-ch, .fn-w, .fn-photo { transition:none; opacity:1; filter:none; transform:none; }
        }
      `}</style>

      <h2 className="fn-name">
        {NAME.map((word, r) => (
          <span key={word} className="fn-row" aria-hidden="true">
            {[...word].map((c, i) => <span key={i} className="fn-ch" style={{ '--d': `${(r * word.length + i) * 70}ms` }}>{c}</span>)}
          </span>
        ))}
        <span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Jack Carnes</span>
        <span className="fn-photo">
          <img src="/brand/jack-founder.webp" alt="Jack Carnes" width="600" height="1014" loading="lazy" decoding="async" />
        </span>
      </h2>

      <p className="fn-line">
        {LINE.split(' ').map((w, i, a) => (
          <span key={i} className="fn-w" style={{ '--d': `${700 + i * 120}ms` }}>{w}{i < a.length - 1 ? ' ' : ''}</span>
        ))}
      </p>
    </section>
  )
}
