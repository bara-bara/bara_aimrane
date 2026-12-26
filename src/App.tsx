import { useCallback, useEffect, useMemo, useState } from 'react';
import { About } from './components/site/About';
import { AiLab } from './components/site/AiLab';
import { BrandMarquee } from './components/site/BrandMarquee';
import { CaseStudies } from './components/site/CaseStudies';
import { Contact } from './components/site/Contact';
import { Faq } from './components/site/Faq';
import { FloatingWhatsApp } from './components/site/FloatingWhatsApp';
import { Footer } from './components/site/Footer';
import { Header } from './components/site/Header';
import { Hero } from './components/site/Hero';
import { Process } from './components/site/Process';
import { Services } from './components/site/Services';
import { Work } from './components/site/Work';
import { api } from './lib/api';
import { LanguageProvider } from './lib/i18n';
import { createSeedContent } from './lib/seed';
import type { ServiceKey, StudioContent } from './lib/types';
import { AdminPage } from './pages/AdminPage';
import { ProjectDetail } from './pages/ProjectDetail';

function readRoute(): { path: string; hash: string; serviceParam: string } {
  const params = new URLSearchParams(window.location.search);
  return {
    path: window.location.pathname || '/',
    hash: window.location.hash || '',
    serviceParam: params.get('service') || '',
  };
}

function StudioApp() {
  const [content, setContent] = useState<StudioContent>(() => createSeedContent());
  const [route, setRoute] = useState(() => readRoute());
  const [selectedService, setSelectedService] = useState<string>(() => readRoute().serviceParam);

  const loadContent = useCallback(async () => {
    try {
      const data = await api.getContent();
      setContent(data);
    } catch {
      // Fall back to bundled snapshot if API is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    const onPopState = () => {
      const next = readRoute();
      setRoute(next);
      if (next.serviceParam) setSelectedService(next.serviceParam);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (route.path === '/' && route.hash) {
      const timer = window.setTimeout(() => {
        const el = document.querySelector(route.hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [route.path, route.hash]);

  const navigate = useCallback((target: string) => {
    const [rawPath, hashPart] = target.split('#');
    const path = rawPath || '/';
    const hash = hashPart ? `#${hashPart}` : '';
    const nextUrl = `${path}${hash}`;

    window.history.pushState({}, '', nextUrl);
    setRoute({ path, hash, serviceParam: '' });

    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleInquireService = useCallback((serviceKey: ServiceKey) => {
    setSelectedService(serviceKey);
    const contactEl = document.querySelector('#contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/#contact');
    }
  }, [navigate]);

  const projectSlug = useMemo(() => {
    const match = route.path.match(/^\/work\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  }, [route.path]);

  const activeProject = useMemo(() => {
    if (!projectSlug) return { project: null, nextProject: null };
    const idx = content.projects.findIndex((p) => p.slug === projectSlug);
    if (idx === -1) return { project: null, nextProject: null };
    return {
      project: content.projects[idx],
      nextProject:
        content.projects.length > 1
          ? content.projects[(idx + 1) % content.projects.length]
          : null,
    };
  }, [content.projects, projectSlug]);

  if (route.path.startsWith('/admin')) {
    return (
      <AdminPage
        content={content}
        onContentChanged={loadContent}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="lux-vignette min-h-screen bg-[#080808] text-white">
      <Header onNavigate={navigate} currentPath={route.path} />

      {projectSlug ? (
        <ProjectDetail
          project={activeProject.project}
          nextProject={activeProject.nextProject}
          onNavigate={navigate}
        />
      ) : (
        <main>
          <Hero />
          <BrandMarquee projects={content.projects} />
          <About profile={content.profile} />
          <Services
            services={content.services}
            onInquireService={handleInquireService}
          />
          <Process />
          <Work
            projects={content.projects}
            onOpenProject={(slug) => navigate(`/work/${slug}`)}
          />
          <CaseStudies
            projects={content.projects}
            onOpenProject={(slug) => navigate(`/work/${slug}`)}
          />
          <AiLab items={content.lab} />
          <Faq />
          <Contact
            profile={content.profile}
            preselectedService={selectedService}
          />
        </main>
      )}

      <Footer
        profile={content.profile}
        onNavigate={navigate}
        currentPath={route.path}
      />

      <FloatingWhatsApp whatsappUrl={content.profile.whatsapp_url} />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <StudioApp />
    </LanguageProvider>
  );
}
