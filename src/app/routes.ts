/**
 * One place for the top-level areas. The live platform is three linked sites;
 * here each is an area under a single app, and each keeps its own look.
 */
export const areas = [
  { path: '/portal', label: 'Portal', source: 'https://data.housemark.co.uk/DataEntry' },
  { path: '/nexus', label: 'Nexus', source: 'https://nexus.housemark.co.uk/' },
  { path: '/reporting', label: 'Reporting', source: 'https://reporting.housemark.co.uk/report/1' },
] as const

export type Area = (typeof areas)[number]
