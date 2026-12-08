import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dayKey, addDays, settlementDate, isSettleable, yesterdayKey, monthDayKeys, startOfDay,
} from '../src/core/time.js';
import { gradeFor, GRADES } from '../src/scoring/config.js';

test('台灣 23:59:59 屬於當天，00:00:00 屬於隔天', () => {
  assert.equal(dayKey(new Date('2026-12-08T15:59:59Z')), '2026-12-08'); // 台灣 23:59:59
  assert.equal(dayKey(new Date('2026-12-08T16:00:00Z')), '2026-12-09'); // 台灣 00:00:00
  assert.equal(dayKey(new Date('2026-12-08T00:00:00Z')), '2026-12-08'); // 台灣 08:00
});

test('結算時間為隔天台灣 00:00，當日不可結算', () => {
  assert.equal(settlementDate('2026-12-08').toISOString(), '2026-12-08T16:00:00.000Z');
  assert.equal(isSettleable('2026-12-08', new Date('2026-12-08T15:59:59Z')), false);
  assert.equal(isSettleable('2026-12-08', new Date('2026-12-08T16:00:00Z')), true);
});

test('跨月、跨年加減日期', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(yesterdayKey(new Date('2026-12-08T16:00:00Z')), '2026-12-08');
});

test('月份日期清單', () => {
  assert.equal(monthDayKeys(2026, 2).length, 28);
  assert.equal(monthDayKeys(2026, 12).length, 31);
  assert.equal(startOfDay('2026-12-08').toISOString(), '2026-12-07T16:00:00.000Z');
});

test('評分分級與「無資料可判斷」', () => {
  assert.equal(gradeFor(85, 0.9), GRADES.excellent);
  assert.equal(gradeFor(80, 0.9), GRADES.excellent);
  assert.equal(gradeFor(79, 0.9), GRADES.fair);
  assert.equal(gradeFor(60, 0.9), GRADES.fair);
  assert.equal(gradeFor(59, 0.9), GRADES.needsWork);
  assert.equal(gradeFor(0, 0.9), GRADES.needsWork);
  assert.equal(gradeFor(95, 0.2), GRADES.insufficient); // 資料不足
  assert.equal(gradeFor(null, 1), GRADES.insufficient); // 不是 0 分
});
