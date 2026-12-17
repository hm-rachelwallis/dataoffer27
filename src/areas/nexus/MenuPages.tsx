import { useState } from 'react'
import { useNavigate } from 'react-router'
import { annualCards, monthlyCards, profileCard } from '../../fixtures/nexus'
import { AccordionPanel } from './AccordionPanel'
import { NexusPage } from './NexusPage'
import { ProgressInfo } from './ProgressInfo'
import { useNexusContext } from './paths'

type MenuButton = { label: string; icon: string; to?: string }

function MenuSection({ title, buttons, columns }: { title: string; buttons: MenuButton[]; columns: 4 | 6 }) {
  const navigate = useNavigate()
  const { base } = useNexusContext()
  return (
    <div className="container-fluid" id="landing">
      <div className="container margins">
        <div className="row">
          <div className="col-sm-12">
            <div className="section">
              <h2>{title}</h2>
              <div className="row">
                {buttons.map((button) => (
                  <div className={`col-sm-${columns}`} key={button.label}>
                    <button
                      type="button"
                      className="btn btn-default btn-lg btn-block landing"
                      title={button.to === undefined ? 'Not built yet in the prototype' : undefined}
                      onClick={() => button.to !== undefined && navigate(base + button.to)}
                    >
                      <i className={`fa ${button.icon}`} /> {button.label}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function MainMenuPage() {
  return (
    <NexusPage>
      <MenuSection
        title="Main Menu"
        columns={4}
        buttons={[
          { label: 'Configure Profile', icon: 'fa-building', to: '/profile' },
          { label: 'Enter Data', icon: 'fa-pencil', to: '/data-entry' },
          { label: 'Admin', icon: 'fa-pencil', to: '/admin' },
        ]}
      />
    </NexusPage>
  )
}

/** Structure taken from a screenshot only; the live markup of this screen was not read. */
export function AdminMenuPage() {
  return (
    <NexusPage crumbs={[{ label: 'Admin' }]} backTo="" organisationBand={false}>
      <MenuSection
        title="Admin Menu"
        columns={6}
        buttons={[
          { label: 'Open/Close Performance Data Quarters', icon: 'fa-building' },
          { label: 'Open/Close Sector Scorecard', icon: 'fa-building' },
          { label: 'Assign Validators', icon: 'fa-pencil' },
        ]}
      />
    </NexusPage>
  )
}

export function ProfilePage() {
  return (
    <NexusPage crumbs={[{ label: 'Profile' }]} backTo="">
      <div className="container" id="profile">
        <div className="section">
          <div className="row">
            <div className="col-sm-8">
              <p>
                <i className="fa fa-check" /> <strong>Configure your profile</strong> -{' '}
                <i>You should ensure you configure your profile before completing the data entry sections.</i>
              </p>
              <p>
                <i className="fa fa-cloud-upload" />
                <strong>Set contact email</strong> -{' '}
                <i>
                  You should also set a contact email for your organisation. The email address you provide will
                  receive automatic notifications when validation queries are issued or data is approved.
                </i>
              </p>
            </div>
            <div className="col-sm-4">
              <button
                type="button"
                className="btn btn-default btn-block"
                style={{ marginBottom: 10 }}
                title="Not built yet in the prototype"
              >
                <i className="fa fa-envelope" /> Set Contact Email
              </button>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-md-6 col-lg-4">
            <div>
              <ProgressInfo card={profileCard} />
            </div>
          </div>
        </div>
      </div>
    </NexusPage>
  )
}

export function DataEntryLandingPage() {
  const [openPanel, setOpenPanel] = useState<string | null>(null)
  const groups = [
    { title: 'Monthly', cards: monthlyCards },
    { title: 'Annual', cards: annualCards },
  ]

  return (
    <NexusPage crumbs={[{ label: 'Data Entry' }]} backTo="">
      <div className="container margins">
        <div className="row">
          <div className="col-xs-12">
            {groups.map((group) => (
              <AccordionPanel
                key={group.title}
                title={group.title}
                darker
                open={openPanel === group.title}
                onToggle={() => setOpenPanel((current) => (current === group.title ? null : group.title))}
              >
                <div className="row" id="progressInfo">
                  {group.cards.map((card) => (
                    <div className="col-md-6 col-lg-3" key={card.title}>
                      <ProgressInfo card={card} />
                    </div>
                  ))}
                </div>
              </AccordionPanel>
            ))}
          </div>
        </div>
      </div>
    </NexusPage>
  )
}
