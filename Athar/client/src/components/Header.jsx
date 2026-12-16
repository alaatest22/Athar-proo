import { useEffect, useState } from 'react';
import { SITE } from '../siteInfo';

const links = [
  ['#home', 'الرئيسية'],
  ['#projects', 'مشاريعنا'],
  ['#about', 'عن أثر'],
  ['#why', 'لماذا أثر'],
  ['#contact', 'تواصل معنا'],
];

const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export default function Header() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(() => window.scrollY > 60);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header${solid || open ? ' solid' : ''}`}>
      <a className="brand" href="#home" aria-label="أثر الرئيسية">
        <strong>أثر</strong>
        <span>ATHAR</span>
      </a>
      <nav className={`nav${open ? ' open' : ''}`} aria-label="القائمة الرئيسية">
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <div className="header-actions">
        <a className="icon-link" href={`tel:${SITE.phone}`} aria-label="اتصل بنا"><Icon><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" /></Icon></a>
        <a className="icon-link" href="#projects" aria-label="ابحث في المشاريع"><Icon><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></Icon></a>
        <a className="icon-link" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="واتساب"><Icon><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" /></Icon></a>
        <button className="menu-btn" aria-label="القائمة" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
      </div>
    </header>
  );
}
