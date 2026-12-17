/** Made-up data for the Nexus area. No real organisations, people or figures. */

export const currentUser = { name: 'Alex Morgan', organisation: 'Northfield Homes' }

export const organisations = [
  { id: 'northfield-homes', name: 'Northfield Homes' },
  { id: 'harbourside-housing', name: 'Harbourside Housing' },
  { id: 'elmbrook-ha', name: 'Elmbrook Housing Association' },
  { id: 'calder-vale-living', name: 'Calder Vale Living' },
] as const

/** Financial years offered by the year picker. `2026` displays as 2026/2027. */
export const years = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027] as const

export const defaultOrganisationId = organisations[0].id
export const defaultYear = 2026

export function yearLabel(year: number): string {
  return `${year}/${year + 1}`
}

export type ProgressAction = {
  label: string
  /** Path relative to the organisation and year. Absent means the screen is not built yet. */
  to?: string
  /** The live Monthly Pulse button carries a "beta" ribbon, keyed off this id. */
  id?: string
}

export type ProgressCard = {
  title: string
  /** Completion percentage. Absent means the live card shows no progress bar. */
  percent?: number
  tone?: 'danger' | 'warning' | 'success'
  status: string
  lastUpdated?: string
  updatedBy?: string
  actions: ProgressAction[]
}

export const profileCard: ProgressCard = {
  title: 'Unit Stock Entry',
  percent: 0,
  tone: 'danger',
  status: 'Open for Data Entry',
  lastUpdated: '24/06/2026 9:12:40 AM',
  updatedBy: 'Sam Carter, Northfield Homes',
  actions: [{ label: 'Update Unit Stock Entry' }, { label: 'Validation Queries' }, { label: 'Old Model' }],
}

export const monthlyCards: ProgressCard[] = [
  {
    title: 'Monthly Pulse',
    status: 'Open for November',
    lastUpdated: '12/11/2026 10:05:17 AM',
    updatedBy: 'Priya Shah, Northfield Homes',
    actions: [{ label: 'Enter Data', id: 'MonthlyPulseButton' }],
  },
]

export const annualCards: ProgressCard[] = [
  {
    title: 'Tenant Satisfaction Measures',
    percent: 0,
    tone: 'danger',
    status: 'Open for Data Entry',
    lastUpdated: '25/06/2026 10:21:03 AM',
    updatedBy: 'Sam Carter, Northfield Homes',
    actions: [{ label: 'Enter Data' }, { label: 'Validation Queries' }],
  },
  {
    title: 'Extra Insight',
    percent: 0,
    tone: 'danger',
    status: 'Open for Data Entry',
    lastUpdated: '29/06/2026 2:48:55 PM',
    updatedBy: 'Sam Carter, Northfield Homes',
    actions: [{ label: 'Enter Data' }, { label: 'Validation Queries' }],
  },
  {
    title: 'Headline Financials',
    percent: 0,
    tone: 'danger',
    status: 'Open for Data Entry',
    actions: [{ label: 'Enter Data' }, { label: 'View Validation Queries' }],
  },
  {
    title: 'Employee Costs',
    status: 'Open for Data Entry',
    actions: [
      { label: 'Enter Data' },
      { label: 'Validation Queries' },
      { label: 'Old Model' },
      { label: 'Old Model Validation' },
    ],
  },
  {
    title: 'Non-Pay Costs',
    status: 'Open for Data Entry',
    actions: [
      { label: 'Enter Data' },
      { label: 'Validation Queries' },
      { label: 'Old Model' },
      { label: 'Old Model Validation' },
    ],
  },
  {
    title: 'Costs',
    status: 'Open for Data Entry',
    actions: [
      { label: 'Validation Queries' },
      { label: 'New outputs report' },
      { label: 'Old Model Validation' },
      { label: 'Old outputs report' },
    ],
  },
  {
    title: 'ESG',
    percent: 41,
    tone: 'warning',
    status: 'Open for Data Entry',
    lastUpdated: '23/06/2026 4:36:28 PM',
    updatedBy: 'Sam Carter, Northfield Homes',
    actions: [
      { label: 'Enter Data', to: '/data-entry/ESG' },
      { label: 'Validation Queries', to: '/data-entry/ESG/validation' },
    ],
  },
]
