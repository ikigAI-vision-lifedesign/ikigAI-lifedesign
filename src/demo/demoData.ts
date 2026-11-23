// ============================================================
// デモモード（案件C）
// ------------------------------------------------------------
// 目的：ゆかちゃんの回答データで「ページ遷移だけ」を通すデモ。
//   ・画像生成（GAS）は呼ばない
//   ・結果画面には固定のボード画像（ゆかちゃんの実際の生成ボード）を表示
//   ・ログイン（パスコード）はスキップ
// 起動：URL末尾に ?demo=1 を付ける（HashRouterなので #/?demo=1）
// 解除：#/?demo=0 を開く、または localStorage を消す
// ============================================================
import yukaBoard from "../assets/demo/yuka-board.webp";

export const DEMO_FLAG_KEY = "vb_demo";

const STORAGE_KEY = "visionBoardFormData";
const RESULT_IMAGE_KEY = "visionBoardGeneratedImageUrl";
const RESULT_DRIVE_URL_KEY = "visionBoardDrivePageUrl";
const RESULT_GEN_ID_KEY = "visionBoardResultGenId";
const GEN_ID_KEY = "vb_gen_id";

// 結果画面に表示するボード画像（ゆかちゃんの実際の生成ボードを同梱）
export const DEMO_IMAGE_URL = yukaBoard;

// 参考：元画像のDriveビューURL（ダウンロード系のフォールバック用）
export const DEMO_DRIVE_URL =
  "https://drive.google.com/file/d/1Sdk7b5yxCc83fDRLc4Lef7Zzy1hyA4ZJ/view";

// ------------------------------------------------------------
// ゆかちゃんの回答（ikigAI_records / vision_boards 2026-10-13「麻生 祐香」）
//   ・Step4（ライフデザイン）とStep4以降の多くは本人が未記入 → 空欄のまま（結果画面では「—」表示＝実データ通り）
//   ・★印：現行フォームで新設された必須項目で記録に無いため、ゆかちゃんの回答から補完したデモ値
//           （デモの「次へ」が無効化されないようにするため。必要なら差し替え可）
// ------------------------------------------------------------
export const DEMO_FORM_DATA: Record<string, string> = {
  // Step1：画風
  imageStyle: "水彩画風",

  // Step2：あなたについて
  fullName: "麻生　祐香",
  email: "demo@ikigai-vision.com", // デモ用ダミー（本人の実メールは公開バンドルに載せない）
  age: "27",
  gender: "女性",
  hairAppearance: "ボブ、イエベ春",
  favoriteColors: "エメラルドグリーン",
  charmPoints: "笑顔、かわいい",
  personality: "好奇心旺盛", // ★補完
  praisedFor: "笑顔", // ★補完
  favoriteFood: "パン", // ★補完
  mostWanted: "自由な時間", // ★補完
  mbti: "",

  // Step3：ビジョン
  selfExpression: "好奇心旺盛、サウナ、自然が好き",
  strengths: "笑顔",
  happyMoment: "パンを食べていた",
  idealVision: "妊娠中1人子どもがいる、事業も成長している",

  // Step4：ライフデザイン（本人未記入 → 空欄のまま）

  // Step5：ネクストアクション（記録は空欄 → デモ用に補完）
  nextAction: "サウナで整えて、やりたいことを1つ書き出す", // ★補完
};

export function isDemoMode(): boolean {
  try {
    return localStorage.getItem(DEMO_FLAG_KEY) === "1";
  } catch (e) {
    return false;
  }
}

// デモ開始：ゆかちゃんデータ・言語・結果画像などを localStorage に流し込む。
export function enableDemo(): void {
  try {
    localStorage.setItem(DEMO_FLAG_KEY, "1");
    localStorage.setItem("selectedLanguage", "ja");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_FORM_DATA));
    // ログイン（パスコード）をスキップするためのダミートークン
    localStorage.setItem("vb_token", "demo");
    // 結果画面用の画像をあらかじめ用意（ローディングで生成せずこれを使う）
    localStorage.setItem(RESULT_IMAGE_KEY, DEMO_IMAGE_URL);
    localStorage.setItem(RESULT_DRIVE_URL_KEY, DEMO_DRIVE_URL);
    // 生成ID系はクリア（毎回フローを最初から通せるように）
    localStorage.removeItem(GEN_ID_KEY);
    localStorage.removeItem(RESULT_GEN_ID_KEY);
  } catch (e) {
    /* noop */
  }
}

// デモ解除：フラグとダミートークンを消す（入力データは残してもOK）
export function disableDemo(): void {
  try {
    localStorage.removeItem(DEMO_FLAG_KEY);
    localStorage.removeItem("vb_token");
  } catch (e) {
    /* noop */
  }
}
