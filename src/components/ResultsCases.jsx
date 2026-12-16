import { useApply } from './ui/ApplyModal'

/**
 * Results page case studies (Dec 15 2026), replacing the testimonials.
 * Same outlined-box bento as the homepage services block (Jack's "OUR
 * SERVICES" reference), so the two read as one site:
 *
 *   [ 01 tall ][ 02 wide            ]
 *   [         ][ 04      ][ store   ]
 *   [ 03 white ][         ][ dashboard ]
 *
 * Every number below is read straight off the screenshot it sits on
 * (Ads Manager totals: amount spent, purchase value, ROAS; Shopify: total
 * sales and orders for the period shown). No brand names anywhere.
 *
 * The "stuck" and "did" lines were written per card from Jack's brief
 * (creative diversity, creators, no proven system, no winning creatives)
 * and confirmed true for each account by Jack on Dec 15 2026.
 */

const GROUPS = [
  [
    { area: 'a', img: '/results/result-8.webp', w: 670, h: 350, spent: '$6,857', made: '$88,913', roas: '12.97x',
      stuck: 'Running the same few ads until they burned out.',
      did: 'Built a weekly creative test and pushed budget into the winners. 875 sales at $7.84 each.' },
    { area: 'b', img: '/results/result-9.webp', w: 1534, h: 500, spent: '$1,645', made: '$20,664', roas: '12.56x',
      stuck: 'No proven way to find winning ads, so every launch was a guess.',
      did: 'Tested new hooks every week and kept only the ads that paid back.' },
    { area: 'c', img: '/results-tunnel/r29.webp', w: 760, h: 445, spent: '$18,032', made: '$55,926', roas: '3.10x',
      stuck: 'Could not find creators who made ads that actually sold.',
      did: 'Set up a creator pipeline and wrote the brief for every video.' },
    { area: 'd', img: '/results-tunnel/r22.webp', w: 610, h: 455, spent: '$12,496', made: '$38,768', roas: '3.10x',
      stuck: 'Every ad looked the same, so costs kept climbing.',
      did: 'Added new angles and formats so Meta could reach new buyers.' },
    { area: 'e', store: true, img: '/results-tunnel/r42.webp', w: 760, h: 511, big: '$221,352', line: 'In store sales in 30 days, up 74%. 1,022 orders.' },
  ],
  [
    { area: 'b', img: '/results-tunnel/r31.webp', w: 760, h: 447, spent: '$7,996', made: '$25,826', roas: '3.23x',
      stuck: 'Guessing at what to say in the ads.',
      did: 'Pulled angles from real customer reviews and turned them into new ads.' },
    { area: 'a', img: '/results-tunnel/r19.webp', w: 729, h: 525, spent: '$8,273', made: '$26,959', roas: '3.26x',
      stuck: 'Spend kept going up. Sales did not.',
      did: 'Cut losing ads fast and rebuilt the account around what was working.' },
    { area: 'd', img: '/results-tunnel/r30.webp', w: 760, h: 438, spent: '$8,120', made: '$25,599', roas: '3.15x',
      stuck: 'Not enough new creative to keep the account fresh.',
      did: 'Made more ads every week, in more formats, so winners kept coming.' },
    { area: 'c', img: '/results-tunnel/r33.webp', w: 760, h: 476, spent: '$814', made: '$4,645', roas: '5.71x',
      stuck: 'Small budget, no room to waste a dollar.',
      did: 'Put the whole budget behind a few proven ads instead of spreading it thin.' },
    { area: 'e', store: true, img: '/results-tunnel/r36.webp', w: 760, h: 508, big: '$110,291', line: 'In store sales in 30 days, up 66%. 917 orders.' },
  ],
]

/* Dec 15 2026: the rest of the solid screenshots, numbers only. No "stuck"
   or "did" lines here: those were confirmed per account by Jack, and these
   accounts were not, so nothing is said about them beyond the screenshot.
   Every figure is read off the image (Shopify comparison is the period
   before, as Shopify shows it). Left out on purpose: tables with no totals
   or tiny spend, a dashboard showing chargebacks, a 2024 one with 21 orders,
   two copies of one chart with different totals (r15/r16), and the dark
   Shopify set whose +46% and +56% repeat across different stores. */
const MORE = [
  { store: true, light: true, img: '/results-tunnel/r28.webp', w: 760, h: 544, big: '$103,054', line: 'In store sales in 30 days, up 56% on the 30 days before.' },
  { img: '/results-tunnel/r27.webp', w: 760, h: 474, spent: '$846', made: '$3,675', roas: '4.35x' },
  { store: true, light: true, img: '/results-tunnel/r25.webp', w: 760, h: 517, big: '$7,079', line: 'In store sales in one day, up 265% on the day before.' },
  { img: '/results-tunnel/r32.webp', w: 760, h: 412, spent: '$586', made: '$2,884', roas: '4.92x' },
  { store: true, light: true, img: '/results/result-2.webp', w: 736, h: 640, big: '$7,659', line: 'In store sales in one day, up 25%. 159 orders.' },
  { store: true, light: true, img: '/results/result-5.webp', w: 552, h: 411, big: '$5,440', line: 'In store sales in one day, up 58%.' },
]

let n = 0
const NUMBERED = GROUPS.map((g) => g.map((c) => (c.store ? c : { ...c, num: String(++n).padStart(2, '0') })))
const MORE_NUMBERED = MORE.map((c) => (c.store ? c : { ...c, num: String(++n).padStart(2, '0') }))

function Card(c) {
  if (c.store) {
    return (
      <article className={`rc-box${c.area ? ` rc-${c.area}` : ''} rc-store`}>
        <span className="rc-tag">Shopify</span>
        <div className="rc-text rc-text-top">
          <h3 className="rc-big">{c.big}</h3>
          <p>{c.line}</p>
        </div>
        <img className={`rc-shot${c.light ? '' : ' dark'} rc-shot-end`} src={c.img} width={c.w} height={c.h} alt={`Shopify dashboard showing ${c.big} in total sales`} loading="lazy" decoding="async" />
      </article>
    )
  }
  return (
    <article className={`rc-box${c.area ? ` rc-${c.area}` : ''}`}>
      <div className="rc-top">
        <span className="rc-num">{c.num}</span>
        <span className="rc-roas">{c.roas} ROAS</span>
      </div>
      <img className="rc-shot" src={c.img} width={c.w} height={c.h} alt={`Ads Manager: ${c.spent} spent, ${c.made} in sales`} loading="lazy" decoding="async" />
      <div className="rc-text">
        <h3>{c.spent} spent <span aria-hidden="true">→</span><span className="sr-only">,</span> {c.made} in sales</h3>
        {c.stuck && (
          <dl>
            <div><dt>Stuck on</dt><dd>{c.stuck}</dd></div>
            <div><dt>What we did</dt><dd>{c.did}</dd></div>
          </dl>
        )}
      </div>
    </article>
  )
}

export function ResultsCases() {
  const { openApply } = useApply()
  return (
    <section id="case-studies" className="rc" aria-labelledby="rc-title">
      <style>{CSS}</style>
      <div className="rc-wrap">
        <header className="rc-head">
          <h2 id="rc-title" className="rc-h">Case <span className="emph">studies</span></h2>
          <div className="rc-row">
            <p className="rc-lede">Real screenshots from client ad accounts and stores. Brand names hidden, numbers as they are. What they spent, what it made, and what we changed.</p>
            <button type="button" className="rc-more" onClick={openApply}>
              <span className="rc-pill">Apply now</span>
              <span className="rc-circle" aria-hidden="true">→</span>
            </button>
          </div>
        </header>
        {NUMBERED.map((g, i) => (
          <div key={i} className={`rc-grid${i % 2 ? ' flip' : ''}`}>
            {g.map((c) => <Card key={c.img} {...c} />)}
          </div>
        ))}
        <h3 className="rc-sub">More results</h3>
        <div className="rc-grid-more">
          {MORE_NUMBERED.map((c) => <Card key={c.img} {...c} />)}
        </div>
      </div>
    </section>
  )
}

const CSS = `
.rc { background:#080808; color:#fff; padding:clamp(5rem,10vw,8rem) clamp(1.25rem,5vw,4rem); }
.rc-wrap { max-width:1240px; margin:0 auto; }
.rc-h { margin:0 0 clamp(1.25rem,2.5vw,2rem); font-family:'Inter',system-ui,sans-serif; font-weight:500; text-transform:uppercase;
        font-size:clamp(2.6rem,6.4vw,5.6rem); line-height:.95; letter-spacing:-.04em; }
.rc-h .emph { text-transform:none; letter-spacing:-.01em; }
.rc-row { display:flex; align-items:flex-end; justify-content:space-between; gap:2rem; margin-bottom:clamp(2rem,4vw,3rem); }
.rc-lede { margin:0; max-width:50ch; font-family:'Space Grotesk',sans-serif; font-size:clamp(.88rem,1vw,.98rem); line-height:1.6; color:rgba(255,255,255,.68); }
.rc-more { display:inline-flex; align-items:center; gap:.35rem; flex-shrink:0; border:0; padding:0; background:none; cursor:pointer; }
.rc-pill { display:inline-flex; align-items:center; height:2.6rem; padding:0 1.6rem; border-radius:999px; background:#fff; color:#080808;
           font-family:'Space Grotesk',sans-serif; font-size:.85rem; font-weight:500; transition:background .2s; }
.rc-circle { display:grid; place-items:center; width:2.6rem; height:2.6rem; border-radius:50%; border:1px solid rgba(255,255,255,.55); color:#fff;
             font-size:1rem; transition:background .2s, color .2s, transform .3s cubic-bezier(.22,1,.36,1); }
@media (hover:hover) { .rc-more:hover .rc-circle { background:#fff; color:#080808; transform:rotate(-45deg); } .rc-more:hover .rc-pill { background:#e4e4e4; } }
.rc-more:focus-visible { outline:2px solid #fff; outline-offset:4px; border-radius:999px; }

.rc-grid { display:grid; gap:clamp(.75rem,1.2vw,1rem); grid-template-columns:1.3fr 1fr 1fr;
           grid-template-areas:"a b b" "a d e" "c d e"; }
.rc-grid + .rc-grid { margin-top:clamp(.75rem,1.2vw,1rem); }
.rc-grid.flip { grid-template-columns:1fr 1fr 1.3fr; grid-template-areas:"b b a" "e d a" "e d c"; }
.rc-a { grid-area:a; } .rc-b { grid-area:b; } .rc-c { grid-area:c; } .rc-d { grid-area:d; } .rc-e { grid-area:e; }

.rc-box { display:flex; flex-direction:column; gap:1.1rem; min-width:0; padding:clamp(1rem,1.5vw,1.4rem);
          border:1px solid rgba(255,255,255,.38); border-radius:16px; transition:border-color .25s; }
@media (hover:hover) { .rc-box:hover { border-color:#fff; } }
.rc-c { background:#fff; color:#080808; border-color:#fff; }
.rc-top { display:flex; align-items:center; justify-content:space-between; gap:1rem; }
.rc-num { display:grid; place-items:center; width:30px; height:30px; border-radius:50%; background:#fff; color:#080808;
          font:600 .7rem/1 'Inter',system-ui,sans-serif; }
.rc-c .rc-num { background:#080808; color:#fff; }
.rc-roas, .rc-tag { font:500 .64rem/1 ui-monospace,'SF Mono',Menlo,Consolas,monospace; letter-spacing:.16em; text-transform:uppercase;
                    padding:.5rem .7rem; border-radius:999px; border:1px solid currentColor; opacity:.75; }
.rc-tag { align-self:flex-start; }
.rc-shot { display:block; width:100%; height:auto; max-height:15rem; object-fit:contain; object-position:left top;
           background:#fff; border-radius:10px; }
.rc-c .rc-shot { box-shadow:0 0 0 1px rgba(8,8,8,.1); }
.rc-shot.dark { background:#000; max-height:none; }
.rc-b .rc-shot { max-height:12rem; }
.rc-text { margin-top:auto; }
.rc-text-top { margin-top:0; }
.rc-shot-end { margin-top:auto; }
.rc-text h3 { margin:0 0 .8rem; font-family:'Inter',system-ui,sans-serif; font-weight:500; font-size:clamp(1rem,1.35vw,1.2rem);
              letter-spacing:-.01em; line-height:1.25; }
.rc-text .rc-big { font-size:clamp(1.8rem,3vw,2.6rem); letter-spacing:-.035em; margin-bottom:.4rem; }
.rc-text p { margin:0; font-family:'Space Grotesk',sans-serif; font-size:clamp(.8rem,.9vw,.86rem); line-height:1.55; color:rgba(255,255,255,.68); }
.rc-text dl { margin:0; display:grid; gap:.55rem; }
.rc-text dt { font:500 .6rem/1 ui-monospace,'SF Mono',Menlo,Consolas,monospace; letter-spacing:.18em; text-transform:uppercase; opacity:.5; margin-bottom:.3rem; }
.rc-text dd { margin:0; font-family:'Space Grotesk',sans-serif; font-size:clamp(.8rem,.9vw,.86rem); line-height:1.5; color:rgba(255,255,255,.72); }
.rc-c .rc-text dd { color:rgba(8,8,8,.72); }
.rc-sub { margin:clamp(3rem,6vw,4.5rem) 0 clamp(1rem,2vw,1.5rem); font:500 .7rem/1 ui-monospace,'SF Mono',Menlo,Consolas,monospace;
          letter-spacing:.18em; text-transform:uppercase; color:rgba(255,255,255,.55); }
.rc-grid-more { display:grid; gap:clamp(.75rem,1.2vw,1rem); grid-template-columns:repeat(3, 1fr); }
.rc-grid-more .rc-shot { max-height:13rem; }
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }

@media (max-width:899px) {
  .rc-grid-more { grid-template-columns:1fr 1fr; }
  .rc-row { flex-direction:column; align-items:flex-start; }
  .rc-grid, .rc-grid.flip { grid-template-columns:1fr 1fr; grid-template-areas:"a a" "b b" "c d" "e e"; }
}
@media (max-width:559px) {
  .rc-grid, .rc-grid.flip { grid-template-columns:1fr; grid-template-areas:"a" "b" "c" "d" "e"; }
  .rc-shot { max-height:13rem; }
  .rc-grid-more { grid-template-columns:1fr; }
}
`
