import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { Button, Glass, Sheet, Toolbar } from 'glisse';
import {
  Check,
  ChevronRight,
  DownloadCloud,
  Github,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Sun,
} from 'lucide-react';
import profileImg from '../assets/profile.webp';
import { site } from '../config/site';

const navItems = [
  { label: 'ABOUT', id: 'about' },
  { label: 'PROJECTS', id: 'projects' },
  { label: 'SKILLS', id: 'skills' },
  { label: 'EDUCATION', id: 'education' },
  { label: 'CONTACT', id: 'contact' }
] as const;

const Header = ({ onThemeToggle, isProject }: { onThemeToggle: () => void; isProject?: boolean }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(isProject ? '' : 'about');
  const [emailCopied, setEmailCopied] = useState(false);
  const overrideRef = useRef(false);
  const settleRef = useRef(0);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = site.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  const downloadCv = () => {
    const link = document.createElement('a');
    link.href = site.cvPath;
    link.download = '';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const holdActiveOverride = () => {
    overrideRef.current = true;
    clearTimeout(settleRef.current);
    settleRef.current = window.setTimeout(() => {
      overrideRef.current = false;
    }, 900);
  };

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    holdActiveOverride();
  };

  const handleMobileNavClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    setActiveSection(id);
    holdActiveOverride();
    setMenuOpen(false);

    // On the home page, close the sheet first, then smooth-scroll ourselves.
    // On project pages, let the browser follow /#id back home.
    if (isProject) return;
    event.preventDefault();
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname === '/') {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (isProject) {
      setActiveSection('');
      return;
    }

    const updateActiveSection = () => {
      if (overrideRef.current) return;

      const scrollPos = window.scrollY + 120;
      let current = 'about';
      let closestDistance = Infinity;

      navItems.forEach((item) => {
        const section = document.getElementById(item.id);
        if (!section) return;

        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        if (sectionTop <= scrollPos) {
          const distance = scrollPos - sectionTop;
          if (distance < closestDistance) {
            closestDistance = distance;
            current = item.id;
          }
        }
      });

      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      clearTimeout(settleRef.current);
    };
  }, [isProject]);

  const renderActions = () => (
    <Toolbar
      aria-label="Header actions"
      items={[
        [
          { label: 'GitHub', icon: <Github />, href: site.github, target: '_blank' },
          { label: 'LinkedIn', icon: <Linkedin />, href: site.linkedin, target: '_blank' },
          {
            label: emailCopied ? 'Email copied' : 'Copy email',
            icon: emailCopied ? <Check className="text-emerald-400" /> : <Mail />,
            onSelect: copyEmail,
          },
          {
            label: 'Toggle color theme',
            icon: (
              <>
                <Sun className="theme-icon theme-icon-sun" aria-hidden="true" />
                <Moon className="theme-icon theme-icon-moon" aria-hidden="true" />
              </>
            ),
            onSelect: onThemeToggle,
          },
          {
            label: 'Download CV',
            icon: <DownloadCloud />,
            onSelect: downloadCv,
          },
        ],
      ]}
    />
  );

  return (
    <motion.header
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <a href="/" onClick={handleHomeClick} className="shrink-0" aria-label="Mohammad Baghersad — home">
          <Glass className="flex items-center gap-3 px-2 py-1.5 pr-4" style={{ borderRadius: 999 }}>
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-brand-purple-light/30 bg-brand-purple glow-purple">
              <img src={profileImg} alt={site.name} className="h-full w-full object-cover" />
            </div>
            <div className="hidden -mt-0.5 text-left sm:block">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-white">{site.name.toUpperCase()}</p>
              <p className="text-[9px] font-mono uppercase tracking-[0.18em] text-brand-silver/50">{site.title}</p>
            </div>
          </Glass>
        </a>

        <Glass className="hidden p-1 lg:block" style={{ borderRadius: 999 }}>
          <nav
            className="flex items-center gap-1 text-[11px] font-semibold tracking-[0.18em] text-brand-silver/60"
            aria-label="Main navigation"
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`/#${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative isolate rounded-full px-3.5 py-1.5 transition-colors ${
                    active ? 'text-white' : 'hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 -z-10 rounded-full border border-brand-purple-light/20 bg-brand-purple/25"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>
        </Glass>

        <div className="hidden items-center gap-2 lg:flex">
          {renderActions()}
        </div>

        <div className="lg:hidden">
          <Button
            variant="glass"
            size="lg"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={menuOpen}
            icon={<Menu />}
          />
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {emailCopied ? 'Email copied to clipboard' : ''}
      </span>

      <Sheet
        open={menuOpen}
        onOpenChange={setMenuOpen}
        title="Navigation"
        closeButton
        fullWidth
      >
        <nav className="flex flex-col gap-2.5 pb-2" aria-label="Mobile navigation">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(event) => handleMobileNavClick(event, item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-sm font-semibold tracking-[0.2em] transition-colors ${
                  active
                    ? 'border-brand-purple-light/30 bg-brand-purple/15 text-white'
                    : 'border-white/10 bg-white/5 text-brand-silver/70 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                <ChevronRight size={16} aria-hidden="true" />
              </a>
            );
          })}
        </nav>

        <div className="mt-5 flex justify-center">{renderActions()}</div>
      </Sheet>
    </motion.header>
  );
};

export default Header;
