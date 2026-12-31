import { Banner } from '@primer/react'
import formControlStyles from '@/shared/form-control.module.css'

type LoadErrorBannerProps = { title: string; onRetry: () => void }

export function LoadErrorBanner({ title, onRetry }: LoadErrorBannerProps) {
  return (
    <Banner
      variant="critical"
      title={title}
      primaryAction={
        <Banner.PrimaryAction
          className={formControlStyles.control}
          onClick={onRetry}
        >
          もう一度読み込む
        </Banner.PrimaryAction>
      }
    />
  )
}
