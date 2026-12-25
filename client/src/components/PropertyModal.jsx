import { useEffect, useState } from 'react';
import { SITE } from '../siteInfo';
import { fetchProject, fetchUnits, sendInquiry, errorMessage, mediaUrl, types, statuses, money } from '../Services/Api';

export default function PropertyModal({ property, onClose }) {
  const [photo, setPhoto] = useState(null);
  const [project, setProject] = useState(null);
  const [units, setUnits] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!property) return;
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError('');
      try {
        const detail = await fetchProject(property.slug, controller.signal);
        const result = await fetchUnits(detail._id, page, controller.signal);
        if (!controller.signal.aborted) {
          setProject(detail);
          setUnits(result.data);
          setPages(result.pagination.pages);
        }
      } catch (e) {
        if (!controller.signal.aborted) setError(errorMessage(e));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [property, page, retry]);

  useEffect(() => {
    if (!property) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (e) => { if (e.key === 'Escape' && !sending) onClose(); };
    window.addEventListener('keydown', close);
    return () => { document.body.style.overflow = old; window.removeEventListener('keydown', close); };
  }, [property, onClose, sending]);

  if (!property) return null;

  async function submit(e) {
    e.preventDefault();
    if (sending) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    if (!values.email) delete values.email;
    setSending(true);
    setSubmitError('');
    try {
      await sendInquiry({ ...values, projectId: project._id });
      setSent(true);
    } catch (err) {
      setSubmitError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  const goToTour = () => document.getElementById('tour')?.scrollIntoView({ behavior: 'smooth' });
  const fullscreenTour = () => document.getElementById('tour-frame')?.requestFullscreen?.();
  const goToForm = () => document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth' });
  const hasTour = project?.tourUrl?.startsWith('https://');
  const stats = project && [
    ['عدد الوحدات', project.totalUnits],
    ['يبدأ من', project.priceFrom > 0 ? money(project.priceFrom) : 'تواصل معنا'],
    ['المدينة', project.city],
    ['الحالة', statuses[project.status]],
  ];

  return (
    <div className="overlay wide" dir="rtl">
      <section role="dialog" aria-modal="true" aria-label="تفاصيل المشروع" className="dialog project-page">
        <button className="pp-close" aria-label="إغلاق" disabled={sending} onClick={onClose}>✕</button>

        {loading ? (
          <p className="pp-pad" role="status">جاري تحميل التفاصيل…</p>
        ) : error ? (
          <div className="pp-pad" role="alert">{error}<button className="action" onClick={() => setRetry((v) => v + 1)}>إعادة المحاولة</button></div>
        ) : project && (
          <>
            <div className="pp-banner">
              <img src={mediaUrl(photo || project.image)} alt={project.name} />
              <div className="pp-banner-text">
                <p>{project.location.address} · {types[project.type]}</p>
                <h2>{project.name}</h2>
                {hasTour && <button className="pp-btn tour-btn" onClick={goToTour}>جولة افتراضية 3D ↓</button>}
              </div>
            </div>

            <div className="pp-about">
              <div className="pp-about-grid">
                <div>
                  <p className="pp-eyebrow">عن المشروع</p>
                  <h3 className="pp-sub">{types[project.type]}</h3>
                  <p className="pp-desc">{project.description}</p>
                  <dl className="pp-facts">
                    <div><dt>نوع المشروع</dt><dd>{types[project.type]}</dd></div>
                    <div><dt>العنوان</dt><dd>{project.location.address}</dd></div>
                  </dl>
                  {project.features?.length > 0 && (
                    <ul className="pp-features">{project.features.map((v, i) => <li key={i}>{v}</li>)}</ul>
                  )}
                </div>
                <div>
                  <dl className="pp-stats">
                    {stats.map(([label, value]) => (
                      <div key={label}><dd>{value}</dd><dt>{label}</dt></div>
                    ))}
                  </dl>
                  <div className="pp-buttons">
                    <button className="pp-btn" onClick={goToForm}>سجّل اهتمامك</button>
                    <a className="pp-btn" href={`https://www.google.com/maps?q=${project.location.latitude},${project.location.longitude}`} target="_blank" rel="noopener noreferrer">الموقع على الخريطة</a>
                  </div>
                </div>
              </div>
            </div>

            {project.gallery?.length > 1 && (
              <div className="pp-gallery">
                {project.gallery.map((url, i) => (
                  <button key={url} aria-label={`صورة المشروع ${i + 1}`} onClick={() => { setPhoto(url); document.querySelector('.project-page')?.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    <img src={mediaUrl(url)} alt={`صورة ${i + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
            )}

            {hasTour && (
              <section className="pp-tour" id="tour">
                <p className="pp-eyebrow">جولة افتراضية</p>
                <h3 className="pp-title">تجوّل داخل المشروع<br />كأنك هناك.</h3>
                <div className="pp-tour-frame" id="tour-frame">
                  <iframe
                    title={`جولة 3D: ${project.name}`}
                    src={project.tourUrl}
                    loading="lazy"
                    allow="fullscreen; xr-spatial-tracking; accelerometer; gyroscope"
                    allowFullScreen
                    sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
                <div className="pp-buttons">
                  <button className="pp-btn" onClick={fullscreenTour}>ملء الشاشة</button>
                  <a className="pp-btn" href={project.tourUrl} target="_blank" rel="noopener noreferrer">فتح في نافذة جديدة</a>
                </div>
              </section>
            )}

            <div className="pp-pad">
              <h3 className="pp-title">وحدات المشروع</h3>
              {!units.length ? <p>لم تُضف وحدات لهذا المشروع بعد.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr>{['الوحدة', 'النوع', 'المساحة', 'السعر', 'غرف / حمامات', 'الحالة'].map((t) => <th key={t}>{t}</th>)}</tr></thead>
                    <tbody>
                      {units.map((u) => (
                        <tr key={u._id}>
                          <td>{u.unitNumber}</td><td>{types[u.type]}</td><td>{u.area} م²</td><td>{money(u.price)}</td>
                          <td>{u.bedrooms} / {u.bathrooms}</td>
                          <td>{{ available: 'متاحة', reserved: 'محجوزة', sold: 'مباعة' }[u.status]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {pages > 1 && (
                <div className="pp-pager">
                  <button disabled={page <= 1} onClick={() => setPage((v) => v - 1)}>السابق</button>
                  <span>{page}/{pages}</span>
                  <button disabled={page >= pages} onClick={() => setPage((v) => v + 1)}>التالي</button>
                </div>
              )}

            </div>

            <section
              className="pp-register"
              id="inquiry"
              style={{ backgroundImage: `url("${mediaUrl(project.gallery?.length ? project.gallery[project.gallery.length - 1] : project.image)}")` }}
            >
              <div className="pp-card">
                <h3>سجّل اهتمامك</h3>
                <p>لأي استفسار عن مشاريع أثر يمكنك الاتصال على <a href={`tel:${SITE.phone}`} dir="ltr">{SITE.phoneLabel}</a> أو إرسال بياناتك هنا وسنتواصل معك.</p>
                {sent ? (
                  <p role="status" className="text-emerald-700">تم إرسال استفسارك بنجاح، وسيتواصل معك الفريق.</p>
                ) : (
                  <form onSubmit={submit} className="pp-form">
                    <label>الاسم<input name="name" className="field" maxLength={120} required autoComplete="name" /></label>
                    <label>رقم الجوال<input name="phone" className="field" type="tel" dir="ltr" placeholder="+966 5X XXX XXXX" minLength={7} maxLength={20} required autoComplete="tel" /></label>
                    <label>البريد الإلكتروني (اختياري)<input name="email" type="email" className="field" dir="ltr" autoComplete="email" /></label>
                    <label>رسالتك<textarea name="message" className="field" maxLength={3000} rows={3} required /></label>
                    {submitError && <p role="alert">{submitError}</p>}
                    <button className="pp-btn" disabled={sending}>{sending ? 'جاري الإرسال…' : 'إرسال الاستفسار'}</button>
                    <small>بإرسال رسالتك فإنك توافق على التواصل معك بخصوص هذا المشروع.</small>
                  </form>
                )}
              </div>
            </section>
          </>
        )}
      </section>
    </div>
  );
}
