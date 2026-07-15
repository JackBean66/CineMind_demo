import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import DirectorBrainPage from "@/pages/DirectorBrainPage";
import CompositionPage from "@/pages/CompositionPage";
import CameraPage from "@/pages/CameraPage";
import LightingPage from "@/pages/LightingPage";
import ColorPage from "@/pages/ColorPage";
import ExportPage from "@/pages/ExportPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DirectorBrainPage />} />
          <Route path="/composition" element={<CompositionPage />} />
          <Route path="/camera" element={<CameraPage />} />
          <Route path="/lighting" element={<LightingPage />} />
          <Route path="/color" element={<ColorPage />} />
          <Route path="/export" element={<ExportPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
