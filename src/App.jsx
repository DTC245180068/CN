import React, { useCallback, useEffect, useState } from 'react';
import HomePage from './components/HomePage.jsx';
import QuizPage from './components/QuizPage.jsx';

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#/, '');
  const match = raw.match(/^\/bai\/(\d+)$/);
  if (match) {
    return { view: 'quiz', lessonId: Number(match[1]) };
  }
  return { view: 'home', lessonId: null };
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop((window.scrollY || document.documentElement.scrollTop) > 320);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigate = useCallback((path) => {
    const targetHash = path.startsWith('#') ? path : `#${path}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(parseHashRoute());
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <>
      {route.view === 'quiz' ? (
        <QuizPage lessonId={route.lessonId} onNavigate={navigate} />
      ) : (
        <HomePage onNavigate={navigate} />
      )}

      <button
        type="button"
        className={`btn-scroll-top${showScrollTop ? ' visible' : ''}`}
        title="Lên đầu trang"
        aria-label="Lên đầu trang"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        ↑
      </button>
    </>
  );
}

