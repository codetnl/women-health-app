import { h } from '../ui/dom.js';
import { MODES } from '../core/models.js';
import { formatDateLabel } from '../core/time.js';

function infoCard(title, text) {
  return h('div', { class: 'card' }, h('h2', {}, title), h('p', { class: 'sub' }, text));
}

export function renderToday(ctx) {
  const { profile } = ctx;
  const mode = MODES[profile.mode] || MODES.general;
  const cycleTitle = { general: '週期', pregnancy: '孕期', menopause: '停經' }[mode.key];

  return h('div', { class: 'page' },
    h('div', {},
      h('h1', {}, `${profile.displayName}，你好`),
      h('p', { class: 'sub' }, formatDateLabel())),
    h('div', { class: 'swipe' },
      infoCard('今日建議', '第二階段：完成每日健康評估後產生'),
      infoCard(cycleTitle, '第二、三階段：週期／孕期／停經資訊')),
    // 孕期模式隱藏一般斷食功能
    mode.supportsFasting ? infoCard('斷食', '第三階段：斷食計時器') : null,
    infoCard('每日紀錄', '第二階段：飲水、活動、症狀、心情'));
}
