import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import About from '../components/About';
import Why from '../components/Why';
import Footer from '../components/Footer';
import PropertyModal from '../components/PropertyModal';
import { imageError } from '../media';
import { fetchProperties, types, statuses, errorMessage, mediaUrl, money } from '../Services/Api';
import { SITE } from '../siteInfo';

const ALL = 'الكل';
const EMPTY_FILTERS = { name: '', city: '', status: '', minPrice: '', maxPrice: '' };

// Public page: browse only. There are no add / edit / delete controls here.
export default function Home() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const selected = useMemo(() => (slug ? { slug } : null), [slug]);
  const openProject = useCallback((p) => navigate(`/projects/${encodeURIComponent(p.slug)}`), [navigate]);
  const closeProject = useCallback(() => navigate('/'), [navigate]);

  const [projects, setProjects] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [category, setCategory] = useState(ALL);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const c = new AbortController();
    fetchProperties({ limit: 5 }, c.signal).then((r) => setFeatured(r.data)).catch(() => {});
    return () => c.abort();
  }, [revision]);

  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = { page, limit: 6, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '')) };
        if (category !== ALL) params.type = Object.keys(types).find((k) => types[k] === category);
        const result = await fetchProperties(params, c.signal);
        if (!c.signal.aborted) { setProjects(result.data); setPagination(result.pagination); }
      } catch (e) {
        if (!c.signal.aborted) { setError(errorMessage(e)); setProjects([]); }
      } finally {
        if (!c.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => { clearTimeout(timer); c.abort(); };
  }, [filters, category, page, revision]);

  const update = (key, value) => { setFilters((f) => ({ ...f, [key]: value })); setPage(1); };
  const reset = () => { setFilters(EMPTY_FILTERS); setCategory(ALL); setPage(1); };

  return (
    <div dir="rtl">
      <Header />
      <Hero featured={featured} onOpen={openProject} />
      <About featured={featured} revision={revision} />

      <main id="projects" className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">معرض المشاريع</p>
            <h2>مساحات مختلفة.<br /><em>رؤية واحدة.</em></h2>
          </div>
          <p className="body-copy">اكتشف المشاريع، وتعرّف على تفاصيلها.<br />لكل مشروع حكاية تبدأ بفكرة.</p>
        </div>

        <div className="tabs">
          {[ALL, ...Object.values(types)].map((cat) => (
            <button key={cat} aria-pressed={category === cat} className={category === cat ? 'active' : ''} onClick={() => { setCategory(cat); setPage(1); }}>{cat}</button>
          ))}
        </div>

        <form className="filter-bar" onSubmit={(e) => e.preventDefault()}>
          <label>بحث بالاسم<input value={filters.name} placeholder="ابحث عن مشروع…" onChange={(e) => update('name', e.target.value)} /></label>
          <label>المدينة<input value={filters.city} placeholder="كل المدن" onChange={(e) => update('city', e.target.value)} /></label>
          <label>حالة المشروع
            <select value={filters.status} onChange={(e) => update('status', e.target.value)}>
              <option value="">كل الحالات</option>
              {Object.entries(statuses).map(([v, t]) => <option value={v} key={v}>{t}</option>)}
            </select>
          </label>
          <label>السعر من (ر.س)<input type="number" min="0" inputMode="numeric" value={filters.minPrice} placeholder="0" onChange={(e) => update('minPrice', e.target.value)} /></label>
          <label>السعر إلى (ر.س)<input type="number" min="0" inputMode="numeric" value={filters.maxPrice} placeholder="بدون حد" onChange={(e) => update('maxPrice', e.target.value)} /></label>
          <button type="button" className="clear-filter" onClick={reset}>مسح الفلاتر ↺</button>
        </form>

        {loading && (
          <>
            <p className="feedback" role="status">جاري تحميل المشاريع…</p>
            <div className="cards" aria-hidden="true">{[0, 1, 2].map((i) => <div className="card skeleton" key={i} />)}</div>
          </>
        )}
        {error && <div className="feedback" role="alert">{error}<button className="action" onClick={() => setRevision((v) => v + 1)}>إعادة المحاولة</button></div>}
        {!loading && !error && !projects.length && (
          <div className="empty-state">
            <p>لا توجد مشاريع تطابق البحث.</p>
            <button type="button" className="btn-outline" onClick={reset}>عرض كل المشاريع</button>
          </div>
        )}

        <div className="cards">
          {!loading && !error && projects.map((p) => (
            <article className="card" key={p._id}>
              <img src={mediaUrl(p.image)} alt={p.name} onError={imageError} loading="lazy" />
              <span className="chip">{statuses[p.status]}</span>
              <div className="card-info">
                <p className="card-meta">{p.city} / {types[p.type]}</p>
                <h3>{p.name}</h3>
                <div className="card-facts">
                  <span>{p.totalUnits} وحدة</span>
                  {p.priceFrom > 0 && <span>يبدأ من {money(p.priceFrom)}</span>}
                  {p.tourUrl && <span>جولة 3D</span>}
                </div>
                <button className="card-link" aria-label={`عرض التفاصيل: ${p.name}`} onClick={() => openProject(p)}>عرض التفاصيل ←</button>
              </div>
            </article>
          ))}
        </div>

        {!error && pagination.pages > 1 && (
          <div className="pagination">
            <button className="action" disabled={loading || page <= 1} onClick={() => setPage((v) => v - 1)}>السابق</button>
            <span>{page} / {pagination.pages}</span>
            <button className="action" disabled={loading || page >= pagination.pages} onClick={() => setPage((v) => v + 1)}>التالي</button>
          </div>
        )}
      </main>

      <Why />

      <section className="cta" id="contact">
        <p className="eyebrow">لنبدأ حواراً</p>
        <h2>مشروعك القادم<br />يبدأ <em>بفكرة.</em></h2>
        <div className="cta-actions">
          <a className="pill" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">واتساب <bdi dir="ltr">{SITE.phoneLabel}</bdi></a>
          <a className="pill" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </div>
      </section>

      <Footer projects={featured} onOpenProject={openProject} />
      <PropertyModal key={slug || 'closed'} property={selected} onClose={closeProject} />
    </div>
  );
}
