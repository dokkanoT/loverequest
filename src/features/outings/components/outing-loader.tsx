import { Banner, Spinner } from '@primer/react'
import type { ReactNode } from 'react'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import { describeRequestError } from '@/shared/describe-request-error'

type OutingLoaderProps = {
  outing: OutingWithStops | undefined
  error: Error | null
  children: (outing: OutingWithStops) => ReactNode
}

export function OutingLoader({ outing, error, children }: OutingLoaderProps) {
  if (outing) {
    return children(outing)
  }

  if (error) {
    return <Banner variant="critical" title={describeRequestError(error)} />
  }

  return <Spinner srText="読み込み中" />
}
