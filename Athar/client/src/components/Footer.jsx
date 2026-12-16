import { SITE } from '../siteInfo';

export default function Footer({ projects = [], onOpenProject }) {
  const { social, offices } = SITE;
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <h3>مشاريع أثر</h3>
            {projects.slice(0, 6).map((p) => (
              <button key={p._id} className="flink" onClick={() => onOpenProject?.(p)}>{p.name}</button>
            ))}
            <a className="btn-outline" href="#projects">عرض الكل</a>
          </div>
          <div>
            <h3>عن أثر</h3>
            <a className="flink" href="#about">من نحن</a>
            <a className="flink" href="#why">لماذا أثر</a>
            <a className="flink" href="#home">الرئيسية</a>
          </div>
          <div>
            <h3>تواصل معنا</h3>
            <a className="flink" href={`tel:${SITE.phone}`} dir="ltr">{SITE.phoneLabel}</a>
            <a className="flink" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">واتساب</a>
            <a className="flink" href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </div>
          {social.length > 0 && (
            <div>
              <h3>تابعنا على</h3>
              {social.map((s) => <a key={s.url} className="flink" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
            </div>
          )}
        </div>

        {offices.length > 0 && (
          <div className="footer-offices">
            {offices.map((o) => (
              <div key={o.city}>
                <h4>{o.city}</h4>
                <p>{o.address}</p>
                {o.mapUrl && <a className="btn-outline" href={o.mapUrl} target="_blank" rel="noopener noreferrer">اتجاهات الوصول</a>}
              </div>
            ))}
          </div>
        )}

        <div className="footer-bottom">
          <a className="brand" href="#home"><strong>أثر</strong><span>ATHAR</span></a>
          <span>© {new Date().getFullYear()} أثر. جميع الحقوق محفوظة.</span>
          <a href="#home">العودة إلى الأعلى ↑</a>
        </div>
      </div>
    </footer>
  );
}
