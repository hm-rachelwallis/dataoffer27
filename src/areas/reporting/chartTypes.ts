/** The ways one indicator's history can be drawn on a small tile. The names are the live picker's, plus Trend. */
export const tileChartTypes = [
  ['line', 'Trend'],
  ['column', 'Column'],
  ['box', 'Box plot'],
  ['gauge', 'Gauge'],
  ['info', 'Info tile'],
] as const

export type TileChartType = (typeof tileChartTypes)[number][0]
