/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProjectGallery from './components/ProjectGallery';
import ProjectDetail from './components/ProjectDetail';
import SkillsResearch from './components/SkillsResearch';
import Footer from './components/Footer';
import { projects } from './data/projects';
import { site } from './config/site';

const projectFromPath = (pathname: string) => {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) return null;
  return projects.find((project) => project.slug === match[1]) ?? null;
};

export default function App({ initialPath }: { initialPath?: string }) {
  const [activeProjectId, setActiveProjectId] = useState<number | null>(() => {
    const pathname = initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
    return projectFromPath(pathname)?.id ?? null;
  });
  const [savedScroll, setSavedScroll] = useState<number | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? null,
    [activeProjectId]
  );

  useEffect(() => {
    if (selectedProject) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedProject]);

  useEffect(() => {
    const syncProjectFromUrl = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#project-')) {
        const slug = hash.slice('#project-'.length);
        const matched = projects.find((project) => project.slug === slug);
        if (matched) {
          window.history.replaceState(null, '', `/projects/${matched.slug}`);
          setActiveProjectId(matched.id);
          return;
        }
      }

      setActiveProjectId(projectFromPath(window.location.pathname)?.id ?? null);
    };

    syncProjectFromUrl();
    window.addEventListener('hashchange', syncProjectFromUrl);
    window.addEventListener('popstate', syncProjectFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncProjectFromUrl);
      window.removeEventListener('popstate', syncProjectFromUrl);
    };
  }, []);

  useEffect(() => {
    const title = selectedProject ? `${selectedProject.title} — Mohammad Baghersad` : site.seoTitle;
    const description = selectedProject ? selectedProject.shortDescription : site.seoDescription;

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);

    const scriptId = 'project-jsonld';
    document.getElementById(scriptId)?.remove();

    if (!selectedProject) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: selectedProject.title,
      description: selectedProject.description,
      url: `${window.location.origin}/projects/${selectedProject.slug}`,
      image: `${window.location.origin}${selectedProject.image}`,
      keywords: selectedProject.tags.join(', '),
      author: {
        '@type': 'Person',
        name: 'Mohammad Baghersad',
        url: `${window.location.origin}/`,
      },
      isPartOf: { '@id': `${window.location.origin}/#website` },
    });
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [selectedProject]);

  const openProject = (projectId: number, slug: string) => {
    setSavedScroll(window.scrollY);
    window.history.pushState(null, '', `/projects/${slug}`);
    setActiveProjectId(projectId);
  };

  const closeProject = () => {
    window.history.pushState(null, '', '/');
    setActiveProjectId(null);
    if (savedScroll !== null) {
      window.scrollTo({ top: savedScroll, behavior: 'smooth' });
      setSavedScroll(null);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black text-brand-silver selection:bg-brand-purple/40">
      <Header
        isProject={Boolean(selectedProject)}
        onThemeToggle={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />
      <main>
        {!selectedProject && <Hero />}
        {selectedProject ? (
          <ProjectDetail project={selectedProject} onBack={closeProject} />
        ) : (
          <ProjectGallery onProjectSelect={openProject} />
        )}
        {!selectedProject && <SkillsResearch />}
      </main>
      {!selectedProject && <Footer />}
    </div>
  );
}
