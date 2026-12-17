/**
 * The ESG data entry form. Section names, question wording and answer options match the live
 * form. Previous-year and current values are made up.
 */

const YES_NO = ['No', 'Yes'] as const
const STRATEGY = ['Strategy in place', 'Planning to develop a strategy', 'No plans to develop a strategy'] as const
const COMPLIANCE = ['Compliant', 'Non-compliant'] as const

export type EsgQuestion = {
  id: string
  label: string
  /** Answer options for a select. Absent means a number field. */
  options?: readonly string[]
  /** Made-up previous-year answer, shown read-only. */
  previous?: string
  /** Made-up answer already entered for this year. */
  value?: string
  /** Marks the questions whose percentages must total 100. */
  group?: 'epc-existing' | 'epc-new'
}

export type EsgSection = { name: string; questions: EsgQuestion[] }

const EPC_BANDS = [
  'A - 92-100 SAP points (most efficient)',
  'B - 81-91 SAP points',
  'C - 69-80 SAP points',
  'D - 55-68 SAP points',
  'E - 39-54 SAP points',
  'F - 21-38 SAP points',
  'G - 1-20 SAP points (least efficient)',
]
const EPC_PREVIOUS = ['1.2', '18.4', '52.6', '22.1', '4.3', '1.1', '0.3']
const EPC_CURRENT = ['1.5', '20.2', '54.0', '19.8', '3.4', '0.9', '0.2']
const EPC_NEW_PREVIOUS = ['12.0', '78.5', '9.5', '0', '0', '0', '0']

export const esgSections: EsgSection[] = [
  {
    name: 'Affordability and security',
    questions: [
      {
        id: 'esg-0101',
        label: 'Rent compared to median Private Rental Sector (PRS) rent across the local authority',
        previous: '58.2',
        value: '57.4',
      },
      { id: 'esg-0102', label: 'Rent compared to the Local Housing Allowance (LHA)', previous: '71.5', value: '70.9' },
    ],
  },
  {
    name: 'Climate change',
    questions: [
      ...EPC_BANDS.map((band, index) => ({
        id: `esg-02${String(index + 1).padStart(2, '0')}`,
        label: `Percentage of homes that have an EPC rating of ${band}`,
        previous: EPC_PREVIOUS[index],
        value: EPC_CURRENT[index],
        group: 'epc-existing' as const,
      })),
      ...EPC_BANDS.map((band, index) => ({
        id: `esg-02${String(index + 8).padStart(2, '0')}`,
        label: `Percentage of new homes that have an EPC rating of ${band}`,
        previous: EPC_NEW_PREVIOUS[index],
        group: 'epc-new' as const,
      })),
      { id: 'esg-0215', label: 'Scope 1 green house gas emissions (kg CO2 equivalent)', previous: '412500' },
      { id: 'esg-0216', label: 'Scope 2 green house gas emissions (kg CO2 equivalent)', previous: '286300' },
      { id: 'esg-0217', label: 'Scope 3 green house gas emissions (kg CO2 equivalent)' },
    ],
  },
  {
    name: 'Ecology and resource management',
    questions: [
      {
        id: 'esg-0301',
        label: 'Do you have a strategy to actively manage and reduce all pollutants?',
        options: STRATEGY,
        previous: 'Planning to develop a strategy',
        value: 'Strategy in place',
      },
      {
        id: 'esg-0302',
        label:
          'Do you have a strategy to use or increase the use of responsibly sourced materials for all building works?',
        options: STRATEGY,
        previous: 'Planning to develop a strategy',
      },
      {
        id: 'esg-0303',
        label: 'Do you have a strategy for waste management incorporating building materials?',
        options: STRATEGY,
        previous: 'Strategy in place',
        value: 'Strategy in place',
      },
      {
        id: 'esg-0304',
        label: 'Do you have a strategy for good water management?',
        options: STRATEGY,
        previous: 'No plans to develop a strategy',
      },
    ],
  },
  {
    name: 'Structure and governance',
    questions: [
      {
        id: 'esg-0401',
        label: 'Is the housing provider registered with a regulator of social housing?',
        options: YES_NO,
        previous: 'Yes',
        value: 'Yes',
      },
      {
        id: 'esg-0402',
        label: 'What is the most recent viabilty regulatory rating?',
        options: COMPLIANCE,
        previous: 'Compliant',
        value: 'Compliant',
      },
      {
        id: 'esg-0403',
        label: 'What is the most recent governance regulatory rating?',
        options: COMPLIANCE,
        previous: 'Compliant',
        value: 'Compliant',
      },
      {
        id: 'esg-0404',
        label: 'Is the housing provider Not-For-Profit?',
        options: YES_NO,
        previous: 'Yes',
        value: 'Yes',
      },
    ],
  },
  {
    name: 'Board and trustees',
    questions: [
      { id: 'esg-0501', label: 'Percentage of board members who are women', previous: '41.7', value: '45.5' },
      { id: 'esg-0502', label: 'Percentage of board members who are BAME', previous: '16.7', value: '18.2' },
      { id: 'esg-0503', label: 'Percentage of board members who are disabled', previous: '8.3' },
      { id: 'esg-0504', label: 'Average age of board members', previous: '56' },
      { id: 'esg-0505', label: 'Average tenure of board', previous: '3.8' },
      {
        id: 'esg-0506',
        label: 'Percentage of the board and management team who have turned over in the last two years',
        previous: '22.0',
      },
      {
        id: 'esg-0507',
        label: 'Is there a maximum tenure for a board member?',
        options: YES_NO,
        previous: 'Yes',
        value: 'Yes',
      },
      { id: 'esg-0508', label: 'Maximum tenure for a board member (years)', previous: '9', value: '9' },
      { id: 'esg-0509', label: 'Percentage of the board that are non-executive directors', previous: '83.3' },
      {
        id: 'esg-0510',
        label: 'Number of board members on the Audit Committee with recent and relevant financial experience',
        previous: '3',
      },
      {
        id: 'esg-0511',
        label: 'Are there any current executives on the Renumeration Committee?',
        options: YES_NO,
        previous: 'No',
      },
      {
        id: 'esg-0512',
        label: 'Has a succession plan been provided to the board in the last 12 months?',
        options: YES_NO,
        previous: 'Yes',
      },
      {
        id: 'esg-0513',
        label:
          'Number of years the housing provider’s current external audit partner has been responsible for auditing the accounts',
        previous: '4',
      },
      {
        id: 'esg-0514',
        label: 'Are the roles of the chair of the board and CEO held by two different people?',
        options: YES_NO,
        previous: 'Yes',
      },
    ],
  },
  {
    name: 'Staff wellbeing',
    questions: [
      {
        id: 'esg-0601',
        label: 'Does the housing provider pay the Real Living Wage?',
        options: YES_NO,
        previous: 'Yes',
      },
      { id: 'esg-0602', label: 'Gender pay gap', previous: '6.4' },
      { id: 'esg-0603', label: 'CEO to worker pay ratio', previous: '5.9' },
    ],
  },
]
