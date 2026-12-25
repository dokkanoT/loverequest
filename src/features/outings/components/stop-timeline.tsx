import { GitCommitIcon } from '@primer/octicons-react'
import { Text, Timeline } from '@primer/react'
import type { Stop } from '@/features/outings/hooks/use-outing'
import styles from './stop-timeline.module.css'

export function StopTimeline({ stops }: { stops: Stop[] }) {
  if (stops.length === 0) {
    return <Text className={styles.muted}>流れは、まだありません</Text>
  }

  return (
    <Timeline clipSidebar>
      {stops.map((stop) => (
        <Timeline.Item key={stop.id} condensed>
          <Timeline.Badge>
            <GitCommitIcon />
          </Timeline.Badge>
          <Timeline.Body className={styles.body}>
            <div className={styles.stop}>
              <span>
                <Text weight="semibold" className={styles.place}>
                  {stop.place}
                </Text>{' '}
                {stop.activity}
              </span>
              {stop.memo && <Text size="small">{stop.memo}</Text>}
            </div>
            {stop.timeLabel && <Text size="small">{stop.timeLabel}</Text>}
          </Timeline.Body>
        </Timeline.Item>
      ))}
    </Timeline>
  )
}
