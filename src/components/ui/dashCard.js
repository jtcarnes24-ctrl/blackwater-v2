/* Paints one hero dashboard card to a canvas (Dec 16 2026), after a
   bank-card reference Jack sent: a deep colour wash (or a brand photo under
   that wash, once Jack supplies photos), a fine halftone screen, Jack's mark
   top left (his own file, passed in as a loaded image), and a small sales
   dashboard: a sparkline, one big real number, a growth chip and two detail
   rows. The sparkline's shape is decoration, not data. */

export const DASH_W = 256
export const DASH_H = 320

const FONT = '"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif'
const f = (w, px) => `${w} ${px}px ${FONT}`
const hex = (c) => {
  const n = parseInt(c.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`
const W = [255, 255, 255]

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/* part: 'photo' paints only the frosted photo (no colour tint, Jack Dec 16
   2026: "just frosted glass and no color"), 'ui' only the mark, chart and
   numbers on a clear background, so the photo can sit see-through under the
   glass while the text stays sharp. Leave it out for the original card. */
export function paintDashCard(card, pxWidth, part) {
  const cv = document.createElement('canvas')
  const k = pxWidth / DASH_W
  cv.width = Math.round(pxWidth)
  cv.height = Math.round(DASH_H * k)
  const ctx = cv.getContext('2d')
  ctx.setTransform(k, 0, 0, k, 0, 0)
  const [deep, mid, hot] = card.tones || ['#000', '#000', '#000']

  if (part === 'photo') {
    const p = card.photo
    if (p && p.naturalWidth) {
      const sc = Math.max(DASH_W / p.naturalWidth, DASH_H / p.naturalHeight)
      const dw = p.naturalWidth * sc
      const dh = p.naturalHeight * sc
      ctx.filter = 'blur(2.2px) saturate(.85)'
      ctx.drawImage(p, (DASH_W - dw) / 2 - 4, (DASH_H - dh) / 2 - 4, dw + 8, dh + 8)
      ctx.filter = 'none'
    }
    const haze = ctx.createLinearGradient(0, 0, DASH_W * 0.6, DASH_H)
    haze.addColorStop(0, 'rgba(255,255,255,.22)')
    haze.addColorStop(0.5, 'rgba(255,255,255,.08)')
    haze.addColorStop(1, 'rgba(255,255,255,.04)')
    ctx.fillStyle = haze
    ctx.fillRect(0, 0, DASH_W, DASH_H)
    const shade = ctx.createLinearGradient(0, DASH_H * 0.4, 0, DASH_H)
    shade.addColorStop(0, 'rgba(0,0,0,0)')
    shade.addColorStop(1, 'rgba(0,0,0,.6)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, DASH_W, DASH_H)
    return cv
  }
  if (part !== 'ui') {
    // Base: a brand photo if there is one, else the colour wash.
    if (card.photo && card.photo.naturalWidth) {
      const p = card.photo
      const s = Math.max(DASH_W / p.naturalWidth, DASH_H / p.naturalHeight)
      const dw = p.naturalWidth * s
      const dh = p.naturalHeight * s
      ctx.filter = 'grayscale(1) contrast(1.15)'
      ctx.drawImage(p, (DASH_W - dw) / 2, (DASH_H - dh) / 2, dw, dh)
      ctx.filter = 'none'
      ctx.globalCompositeOperation = 'multiply'
      const t = ctx.createLinearGradient(0, 0, DASH_W * 0.45, DASH_H)
      t.addColorStop(0, hot)
      t.addColorStop(0.6, mid)
      t.addColorStop(1, deep)
      ctx.fillStyle = t
      ctx.fillRect(0, 0, DASH_W, DASH_H)
      ctx.globalCompositeOperation = 'source-over'
      const shade = ctx.createLinearGradient(0, DASH_H * 0.45, 0, DASH_H)
      shade.addColorStop(0, 'rgba(0,0,0,0)')
      shade.addColorStop(1, 'rgba(0,0,0,.55)')
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, DASH_W, DASH_H)
    } else {
      const g = ctx.createLinearGradient(0, 0, DASH_W * 0.45, DASH_H)
      g.addColorStop(0, mid)
      g.addColorStop(0.55, deep)
      g.addColorStop(1, '#070608')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, DASH_W, DASH_H)
      const hc = hex(hot)
      const r = ctx.createRadialGradient(DASH_W * 0.78, DASH_H * 0.3, 0, DASH_W * 0.78, DASH_H * 0.3, DASH_W * 0.85)
      r.addColorStop(0, rgba(hc, 0.9))
      r.addColorStop(0.5, rgba(hc, 0.28))
      r.addColorStop(1, rgba(hc, 0))
      ctx.fillStyle = r
      ctx.fillRect(0, 0, DASH_W, DASH_H)
    }
    // Halftone screen.
    ctx.fillStyle = 'rgba(0,0,0,.3)'
    ctx.beginPath()
    for (let y = 1.4, row = 0; y < DASH_H; y += 2.8, row++) {
      for (let x = row % 2 ? 1.4 : 0; x < DASH_W; x += 2.8) {
        ctx.moveTo(x + 0.7, y)
        ctx.arc(x, y, 0.7, 0, Math.PI * 2)
      }
    }
    ctx.fill()
  }

  // A soft shadow under all the white marks so they read over a bright
  // photo or the big logo showing through the glass.
  if (part === 'ui') {
    ctx.shadowColor = 'rgba(0,0,0,.45)'
    ctx.shadowBlur = 6
  }
  // Header: mark, then a two-line label.
  if (card.mark && card.mark.naturalWidth) {
    const mw = 22
    const mh = mw * (card.mark.naturalHeight / card.mark.naturalWidth)
    const off = document.createElement('canvas')
    off.width = Math.max(1, Math.round(mw * k))
    off.height = Math.max(1, Math.round(mh * k))
    const oc = off.getContext('2d')
    oc.drawImage(card.mark, 0, 0, off.width, off.height)
    oc.globalCompositeOperation = 'source-in'
    oc.fillStyle = '#fff'
    oc.fillRect(0, 0, off.width, off.height)
    ctx.drawImage(off, 17, 20, mw, mh)
  }
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = rgba(W, 0.95)
  ctx.font = f(500, 9.5)
  ctx.fillText('BlackWater', 46, 30)
  ctx.fillStyle = rgba(W, 0.72)
  ctx.font = f(400, 8)
  ctx.fillText(card.tag || '', 46, 41)

  // Sparkline.
  const pts = card.curve
  const x0 = 17
  const x1 = DASH_W - 17
  const yTop = 72
  const yBot = 150
  const P = pts.map((v, i) => [x0 + ((x1 - x0) * i) / (pts.length - 1), yBot - (yBot - yTop) * v])
  ctx.strokeStyle = rgba(W, 0.14)
  ctx.lineWidth = 0.6
  for (let i = 0; i < 4; i++) {
    const y = yTop + ((yBot - yTop) * i) / 3
    ctx.beginPath()
    ctx.moveTo(x0, y)
    ctx.lineTo(x1, y)
    ctx.stroke()
  }
  const path = () => {
    ctx.beginPath()
    ctx.moveTo(P[0][0], P[0][1])
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1]
      const [bx, by] = P[i]
      const mx = (ax + bx) / 2
      ctx.bezierCurveTo(mx, ay, mx, by, bx, by)
    }
  }
  path()
  ctx.lineTo(x1, yBot)
  ctx.lineTo(x0, yBot)
  ctx.closePath()
  const fg = ctx.createLinearGradient(0, yTop, 0, yBot)
  fg.addColorStop(0, rgba(W, 0.3))
  fg.addColorStop(1, rgba(W, 0))
  ctx.fillStyle = fg
  ctx.fill()
  path()
  ctx.strokeStyle = rgba(W, 0.95)
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'
  ctx.stroke()
  const [ex, ey] = P[P.length - 1]
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(ex, ey, 2.8, 0, Math.PI * 2)
  ctx.fill()

  // Number block.
  const lab = (t, x, y) => {
    ctx.fillStyle = rgba(W, 0.66)
    ctx.font = f(500, 6.6)
    ctx.fillText(t.toUpperCase(), x, y)
  }
  lab(card.label || '', 17, 186)
  ctx.fillStyle = '#fff'
  ctx.font = f(400, 27)
  ctx.fillText(card.value || '', 16, 214)
  const vw = ctx.measureText(card.value || '').width
  if (card.chip) {
    ctx.font = f(600, 8.4)
    const cw = ctx.measureText(card.chip).width + 13
    const cx = Math.min(16 + vw + 8, DASH_W - 17 - cw)
    roundRect(ctx, cx, 198, cw, 16, 8)
    ctx.fillStyle = rgba(W, 0.22)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.fillText(card.chip, cx + 6.5, 209)
  }
  ;(card.rows || []).slice(0, 2).forEach(([k2, v], i) => {
    const x = 17 + i * 80
    lab(k2, x, 250)
    ctx.fillStyle = '#fff'
    ctx.font = f(500, 12)
    ctx.fillText(v, x, 267)
  })
  ctx.fillStyle = rgba(W, 0.22)
  ctx.beginPath()
  ctx.arc(DASH_W - 30, 258, 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1.3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(DASH_W - 34.5, 262.5)
  ctx.lineTo(DASH_W - 25.5, 253.5)
  ctx.moveTo(DASH_W - 31.5, 253.5)
  ctx.lineTo(DASH_W - 25.5, 253.5)
  ctx.lineTo(DASH_W - 25.5, 259.5)
  ctx.stroke()
  if (card.footer) {
    ctx.fillStyle = rgba(W, 0.58)
    ctx.font = f(400, 7.2)
    ctx.fillText(card.footer, 17, 298)
  }
  return cv
}
