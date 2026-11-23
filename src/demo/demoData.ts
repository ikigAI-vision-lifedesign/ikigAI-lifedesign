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
import araiBoard from "../assets/demo/arai-board.webp";

export const DEMO_FLAG_KEY = "vb_demo";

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
// ② ライフデザイン重視（ikigAI_records 2026-10-08「新井 光」）
//   ・ビジョン＋ライフデザイン（学び/仕事/住まい/結婚/子ども/老後）まで全項目回答
//   ・★印：現行フォームで新設された必須項目で記録に無いため回答から補完したデモ値
//   ・現行フォームで追加された一部項目（結婚の日常/価値観/役割分担/未来・介護3項目）は
//     旧記録に無いため空欄＝結果画面では「—」表示
// ------------------------------------------------------------
const LIFE_FORM: Record<string, string> = {
  imageStyle: "水彩画風",
  fullName: "新井　光",
  email: "demo2@ikigai-vision.com", // デモ用ダミー
  age: "32",
  gender: "女性",
  hairAppearance: "茶色・前髪アリ・肩より少し下ぐらいの長さ",
  favoriteColors: "黄色・ベージュ・水色",
  charmPoints: "目の大きさ",
  personality: "挑戦を恐れない", // ★補完
  praisedFor: "集中力", // ★補完
  favoriteFood: "美味しいご飯", // ★補完
  mostWanted: "時間と場所の自由", // ★補完
  mbti: "",
  selfExpression: "本当にやりたいことから目を背けない",
  strengths: "集中力",
  happyMoment: "美味しいご飯を食べた",
  idealVision: "やりたいと思ったことに挑戦する\n家族みんなが幸せに",
  // Step4：ライフデザイン（しっかり回答）
  learnWant: "自分との向き合い方",
  learnReason: "人生をよりよくするため",
  learnWhenWhere: "いろんな価値観の人と話したり、SNSで情報を得たり",
  workStyle: "時間と場所にとらわれない\n家族との時間が犠牲にならない",
  workValues: "誰かの役に立っているという実感",
  workIdealIncomePlace: "3000万、リモート",
  residencePlace: "多拠点（下條、東京、京都、福岡とか）",
  residenceEnvironment: "LDK・玄関・駐車場・庭が広い家",
  marriageIdealRelation: "お互いに大切にし合える関係",
  marriageThoughts: "結婚している、同居がよい",
  childThoughts: "こどもがいる（1歳、2歳半）\n金銭と時間の余裕があればもう一人欲しい",
  childValues: "子どもの意思や考え・本当にやりたいことを尊重すること",
  oldAgeIdeal: "好きなタイミングで美味しいご飯を食べに行ったり、いい旅館に旅行できる",
  oldAgePreparation: "運動や認知症予防に努める、貯金と資産形成",
  nextAction: "転職先を見つける",
};

const DEMOS: Record<DemoKey, DemoDataset> = {
  vision: {
    form: VISION_FORM,
    image: yukaBoard,
    driveUrl: "https://drive.google.com/file/d/1Sdk7b5yxCc83fDRLc4Lef7Zzy1hyA4ZJ/view",
  },
  life: {
    form: LIFE_FORM,
    image: araiBoard,
    driveUrl: "https://drive.google.com/file/d/1r4JCcnPdVvqDlezAS-ENHR83y8Jg0Rdx/view",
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

// デモ解除：フラグとダミートークンを消す
export function disableDemo(): void {
  try {
    localStorage.removeItem(DEMO_FLAG_KEY);
    localStorage.removeItem("vb_token");
  } catch (e) {
    /* noop */
  }
}
