/**
 * Crawlable internal linking.
 *
 * The nav's links live inside an AnimatePresence overlay that is only mounted
 * while the menu is open, so a crawler parsing the page finds none of them.
 * Without this footer every page except the homepage would be orphaned and
 * discoverable only through the sitemap. Plain <a> tags, always in the DOM.
 */
import { useApply } from './ui/ApplyModal'

const GROUPS = [
  {
    heading: 'Services',
    links: [
      { label: 'All Services', href: '/services/' },
      { label: 'Paid Ads', href: '/services/paid-ads/' },
      { label: 'Funnel Creation', href: '/services/funnels/' },
      { label: 'Ad Creative', href: '/services/creative-strategy/' },
      { label: 'Email & SMS', href: '/services/email-sms/' },
      { label: 'B2B Marketing', href: '/services/b2b-marketing/' },
      { label: 'CRM & Conversion', href: '/services/crm-cro/' },
      { label: 'Web Design & Landing Pages', href: '/services/landing-pages/' },
    ],
  },
  {
    heading: 'Agency',
    links: [
      { label: 'Home', href: '/' },
      { label: 'The Method', href: '/the-method/' },
      { label: 'About Us', href: '/about/' },
      { label: 'Results', href: '/results/' },
      { label: 'Contact', href: '/contact/' },
    ],
  },
]

export function Footer() {
  const { openApply } = useApply()
  return (
    <footer style={{ background: '#080808', color: '#fff', padding: 'clamp(3rem,6vw,5rem) clamp(1.5rem,5vw,4rem) 2.5rem' }}>
      <style>{`
        .ft-grid { max-width:1240px; margin:0 auto; display:flex; flex-wrap:wrap; gap:clamp(2rem,6vw,5rem); }
        .ft-col h3 { font-family:'Space Grotesk',sans-serif; font-size:.7rem; letter-spacing:.2em; text-transform:uppercase; color:rgba(255,255,255,.5); font-weight:600; margin:0 0 1rem; }
        .ft-col a { display:block; font-family:'Space Grotesk',sans-serif; font-size:.95rem; color:rgba(255,255,255,.82); text-decoration:none; margin-bottom:.6rem; transition:color .2s; }
        .ft-col a:hover { color:#fff; }
        @media (pointer:coarse) { .ft-col a { padding:.42rem 0; margin-bottom:0; } .ft-base a { display:inline-block; padding:.6rem 0; } }
        .ft-base { max-width:1240px; margin:clamp(2.5rem,5vw,3.5rem) auto 0; padding-top:1.5rem; border-top:1px solid rgba(255,255,255,.12);
                   display:flex; flex-wrap:wrap; gap:1rem; justify-content:space-between; align-items:center;
                   font-family:'Space Grotesk',sans-serif; font-size:.8rem; color:rgba(255,255,255,.55); }
        .ft-base a { color:rgba(255,255,255,.55); text-decoration:none; }
        /* Dec 14 2026: the big "Let's grow your brand." block above the footer
           was removed from every page but /contact/; the apply button lives
           here instead, in the hero's square white mono style. */
        .ft-cta { margin-left:auto; display:flex; flex-direction:column; align-items:flex-start; gap:1rem; max-width:22rem; }
        .ft-cta p { margin:0; font-family:'Space Grotesk',sans-serif; font-size:.95rem; line-height:1.55; color:rgba(255,255,255,.72); }
        .ft-apply { display:inline-flex; align-items:center; gap:.7rem; border:0; border-radius:3px; background:#fff; color:#000; cursor:pointer;
                    font:500 .74rem/1 'Inter',sans-serif; letter-spacing:.12em; text-transform:uppercase;
                    padding:1rem 1.5rem; transition:background .2s ease; }
        .ft-apply:hover { background:#d9dfe6; }
        .ft-apply i { font-style:normal; transition:transform .25s ease; }
        .ft-apply:hover i { transform:translateX(3px); }
        @media (max-width:699px) { .ft-cta { margin-left:0; } }
        .ft-base a:hover { color:#fff; }

        /* Dec 15 2026 (Jack): the sign-off is the hero's mark, not the
           BlackWater wordmark. Same treatment as the hero: Jack's own
           artwork (/brand/mark-bold.webp) as a mask, the top standing sharp,
           the bottom sinking behind frosted glass, and the floor of the page
           cutting it off. Frost = a blurred copy clipped below the glass
           line (no live backdrop-filter, same as the hero speed pass). */
        .ft-mark {
          --mw: min(62vw, 34rem);
          position: relative;
          height: calc(var(--mw) * 1114 / 1200 * .96);
          margin: clamp(2.5rem,6vw,4rem) calc(-1 * clamp(1.5rem,5vw,4rem)) -2.5rem;
          overflow: hidden;
        }
        .ft-mark-in { position:absolute; left:50%; top:0; width:var(--mw); aspect-ratio:1200 / 1114; transform:translateX(-50%); }
        .ft-sharp, .ft-frost { position:absolute; inset:0; }
        .ft-mark-in i { position:absolute; inset:0; background:#f2f0ec;
          -webkit-mask:url(/brand/mark-bold.webp) center / contain no-repeat; mask:url(/brand/mark-bold.webp) center / contain no-repeat; }
        .ft-sharp { clip-path:inset(0 0 26% 0); }
        .ft-frost { filter:blur(24px); clip-path:inset(74% -200px -400px -200px); }
        .ft-glass { position:absolute; left:0; right:0; bottom:0; top:calc(var(--mw) * 1114 / 1200 * .74); z-index:1;
          background:rgba(255,255,255,.03); border-top:1px solid rgba(255,255,255,.07); }
      `}</style>

      <div className="ft-grid">
        {GROUPS.map((g) => (
          <nav className="ft-col" key={g.heading} aria-label={g.heading}>
            <h3>{g.heading}</h3>
            {g.links.map((l) => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
          </nav>
        ))}
        <div className="ft-cta">
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '.7rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,.5)', fontWeight: 600, margin: 0 }}>Work with us</h3>
          <p>Tell us about your store and we'll see if we're a fit.</p>
          <button type="button" className="ft-apply" onClick={openApply}>Apply now <i aria-hidden="true">→</i></button>
        </div>
      </div>

      <div className="ft-base">
        <span>© 2026 BlackWater Marketing</span>
        <span style={{ display: 'flex', gap: '1.25rem' }}>
          <a href="/privacy.html">Privacy</a>
          <a href="https://www.instagram.com/blackwatermrkting/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.instagram.com/thejackcarnes/" target="_blank" rel="noopener noreferrer">@thejackcarnes</a>
        </span>
      </div>

      <div className="ft-mark" aria-hidden="true">
        <div className="ft-mark-in"><div className="ft-sharp"><i /></div><div className="ft-frost"><i /></div></div>
        <div className="ft-glass" />
      </div>
    </footer>
  )
}
