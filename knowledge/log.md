# Bundle history

## 2026-12-06

- **Update**: [設定推測（カムラポイントモードから）](mhrise/mode-setting-estimation.md) に「画面」と「実装」を追加。規定ポイントのラジオと、設定推測欄の「テーブルから／モードから／合算」の3分割を書いた。実装・テスト済みになったので `status: draft` を外した。

## 2026-11-28

- **Addition**: [カムラポイントモード](mhrise/point-modes.md) を追加。なな徹のカムラポイント解析ページ（更新日 2026/03/25）から、規定ポイント振り分けとモード移行率を書き起こした。目視の突き合わせがまだなので `status: draft`。
- **Addition**: [設定推測（カムラポイントモードから）](mhrise/mode-setting-estimation.md) を追加。100pt をモードD確定とみなし、D → D かどうかで設定を推測する設計（ユーザーと決めた。未実装なので draft）。
- **Update**: [テーブル推測](mhrise/table-estimation.md) に前兆「書き換え」を追記。計算はフェイク前兆、状態の変化は本前兆と同じ。7回目には起こらない。仕様はユーザーから聞いたもの（出典ページに記載なし）。「今後の候補」の設定推測は実装済みと注記した。
- **Update**: [設定推測（テーブル移行から）](mhrise/setting-estimation.md) の「画面」と「実装」に、低設定（1〜3）・高設定（4〜6）の合計表示と `calcSettingGroupRates` を追記（ユーザーの依頼）。丸める前の値を足す。
- **Update**: [設定推測（テーブル移行から）](mhrise/setting-estimation.md) に、低設定と高設定の比（`低:高 = 1.70 : 1` の形）と `formatSettingGroupRatio` を追記（ユーザーが表示の形を選んだ）。

## 2026-11-26

- **Update**: [テーブル推測](mhrise/table-estimation.md) の「画面」に「一つ前に戻す」ボタンを追記。前兆ボタンの操作を1回ずつ取り消せる（本前兆での確定も取り消せる）。

## 2026-11-25

- **Update**: [設定推測（テーブル移行から）](mhrise/setting-estimation.md) の計算方法を変更。予想の割合を混ぜると設定の差が薄まるため、各予想はいちばん割合が高いテーブルに決まったものとして、その並びの移行率を掛け合わせる方式にした（ユーザーの判断）。例と注意点も書き直した。
- **Update**: [設定推測（テーブル移行から）](mhrise/setting-estimation.md) に「画面」の節を追加。クエストテーブル画面のテーブル予想一覧の下に、設定1〜6の割合を出すようにした。
- **Update**: [設定推測（テーブル移行から）](mhrise/setting-estimation.md) に実装（`calcSettingRates`）とテストの内容を追記。計算が実装・テスト済みになったので `status: draft` を外した（画面への表示はまだ）。
- **Addition**: [設定推測（テーブル移行から）](mhrise/setting-estimation.md) を追加。本前兆ごとのテーブル予想を並べ、移行率から設定の割合を出す設計（未実装なので draft）。[テーブル移行率](mhrise/table-transitions.md) の「アプリでの使い道」をこの記事へのリンクに置き換えた。
- **Addition**: [テーブル移行率](mhrise/table-transitions.md) を追加。なな徹の解析ページ（更新日 2026/03/25）から、滞在テーブル別・設定別の移行率と移行のルールを書き起こした。表の列は見出しの順に組み立て直したもので、出典との目視の突き合わせがまだなので `status: draft`。
- **Update**: [テーブル推測](mhrise/table-estimation.md) をコミット 7d66ef6 に合わせて更新。実装がコミットされたので `status: draft` を外し、出典の表記を直した。画面（前兆ボタンでの記録と、確定した予想の一覧）の節と、その出典の `QuestTable.tsx` を追加した。
- **Creation**: OKF v0.3 バンドルを作成。[プロジェクトの時系列](references/project-timeline.md)、[TDD とサブエージェント](decisions/tdd-with-subagents.md)、[機種ごとのフォルダ](decisions/machine-folders.md)、[編集ガード](policies/edit-guards.md)、[TDD の手順](playbooks/tdd-workflow.md)、[カバネリ概要](kabaneri/overview.md)、[クエストテーブル](mhrise/quest-tables.md)、[テーブル推測](mhrise/table-estimation.md) を、git log・CLAUDE.md・`.claude/`・`docs/mhrise-todo.md`・ソースコードから起こした。
