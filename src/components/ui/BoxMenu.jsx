import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { FlagIcon, FLAG_ICON_CSS } from './FlagIcon'

/**
 * Full-screen menu (Dec 16 2026, replaces the disc menu at Jack's ask).
 * Same look as the homepage services boxes: black, outlined rounded boxes,
 * uppercase titles with one short line under each, one box white (Apply).
 * No orbs; each box has the small circle arrow from "View all services".
 *
 * The flag stays: it opens the menu and, at the same spot, morphs into the X
 * that closes it (FlagIcon keys the morph off .dm.is-open). Add more boxes
 * by adding rows to ITEMS; the grid flows them in after the first seven.
 */
const ITEMS = [
  { label: 'Home', href: '/', p: 'Back to the start.' },
  { label: 'Services', href: '/services/', p: 'Paid ads, ad creative, pages, email and SMS.' },
  { label: 'Results', href: '/results/', p: 'Real numbers from client accounts.' },
  { label: 'The Method', href: '/the-method/', p: 'How we run an account, step by step.' },
  { label: 'About', href: '/about/', p: 'Who runs your ads.' },
  { label: 'Contact', href: '/contact/', p: 'Questions before you apply.' },
  { label: 'Apply now', apply: true, p: 'Tell us about your store.' },
]

const CLOSE_MS = 380

const here = () => window.location.pathname.replace(/\/?$/, '/')

export const BoxMenu = forwardRef(function BoxMenu({ onApply, onOpenChange, returnFocus }, ref) {
  const dialogRef = useRef(null)
  const api = useRef({})
  const props = useRef({})
  props.current = { onApply, onOpenChange, returnFocus }

  useEffect(() => {
    const dialog = dialogRef.current
    const closeBtn = dialog.querySelector('.dm-close')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let closeTimer = 0

    const show = () => {
      if (dialog.open) return
      // The X takes the flag's exact spot, so the flag appears to morph in place.
      const rf = props.current.returnFocus && props.current.returnFocus.current
      if (rf) {
        const r = rf.getBoundingClientRect()
        closeBtn.style.left = `${r.left}px`
        closeBtn.style.top = `${r.top}px`
      }
      dialog.querySelectorAll('[data-here]').forEach((n) => n.removeAttribute('data-here'))
      const cur = dialog.querySelector(`a[href="${here()}"]`)
      if (cur) { cur.setAttribute('data-here', ''); cur.setAttribute('aria-current', 'page') }
      dialog.showModal()
      closeBtn.focus({ preventScroll: true })
      props.current.onOpenChange && props.current.onOpenChange(true)
      window.__lenis && window.__lenis.stop()
      document.documentElement.classList.add('dm-lock')
      requestAnimationFrame(() => { if (dialog.open && !closeTimer) dialog.classList.add('is-open') })
    }
    const hide = (after) => {
      if (!dialog.open || closeTimer) return
      dialog.classList.remove('is-open')
      const finish = () => {
        closeTimer = 0
        dialog.close()
        window.__lenis && window.__lenis.start()
        document.documentElement.classList.remove('dm-lock')
        props.current.onOpenChange && props.current.onOpenChange(false)
        const rf = props.current.returnFocus
        requestAnimationFrame(() => { if (rf && rf.current) rf.current.focus({ preventScroll: true }) })
        after && after()
      }
      if (reduce.matches) finish()
      else closeTimer = setTimeout(finish, CLOSE_MS)
    }
    api.current.show = show
    api.current.hide = hide

    const onCancel = (e) => { e.preventDefault(); hide() }
    const onClick = (e) => {
      if (e.target.closest('.dm-close')) { hide(); return }
      const a = e.target.closest('[data-apply]')
      if (a) { e.preventDefault(); hide(() => props.current.onApply && props.current.onApply()); return }
      const link = e.target.closest('a[href]')
      if (link && link.getAttribute('href') === here()) { e.preventDefault(); hide() }
    }
    const onShow = (e) => {
      if (e.persisted && dialog.open) {
        dialog.classList.remove('is-open'); dialog.close()
        document.documentElement.classList.remove('dm-lock'); window.__lenis && window.__lenis.start()
        props.current.onOpenChange && props.current.onOpenChange(false)
      }
    }
    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('click', onClick)
    window.addEventListener('pageshow', onShow)
    return () => {
      clearTimeout(closeTimer)
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('click', onClick)
      window.removeEventListener('pageshow', onShow)
    }
  }, [])

  useImperativeHandle(ref, () => ({ show: () => api.current.show(), hide: () => api.current.hide() }), [])

  return (
    <dialog ref={dialogRef} id="site-menu" className="dm bm" aria-label="Menu">
      <style>{`
        html.dm-lock { overflow:hidden; }
        .bm { position:fixed; inset:0; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0;
              background:#000; color:#fff; overflow-y:auto; opacity:0; transition:opacity .35s ease; }
        .bm::backdrop { background:transparent; }
        .bm.is-open { opacity:1; }
        .bm .dm-close { position:fixed; top:20px; right:20px; z-index:2; display:grid; place-items:center; width:31px; height:26px;
                        padding:0; border:0; background:none; color:#fff; cursor:pointer; }
        .bm .dm-close::before { content:''; position:absolute; inset:-9px; }
        .bm .dm-close:focus-visible { outline:1px solid #fff; outline-offset:6px; }
        ${FLAG_ICON_CSS}
        .bm-in { min-height:100%; box-sizing:border-box; display:flex; flex-direction:column;
                 padding:clamp(4.5rem, 9vh, 6rem) clamp(1.25rem, 5vw, 4rem) clamp(1.25rem, 3vw, 2.5rem); }
        .bm-grid { flex:1; display:grid; gap:clamp(.75rem, 1.2vw, 1rem); max-width:1240px; width:100%; margin:0 auto;
                   grid-template-columns:1.3fr 1fr 1fr 1fr; grid-auto-rows:minmax(9rem, 1fr);
                   grid-template-areas:"a b b c" "a d e c" "f g g g"; }
        .bm-grid > :nth-child(1) { grid-area:a; } .bm-grid > :nth-child(2) { grid-area:b; } .bm-grid > :nth-child(3) { grid-area:c; }
        .bm-grid > :nth-child(4) { grid-area:d; } .bm-grid > :nth-child(5) { grid-area:e; } .bm-grid > :nth-child(6) { grid-area:f; }
        .bm-grid > :nth-child(7) { grid-area:g; }
        .bm-box { position:relative; display:flex; flex-direction:column; justify-content:space-between; gap:1.25rem; min-width:0;
                  padding:clamp(1.1rem, 1.6vw, 1.5rem); border:1px solid rgba(255,255,255,.38); border-radius:16px; color:#fff; text-decoration:none;
                  font:inherit; text-align:left; background:none; cursor:pointer;
                  opacity:0; transform:translateY(18px);
                  transition:opacity .5s ease, transform .7s cubic-bezier(.22,1,.36,1), border-color .25s, background .25s; }
        .bm.is-open .bm-box { opacity:1; transform:none; }
        ${ITEMS.map((_, i) => `.bm.is-open .bm-box:nth-child(${i + 1}) { transition-delay:${(0.04 + i * 0.04).toFixed(2)}s, ${(0.04 + i * 0.04).toFixed(2)}s, 0s, 0s; }`).join('\n        ')}
        .bm-box:hover { border-color:#fff; background:rgba(255,255,255,.03); }
        .bm-box[data-here] { border-color:#fff; }
        .bm-box:focus-visible { outline:2px solid #fff; outline-offset:3px; }
        .bm-box.is-white { background:#fff; color:#080808; border-color:#fff; }
        .bm-box.is-white:hover { background:#ececec; }
        .bm-go { display:grid; place-items:center; width:44px; height:44px; border-radius:50%; border:1px solid rgba(255,255,255,.55);
                 font-size:1.05rem; transition:background .25s, color .25s, transform .35s cubic-bezier(.22,1,.36,1); }
        .is-white .bm-go { border-color:rgba(8,8,8,.5); }
        @media (hover:hover) {
          .bm-box:hover .bm-go { background:#fff; color:#080808; transform:rotate(-45deg); }
          .bm-box.is-white:hover .bm-go { background:#080808; color:#fff; }
        }
        .bm-box h2 { margin:0 0 .5rem; font-family:'Inter',system-ui,sans-serif; font-weight:500; font-size:clamp(1rem, 1.5vw, 1.35rem);
                     text-transform:uppercase; letter-spacing:.01em; }
        .bm-box p { margin:0; max-width:40ch; font-size:clamp(.8rem, .9vw, .88rem); line-height:1.55; color:rgba(255,255,255,.68); }
        .is-white p { color:rgba(8,8,8,.68); }
        @media (max-width:899px) {
          .bm-in { padding-top:4.25rem; }
          .bm-grid { grid-template-columns:1fr 1fr; grid-auto-rows:auto; flex:none; gap:.6rem;
                     grid-template-areas:"a a" "b c" "d e" "f f" "g g"; }
          .bm-box { gap:.8rem; padding:.95rem 1rem; border-radius:14px; }
          .bm-go { width:32px; height:32px; font-size:.9rem; }
          .bm-box h2 { margin-bottom:.3rem; }
          .bm-box p { font-size:.78rem; line-height:1.45; }
        }
        @media (prefers-reduced-motion: reduce) {
          .bm, .bm-box { transition:none; } .bm-box { opacity:1; transform:none; }
        }
      `}</style>
      <button type="button" className="dm-close" aria-label="Close menu"><FlagIcon /></button>
      <div className="bm-in">
        <nav className="bm-grid" aria-label="Site">
          {ITEMS.map((it) => {
            const inner = (
              <>
                <span className="bm-go" aria-hidden="true">→</span>
                <span>
                  <h2>{it.label}</h2>
                  <p>{it.p}</p>
                </span>
              </>
            )
            return it.apply
              ? <button key={it.label} type="button" className="bm-box is-white" data-apply="">{inner}</button>
              : <a key={it.label} className="bm-box" href={it.href}>{inner}</a>
          })}
        </nav>
      </div>
    </dialog>
  )
})
