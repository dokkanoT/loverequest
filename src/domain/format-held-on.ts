const formatter = new Intl.DateTimeFormat('ja-JP', {
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  timeZone: 'UTC',
})

// 読むときも書くときもUTCにそろえる。端末の時刻に直すと、国によって1日ずれるため。
export function formatHeldOn(heldOn: string) {
  return formatter.format(new Date(`${heldOn}T00:00:00Z`))
}
