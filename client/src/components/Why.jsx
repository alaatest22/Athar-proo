const icons = {
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  pin: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></>,
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></>,
  chat: <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />,
  check: <><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>,
};

const reasons = [
  ['star', 'تصميم يبدأ من الإنسان', 'نفهم طريقة عيشك واحتياجك قبل أن نرسم أول خط.'],
  ['pin', 'موقع مدروس', 'نختار الموقع والاتجاه والإطلالة بعناية لتخدم المشروع.'],
  ['shield', 'جودة في التنفيذ', 'خامات وتفاصيل تُنفَّذ بدقة وتدوم طويلاً.'],
  ['tag', 'وضوح في الأسعار', 'أسعار ومساحات وحالة كل وحدة ظاهرة أمامك.'],
  ['chat', 'استشارة مباشرة', 'فريقنا يرد على استفسارك ويرافقك في القرار.'],
  ['check', 'متابعة بعد التسليم', 'علاقتنا لا تنتهي عند تسليم المفاتيح.'],
];

export default function Why() {
  return (
    <section className="why" id="why">
      <div className="section">
        <p className="eyebrow">لماذا أثر</p>
        <h2>ستة أسباب.<br /><em>ثقة واحدة.</em></h2>
        <div className="why-grid">
          {reasons.map(([icon, title, text]) => (
            <div key={title} className="why-item">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[icon]}</svg>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
