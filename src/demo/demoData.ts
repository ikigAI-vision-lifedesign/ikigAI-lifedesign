// ============================================================
// デモモード（案件C）
// ------------------------------------------------------------
// 目的：実回答データで「ページ遷移だけ」を通すデモ。
//   ・画像生成（GAS）は呼ばない
//   ・結果画面には固定のボード画像（その人の実際の生成ボード）を表示
//   ・ログイン（パスコード）はスキップ
//
// 2パターン用意：
//   #/?demo=vision … ビジョン重視（Step3しっかり・ライフデザインは空欄）／ゆかちゃん
//   #/?demo=life   … ライフデザイン重視（Step4までしっかり）／新井さん
//   #/?demo=1      … vision の別名（後方互換）
//   #/?demo=0      … デモ解除
// ============================================================
import yukaBoard from "../assets/demo/yuka-board.webp";
import yukaLifeBoard from "../assets/demo/yuka-life-board.webp";

export const DEMO_FLAG_KEY = "vb_demo";
// タブ単位のデモ所有マーカー（sessionStorage）。タブを閉じると消える。
// これが無いのに localStorage にデモ痕跡が残っている＝「過去の残骸」なので本番に戻す。
const SESSION_FLAG_KEY = "vb_demo_session";

const STORAGE_KEY = "visionBoardFormData";
const RESULT_IMAGE_KEY = "visionBoardGeneratedImageUrl";
const RESULT_DRIVE_URL_KEY = "visionBoardDrivePageUrl";
const RESULT_GEN_ID_KEY = "visionBoardResultGenId";
const GEN_ID_KEY = "vb_gen_id";

export type DemoKey = "vision" | "life";

type DemoDataset = {
  form: Record<string, string>;
  image: string;
  driveUrl: string;
};

// ------------------------------------------------------------
// ① ビジョン重視（ikigAI_records 2026-10-13「麻生 祐香」＝ゆかちゃん）
//   ・Step3（ビジョン）しっかり／Step4（ライフデザイン）は本人未記入＝空欄のまま
//   ・★印：現行フォームで新設された必須項目で記録に無いため回答から補完したデモ値
// ------------------------------------------------------------
const VISION_FORM: Record<string, string> = {
  imageStyle: "水彩画風",
  fullName: "麻生　祐香",
  email: "demo@ikigai-vision.com", // デモ用ダミー（本人の実メールは載せない）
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
  selfExpression: "好奇心旺盛、サウナ、自然が好き",
  strengths: "笑顔",
  happyMoment: "パンを食べていた",
  idealVision: "妊娠中1人子どもがいる、事業も成長している",
  // Step4（ライフデザイン）は本人未記入 → 空欄のまま
  nextAction: "サウナで整えて、やりたいことを1つ書き出す", // ★補完（記録は空欄）
};

// ------------------------------------------------------------
// ② ライフデザイン重視（ikigAI_records 2026-10-15「麻生 祐香」＝ゆかちゃん・別エントリ）
//   ・同じゆかちゃんが Step4（ライフデザイン）まで全項目回答した回。ビジョンも記入済み。
//   ・★印：現行フォームで新設された必須項目で記録に無いため回答から補完したデモ値
//   ・現行フォームで追加された一部項目（結婚の日常/価値観/役割分担/未来・介護3項目）は
//     旧記録に無いため空欄＝結果画面では「—」表示
// ------------------------------------------------------------
const LIFE_FORM: Record<string, string> = {
  imageStyle: "水彩画風",
  fullName: "麻生　祐香",
  email: "demo@ikigai-vision.com", // デモ用ダミー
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
  selfExpression: "好奇心旺盛、サウナ、自然が好き",
  strengths: "笑顔、くしゃっと笑う",
  happyMoment: "穏やかに友達と過ごせたこと、心地いい人と話せること",
  idealVision: "妊娠中1人子どもがいる、事業も成長して安定いる",
  // Step4：ライフデザイン（しっかり回答）
  learnWant: "HCI",
  learnReason: "事業活用",
  learnWhenWhere: "世界の大学、研究論文",
  workStyle: "海外で飛び回っている",
  workValues: "やりがいを持てるか、強みを活かせるか",
  workIdealIncomePlace: "フルリモート、海外、落ち着いた家",
  residencePlace: "横浜",
  residenceEnvironment: "広々とした自然を感じられる家、利便性もいい",
  marriageIdealRelation: "仲良し支え合い、笑顔",
  marriageThoughts: "結婚している",
  childThoughts: "子供が2人欲しい",
  childValues: "個性、のびのび",
  oldAgeIdeal: "夫婦で世界一周したい、早めに再度ファイヤーし、夫婦の時間を増やしたい",
  oldAgePreparation: "貯蓄、健康、投資",
  nextAction: "体調を整えること、チャンスを信頼にすること",
};

const DEMOS: Record<DemoKey, DemoDataset> = {
  vision: {
    form: VISION_FORM,
    image: yukaBoard,
    driveUrl: "https://drive.google.com/file/d/1Sdk7b5yxCc83fDRLc4Lef7Zzy1hyA4ZJ/view",
  },
  life: {
    form: LIFE_FORM,
    image: yukaLifeBoard,
    driveUrl: "https://drive.google.com/file/d/1-BS3Bs9WeTgytPe86Oa35PhABMRyDrKY/view",
  },
};

// 現在のデモ種別（なければ null）。後方互換で "1" は vision 扱い。
export function currentDemoKey(): DemoKey | null {
  try {
    const flag = localStorage.getItem(DEMO_FLAG_KEY);
    if (flag === "vision" || flag === "1") return "vision";
    if (flag === "life") return "life";
    return null;
  } catch (e) {
    return null;
  }
}

export function isDemoMode(): boolean {
  return currentDemoKey() !== null;
}

// 現在のデモの結果画像・Drive URL（ローディングで使う）
export function currentDemoResult(): { image: string; driveUrl: string } | null {
  const key = currentDemoKey();
  if (!key) return null;
  return { image: DEMOS[key].image, driveUrl: DEMOS[key].driveUrl };
}

// デモ開始：指定パターンのデータ・言語・結果画像などを localStorage に流し込む。
export function enableDemo(key: DemoKey = "vision"): void {
  try {
    const d = DEMOS[key];
    localStorage.setItem(DEMO_FLAG_KEY, key);
    // このタブがデモ主であることを記録（本番URLへ戻ったとき残骸と区別するため）
    try { sessionStorage.setItem(SESSION_FLAG_KEY, key); } catch (e) { /* noop */ }
    localStorage.setItem("selectedLanguage", "ja");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d.form));
    // ログイン（パスコード）をスキップするためのダミートークン
    localStorage.setItem("vb_token", "demo");
    // 結果画面用の画像をあらかじめ用意（ローディングで生成せずこれを使う）
    localStorage.setItem(RESULT_IMAGE_KEY, d.image);
    localStorage.setItem(RESULT_DRIVE_URL_KEY, d.driveUrl);
    // 生成ID系はクリア（毎回フローを最初から通せるように）
    localStorage.removeItem(GEN_ID_KEY);
    localStorage.removeItem(RESULT_GEN_ID_KEY);
  } catch (e) {
    /* noop */
  }
}

// デモ解除：デモがlocalStorageに流し込んだ痕跡をすべて消して本番状態に戻す。
export function disableDemo(): void {
  try {
    localStorage.removeItem(DEMO_FLAG_KEY);
    localStorage.removeItem("vb_token");
    // デモが書き込んだ回答データ・結果画像・生成IDも除去（本番に残さない）
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(RESULT_IMAGE_KEY);
    localStorage.removeItem(RESULT_DRIVE_URL_KEY);
    localStorage.removeItem(RESULT_GEN_ID_KEY);
    localStorage.removeItem(GEN_ID_KEY);
  } catch (e) {
    /* noop */
  }
  try { sessionStorage.removeItem(SESSION_FLAG_KEY); } catch (e) { /* noop */ }
}

// 「過去のデモの残骸」判定：
// localStorage にデモ痕跡があるのに、このタブがデモ主(sessionStorage)でない状態。
// ＝デモリンクを踏んでいないのにデモ状態、という本番URLの誤作動ケース。
export function isStaleDemo(): boolean {
  try {
    return (
      localStorage.getItem(DEMO_FLAG_KEY) !== null &&
      sessionStorage.getItem(SESSION_FLAG_KEY) === null
    );
  } catch (e) {
    return false;
  }
}
