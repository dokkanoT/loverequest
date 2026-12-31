import { Banner, Link as PrimerLink } from '@primer/react'
import Link from 'next/link'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'

type DenylistWarningProps = Pick<OutingWithStops, 'deniedWords'>

export function DenylistWarning({ deniedWords }: DenylistWarningProps) {
  if (deniedWords.length === 0) {
    return null
  }

  return (
    <Banner
      variant="warning"
      title="流れに、苦手な言葉があります"
      description={
        <>
          {deniedWords.map(({ word, places }) => (
            <div key={word}>
              「{word}」：{places.join('、')}
            </div>
          ))}
          <PrimerLink as={Link} href="/readme" inline>
            苦手なもの(Denylist)を見る
          </PrimerLink>
        </>
      }
    />
  )
}
