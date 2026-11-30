import { SETTINGS } from "./tableTransitions";
import type { Setting } from "./tableTransitions";

// クエストに入るときの規定ポイント（カムラポイント）の候補
export const POINTS = [100, 200, 300, 400, 500, 600] as const;
export type Point = (typeof POINTS)[number];

// モードD滞在時に、次もモードDに移る割合（%）
// 出典: なな徹 カムラポイント解析 https://nana-press.com/kaiseki/machine/837/25315/
// （モードD滞在時の移行率の D 列）
export const MODE_D_STAY_RATES: Record<Setting, number> = {
  1: 12.5,
  2: 15.6,
  3: 18.7,
  4: 25.0,
  5: 28.1,
  6: 28.9,
};

const allZero = (): Record<Setting, number> => ({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 });

// 設定ごとの見込みを、合計 100 の割合（%）に割り振る。合計 0 なら割り振れないので全設定 0
const normalize = (weights: Record<Setting, number>): Record<Setting, number> => {
  const total = SETTINGS.reduce((acc, s) => acc + weights[s], 0);
  const result = allZero();
  if (total === 0) return result;
  SETTINGS.forEach((s) => {
    result[s] = (weights[s] / total) * 100;
  });
  return result;
};

// 規定ポイントの記録（古い順）から、各設定の割合（%、合計 100）を求める。
// 100pt の回はモードD確定とみなし、その次の回の規定ポイントで「D → D に残ったか」を見る。
// - 次も 100pt：D → D（MODE_D_STAY_RATES）
// - 次が 100pt 以外：D から抜けた（100 − MODE_D_STAY_RATES）
// 拾える組（100pt の回とその次の回）ごとの見込みを設定ごとに掛け合わせる。設定の事前確率は均等とみなす。
// 組が 1 つもなければ設定差は出ないので全設定 0。
export const calcModeSettingRates = (pointLog: Point[]): Record<Setting, number> => {
  const weights: Record<Setting, number> = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 };
  let pairCount = 0;
  pointLog.slice(1).forEach((next, i) => {
    if (pointLog[i] !== 100) return;
    pairCount++;
    SETTINGS.forEach((s) => {
      const stay = MODE_D_STAY_RATES[s];
      // 何十回掛けても桁があふれないよう、% ではなく 0〜1 の割合で掛ける
      weights[s] *= (next === 100 ? stay : 100 - stay) / 100;
    });
  });
  if (pairCount === 0) return allZero();
  return normalize(weights);
};

// 2つの設定推測（例: テーブル移行からの推測と、モードからの推測）を合わせる。
// 片方が全設定 0（まだ推測できていない）なら、もう片方をそのまま使う。
// 両方に値があれば設定ごとに掛け合わせて合計 100 に割り振る（合計 0 なら全設定 0）。
export const combineSettingRates = (
  a: Record<Setting, number>,
  b: Record<Setting, number>,
): Record<Setting, number> => {
  const isAllZero = (rates: Record<Setting, number>) => SETTINGS.every((s) => rates[s] === 0);
  if (isAllZero(a)) return { ...b };
  if (isAllZero(b)) return { ...a };
  const weights = allZero();
  SETTINGS.forEach((s) => {
    weights[s] = a[s] * b[s];
  });
  return normalize(weights);
};
