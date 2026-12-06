import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { QuestTable } from "./QuestTable";

// テーブル名（progress の aria-label）から、横に表示されている「xx.x%」を読む
const rateText = (name: string) =>
  screen.getByRole("progressbar", { name }).parentElement?.textContent;

// 4テーブルの「xx.x%」表示をまとめて読む
const rates = () => ({
  tableA: rateText("テーブルA"),
  tableB: rateText("テーブルB"),
  heavenPrep: rateText("天国準備"),
  heaven: rateText("天国"),
});

// 確定した n 回目のテーブル予想から、4テーブルの「xx.x%」表示をまとめて読む
const predictionRates = (n: number) => {
  const item = screen.getByRole("listitem", { name: `${n}回目のテーブル予想` });
  const read = (label: string) => within(item).getByText(label).nextElementSibling?.textContent;
  return {
    tableA: read("テーブルA"),
    tableB: read("テーブルB"),
    heavenPrep: read("天国準備"),
    heaven: read("天国"),
  };
};

// 規定ポイント 200pt を選んだ状態から操作を始める（100pt 以外なので、モードからの割合は出ない）
const setupWith200pt = async () => {
  const u = userEvent.setup();
  await u.click(screen.getByRole("radio", { name: "200pt" }));
  return u;
};

const POINT_LABELS = ["100pt", "200pt", "300pt", "400pt", "500pt", "600pt"];
const OMEN_BUTTONS = ["本前兆", "フェイク前兆", "書き換え"];

// 設定推測欄の中の「テーブルから」「モードから」「合算」の部分
type SettingPart = "テーブルから" | "モードから" | "合算";
const settingPart = (name: SettingPart) =>
  within(screen.getByLabelText("設定推測")).getByLabelText(name);
const querySettingPart = (name: SettingPart) =>
  within(screen.getByLabelText("設定推測")).queryByLabelText(name);

// 部分の中の「設定1」〜「設定6」の値（次の要素の文字）をまとめて読む
const settingValues = (part: HTMLElement) => {
  const read = (label: string) => within(part).getByText(label).nextElementSibling?.textContent;
  return {
    s1: read("設定1"),
    s2: read("設定2"),
    s3: read("設定3"),
    s4: read("設定4"),
    s5: read("設定5"),
    s6: read("設定6"),
  };
};

describe("QuestTable", () => {
  it("タイトルがクエストテーブル", () => {
    render(<QuestTable />);
    expect(screen.getByText("クエストテーブル")).toBeInTheDocument();
  });

  it("初期画面のフィールドは大社跡", () => {
    render(<QuestTable />);
    expect(screen.getByRole("radio", { name: "大社跡" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "寒冷群島" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "溶岩洞" })).not.toBeChecked();
  });

  it("初期画面はクエスト0回目で、割合はすべて 0.0%", () => {
    render(<QuestTable />);
    expect(screen.getByText("クエスト0回目")).toBeInTheDocument();
    expect(rates()).toEqual({ tableA: "0.0%", tableB: "0.0%", heavenPrep: "0.0%", heaven: "0.0%" });
  });

  it("フィールドを選ぶとそのフィールドだけが選択状態になる", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    const field = screen.getByRole("radio", { name: "寒冷群島" });
    await user.click(field);
    expect(field).toBeChecked();
    expect(screen.getByRole("radio", { name: "大社跡" })).not.toBeChecked();
  });

  describe("規定ポイント", () => {
    it("最初はどれも選ばれておらず、前兆ボタン3つは disabled。100pt を選ぶと押せるようになる", async () => {
      render(<QuestTable />);
      const checked = () =>
        POINT_LABELS.map(
          (name) => (screen.getByRole("radio", { name }) as HTMLInputElement).checked,
        );
      const disabled = () =>
        OMEN_BUTTONS.map(
          (name) => (screen.getByRole("button", { name }) as HTMLButtonElement).disabled,
        );
      expect(checked()).toEqual([false, false, false, false, false, false]);
      expect(disabled()).toEqual([true, true, true]);

      const user = userEvent.setup();
      await user.click(screen.getByRole("radio", { name: "100pt" }));
      expect(checked()).toEqual([true, false, false, false, false, false]);
      expect(disabled()).toEqual([false, false, false]);
    });
  });

  it("フェイク前兆を押すとクエスト1回目になる", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    expect(screen.getByText("クエスト1回目")).toBeInTheDocument();
  });

  it("大社跡・フェイク前兆の1回目は、フェイク前兆の選択率で割合が出る", async () => {
    // A・B・天国準備とも（100 − 0.4）を掛けるので比は変わらない
    // A 89.7 / B 79.7 / 天国準備 67.1 / 天国 0（フェイク前兆なし） 合計 236.5
    render(<QuestTable />);
    const user = await setupWith200pt();
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    expect(rates()).toEqual({
      tableA: "37.9%",
      tableB: "33.7%",
      heavenPrep: "28.4%",
      heaven: "0.0%",
    });
  });

  it("大社跡・本前兆の1回目は、成功期待度の差でほぼ天国になる", async () => {
    // 選択率は4テーブルとも 58.9。成功期待度が A・B・天国準備 0.4 / 天国 100
    render(<QuestTable />);
    const user = await setupWith200pt();
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    expect(predictionRates(1)).toEqual({
      tableA: "0.4%",
      tableB: "0.4%",
      heavenPrep: "0.4%",
      heaven: "98.8%",
    });
  });

  it("本前兆で確定すると、進行中の予想はクエスト0回目・すべて 0.0% に戻る", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    expect(screen.getByText("クエスト0回目")).toBeInTheDocument();
    expect(rates()).toEqual({
      tableA: "0.0%",
      tableB: "0.0%",
      heavenPrep: "0.0%",
      heaven: "0.0%",
    });
  });

  it("確定した予想は、1回目と2回目の（期待度 × 選択率）を掛け合わせた割合になる", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    // 1回目 大社跡・フェイク前兆 → 2回目 寒冷群島・本前兆
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
    await user.click(screen.getByRole("button", { name: "本前兆" }));

    // A 99.6×89.7 × 30.1×66.7 / B 99.6×79.7 × 9.8×25.5 / 天国準備 99.6×67.1 × 25.0×66.7 / 天国 0
    expect(predictionRates(1)).toEqual({
      tableA: "57.7%",
      tableB: "6.4%",
      heavenPrep: "35.9%",
      heaven: "0.0%",
    });
  });

  it("前兆を押した後にフィールドを変えても、記録済みの割合は変わらない", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
    // 1回目 大社跡・フェイク前兆 のまま
    expect(rates()).toEqual({
      tableA: "37.9%",
      tableB: "33.7%",
      heavenPrep: "28.4%",
      heaven: "0.0%",
    });
  });

  it("フェイク前兆は6回目で止まる（7回目にフェイク前兆はない）", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    const fake = screen.getByRole("button", { name: "フェイク前兆" });
    for (let i = 0; i < 8; i++) {
      await user.click(fake);
    }
    expect(screen.getByText("クエスト6回目")).toBeInTheDocument();
    // 大社跡・フェイク前兆を6回
    // 各回（100 − 成功期待度）× フェイク前兆の選択率 を6回分掛ける。天国は 0
    // A 99.6×89.7 × 69.9×9.7 × 90.2×90 × 55.1×9.7 × 90.2×90 × 69.9×9.7
    // B 99.6×79.7 × 90.2×90 × 50×9.7 × 90.2×90 × 50×9.7 × 90.2×90
    // 天国準備 99.6×67.1 × 75×7.1 × 50×90 × 25×7.1 × 50×90 × 25×7.1
    expect(rates()).toEqual({
      tableA: "12.6%",
      tableB: "87.2%",
      heavenPrep: "0.2%",
      heaven: "0.0%",
    });
  });

  it("フェイク前兆6回のあと、7回目の本前兆で予想が確定する", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    const fake = screen.getByRole("button", { name: "フェイク前兆" });
    for (let i = 0; i < 6; i++) {
      await user.click(fake);
    }
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    // 上の6回分に、7回目 大社跡・本前兆 A 100×66.7 / B 100×25.5 / 天国準備 100×66.7 を掛ける
    expect(predictionRates(1)).toEqual({
      tableA: "27.4%",
      tableB: "72.2%",
      heavenPrep: "0.4%",
      heaven: "0.0%",
    });
    expect(screen.getByText("クエスト0回目")).toBeInTheDocument();
  });

  it("確定した予想には、一番可能性が高いテーブル名が書かれる", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    // 1回目 大社跡・フェイク前兆 → 2回目 寒冷群島・本前兆 で確定（A 47.9% が最大）
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    const item = screen.getByRole("listitem", { name: "1回目のテーブル予想" });
    expect(item).toHaveTextContent("テーブルAと予想。");
  });

  it("1回目に本前兆で確定すると「天国と予想。」と書かれる", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    const item = screen.getByRole("listitem", { name: "1回目のテーブル予想" });
    expect(item).toHaveTextContent("天国と予想。");
  });

  it("フェイク前兆2回→本前兆で確定すると「クエスト3回目で本前兆」、続けて本前兆で2件目は「クエスト1回目で本前兆」", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    const first = screen.getByRole("listitem", { name: "1回目のテーブル予想" });
    expect(within(first).getByText("クエスト3回目で本前兆")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "本前兆" }));
    const second = screen.getByRole("listitem", { name: "2回目のテーブル予想" });
    expect(within(second).getByText("クエスト1回目で本前兆")).toBeInTheDocument();
    expect(within(second).queryByText("クエスト3回目で本前兆")).not.toBeInTheDocument();
    expect(second).toHaveTextContent("天国と予想。");
    expect(predictionRates(2)).toEqual({
      tableA: "0.4%",
      tableB: "0.4%",
      heavenPrep: "0.4%",
      heaven: "98.8%",
    });
  });

  it("フェイク前兆を8回押しても、本前兆で確定すると「クエスト7回目で本前兆」になり割合は6回分＋本前兆", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    const fake = screen.getByRole("button", { name: "フェイク前兆" });
    for (let i = 0; i < 8; i++) {
      await user.click(fake);
    }
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    expect(screen.getByRole("radio", { name: "大社跡" })).toBeChecked();
    const first = screen.getByRole("listitem", { name: "1回目のテーブル予想" });
    expect(within(first).getByText("クエスト7回目で本前兆")).toBeInTheDocument();
    expect(predictionRates(1)).toEqual({
      tableA: "27.4%",
      tableB: "72.2%",
      heavenPrep: "0.4%",
      heaven: "0.0%",
    });
  });

  it("確定した予想が1個のときは、設定推測に見出しと「テーブルから」の案内文を出し、割合は出さない", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    // 大社跡・フェイク前兆 → 寒冷群島・本前兆
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    const section = screen.getByLabelText("設定推測");
    expect(section.tagName).toBe("SECTION");
    expect(within(section).getByText("設定推測")).toBeInTheDocument();
    expect(settingPart("テーブルから").textContent).toContain(
      "本前兆2回目から設定の割合を表示します。",
    );
    for (let i = 1; i <= 6; i++) {
      expect(within(section).queryByText(`設定${i}`)).not.toBeInTheDocument();
    }
    expect(section).not.toHaveTextContent("%");
    expect(querySettingPart("合算")).toBeNull();
  });

  it("確定した予想が2個になると、「テーブルから」に設定1〜設定6の割合を出し、案内文は消える", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    // 大社跡・フェイク前兆 → 寒冷群島・本前兆 を2セット
    for (let i = 0; i < 2; i++) {
      await user.click(screen.getByRole("radio", { name: "大社跡" }));
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(screen.getByRole("button", { name: "本前兆" }));
    }
    const section = screen.getByLabelText("設定推測");
    expect(section.tagName).toBe("SECTION");
    expect(within(section).getByText("設定推測")).toBeInTheDocument();
    const table = settingPart("テーブルから");
    // dt（設定n）の次の dd を読み、ラベルと値の対応を確かめる
    const read = (label: string) => {
      const dt = within(table).getByText(label);
      expect(dt.tagName).toBe("DT");
      const dd = dt.nextElementSibling;
      expect(dd?.tagName).toBe("DD");
      return dd?.textContent;
    };
    expect({
      s1: read("設定1"),
      s2: read("設定2"),
      s3: read("設定3"),
      s4: read("設定4"),
      s5: read("設定5"),
      s6: read("設定6"),
    }).toEqual({
      s1: "21.5%",
      s2: "21.0%",
      s3: "20.5%",
      s4: "14.6%",
      s5: "11.8%",
      s6: "10.7%",
    });
    expect(screen.queryByText("本前兆2回目から設定の割合を表示します。")).not.toBeInTheDocument();
  });

  it("確定した予想が2個のとき、「合算」の設定1〜6の下に低設定（1〜3）・高設定（4〜6）の割合を丸める前の合計で出す", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    // 大社跡・フェイク前兆 → 寒冷群島・本前兆 を2セット（A → A）
    for (let i = 0; i < 2; i++) {
      await user.click(screen.getByRole("radio", { name: "大社跡" }));
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(screen.getByRole("button", { name: "本前兆" }));
    }
    // 200pt で記録しているのでモードからは出ず、合算 = テーブルから
    const combined = settingPart("合算");
    const read = (label: string) =>
      within(combined).getByText(label).nextElementSibling?.textContent;
    // 表示済みの 21.5 + 21.0 + 20.5 = 63.0 ではなく、丸める前の合計 62.903… → 62.9%
    expect({
      low: read("低設定（1〜3）"),
      high: read("高設定（4〜6）"),
    }).toEqual({
      low: "62.9%",
      high: "37.1%",
    });
    expect(read("設定1")).toBe("21.5%");
    expect(read("設定6")).toBe("10.7%");
    // 設定6 より後ろ（下）に、低設定 → 高設定 の順で出る
    const s6 = within(combined).getByText("設定6");
    const low = within(combined).getByText("低設定（1〜3）");
    const high = within(combined).getByText("高設定（4〜6）");
    expect(s6.compareDocumentPosition(low) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(low.compareDocumentPosition(high) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("確定した予想が2個のとき、「合算」の高設定（4〜6）の下に「低:高 = 1.70 : 1」の1行を出す", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    // 大社跡・フェイク前兆 → 寒冷群島・本前兆 を2セット（A → A）
    for (let i = 0; i < 2; i++) {
      await user.click(screen.getByRole("radio", { name: "大社跡" }));
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(screen.getByRole("button", { name: "本前兆" }));
    }
    const combined = settingPart("合算");
    const ratio = within(combined).getByText(/^低:高 = /);
    // 146.5 / 86.4 = 1.6956… → 1.70
    expect(ratio.textContent).toBe("低:高 = 1.70 : 1");
    // 高設定（4〜6）の値より後ろ（下）に出る
    const highValue = within(combined).getByText("高設定（4〜6）").nextElementSibling;
    expect(
      highValue?.compareDocumentPosition(ratio)! & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("確定した予想が1個のときは、低設定（1〜3）・高設定（4〜6）を出さない", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    // 大社跡・フェイク前兆 → 寒冷群島・本前兆
    await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
    await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
    await user.click(screen.getByRole("button", { name: "本前兆" }));
    const section = screen.getByLabelText("設定推測");
    expect(within(section).queryByText("低設定（1〜3）")).toBeNull();
    expect(within(section).queryByText("高設定（4〜6）")).toBeNull();
    expect(within(section).queryByText(/^低:高/)).toBeNull();
  });

  it("確定した予想が0個（初期表示）のときは、設定推測を出さない", () => {
    render(<QuestTable />);
    expect(screen.queryByLabelText("設定推測")).toBeNull();
  });

  it("設定推測は、確定したテーブル予想を含まず、それらより後ろに出る", async () => {
    render(<QuestTable />);
    const user = await setupWith200pt();
    // 大社跡・フェイク前兆 → 寒冷群島・本前兆 を2セット
    for (let i = 0; i < 2; i++) {
      await user.click(screen.getByRole("radio", { name: "大社跡" }));
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(screen.getByRole("button", { name: "本前兆" }));
    }
    const section = screen.getByLabelText("設定推測");
    for (const n of [1, 2]) {
      const item = screen.getByRole("listitem", { name: `${n}回目のテーブル予想` });
      expect(section.contains(item)).toBe(false);
      expect(item.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  describe("設定推測（モードから・合算）", () => {
    const MODE_GUIDE = "100pt の次のクエストから設定の割合を表示します。";
    const clickPoint = (u: ReturnType<typeof userEvent.setup>, name: string) =>
      u.click(screen.getByRole("radio", { name }));
    const clickOmen = (u: ReturnType<typeof userEvent.setup>, name: string) =>
      u.click(screen.getByRole("button", { name }));
    // 「モードから」に割合が出ていない（案内文だけ）ことを確かめる
    const expectModeGuideOnly = () => {
      const mode = settingPart("モードから");
      expect(mode.textContent).toContain(MODE_GUIDE);
      expect(mode).not.toHaveTextContent("%");
      for (let i = 1; i <= 6; i++) {
        expect(within(mode).queryByText(`設定${i}`)).toBeNull();
      }
    };

    it("100pt でフェイク前兆を2回（100pt → 100pt）押すと、テーブル予想0個でも設定推測が出て、「モードから」と「合算」が D→D の割合になる", async () => {
      // D→D 率 12.5 / 15.6 / 18.7 / 25.0 / 28.1 / 28.9 を合計 128.8 で割り振る
      // → 9.705 / 12.112 / 14.519 / 19.410 / 21.817 / 22.438
      render(<QuestTable />);
      const user = userEvent.setup();
      await clickPoint(user, "100pt");
      await clickOmen(user, "フェイク前兆");
      await clickOmen(user, "フェイク前兆");
      expect(screen.queryByRole("listitem", { name: "1回目のテーブル予想" })).toBeNull();
      const section = screen.getByLabelText("設定推測");
      expect(section.tagName).toBe("SECTION");
      const expected = {
        s1: "9.7%",
        s2: "12.1%",
        s3: "14.5%",
        s4: "19.4%",
        s5: "21.8%",
        s6: "22.4%",
      };
      const mode = settingPart("モードから");
      expect(settingValues(mode)).toEqual(expected);
      expect(mode.textContent).not.toContain(MODE_GUIDE);
      // テーブルからは割合なしなので、合算 = モードから そのまま
      const combined = settingPart("合算");
      expect(settingValues(combined)).toEqual(expected);
      // 低 9.705+12.112+14.519 = 36.335… / 高 63.664… / 63.664 ÷ 36.335 = 1.752… → 1 : 1.75
      const read = (label: string) =>
        within(combined).getByText(label).nextElementSibling?.textContent;
      expect(read("低設定（1〜3）")).toBe("36.3%");
      expect(read("高設定（4〜6）")).toBe("63.7%");
      expect(within(combined).getByText(/^低:高 = /).textContent).toBe("低:高 = 1 : 1.75");
      // 低設定・高設定・低:高 は合算の中だけ
      expect(within(mode).queryByText("低設定（1〜3）")).toBeNull();
      expect(within(mode).queryByText("高設定（4〜6）")).toBeNull();
      expect(within(mode).queryByText(/^低:高/)).toBeNull();
    });

    it("100pt でフェイク前兆 → 200pt でフェイク前兆（100pt → 100pt 以外）だと、「モードから」は D→D 以外の割合になる", async () => {
      // D→D 以外 87.5 / 84.4 / 81.3 / 75.0 / 71.9 / 71.1 を合計 471.2 で割り振る
      // → 18.570 / 17.912 / 17.254 / 15.917 / 15.259 / 15.089
      render(<QuestTable />);
      const user = userEvent.setup();
      await clickPoint(user, "100pt");
      await clickOmen(user, "フェイク前兆");
      await clickPoint(user, "200pt");
      await clickOmen(user, "フェイク前兆");
      const expected = {
        s1: "18.6%",
        s2: "17.9%",
        s3: "17.3%",
        s4: "15.9%",
        s5: "15.3%",
        s6: "15.1%",
      };
      expect(settingValues(settingPart("モードから"))).toEqual(expected);
      expect(settingValues(settingPart("合算"))).toEqual(expected);
    });

    it("100pt → 100pt → 200pt と記録すると、組2つ（D→D と D→D 以外）を掛け合わせた割合になる", async () => {
      // 設定ごとに 率 ×（100 − 率）: 1093.75 / 1316.64 / 1520.31 / 1875 / 2020.39 / 2054.79
      // → 11.069 / 13.325 / 15.386 / 18.976 / 20.448 / 20.796
      render(<QuestTable />);
      const user = userEvent.setup();
      await clickPoint(user, "100pt");
      await clickOmen(user, "フェイク前兆");
      await clickOmen(user, "フェイク前兆");
      await clickPoint(user, "200pt");
      await clickOmen(user, "フェイク前兆");
      expect(settingValues(settingPart("モードから"))).toEqual({
        s1: "11.1%",
        s2: "13.3%",
        s3: "15.4%",
        s4: "19.0%",
        s5: "20.4%",
        s6: "20.8%",
      });
    });

    it("100pt の回が最後の記録で次の回がない（200pt → 100pt）ときは、「モードから」は案内文で割合を出さず、テーブルからも1個なので「合算」はない", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      // 200pt・大社跡・フェイク前兆 → 100pt・寒冷群島・本前兆（テーブル予想1個、記録 200, 100）
      await clickOmen(user, "フェイク前兆");
      await clickPoint(user, "100pt");
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await clickOmen(user, "本前兆");
      const section = screen.getByLabelText("設定推測");
      expectModeGuideOnly();
      expect(settingPart("テーブルから").textContent).toContain(
        "本前兆2回目から設定の割合を表示します。",
      );
      expect(section).not.toHaveTextContent("%");
      expect(querySettingPart("合算")).toBeNull();
    });

    it("200pt のまま記録しているときは、テーブルからに割合が出ていても「モードから」は案内文のまま", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      // 大社跡・フェイク前兆 → 寒冷群島・本前兆 を2セット（記録 200 ×4）
      for (let i = 0; i < 2; i++) {
        await user.click(screen.getByRole("radio", { name: "大社跡" }));
        await clickOmen(user, "フェイク前兆");
        await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
        await clickOmen(user, "本前兆");
      }
      expectModeGuideOnly();
      expect(settingValues(settingPart("テーブルから")).s1).toBe("21.5%");
      expect(settingValues(settingPart("合算")).s1).toBe("21.5%");
    });

    it("テーブルからとモードからの両方に割合が出るときは、「合算」が丸める前の値を設定ごとに掛け合わせて割り振った値になる", async () => {
      render(<QuestTable />);
      const user = userEvent.setup();
      await clickPoint(user, "100pt");
      // 100pt のまま 大社跡・フェイク前兆 → 寒冷群島・本前兆 を2セット（A → A、記録 100 ×4 で D→D が3組）
      for (let i = 0; i < 2; i++) {
        await user.click(screen.getByRole("radio", { name: "大社跡" }));
        await clickOmen(user, "フェイク前兆");
        await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
        await clickOmen(user, "本前兆");
      }
      // テーブルから: A→A 移行率 50.0 / 48.8 / 47.7 / 34.0 / 27.4 / 25.0 を割り振る
      // → 21.468 / 20.953 / 20.481 / 14.599 / 11.765 / 10.734
      expect(settingValues(settingPart("テーブルから"))).toEqual({
        s1: "21.5%",
        s2: "21.0%",
        s3: "20.5%",
        s4: "14.6%",
        s5: "11.8%",
        s6: "10.7%",
      });
      // モードから: D→D 率の3乗を割り振る → 2.631 / 5.114 / 8.808 / 21.047 / 29.887 / 32.513
      expect(settingValues(settingPart("モードから"))).toEqual({
        s1: "2.6%",
        s2: "5.1%",
        s3: "8.8%",
        s4: "21.0%",
        s5: "29.9%",
        s6: "32.5%",
      });
      // 合算: 上の2つを（丸める前の値で）掛け合わせて割り振る
      // → 4.178 / 7.926 / 13.344 / 22.727 / 26.009 / 25.816
      // （丸めた表示値どうしを掛けると設定5・6 が 26.0 / 25.7 になり、ずれる）
      const combined = settingPart("合算");
      expect(settingValues(combined)).toEqual({
        s1: "4.2%",
        s2: "7.9%",
        s3: "13.3%",
        s4: "22.7%",
        s5: "26.0%",
        s6: "25.8%",
      });
      // 低 25.448… / 高 74.551… / 74.551 ÷ 25.448 = 2.929… → 1 : 2.93
      const read = (label: string) =>
        within(combined).getByText(label).nextElementSibling?.textContent;
      expect(read("低設定（1〜3）")).toBe("25.4%");
      expect(read("高設定（4〜6）")).toBe("74.6%");
      expect(within(combined).getByText(/^低:高 = /).textContent).toBe("低:高 = 1 : 2.93");
    });

    it("「一つ前に戻す」で 100pt の組が消えると、「モードから」は案内文に戻り「合算」もなくなる", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      // 200pt・フェイク前兆 → 200pt・本前兆（テーブル予想1個、記録 200, 200）
      await clickOmen(user, "フェイク前兆");
      await clickOmen(user, "本前兆");
      // 100pt でフェイク前兆2回（記録 200, 200, 100, 100 → D→D 1組）
      await clickPoint(user, "100pt");
      await clickOmen(user, "フェイク前兆");
      await clickOmen(user, "フェイク前兆");
      expect(settingValues(settingPart("モードから")).s1).toBe("9.7%");
      expect(settingValues(settingPart("合算")).s1).toBe("9.7%");

      await user.click(screen.getByRole("button", { name: "一つ前に戻す" }));
      // 記録 200, 200, 100 → 組なし
      expectModeGuideOnly();
      expect(querySettingPart("合算")).toBeNull();
      // 規定ポイントの選択は 100pt のまま
      expect(screen.getByRole("radio", { name: "100pt" })).toBeChecked();
    });

    it("前兆ボタンを押しても選んだ規定ポイントは選ばれたまま", async () => {
      render(<QuestTable />);
      const user = userEvent.setup();
      await clickPoint(user, "300pt");
      await clickOmen(user, "フェイク前兆");
      await clickOmen(user, "本前兆");
      expect(screen.getByRole("radio", { name: "300pt" })).toBeChecked();
      for (const name of POINT_LABELS.filter((n) => n !== "300pt")) {
        expect(screen.getByRole("radio", { name })).not.toBeChecked();
      }
    });
  });

  describe("一つ前に戻す", () => {
    const undoButton = () => screen.getByRole("button", { name: "一つ前に戻す" });

    it("初期表示では「一つ前に戻す」ボタンが disabled", () => {
      render(<QuestTable />);
      expect(undoButton()).toBeDisabled();
    });

    it("前兆ボタンを押すと「一つ前に戻す」ボタンが押せるようになる", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      expect(undoButton()).toBeEnabled();
    });

    it("フェイク前兆1回→戻すと、クエスト0回目・割合すべて 0.0% に戻り、ボタンは disabled になる", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(undoButton());
      expect(screen.getByText("クエスト0回目")).toBeInTheDocument();
      expect(rates()).toEqual({
        tableA: "0.0%",
        tableB: "0.0%",
        heavenPrep: "0.0%",
        heaven: "0.0%",
      });
      expect(undoButton()).toBeDisabled();
    });

    it("フェイク前兆2回→戻す1回で、クエスト1回目・1回目の割合に戻る", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      const fake = screen.getByRole("button", { name: "フェイク前兆" });
      await user.click(fake);
      await user.click(fake);
      await user.click(undoButton());
      expect(screen.getByText("クエスト1回目")).toBeInTheDocument();
      expect(rates()).toEqual({
        tableA: "37.9%",
        tableB: "33.7%",
        heavenPrep: "28.4%",
        heaven: "0.0%",
      });
      expect(undoButton()).toBeEnabled();
    });

    it("フェイク前兆2回→戻す2回で、クエスト0回目に戻り、ボタンは disabled になる", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      const fake = screen.getByRole("button", { name: "フェイク前兆" });
      await user.click(fake);
      await user.click(fake);
      await user.click(undoButton());
      await user.click(undoButton());
      expect(screen.getByText("クエスト0回目")).toBeInTheDocument();
      expect(rates()).toEqual({
        tableA: "0.0%",
        tableB: "0.0%",
        heavenPrep: "0.0%",
        heaven: "0.0%",
      });
      expect(undoButton()).toBeDisabled();
    });

    it("本前兆で確定した後に戻すと、確定した予想が消え、進行中の予想は本前兆を押す前の履歴に戻る", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("button", { name: "本前兆" }));
      expect(screen.getByRole("listitem", { name: "1回目のテーブル予想" })).toBeInTheDocument();

      await user.click(undoButton());
      expect(
        screen.queryByRole("listitem", { name: "1回目のテーブル予想" }),
      ).not.toBeInTheDocument();
      expect(screen.getByText("クエスト1回目")).toBeInTheDocument();
      expect(rates()).toEqual({
        tableA: "37.9%",
        tableB: "33.7%",
        heavenPrep: "28.4%",
        heaven: "0.0%",
      });
      expect(undoButton()).toBeEnabled();
    });

    it("1回目に本前兆で確定→戻すと、予想が消え、クエスト0回目で設定推測も出なくなる", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      await user.click(screen.getByRole("button", { name: "本前兆" }));
      await user.click(undoButton());
      expect(
        screen.queryByRole("listitem", { name: "1回目のテーブル予想" }),
      ).not.toBeInTheDocument();
      expect(screen.getByText("クエスト0回目")).toBeInTheDocument();
      expect(rates()).toEqual({
        tableA: "0.0%",
        tableB: "0.0%",
        heavenPrep: "0.0%",
        heaven: "0.0%",
      });
      expect(screen.queryByLabelText("設定推測")).toBeNull();
      expect(undoButton()).toBeDisabled();
    });

    it("確定した予想が2個→戻すと1個になり、「テーブルから」は割合表示から案内文表示に戻る", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      // 大社跡・フェイク前兆 → 寒冷群島・本前兆 を2セット
      for (let i = 0; i < 2; i++) {
        await user.click(screen.getByRole("radio", { name: "大社跡" }));
        await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
        await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
        await user.click(screen.getByRole("button", { name: "本前兆" }));
      }
      await user.click(undoButton());

      expect(screen.getByRole("listitem", { name: "1回目のテーブル予想" })).toBeInTheDocument();
      expect(
        screen.queryByRole("listitem", { name: "2回目のテーブル予想" }),
      ).not.toBeInTheDocument();
      // 1回目の確定内容は変わらない
      expect(predictionRates(1)).toEqual({
        tableA: "57.7%",
        tableB: "6.4%",
        heavenPrep: "35.9%",
        heaven: "0.0%",
      });
      // 進行中は2セット目の 大社跡・フェイク前兆 1回分
      expect(screen.getByText("クエスト1回目")).toBeInTheDocument();
      expect(rates()).toEqual({
        tableA: "37.9%",
        tableB: "33.7%",
        heavenPrep: "28.4%",
        heaven: "0.0%",
      });
      const section = screen.getByLabelText("設定推測");
      expect(settingPart("テーブルから").textContent).toContain(
        "本前兆2回目から設定の割合を表示します。",
      );
      for (let i = 1; i <= 6; i++) {
        expect(within(section).queryByText(`設定${i}`)).not.toBeInTheDocument();
      }
      expect(section).not.toHaveTextContent("%");
    });

    it("フェイク前兆を7回押す（7回目は止まる）→戻す1回で、クエスト5回目になる", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      const fake = screen.getByRole("button", { name: "フェイク前兆" });
      for (let i = 0; i < 7; i++) {
        await user.click(fake);
      }
      expect(screen.getByText("クエスト6回目")).toBeInTheDocument();
      await user.click(undoButton());
      expect(screen.getByText("クエスト5回目")).toBeInTheDocument();
    });

    it("フェイク前兆を8回押す→戻す6回で、クエスト0回目に戻り、ボタンは disabled になる", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      const fake = screen.getByRole("button", { name: "フェイク前兆" });
      for (let i = 0; i < 8; i++) {
        await user.click(fake);
      }
      for (let i = 0; i < 6; i++) {
        await user.click(undoButton());
      }
      expect(screen.getByText("クエスト0回目")).toBeInTheDocument();
      expect(undoButton()).toBeDisabled();
    });

    it("フィールドや規定ポイントを選んだだけでは戻す対象にならず、ボタンは disabled のまま", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      expect(undoButton()).toBeDisabled();
    });

    it("戻しても、現在選んでいるフィールドは変わらない", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      // 大社跡でフェイク前兆 → 寒冷群島に変更 → 戻す
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(undoButton());
      expect(screen.getByRole("radio", { name: "寒冷群島" })).toBeChecked();
      expect(screen.getByRole("radio", { name: "大社跡" })).not.toBeChecked();
      expect(screen.getByText("クエスト0回目")).toBeInTheDocument();
    });

    it("フィールド変更をはさんでも、戻すのは前兆ボタンの操作1回ぶんだけ", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      // 大社跡・フェイク前兆 → 寒冷群島・フェイク前兆 → 溶岩洞に変更 → 戻す1回
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "溶岩洞" }));
      await user.click(undoButton());
      // 1回目 大社跡・フェイク前兆 の状態に戻る
      expect(screen.getByText("クエスト1回目")).toBeInTheDocument();
      expect(rates()).toEqual({
        tableA: "37.9%",
        tableB: "33.7%",
        heavenPrep: "28.4%",
        heaven: "0.0%",
      });
      expect(screen.getByRole("radio", { name: "溶岩洞" })).toBeChecked();
      expect(undoButton()).toBeEnabled();
    });
  });

  describe("書き換え", () => {
    it("前兆ボタンは「本前兆」「フェイク前兆」「書き換え」の3つで、この順に並ぶ", () => {
      render(<QuestTable />);
      const omenNames = screen
        .getAllByRole("button")
        .map((b) => b.textContent)
        .filter((name) => name === "本前兆" || name === "フェイク前兆" || name === "書き換え");
      expect(omenNames).toEqual(["本前兆", "フェイク前兆", "書き換え"]);
    });

    it("書き換えで確定した予想は「クエスト2回目で書き換え」になり、割合はフェイク前兆として計算した値になる", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      // 大社跡・フェイク前兆 → 寒冷群島・書き換え
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(screen.getByRole("button", { name: "書き換え" }));
      const first = screen.getByRole("listitem", { name: "1回目のテーブル予想" });
      expect(within(first).getByText(/^クエスト\d+回目で/).textContent).toBe(
        "クエスト2回目で書き換え",
      );
      // [大社跡 フェイク前兆, 寒冷群島 フェイク前兆] として計算した値
      // （本前兆で確定した場合の 57.7 / 6.4 / 35.9 / 0.0 とは異なる）
      expect(predictionRates(1)).toEqual({
        tableA: "51.9%",
        tableB: "6.4%",
        heavenPrep: "41.7%",
        heaven: "0.0%",
      });
    });

    it("書き換えで確定したあと「一つ前に戻す」と、予想が消え、書き換えを押す前の履歴に戻る", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("button", { name: "書き換え" }));
      await user.click(screen.getByRole("button", { name: "一つ前に戻す" }));
      expect(screen.queryByRole("listitem", { name: "1回目のテーブル予想" })).toBeNull();
      expect(screen.getByText(/^クエスト\d+回目$/).textContent).toBe("クエスト1回目");
      expect(rates()).toEqual({
        tableA: "37.9%",
        tableB: "33.7%",
        heavenPrep: "28.4%",
        heaven: "0.0%",
      });
    });

    it("書き換えで確定した予想も設定推測に入り、本前兆の予想と合わせて2個で「テーブルから」に設定1〜6の割合が出る", async () => {
      render(<QuestTable />);
      const user = await setupWith200pt();
      // 大社跡・フェイク前兆 → 寒冷群島・書き換え
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(screen.getByRole("button", { name: "書き換え" }));
      // 大社跡・フェイク前兆 → 寒冷群島・本前兆
      await user.click(screen.getByRole("radio", { name: "大社跡" }));
      await user.click(screen.getByRole("button", { name: "フェイク前兆" }));
      await user.click(screen.getByRole("radio", { name: "寒冷群島" }));
      await user.click(screen.getByRole("button", { name: "本前兆" }));
      // 1個目 {A 51.9, B 6.4, 天国準備 41.7} → 2個目 {A 57.7, B 6.4, 天国準備 35.9} はどちらもテーブルA（A → A）
      expect(settingValues(settingPart("テーブルから"))).toEqual({
        s1: "21.5%",
        s2: "21.0%",
        s3: "20.5%",
        s4: "14.6%",
        s5: "11.8%",
        s6: "10.7%",
      });
    });
  });
});
