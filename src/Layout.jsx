import { useEffect } from 'react'
import { ApplyProvider } from './components/ui/ApplyModal'
import { Preloader } from './components/ui/Preloader'
import { Nav } from './components/Nav'
import { Footer } from './components/Footer'
import { useSmoothScroll } from './lib/useSmoothScroll'

/**
 * Shared shell for every page entry.
 *
 * showPreloader is false by default: the preloader is a first-impression
 * device for the landing page. Firing it on every navigation in a multi-page
 * build would put a curtain between the visitor and the content they just
 * clicked through to.
 */
// Dec 16 2026 (Jack): every page is black, no white sections. `dark` is kept
// so old call sites still read, but it no longer switches anything.
export function Layout({ children, showPreloader = false }) {
  const dark = true
  useSmoothScroll()
  // A dark page has to be dark all the way down, or the header's
  // surface sampling can catch the white body between sections.
  useEffect(() => {
    if (!dark) return
    const prev = document.body.style.background
    document.body.style.background = '#000'
    return () => { document.body.style.background = prev }
  }, [dark])
  return (
    <ApplyProvider>
      {showPreloader && <Preloader />}
      <Nav />
      <main style={{ background: '#000', color: '#fff' }}>{children}</main>
      <Footer />
    </ApplyProvider>
  )
}
