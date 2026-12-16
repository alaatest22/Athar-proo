import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AddProjectModal from '../components/AddProjectModal';
import { clearAdminKey, deleteProject, errorMessage, fetchProperties, money, statuses, types } from '../Services/Api';

const PAGE_SIZE = 10;
const number = new Intl.NumberFormat('ar-SA');

export default function Admin() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [counts, setCounts] = useState(null);
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [revision, setRevision] = useState(0);
  const [modal, setModal] = useState({ open: false, project: null });
  const [busyId, setBusyId] = useState('');

  const logout = useCallback((expired = false) => {
    clearAdminKey();
    navigate('/admin/login', { replace: true, state: expired ? { expired: true } : undefined });
  }, [navigate]);

  // A 401 from any admin request means the stored key is wrong or was changed: go back to login.
  const handleError = useCallback((e) => {
    if (e.response?.status === 401) { logout(true); return ''; }
    return errorMessage(e);
  }, [logout]);

  useEffect(() => {
    const t = setTimeout(() => { setTerm(search.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const result = await fetchProperties({ page, limit: PAGE_SIZE, ...(term ? { name: term } : {}) }, c.signal);
        if (c.signal.aborted) return;
        if (!result.data.length && page > 1) { setPage(page - 1); return; }
        setRows(result.data);
        setPagination(result.pagination);
      } catch (e) {
        if (!c.signal.aborted) { setError(handleError(e)); setRows([]); }
      } finally {
        if (!c.signal.aborted) setLoading(false);
      }
    }, 0);
    return () => { clearTimeout(timer); c.abort(); };
  }, [page, term, revision, handleError]);

  useEffect(() => {
    const c = new AbortController();
    const keys = Object.keys(statuses);
    Promise.all([undefined, ...keys].map((status) => fetchProperties({ limit: 1, ...(status ? { status } : {}) }, c.signal)))
      .then((rs) => setCounts({ all: rs[0].pagination.total, ...Object.fromEntries(keys.map((s, i) => [s, rs[i + 1].pagination.total])) }))
      .catch(() => {});
    return () => c.abort();
  }, [revision]);

  const refresh = () => setRevision((v) => v + 1);

  function saved() {
    setNotice(modal.project ? 'تم حفظ التعديلات.' : 'تمت إضافة المشروع.');
    if (!modal.project) setPage(1);
    refresh();
  }

  async function remove(project) {
    if (busyId) return;
    if (!window.confirm(`هل أنت متأكد من حذف المشروع «${project.name}»؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    setBusyId(project._id);
    setNotice('');
    setError('');
    try {
      try {
        await deleteProject(project._id);
      } catch (e) {
        if (e.response?.data?.code !== 'HAS_UNITS') throw e;
        if (!window.confirm('هذا المشروع له وحدات مسجلة. هل تريد حذف المشروع مع وحداته؟')) return;
        await deleteProject(project._id, { withUnits: true });
      }
      setNotice(`تم حذف «${project.name}».`);
      refresh();
    } catch (e) {
      setError(handleError(e));
    } finally {
      setBusyId('');
    }
  }

  const cards = [
    ['إجمالي المشاريع', counts?.all],
    ...Object.entries(statuses).map(([key, label]) => [label, counts?.[key]]),
  ];

  return (
    <div className="adm" dir="rtl">
      <header className="adm-bar">
        <div className="adm-title"><strong>أثر</strong><span>لوحة التحكم</span></div>
        <nav>
          <Link to="/">عرض الموقع</Link>
          <button className="adm-btn ghost" onClick={() => logout()}>تسجيل الخروج</button>
        </nav>
      </header>

      <main className="adm-main">
        <section className="adm-stats" aria-label="ملخص المشاريع">
          {cards.map(([label, value]) => (
            <div key={label}><strong>{value === undefined ? '—' : number.format(value)}</strong><span>{label}</span></div>
          ))}
        </section>

        <div className="adm-toolbar">
          <label className="adm-search">
            <span className="sr-only">بحث سريع</span>
            <input type="search" value={search} placeholder="بحث سريع باسم المشروع…" onChange={(e) => setSearch(e.target.value)} />
          </label>
          <button className="adm-btn" onClick={() => setModal({ open: true, project: null })}>+ إضافة مشروع جديد</button>
        </div>

        {notice && <p className="adm-notice" role="status">{notice}</p>}
        {error && <p className="adm-error" role="alert">{error}</p>}

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>{['اسم المشروع', 'السعر يبدأ من', 'المدينة', 'النوع', 'الحالة', 'إجراءات'].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={6} className="adm-empty" role="status">جاري التحميل…</td></tr>}
              {!loading && !rows.length && !error && (
                <tr><td colSpan={6} className="adm-empty">{term ? 'لا توجد مشاريع تطابق البحث.' : 'لا توجد مشاريع بعد. ابدأ بإضافة مشروعك الأول.'}</td></tr>
              )}
              {!loading && rows.map((p) => (
                <tr key={p._id}>
                  <td><Link to={`/projects/${encodeURIComponent(p.slug)}`} target="_blank">{p.name}</Link></td>
                  <td>{p.priceFrom > 0 ? money(p.priceFrom) : '—'}</td>
                  <td>{p.city}</td>
                  <td>{types[p.type]}</td>
                  <td><span className={`adm-badge ${p.status}`}>{statuses[p.status]}</span></td>
                  <td className="adm-actions">
                    <button className="adm-btn small" aria-label={`تعديل ${p.name}`} onClick={() => setModal({ open: true, project: p })}>تعديل</button>
                    <button className="adm-btn small danger" aria-label={`حذف ${p.name}`} disabled={busyId === p._id} onClick={() => remove(p)}>{busyId === p._id ? '…' : 'حذف'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination.pages > 1 && (
          <div className="pagination">
            <button className="action" disabled={loading || page <= 1} onClick={() => setPage((v) => v - 1)}>السابق</button>
            <span>{page} / {pagination.pages}</span>
            <button className="action" disabled={loading || page >= pagination.pages} onClick={() => setPage((v) => v + 1)}>التالي</button>
          </div>
        )}
      </main>

      <AddProjectModal
        key={modal.open ? (modal.project?._id || 'new') : 'closed'}
        isOpen={modal.open}
        project={modal.project}
        onClose={() => setModal({ open: false, project: null })}
        onAddProject={saved}
        onUnauthorized={() => logout(true)}
      />
    </div>
  );
}
