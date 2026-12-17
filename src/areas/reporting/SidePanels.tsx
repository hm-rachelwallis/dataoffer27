import { useState } from 'react'
import { useNavigate } from 'react-router'
import { peerFilters, peerGroupName, peersInGroup } from '../../fixtures/reporting'
import { useReporting } from './period'
import { Tag } from './Tag'

type PanelProps = { open: boolean; onClose: () => void }

/** The "Date range" panel that covers the page from the sidebar. Reset and Apply change nothing. */
export function DateRangePanel({ open, onClose }: PanelProps) {
  const navigate = useNavigate()
  const { period, data } = useReporting()
  return (
    <Tag is="sidebar-date-range" id="sidebar-date-range">
      <div className={`date-range sidebar-component${open ? '' : ' hide'}`}>
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <span className="hm-icon-close top-x" onClick={onClose} />
              <div className="header">
                <div>
                  <h1>Date Range</h1>
                  <h4>Select date range</h4>
                </div>
                <div className="date-range-header-buttons">
                  <button type="button" className="medium-blue">
                    Reset
                  </button>
                  <button type="button" className="upload-link" onClick={() => navigate('/nexus')}>
                    Enter data <span className="fas fa-external-link-alt" />
                  </button>
                  <button type="button" onClick={onClose}>
                    Apply date range
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div id="date-range-body" className="date-range-body">
              <div className="col-lg-12">
                <div className="table">
                  <table>
                    <thead>
                      <tr>
                        <th>Date section</th>
                        <th>Data period</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.dates.map(({ name, periods, allowPreviousYear }) => (
                        <tr key={`${period}-${name}`}>
                          <td>{name}</td>
                          <td>
                            <select defaultValue={periods[0]}>
                              {periods.map((period) => (
                                <option key={period}>{period}</option>
                              ))}
                            </select>
                            {allowPreviousYear && (
                              <div className="extra-option">
                                <label>
                                  <input type="checkbox" /> Allow data from previous year
                                </label>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Tag>
  )
}

function CheckboxOptions({ options, checked, all: allAtStart }: { options: string[]; checked: readonly string[]; all: boolean }) {
  const [selected, setSelected] = useState<string[]>([...checked])
  // The live panel opens with "All" unticked for DLO although every option is ticked; kept as seen.
  const [all, setAll] = useState(allAtStart)
  return (
    <Tag is="checkbox-options">
      <div className="checkbox-options">
        <div className="checkbox-option">
          <label>
            <input
              type="checkbox"
              checked={all}
              onChange={() => {
                setSelected(all ? [] : options)
                setAll(!all)
              }}
            />{' '}
            All
          </label>
        </div>
        {options.map((option) => (
          <div key={option} className="checkbox-option">
            <label>
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => {
                  const next = selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]
                  setSelected(next)
                  setAll(next.length === options.length)
                }}
              />{' '}
              {option}
            </label>
          </div>
        ))}
      </div>
    </Tag>
  )
}

/** The "Peer selection" panel. Filters can be ticked; Apply, Load and Save change nothing. */
export function PeerSelectionPanel({ open, onClose }: PanelProps) {
  const [tab, setTab] = useState<'dynamic' | 'bespoke'>('dynamic')
  const buttons = (
    <>
      <button type="button" onClick={onClose}>
        Apply
      </button>
      <button type="button" className="grey-button" onClick={onClose}>
        Discard changes
      </button>
    </>
  )
  return (
    <Tag is="sidebar-peer-selection" id="sidebar-peer-selection">
      <div className={`container-fluid peer-selection sidebar-component${open ? '' : ' hide'}`}>
        <div className="row">
          <div className="col-12">
            <div className="header">
              <div className="top-row">
                <h1>Peer selection</h1>
                <i className="hm-icon-close top-x" onClick={onClose} />
              </div>
              <div className="second-row">
                <div className="peer-group-info">
                  <div>
                    <div className="faded-text">
                      Current Peer Group
                      <i className="hm-icon-help" />
                    </div>
                    <div>{peerGroupName}</div>
                  </div>
                  <div className="peers-in-group">
                    <div className="faded-text">
                      Peers In Group
                      <i className="hm-icon-help" />
                    </div>
                    <div>{peersInGroup}</div>
                  </div>
                </div>
                <div className="load-save-buttons">
                  <div className="load">
                    <i className="hm-icon-load" />
                    Load group
                  </div>
                  <div className="save">
                    <i className="hm-icon-save" />
                    Save group
                  </div>
                </div>
              </div>
              <ul className={`nav nav-tabs ${tab}`}>
                <li id="dynamic-tab" className="nav-item dynamic-peer-group" onClick={() => setTab('dynamic')}>
                  <span className="nav-link">Filter peers</span>
                </li>
                <li id="bespoke-tab" className="nav-item bespoke-peer-group" onClick={() => setTab('bespoke')}>
                  <span className="nav-link">Add / remove peers</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div id="peer-selection-body" className="row peer-selection-body">
          <div className="col-lg-12">
            <div className={tab === 'dynamic' ? undefined : 'hide'}>
              <Tag is="dynamic-peer-group">
                <div id="dynamic-body" className="dynamic-peer-group-body">
                  <div className="row">
                    <div className="col-lg-12">
                      <div className="top-row">
                        <h3>Standard Filters</h3>
                        <div className="buttons">{buttons}</div>
                      </div>
                    </div>
                  </div>
                  <div className="standard-filters">
                    <div className="standard-wrapper">
                      <div id="standard-filters-body">
                        <div>
                          <div className="row">
                            <div className="col-lg-12">
                              <div className="icon-title">
                                <i className="hm-icon-pi-7" />{' '}
                                Stock
                              </div>
                              <div className="slider-header">
                                <div className="slider-wrapper">
                                  <input className="lower" type="number" defaultValue={0} />
                                  <div className="slider-inner-wrapper">
                                    {/* Stand-in for the live ngx-slider, whose styles ship inside its component. Does not move. */}
                                    <div style={{ position: 'relative', height: 32, margin: '0 5px' }}>
                                      <span style={{ position: 'absolute', left: 0, right: 0, top: 11, height: 10, background: '#a9a9a9' }} />
                                      <span style={{ position: 'absolute', left: 0, top: 3, width: 14, height: 26, background: '#fff', borderRadius: 2 }} />
                                      <span style={{ position: 'absolute', right: 0, top: 3, width: 14, height: 26, background: '#fff', borderRadius: 2 }} />
                                    </div>
                                  </div>
                                  <input className="upper" type="number" defaultValue={peerFilters.stockMax} />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="row checkbox-options-row">
                            <div className="col-lg-4">
                              <div className="icon-title">
                                <i className="hm-icon-location" />{' '}
                                Location
                              </div>
                              <CheckboxOptions {...peerFilters.location} />
                            </div>
                            <div className="col-lg-4">
                              <div className="icon-title">
                                <i className="hm-icon-org-type" />{' '}
                                Organisation type
                              </div>
                              <CheckboxOptions {...peerFilters.organisationType} />
                            </div>
                            <div className="col-lg-4">
                              <div className="icon-title">
                                <i className="hm-icon-pi-8" />{' '}
                                DLO
                              </div>
                              <CheckboxOptions {...peerFilters.dlo} />
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-lg-12">
                              <input type="checkbox" /> Only show organisations who have completed detailed costs
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="buttons pull-right">{buttons}</div>
                  </div>
                </div>
              </Tag>
            </div>
            <div className={tab === 'bespoke' ? undefined : 'hide'}>
              <Tag is="bespoke-peer-group">
                <div id="bespoke-body" className="bespoke-peer-group-body">
                  <div className="row">
                    <div className="col-lg-12">
                      <div className="top-row">
                        <h3>Select peers to include or exclude</h3>
                        <div className="buttons-container">{buttons}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </Tag>
            </div>
          </div>
        </div>
      </div>
    </Tag>
  )
}
