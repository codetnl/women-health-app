import { openDb, get } from './core/db.js';
import { FONT_STEPS, DEFAULT_FONT_STEP } from './core/models.js';
import { h, clear } from './ui/dom.js';
import { renderOnboarding } from './views/onboarding.js';
import { renderToday } from './views/today.js';
import { renderRecords } from './views/records.js';
import { renderSettings } from './views/settings.js';

const TABS = [
  { id: 'today', label: '今日', icon: '☀' },
  { id: 'records', label: '紀錄', icon: '▦' },
  { id: 'settings', label: '我的', icon: '☺' },
];

const root = document.getElementById('app');
let profile = null;
let tab = TABS.some((t) => t.id === location.hash.slice(1)) ? location.hash.slice(1) : 'today';

function applyFont(step) {
  const i = Math.min(Math.max(step ?? DEFAULT_FONT_STEP, 0), FONT_STEPS.length - 1);
  document.documentElement.style.fontSize = `${FONT_STEPS[i]}px`;
}

const ctx = {
  get profile() { return profile; },
  applyFont,
  async refresh() {
    profile = (await get('profile', 'me')) || null;
    render();
  },
};

function go(id) {
  tab = id;
  history.replaceState(null, '', `#${id}`);
  render();
}

function render() {
  clear(root);
  if (!profile || !profile.onboardingCompleted) {
    applyFont(DEFAULT_FONT_STEP);
    root.append(renderOnboarding(ctx));
    return;
  }
  applyFont(profile.fontScaleStep);
  const view = { today: renderToday, records: renderRecords, settings: renderSettings }[tab];
  root.append(
    view(ctx),
    h('nav', { class: 'tabbar' },
      TABS.map((t) =>
        h('button', { class: t.id === tab ? 'on' : '', onclick: () => go(t.id) },
          h('span', { class: 'ico' }, t.icon), t.label))));
  window.scrollTo(0, 0);
}

async function boot() {
  try {
    await openDb();
    profile = (await get('profile', 'me')) || null;
  } catch (e) {
    root.textContent = '無法開啟本機資料庫，請確認瀏覽器未使用無痕模式。';
    return;
  }
  render();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

boot();
