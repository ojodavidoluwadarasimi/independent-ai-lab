import { Route, Routes } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Datasets, Evaluations, Experiments, ModelRegistry, Overview, SettingsPanel } from "../features/dashboard/sections";
import { AdminPage } from "../pages/AdminPage";
import { AboutPage } from "../pages/AboutPage";
import { BackgroundStudioPage } from "../pages/BackgroundStudioPage";
import { DashboardPage } from "../pages/DashboardPage";
import { DocumentationPage } from "../pages/DocumentationPage";
import { HomePage } from "../pages/HomePage";
import { ModelsPage } from "../pages/ModelsPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { PlaygroundPage } from "../pages/PlaygroundPage";
import { ResearchPage } from "../pages/ResearchPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="research" element={<ResearchPage />} />
        <Route path="models" element={<ModelsPage />} />
        <Route path="playground" element={<PlaygroundPage />} />
        <Route path="background-studio" element={<BackgroundStudioPage />} />
        <Route path="docs" element={<DocumentationPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="dashboard" element={<DashboardPage />}>
          <Route index element={<Overview />} />
          <Route path="experiments" element={<Experiments />} />
          <Route path="datasets" element={<Datasets />} />
          <Route path="evaluations" element={<Evaluations />} />
          <Route path="models" element={<ModelRegistry />} />
          <Route path="settings" element={<SettingsPanel />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
