import { useParams } from 'react-router'
import { defaultOrganisationId, defaultYear, organisations } from '../../fixtures/nexus'

/** Same shape as the live routes: /organisation/:organisationId/year/:year, under /nexus here. */
export function nexusBase(organisationId: string, year: number): string {
  return `/nexus/organisation/${organisationId}/year/${year}`
}

export const nexusHome = nexusBase(defaultOrganisationId, defaultYear)

export function useNexusContext() {
  const params = useParams()
  const organisation = organisations.find((item) => item.id === params.organisationId) ?? organisations[0]
  const year = Number(params.year) || defaultYear
  return { organisation, year, base: nexusBase(organisation.id, year) }
}
