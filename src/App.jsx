import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import GlobalBackground from "./components/GlobalBackground";
import UnifiedThreeBackdrop from "./components/UnifiedThreeBackdrop";
import CookieConsentBanner from "./components/CookieConsentBanner";
import Hero from "./components/Hero";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import Education from "./components/Education";
import Contact from "./components/Contact";
import Projects from "./components/Projects";
import { usePortfolio } from "./context/PortfolioContext";

const BlogPage = lazy(() => import("./components/BlogPage"));
const AdminLoginPage = lazy(() => import("./components/admin/AdminLoginPage"));
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard"));

function RouteLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center pt-24">
      <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const { trackRouteView } = usePortfolio();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    window.scrollTo(0, 0);
    trackRouteView(location.pathname);
  }, [location.pathname, trackRouteView]);

  return (
    <div className="min-h-screen flex flex-col relative selection:bg-indigo-500/30">
      <GlobalBackground />
      {!isAdminRoute && <UnifiedThreeBackdrop />}
      {!isAdminRoute && <Header />}
      <div className="flex-1">
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<Hero />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/education" element={<Education />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<Hero />} />
          </Routes>
        </Suspense>
      </div>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <CookieConsentBanner />}
    </div>
  );
}

