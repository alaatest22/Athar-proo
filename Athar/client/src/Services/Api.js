import axios from 'axios';

// The API URL comes from VITE_API_URL (see .env.example). In development it defaults to
// "/api", which the Vite dev server proxies to the backend. Nothing is hardcoded to localhost.
export const API = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, ''),
  timeout: 15000,
});

export const types = { villa: 'فلل', apartment: 'شقق', townhouse: 'تاون هاوس', mixed: 'متعدد الاستخدامات' };
export const statuses = { upcoming: 'قريباً', under_construction: 'تحت الإنشاء', ready: 'جاهز', sold_out: 'مباع بالكامل' };
export const money = (value) => new Intl.NumberFormat('ar-SA').format(value) + ' ر.س';

export function errorMessage(error) {
  const data = error.response?.data;
  if (data?.errors) return data.errors.map((x) => `${x.field}: ${x.message}`).join('، ');
  if (data?.code === 'HAS_INQUIRIES') return 'لا يمكن حذف مشروع عليه استفسارات عملاء. غيّر حالته إلى «مباع بالكامل» بدلاً من الحذف.';
  if (data?.code === 'HAS_UNITS') return 'المشروع له وحدات مسجلة. أكّد حذفه مع وحداته أو غيّر حالته.';
  const status = error.response?.status;
  return ({
    401: 'مفتاح الإدارة غير صحيح.',
    404: 'المشروع غير موجود.',
    409: 'الرابط مستخدم بالفعل أو المشروع مرتبط بسجلات.',
    429: 'طلبات كثيرة، حاول لاحقاً.',
  })[status] || (status ? 'تعذر تنفيذ الطلب. راجع البيانات وحاول مجدداً.' : 'تعذر الاتصال بالخادم. تأكد من تشغيل الباك إند ثم حاول مجدداً.');
}

// ---------- Admin key (kept in localStorage; the real key lives only in the server .env) ----------
const KEY_NAME = 'adminKey';
export const getAdminKey = () => { try { return localStorage.getItem(KEY_NAME) || ''; } catch { return ''; } };
export const setAdminKey = (key) => { try { localStorage.setItem(KEY_NAME, key); } catch { /* storage unavailable */ } };
export const clearAdminKey = () => { try { localStorage.removeItem(KEY_NAME); } catch { /* storage unavailable */ } };
const auth = (key) => ({ headers: { Authorization: `Bearer ${key}` } });

// ---------- Public (read-only) ----------
export const fetchProperties = async (params = {}, signal) => (await API.get('/projects', { params, signal })).data;
export const fetchProject = async (slug, signal) => (await API.get(`/projects/${encodeURIComponent(slug)}`, { signal })).data.data;
export const fetchUnits = async (id, page = 1, signal) => (await API.get(`/projects/${id}/units`, { params: { page, limit: 6 }, signal })).data;
export const sendInquiry = async (body) => (await API.post('/inquiries', body)).data;

export const mediaUrl = (path) => (
  path?.startsWith('/uploads/')
    ? `${API.defaults.baseURL.replace(/\/api$/, '').replace(/\/$/, '')}${path}`
    : path
);

// ---------- Admin (every call sends the key from localStorage as a Bearer token) ----------
export const verifyAdminKey = async (key) => { await API.get('/admin/verify', auth(key)); return true; };
export const createProject = async (body, key = getAdminKey()) => (await API.post('/projects', body, auth(key))).data.data;
export const updateProject = async (id, body, key = getAdminKey()) => (await API.put(`/projects/${id}`, body, auth(key))).data.data;
export const deleteProject = async (id, { withUnits = false } = {}, key = getAdminKey()) => {
  await API.delete(`/projects/${id}`, { ...auth(key), params: withUnits ? { withUnits: 'true' } : undefined });
  return true;
};
export const uploadImages = async (files, key = getAdminKey()) => {
  const data = new FormData();
  for (const file of files) data.append('images', file);
  return (await API.post('/uploads', data, auth(key))).data.data;
};
