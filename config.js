// 評分設定集中管理處：權重、門檻、完整度規則、模式規則。UI 不得自行硬編碼。
// 演算法變更時必須提高 ALGORITHM_VERSION；舊快照保留原版本。
export const ALGORITHM_VERSION = '1.0.0';

export const THRESHOLDS = {
  excellentMin: 80,
  fairMin: 60,
  // 資料完整度低於此值 → 「無資料可判斷」(不是 0 分，也不扣分)
  minCompleteness: 0.4,
};

// 各模式獨立權重；只計入「有資料」的項目並重新正規化。
export const WEIGHTS = {
  general:   { sleep: 0.25, fatigue: 0.20, water: 0.10, activity: 0.10, illness: 0.20, symptoms: 0.10, mood: 0.05 },
  pregnancy: { sleep: 0.20, fatigue: 0.15, water: 0.15, activity: 0.05, illness: 0.20, symptoms: 0.20, mood: 0.05 },
  menopause: { sleep: 0.25, fatigue: 0.15, water: 0.10, activity: 0.10, illness: 0.15, symptoms: 0.20, mood: 0.05 },
};

// 明確規則：以下情況一律不得扣分。
export const NEVER_PENALIZED = ['未斷食', 'BMI／體重', '未運動', '資料缺漏'];

// 出現這些症狀時，優先顯示醫療提醒，而不是只靠分數呈現。
export const WARNING_SYMPTOMS = ['胸痛', '呼吸困難', '嚴重頭痛', '出血', '視力模糊', '胎動減少'];

export const GRADES = {
  excellent: { key: 'excellent', title: '優', color: '#A9B69E' },
  fair: { key: 'fair', title: '中等', color: '#E8D18D' },
  needsWork: { key: 'needsWork', title: '要加油', color: '#D98F88' },
  insufficient: { key: 'insufficient', title: '無資料可判斷', color: null },
};

/** 依分數與資料完整度決定等級；分數為 null 或完整度不足 → 無資料可判斷。 */
export function gradeFor(score, completeness) {
  if (score === null || score === undefined || Number.isNaN(score)) return GRADES.insufficient;
  if (completeness < THRESHOLDS.minCompleteness) return GRADES.insufficient;
  if (score >= THRESHOLDS.excellentMin) return GRADES.excellent;
  if (score >= THRESHOLDS.fairMin) return GRADES.fair;
  return GRADES.needsWork;
}
