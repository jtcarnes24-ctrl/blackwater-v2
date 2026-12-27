import { useEffect, useMemo, useRef, useState } from 'react'
import { useApply } from './ui/ApplyModal'
import { paintDashCard } from './ui/dashCard'

/* Home hero, option 3 (Dec 16 2026), after a bank-card hero Jack sent:
   one dark rounded panel, a centred headline with a grey
   second line, one paragraph, a white pill button, and a row of cards rising
   out of the bottom edge, edge to edge. Dec 16 2026 pass 2 (Jack): pure black,
   no pill, no light streaks, frosted-glass cards, and the big BlackWater mark
   standing behind them (like the live hero) with its bottom quarter behind
   the cards, seen softly through the glass. Toward the sides the cards fade
   to empty glass. Pass 3: plain frosted glass, no colour tint, seven
   cards with seven different photos so no photo repeats on one screen.

   The row steps one card along every 3.7 seconds, the same rhythm as the
   Warp Carousel in the "We help online brands sell more" section.

   Every number on the cards is a real result already on /results/ (no client
   names). Each line chart's shape is decoration, not data. The photos are
   from Jack's Hero cards folder (Dec 16 2026); one shot showing a real brand
   name on a shirt was left out so no card implies that brand is a client.

   The previous hero (CommandHero.jsx) is kept untouched for a quick switch back. */

/* Chart lines: each card gets its own overall shape plus seeded random
   wobble (a random walk and small jitter over 36 points), so they read like
   real store graphs and never repeat. Still decoration, not the real data. */
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const SHAPES = {
  climb: (t) => 0.22 + 0.6 * t,
  hockey: (t) => 0.14 + 0.74 * Math.pow(t, 3.2),
  spike: (t) => 0.24 + 0.12 * t + 0.5 * Math.exp(-(((t - 0.74) / 0.06) ** 2)),
  dip: (t) => (t < 0.38 ? 0.55 - 0.65 * t : 0.3 + 0.85 * (t - 0.38)),
  steps: (t) => 0.18 + 0.6 * (Math.floor(t * 4) / 4) + 0.08 * t,
  level: (t) => 0.16 + 0.62 * (1 - Math.exp(-t * 5)),
  wave: (t) => 0.26 + 0.5 * t + 0.1 * Math.sin(t * 11),
}
function makeCurve(shape, seed, n = 36) {
  const r = rng(seed)
  const f = SHAPES[shape]
  let walk = 0
  const out = []
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    walk = walk * 0.72 + (r() - 0.5) * 0.11
    const jitter = (r() - 0.5) * (0.04 + 0.05 * r())
    out.push(Math.max(0.03, Math.min(1, f(t) + walk + jitter)))
  }
  return out
}

const CARDS = [
  { tag: 'Shopify store', label: 'Total sales, last 30 days', value: '$103,054', chip: '+56%',
    rows: [['Time frame', '30 days'], ['Compared to', 'Prior 30 days']], curve: makeCurve('climb', 11) },
  { tag: 'Ad account', label: 'ROAS', value: '12.97x',
    rows: [['Ad spend', '$6,857'], ['Sales', '$88,913']], curve: makeCurve('hockey', 29) },
  { tag: 'Shopify store', label: 'Total sales, one day', value: '$7,079', chip: '+265%',
    rows: [['Time frame', 'One day'], ['Compared to', 'Day before']], curve: makeCurve('spike', 47) },
  { tag: 'Ad account', label: 'ROAS', value: '4.35x',
    rows: [['Ad spend', '$846'], ['Sales', '$3,675']], curve: makeCurve('dip', 83) },
  { tag: 'Shopify store', label: 'Total sales, one day', value: '$7,659', chip: '+25%',
    rows: [['Time frame', 'One day'], ['Orders', '159']], curve: makeCurve('wave', 101) },
  { tag: 'Ad account', label: 'ROAS', value: '4.92x',
    rows: [['Ad spend', '$586'], ['Sales', '$2,884']], curve: makeCurve('level', 137) },
  { tag: 'Shopify store', label: 'Total sales, one day', value: '$5,440', chip: '+58%',
    rows: [['Time frame', 'One day'], ['Compared to', 'Day before']], curve: makeCurve('steps', 173) },
].map((c, i) => ({ ...c, footer: 'Real client account', photoSrc: `/hero/cards/c${i + 1}.webp` }))

/* Dec 16 2026: the row used to jump one card every 3.7s (Jack: "not
   consistent"). Now it glides at one steady speed, one card every 5s,
   moved straight on the page each frame without React re-rendering. */
const SECONDS_PER_CARD = 5
const mod = (a, n) => ((a % n) + n) % n

function CardRow({ cards }) {
  const ref = useRef(null)
  const cardRefs = useRef([])
  const [geo, setGeo] = useState(null)
  const [srcs, setSrcs] = useState(null)
  const liveUrls = useRef([])
  useEffect(() => () => liveUrls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  // Card size and how many cards fill the width.
  useEffect(() => {
    const el = ref.current
    const measure = () => {
      const vw = el.clientWidth
      // Under the button: the mark (1.02 card widths tall, 75% showing), then
      // the cards (70% showing above the panel's bottom edge) overlapping its
      // bottom quarter. Together that is about 1.64 card widths of height.
      const panel = el.parentElement
      const copy = panel.querySelector('.kh-copy')
      const room = panel.clientHeight - copy.offsetTop - copy.offsetHeight - 26
      const byRoom = room / 1.64
      const w = Math.round(vw < 768
        ? Math.max(150, Math.min(vw * 0.6, byRoom))
        : Math.max(150, Math.min(vw * 0.2, byRoom, 360)))
      const gap = Math.round(w * 0.085)
      const pitch = w + gap
      const K = Math.ceil(vw / 2 / pitch) + 1
      // A whole number of card sets, so the photo order never breaks at the wrap.
      setGeo((g) => (g && g.w === w && g.vw === vw ? g : { vw, w, gap, pitch, N: Math.ceil(Math.max(2 * K + 3, cards.length) / cards.length) * cards.length }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [cards.length])

  // Paint each dashboard once, at twice its shown width.
  const w = geo ? geo.w : 0
  useEffect(() => {
    if (!w) return
    const px = Math.min(512, Math.round(w * Math.min(2, window.devicePixelRatio || 1) * 1.15))
    // Dec 16 2026 (speed pass): toDataURL encoded all 14 layers in one go and
    // froze the page for ~0.5s on slow phones. Now one card per idle slice,
    // encoded with toBlob. Old images are released only after the new set is
    // on screen (releasing them on resize left the cards showing broken
    // images), and a browser that cannot make a blob falls back to a data URL.
    let dead = false
    const mine = []
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 16))
    const toUrl = (canvas, type, q) => new Promise((res) => {
      const fallback = () => res(canvas.toDataURL(type, q))
      try {
        canvas.toBlob((bl) => {
          if (!bl) return fallback()
          const u = URL.createObjectURL(bl)
          mine.push(u)
          res(u)
        }, type, q)
      } catch { fallback() }
    })
    const one = (c) => new Promise((res) => idle(async () => {
      const [photo, ui] = await Promise.all([toUrl(paintDashCard(c, px, 'photo'), 'image/webp', 0.88), toUrl(paintDashCard(c, px, 'ui'), 'image/png')])
      res({ photo, ui })
    }, { timeout: 300 }))
    ;(async () => {
      const out = []
      for (const c of cards) {
        out.push(await one(c))
        if (dead) { mine.forEach((u) => URL.revokeObjectURL(u)); return }
      }
      const prev = liveUrls.current
      liveUrls.current = mine
      setSrcs(out)
      // Let the new images paint before the old ones are let go.
      setTimeout(() => prev.forEach((u) => URL.revokeObjectURL(u)), 2000)
    })()
    return () => { dead = true }
  }, [w, cards])

  // The glide: every frame, place each card from one steady offset.
  useEffect(() => {
    if (!geo || !srcs) return
    const { N, pitch, vw, w: cw } = geo
    const L = N * pitch
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const speed = pitch / SECONDS_PER_CARD
    let off = 0
    let last = 0
    let raf = 0
    let inView = true
    const place = () => {
      for (let i = 0; i < N; i++) {
        const el = cardRefs.current[i]
        if (!el) continue
        const x = mod(i * pitch - off + L / 2, L) - L / 2
        const slot = x / pitch
        const rot = Math.max(-22, Math.min(22, -slot * 7))
        const lift = -Math.pow(Math.abs(slot), 1.3) * cw * 0.03
        el.style.transform = `translateX(${x - cw / 2}px) translateY(${lift}px) perspective(1400px) rotateY(${rot}deg)`
        // Every card keeps its photo and numbers at full strength (Jack, Dec 27
        // 2026: no fading to empty glass); only fully off-screen ones are hidden.
        el.style.visibility = Math.abs(x) < vw / 2 + cw ? 'visible' : 'hidden'
        // The mark seen through the glass: a ready-blurred copy inside each
        // card, held still while the card slides over it (Dec 27 2026). It
        // replaced a live backdrop blur, which was the costliest thing on the
        // page and came out differently from one device to the next.
        const frost = Math.abs(x) < cw * 1.3
        if (el._frost !== frost) { el._frost = frost; el.classList.toggle('is-frost', frost) }
        if (frost) el.firstChild.style.transform = `translate3d(${-x}px, ${-lift}px, 0)`
      }
    }
    const tick = (t) => {
      if (last) off += Math.min(0.05, (t - last) / 1000) * speed
      last = t
      place()
      raf = requestAnimationFrame(tick)
    }
    const run = () => {
      cancelAnimationFrame(raf)
      last = 0
      if (reduced || !inView || document.hidden) { place(); return }
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; run() })
    io.observe(ref.current)
    document.addEventListener('visibilitychange', run)
    run()
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', run) }
  }, [geo, srcs])

  const items = []
  if (geo && srcs) {
    for (let i = 0; i < geo.N; i++) {
      const c = cards[i % cards.length]
      items.push(
        <div key={i} ref={(el) => { cardRefs.current[i] = el }} className="kh-card" style={{ width: geo.w }}>
          <i className="kh-ghost" aria-hidden="true" />
          <img className="kh-ph" src={srcs[i % cards.length].photo} alt="" draggable="false" />
          <img className="kh-ui" src={srcs[i % cards.length].ui} alt={`${c.label}: ${c.value}`} draggable="false" />
        </div>,
      )
    }
  }

  return (
    <div ref={ref} className="kh-row" style={geo ? { '--cw': `${geo.w}px` } : undefined}>
      <div className="kh-mark" aria-hidden="true" />
      <div className="kh-track">{items}</div>
    </div>
  )
}

export function CardHero() {
  const { openApply } = useApply()
  // The header logo links to /#hero and fires 'bw:hero' (Nav.jsx): back to the top.
  useEffect(() => {
    if (window.location.hash === '#hero') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      window.scrollTo(0, 0)
    }
    const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    window.addEventListener('bw:hero', toTop)
    return () => window.removeEventListener('bw:hero', toTop)
  }, [])

  // Jack's mark and the brand photos go on every card, so the cards wait for them.
  const [assets, setAssets] = useState(null)
  useEffect(() => {
    let live = true
    const load = (src) => new Promise((res) => {
      const img = new Image()
      img.src = src
      ;(img.decode ? img.decode() : Promise.resolve()).then(() => res(img), () => res(img))
    })
    const photoSrcs = [...new Set(CARDS.map((c) => c.photoSrc))]
    Promise.all([load('/brand/mark-bold.webp'), ...photoSrcs.map(load)]).then(([mark, ...photos]) => {
      if (!live) return
      const bySrc = Object.fromEntries(photoSrcs.map((s, i) => [s, photos[i]]))
      setAssets({ mark, bySrc })
    })
    return () => { live = false }
  }, [])
  const cards = useMemo(() => (assets ? CARDS.map((c) => ({ ...c, mark: assets.mark, photo: assets.bySrc[c.photoSrc] })) : null), [assets])

  return (
    <section id="hero" className="kh" aria-label="BlackWater Marketing">
      <style>{`
        .kh { --pad:clamp(.6rem, 1.2vw, 1rem); background:#000; color:#fff; padding:var(--pad); }
        .kh-panel { position:relative; height:calc(100svh - 2 * var(--pad)); min-height:660px; border-radius:clamp(18px, 2vw, 28px);
                    background:#000; overflow:hidden; isolation:isolate; display:flex; flex-direction:column; align-items:center; }
        .kh-copy { position:relative; z-index:2; text-align:center; padding:clamp(6rem, 14vh, 8.5rem) 1.25rem 0; }
        .kh-h1 { margin:0; font-weight:400; font-size:clamp(2.3rem, 4.6vw, 4.4rem); line-height:1.04; letter-spacing:-.035em; color:#e9e9ec; }
        .kh-h1 span { display:block; color:rgba(255,255,255,.34); font-weight:300; font-size:.72em; letter-spacing:-.025em; margin-top:.25em; }
        .kh-sub { margin:1.5rem auto 0; max-width:44ch; font-size:clamp(.88rem, 1vw, .98rem); line-height:1.6; color:rgba(255,255,255,.66); }
        .kh-btn { margin-top:1.8rem; display:inline-flex; align-items:center; gap:.7rem; border:0; border-radius:999px; background:#fff; color:#000;
                  font-size:.86rem; font-weight:500; padding:.45rem .5rem .45rem 1.15rem; cursor:pointer; transition:background .2s; }
        .kh-btn:hover { background:#e7e7ea; }
        .kh-btn i { display:grid; place-items:center; width:1.7rem; height:1.7rem; border-radius:50%; background:#000; color:#fff; font-style:normal; font-size:.8rem;
                    transition:transform .25s ease; }
        .kh-btn:hover i { transform:translateX(2px); }

        /* The card row: full panel width, cards cut off by the bottom edge. */
        .kh-row { --cw:200px; position:relative; z-index:1; width:100%; margin-top:auto; height:calc(var(--cw) * 1.25);
                  margin-bottom:calc(var(--cw) * -.375); }
        /* The big mark behind the cards, its bottom quarter hidden behind them. */
        .kh-mark { position:absolute; left:50%; bottom:calc(100% - var(--cw) * .255); height:calc(var(--cw) * 1.02);
                   aspect-ratio:1200 / 1114; transform:translateX(-50%); background:#fff; z-index:0;
                   -webkit-mask:url(/brand/mark-bold.webp) center / contain no-repeat; mask:url(/brand/mark-bold.webp) center / contain no-repeat; }
        .kh-track { position:absolute; inset:0; z-index:1; }
        /* Frosted glass: bright hairline edge, and the mark showing softly through. */
        .kh-card { position:absolute; left:50%; top:0; aspect-ratio:256 / 320; border-radius:calc(var(--cw) * .07); overflow:hidden;
                   background:linear-gradient(160deg, rgba(255,255,255,.2), rgba(255,255,255,.08) 50%, rgba(255,255,255,.05)) #000;
                   border:1px solid rgba(255,255,255,.2); box-shadow:inset 0 1px 0 rgba(255,255,255,.18), 0 24px 60px rgba(0,0,0,.5);
                   will-change:transform; }
        /* mark-frost.webp is Jack's mark-bold.webp, blurred, with a 90px margin
           around a 600px wide mark. These offsets line it up with .kh-mark. */
        .kh-ghost { display:none; position:absolute; left:calc(var(--cw) * -.2142); top:calc(var(--cw) * -.9298);
                    width:calc(var(--cw) * 1.4283); height:calc(var(--cw) * 1.3496);
                    background:url(/brand/mark-frost.webp) center / 100% 100% no-repeat; will-change:transform; opacity:.85; }
        .kh-card.is-frost .kh-ghost { display:block; }
        .kh-card img { position:absolute; inset:0; display:block; width:100%; height:100%; user-select:none; }
        .kh-ph { opacity:.4; }
        @media (prefers-reduced-motion: no-preference) {
          .kh [data-in] { opacity:0; transform:translateY(14px); animation:khIn .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay:calc(var(--d, 0) * 1s + .15s); }
          .kh-row { animation:khRise 1.6s cubic-bezier(.2,.7,.2,1) .45s both; }
        }
        @keyframes khIn { to { opacity:1; transform:none; } }
        @keyframes khRise { from { opacity:0; transform:translateY(14%); } to { opacity:1; transform:none; } }
        @media (max-width: 767px) {
          .kh-panel { min-height:680px; }
          .kh-copy { padding-top:6.5rem; }
          .kh-h1 span { font-size:.66em; }
        }
      `}</style>
      <div className="kh-panel">
        <div className="kh-copy">
          <h1 className="kh-h1" data-in style={{ '--d': 0 }}>Stop paying for ads that don’t sell.<span>Meta ads for e-commerce, start to finish.</span></h1>
          <p className="kh-sub" data-in style={{ '--d': 0.25 }}>We run your ads, make the videos, fix the pages, and emails behind them. One team, start to finish.</p>
          <button type="button" className="kh-btn" onClick={openApply} data-in style={{ '--d': 0.4 }}>Apply now <i aria-hidden="true">→</i></button>
        </div>
        {cards && <CardRow cards={cards} />}
      </div>
    </section>
  )
}
