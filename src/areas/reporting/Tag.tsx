import { createElement, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type TagProps = { is: string; id?: string; className?: string; children?: ReactNode }

/**
 * Renders one of the live site's Angular host elements (`<sidebar>`, `<dashboard-section>` and so
 * on). The live stylesheet selects on some of these tag names, so the prototype keeps them.
 */
export function Tag({ is, children, ...rest }: TagProps) {
  if (!is.includes('-')) return <PlainTag is={is}>{children}</PlainTag>
  return createElement(is, rest, children)
}

/**
 * A tag with no hyphen (`<sidebar>`) is not a custom element, and React warns when asked to render
 * one. This makes the element directly and renders the children into it. The wrapper takes no part
 * in layout, so the element still behaves as a child of the wrapper's parent.
 */
function PlainTag({ is, children }: { is: string; children?: ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [host] = useState(() => document.createElement(is))
  useLayoutEffect(() => {
    wrapper.current!.appendChild(host)
    return () => host.remove()
  }, [host])
  return (
    <div ref={wrapper} style={{ display: 'contents' }}>
      {createPortal(children, host)}
    </div>
  )
}
