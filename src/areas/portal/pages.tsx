import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'

const EMAIL = 'data@housemark.co.uk'

function FeedbackEmail() {
  return (
    <a className="tag tag-info help" href={`mailto:${EMAIL}`}>
      {EMAIL}
    </a>
  )
}

/** A button whose destination is outside the prototype. Looks live, does nothing. */
function ExternalButton({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" className={`btn btn-primary ${className}`.trim()} title="Not part of the prototype">
      {children}
    </button>
  )
}

export function AnnualReportingPage() {
  const navigate = useNavigate()
  return (
    <div className="col-xs-12">
      <h2>Discover the drivers behind your costs, performance and satisfaction data</h2>
      <ul>
        <li>Over 350 other UK housing providers</li>
        <li>Flexible peer group selection</li>
        <li>High-level dashboards</li>
        <li>Detailed reports</li>
        <li>Pick and choose charts and measures</li>
        <li>Drill-down analysis</li>
        <li>Excel downloads</li>
      </ul>
      <p>
        We have prepared detailed guidance to help you get the most from online reporting. You can access the
        guidance within the tool, or <a href="https://members.housemark.co.uk/">click here</a>.
      </p>
      <p>
        We are constantly improving our reporting tool in line with customer feedback. Email your feedback to{' '}
        <FeedbackEmail />
      </p>
      <button type="button" className="btn btn-primary" onClick={() => navigate('/reporting')}>
        Compare
      </button>
    </div>
  )
}

export function PulsePage() {
  return (
    <div className="col-xs-12">
      <h2>Access Pulse results online</h2>
      <ul>
        <li>Latest data - updated every month</li>
        <li>Key performance and satisfaction measures</li>
        <li>National and peer group quartiles</li>
        <li>Trend over time analysis</li>
        <li>Data downloads</li>
      </ul>
      <p>
        Housemark's Pulse provides you with the on-time data you need to make timely and robust decisions. Pulse
        headline figures are available to all Housemark members using the tool. The accompanying insight reports
        and comparative analyses are available exclusively to participants.
      </p>
      <p>
        Let us know how you get on with Pulse online. Email your feedback to <FeedbackEmail />
      </p>
      <ExternalButton>Pulse</ExternalButton>
    </div>
  )
}

export function DataEntryPage() {
  const navigate = useNavigate()
  return (
    <div className="col-xs-12">
      <h2>Use our Nexus data entry system for:</h2>
      <ul>
        <li>Monthly Pulse</li>
        <li>Annual performance</li>
        <li>Satisfaction</li>
        <li>Cost benchmarking (employee, non-pay, overheads)</li>
        <li>Global Accounts / headline financials</li>
        <li>Environmental, social and governance (ESG)</li>
        <li>Contextual data (including stock numbers)</li>
      </ul>
      <p>
        We have detailed guidance to help you understand, collect and input data. You can access the guidance
        within the tool, or <a href="https://members.housemark.co.uk">click here</a>.
      </p>
      <p>
        We are constantly improving our data entry interface to make it quicker, simpler and more intuitive. Email
        your feedback to <FeedbackEmail />.
      </p>
      <button type="button" className="btn btn-primary" onClick={() => navigate('/nexus')}>
        Enter data
      </button>
    </div>
  )
}

export function SectorAnalysisPage() {
  return (
    <div className="col-md-6">
      <h2>Access our latest sector analysis</h2>
      <ExternalButton className="mb-2">Sector analysis</ExternalButton>
      <p>
        Do you have a burning issue you’d like our analysts to investigate? Email suggestions to <FeedbackEmail />
      </p>
    </div>
  )
}

const SFH_DOWNLOADS = [
  'Sustainability Reporting Standard Annual Review 2024',
  'Sustainability Reporting Standard Annual Review 2025',
  'Sustainability Reporting Standard Annual Review 2026',
  'Housemark ESG report 2022/23',
  'SRS Spring 2026 Input Tool',
]

export function SfhPage() {
  return (
    <div className="col-xs-12">
      <p className="card-text-strong">
        In partnership with Sustainability for Housing (SfH), download the latest Environmental, Social and
        Governance (ESG) reports and full datasets here.
      </p>
      <p>
        Sustainability for Housing (SfH) is the home of the Sustainability Reporting Standard for Social Housing
        (SRS) - an environmental, social and governance (ESG) standard designed to help the housing sector measure,
        report and enhance its ESG performance in a transparent, consistent and comparable way.
      </p>
      <p>
        In partnership with Housemark, over 100 Adopters of the standard report their ESG metrics each year. Data
        is collated, validated and analysed by Housemark.
      </p>
      <h2>Upload ESG Return</h2>
      <p>
        To submit your ESG Return, download and fill in the SRS Spring 2026 Input Tool file below. Once complete,
        return here to upload your submission.
      </p>
      <b>Submission Guidance</b>
      <ul>
        <li>File must be supplied in .xlsx format, using the originally provided template</li>
        <li>File size must not exceed 1MB</li>
        <li>Only one file can be uploaded at a time</li>
        <li>We recommend you keep a local copy of your submission for your records</li>
      </ul>
      <form id="uploadForm" onSubmit={(event) => event.preventDefault()}>
        <input type="file" accept=".xlsx" /> <button type="submit">Upload</button>
      </form>
      <div id="uploadMessage" className="pt-1">
        <div className="alert alert-info">
          <i className="fa fa-info-circle" /> Uploading a new file may overwrite any previous submission. Please
          ensure you keep a local copy for your records.
        </div>
      </div>
      <p className="card-text-strong">Download latest reports and datasets here:</p>
      <ul className="card-link-list">
        {SFH_DOWNLOADS.map((name) => (
          <li key={name}>
            <a href="#" onClick={(event) => event.preventDefault()} title="Not part of the prototype">
              {name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function LearningPage() {
  return (
    <div className="col-xs-12">
      <div className="row">
        <div className="col-md-12 mb-2">
          <h2>Learning</h2>
          <p>
            Housemark provides a range of resources to help you make use of our systems and develop your analysis
            capabilities.
          </p>
          <p>Our online library contains guidance on:</p>
          <ul>
            <li>taking part in benchmarking</li>
            <li>data entry</li>
            <li>PI definitions and calculations</li>
            <li>running reports</li>
          </ul>
          <ExternalButton>Data library</ExternalButton>
        </div>
        <div className="col-md-12">
          <p>
            Our range of data events and webinars help you to learn about the latest data analysis techniques and
            meet hundreds of like-minded social housing data practitioners.
          </p>
          <ExternalButton>Upcoming events</ExternalButton>
        </div>
      </div>
    </div>
  )
}
