// 本機資料庫 (IndexedDB)：健康資料只存在這支手機，不會傳到任何伺服器。
const DB_NAME = 'body-status-app';
const DB_VERSION = 1;

const auto = (indexes = []) => ({ keyPath: 'id', auto: true, indexes });

export const SCHEMA = {
  profile: { keyPath: 'id' },                       // 單一筆，id = 'me'
  cycles: auto(['startDate']),
  pregnancies: auto(),
  menopause: auto(),
  dailyLogs: { keyPath: 'dayKey' },                 // 以台灣日期為唯一鍵
  sleepRecords: auto(['dayKey']),
  waterRecords: auto(['dayKey']),
  exerciseRecords: auto(['dayKey']),
  fastingRecords: auto(['dayKey']),
  symptomRecords: auto(['dayKey']),
  moodRecords: auto(['dayKey']),
  medications: auto(),
  dataSources: auto(),
  scoreSnapshots: auto(['dayKey']),                 // 只新增、不覆寫
  notificationSettings: { keyPath: 'key' },
};

let dbPromise = null;

export function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const [name, def] of Object.entries(SCHEMA)) {
        if (db.objectStoreNames.contains(name)) continue;
        const store = db.createObjectStore(name, { keyPath: def.keyPath, autoIncrement: !!def.auto });
        for (const idx of def.indexes || []) store.createIndex(idx, idx);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

const wrap = (r) => new Promise((resolve, reject) => {
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});

async function store(name, mode = 'readonly') {
  const db = await openDb();
  return db.transaction(name, mode).objectStore(name);
}

export async function put(name, obj) {
  return wrap((await store(name, 'readwrite')).put(obj));
}
export async function get(name, key) {
  return wrap((await store(name)).get(key));
}
export async function getAll(name) {
  return wrap((await store(name)).getAll());
}
export async function getByIndex(name, index, value) {
  return wrap((await store(name)).index(index).getAll(value));
}
export async function remove(name, key) {
  return wrap((await store(name, 'readwrite')).delete(key));
}

/** 取得或建立某台灣日期的每日紀錄 */
export async function getOrCreateDailyLog(key) {
  const found = await get('dailyLogs', key);
  if (found) return found;
  const fresh = { dayKey: key, isLocked: false, updatedAt: new Date().toISOString() };
  await put('dailyLogs', fresh);
  return fresh;
}

/** 評分快照：新增一筆並把同一天舊的標為非最新（歷史不覆寫、不刪除）。 */
export async function saveSnapshot(snapshot) {
  const old = await getByIndex('scoreSnapshots', 'dayKey', snapshot.dayKey);
  for (const s of old) {
    if (s.isCurrent) await put('scoreSnapshots', { ...s, isCurrent: false });
  }
  const { id, ...rest } = snapshot;
  return put('scoreSnapshots', { ...rest, isCurrent: true, settledAt: new Date().toISOString() });
}

export async function currentSnapshot(key) {
  const all = await getByIndex('scoreSnapshots', 'dayKey', key);
  return all.find((s) => s.isCurrent) || null;
}

/** 匯出全部資料為物件（供備份下載） */
export async function exportAll() {
  const out = { exportedAt: new Date().toISOString(), stores: {} };
  for (const name of Object.keys(SCHEMA)) out.stores[name] = await getAll(name);
  return out;
}

/** 刪除 App 內所有資料（不會影響其他 App 或手機上的任何資料） */
export async function clearAll() {
  for (const name of Object.keys(SCHEMA)) {
    await wrap((await store(name, 'readwrite')).clear());
  }
}
