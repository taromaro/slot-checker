import { describe, expect, it } from "vitest";

import { calcModeSettingRates, combineSettingRates, MODE_D_STAY_RATES, POINTS } from "./pointModes";

// D → D の移行率（仕様の値）
const STAY = [12.5, 15.6, 18.7, 25.0, 28.1, 28.9];

// 設定1〜6の見込みを合計 100 に割り振った値
const normalize = (weights: number[]) => {
  const total = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => (w / total) * 100);
};

// キーが 1〜6 ちょうどで、各値が小数 digits 桁で一致することを表す期待オブジェクト
const closeTo = (expected: number[], digits = 4) =>
  Object.fromEntries(expected.map((v, i) => [i + 1, expect.closeTo(v, digits)]));

describe("POINTS", () => {
  it("規定ポイントは 100 / 200 / 300 / 400 / 500 / 600 の順", () => {
    expect(POINTS).toEqual([100, 200, 300, 400, 500, 600]);
  });
});

describe("MODE_D_STAY_RATES", () => {
  it("設定1〜6で 12.5 / 15.6 / 18.7 / 25.0 / 28.1 / 28.9", () => {
    expect(MODE_D_STAY_RATES).toEqual({ 1: 12.5, 2: 15.6, 3: 18.7, 4: 25.0, 5: 28.1, 6: 28.9 });
  });
});

describe("calcModeSettingRates", () => {
  it("[100, 100] は D → D の移行率をそのまま割り振った値（12.5 / 128.8 × 100 …）", () => {
    const result = calcModeSettingRates([100, 100]);
    expect(result).toEqual(closeTo(normalize(STAY)));
    expect(result).toEqual(closeTo([9.705, 12.112, 14.519, 19.41, 21.817, 22.438], 2));
  });

  it.each([200, 300, 400, 500, 600] as const)(
    "[100, %i] は 100 − D → D を割り振った値（87.5 / 471.2 × 100 …）",
    (next) => {
      const result = calcModeSettingRates([100, next]);
      expect(result).toEqual(closeTo(normalize(STAY.map((s) => 100 - s))));
      expect(result).toEqual(closeTo([18.57, 17.912, 17.254, 15.917, 15.259, 15.089], 2));
    },
  );

  it("[100, 100, 600] は D → D × D → D 以外 を掛け合わせる（設定1 は 12.5×87.5、設定6 は 28.9×71.1）", () => {
    const result = calcModeSettingRates([100, 100, 600]);
    expect(result).toEqual(closeTo(normalize(STAY.map((s) => s * (100 - s)))));
    expect(result).toEqual(closeTo([11.07, 13.32, 15.39, 18.98, 20.45, 20.8], 1));
  });

  it.each([
    ["空", []],
    ["1件だけ（100）", [100]],
    ["1件だけ（200）", [200]],
    ["100 がない2件", [200, 300]],
    ["100 が最後の1回だけ", [200, 300, 100]],
    ["100 が1回もない", [200, 300, 400, 600]],
  ] as const)("拾える組がない（%s）なら全設定 0", (_, pointLog) => {
    expect(calcModeSettingRates([...pointLog])).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 });
  });

  it.each([
    ["[200, 100, 400, 500]（(2,3) だけ）", [200, 100, 400, 500], [100, 400]],
    ["[100, 200, 100]（最後の 100 は次がない）", [100, 200, 100], [100, 200]],
    ["[300, 100, 100]（(2,3) だけ）", [300, 100, 100], [100, 100]],
  ] as const)("%s は %j と同じ", (_, pointLog, same) => {
    expect(calcModeSettingRates([...pointLog])).toEqual(calcModeSettingRates([...same]));
  });

  it("D → D 以外 を 30 回掛けても NaN にならず、合計 100 で、値は割り振った見込みと一致する", () => {
    const pointLog = Array.from({ length: 60 }, (_, i): 100 | 200 => (i % 2 === 0 ? 100 : 200));
    const result = calcModeSettingRates(pointLog);
    expect(result).toEqual(closeTo(normalize(STAY.map((s) => ((100 - s) / 100) ** 30))));
    expect(Object.values(result).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6);
  });

  it("入力配列を変更しない", () => {
    const input: (100 | 300 | 600)[] = [100, 100, 300, 600];
    calcModeSettingRates(input);
    expect(input).toEqual([100, 100, 300, 600]);
  });
});

describe("combineSettingRates", () => {
  it("設定ごとに a × b を掛けて合計 100 に割り振る（設定1と6 ≈ 35.71、設定2〜5 ≈ 7.14）", () => {
    const a = { 1: 50, 2: 10, 3: 10, 4: 10, 5: 10, 6: 10 };
    const b = { 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 50 };
    const result = combineSettingRates(a, b);
    expect(result).toEqual(closeTo(normalize([500, 100, 100, 100, 100, 500])));
    expect(result).toEqual(closeTo([35.71, 7.14, 7.14, 7.14, 7.14, 35.71], 2));
  });

  it("a が全設定 1/6 ずつなら、b（[100, 100] の結果）と同じ割合になる", () => {
    const uniform = { 1: 100 / 6, 2: 100 / 6, 3: 100 / 6, 4: 100 / 6, 5: 100 / 6, 6: 100 / 6 };
    expect(combineSettingRates(uniform, calcModeSettingRates([100, 100]))).toEqual(
      closeTo(normalize(STAY)),
    );
  });

  it.each([
    ["a が全設定 0 なら b", "a"],
    ["b が全設定 0 なら a", "b"],
  ] as const)("片方が全設定 0（%s）をそのまま返す", (_, zeroSide) => {
    const zero = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    const other = { 1: 30, 2: 25, 3: 20, 4: 15, 5: 7, 6: 3 };
    const result =
      zeroSide === "a" ? combineSettingRates(zero, other) : combineSettingRates(other, zero);
    expect(result).toEqual({ 1: 30, 2: 25, 3: 20, 4: 15, 5: 7, 6: 3 });
  });

  it("掛けた合計が 0（値のある設定が重ならない）なら全設定 0（NaN にならない）", () => {
    const a = { 1: 50, 2: 50, 3: 0, 4: 0, 5: 0, 6: 0 };
    const b = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 50, 6: 50 };
    expect(combineSettingRates(a, b)).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 });
  });

  it("両方全設定 0 なら全設定 0", () => {
    const zero = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    expect(combineSettingRates(zero, { ...zero })).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 });
  });

  it("入力を変更しない", () => {
    const a = { 1: 50, 2: 10, 3: 10, 4: 10, 5: 10, 6: 10 };
    const b = { 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 50 };
    combineSettingRates(a, b);
    expect(a).toEqual({ 1: 50, 2: 10, 3: 10, 4: 10, 5: 10, 6: 10 });
    expect(b).toEqual({ 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 50 });
  });
});
