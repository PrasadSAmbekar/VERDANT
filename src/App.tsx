import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import NewProjectPage from './pages/NewProjectPage';
import StudioPage from './pages/StudioPage';
import DesignsPage from './pages/DesignsPage';
import { useStudioStore } from './store/useStudioStore';

function ToastHost() {
  const toast = useStudioStore((state) => state.toast);
  const setToast = useStudioStore((state) => state.setToast);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast, setToast]);
  if (!toast) return null;
  return <div className="toast" role="status">{toast}</div>;
}

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [location.pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/studio/new" element={<NewProjectPage />} />
        <Route path="/studio/:projectId" element={<StudioPage />} />
        <Route path="/designs" element={<DesignsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </>
  );
}
