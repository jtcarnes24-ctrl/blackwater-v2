import { useEffect, useRef, useState } from 'react'
import { makePacer } from '../lib/pacer'

/* Results tunnel (Dec 13 2026, after the "Perspective Scroll" reference Jack
   sent). One pinned section replaces the old stat counters and the screenshot
   ring: real client dashboards float past in a 3D tunnel while the middle
   steps through the headline numbers as you scroll.

   The scene maths is the reference's (seeded layout, inward-facing planes,
   55 degree field of view, depth fade, painter order). What changed for a
   page section: page scroll drives the depth instead of a captured wheel, it
   only runs while the section is on screen, phones mount fewer cards, and the
   cards keep each screenshot's own shape so no number gets cropped.

   Every image is a real Shopify or Ads Manager screenshot, cropped to its key
   figure with the store name cut off. Do not add one without its source. */

const SHOTS = [
  ['/results-tunnel/r42.webp', 760, 511], ['/results-tunnel/r29.webp', 760, 445],
  ['/results-cards/result-8.webp', 600, 400], ['/results-tunnel/r36.webp', 760, 508],
  ['/results-tunnel/r28.webp', 760, 544], ['/results-tunnel/r19.webp', 729, 525],
  ['/results-tunnel/r01.webp', 760, 523], ['/results-cards/result-9.webp', 600, 400],
  ['/results-tunnel/r30.webp', 760, 438], ['/results-tunnel/r39.webp', 760, 553],
  ['/results-cards/result-1.webp', 600, 400], ['/results-tunnel/r22.webp', 610, 455],
  ['/results-tunnel/r00.webp', 760, 512], ['/results-tunnel/r31.webp', 760, 447],
  ['/results-cards/result-3.webp', 600, 400], ['/results-tunnel/r40.webp', 760, 519],
  ['/results-tunnel/r33.webp', 760, 476], ['/results-tunnel/r25.webp', 760, 517],
  ['/results-cards/result-7.webp', 600, 400], ['/results-tunnel/r35.webp', 760, 514],
  ['/results-tunnel/r32.webp', 760, 412], ['/results-cards/result-2.webp', 600, 400],
  ['/results-tunnel/r38.webp', 760, 541], ['/results-tunnel/r18.webp', 760, 559],
  ['/results-tunnel/r16.webp', 760, 537], ['/results-tunnel/r27.webp', 760, 474],
  ['/results-cards/result-5.webp', 600, 400], ['/results-tunnel/r15.webp', 760, 539],
  ['/results-tunnel/r24.webp', 760, 638], ['/results-tunnel/r20.webp', 760, 282],
  ['/results-tunnel/r12.webp', 760, 344],
]

// Same figures the site has always shown, plus the confirmed $1M+.
const STATS = [
  { value: '500+', label: 'Creatives scaled' },
  { value: '4.2x', label: 'Average ROAS' },
  { value: '$1M+', label: 'Generated for our clients' },
  { value: '35+', label: 'Brands worked with' },
  { value: '$7.32', label: 'Average CAC' },
]

const FAR_DEPTH = 72
const LOOP_LENGTH = 76
const PX = 100
const CARD_W = 5.2
const INNER_RADIUS = CARD_W * 2
const OUTER_RADIUS = INNER_RADIUS + CARD_W * 3.6
const SQUASH = 0.9
const FOV = 55
const DRIFT = 1.4          // units per second at rest (reference 3.6; scroll does the travelling here)
const TRAVEL = 64          // units moved over the whole section
const BOX_W = 624        // reference 520x380, up 20% so the figures read as cards pass
const BOX_H = 456
const VH_PER_STEP = 75

// Eased black ramp (smoothstep over 13 stops) so the seam with the hero has no visible edge.
const ramp = (dir) => `linear-gradient(${dir}, ${Array.from({ length: 13 }, (_, i) => {
  const t = i / 12
  return `rgba(0,0,0,${(t * t * (3 - 2 * t)).toFixed(3)}) ${(t * 100).toFixed(1)}%`
}).join(', ')})`

function layout(count) {
  let seed = 873218
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  return Array.from({ length: count }, (_, i) => {
    const angle = random() * Math.PI * 2
    const radius = INNER_RADIUS + Math.sqrt(random()) * (OUTER_RADIUS - INNER_RADIUS)
    const [src, w, h] = SHOTS[i % SHOTS.length]
    const ar = w / h
    const size = ar > BOX_W / BOX_H ? [BOX_W, BOX_W / ar] : [BOX_H * ar, BOX_H]
    return { src, size, x: Math.cos(angle) * radius, y: Math.sin(angle) * radius * SQUASH, depth: -FAR_DEPTH * (i + 0.5) / count }
  })
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// The reference's inward-facing matrix3d, as the 3x3 GL wants (column-major).
function inward(x, y) {
  const len = Math.hypot(x, y)
  const nx = -x / len
  const ny = -y / len
  const side = Math.sign(nx) || 1
  return new Float32Array([0, 0, -side, -ny * side, nx * side, 0, nx, ny, 0])
}

/* Drawn on one WebGL canvas, not 120 DOM layers. As DOM planes the phone kept
   evicting and re-decoding screenshots as cards hid and came back (they
   flashed blank, then popped in) and re-sorted 120 layers every frame (lag).
   Here each screenshot is uploaded to the GPU once and every frame is a
   single canvas draw. The projection is the same as CSS perspective: camera
   at the origin, 55 degree vertical field of view, card z = depth * 100px. */
const VERT = `#version 300 es
in vec2 corner;
uniform mat3 rot;
uniform vec3 pos;
uniform vec2 size;
uniform mat4 proj;
out vec2 uv;
void main() {
  uv = corner + 0.5;
  vec3 w = rot * vec3(corner * size, 0.0) + pos;
  gl_Position = proj * vec4(w.x, -w.y, w.z, 1.0);
}`
// highp, not mediump: the size uniform is shared with the vertex stage and a
// precision mismatch makes the program fail to link (no cards at all).
const FRAG = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D tex;
uniform vec2 size;
uniform float alpha;
out vec4 color;
void main() {
  vec2 q = abs((uv - 0.5) * size) - (size * 0.5 - 14.0);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 14.0;
  float edge = clamp(0.5 - d / fwidth(d), 0.0, 1.0);
  vec4 c = texture(tex, uv);
  color = vec4(c.rgb, 1.0) * (alpha * edge);
}`

function startScene(canvas, cards, onLost) {
  // No antialias: the shader already smooths every card edge, so it was paid for twice.
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'corner')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const u = {}
  for (const n of ['rot', 'pos', 'size', 'proj', 'alpha', 'tex']) u[n] = gl.getUniformLocation(prog, n)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.disable(gl.DEPTH_TEST)
  gl.disable(gl.CULL_FACE)
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')

  // One texture per screenshot, shared by every card that shows it.
  const textures = new Map()
  const pending = []
  for (const [src] of SHOTS) {
    const t = { tex: null, born: 0 }
    textures.set(src, t)
    const img = new Image()
    img.decoding = 'async'
    img.src = src
    img.decode().then(() => { t.img = img; pending.push(t) }).catch(() => {})
  }
  // Uploading (and building mipmaps) blocks the main thread, so it happens one
  // screenshot per frame instead of all 31 at once mid-scroll.
  function upload(t) {
      if (gl.isContextLost()) return
      const img = t.img
      t.img = null
      t.tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t.tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
      t.born = performance.now()
  }

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost() }, { once: true })

  const order = cards.map((_, i) => i)
  const depths = new Float32Array(cards.length)
  const proj = new Float32Array(16)

  return {
    // Uploads one waiting screenshot; true while more are waiting.
    warm() {
      if (pending.length) upload(pending.shift())
      return pending.length > 0
    },
    resize(w, h, dpr) {
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      const f = 1 / Math.tan(FOV * Math.PI / 360), near = 1, far = 20000
      proj.fill(0)
      proj[0] = f / (w / h); proj[5] = f
      proj[10] = (far + near) / (near - far); proj[11] = -1
      proj[14] = 2 * far * near / (near - far)
      gl.uniformMatrix4fv(u.proj, false, proj)
    },
    draw(placed, travel, sx, sy, now) {
      if (pending.length) upload(pending.shift())
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      for (let i = 0; i < placed.length; i++) {
        depths[i] = ((placed[i].depth + travel + FAR_DEPTH) % LOOP_LENGTH + LOOP_LENGTH) % LOOP_LENGTH - FAR_DEPTH
      }
      order.sort((a, b) => depths[a] - depths[b])     // far to near, so nearer cards paint over
      for (const i of order) {
        const d = depths[i]
        // Far end fades in like the reference; the near end now fades out too,
        // instead of a card vanishing at the camera.
        const fade = clamp((d + FAR_DEPTH) / 25.2, 0, 1) * clamp((-d - 0.3) / 2.5, 0, 1)
        if (fade < 0.002) continue
        const c = placed[i]
        const t = textures.get(c.src)
        if (!t.tex) continue
        const a = fade * clamp((now - t.born) / 400, 0, 1)   // first appearance eases in, never pops
        gl.bindTexture(gl.TEXTURE_2D, t.tex)
        gl.uniformMatrix3fv(u.rot, false, c.rot)
        gl.uniform3f(u.pos, c.x * PX - sx, c.y * PX - sy, d * PX)
        gl.uniform2f(u.size, c.size[0], c.size[1])
        gl.uniform1f(u.alpha, a)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
    },
    dispose() {
      for (const t of textures.values()) if (t.tex) gl.deleteTexture(t.tex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    },
  }
}

export function ResultsTunnel({ heading = true, cta = null }) {
  const section = useRef(null)
  const stage = useRef(null)
  const canvasRef = useRef(null)
  const seam = useRef(null)
  const edgeTop = useRef(null)
  const edgeBot = useRef(null)
  // Phones get fewer cards. Client-rendered site, so window is there at first render.
  const [cards] = useState(() => layout(window.matchMedia('(max-width: 767px)').matches ? 70 : 120))
  const [step, setStep] = useState(0)
  const steps = (heading ? 1 : 0) + STATS.length

  useEffect(() => {
    const sec = section.current
    const st = stage.current
    const cv = canvasRef.current
    const sm = seam.current
    const eT = edgeTop.current
    const eB = edgeBot.current
    const root = document.documentElement
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, last = 0, travel = 0, drift = 0, active = false, near = false, warmer = 0, scale = 1
    let px = 0, py = 0, cx = 0, cy = 0
    let top = 0, span = 1, h = 1, secH = 1, rampH = 1, placed = [], shown = -1, clear = false
    let scene = null

    const sharpness = () => Math.min(window.devicePixelRatio || 1, 1.5) * scale
    const pace = makePacer((s) => { scale = s; if (scene) scene.resize(st.clientWidth, h, sharpness()) })

    const boot = () => { scene = startScene(cv, cards, () => { scene = null }) }

    function measure() {
      const w = st.clientWidth
      h = st.clientHeight
      top = sec.getBoundingClientRect().top + window.scrollY
      secH = sec.offsetHeight
      span = Math.max(1, secH - h)
      rampH = eT.offsetHeight
      const hs = clamp(w / h, 0.4, 1)
      placed = cards.map(c => {
        const x = c.x * hs
        return { src: c.src, size: c.size, x, y: c.y, depth: c.depth, rot: inward(x, c.y) }
      })
      if (scene) scene.resize(w, h, sharpness())
      schedule()
    }

    function render(now) {
      frame = 0
      if (last) pace((now - last) / 1000)
      const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 0
      last = now
      const calm = still.matches
      const y = window.scrollY
      const p = clamp((y - top) / span, 0, 1)
      const stageTop = y < top ? top - y : Math.min(0, top + span - y)   // stage's own top on screen
      eT.style.transform = `translate3d(0,${(top - y - stageTop).toFixed(1)}px,0)`
      eB.style.transform = `translate3d(0,${(top + secH - y - stageTop - rampH).toFixed(1)}px,0)`
      // The black fade over the hero's bottom only comes in once this section
      // starts to enter, so the hero's Apply button is untouched at rest.
      sm.style.opacity = clamp((window.innerHeight - (top - y)) / (window.innerHeight * 0.35), 0, 1).toFixed(3)
      // While the tunnel fills the screen, drop the header's dark backing so it
      // doesn't lay a tinted band across the cards.
      const pinned = y >= top - 2 && y <= top + span + h * 0.5
      if (pinned !== clear) { clear = pinned; root.classList.toggle('rt-clear', pinned) }
      const s = Math.min(steps - 1, Math.floor(p * steps))
      if (s !== shown) { shown = s; setStep(s) }
      if (!calm) drift += DRIFT * dt
      const goal = p * TRAVEL + drift
      travel += (goal - travel) * (calm ? 1 : 1 - Math.exp(-5 * dt))
      const e = calm ? 0 : 1 - Math.exp(-3 * dt)
      cx += (px - cx) * e
      cy += (py - cy) * e
      if (scene) scene.draw(placed, travel, calm ? 0 : cx * 60, calm ? 0 : cy * 60, now)
      if (active) schedule()
    }

    function schedule() {
      if (!frame && active && !document.hidden) frame = requestAnimationFrame(render)
    }
    function onMove(e) {
      if (e.pointerType !== 'mouse') return
      px = (e.clientX / st.clientWidth) * 2 - 1
      py = (e.clientY / st.clientHeight) * 2 - 1
    }
    function onVisibility() {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; last = 0 } else schedule()
    }
    function onRestored() { boot(); measure() }

    // Dec 27 2026: textures load once the section is within a screen, but
    // frames only run while it is really on screen. It used to draw all 120
    // cards behind the hero, so slow devices carried both at once.
    const warm = () => {
      warmer = 0
      if (scene && near && !active) { scene.warm(); warmer = setTimeout(warm, 60) }
    }
    const ioNear = new IntersectionObserver(([en]) => {
      near = en.isIntersecting
      clearTimeout(warmer)
      if (!near) return
      if (!scene) { boot(); measure() }
      warm()
    }, { rootMargin: '100% 0px' })
    ioNear.observe(sec)
    const io = new IntersectionObserver(([en]) => {
      active = en.isIntersecting
      if (active) {
        clearTimeout(warmer)
        if (!scene) boot()
        last = 0
        measure()
      } else {
        cancelAnimationFrame(frame); frame = 0
        sm.style.opacity = '0'
        if (clear) { clear = false; root.classList.remove('rt-clear') }
        if (near) warm()
      }
    }, { rootMargin: '4% 0px' })
    io.observe(sec)
    const ro = new ResizeObserver(measure)
    ro.observe(st)
    cv.addEventListener('webglcontextrestored', onRestored)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(warmer)
      ioNear.disconnect()
      io.disconnect()
      ro.disconnect()
      cv.removeEventListener('webglcontextrestored', onRestored)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVisibility)
      root.classList.remove('rt-clear')
      if (scene) scene.dispose()
    }
  }, [cards, steps])

  const statStep = heading ? step - 1 : step

  return (
    <section ref={section} id="results" className="rt" style={{ height: `${100 + steps * VH_PER_STEP}vh` }} aria-labelledby="rt-title">
      <div ref={stage} className="rt-stage">
        <canvas ref={canvasRef} className="rt-canvas" aria-hidden="true" />
        {/* Fades at the section's top and bottom edges, kept inside the pinned
            stage (under the text and button) and moved with the section each
            frame, so cards rise out of black and sink back into it. */}
        <div ref={edgeTop} className="rt-edge" aria-hidden="true" />
        <div ref={edgeBot} className="rt-edge rt-edge-b" aria-hidden="true" />

        <h2 id="rt-title" className="rt-sr">Client results</h2>
        <ul className="rt-sr">
          {STATS.map(s => <li key={s.label}>{s.value} {s.label.toLowerCase()}</li>)}
          <li>Real Shopify and Meta Ads Manager screenshots from client accounts.</li>
        </ul>

        <div className="rt-copy" aria-hidden="true">
          {heading && (
            <div className={`rt-slide${step === 0 ? ' is-on' : step > 0 ? ' is-past' : ''}`}>
              <p className="rt-head">Results that <span className="emph">speak</span></p>
            </div>
          )}
          {STATS.map((s, i) => (
            <div key={s.label} className={`rt-slide${statStep === i ? ' is-on' : statStep > i ? ' is-past' : ''}`}>
              <p className="rt-num">{s.value}</p>
              <p className="rt-label">{s.label}</p>
            </div>
          ))}
        </div>
        {cta && <div className={`rt-cta${statStep === STATS.length - 1 ? ' is-on' : ''}`}>{cta}</div>}
      </div>
      {/* Seam with the section above: the hero fades down to black (once this
          section starts entering), then the cards fade up out of it. */}
      <div ref={seam} className="rt-seam" aria-hidden="true" />


      <style>{`
        .rt { position:relative; z-index:1; background:#000000; --rt-fade:clamp(180px,30vh,320px); }
        .rt-seam { position:absolute; left:0; right:0; bottom:100%; height:var(--rt-fade); pointer-events:none; opacity:0;
                   background:${ramp('to bottom')}; }
        .rt-edge { position:absolute; left:0; right:0; top:0; height:var(--rt-fade); z-index:1; pointer-events:none;
                   background:${ramp('to top')}; will-change:transform; }
        .rt-edge-b { background:${ramp('to bottom')}; transform:translate3d(0,200vh,0); }
        /* Dec 15 2026: the moving bottom ramp above is set from script and can
           trail the scroll by a frame, which showed cards as thin white lines
           right on the seam with the next section. This one is pinned to the
           section's own bottom, so it moves with the page and never trails. */
        .rt::after { content:''; position:absolute; left:0; right:0; bottom:0; height:var(--rt-fade); z-index:3; pointer-events:none;
                     background:${ramp('to bottom')}; }
        /* lvh, not svh: sized to the screen with Safari's toolbar hidden, so no
           strip without cards opens up at the bottom when the toolbar slides away. */
        .rt-stage { position:sticky; top:0; height:100vh; height:100lvh; overflow:hidden; background:#000000; }
        .rt-canvas { position:absolute; inset:0; width:100%; height:100%; display:block; z-index:0; }
        html.rt-clear .hdr::before { opacity:0 !important; }
        html.rt-clear .hdr { text-shadow:0 1px 12px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.5); }
        .rt-copy { position:absolute; inset:0; z-index:2; display:grid; place-items:center; pointer-events:none;
                   background:radial-gradient(closest-side, rgba(0,0,0,.72), rgba(0,0,0,.38) 55%, transparent); }
        .rt-slide { grid-area:1/1; text-align:center; color:#fff; opacity:0; transform:translateY(28px);
                    transition:opacity .55s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1); }
        .rt-slide.is-past { transform:translateY(-28px); }
        .rt-slide.is-on { opacity:1; transform:none; }
        .rt-head { margin:0; font-size:clamp(2.6rem,7vw,7rem); font-weight:700; letter-spacing:-.03em; line-height:.95;
                   text-transform:uppercase; max-width:9ch; }
        .rt-num { margin:0; font-size:clamp(4.75rem, min(16vw, 26svh), 14rem); font-weight:700; letter-spacing:-.05em; line-height:.9; }
        .rt-label { margin:.6rem 0 0; font-family:'Playfair Display',serif; font-style:italic; font-weight:500;
                    font-size:clamp(1.35rem,2.6vw,2.4rem); letter-spacing:-.01em; color:rgba(255,255,255,.86); }
        .rt-cta { position:absolute; left:50%; bottom:clamp(2.5rem,9svh,5rem); bottom:calc(100lvh - 100svh + clamp(2.5rem,9svh,5rem)); z-index:4; transform:translate(-50%,16px);
                  opacity:0; pointer-events:none; transition:opacity .5s, transform .6s cubic-bezier(.22,1,.36,1); }
        .rt-cta.is-on { opacity:1; transform:translate(-50%,0); pointer-events:auto; }
        .rt-all { display:inline-flex; align-items:center; gap:.5rem; padding:.85rem 1.5rem; border-radius:999px; background:#fff;
                  color:#0b0b0b; font-size:.95rem; font-weight:500; text-decoration:none; white-space:nowrap; }
        .rt-all:focus-visible { outline:2px solid #fff; outline-offset:3px; }
        .rt-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; margin:0; padding:0; }
        @media (prefers-reduced-motion: reduce) { .rt-slide, .rt-cta { transition:none; } }
      `}</style>
    </section>
  )
}
