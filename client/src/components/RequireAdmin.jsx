import { Navigate } from 'react-router-dom';
import { getAdminKey } from '../Services/Api';

// Sends visitors without an admin key to the login page.
export default function RequireAdmin({ children }) {
  return getAdminKey() ? children : <Navigate to="/admin/login" replace />;
}
