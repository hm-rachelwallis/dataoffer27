import {
  AnnualReportingPage,
  DataEntryPage,
  LearningPage,
  PulsePage,
  SectorAnalysisPage,
  SfhPage,
} from './pages'

/** The six portal pages, in menu order. `path` is relative to /portal. */
export const portalPages = [
  {
    path: '',
    menuLabel: 'Annual costs and performance reporting',
    cardTitle: 'Annual costs and performance reporting',
    Component: AnnualReportingPage,
  },
  { path: '/pulse', menuLabel: 'Pulse', cardTitle: 'Pulse', Component: PulsePage },
  { path: '/data-entry', menuLabel: 'Data entry', cardTitle: 'Data entry', Component: DataEntryPage },
  { path: '/sector-analysis', menuLabel: 'Sector analysis', cardTitle: 'Sector analysis', Component: SectorAnalysisPage },
  {
    path: '/sfh',
    menuLabel: 'SfH Sustainability Reporting Standard (SRS)',
    cardTitle: 'SfH Sustainability Reporting Standard (SRS)',
    Component: SfhPage,
  },
  { path: '/learning', menuLabel: 'Learning', cardTitle: 'Learning', Component: LearningPage },
] as const
