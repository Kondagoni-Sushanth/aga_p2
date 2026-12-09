import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Sparkles, Play, Heart, Menu, X } from 'lucide-react';

const LINKS = [
  { href: 'home', label: 'Home', icon: <Home size={16} /> },
  { href: 'ai-technology', label: 'AI Technology', icon: <Sparkles size={16} /> },
  { href: 'studio', label: 'Play', icon: <Play size={16} /> },
  { href: 'impact', label: 'Impact', icon: <Heart size={16} /> },
];

export function Nav({ page, onNavigate }: { page: string; onNavigate: (href: string) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigate = (href: string) => {
    setOpen(false);
    onNavigate(href);
  };

  return (
    <nav className={'nav' + (scrolled ? ' nav-scrolled' : '')}>
      <button className="nav-brand" onClick={() => navigate('home')}>
        <span className="nav-logo">M</span>
        MIKO
      </button>

      <div className="nav-links">
        {LINKS.map((link) => (
          <button
            key={link.href}
            className={'nav-link' + (page === link.href ? ' nav-link-active' : '')}
            onClick={() => navigate(link.href)}
          >
            {link.icon}
            {link.label}
            {page === link.href && <motion.span layoutId="nav-indicator" className="nav-indicator" />}
          </button>
        ))}
      </div>

      <div className="nav-right">
        <button className="btn-primary nav-cta" onClick={() => navigate('studio')}>
          Try MIKO
        </button>
        <button className="nav-burger" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <motion.div className="nav-mobile" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          {LINKS.map((link) => (
            <button key={link.href} onClick={() => navigate(link.href)}>
              {link.icon}
              {link.label}
            </button>
          ))}
          <button className="nav-mobile-cta" onClick={() => navigate('studio')}>
            Try MIKO
          </button>
        </motion.div>
      )}
    </nav>
  );
}
