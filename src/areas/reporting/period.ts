import { useParams } from 'react-router'
import { reportingData, type Period } from '../../fixtures/reporting'

export const isPeriod = (value: string | undefined): value is Period => value === 'quarterly' || value === 'annual'

/** The reporting period comes from the URL: `/reporting/quarterly/...` or `/reporting/annual/...`. */
export function useReporting() {
  const params = useParams()
  const period: Period = isPeriod(params.period) ? params.period : 'quarterly'
  return { period, data: reportingData[period], base: `/reporting/${period}` }
}

/** Top nav pages, in order. VFM quadrant only exists where the period has cost data. */
export const reportingPages = [
  ['summary', 'Summary'],
  ['vfm', 'VFM quadrant'],
  ['bespoke', 'Bespoke'],
  ['report', 'Report'],
  ['analyse', 'Analyse'],
  ['datasets', 'Datasets'],
] as const

export const periods: Period[] = ['quarterly', 'annual']
