import { Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';
import RequireAdmin from './components/RequireAdmin';

export default function App() {
  return (
    <Routes>
      {/* Public site (read-only). The project page is a route, so every project has its own shareable link. */}
      <Route element={<Home />}>
        <Route index element={null} />
        <Route path="projects/:slug" element={null} />
      </Route>

      {/* Admin area */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
