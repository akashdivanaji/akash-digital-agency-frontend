import { BrowserRouter, Routes, Route } from "react-router";

import { SiteProvider } from "./context/SiteContext";
import Layout from "./components/Layout";

// Public Pages
import Home from "./pages/Home";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import CaseStudies from "./pages/CaseStudies";
import CaseStudyDetail from "./pages/CaseStudyDetail";
import Blog from "./pages/Blog";
import PostDetail from "./pages/PostDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Pricing from "./pages/Pricing";
import Checkout from "./pages/Checkout";
import Testimonials from "./pages/Testimonials";
import VideoFeedback from "./pages/VideoFeedback";

// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminServices from "./pages/admin/AdminServices";
import AdminCaseStudies from "./pages/admin/AdminCaseStudies";
import AdminPosts from "./pages/admin/AdminPosts";
import AdminContacts from "./pages/admin/AdminContacts";
import AdminPlans from "./pages/admin/AdminPlans";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminTestimonials from "./pages/admin/AdminTestimonials";
import AdminVideoFeedbacks from "./pages/admin/AdminVideoFeedbacks";

// Global CSS
import "./index.css";

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Home */}
            <Route path="/" element={<Home />} />

            {/* Services */}
            <Route path="/services" element={<Services />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />

            {/* Case Studies */}
            <Route path="/case-studies" element={<CaseStudies />} />
            <Route path="/case-studies/:slug" element={<CaseStudyDetail />} />

            {/* Blog */}
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<PostDetail />} />

            {/* Other Pages */}
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />

            {/* Pricing and Payments */}
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/checkout/:slug" element={<Checkout />} />

            {/* Testimonials */}
            <Route path="/testimonials" element={<Testimonials />} />

            {/* Video Feedback (both paths point to the same page) */}
            <Route path="/reviews" element={<VideoFeedback />} />
            <Route path="/video-feedback" element={<VideoFeedback />} />

            {/* Admin Authentication */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Admin Dashboard */}
            <Route path="/admin" element={<AdminDashboard />} />

            {/* Admin Management */}
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/services" element={<AdminServices />} />
            <Route path="/admin/case-studies" element={<AdminCaseStudies />} />
            <Route path="/admin/posts" element={<AdminPosts />} />
            <Route path="/admin/contacts" element={<AdminContacts />} />
            <Route path="/admin/plans" element={<AdminPlans />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/testimonials" element={<AdminTestimonials />} />
            <Route path="/admin/video-feedbacks" element={<AdminVideoFeedbacks />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SiteProvider>
  );
}