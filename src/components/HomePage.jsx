import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GRAND_TOTAL_QUESTIONS, LESSONS } from '../data/lessons.js';
import { clearAllScores, loadSavedScore } from '../utils/quizEngine.js';
import Footer from './Footer.jsx';
import { ConfirmModal } from './QuizModals.jsx';

function LessonMotif({ id }) {
  if (id === 1) {
    return (
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="18" fill="#e0e7ff" opacity="0.6" />
        <path
          d="M24 10V14M24 34V38M10 24H14M34 24H38M14.1 14.1L16.9 16.9M31.1 31.1L33.9 33.9M14.1 33.9L16.9 31.1M31.1 16.9L33.9 14.1"
          stroke="#4f46e5"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="8" fill="#4f46e5" />
        <circle cx="24" cy="24" r="4" fill="#ffffff" />
      </svg>
    );
  }
  if (id === 2) {
    return (
      <svg viewBox="0 0 48 48" fill="none">
        <rect x="8" y="36" width="32" height="4" rx="2" fill="#7c3aed" />
        <rect x="11" y="24" width="6" height="12" rx="1.5" fill="#c4b5fd" />
        <rect x="21" y="18" width="6" height="18" rx="1.5" fill="#7c3aed" />
        <rect x="31" y="12" width="6" height="24" rx="1.5" fill="#4f46e5" />
        <path d="M12 20L23 14L34 8L40 12" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 3) {
    return (
      <svg viewBox="0 0 48 48" fill="none">
        <path
          d="M24 10V38M14 16H34M14 16L9 26H19L14 16ZM34 16L29 26H39L34 16Z"
          stroke="#0284c7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="10" r="3" fill="#0284c7" />
        <rect x="16" y="38" width="16" height="3" rx="1.5" fill="#0284c7" />
      </svg>
    );
  }
  if (id === 4) {
    return (
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="16" cy="18" r="5" fill="#a7f3d0" stroke="#059669" strokeWidth="2" />
        <circle cx="32" cy="18" r="5" fill="#a7f3d0" stroke="#059669" strokeWidth="2" />
        <circle cx="24" cy="32" r="5" fill="#34d399" stroke="#059669" strokeWidth="2" />
        <path d="M16 18L32 18M16 18L24 32M32 18L24 32" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 5) {
    return (
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="16" stroke="#d97706" strokeWidth="2.5" />
        <ellipse cx="24" cy="24" rx="8" ry="16" stroke="#d97706" strokeWidth="2" />
        <path d="M8 24H40" stroke="#d97706" strokeWidth="2" />
        <circle cx="24" cy="24" r="3" fill="#f59e0b" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <path
        d="M12 24L24 14L36 24V36H12V24Z"
        fill="#ffe4e6"
        stroke="#e11d48"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M21 36V28H27V36" fill="#e11d48" />
      <path d="M24 10L27 12.5" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="24" cy="22" r="2.5" fill="#e11d48" />
    </svg>
  );
}

const NAV_TABS = [
  { id: 'top', label: 'Trang chủ', targetId: null },
  { id: 'roadmap', label: 'Khóa học', targetId: 'roadmap' },
  { id: 'dashboard', label: 'Tài nguyên', targetId: 'dashboard' },
  { id: 'guide', label: 'Hỗ trợ', targetId: 'guide' },
];

export default function HomePage({ onNavigate }) {
  const [scores, setScores] = useState(() => {
    const map = {};
    LESSONS.forEach((l) => {
      map[l.id] = loadSavedScore(l.id);
    });
    return map;
  });
  const [activeTab, setActiveTab] = useState('top');
  const [scrolled, setScrolled] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const tabsContainerRef = useRef(null);
  const indicatorRef = useRef(null);
  const manualScrollLockRef = useRef(false);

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
    const hash = window.location.hash.replace(/^#/, '');
    if (hash === 'roadmap' || hash === 'dashboard' || hash === 'guide') {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          setActiveTab(hash);
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    }
    window.addEventListener('pageshow', refreshScores);
    window.addEventListener('storage', refreshScores);
    return () => {
      window.removeEventListener('pageshow', refreshScores);
      window.removeEventListener('storage', refreshScores);
    };
  }, []);

  useEffect(() => {
    const updateIndicator = (animate = true) => {
      const container = tabsContainerRef.current;
      const indicator = indicatorRef.current;
      if (!container || !indicator) return;
      const activeEl = container.querySelector('.home-nav-item.active');
      if (!activeEl) return;
      const cRect = container.getBoundingClientRect();
      const tRect = activeEl.getBoundingClientRect();
      indicator.style.transition = animate
        ? 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), width 0.4s cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none';
      indicator.style.transform = `translateX(${tRect.left - cRect.left}px)`;
      indicator.style.width = `${tRect.width}px`;
      indicator.classList.add('ready');
    };

    updateIndicator(false);
    const onResize = () => updateIndicator(false);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [activeTab]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      setScrolled(y > 20);
      if (manualScrollLockRef.current) return;

      const sections = [
        { tab: 'guide', id: 'guide' },
        { tab: 'dashboard', id: 'dashboard' },
        { tab: 'roadmap', id: 'roadmap' },
      ];
      let nextTab = 'top';
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el) {
          const trueTop = el.getBoundingClientRect().top + window.scrollY;
          if (y >= trueTop - 250) {
            nextTab = s.tab;
            break;
          }
        }
      }
      setActiveTab(nextTab);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const stats = useMemo(() => {
    let completedCount = 0;
    let totalAnswered = 0;
    let totalCorrect = 0;
    let firstUnfinished = LESSONS[0].id;
    let foundUnfinished = false;

    LESSONS.forEach((l) => {
      const s = scores[l.id];
      if (s && typeof s.score === 'number') {
        completedCount++;
        totalAnswered += l.questionCount;
        totalCorrect += s.score;
      } else if (!foundUnfinished) {
        firstUnfinished = l.id;
        foundUnfinished = true;
      }
    });

    const targetLessonId = foundUnfinished ? firstUnfinished : LESSONS[0].id;
    let ctaText = '⚡ BẮT ĐẦU ÔN TẬP NGAY!';
    let midCtaText = 'BẮT ĐẦU ÔN TẬP NGAY!';
    if (completedCount > 0 && foundUnfinished) {
      ctaText = `⚡ TIẾP TỤC BÀI ${targetLessonId} →`;
      midCtaText = `⚡ TIẾP TỤC BÀI ${targetLessonId} →`;
    } else if (completedCount === LESSONS.length) {
      ctaText = '⚡ ÔN TẬP LẠI BÀI 1 →';
      midCtaText = '⚡ ÔN TẬP LẠI BÀI 1 →';
    }

    const accRate =
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;

    return {
      completedCount,
      totalAnswered,
      accRate,
      targetLessonId,
      ctaText,
      midCtaText,
    };
  }, [scores]);

  const scrollToSection = (tabId, targetId) => {
    manualScrollLockRef.current = true;
    setActiveTab(tabId);
    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    setTimeout(() => {
      manualScrollLockRef.current = false;
    }, 900);
  };

  return (
    <div className="app-shell">
      <div className="layout-container nav-wrapper">
        <nav className={`nav-glass-bar${scrolled ? ' scrolled' : ''}`}>
          <a
            href="#/"
            className="logo-link"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('top', null);
            }}
          >
            <div className="logo-icon-box">Đ</div>
            <div className="logo-text-col">
              <span className="logo-main-title">LSĐ - CSVN</span>
              <span className="logo-sub-title">Lịch Sử Đảng Cộng Sản Việt Nam</span>
            </div>
          </a>

          <div className="home-nav-links-pill" ref={tabsContainerRef}>
            <span className="nav-tab-indicator" ref={indicatorRef} />
            {NAV_TABS.map((t) => (
              <a
                key={t.id}
                href={`#${t.targetId || ''}`}
                className={`home-nav-item${activeTab === t.id ? ' active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(t.id, t.targetId);
                }}
              >
                {t.label}
              </a>
            ))}
          </div>

          <div className="home-nav-right-actions">
            <a
              href="#roadmap"
              className="btn-purple-glow"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('roadmap', 'roadmap');
              }}
            >
              <span>🎓 Ôn Thi KTHP 2026</span>
            </a>
            <a
              href="#dashboard"
              className="nav-user-chip"
              title="Bảng điều khiển cá nhân"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('dashboard', 'dashboard');
              }}
            >
              <div className="user-avatar-mini">👤</div>
              <span className="pulse-dot" />
              <span style={{ fontSize: '12.5px' }}>Tiến độ</span>
            </a>
          </div>
        </nav>
      </div>

      <main className="layout-container">
        {/* HERO SECTION */}
        <section className="hero-wrap">
          <div className="hero-ambient-glow" />
          <div className="hero-inner">
            <div className="hero-badge-pill">
              <span>✨</span> Hệ Thống Ôn Tập Trực Tuyến 2026
            </div>
            <h1 className="hero-title">Ngân Hàng Câu Hỏi &amp; Đề Ôn Thi KTHP</h1>
            <p className="hero-desc">
              Hệ thống câu hỏi trắc nghiệm, đúng/sai và bài tập kéo thả bám sát chương trình chuẩn. Hỗ trợ chấm điểm tức thì, xem đáp án chi tiết và tương thích đa thiết bị.
            </p>
            <div className="hero-cta-group">
              <a
                href={`#/bai/${stats.targetLessonId}`}
                className="btn-hero-primary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/bai/${stats.targetLessonId}`);
                }}
              >
                <span>{stats.ctaText}</span>
              </a>
              <a
                href="#dashboard"
                className="btn-hero-secondary"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('dashboard', 'dashboard');
                }}
              >
                <span>📊 Bảng Tiến Độ Cá Nhân</span>
              </a>
            </div>
          </div>

          <div className="features-flow-wrap">
            <div className="features-rail-bg" />
            <div className="features-grid-asym">
              <div className="feature-glass-node">
                <div className="feature-icon-bubble">📚</div>
                <div className="feature-node-title">6 Bài học trọng tâm</div>
                <div className="feature-node-sub">
                  Hệ thống hóa toàn bộ kiến thức Lịch sử Đảng chuẩn KTHP
                </div>
              </div>
              <div className="feature-glass-node">
                <div className="feature-icon-bubble">📝</div>
                <div className="feature-node-title">250 Câu hỏi ôn tập</div>
                <div className="feature-node-sub">
                  Trắc nghiệm, Đúng/Sai &amp; Bài tập kéo thả tương tác cao
                </div>
              </div>
              <div className="feature-glass-node">
                <div className="feature-icon-bubble">⚡</div>
                <div className="feature-node-title">Chấm điểm tức thì</div>
                <div className="feature-node-sub">
                  Đánh giá chính xác, giải thích chi tiết &amp; rèn phản xạ
                </div>
              </div>
              <div className="feature-glass-node">
                <div className="feature-icon-bubble">📱</div>
                <div className="feature-node-title">Tối ưu di động</div>
                <div className="feature-node-sub">
                  Học tập đa nền tảng mượt mà trên điện thoại và máy tính
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ROADMAP */}
        <section className="roadmap-section-wrap" id="roadmap">
          <div className="section-header-row">
            <div>
              <span className="sec-badge-kicker">HÀNH TRÌNH CHINH PHỤC ĐIỂM CAO</span>
              <h2 className="sec-main-heading">Lộ trình học tập cá nhân</h2>
              <p className="sec-desc-lead">
                Hệ thống 6 chuyên đề Lịch sử Đảng Cộng sản Việt Nam được sắp xếp theo tiến trình lịch sử, tự do luyện tập và theo dõi tiến độ thực tế.
              </p>
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-primary)' }}>
              Tổng cộng: {GRAND_TOTAL_QUESTIONS} câu hỏi • 6 Chuyên đề
            </div>
          </div>

          <div className="roadmap-fluid-container">
            <svg className="roadmap-svg-trail" viewBox="0 0 1000 1200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="trailGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.7" />
                  <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.7" />
                </linearGradient>
              </defs>
              <path
                className="roadmap-trail-line"
                d="M 320,60 C 200,160 180,240 380,320 C 580,400 800,460 680,600 C 540,740 220,780 340,940 C 420,1040 640,1080 620,1180"
              />
            </svg>

            {LESSONS.map((lesson, idx) => {
              const saved = scores[lesson.id];
              const isDone = Boolean(saved && typeof saved.score === 'number');
              const score = isDone ? saved.score : 0;
              const pct = isDone
                ? typeof saved.pct === 'number'
                  ? saved.pct
                  : Math.round((score / lesson.questionCount) * 100)
                : 0;

              return (
                <React.Fragment key={lesson.id}>
                  {idx === 3 && (
                    <div className="journey-mid-cta-node">
                      <div className="cta-glass-banner">
                        <div className="cta-banner-text">
                          <h3>🚀 Tăng Tốc Ôn Tập KTHP 2026</h3>
                          <p>
                            Thực hành liên tục giúp củng cố kiến thức lịch sử và phản xạ chọn đáp án chính xác.
                          </p>
                        </div>
                        <a
                          href={`#/bai/${stats.targetLessonId}`}
                          className="btn-cta-big-pulse"
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/bai/${stats.targetLessonId}`);
                          }}
                        >
                          <span>{stats.midCtaText}</span>
                        </a>
                      </div>
                    </div>
                  )}

                  <div className={`journey-step-row align-${lesson.align}`}>
                    <a
                      href={`#/bai/${lesson.id}`}
                      className={`lesson-journey-card${isDone ? ' completed' : ''}`}
                      style={{ '--card-accent': lesson.accentColor }}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/bai/${lesson.id}`);
                      }}
                    >
                      <div className="card-visual-column">
                        <div className="card-motif-box">
                          <LessonMotif id={lesson.id} />
                        </div>
                        <span
                          className="card-order-badge"
                          style={{ background: lesson.badgeBg }}
                        >
                          {lesson.orderLabel}
                        </span>
                      </div>

                      <div className="card-content-column">
                        <div className="card-status-bar">
                          <span
                            className={`badge-state ${
                              isDone ? 'state-retry' : 'state-ready'
                            }`}
                          >
                            {isDone ? '↻ LÀM LẠI' : '✓ SẴN SÀNG'}
                          </span>
                          {isDone && (
                            <span className="badge-state state-done">
                              ✓ ĐÃ LÀM: {score}/{lesson.questionCount} ({pct}%)
                            </span>
                          )}
                        </div>
                        <h3 className="lesson-card-title">{lesson.title}</h3>
                        <p className="lesson-card-desc">{lesson.description}</p>
                        <div className="lesson-card-footer">
                          <span className="card-qcount-badge">
                            {lesson.questionCount} câu hỏi
                          </span>
                          <span>•</span>
                          <span>{lesson.typeSummary}</span>
                        </div>
                      </div>

                      <div className="card-progress-column">
                        <div className="circular-meter-wrap">
                          <svg className="circular-meter-svg" viewBox="0 0 36 36">
                            <path
                              className="circular-bg-ring"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <path
                              className="circular-progress-ring"
                              style={{
                                stroke: lesson.accentColor,
                                strokeDashoffset: 100 - pct,
                              }}
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <span className="circular-text-count">
                            {score}/{lesson.questionCount}
                          </span>
                        </div>
                        <span
                          className="card-action-link"
                          style={isDone ? { color: '#059669' } : undefined}
                        >
                          {isDone ? 'Luyện tập lại ↺' : 'Làm bài ngay →'}
                        </span>
                      </div>
                    </a>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </section>

        {/* PERSONAL DASHBOARD */}
        <section className="dashboard-section-wrap" id="dashboard">
          <div className="dashboard-cockpit-card">
            <div className="dash-top-bar">
              <div className="dash-title-group">
                <h3>
                  <span>📊</span> Bảng Điều Khiển Học Tập Cá Nhân
                </h3>
                <p>Dữ liệu tự động đồng bộ từ kết quả làm bài trên thiết bị của bạn</p>
              </div>
              <div className="dash-actions-group">
                <button
                  type="button"
                  className="btn-dash-reset"
                  title="Đặt lại dữ liệu điểm của tất cả bài"
                  onClick={() => setConfirmReset(true)}
                >
                  🔄 Đặt lại tiến độ
                </button>
              </div>
            </div>

            <div className="dash-stats-grid">
              <div className="dash-kpi-card kpi-1">
                <div className="kpi-icon-circle">🎯</div>
                <div>
                  <div className="kpi-label">Bài đã hoàn thành</div>
                  <div className="kpi-value">
                    {stats.completedCount} / {LESSONS.length}
                  </div>
                  <div className="kpi-foot-sub">
                    {stats.completedCount === LESSONS.length
                      ? 'Đã hoàn thành tất cả bài!'
                      : `Đã hoàn thành ${Math.round(
                          (stats.completedCount / LESSONS.length) * 100
                        )}% lộ trình`}
                  </div>
                </div>
              </div>

              <div className="dash-kpi-card kpi-2">
                <div className="kpi-icon-circle">📝</div>
                <div>
                  <div className="kpi-label">Câu hỏi đã làm</div>
                  <div className="kpi-value">
                    {stats.totalAnswered} / {GRAND_TOTAL_QUESTIONS}
                  </div>
                  <div className="kpi-foot-sub">
                    {Math.round((stats.totalAnswered / GRAND_TOTAL_QUESTIONS) * 100)}%
                    ngân hàng câu hỏi
                  </div>
                </div>
              </div>

              <div className="dash-kpi-card kpi-3">
                <div className="kpi-icon-circle">🏆</div>
                <div>
                  <div className="kpi-label">Tỷ lệ đúng trung bình</div>
                  <div className="kpi-value">
                    {stats.accRate !== null ? `${stats.accRate}%` : '--%'}
                  </div>
                  <div
                    className="kpi-foot-sub"
                    style={{
                      color:
                        stats.accRate === null
                          ? ''
                          : stats.accRate >= 90
                            ? '#059669'
                            : stats.accRate >= 70
                              ? '#2563eb'
                              : '#d97706',
                    }}
                  >
                    {stats.accRate === null
                      ? 'Bắt đầu làm bài để ghi nhận'
                      : stats.accRate >= 90
                        ? 'Xuất sắc! Nắm rất chắc kiến thức'
                        : stats.accRate >= 70
                          ? 'Khá tốt! Ôn thêm để đạt điểm 10'
                          : 'Cần luyện tập thêm các câu sai'}
                  </div>
                </div>
              </div>
            </div>

            <div className="dash-chart-section">
              <div className="chart-header-row">
                <div className="chart-title">Chi tiết tiến độ từng bài học</div>
                <div style={{ fontSize: 12, color: 'var(--ink-light)' }}>
                  Chạm vào dòng để mở bài tương ứng
                </div>
              </div>

              <div className="chart-bars-wrap">
                {LESSONS.map((l) => {
                  const s = scores[l.id];
                  const isDone = Boolean(s && typeof s.score === 'number');
                  const score = isDone ? s.score : 0;
                  const pct = isDone
                    ? typeof s.pct === 'number'
                      ? s.pct
                      : Math.round((score / l.questionCount) * 100)
                    : 0;

                  return (
                    <a
                      key={l.id}
                      href={`#/bai/${l.id}`}
                      className="chart-bar-item"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/bai/${l.id}`);
                      }}
                    >
                      <span className="chart-bar-label">
                        {l.shortTag} ({l.questionCount}c)
                      </span>
                      <div className="chart-track">
                        <div className="chart-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="chart-bar-score">
                        {score}/{l.questionCount} ({pct}%)
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* STUDY TIPS */}
        <section className="tips-section-wrap" id="guide">
          <div className="section-header-row">
            <div>
              <span className="sec-badge-kicker">PHƯƠNG PHÁP HỌC TẬP</span>
              <h2 className="sec-main-heading">💡 Mẹo Ôn Thi Hiệu Quả</h2>
              <p className="sec-desc-lead">
                Chiến lược làm bài và tối ưu hóa thời gian ôn tập KTHP đạt kết quả cao nhất.
              </p>
            </div>
          </div>

          <div className="tips-grid-neo">
            <div className="tip-neo-card">
              <div className="tip-icon-orb">🎯</div>
              <h3 className="tip-card-title">Luyện tập chủ động</h3>
              <p className="tip-card-body">
                Làm bài thử trước khi xem đáp án. Dùng nút &quot;Đánh dấu&quot; cho câu phân vân để chuyển qua làm tiếp và quay lại kiểm tra sau.
              </p>
            </div>

            <div className="tip-neo-card">
              <div className="tip-icon-orb">📱</div>
              <h3 className="tip-card-title">Ôn tập trên điện thoại</h3>
              <p className="tip-card-body">
                Đối với dạng bài kéo thả hoặc ghép cặp, bạn chỉ cần chạm vào thẻ từ rồi chạm vào ô tương ứng để đặt đáp án.
              </p>
            </div>

            <div className="tip-neo-card">
              <div className="tip-icon-orb">📊</div>
              <h3 className="tip-card-title">Theo dõi tiến độ tức thì</h3>
              <p className="tip-card-body">
                Hệ thống tự động lưu kết quả làm bài của từng bài học trên thiết bị để bạn dễ dàng theo dõi sự tiến bộ.
              </p>
            </div>
          </div>
        </section>
      </main>

      <ConfirmModal
        dialog={
          confirmReset
            ? {
                badge: '🔄',
                title: 'Đặt lại tiến độ ôn tập',
                lines: [
                  'Bạn có chắc chắn muốn đặt lại toàn bộ lịch sử điểm số của cả 6 bài?',
                ],
                actions: [
                  {
                    label: 'Đặt lại ngay',
                    className: 'btn-primary',
                    onClick: () => {
                      clearAllScores(LESSONS.map((l) => l.id));
                      refreshScores();
                      setToastMsg('Đã đặt lại toàn bộ tiến độ thành công!');
                      setTimeout(() => setToastMsg(''), 2500);
                    },
                  },
                  { label: 'Hủy', className: 'btn-ghost' },
                ],
              }
            : null
        }
        onClose={() => setConfirmReset(false)}
      />

      <div className={`quiz-toast${toastMsg ? ' visible' : ''}`} role="status">
        {toastMsg}
      </div>

      <Footer />
    </div>
  );
}

