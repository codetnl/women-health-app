import { h } from '../ui/dom.js';
import { put } from '../core/db.js';
import { MODES, newProfile } from '../core/models.js';
import { APP_NAME } from '../core/app-info.js';

/** 第二階段會替換為完整首次使用流程；第一階段僅建立最小檔案，讓資料層可實際運作。 */
export function renderOnboarding(ctx) {
  let name = '';
  let mode = 'general';
  const start = h('button', { class: 'btn', disabled: true }, '開始使用');

  const nameInput = h('input', {
    type: 'text', placeholder: '稱呼',
    oninput: (e) => { name = e.target.value.trim(); start.disabled = !name; },
  });

  const modes = h('div', { class: 'seg' },
    Object.values(MODES).map((m) =>
      h('label', {},
        h('input', { type: 'radio', name: 'mode', value: m.key, checked: m.key === mode,
          onchange: () => { mode = m.key; } }),
        h('span', {}, m.title))));

  start.addEventListener('click', async () => {
    await put('profile', newProfile({ displayName: name, mode }));
    await ctx.refresh();
  });

  return h('div', { class: 'page' },
    h('h1', {}, APP_NAME),
    h('p', { class: 'sub' }, '先建立基本資料（完整流程於第二階段）'),
    h('div', { class: 'card' }, h('h2', {}, '稱呼'), nameInput),
    h('div', { class: 'card' }, h('h2', {}, '目前適用模式'), modes),
    start);
}
