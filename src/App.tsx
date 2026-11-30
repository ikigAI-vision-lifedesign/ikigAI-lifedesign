import React, { useEffect } from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { enableDemo, disableDemo, currentDemoKey, isStaleDemo } from "./demo/demoData";
import LanguageSelectPage from "./pages/LanguageSelectPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import IntroPage from "./pages/IntroPage";
import FormStep1Page from "./pages/FormStep1Page";
import FormStep2Page from "./pages/FormStep2Page";
import FormStep3Page from "./pages/FormStep3Page";
import FormStep4Page from "./pages/FormStep4Page";
import FormStep5Page from "./pages/FormStep5Page";
import FormStep6Page from "./pages/FormStep6Page";
import LoadingPage from "./pages/LoadingPage";
import ResultPage from "./pages/ResultPage";
import SiteFooter from "./components/SiteFooter";

// 画面遷移のたびにページ先頭へスクロール（前の位置が残らないように）
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// デモモードの起動／解除（URLの ?demo=1 / ?demo=0 を見る）。
// #/?demo=1 … ゆかちゃんデータを投入してログインを飛ばし導入ページへ。
// #/?demo=0 … デモ解除してホームへ。
const DemoBootstrap: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const demo = params.get("demo");
  useEffect(() => {
    // demo パラメータが変わるたびに判定（同一タブでのパターン切り替えにも対応）
    // データを投入したら、スタートページ（ホーム）から始める。
    if (demo === "life") {
      enableDemo("life");
      navigate("/", { replace: true });
    } else if (demo === "vision" || demo === "1") {
      enableDemo("vision");
      navigate("/", { replace: true });
    } else if (demo === "0") {
      disableDemo();
      navigate("/", { replace: true });
    } else if (isStaleDemo()) {
      // ?demo= 無しでアクセス & このタブはデモ主でない
      // ＝過去のデモの残骸。本番URLがデモ化しないよう痕跡を消す。
      disableDemo();
      navigate("/", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo]);
  return null;
};

// デモ中だけ画面右上に出す透かしバッジ（Demo-Vision / Demo-Life）。
// タップするとパターン（vision ⇄ life）を切り替えてスタートページから開始。
// 本番(非デモ)では何も表示しない。
const DemoWatermark: React.FC = () => {
  useLocation(); // ページ遷移のたびに再評価
  const navigate = useNavigate();
  const key = currentDemoKey();

  // タブのタイトルにもデモ種別を反映（AI VisionBoard → DEMO-VISION｜AI VisionBoard）
  useEffect(() => {
    const base = "AI VisionBoard";
    if (key === "vision") document.title = `DEMO-VISION｜${base}`;
    else if (key === "life") document.title = `DEMO-LIFE｜${base}`;
    else document.title = base;
  }, [key]);

  if (!key) return null;
  const next = key === "life" ? "vision" : "life";
  const label = key === "life" ? "Demo-Life" : "Demo-Vision";
  const handleToggle = () => {
    // もう一方のパターンに切り替えて、スタートページから始め直す
    enableDemo(next);
    navigate("/", { replace: true });
  };
  return (
    <button
      type="button"
      onClick={handleToggle}
      title={next === "life" ? "タップでDemo-Lifeに切替" : "タップでDemo-Visionに切替"}
      style={{
        position: "fixed",
        top: "12px",
        right: "12px",
        zIndex: 2147483647,
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        background: "rgba(20,20,20,0.6)",
        color: "#ffffff",
        fontFamily: '"Mulish", "Helvetica Neue", Arial, sans-serif',
        fontWeight: 800,
        fontSize: "0.82rem",
        letterSpacing: "0.06em",
        padding: "7px 14px",
        borderRadius: "999px",
        border: "1.5px solid rgba(255,255,255,0.6)",
        boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
        textTransform: "uppercase",
        userSelect: "none",
        cursor: "pointer",
      }}
    >
      <span>{label}</span>
      <span aria-hidden="true" style={{ fontSize: "0.9rem", opacity: 0.85 }}>
        ⇄
      </span>
    </button>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <ScrollToTop />
      <DemoBootstrap />
      <DemoWatermark />
      <Routes>
        {/* 🔥 最初はホーム */}
        <Route path="/" element={<HomePage />} />

        {/* 言語選択 */}
        <Route path="/language" element={<LanguageSelectPage />} />

        {/* ログイン */}
        <Route path="/login" element={<LoginPage />} />

        {/* 導入（What / Why / Outcome） */}
        <Route path="/intro" element={<IntroPage />} />

        {/* フォーム */}
        <Route path="/form/step1" element={<FormStep1Page />} />
        <Route path="/form/step2" element={<FormStep2Page />} />
        <Route path="/form/step3" element={<FormStep3Page />} />
        <Route path="/form/step4" element={<FormStep4Page />} />
        <Route path="/form/step5" element={<FormStep5Page />} />
        <Route path="/form/step6" element={<FormStep6Page />} />

        {/* 処理 */}
        <Route path="/loading" element={<LoadingPage />} />
        <Route path="/result" element={<ResultPage />} />
      </Routes>
      <SiteFooter />
    </Router>
  );
};

export default App;
