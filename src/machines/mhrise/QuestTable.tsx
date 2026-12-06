import { useState } from "react";

import type { Point } from "./pointModes";
import { calcModeSettingRates, combineSettingRates, POINTS } from "./pointModes";
import {
  calcCumulativeTableRates,
  Field,
  FIELD_BG,
  FIELDS,
  INITIAL_QUEST_STATE,
  OMENS,
  predictTableLabel,
  recordOmen,
  TABLE_LABELS,
} from "./questTables";
import {
  calcSettingGroupRates,
  calcSettingRates,
  formatSettingGroupRatio,
} from "./settingEstimation";
import type { Setting } from "./tableTransitions";
import { SETTINGS } from "./tableTransitions";

// 割合が出ている（全設定 0 ではない）か
const hasRates = (rates: Record<Setting, number>) => SETTINGS.some((s) => rates[s] !== 0);

// 設定1〜6 の割合を小数1桁で並べる
const SettingRateList = ({ rates }: { rates: Record<Setting, number> }) => (
  <dl className="grid grid-cols-6 gap-1 text-center text-xs">
    {SETTINGS.map((setting) => (
      <div key={setting}>
        <dt className="text-gray-600">設定{setting}</dt>
        <dd className="font-bold tabular-nums">{rates[setting].toFixed(1)}%</dd>
      </div>
    ))}
  </dl>
);

export const QuestTable = () => {
  // 次のクエストで選ぶフィールド（前兆ボタンを押したときに履歴へ記録する）
  const [field, setField] = useState<Field>("大社跡");
  // 次のクエストの規定ポイント（未選択のあいだは前兆ボタンを押せない）
  const [point, setPoint] = useState<Point | null>(null);
  // 進行中の予想のクエスト履歴と、本前兆で確定した予想
  const [questState, setQuestState] = useState(INITIAL_QUEST_STATE);
  // 「一つ前に戻す」用に、前兆ボタンで状態が変わる直前の state を積んでおく
  const [undoStack, setUndoStack] = useState<(typeof INITIAL_QUEST_STATE)[]>([]);
  const questCount = questState.history.length;
  const result = calcCumulativeTableRates(questState.history);
  // 確定した予想（古い順）から求めた各設定の割合（予想が 2 個以上のときだけ表示する）
  const settingRates = calcSettingRates(questState.predictions.map((p) => p.rates));
  // 規定ポイントの記録から求めた各設定の割合（100pt の次の回が無いうちは全設定 0）
  const modeSettingRates = calcModeSettingRates(questState.pointLog);
  // テーブルからとモードからを、丸める前の値で合わせた割合
  const combinedSettingRates = combineSettingRates(settingRates, modeSettingRates);
  // 低設定（1〜3）・高設定（4〜6）の割合（丸める前の値の合計）
  const settingGroupRates = calcSettingGroupRates(combinedSettingRates);
  const showSettingSection = questState.predictions.length > 0 || hasRates(modeSettingRates);
  return (
    <section className="rounded-xl border border-gray-300 bg-white p-3">
      <h2 className="mb-2 text-lg font-bold">クエストテーブル</h2>
      <div className="grid grid-cols-3 gap-2">
        {FIELDS.map((item) => (
          <label
            key={item}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 py-2 text-sm font-bold select-none has-checked:border-4 has-checked:border-red-500 ${FIELD_BG[item]}`}
          >
            <input
              checked={item == field}
              type="radio"
              name="field"
              onChange={() => setField(item)}
            />
            {item}
          </label>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {POINTS.map((item) => (
          <label
            key={item}
            className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 py-2 text-sm font-bold select-none has-checked:border-4 has-checked:border-red-500"
          >
            <input
              checked={item === point}
              type="radio"
              name="point"
              onChange={() => setPoint(item)}
            />
            {item}pt
          </label>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {OMENS.map((item) => (
          <button
            key={item}
            disabled={point === null}
            className="cursor-pointer rounded-lg border px-3 py-2 text-sm font-bold transition-colors duration-200 select-none active:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
            // 規定ポイント未選択のときはボタンが disabled なので、押したときの処理も持たせない
            onClick={
              point === null
                ? undefined
                : () => {
                    const next = recordOmen(questState, { field, omen: item, point });
                    // 状態が変わらなかった操作（打ち止めなど）は戻す対象にしない
                    if (next === questState) return;
                    setUndoStack([...undoStack, questState]);
                    setQuestState(next);
                  }
            }
          >
            {item}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={undoStack.length === 0}
        onClick={() => {
          // スタックが空のときはボタンが disabled なので、必ず1つ以上ある
          setUndoStack(undoStack.slice(0, -1));
          setQuestState(undoStack[undoStack.length - 1]);
        }}
        className="mt-2 w-full cursor-pointer rounded-lg border px-3 py-2 text-sm font-bold transition-colors duration-200 select-none active:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        一つ前に戻す
      </button>
      <div>クエスト{questCount}回目</div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-sm">
        <dt className="text-gray-600">テーブルA</dt>
        <dd className="flex items-center gap-2">
          <progress
            aria-label="テーブルA"
            value={result.tableA}
            max={100}
            className="h-3 flex-1 appearance-none overflow-hidden rounded-full bg-gray-200 [&::-moz-progress-bar]:bg-blue-500 [&::-webkit-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:bg-blue-500"
          />
          <span className="w-14 text-right font-bold tabular-nums">
            {result.tableA.toFixed(1)}%
          </span>
        </dd>
        <dt className="text-gray-600">テーブルB</dt>
        <dd className="flex items-center gap-2">
          <progress
            aria-label="テーブルB"
            value={result.tableB}
            max={100}
            className="h-3 flex-1 appearance-none overflow-hidden rounded-full bg-gray-200 [&::-moz-progress-bar]:bg-blue-500 [&::-webkit-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:bg-blue-500"
          />
          <span className="w-14 text-right font-bold tabular-nums">
            {result.tableB.toFixed(1)}%
          </span>
        </dd>
        <dt className="text-gray-600">天国準備</dt>
        <dd className="flex items-center gap-2">
          <progress
            aria-label="天国準備"
            value={result.heavenPrep}
            max={100}
            className="h-3 flex-1 appearance-none overflow-hidden rounded-full bg-gray-200 [&::-moz-progress-bar]:bg-blue-500 [&::-webkit-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:bg-blue-500"
          />
          <span className="w-14 text-right font-bold tabular-nums">
            {result.heavenPrep.toFixed(1)}%
          </span>
        </dd>
        <dt className="text-gray-600">天国</dt>
        <dd className="flex items-center gap-2">
          <progress
            aria-label="天国"
            value={result.heaven}
            max={100}
            className="h-3 flex-1 appearance-none overflow-hidden rounded-full bg-gray-200 [&::-moz-progress-bar]:bg-blue-500 [&::-webkit-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:bg-blue-500"
          />
          <span className="w-14 text-right font-bold tabular-nums">
            {result.heaven.toFixed(1)}%
          </span>
        </dd>
      </dl>
      {questState.predictions.length > 0 && (
        <ol className="mt-4 flex flex-col gap-2">
          {questState.predictions.map((prediction, index) => (
            <li
              key={index}
              aria-label={`${index + 1}回目のテーブル予想`}
              className="rounded-lg border border-gray-300 bg-gray-50 p-2"
            >
              <h3 className="mb-1 text-sm font-bold">{index + 1}回目のテーブル予想</h3>
              <p className="mb-1 text-xs text-gray-600">
                クエスト{prediction.questCount}回目で{prediction.omen}
              </p>
              <dl className="grid grid-cols-4 gap-1 text-center text-xs">
                {TABLE_LABELS.map((row) => (
                  <div key={row.key}>
                    <dt className="text-gray-600">{row.label}</dt>
                    <dd className="font-bold tabular-nums">
                      {prediction.rates[row.key].toFixed(1)}%
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-1 text-sm font-bold text-red-600">
                {predictTableLabel(prediction.rates)}
              </p>
            </li>
          ))}
        </ol>
      )}
      {/* テーブル予想の並びと規定ポイントの記録から設定を推測する（どちらも材料が無いうちは出さない） */}
      {showSettingSection && (
        <section
          aria-label="設定推測"
          className="mt-4 rounded-lg border border-gray-300 bg-gray-50 p-2"
        >
          <h3 className="mb-1 text-sm font-bold">設定推測</h3>
          <div aria-label="テーブルから" className="mt-1">
            <h4 className="text-xs font-bold">テーブルから</h4>
            {questState.predictions.length < 2 ? (
              // テーブル移行が 1 回もないと設定差が出ないので、案内だけ出す
              <p className="text-xs text-gray-600">本前兆2回目から設定の割合を表示します。</p>
            ) : (
              <SettingRateList rates={settingRates} />
            )}
          </div>
          <div aria-label="モードから" className="mt-2">
            <h4 className="text-xs font-bold">モードから</h4>
            {hasRates(modeSettingRates) ? (
              <SettingRateList rates={modeSettingRates} />
            ) : (
              <p className="text-xs text-gray-600">
                100pt の次のクエストから設定の割合を表示します。
              </p>
            )}
          </div>
          {hasRates(combinedSettingRates) && (
            <div aria-label="合算" className="mt-2">
              <h4 className="text-xs font-bold">合算</h4>
              <SettingRateList rates={combinedSettingRates} />
              {/* 設定1〜6 の丸める前の値を、低設定・高設定にまとめて出す */}
              <dl className="mt-1 grid grid-cols-2 gap-1 text-center text-xs">
                <div>
                  <dt className="text-gray-600">低設定（1〜3）</dt>
                  <dd className="font-bold tabular-nums">{settingGroupRates.low.toFixed(1)}%</dd>
                </div>
                <div>
                  <dt className="text-gray-600">高設定（4〜6）</dt>
                  <dd className="font-bold tabular-nums">{settingGroupRates.high.toFixed(1)}%</dd>
                </div>
              </dl>
              {/* 低設定と高設定の比（小さいほうを 1 とする） */}
              <p className="mt-1 text-center text-xs font-bold tabular-nums">
                {`低:高 = ${formatSettingGroupRatio(settingGroupRates)}`}
              </p>
            </div>
          )}
        </section>
      )}
    </section>
  );
};
