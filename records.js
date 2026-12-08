import { h } from '../ui/dom.js';
import { GRADES } from '../scoring/config.js';

function legendRow(color, text) {
  return h('div', { class: 'legend-row' },
    h('span', { class: color ? 'dot' : 'dot empty', style: color ? `background:${color}` : null }),
    h('span', {}, text));
}

export function renderRecords() {
  return h('div', { class: 'page' },
    h('h1', {}, '紀錄'),
    h('div', { class: 'card' },
      h('h2', {}, '月曆'),
      h('p', { class: 'sub' }, '第五階段：週期底線＋每日評分色點')),
    h('div', { class: 'card' },
      h('h2', {}, '圖例'),
      legendRow(GRADES.excellent.color, GRADES.excellent.title),
      legendRow(GRADES.fair.color, GRADES.fair.title),
      legendRow(GRADES.needsWork.color, GRADES.needsWork.title),
      legendRow(null, GRADES.insufficient.title)));
}
