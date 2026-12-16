import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Header from "./components/Header";
import Footer from "./components/Footer";
import GlobalBackground from "./components/GlobalBackground";
import UnifiedThreeBackdrop from "./components/UnifiedThreeBackdrop";
import CinematicLoader from "./components/CinematicLoader";
import MobileBottomNav from "./components/MobileBottomNav";
import CookieConsentBanner from "./components/CookieConsentBanner";
import FloatingAiAgent from "./components/FloatingAiAgent";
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

function upsertMetaTag(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonicalLink(href) {
  if (!href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export default function App() {
  const location = useLocation();
  const { trackRouteView, settings, blogPosts } = usePortfolio();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    window.scrollTo(0, 0);
    trackRouteView(location.pathname);
  }, [location.pathname, trackRouteView]);

  useEffect(() => {
    const baseTitle =
      settings?.seoTitle ||
      "MD Jahid Hossain — Full Stack Developer & Business Development Manager";
    const baseDescription =
      settings?.seoDescription ||
      "Portfolio of MD Jahid Hossain — Full Stack Developer and Business Development Manager combining MERN, Next.js, and TypeScript engineering with strategic business growth.";

    let pageTitle = baseTitle;
    let pageDescription = baseDescription;
    let robots = "index, follow";

    const path = location.pathname;
    if (path.startsWith("/admin")) {
      pageTitle = "Admin Workspace | MD Jahid Hossain";
      pageDescription = "Administrative workspace for portfolio content management.";
      robots = "noindex, nofollow";
    } else if (path === "/skills") {
      pageTitle = "Technical Skills & Capabilities | MD Jahid Hossain";
      pageDescription =
        "Full-stack software engineering capabilities across React, TypeScript, Next.js, Node.js, Express, MongoDB, and business systems.";
    } else if (path === "/experience") {
      pageTitle = "Experience & Leadership | MD Jahid Hossain";
      pageDescription =
        "Professional experience across full-stack software development, client delivery, and business development.";
    } else if (path === "/education") {
      pageTitle = "Education & Academic Background | MD Jahid Hossain";
      pageDescription =
        "Academic credentials and continuous engineering training of MD Jahid Hossain.";
    } else if (path === "/projects") {
      pageTitle = "Featured Projects & Case Studies | MD Jahid Hossain";
      pageDescription =
        "Explore full-stack web applications, technical architecture, and delivered case studies by MD Jahid Hossain.";
    } else if (path === "/contact") {
      pageTitle = "Contact & Inquiries | MD Jahid Hossain";
      pageDescription =
        "Get in touch with MD Jahid Hossain for software engineering projects, consulting, and strategic collaborations.";
    } else if (path === "/blog") {
      pageTitle = "Blog, Videos & Insights | MD Jahid Hossain";
      pageDescription =
        "Articles, video tutorials, photo journals, and engineering notes by MD Jahid Hossain.";
    } else if (path.startsWith("/blog/")) {
      const slug = decodeURIComponent(path.replace(/^\/blog\//, "")).replace(/\/+$/, "");
      const post = blogPosts?.find((p) => p.slug === slug);
      if (post) {
        pageTitle = `${post.seoTitle || post.title} | MD Jahid Hossain`;
        pageDescription = post.seoDescription || post.excerpt || baseDescription;
      } else {
        pageTitle = "Article | MD Jahid Hossain";
      }
    }

    document.title = pageTitle;
    upsertMetaTag("name", "description", pageDescription);
    upsertMetaTag("name", "robots", robots);
    upsertMetaTag("property", "og:title", pageTitle);
    upsertMetaTag("property", "og:description", pageDescription);
    upsertMetaTag("name", "twitter:title", pageTitle);
    upsertMetaTag("name", "twitter:description", pageDescription);

    if (typeof window !== "undefined") {
      const canonicalOrigin =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
          ? "https://mdjahid-hossaion.vercel.app"
          : window.location.origin;
      upsertCanonicalLink(`${canonicalOrigin}${path}`);
    }
  }, [location.pathname, settings?.seoTitle, settings?.seoDescription, blogPosts]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col relative selection:bg-indigo-500/30">
        <CinematicLoader />
        <GlobalBackground />
        {!isAdminRoute && <UnifiedThreeBackdrop />}
        {!isAdminRoute && <Header />}
        <main className="flex-1">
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
        </main>
        {!isAdminRoute && <Footer />}
        {!isAdminRoute && <MobileBottomNav />}
        {!isAdminRoute && <FloatingAiAgent />}
        {!isAdminRoute && <CookieConsentBanner />}
      </div>
    </MotionConfig>
  );
}

