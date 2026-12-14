import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { FlagIcon, FLAG_ICON_CSS } from './FlagIcon'

/**
 * Phone menu: a disc that turns (Jack's pick, Dec 13 2026, after the
 * "Disc Menu" reference he sent). Only phones and small tablets ever see it,
 * because the desktop header shows its links inline and has no menu button.
 *
 * Opening dims the page and reveals part of a dial on the right: radial
 * ticks, numbers, labels and round photos on an arc, with a fixed orange
 * marker at the middle row. Drag or scroll turns it and it settles on the
 * nearest row; it wraps from the last item to the first.
 *
 * Unlike the reference, which only turns, this is a real menu: tapping a row
 * turns it to the middle and then opens that page, and tapping the row
 * already in the middle opens it straight away. It opens on the page you are
 * on. Apply opens the application form instead of a page.
 */

/* Each row's preview is one of the site's orbs (Dec 14 2026; were page
   screenshots). Rows show the light still frame; only the row turned to the
   middle swaps to the animated loop, so the menu never decodes eight
   animations at once. */
const DISC_ITEMS = [
  { label: 'Home', href: '/', orb: 'chrome' },
  { label: 'The Method', href: '/the-method/', orb: 'ribbon' },
  { label: 'Services', href: '/services/', orb: 'prism' },
  { label: 'Meta Ads', href: '/services/meta-ads/', orb: 'iridescent' },
  { label: 'Results', href: '/results/', orb: 'gold' },
  { label: 'About', href: '/about/', orb: 'rock' },
  { label: 'Contact', href: '/contact/', orb: 'pearl' },
  { label: 'Apply', apply: true, orb: 'gold' },
]

const STEP = 16            // degrees between rows
const OPEN_MS = 420        // close animation before the dialog is removed
const GO_MS = 430          // a tapped row turns to the middle, then the page opens

function currentIndex() {
  const p = window.location.pathname.replace(/\/?$/, '/')
  const exact = DISC_ITEMS.findIndex((it) => it.href === p)
  if (exact >= 0) return exact
  if (p.startsWith('/services/')) return 2
  return 0
}

export const DiscMenu = forwardRef(function DiscMenu({ onApply, onOpenChange, returnFocus }, ref) {
  const dialogRef = useRef(null)
  const api = useRef({})
  // The header re-renders as the page scrolls; the dial is built once and
  // reads the latest callbacks from here, so it is never torn down mid-use.
  const props = useRef({})
  props.current = { onApply, onOpenChange, returnFocus }

  useEffect(() => {
    const dialog = dialogRef.current
    const wheel = dialog.querySelector('.dm-wheel')
    const scale = wheel.querySelector('.dm-scale')
    const closeBtn = dialog.querySelector('.dm-close')
    const options = [...wheel.querySelectorAll('.dm-option')]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const count = options.length

    let selected = 0, position = 0, target = 0
    let frame = 0, prev = 0, wheelTimer = 0, closeTimer = 0, goTimer = 0
    let drag, dragged = false

    const ticks = Array.from({ length: 53 }, (_, i) => {
      const t = document.createElement('span')
      t.className = i % 4 === 0 ? 'dm-tick is-major' : 'dm-tick'
      scale.append(t)
      return t
    })

    const wrap = (v) => ((v % count) + count) % count
    const nearest = (v) => wrap(v + count / 2) - count / 2

    const render = () => {
      const h = wheel.clientHeight, w = wheel.clientWidth
      const radius = h * 0.62
      const cy = h / 2
      const cx = Math.max(12, w * 0.06) + radius
      const inner = Math.max(0, radius - 30)
      scale.style.left = `${cx}px`
      scale.style.top = `${cy}px`
      scale.style.transform = `rotate(${(wrap(position) * STEP) % STEP}deg)`
      ticks.forEach((t, i) => {
        const len = i % 4 === 0 ? 18 : 9
        t.style.transform = `rotate(${276 - i * 4}deg) translateX(${radius - len}px)`
      })
      options.forEach((opt, i) => {
        const d = nearest(i - position)
        const a = (d * STEP * Math.PI) / 180
        const x = cx - inner * Math.cos(a)
        const y = cy + inner * Math.sin(a)
        const near = Math.abs(d)
        const size = 1 - Math.min(3, near) * 0.06
        const opacity = Math.max(0, 1 - near * 0.27)
        const li = opt.parentElement
        li.style.transform = `translate(${x}px, ${y}px) scale(${size}) rotate(${-d * 12.8}deg)`
        li.style.opacity = opacity
        li.style.pointerEvents = opacity > 0.05 ? 'auto' : 'none'
      })
    }

    const animate = (time) => {
      const dt = prev ? Math.min(50, time - prev) : 16
      const diff = target - position
      prev = time
      if (Math.abs(diff) < 0.001 || reduce.matches) {
        position = target; frame = 0; prev = 0
      } else {
        position += diff * (1 - Math.exp(-dt / 84))
        frame = requestAnimationFrame(animate)
      }
      render()
    }
    const moveTo = (next) => {
      target = next
      if (reduce.matches) { position = target; render() }
      else if (!frame) frame = requestAnimationFrame(animate)
    }
    const select = (next) => {
      clearTimeout(wheelTimer); wheelTimer = 0
      const stop = Math.round(next)
      options[selected].removeAttribute('aria-current')
      options[selected].tabIndex = -1
      selected = wrap(stop)
      options[selected].setAttribute('aria-current', 'true')
      options[selected].tabIndex = 0
      moveTo(stop)
    }

    const show = () => {
      if (dialog.open) return
      clearTimeout(goTimer)
      // Open on the page you are on, without spinning to it.
      const here = currentIndex()
      const base = Math.round(target / count) * count
      position = target = base + here
      select(target)
      // The close button takes the menu button's exact spot, so the flag
      // there appears to morph into the X in place.
      const rf = props.current.returnFocus && props.current.returnFocus.current
      if (rf) {
        const r = rf.getBoundingClientRect()
        closeBtn.style.left = `${r.left}px`
        closeBtn.style.top = `${r.top}px`
        closeBtn.style.right = 'auto'
      }
      dialog.showModal()
      // Focus starts on the close button, as in the reference.
      closeBtn.focus({ preventScroll: true })
      props.current.onOpenChange && props.current.onOpenChange(true)
      window.__lenis && window.__lenis.stop()
      document.documentElement.classList.add('dm-lock')
      render()
      requestAnimationFrame(() => { if (dialog.open && !closeTimer) dialog.classList.add('is-open') })
    }
    const hide = (after) => {
      if (!dialog.open || closeTimer) return
      clearTimeout(wheelTimer); wheelTimer = 0
      select(target)
      dialog.classList.remove('is-open')
      const finish = () => {
        closeTimer = 0
        dialog.close()
        window.__lenis && window.__lenis.start()
        document.documentElement.classList.remove('dm-lock')
        props.current.onOpenChange && props.current.onOpenChange(false)
        // The menu button is hidden while the menu is open; give focus back
        // once it shows again.
        const rf = props.current.returnFocus
        requestAnimationFrame(() => { if (rf && rf.current) rf.current.focus({ preventScroll: true }) })
        after && after()
      }
      if (reduce.matches) finish()
      else closeTimer = setTimeout(finish, OPEN_MS)
    }

    const go = (i) => {
      const it = DISC_ITEMS[i]
      if (it.apply) { hide(() => props.current.onApply && props.current.onApply()); return }
      const here = window.location.pathname.replace(/\/?$/, '/')
      if (it.href === here) { hide(); return }
      window.location.href = it.href
    }

    api.current.show = show
    api.current.hide = hide

    const onClose = () => hide()
    const onCancel = (e) => { e.preventDefault(); hide() }
    // A tap outside the dial (on the dimmed strip at the left) closes it.
    const onDialogClick = (e) => { if (e.target === dialog) hide() }
    const onKey = (e) => {
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
      if (!dir) return
      e.preventDefault()
      const onItem = options.includes(document.activeElement)
      select(target + dir)
      if (onItem) options[selected].focus({ preventScroll: true })
    }
    const optionHandlers = options.map((opt, i) => {
      opt.tabIndex = i === selected ? 0 : -1
      const h = (e) => {
        if (dragged && e.detail !== 0) return
        clearTimeout(goTimer)
        const off = nearest(i - target)
        if (off === 0 && Math.abs(target - position) < 0.05) { go(i); return }
        select(target + off)
        goTimer = setTimeout(() => go(i), reduce.matches ? 0 : GO_MS)
      }
      opt.addEventListener('click', h)
      return h
    })

    const onWheel = (e) => {
      e.preventDefault()
      if (drag || closeTimer) return
      clearTimeout(goTimer)
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      const mult = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? wheel.clientHeight : 1
      moveTo(target + Math.max(-1.5, Math.min(1.5, (raw * mult) / 240)))
      clearTimeout(wheelTimer)
      wheelTimer = setTimeout(() => select(target), 135)
    }
    const onDown = (e) => {
      if (!e.isPrimary || e.button !== 0 || closeTimer) return
      clearTimeout(wheelTimer); wheelTimer = 0
      dragged = false
      drag = {
        id: e.pointerId, startY: e.clientY, lastY: e.clientY, lastTime: e.timeStamp, start: position,
        perStep: Math.max(62, (wheel.clientHeight * 0.62 - 30) * Math.sin((STEP * Math.PI) / 180)),
        velocity: 0,
      }
    }
    const onMove = (e) => {
      if (!drag || drag.id !== e.pointerId) return
      const dist = drag.startY - e.clientY
      if (!dragged && Math.abs(dist) < 5) return
      if (!dragged) {
        dragged = true
        clearTimeout(goTimer)
        wheel.setPointerCapture(e.pointerId)
        wheel.classList.add('is-dragging')
      }
      drag.velocity = (drag.lastY - e.clientY) / Math.max(12, e.timeStamp - drag.lastTime)
      drag.lastY = e.clientY
      drag.lastTime = e.timeStamp
      moveTo(drag.start + dist / drag.perStep)
    }
    const onUp = (e) => {
      if (!drag || drag.id !== e.pointerId) return
      // On touch the browser first hands the finger to the row it landed on.
      // When the wheel takes it over, that row reports losing it; that is a
      // hand-over, not the finger lifting, so the drag carries on.
      if (e.type === 'lostpointercapture' && e.target !== wheel) return
      if (dragged) {
        const recent = e.timeStamp - drag.lastTime < 90
        const momentum = e.type === 'pointerup' && recent ? (drag.velocity * 100) / drag.perStep : 0
        select(target + Math.max(-1, Math.min(1, momentum)))
      }
      wheel.classList.remove('is-dragging')
      drag = undefined
    }
    const onResize = () => { if (dialog.open) render() }

    closeBtn.addEventListener('click', onClose)
    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('click', onDialogClick)
    dialog.addEventListener('keydown', onKey)
    wheel.addEventListener('wheel', onWheel, { passive: false })
    wheel.addEventListener('pointerdown', onDown)
    wheel.addEventListener('pointermove', onMove)
    wheel.addEventListener('pointerup', onUp)
    wheel.addEventListener('pointercancel', onUp)
    wheel.addEventListener('lostpointercapture', onUp)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('resize', onResize)
    // Coming back to the page with the browser's back button can restore it
    // from memory with the menu still open; close it.
    const onShow = (e) => { if (e.persisted && dialog.open) { dialog.classList.remove('is-open'); dialog.close(); document.documentElement.classList.remove('dm-lock'); window.__lenis && window.__lenis.start(); props.current.onOpenChange && props.current.onOpenChange(false) } }
    window.addEventListener('pageshow', onShow)

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(wheelTimer); clearTimeout(closeTimer); clearTimeout(goTimer)
      closeBtn.removeEventListener('click', onClose)
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('click', onDialogClick)
      dialog.removeEventListener('keydown', onKey)
      options.forEach((opt, i) => opt.removeEventListener('click', optionHandlers[i]))
      wheel.removeEventListener('wheel', onWheel)
      wheel.removeEventListener('pointerdown', onDown)
      wheel.removeEventListener('pointermove', onMove)
      wheel.removeEventListener('pointerup', onUp)
      wheel.removeEventListener('pointercancel', onUp)
      wheel.removeEventListener('lostpointercapture', onUp)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pageshow', onShow)
      ticks.forEach((t) => t.remove())
      document.documentElement.classList.remove('dm-lock')
    }
  }, [])

  useImperativeHandle(ref, () => ({ show: () => api.current.show(), hide: () => api.current.hide() }), [])

  return (
    <dialog ref={dialogRef} id="site-menu" className="dm" aria-label="Menu">
      <style>{`
        html.dm-lock, html.dm-lock body { overflow:hidden; }
        .dm { position:fixed; inset:0; width:100%; height:100%; max-width:none; max-height:none; overflow:hidden;
              margin:0; padding:0; border:0; background:transparent; color:#fff;
              font-family:'Inter',system-ui,sans-serif; --dm-accent:#2f6bff; --dm-ease:cubic-bezier(.22,1,.36,1); }
        .dm::backdrop { background:rgba(0,0,0,.7); opacity:0; transition:opacity 380ms ease; }
        .dm.is-open::backdrop { opacity:1; }
        .dm button { font:inherit; }
        .dm button:focus-visible { outline:2px solid var(--dm-accent); outline-offset:3px; }
        .dm-panel { position:absolute; inset:0 0 0 auto; width:min(100%, max(360px, 40%));
                    background:linear-gradient(to left, rgba(0,0,0,.8), transparent);
                    overflow:hidden; user-select:none; -webkit-user-select:none;
                    clip-path:inset(0 0 0 100%); transform:translateX(12%); opacity:0;
                    transition:clip-path 630ms var(--dm-ease), transform 630ms var(--dm-ease), opacity 380ms ease; }
        .dm.is-open .dm-panel { clip-path:inset(0); transform:none; opacity:1; }
        .dm-wheel { position:absolute; inset:0; touch-action:none; overscroll-behavior:contain; cursor:grab;
                    -webkit-mask-image:linear-gradient(transparent, #000 13%, #000 87%, transparent);
                            mask-image:linear-gradient(transparent, #000 13%, #000 87%, transparent); }
        .dm-wheel.is-dragging, .dm-wheel.is-dragging .dm-option { cursor:grabbing; }
        .dm-scale { position:absolute; width:0; height:0; pointer-events:none; }
        /* The dial's ticks are electric blue (Jack, Dec 13 2026); the photos stay as they are. */
        .dm-tick { position:absolute; width:9px; height:1px; transform-origin:0 50%; background:rgba(47,107,255,.6); }
        .dm-tick.is-major { width:18px; background:rgba(47,107,255,.9); }
        .dm-marker { position:absolute; top:calc(50% - 1px); left:max(12px, 6%); width:28px; height:2px;
                     pointer-events:none; background:var(--dm-accent); }
        .dm-options { margin:0; padding:0; list-style:none; }
        .dm-options li { position:absolute; top:0; left:0; transform-origin:0 0; }
        .dm-option { display:flex; align-items:center; gap:16px; padding:8px 10px; transform:translateY(-50%);
                     border:0; border-radius:8px; background:transparent; color:#fff; white-space:nowrap;
                     cursor:pointer; -webkit-tap-highlight-color:transparent; }
        .dm-num { flex:0 0 76px; color:rgba(255,255,255,.5); font-size:10.5px; font-weight:500;
                  letter-spacing:.12em; text-align:left; transition:color 250ms; }
        .dm-option[aria-current] .dm-num, .dm-option:focus-visible .dm-title { color:var(--dm-accent); }
        @media (hover:hover) { .dm-option:hover .dm-title { color:var(--dm-accent); } }
        .dm-title { font-size:18px; font-weight:400; line-height:1.05; letter-spacing:0; transition:color 250ms; }
        .dm-thumb { position:relative; flex:none; width:47px; height:47px; }
        .dm-thumb img { display:block; width:100%; height:100%; object-fit:contain; pointer-events:none; }
        .dm-thumb::after { content:''; position:absolute; inset:0; background:var(--orb-live) center/contain no-repeat; opacity:0; }
        .dm-option[aria-current] .dm-thumb::after { opacity:1; }
        .dm-option[aria-current] .dm-thumb img { opacity:0; }
        @media (prefers-reduced-motion: reduce) { .dm-thumb::after { display:none; } .dm-option[aria-current] .dm-thumb img { opacity:1; } }
        .dm-close { position:absolute; top:20px; right:20px; display:grid; place-items:center; width:31px; height:26px;
                    padding:0; border:0; border-radius:50%; background:transparent; color:#fff; cursor:pointer;
                    -webkit-tap-highlight-color:transparent; }
        .dm-close::before { content:''; position:absolute; inset:-9px; }
        ${FLAG_ICON_CSS}
        @media (max-width:809.98px) {
          .dm-close { right:16px; }
          .dm-num { flex-basis:54px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .dm::backdrop, .dm-panel, .dm-num, .dm-title { transition-duration:0s !important; }
        }
      `}</style>
      <nav className="dm-panel" aria-label="Site">
        <div className="dm-wheel">
          <div className="dm-scale" aria-hidden="true" />
          <div className="dm-marker" aria-hidden="true" />
          <ol className="dm-options">
            {DISC_ITEMS.map((it, i) => (
              <li key={it.label}>
                <button type="button" className="dm-option" aria-label={it.apply ? 'Apply to work with us' : it.label}>
                  <span className="dm-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span className="dm-title">{it.label}</span>
                  <span className="dm-thumb" style={{ '--orb-live': `url(/orbs/sm/${it.orb}.webp)` }}><img src={`/orbs/sm/${it.orb}-still.webp`} alt="" draggable="false" width="47" height="47" decoding="async" /></span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </nav>
      <button type="button" className="dm-close" aria-label="Close menu">
        <FlagIcon />
      </button>
    </dialog>
  )
})
