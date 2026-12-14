/* The BlackWater mark, exactly as Jack supplied it (Oct 23 2026): his own
   black-on-white artwork turned into an alpha cut-out at /brand/mark.png and
   used as a mask, so the shape is his pixels, never a redraw. An earlier
   version redrew it from public/logo.svg, which has rounded ends and the
   wrong proportions. The fill is `currentColor`, so it takes the text colour
   of wherever it sits.
   Dec 13 2026: switched to Jack's thicker-line version (mark-bold.png, cut
   from his own 1254px artwork, upscaled 4x and edge-sharpened, same shape). */
export function BrandMark({ className = '', style }) {
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        display: 'block',
        aspectRatio: '1200 / 1114',
        backgroundColor: 'currentColor',
        WebkitMask: 'url(/brand/mark-bold.webp) center / contain no-repeat',
        mask: 'url(/brand/mark-bold.webp) center / contain no-repeat',
        ...style,
      }}
    />
  )
}
