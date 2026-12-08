import { h } from '../ui/dom.js';
import { put, exportAll, clearAll } from '../core/db.js';
import { MODES, FONT_STEPS } from '../core/models.js';
import { APP_NAME, APP_VERSION } from '../core/app-info.js';
import { dayKey } from '../core/time.js';

function section(title, ...body) {
  return h('details', { class: 'card' }, h('summary', {}, title), h('div', { class: 'body' }, body));
}

async function downloadBackup() {
  const data = await exportAll();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: `body-status-backup-${dayKey()}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function renderSettings(ctx) {
  const { profile } = ctx;
  const mode = MODES[profile.mode] || MODES.general;

  // 字體大小置頂，不可收合
  const slider = h('input', {
    type: 'range', min: 0, max: FONT_STEPS.length - 1, step: 1, value: profile.fontScaleStep,
    oninput: async (e) => {
      const step = Number(e.target.value);
      ctx.applyFont(step);
      profile.fontScaleStep = step;
      await put('profile', profile);
    },
  });

  return h('div', { class: 'page' },
    h('h1', {}, '我的'),
    h('div', { class: 'card' },
      h('h2', {}, '字體大小'),
      h('div', { class: 'row' }, h('span', { style: 'font-size:.8rem' }, '小'), slider,
        h('span', { style: 'font-size:1.3rem' }, '大'))),
    section('基本設定', h('p', { class: 'sub' }, '第六階段：完整欄位，儲存後鎖定，按「修改」才能編輯')),
    section('模式設定', h('p', { class: 'sub' }, `目前：${mode.title}（第二階段：獨立切換入口）`)),
    section('通知設定', h('p', { class: 'sub' }, '第三階段：捷徑與行事曆提醒設定教學')),
    section('資料與隱私',
      h('p', { class: 'sub' }, '健康資料只存在這支手機的瀏覽器儲存空間，不會傳送到任何伺服器。建議定期備份。'),
      h('button', { class: 'btn secondary', onclick: downloadBackup }, '匯出備份檔'),
      h('button', {
        class: 'btn danger',
        onclick: async () => {
          if (!confirm('確定刪除此 App 內所有資料？此動作無法復原。')) return;
          if (!confirm('再次確認：資料將全部清除。')) return;
          await clearAll();
          await ctx.refresh();
        },
      }, '刪除 App 內所有資料')),
    h('p', { class: 'sub' }, `${APP_NAME} v${APP_VERSION}`));
}
