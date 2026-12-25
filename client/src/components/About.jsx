import { useEffect, useState } from 'react';
import { fetchProperties, mediaUrl } from '../Services/Api';
import { cover, imageError } from '../media';

function Counter({ to }) {
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [v, setV] = useState(0);
  useEffect(() => {
    if (reduce || !to) return;
    let raf, start;
    const step = (t) => {
      start ??= t;
      const p = Math.min((t - start) / 1400, 1);
      setV(Math.round(to * p));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, reduce]);
  return <>{new Intl.NumberFormat('ar-SA').format(reduce ? to : v)}</>;
}

export default function About({ featured, revision }) {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    const c = new AbortController();
    fetchProperties({ limit: 100 }, c.signal)
      .then((r) => {
        const d = r.data;
        setStats({
          projects: r.pagination.total,
          units: d.reduce((a, p) => a + p.totalUnits, 0),
          cities: new Set(d.map((p) => p.city)).size,
          ready: d.filter((p) => p.status === 'ready').length,
        });
      })
      .catch(() => {});
    return () => c.abort();
  }, [revision]);

const img = featured?.[1] || featured?.[0] || "";
  return (
    <section id="about" className="about">
      <div className="section about-grid">
        <div>
          <p className="eyebrow">عن أثر</p>
          <h2>من الفكرة،<br /><em>إلى تفاصيل تُعاش.</em></h2>
          <p className="body-copy">نؤمن أن العمارة تبدأ بفهم المكان والإنسان. نعرض هنا مشاريعنا ورؤيتنا في تصميم مساحات تجمع بين جمال التكوين، ووضوح الوظيفة، والاهتمام بكل تفصيلة.</p>
          <a href="#projects" className="solid-link">تعرّف على أعمالنا <span>←</span></a>
        </div>
        <div className="about-visual">
          <img src={img ? mediaUrl(img.image) : cover} alt="تفاصيل معمارية من معرض أثر" onError={imageError} />
        </div>
      </div>
      {stats && (
        <div className="stats" aria-label="أرقام أثر">
          <div><strong><Counter to={stats.projects} /></strong><span>مشروع</span></div>
          <div><strong><Counter to={stats.units} /></strong><span>وحدة</span></div>
          <div><strong><Counter to={stats.cities} /></strong><span>مدينة</span></div>
          <div><strong><Counter to={stats.ready} /></strong><span>مشروع جاهز</span></div>
        </div>
      )}
    </section>
  );
}
