import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import BusinessPage from './pages/BusinessPage';
import ProductsPage from './pages/ProductsPage';
import LearningPage from './pages/LearningPage';
import SuccessPage from './pages/SuccessPage';
import EventsPage from './pages/EventsPage';
import BlogsPage from './pages/BlogsPage';
import BlogPostPage from './pages/BlogPostPage';
import ContactPage from './pages/ContactPage';
import JoinPage from './pages/JoinPage';
import SeminarPage from './pages/SeminarPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="business-opportunity" element={<BusinessPage />} />
          <Route path="products-wellness" element={<ProductsPage />} />
          <Route path="learning-development" element={<LearningPage />} />
          <Route path="success-recognition" element={<SuccessPage />} />
          <Route path="events-media" element={<EventsPage />} />
          <Route path="blogs" element={<BlogsPage />} />
          <Route path="blogs/:slug" element={<BlogPostPage />} />
          <Route path="resources" element={<Navigate to="/blogs" replace />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="join-our-team" element={<JoinPage />} />
          <Route path="register" element={<SeminarPage />} />
          <Route path="login" element={<LoginPage />} />
        </Route>

        <Route element={<AdminLayout />}>
          <Route path="dashboard" element={<DashboardPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
