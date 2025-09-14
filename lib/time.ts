import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import tz from 'dayjs/plugin/timezone'
dayjs.extend(utc); dayjs.extend(tz)

export const APP_TZ = process.env.APP_TIMEZONE || 'Asia/Makassar'

export function nowTz() {
  return dayjs().tz(APP_TZ)
}

export function toDateKey(d = nowTz()) {
  return d.startOf('day').toDate()
}

export function parseHHmm(str: string, base = nowTz()) {
  const [hh, mm] = str.split(':').map(Number)
  return base.tz(APP_TZ).hour(hh).minute(mm).second(0).millisecond(0)
}

export function isFriday(d = nowTz()) {
  // day(): 0=Sunday..6=Saturday; we use 5=Friday
  return d.day() === 5
}

export function dayOfWeekMonToFri(d = nowTz()) {
  // Map Monday..Friday to 1..5
  const js = d.day() // 0..6
  if (js === 0 || js === 6) return 0
  return js
}
