import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import './App.css';
import './components/shared/modal.css';
import Castle from './components/castle/Castle';
import Header from './components/header/Header';
import Home from './components/home/Home';
import Incursion from './components/incursion/Incursion';
import About from './components/about/About';
import Skills from './components/skills/Skills';
import Qualification from './components/qualification/Qualification';
import Certifications from './components/certifications/Certifications';
import Contact from './components/contact/Contact';
import Footer from './components/footer/Footer';
import ScrollUp from './components/scrollup/ScrollUp';
import useScrollReveal from './components/shared/useScrollReveal';
import Story from './components/story/Story';
import Portfolio from './components/projects/Portfolio';
import loadProjectPage from './components/projects/loadProjectPage';
import Blog from './components/blog/Blog';
import BlogPost from './components/blog/BlogPost';
import { blogPosts } from './data/blog';
import { projects } from './data/projects';

const ProjectPage = lazy(loadProjectPage);

const STORY_HASH = '#/story';
const BLOG_HASH = '#/blog/';
const PROJECT_HASH = '#/projects/';

// The separate page the URL points to, or null for the home page
const getPage = () => {
  const { hash } = window.location;
  if (hash === STORY_HASH) return STORY_HASH;
  const isPost = blogPosts.some(({ slug }) => hash === BLOG_HASH + slug);
  const isProject = projects.some(({ id }) => hash === PROJECT_HASH + id);
  return isPost || isProject ? hash : null;
};

const App = () => {
  const [page, setPage] = useState(getPage);
  const previousPage = useRef(page);
  const post = blogPosts.find(({ slug }) => page === BLOG_HASH + slug);
  const project = projects.find(({ id }) => page === PROJECT_HASH + id);

  useLayoutEffect(() => {
    const onHashChange = () => setPage(getPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useScrollReveal(!page);

  // After swapping pages, start the new page at the top, or jump to the linked home section.
  // The browser's back button can return to a URL with no section, so posts and projects
  // fall back to their own list.
  useLayoutEffect(() => {
    const cameFrom = previousPage.current || '';
    const listId = (cameFrom.startsWith(BLOG_HASH) && 'blog') || (cameFrom.startsWith(PROJECT_HASH) && 'portfolio') || '';
    previousPage.current = page;
    const id = window.location.hash.slice(1) || listId;
    const target = !page && id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page]);

  return (
    <>
      <Castle active={page === STORY_HASH} />
      <Header/>
      <main className='main'>
        {page === STORY_HASH && <Story />}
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
            <Skills />
            <Qualification />
            <Portfolio />
            <Certifications />
            <Blog />
            <Contact />
          </>
        )}
      </main>
      <Footer />
      <Incursion hidden={page === STORY_HASH} />
      {page === STORY_HASH && <ScrollUp />} {/* elsewhere the corner planet does this */}
    </>
  );
}

export default App;
