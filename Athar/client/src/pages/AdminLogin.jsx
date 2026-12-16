import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { errorMessage, getAdminKey, setAdminKey, verifyAdminKey } from '../Services/Api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(location.state?.expired ? 'انتهت الجلسة أو لم يعد المفتاح صالحاً. سجّل الدخول مرة أخرى.' : '');

  if (getAdminKey()) return <Navigate to="/admin" replace />;

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const key = String(new FormData(e.currentTarget).get('adminKey') || '').trim();
    if (!key) { setError('أدخل مفتاح الإدارة.'); return; }
    setBusy(true);
    setError('');
    try {
      await verifyAdminKey(key);
      setAdminKey(key);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.status === 401 ? 'مفتاح الإدارة غير صحيح.' : errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="login-page" dir="rtl">
      <form className="login-card" onSubmit={submit}>
        <Link className="login-brand" to="/"><strong>أثر</strong><span>ATHAR</span></Link>
        <h1>دخول الإدارة</h1>
        <p>أدخل مفتاح الإدارة للوصول إلى لوحة التحكم.</p>
        <label>مفتاح الإدارة
          <input name="adminKey" type="password" autoComplete="current-password" autoFocus dir="ltr" />
        </label>
        {error && <p className="login-error" role="alert">{error}</p>}
        <button className="adm-btn" disabled={busy}>{busy ? 'جاري التحقق…' : 'دخول'}</button>
        <Link className="login-back" to="/">← العودة إلى الموقع</Link>
      </form>
    </div>
  );
}
