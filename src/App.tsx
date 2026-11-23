import React, { useEffect } from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { enableDemo, disableDemo } from "./demo/demoData";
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
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo]);
  return null;
};

const App: React.FC = () => {
  return (
    <Router>
      <ScrollToTop />
      <DemoBootstrap />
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
