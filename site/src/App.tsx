import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HomePage } from "@/pages/HomePage";
import { DownloadPage } from "@/pages/DownloadPage";
import { ManagePage } from "@/pages/ManagePage";
import { PrivacyPage } from "@/pages/PrivacyPage";
import { TermsPage } from "@/pages/TermsPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<HomePage />} path="/" />
        <Route element={<DownloadPage />} path="/download" />
        <Route element={<ManagePage />} path="/manage" />
        <Route element={<PrivacyPage />} path="/legal/privacy" />
        <Route element={<TermsPage />} path="/legal/terms" />
      </Routes>
    </BrowserRouter>
  );
}
