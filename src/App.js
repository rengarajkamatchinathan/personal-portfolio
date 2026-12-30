import { useLayoutEffect, useState } from 'react';
import './App.css';
import Header from './components/header/Header';
import Home from './components/home/Home';
import About from './components/about/About';
import Skills from './components/skills/Skills';
import Services from './components/services/Services';
import Qualification from './components/qualification/Qualification';
import Certifications from './components/certifications/Certifications';
import Contact from './components/contact/Contact';
import Footer from './components/footer/Footer';
import ScrollUp from './components/scrollup/ScrollUp';
import Story from './components/story/Story';
import Portfolio from './components/projects/Portfolio';

const STORY_HASH = '#/story';

const App = () => {
  const [showStory, setShowStory] = useState(window.location.hash === STORY_HASH);

  useLayoutEffect(() => {
    const onHashChange = () => setShowStory(window.location.hash === STORY_HASH);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // After swapping pages, start the story at the top, or jump to the linked home section
  useLayoutEffect(() => {
    const id = window.location.hash.slice(1);
    const target = !showStory && id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [showStory]);

  return (
    <>
      <Header/>
      <main className='main'>
        {showStory ? <Story /> : (
          <>
            <Home />
            <About />
            <Skills />
            <Services />
            <Qualification />
            <Portfolio />
            <Certifications />
            <Contact />
          </>
        )}
      </main>
      <Footer />
      <ScrollUp />
    </>
  );
}

export default App;
