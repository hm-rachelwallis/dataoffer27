import { useState } from 'react'
import { esgSections, type EsgQuestion } from '../../fixtures/esg'
import { yearLabel } from '../../fixtures/nexus'
import { AccordionPanel } from './AccordionPanel'
import { NexusPage } from './NexusPage'
import { useNexusContext } from './paths'

type Answers = Record<string, string>

const initialAnswers: Answers = Object.fromEntries(
  esgSections.flatMap((section) => section.questions.map((question) => [question.id, question.value ?? ''])),
)

const EPC_MESSAGE = 'The percentage of EPC ratings should add up to 100%. Please check your inputs'

/** True when some of a group's percentages are entered and they do not total 100. */
function epcTotalIsWrong(questions: EsgQuestion[], group: EsgQuestion['group'], answers: Answers): boolean {
  const entered = questions
    .filter((question) => question.group === group)
    .map((question) => answers[question.id])
    .filter((value) => value !== '')
  if (entered.length === 0) return false
  const total = entered.reduce((sum, value) => sum + Number(value), 0)
  return Math.abs(total - 100) > 0.05
}

function AnswerField({
  question,
  suffix,
  value,
  readOnly = false,
  disabled = false,
  onChange,
}: {
  question: EsgQuestion
  suffix: 'Q0' | 'Q4'
  value: string
  readOnly?: boolean
  disabled?: boolean
  onChange?: (value: string) => void
}) {
  const id = `${question.id}_${suffix}`
  if (question.options) {
    return (
      <select
        className="select-null form-control"
        id={id}
        title={id}
        value={value}
        disabled={readOnly || disabled}
        onChange={(event) => onChange?.(event.target.value)}
      >
        <option value="">Please Select:</option>
        {question.options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    )
  }
  return (
    <input
      type="number"
      className="form-control"
      id={id}
      title={id}
      value={value}
      readOnly={readOnly}
      disabled={disabled}
      onChange={(event) => onChange?.(event.target.value)}
      onWheel={(event) => event.currentTarget.blur()}
    />
  )
}

export function EsgDataEntryPage() {
  const [openSection, setOpenSection] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [noData, setNoData] = useState<Record<string, boolean>>({})

  const setAnswer = (id: string, value: string) => setAnswers((current) => ({ ...current, [id]: value }))
  const toggleNoData = (id: string) => {
    setNoData((current) => ({ ...current, [id]: !current[id] }))
    setAnswer(id, '')
  }

  return (
    <NexusPage crumbs={[{ label: 'Data Entry', to: '/data-entry' }, { label: 'ESG Data Entry' }]} backTo="/data-entry">
      <div className="container">
        <div className="row">
          <div className="container">
            <div className="row">
              <div className="col-xs-12">
                {/* Save, close and submit are live actions that were not triggered during the inventory, so they do nothing here. */}
                <div className="btn-group btn-group-justified">
                  <div className="btn-group">
                    <button type="button" className="btn btn-default">
                      <i className="fa fa-floppy-o" /> Save
                    </button>
                  </div>
                  <div className="btn-group">
                    <button type="button" className="btn btn-default">
                      <i className="fa fa-info-circle" /> Close Data Entry
                    </button>
                  </div>
                  <div className="btn-group">
                    <button type="button" className="btn btn-default">
                      <i className="fa fa-arrow-circle-o-up" /> Submit for Validation
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-xs-12">
            <div>
              {esgSections.map((section) => (
                <AccordionPanel
                  key={section.name}
                  title={section.name}
                  open={openSection === section.name}
                  onToggle={() => setOpenSection((current) => (current === section.name ? null : section.name))}
                >
                  <div className="row">
                    <div className="col-sm-2 col-sm-offset-3">
                      <label className="control-label col_label">Previous Year</label>
                    </div>
                    <div className="col-sm-2">
                      <label className="control-label col_label">Apr-Mar</label>
                    </div>
                  </div>
                  <div className="question">
                    {section.questions.map((question) => (
                      <div className="row" key={question.id}>
                        <label className="col-sm-3 control-label" htmlFor={`${question.id}_Q4`}>
                          {question.label}
                        </label>
                        <div className="col-sm-2 nonrel">
                          <div className="input-surround">
                            <AnswerField question={question} suffix="Q0" value={question.previous ?? ''} readOnly />
                            <div className="error-hover">
                              <div />
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-2 nonrel">
                          <div className="input-surround">
                            <AnswerField
                              question={question}
                              suffix="Q4"
                              value={answers[question.id]}
                              disabled={noData[question.id]}
                              onChange={(value) => setAnswer(question.id, value)}
                            />
                            <label
                              className={`noValue${noData[question.id] ? ' selected' : ''}`}
                              title="Mark field as 'No Data'"
                              htmlFor={`nullBox${question.id}_Q4`}
                            >
                              <i className="fa fa-ban" aria-hidden="true" />
                            </label>
                            <input
                              type="checkbox"
                              name={`nullBox${question.id}_Q4`}
                              id={`nullBox${question.id}_Q4`}
                              checked={noData[question.id] ?? false}
                              onChange={() => toggleNoData(question.id)}
                            />
                            <div className="error-hover">
                              <div />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {/* Wording is live; how the live form styles this message was not captured. */}
                    {(epcTotalIsWrong(section.questions, 'epc-existing', answers) ||
                      epcTotalIsWrong(section.questions, 'epc-new', answers)) && (
                      <div className="row">
                        <div className="col-xs-offset-4 col-xs-8">{EPC_MESSAGE}</div>
                      </div>
                    )}
                  </div>
                </AccordionPanel>
              ))}
            </div>
          </div>
        </div>
        <button type="button" className="backToTop" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Back to top
        </button>
      </div>
    </NexusPage>
  )
}

export function EsgValidationPage() {
  const { year } = useNexusContext()
  return (
    <NexusPage
      crumbs={[{ label: 'ESG', to: '/data-entry/ESG' }, { label: 'Validation Queries' }]}
      backTo="/data-entry"
    >
      <div className="container" id="validationComponent">
        <div className="row">
          <div className="col-xs-12">
            <h3 className="sectionHeading">Validation Queries</h3>
          </div>
        </div>
        <div className="row">
          {/* These actions email clients or download files on the live site, so they do nothing here. */}
          <div className="col-xs-12">
            <div className="btn-group-validation btn-group-justified">
              <div className="btn-group">
                <button type="button" className="btn btn-default">
                  <i className="fa fa-arrow-circle-o-up" /> Notify client of queries
                </button>
              </div>
              <div className="btn-group">
                <button type="button" className="btn btn-default">
                  <i className="fa fa-arrow-circle-o-up" /> Approve Responses
                </button>
              </div>
              <div className="btn-group">
                <button type="button" className="btn btn-default btn-block">
                  <i className="fa fa-pencil" /> Update contact emails
                </button>
              </div>
            </div>
          </div>
          <div className="col-xs-12">
            <div className="btn-group-validation btn-group-justified">
              <div className="btn-group">
                <button type="button" className="btn btn-default btn-block">
                  <i className="fa fa-arrow-circle-o-down" /> Download ESG validation queries
                </button>
              </div>
              <div className="btn-group">
                <button type="button" className="btn btn-default btn-block">
                  <i className="fa fa-arrow-circle-o-down" /> Download all validation queries
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-xs-12">
            <h3 className="sectionHeading">Validation for ESG: {yearLabel(year)}</h3>
          </div>
        </div>
        <div className="row">
          <div className="col-xs-12">
            <div className="alert alert-info">
              <i className="fa fa-info-circle" /> No queries found at this time
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-xs-12">
            <h3 className="sectionHeading">New Query / Comment</h3>
            {/* The live list of queries was empty, so its markup is unknown and Add does nothing yet. */}
            <div className="section last">
              <label htmlFor="validation-section">Section</label>
              <select className="form-control" id="validation-section" defaultValue="">
                <option value="" />
                {esgSections.map((section) => (
                  <option key={section.name}>{section.name}</option>
                ))}
              </select>
              <label htmlFor="validation-message">Message</label>
              <textarea className="form-control" id="validation-message" placeholder="Your message..." />
              <button type="button" className="btn btn-success pull-right">
                <i className="fa fa-plus-square" /> Add
              </button>
              <div className="clearfix" />
            </div>
          </div>
        </div>
      </div>
    </NexusPage>
  )
}
