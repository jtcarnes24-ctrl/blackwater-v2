import { useState } from 'react'
import { motion } from 'framer-motion'
import FlowArt, { FlowSection } from './ui/FlowArt'
import { easeOut, viewport } from '../lib/animations'
import { StaggeredText } from './ui/StaggeredText'
import { WarpCarousel, WARP_CAROUSEL_CARDS } from './ui/WarpCarousel'

/* Dec 13 2026: Jack asked for this section to be the Warp Carousel "just like
   this, same colors and everything". Dec 13 2026 later: Jack switched the
   section to black ("change nothing else"), text flipped to white to stay readable.
   Originally the reference's light #f0f0f0 stage and
   its four mesh-gradient cards, kept exactly. Only the words on the cards are
   ours, taken from the pillars below and claims already on the site. */
const [BLUE, PURPLE, ORANGE, PINK] = WARP_CAROUSEL_CARDS
/* Dec 13 2026: the Method section (four stacked cards) was folded into these
   cards at Jack's request and then removed. Each card carries one pillar's
   title, in the same 01-04 order, and the pillar's full text shows in the
   caption under the carousel while that card is in front. Each colour keeps
   its own drawn detail (slider, A/B cross, ring, wave). */
const CARDS = [
  { ...ORANGE, title: 'One tested\nplaybook', value: '35', unit: '+', footer: "Brands we've worked with" },
  { ...BLUE, title: 'Ads for people\nready to buy', value: '4.2', unit: 'x', footer: 'Average ROAS', labels: ['1x', '5x'], pct: 0.82 },
  { ...PURPLE, title: 'Creators film\nyour ads', value: '500', unit: '+', footer: 'Creatives scaled', labels: ['Tested weekly', 'A', 'B'] },
  { ...PINK, title: 'New ads\nevery week', value: '2', unit: 'x', footer: 'Reports sent each week' },
]

const pillars = [
  { num: '01', title: 'One Tested Playbook', desc: 'We studied what the best brands do and kept only what works. Every account runs on the same proven steps, so good results can be repeated, not lucky.' },
  { num: '02', title: 'Ads For People Ready To Buy', desc: 'Most agencies guess at interests and hope. We use real buying data to find people already shopping for what you sell, then reach more people like them.' },
  { num: '03', title: 'Creators Film Your Ads', desc: 'Winning takes a lot of ads, and that takes real people on camera. Our network of creators makes new videos as fast as we need them. You never have to film.' },
  /* Fourth pillar written to complete the 2x2 grid. Describes the testing
     cadence Jack already runs; confirm the wording before it stays. */
  { num: '04', title: 'New Ads Every Week', desc: 'We test new ads every week. Winners get more money and ads that stop working get turned off. You get your numbers twice a week, so you always know what changed.' },
]

export function FlowGroup1() {
  const [front, setFront] = useState(0)
  return (
    <FlowArt aria-label="About and Method">
      {/* About */}
      <FlowSection
        id="about"
        aria-label="About us"
        style={{ background: '#000', color: '#fff', paddingBottom: 'clamp(3rem, 7vw, 6rem)' }}
      >
        <style>{`
          /* Full bleed: cancels the section's side padding. */
          .wc-bleed { margin: 0 calc(-1 * clamp(1.5rem,8vw,7rem)); overflow: hidden; }
          /* Width locked to the reference's 720:440 stage so the lens flare
             stays at the card edges instead of smearing across a wide screen. */
          .wc-stage { --h: clamp(420px, 62vh, 640px); height: var(--h); width: min(100%, calc(var(--h) * 1.636)); margin: 0 auto; }
          /* Phones: the stage is drawn wider than the screen so the front card
             is big enough to read; the side flares run off the edges. */
          @media (max-width: 767px) {
            .wc-stage { width: 170%; margin-left: -35%; height: 400px; }
          }
          #about .emph { color: #fff; }
          .wc-cap { display: grid; max-width: 820px; margin: clamp(.5rem, 2vw, 1.5rem) auto 0; text-align: center; }
          .wc-cap > div { grid-area: 1 / 1; opacity: 0; transform: translateY(10px); transition: opacity .5s ease, transform .6s cubic-bezier(.2,.7,.2,1); pointer-events: none; }
          .wc-cap > div.is-on { opacity: 1; transform: none; pointer-events: auto; }
          .wc-cap-num { margin: 0 0 .9rem; font: 500 .66rem/1 ui-monospace, 'SF Mono', Menlo, monospace; letter-spacing: .2em; color: #fff; }
          .wc-cap-num span { color: rgba(255,255,255,.4); }
          .wc-cap-title { margin: 0 0 .8rem; font-size: clamp(1.4rem, 2.6vw, 2.2rem); line-height: 1; letter-spacing: -.01em; text-transform: uppercase; color: #fff; }
          .wc-cap-desc { margin: 0 auto; max-width: 56ch; font-size: clamp(.92rem, 1.2vw, 1.05rem); line-height: 1.6; color: rgba(255,255,255,.62); }
          @media (prefers-reduced-motion: reduce) { .wc-cap > div { transition: none; transform: none; } }
        `}</style>
        {/* A real box, not display:contents. useScroll measures the target's
            rect, and an element with no box always reports zero, which left
            the reveal frozen. This reproduces the flow container's own column
            layout so nothing shifts. */}
        <div style={{
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          gap: '1.5rem', flex: 1, width: '100%',
        }}>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {[
              { text: 'WE HELP', delay: 0 },
              { text: 'ONLINE BRANDS', delay: 0.26 },
              { text: 'SELL MORE', delay: 0.52, emph: 'more' },
            ].map((line) => (
              <StaggeredText
                key={line.text}
                as="h2"
                text={line.text}
                delay={line.delay}
                stagger={0.075}
                emph={line.emph}
                style={{
                  fontSize: 'clamp(2.5rem, 6.5vw, 7rem)', fontWeight: 700,
                  letterSpacing: '-0.03em', lineHeight: 0.92, color: '#fff',
                  textTransform: 'uppercase', margin: 0,
                }}
              />
            ))}
          </div>

          <div className="wc-bleed">
            <div className="wc-stage">
              <WarpCarousel cards={CARDS} background="#000" step={1} onIndexChange={setFront} ariaLabel="What we do, in numbers" style={{ aspectRatio: 'auto', minHeight: 0 }} />
            </div>
          </div>

          {/* The Method, one pillar at a time, following the front card. All
              four stay in the page; only the front one is shown. */}
          <div className="wc-cap">
            {pillars.map((p, i) => (
              <div key={p.num} className={i === front ? 'is-on' : undefined} aria-hidden={i !== front}>
                <p className="wc-cap-num">{p.num} <span>/ 04</span></p>
                <h3 className="wc-cap-title">{p.title}</h3>
                <p className="wc-cap-desc">{p.desc}</p>
              </div>
            ))}
          </div>

          {/* Lands after the heading has finished assembling. */}
          <motion.p
            initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: easeOut, delay: 0.95 }} viewport={viewport}
            style={{
              fontSize: 'clamp(1rem, 1.8vw, 1.3rem)', color: 'rgba(255,255,255,0.68)',
              lineHeight: 1.7, maxWidth: '55ch',
            }}
          >
            BlackWater Marketing is a growth partner for e-commerce brands. Most agencies run one thing, like your ads, and leave the rest to you. We handle all of it: the ads, the videos in them, the pages they send people to, and the emails after. One team owns the results, instead of six companies blaming each other.
          </motion.p>
        </div>
      </FlowSection>

    </FlowArt>
  )
}
