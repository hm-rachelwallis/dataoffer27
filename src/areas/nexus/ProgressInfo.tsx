import { createElement } from 'react'
import { useNavigate } from 'react-router'
import type { ProgressCard } from '../../fixtures/nexus'
import { useNexusContext } from './paths'

/**
 * A data collection's status card. Rendered inside a <progress-info> element because the live
 * stylesheet sets the card's minimum height with a `progress-info div.section` selector.
 */
export function ProgressInfo({ card }: { card: ProgressCard }) {
  const navigate = useNavigate()
  const { base } = useNexusContext()

  return createElement(
    'progress-info',
    null,
    <div className="section">
      <h2>{card.title}</h2>
      <div className="row stats">
        <div className="col-xs-12">
          {card.percent !== undefined && (
            <div className="progress">
              <div
                className={`progress-bar progress-bar-striped active progress-bar-${card.tone ?? 'danger'}`}
                style={{ width: `${card.percent}%` }}
              >
                {card.percent}%
              </div>
            </div>
          )}
          <div className="stat">
            <span className="t">Status</span>
            <span className="d">{card.status}</span>
          </div>
          <div className="stat">
            <span className="t">Last Updated</span>
            <span className="d">{card.lastUpdated}</span>
          </div>
          <div className="stat">
            <span className="t">Updated By</span>
            <span className="d">{card.updatedBy}</span>
          </div>
        </div>
      </div>
      <div className="row actions">
        <div className="col-xs-12">
          {card.actions.map((action) => (
            <div className="action" key={action.label}>
              <button
                type="button"
                id={action.id}
                className="btn btn-default btn-block"
                title={action.to === undefined ? 'Not built yet in the prototype' : undefined}
                onClick={() => action.to !== undefined && navigate(base + action.to)}
              >
                {action.label}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>,
  )
}
