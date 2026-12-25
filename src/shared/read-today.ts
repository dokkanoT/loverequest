// 端末の日付を YYYY-MM-DD で返す。toISOString() はUTCになり、日本の朝は前の日になるので使わない。
export function readToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${now.getFullYear()}-${month}-${day}`
}
