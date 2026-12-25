import type { Stop } from '@/features/outings/hooks/use-outing'

// 入力欄はnullを扱えないので、書いている間は空の文字にしておく。
export type EditableStop = {
  id: string
  timeLabel: string
  place: string
  activity: string
  memo: string
}

export function createEditableStop(): EditableStop {
  return {
    id: crypto.randomUUID(),
    timeLabel: '',
    place: '',
    activity: '',
    memo: '',
  }
}

export function toEditableStop(stop: Stop): EditableStop {
  return {
    id: stop.id,
    timeLabel: stop.timeLabel ?? '',
    place: stop.place,
    activity: stop.activity ?? '',
    memo: stop.memo ?? '',
  }
}

export function toStop(stop: EditableStop): Stop {
  return {
    id: stop.id,
    timeLabel: stop.timeLabel.trim() || null,
    place: stop.place.trim(),
    activity: stop.activity.trim() || null,
    memo: stop.memo.trim() || null,
  }
}

export function isPlaceMissing(stop: EditableStop) {
  return stop.place.trim() === ''
}

export function moveStop(
  stops: EditableStop[],
  fromIndex: number,
  toIndex: number,
) {
  const movedStops = [...stops]
  const [stop] = movedStops.splice(fromIndex, 1)

  if (stop) {
    movedStops.splice(toIndex, 0, stop)
  }

  return movedStops
}
