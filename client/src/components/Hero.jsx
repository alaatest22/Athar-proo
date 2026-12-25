import { useEffect, useState } from 'react';
import { types, mediaUrl } from '../Services/Api';
import { cover, imageError } from '../media';

export default function Hero({ featured, onOpen }) {
  const [slide, setSlide] = useState(0);
const n = (featured || []).length;
  const i = n ? slide % n : 0;
  const active = n ? featured[i] : null;
  const upNext = Array.from({ length: Math.min(4, Math.max(n - 1, 0)) }, (_, o) => (i + 1 + o) % n);

  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setSlide((v) => v + 1), 7000);
    return () => clearInterval(t);
  }, [n, slide]);

  return (
    <section className="hero" id="home" aria-label="المشاريع المميزة">
      <img
        key={active?._id || 'cover'}
        className="hero-img"
        src={active ? mediaUrl(active.image) : cover}
        alt={active?.name || 'عمارة معاصرة'}
        onError={imageError}
      />
      <div className="hero-shade" />
      <div className="hero-body">
        <h1 className="display">نصمّم اليوم<br />أثراً للغد.</h1>
        {active ? (
          <div className="hero-project">
            <p><strong>{active.name}</strong><span>{active.city} · {types[active.type]}</span></p>
            <button className="btn-line" onClick={() => onOpen(active)}>اكتشف المشروع <span>←</span></button>
          </div>
        ) : (
          <a className="btn-line" href="#projects">اكتشف مشاريعنا <span>←</span></a>
        )}
      </div>
      {n > 1 && (
        <div className="hero-dots">
          {featured.map((p, k) => (
            <button key={p._id} className={k === i ? 'on' : ''} aria-label={`المشروع ${k + 1}`} aria-current={k === i} onClick={() => setSlide(k)} />
          ))}
        </div>
      )}
      {upNext.length > 0 && (
        <div className="hero-strip">
          {upNext.map((idx) => (
            <button key={featured[idx]._id} aria-label={`عرض ${featured[idx].name}`} onClick={() => setSlide(idx)}>
              <img src={mediaUrl(featured[idx].image)} alt="" onError={imageError} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
