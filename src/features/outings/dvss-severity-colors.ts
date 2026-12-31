import type { DvssSeverity } from '@/domain/dvss'

export const dvssSeverityColors = {
  None: { label: 'secondary', bar: 'neutral.emphasis' },
  Low: { label: 'secondary', bar: 'neutral.emphasis' },
  Medium: { label: 'attention', bar: 'attention.emphasis' },
  High: { label: 'severe', bar: 'severe.emphasis' },
  Critical: { label: 'danger', bar: 'danger.emphasis' },
} as const satisfies Record<DvssSeverity, object>
