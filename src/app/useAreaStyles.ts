import { useEffect, useState } from 'react'

/**
 * Loads an area's stylesheets while that area is mounted and removes them when it unmounts.
 * The three areas use different, conflicting CSS frameworks, so only one set is live at a time.
 * Returns false until every sheet has loaded, so the area never paints unstyled.
 * `hrefs` must be a stable (module-level) array.
 */
export function useAreaStyles(hrefs: readonly string[]): boolean {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    const links = hrefs.map((href) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = href
      return link
    })
    const loaded = links.map(
      (link) =>
        new Promise<void>((resolve) => {
          link.addEventListener('load', () => resolve())
          link.addEventListener('error', () => resolve())
        }),
    )
    links.forEach((link) => document.head.appendChild(link))
    void Promise.all(loaded).then(() => {
      if (!cancelled) setReady(true)
    })
    return () => {
      cancelled = true
      links.forEach((link) => link.remove())
      setReady(false)
    }
  }, [hrefs])

  return ready
}
