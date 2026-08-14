# こころのきろく（Stress Care App）

日々のストレス度を5段階で記録・可視化するローカル完結型のセルフケアアプリです。
サーバー・DB・ユーザー認証は不要で、すべてのデータは端末内の AsyncStorage に保存されます。

## セットアップ

```bash
npm install
npx expo start --android
```

Android実機/エミュレータで Expo Go を使うか、`npx expo run:android` でネイティブビルドしてください。

## 構成

```
App.tsx                      # エントリーポイント
src/
  types/index.ts              # StressRecord 型定義
  theme/index.ts               # 配色・5段階レベル定義
  utils/storage.ts             # AsyncStorage CRUD (getAllRecords / upsertRecord / deleteRecord)
  hooks/useRecords.ts          # 記録データの状態管理フック
  components/
    LevelSelector.tsx          # 5段階のレベル選択ボタン
    StressBarChart.tsx         # SVGベースの推移バーチャート
    LevelDistribution.tsx      # レベル別の内訳バー
  screens/
    RecordScreen.tsx           # 「記録する」タブ：今日のレベル入力＋メモ
    HistoryScreen.tsx          # 「一覧」タブ：過去の記録リスト（削除可）
    StatsScreen.tsx            # 「ふりかえり」タブ：7日/30日の推移・平均・内訳
  navigation/index.tsx          # ボトムタブナビゲーション
```

## 主な機能

- 5段階（🌿☁️🌧️⚡💥）でのストレス度記録＋一言メモ（同日再記録は上書き）
- 記録一覧の閲覧・削除
- 直近7日／30日の推移グラフ、平均値、レベル別内訳の可視化
- すべてローカル保存（オフラインで完結、サーバー通信なし）

## 今後の拡張候補

- カレンダービュー
- 記録のCSVエクスポート
- リマインダー通知（expo-notifications）
- レベルごとのセルフケア提案（呼吸法・ストレッチなど）
