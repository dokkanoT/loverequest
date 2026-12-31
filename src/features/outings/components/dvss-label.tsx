import { Label } from '@primer/react'
import type { DvssResult } from '@/domain/dvss'
import { dvssSeverityColors } from '@/features/outings/dvss-severity-colors'

export function DvssLabel({ dvss }: { dvss: DvssResult }) {
  return (
    <Label variant={dvssSeverityColors[dvss.severity].label}>
      {dvss.score.toFixed(1)} {dvss.severity}
    </Label>
  )
}
