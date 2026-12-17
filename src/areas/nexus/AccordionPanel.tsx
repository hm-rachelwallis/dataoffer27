import type { ReactNode } from 'react'

type Props = {
  title: string
  open: boolean
  onToggle: () => void
  /** The data entry landing uses the darker panel body. */
  darker?: boolean
  children: ReactNode
}

/** The live accordion: a panel whose body carries `open` or `closed`. Only one is open at a time. */
export function AccordionPanel({ title, open, onToggle, darker = false, children }: Props) {
  return (
    <div className={`panel${darker ? ' darker' : ''}`}>
      <div className="panel-heading" role="button" aria-expanded={open} onClick={onToggle}>
        <h4>
          {title}
          <i className={`fa ${open ? 'fa-caret-down' : 'fa-caret-left'} pull-right`} />
        </h4>
      </div>
      <div className={`panel-body ${open ? 'open' : 'closed'}`}>{children}</div>
    </div>
  )
}
