import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import './App.css';
import './components/shared/modal.css';
import Castle from './components/castle/Castle';
import Header from './components/header/Header';
import Home from './components/home/Home';
import BackToTop from './components/runeseal/BackToTop';
import About from './components/about/About';
import Skills from './components/skills/Skills';
import Qualification from './components/qualification/Qualification';
import Certifications from './components/certifications/Certifications';
import Contact from './components/contact/Contact';
import ScrollUp from './components/scrollup/ScrollUp';
import useScrollReveal from './components/shared/useScrollReveal';
import Story from './components/story/Story';
import Portfolio from './components/projects/Portfolio';
import loadProjectPage from './components/projects/loadProjectPage';
import Blog from './components/blog/Blog';
import BlogPost from './components/blog/BlogPost';
import AllPosts from './components/blog/AllPosts';
import { blogPosts } from './data/blog';
import { projects } from './data/projects';

const LazyProjectPage = lazy(loadProjectPage);
let LoadedProjectPage = null; // set once its code is here, so the page can appear without a blank moment
const MAX_WAIT_MS = 500; // for that code, before opening the page the plain way

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const STORY_HASH = '#/story';
const ALL_POSTS_HASH = '#/blog';
const BLOG_HASH = '#/blog/';
const PROJECT_HASH = '#/projects/';

// The separate page the URL points to, or null for the home page
const getPage = () => {
  const { hash } = window.location;
  if (hash === STORY_HASH || hash === ALL_POSTS_HASH) return hash;
  const isPost = blogPosts.some(({ slug }) => hash === BLOG_HASH + slug);
  const isProject = projects.some(({ id }) => hash === PROJECT_HASH + id);
  return isPost || isProject ? hash : null;
};

// Opens a project page by growing the clicked card's cover into the gallery. Based on Aceternity UI's
// Expandable Card. Browsers without view transitions simply switch pages.
const openFromCard = async (hash, show) => {
  const cover = document.querySelector(`.project__card a[href="${hash}"]`)?.closest('.project__card').querySelector('.project__cover');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (cover && !calm && document.startViewTransition) {
    const load = loadProjectPage().then((module) => { LoadedProjectPage = module.default; }).catch(() => {});
    await Promise.race([load, wait(MAX_WAIT_MS)]);
    if (window.location.hash !== hash) return; // the visitor has already moved on
    if (LoadedProjectPage) {
      cover.style.viewTransitionName = 'project-cover';
      const transition = document.startViewTransition(() => {
        cover.style.viewTransitionName = '';
        flushSync(show);
      });
      transition.ready.catch(() => {}); // skipped, for example in a background tab: the page still opens
      return;
    }
  }
  show();
};

const App = () => {
  const [page, setPage] = useState(getPage);
  const previousPage = useRef(page);
  const post = blogPosts.find(({ slug }) => page === BLOG_HASH + slug);
  const project = projects.find(({ id }) => page === PROJECT_HASH + id);

  useLayoutEffect(() => {
    const onHashChange = () => {
      const next = getPage();
      const show = () => setPage(next);
      if (next?.startsWith(PROJECT_HASH)) openFromCard(next, show);
      else show();
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const ProjectPage = LoadedProjectPage || LazyProjectPage;

  useScrollReveal(!page);

  // After swapping pages, start the new page at the top, or jump to the linked home section.
  // The browser's back button can return to a URL with no section, so posts and projects
  // fall back to their own list.
  useLayoutEffect(() => {
    const cameFrom = previousPage.current || '';
    const listId = (cameFrom.startsWith(ALL_POSTS_HASH) && 'blog') || (cameFrom.startsWith(PROJECT_HASH) && 'portfolio') || '';
    previousPage.current = page;
    const id = window.location.hash.slice(1) || listId;
    const target = !page && id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page]);

  return (
    <>
      <Castle active={page === STORY_HASH} />
      <Header page={page} />
      <main className='main'>
        {page === STORY_HASH && <Story />}
        {page === ALL_POSTS_HASH && <AllPosts />}
        {post && <BlogPost post={post} />}
        {project && (
          <Suspense fallback={null}>
            <ProjectPage project={project} key={project.id} />
          </Suspense>
        )}
        {!page && (
          <>
            <Home />
            <About />
            <Qualification />
            <Portfolio />
            <Skills />
            <Certifications />
            <Blog />
          </>
        )}
      </main>
      <Contact />
      {page === STORY_HASH ? <ScrollUp /> : <BackToTop />}
    </>
  );
}

export default App;
