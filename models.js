export const MODES = {
  general: { key: 'general', title: '一般女性模式', supportsFasting: true, showsMenstrualPhase: true },
  pregnancy: { key: 'pregnancy', title: '懷孕模式', supportsFasting: false, showsMenstrualPhase: false },
  menopause: { key: 'menopause', title: '停經模式', supportsFasting: true, showsMenstrualPhase: false },
};

export const FATIGUE = { none: '不疲累', some: '有點累', high: '很疲累' };
export const SLEEP_CHOICES = { under8: '未滿 8 小時', full8: '睡滿 8 小時', other: '其他' };
export const ACTIVITY = { rest: '休息', light: '輕度活動', moderate: '中度活動', high: '高強度活動' };
export const EXERCISE_DURATION = { within30: '30 分鐘內', over30: '30 分鐘以上', other: '其他' };
export const CYCLE_PHASES = { menstrual: '經期', follicular: '濾泡期', ovulation: '排卵期', luteal: '黃體期' };

// 字體大小級距 (px)，作用於根元素，全 App 以 rem 為單位隨之縮放。
export const FONT_STEPS = [13, 14, 15, 16, 18, 20, 22];
export const DEFAULT_FONT_STEP = 3;

export function newProfile({ displayName, mode }) {
  return {
    id: 'me',
    displayName,
    mode,
    age: null,
    heightCm: null,
    weightKg: null,
    smokes: false,
    drinks: false,
    chewsBetelNut: false,
    chronicIllness: '',
    hasAllergy: false,
    allergyNote: '',
    hasHives: false,
    otherHealthNote: '',
    takesMedication: false,
    medicationFrequency: '',
    extraNote: '',
    waterGoalML: 2000,
    fastingStartMinutes: 20 * 60,
    fastingGoalHours: 14,
    fontScaleStep: DEFAULT_FONT_STEP,
    settingsOrder: [],
    onboardingCompleted: true,
    createdAt: new Date().toISOString(),
  };
}
