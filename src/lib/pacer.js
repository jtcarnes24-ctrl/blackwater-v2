/* Watches real frame times while a canvas is animating and lowers its
   sharpness when the device cannot keep up (Dec 27 2026: Jack saw lag on a
   weaker device). Call it with each frame's length in seconds. onScale gets
   the resolution multiplier to use. If a step down does not help, the slow
   part is not the pixels, so it goes back up one step and stops trying. */
const STEPS = [1, 0.75, 0.55]
const FRAMES = 40
const SLOW = 0.022 // under about 45 frames a second

export function makePacer(onScale) {
  let sum = 0
  let n = 0
  let level = 0
  let before = 0
  let done = false
  return (dt) => {
    if (done || dt <= 0 || dt > 0.5) return
    sum += dt
    if (++n < FRAMES) return
    const avg = sum / n
    sum = 0
    n = 0
    if (avg <= SLOW) return
    if (level > 0 && avg > before * 0.92) {
      done = true
      onScale(STEPS[level - 1])
      return
    }
    if (level === STEPS.length - 1) { done = true; return }
    before = avg
    onScale(STEPS[++level])
  }
}
