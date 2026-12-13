/* Flag-style menu icon (Jack's "Controlboard" reference, Dec 13 2026): a solid
   canton, two short stripes beside it, two full stripes under it.

   The same icon sits in the header (opens the menu) and in the menu dialog
   (closes it), at exactly the same spot. Inside an open menu (.dm.is-open)
   it morphs: the canton and short stripes fold away and the two long stripes
   swing into an X; on close it folds back into the flag. */

export const FLAG_ICON_CSS = `
  .fx { display:block; overflow:visible; }
  .fx rect { transition:transform 420ms cubic-bezier(.22,1,.36,1), opacity 300ms ease; transform-box:view-box; }
  .fx .fx-canton { transform-origin:4.5px 4.5px; }
  .fx .fx-short { transform-origin:31px 0; }
  .fx .fx-long { transform-origin:15.5px 10px; }
  .dm.is-open .fx .fx-canton { transform:scale(0); opacity:0; }
  .dm.is-open .fx .fx-short { transform:scaleX(0); opacity:0; }
  .dm.is-open .fx .fx-a { transform:rotate(45deg) scale(.82, .62) translate(0, -3px); }
  .dm.is-open .fx .fx-b { transform:rotate(-45deg) scale(.82, .62) translate(0, -8.5px); }
  @media (prefers-reduced-motion: reduce) { .fx rect { transition:none; } }
`

export function FlagIcon() {
  return (
    <svg className="fx" width="31" height="20" viewBox="0 0 31 20" fill="currentColor" aria-hidden="true">
      <rect className="fx-canton" x="0" y="0" width="9" height="9" />
      <rect className="fx-short" x="11" y="0" width="20" height="3" />
      <rect className="fx-short" x="11" y="6" width="20" height="3" />
      <rect className="fx-long fx-a" x="0" y="11.5" width="31" height="3" />
      <rect className="fx-long fx-b" x="0" y="17" width="31" height="3" />
    </svg>
  )
}
