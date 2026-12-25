import { expect, test } from 'vitest'
import {
  createEditableStop,
  moveStop,
  toEditableStop,
  toStop,
} from '@/features/outings/editable-stops'

function createStops(places: string[]) {
  return places.map((place) => ({ ...createEditableStop(), place }))
}

test('流れを1つ上や下へ動かす。元の並びは変えない', () => {
  const stops = createStops(['駅', 'カフェ', '砂浜'])
  const readPlaces = (moved: typeof stops) => moved.map((stop) => stop.place)

  expect(readPlaces(moveStop(stops, 2, 1))).toEqual(['駅', '砂浜', 'カフェ'])
  expect(readPlaces(moveStop(stops, 0, 1))).toEqual(['カフェ', '駅', '砂浜'])
  expect(readPlaces(stops)).toEqual(['駅', 'カフェ', '砂浜'])
})

test('空の欄は、保存するときにnullへ戻す', () => {
  const stop = {
    id: crypto.randomUUID(),
    timeLabel: null,
    place: '駅',
    activity: '集合',
    memo: null,
  }

  expect(toStop(toEditableStop(stop))).toEqual(stop)
})
