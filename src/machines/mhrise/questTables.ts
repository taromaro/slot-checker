import type { Point } from "./pointModes";

export const FIELDS = ["大社跡", "寒冷群島", "溶岩洞"] as const;
// 前兆の種類
// - 書き換え：フェイク前兆の動きだったのが、ある瞬間に本前兆に書き換わるもの。
//   AT 当選でテーブル移行もある。フィールドはフェイク前兆の選択率で選ばれていた。
export const OMENS = ["本前兆", "フェイク前兆", "書き換え"] as const;
export const FIELD_BG: Record<Field, string> = {
  大社跡: "bg-blue-200",
  寒冷群島: "bg-green-200",
  溶岩洞: "bg-red-200",
};
export type Field = (typeof FIELDS)[number];
export type Omen = (typeof OMENS)[number];
type FieldRates = Record<Field, number>;
// 1回分のクエスト：成功期待度と、前兆別・フィールド別の選択率
interface RoundWithFake {
  expectation: number; // 成功期待度（%）
  本前兆: FieldRates;
  フェイク前兆: FieldRates;
}
// 最後の回：必ず本前兆なので、フェイク前兆の選択率がない
interface RoundWithoutFake {
  expectation: number;
  本前兆: FieldRates;
  フェイク前兆?: never;
}
interface Table {
  name: string;
  // 配列の 0 番目が 1 回目。最後の回だけフェイク前兆がない
  rounds: [...RoundWithFake[], RoundWithoutFake];
}
export const tableA: Table = {
  name: "テーブルA",
  // クエスト回数ごとの、成功期待度と前兆別・フィールド別の選択率（配列の 0 番目が 1 回目）
  rounds: [
    // 1回目
    {
      expectation: 0.4,
      本前兆: { 大社跡: 58.9, 寒冷群島: 33.3, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 89.7, 寒冷群島: 10.0, 溶岩洞: 0.3 },
    },
    // 2回目
    {
      expectation: 30.1,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 9.7, 寒冷群島: 90.0, 溶岩洞: 0.3 },
    },
    // 3回目
    {
      expectation: 9.8,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 90.0, 寒冷群島: 9.7, 溶岩洞: 0.3 },
    },
    // 4回目
    {
      expectation: 44.9,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 9.7, 寒冷群島: 90.0, 溶岩洞: 0.3 },
    },
    // 5回目
    {
      expectation: 9.8,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 90.0, 寒冷群島: 9.7, 溶岩洞: 0.3 },
    },
    // 6回目
    {
      expectation: 30.1,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 9.7, 寒冷群島: 90.0, 溶岩洞: 0.3 },
    },
    // 7回目
    {
      expectation: 100,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
    },
  ],
};

export const tableB: Table = {
  name: "テーブルB",
  // クエスト回数ごとの、成功期待度と前兆別・フィールド別の選択率（配列の 0 番目が 1 回目）
  rounds: [
    // 1回目
    {
      expectation: 0.4,
      本前兆: { 大社跡: 58.9, 寒冷群島: 33.3, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 79.7, 寒冷群島: 20.0, 溶岩洞: 0.3 },
    },
    // 2回目
    {
      expectation: 9.8,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 90.0, 寒冷群島: 9.7, 溶岩洞: 0.3 },
    },
    // 3回目
    {
      expectation: 50.0,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 9.7, 寒冷群島: 90.0, 溶岩洞: 0.3 },
    },
    // 4回目
    {
      expectation: 9.8,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 90.0, 寒冷群島: 9.7, 溶岩洞: 0.3 },
    },
    // 5回目
    {
      expectation: 50.0,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 9.7, 寒冷群島: 90.0, 溶岩洞: 0.3 },
    },
    // 6回目
    {
      expectation: 9.8,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 90.0, 寒冷群島: 9.7, 溶岩洞: 0.3 },
    },
    // 7回目
    {
      expectation: 100,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
    },
  ],
};

export const heavenPrep: Table = {
  name: "天国準備",
  // クエスト回数ごとの、成功期待度と前兆別・フィールド別の選択率（配列の 0 番目が 1 回目）
  rounds: [
    // 1回目
    {
      expectation: 0.4,
      本前兆: { 大社跡: 58.9, 寒冷群島: 33.3, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 67.1, 寒冷群島: 30.0, 溶岩洞: 2.9 },
    },
    // 2回目
    {
      expectation: 25.0,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 7.1, 寒冷群島: 90.0, 溶岩洞: 2.9 },
    },
    // 3回目
    {
      expectation: 50.0,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 90.0, 寒冷群島: 7.1, 溶岩洞: 2.9 },
    },
    // 4回目
    {
      expectation: 75.0,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 7.1, 寒冷群島: 90.0, 溶岩洞: 2.9 },
    },
    // 5回目
    {
      expectation: 50.0,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 90.0, 寒冷群島: 7.1, 溶岩洞: 2.9 },
    },
    // 6回目
    {
      expectation: 75.0,
      本前兆: { 大社跡: 25.5, 寒冷群島: 66.7, 溶岩洞: 7.8 },
      フェイク前兆: { 大社跡: 7.1, 寒冷群島: 90.0, 溶岩洞: 2.9 },
    },
    // 7回目
    {
      expectation: 100,
      本前兆: { 大社跡: 66.7, 寒冷群島: 25.5, 溶岩洞: 7.8 },
    },
  ],
};

export const heaven: Table = {
  name: "天国",
  // クエスト回数ごとの、成功期待度と前兆別・フィールド別の選択率（配列の 0 番目が 1 回目）
  rounds: [
    // 1回目
    {
      expectation: 100,
      本前兆: { 大社跡: 58.9, 寒冷群島: 33.3, 溶岩洞: 7.8 },
    },
  ],
};

// そのテーブルで、この回にこの前兆・このフィールドになる見込み（成功期待度 × フィールド選択率）
const tableSelectionRate = (table: Table, questCount: number, field: Field, omen: Omen) => {
  if (questCount <= 0) {
    return 0;
  }

  if (questCount > table.rounds.length) {
    return 0;
  }
  const round = table.rounds[questCount - 1];
  // 書き換えは、フィールドがフェイク前兆の選択率で選ばれていたので、計算ではフェイク前兆として扱う
  const selectedAs = omen === "本前兆" ? "本前兆" : "フェイク前兆";
  // その前兆になる見込み：本前兆はクエスト成功期待度、フェイク前兆は（100 − 成功期待度）
  const expectation = round.expectation;
  const omenRate = selectedAs === "本前兆" ? expectation : 100 - expectation;
  // その前兆のときに、このフィールドが選ばれる見込み
  const fieldRate = round[selectedAs]?.[field] ?? 0;
  return omenRate * fieldRate;
};

export const calcTableRates = (questCount: number, field: Field, omen: Omen) => {
  const valueOfTableA = tableSelectionRate(tableA, questCount, field, omen);
  const valueOfTableB = tableSelectionRate(tableB, questCount, field, omen);
  const valueOfHeavenPrep = tableSelectionRate(heavenPrep, questCount, field, omen);
  const valueOfHeaven = tableSelectionRate(heaven, questCount, field, omen);
  const total = valueOfTableA + valueOfTableB + valueOfHeavenPrep + valueOfHeaven;
  const toRate = (value: number) => (total === 0 ? 0 : (value / total) * 100);

  return {
    tableA: toRate(valueOfTableA),
    tableB: toRate(valueOfTableB),
    heavenPrep: toRate(valueOfHeavenPrep),
    heaven: toRate(valueOfHeaven),
  } as const;
};

// 1回分のクエストで見た情報（どのフィールドに、どの前兆で、どの規定ポイントで行ったか）
export type QuestRecord = {
  field: Field;
  omen: Omen;
  // そのクエストに入った規定ポイント（モードからの設定推測に使う）
  point: Point;
};

// テーブルごとに、1回目からの見込みをすべて掛け合わせる（そのテーブルで、この履歴になる見込み）
// どこかの回で見込みが 0 なら、そのテーブルは以降ずっと 0（候補から外れる）
const cumulativeSelectionRate = (table: Table, history: QuestRecord[]) =>
  history.reduce(
    (product, record, index) =>
      product * tableSelectionRate(table, index + 1, record.field, record.omen),
    1,
  );

// これまでのクエスト履歴（配列の 0 番目が 1 回目）をすべて使って、各テーブルの割合（%）を算出
export const calcCumulativeTableRates = (history: QuestRecord[]) => {
  if (history.length === 0) {
    return { tableA: 0, tableB: 0, heavenPrep: 0, heaven: 0 } as const;
  }
  const valueOfTableA = cumulativeSelectionRate(tableA, history);
  const valueOfTableB = cumulativeSelectionRate(tableB, history);
  const valueOfHeavenPrep = cumulativeSelectionRate(heavenPrep, history);
  const valueOfHeaven = cumulativeSelectionRate(heaven, history);
  const total = valueOfTableA + valueOfTableB + valueOfHeavenPrep + valueOfHeaven;
  const toRate = (value: number) => (total === 0 ? 0 : (value / total) * 100);

  return {
    tableA: toRate(valueOfTableA),
    tableB: toRate(valueOfTableB),
    heavenPrep: toRate(valueOfHeavenPrep),
    heaven: toRate(valueOfHeaven),
  } as const;
};

// クエストは最大 7 回目まで。7 回目はフェイク前兆の選択率がない（必ず本前兆）
export const MAX_QUEST_COUNT = 7;

export type TableRates = ReturnType<typeof calcCumulativeTableRates>;

export type Prediction = {
  // 本前兆（または書き換え）の回を含む、確定までのクエスト回数
  questCount: number;
  // 予想を確定させた回の前兆
  omen: "本前兆" | "書き換え";
  rates: TableRates;
};

export type QuestState = {
  // 進行中の予想のクエスト履歴（配列の 0 番目が 1 回目）
  history: QuestRecord[];
  // 本前兆（または書き換え）で確定したテーブル予想（配列の 0 番目が 1 回目の予想）
  predictions: Prediction[];
  // 記録したすべてのクエストの規定ポイント（古い順）。
  // モードの移り方は予想の区切りと関係なく続くので、本前兆・書き換えで history を空にしても消さない
  pointLog: Point[];
};

export const INITIAL_QUEST_STATE: QuestState = { history: [], predictions: [], pointLog: [] };

// 前兆ボタンを押したときの状態の変化
// - フェイク前兆：履歴に追加して予想を続ける（7 回目にフェイク前兆はないので、6 回目までのときだけ）
// - 本前兆：本前兆の回も含めた履歴で予想を確定し、履歴を空にして次の予想を始める
// - 書き換え：本前兆に書き換わるので、本前兆と同じく予想を確定する。
//   ただし元はフェイク前兆なので、フェイク前兆のない 7 回目には起こらない（state をそのまま返す）
// 記録したときは、そのクエストの規定ポイントを pointLog の最後に足す（記録しないときは足さない）
export const recordOmen = (state: QuestState, record: QuestRecord): QuestState => {
  const history = [...state.history, record];
  const { omen } = record;
  if (omen !== "本前兆" && history.length >= MAX_QUEST_COUNT) {
    // 7 回目にフェイク前兆（とそれが書き換わったもの）はないので、記録しない
    return state;
  }
  const pointLog = [...state.pointLog, record.point];
  if (omen === "フェイク前兆") {
    return { ...state, history, pointLog };
  }
  // 本前兆・書き換え：その回も含めた履歴で予想を確定し、履歴を空にして次の予想を始める
  const prediction = { questCount: history.length, omen, rates: calcCumulativeTableRates(history) };
  return { history: [], predictions: [...state.predictions, prediction], pointLog };
};

// テーブル名（表示順。同率で一番高いときは先のテーブルを予想する）
export const TABLE_LABELS = [
  { label: "テーブルA", key: "tableA" },
  { label: "テーブルB", key: "tableB" },
  { label: "天国準備", key: "heavenPrep" },
  { label: "天国", key: "heaven" },
] as const;

// 確定した予想から、一番可能性が高いテーブル名の文言を作る
// 4テーブルとも全く同じ割合なら、どれとも言えないので「全テーブルの可能性あり。」
export const predictTableLabel = (rates: TableRates) => {
  const values = TABLE_LABELS.map((row) => rates[row.key]);
  if (values.every((value) => value === values[0])) {
    return "全テーブルの可能性あり。";
  }
  const best = TABLE_LABELS.reduce((top, row) => (rates[row.key] > rates[top.key] ? row : top));
  return `${best.label}と予想。`;
};
