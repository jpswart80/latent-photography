import type { DefaultServerCellComponentProps } from 'payload'

// Photos list: show "Used in" as plain text ("Gallery 03, Hero") instead of raw JSON.
export function UsedInCell({ cellData }: DefaultServerCellComponentProps) {
  const values = Array.isArray(cellData) ? (cellData as string[]) : []
  return <span>{values.join(', ')}</span>
}
