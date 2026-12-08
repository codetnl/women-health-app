// 所有日期一律以台灣時間 (Asia/Taipei, UTC+8，無日光節約) 分組，避免 UTC 造成跨日錯誤。
export const TZ = 'Asia/Taipei';
const DAY_MS = 86400000;

const keyFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
});
const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false,
});
const labelFmt = new Intl.DateTimeFormat('zh-TW', {
  timeZone: TZ, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
});

/** 例如 "2026-12-08" */
export function dayKey(date = new Date()) {
  return keyFmt.format(date);
}

/** 該台灣日期 00:00 的時間點 */
export function startOfDay(key) {
  return new Date(`${key}T00:00:00+08:00`);
}

export function addDays(key, n) {
  // 加 12 小時避開邊界，再轉回台灣日期
  return dayKey(new Date(startOfDay(key).getTime() + n * DAY_MS + 12 * 3600000));
}

/** 結算時間：該日隔天台灣 00:00 */
export function settlementDate(key) {
  return new Date(startOfDay(key).getTime() + DAY_MS);
}

/** 當日尚未結束前不可顯示最終分數 */
export function isSettleable(key, now = new Date()) {
  return now.getTime() >= settlementDate(key).getTime();
}

export function yesterdayKey(now = new Date()) {
  return addDays(dayKey(now), -1);
}

/** 某年某月 (month: 1-12) 的所有 dayKey */
export function monthDayKeys(year, month) {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  const keys = [];
  let k = first;
  while (k.startsWith(first.slice(0, 7))) {
    keys.push(k);
    k = addDays(k, 1);
  }
  return keys;
}

export function formatTime(date) {
  return timeFmt.format(date);
}

export function formatDateLabel(date = new Date()) {
  return labelFmt.format(date);
}
