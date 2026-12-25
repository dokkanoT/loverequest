import { Banner } from '@primer/react'
import formControlStyles from '@/shared/form-control.module.css'

export function LoadErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <Banner
      variant="critical"
      title="デートを読み込めませんでした"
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
