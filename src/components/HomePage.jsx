import React, { useEffect, useMemo, useState } from 'react';
import { LESSONS } from '../data/lessons.js';
import { loadSavedScore } from '../utils/quizEngine.js';

export default function HomePage({ onNavigate }) {
  const [scores, setScores] = useState(() => {
    const map = {};
    LESSONS.forEach((l) => {
      map[l.id] = loadSavedScore(l.id);
    });
    return map;
  });

  const refreshScores = () => {
    const map = {};
    LESSONS.forEach((l) => {
      map[l.id] = loadSavedScore(l.id);
    });
    setScores(map);
  };

  useEffect(() => {
    document.title = 'Ôn Thi KTHP - Lịch Sử Đảng Cộng Sản Việt Nam 2026';
    refreshScores();
    if (window.location.hash === '#roadmap') {
      setTimeout(() => {
        const el = document.getElementById('roadmap');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
    window.addEventListener('pageshow', refreshScores);
    window.addEventListener('storage', refreshScores);
    return () => {
      window.removeEventListener('pageshow', refreshScores);
      window.removeEventListener('storage', refreshScores);
    };
  }, []);

  const stats = useMemo(() => {
    let completedCount = 0;
    let firstUnfinished = LESSONS[0].id;
    let foundUnfinished = false;

    LESSONS.forEach((l) => {
      const s = scores[l.id];
      if (s && typeof s.score === 'number') {
        completedCount++;
      } else if (!foundUnfinished) {
        firstUnfinished = l.id;
        foundUnfinished = true;
      }
    });

    const targetLessonId = foundUnfinished ? firstUnfinished : LESSONS[0].id;
    let ctaText = 'Bắt đầu ôn tập →';
    if (completedCount > 0 && foundUnfinished) {
      ctaText = `Tiếp tục Bài ${targetLessonId} →`;
    } else if (completedCount === LESSONS.length) {
      ctaText = 'Ôn tập lại Bài 1 →';
    }

    return {
      completedCount,
      targetLessonId,
      ctaText,
    };
  }, [scores]);

  return (
    <div className="app-shell">
      <header className="nav-wrapper">
        <nav className="nav-glass-bar">
          <a
            href="#/"
            className="logo-link"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <div className="logo-icon-box">Đ</div>
            <div className="logo-text-col">
              <span className="logo-main-title">LSĐ - CSVN</span>
              <span className="logo-sub-title">Ôn Thi KTHP 2026</span>
            </div>
          </a>

          <a
            href={`#/bai/${stats.targetLessonId}`}
            className="btn-nav-start"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/bai/${stats.targetLessonId}`);
            }}
          >
            {stats.ctaText}
          </a>
        </nav>
      </header>

      <main className="layout-container">
        {/* Minimal Hero */}
        <section className="hero-minimal">
          <div className="hero-minimal-text">
            <span className="hero-kicker">Lịch Sử Đảng Cộng Sản Việt Nam · 250 câu hỏi</span>
            <h1 className="hero-title">Ngân hàng câu hỏi ôn thi KTHP</h1>
            <p className="hero-desc">
              Luyện tập trắc nghiệm, Đúng/Sai và kéo thả theo 6 chuyên đề.
            </p>
          </div>

          <div className="hero-actions">
            <a
              href={`#/bai/${stats.targetLessonId}`}
              className="btn-primary-solid"
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/bai/${stats.targetLessonId}`);
              }}
            >
              {stats.ctaText}
            </a>
          </div>
        </section>

        {/* Clean 2-Column Lessons Grid */}
        <section className="section-block" id="roadmap">
          <div className="section-head">
            <h2 className="section-title">Danh sách 6 bài học</h2>
            <span className="section-sub">
              {stats.completedCount}/{LESSONS.length} bài đã hoàn thành
            </span>
          </div>

          <div className="lessons-grid">
            {LESSONS.map((lesson) => {
              const saved = scores[lesson.id];
              const isDone = Boolean(saved && typeof saved.score === 'number');
              const score = isDone ? saved.score : 0;
              const pct = isDone
                ? typeof saved.pct === 'number'
                  ? saved.pct
                  : Math.round((score / lesson.questionCount) * 100)
                : 0;

              return (
                <a
                  key={lesson.id}
                  href={`#/bai/${lesson.id}`}
                  className={`lesson-card${isDone ? ' completed' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/bai/${lesson.id}`);
                  }}
                >
                  <div className="lesson-card-top">
                    <span className="lesson-code">{lesson.orderLabel}</span>
                    <span className={`lesson-badge ${isDone ? 'done' : 'ready'}`}>
                      {isDone
                        ? `✓ ${score}/${lesson.questionCount} (${pct}%)`
                        : 'Chưa làm'}
                    </span>
                  </div>

                  <h3 className="lesson-card-title">{lesson.title}</h3>
                  <p className="lesson-card-desc">{lesson.description}</p>

                  <div className="lesson-progress-line">
                    <div
                      className="lesson-progress-fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isDone ? 'var(--success)' : lesson.accentColor,
                      }}
                    />
                  </div>

                  <div className="lesson-card-foot">
                    <span>
                      {lesson.questionCount} câu · {lesson.typeSummary}
                    </span>
                    <span className="lesson-cta">
                      {isDone ? 'Làm lại →' : 'Làm bài →'}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
