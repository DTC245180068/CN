import React, { useEffect, useMemo, useState } from 'react';
import { GRAND_TOTAL_QUESTIONS, LESSONS } from '../data/lessons.js';
import { clearAllScores, loadSavedScore } from '../utils/quizEngine.js';
import Footer from './Footer.jsx';
import { ConfirmModal } from './QuizModals.jsx';

export default function HomePage({ onNavigate }) {
  const [scores, setScores] = useState(() => {
    const map = {};
    LESSONS.forEach((l) => {
      map[l.id] = loadSavedScore(l.id);
    });
    return map;
  });
  const [activeTab, setActiveTab] = useState('roadmap');
  const [confirmReset, setConfirmReset] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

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
    let ctaText = 'Bắt đầu ôn tập →';
    if (completedCount > 0 && foundUnfinished) {
      ctaText = `Tiếp tục Bài ${targetLessonId} →`;
    } else if (completedCount === LESSONS.length) {
      ctaText = 'Ôn tập lại Bài 1 →';
    }

    const accRate =
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;

    return {
      completedCount,
      totalAnswered,
      accRate,
      targetLessonId,
      ctaText,
    };
  }, [scores]);

  const scrollToSection = (id) => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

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

          <div className="home-nav-links">
            <a
              href="#roadmap"
              className={`home-nav-link${activeTab === 'roadmap' ? ' active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('roadmap');
              }}
            >
              6 Bài học
            </a>
            <a
              href="#dashboard"
              className={`home-nav-link${activeTab === 'dashboard' ? ' active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('dashboard');
              }}
            >
              Tiến độ
            </a>
            <a
              href="#guide"
              className={`home-nav-link${activeTab === 'guide' ? ' active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('guide');
              }}
            >
              Hướng dẫn
            </a>
          </div>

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
              Luyện tập trắc nghiệm, Đúng/Sai và kéo thả theo 6 chuyên đề. Tự động đảo câu hỏi, hỗ trợ đánh dấu câu bỏ qua và lưu tiến độ trên thiết bị.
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
            <a
              href="#dashboard"
              className="btn-secondary-outline"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('dashboard');
              }}
            >
              Xem tiến độ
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

        {/* Minimal Personal Progress */}
        <section className="section-block" id="dashboard">
          <div className="dashboard-card">
            <div className="dash-head">
              <div>
                <h2 className="section-title">Tiến độ cá nhân</h2>
                <p className="section-sub">Tự động lưu trên trình duyệt của bạn</p>
              </div>
              <button
                type="button"
                className="btn-dash-reset"
                onClick={() => setConfirmReset(true)}
              >
                Đặt lại tiến độ
              </button>
            </div>

            <div className="dash-kpis">
              <div className="dash-kpi">
                <div className="kpi-label">Bài đã làm</div>
                <div className="kpi-value">
                  {stats.completedCount} / {LESSONS.length}
                </div>
                <div className="kpi-note">
                  {Math.round((stats.completedCount / LESSONS.length) * 100)}% lộ trình
                </div>
              </div>

              <div className="dash-kpi">
                <div className="kpi-label">Câu hỏi đã hoàn thành</div>
                <div className="kpi-value">
                  {stats.totalAnswered} / {GRAND_TOTAL_QUESTIONS}
                </div>
                <div className="kpi-note">
                  {Math.round((stats.totalAnswered / GRAND_TOTAL_QUESTIONS) * 100)}% tổng số câu
                </div>
              </div>

              <div className="dash-kpi">
                <div className="kpi-label">Độ chính xác trung bình</div>
                <div className="kpi-value">
                  {stats.accRate !== null ? `${stats.accRate}%` : '--%'}
                </div>
                <div className="kpi-note">
                  {stats.accRate === null ? 'Chưa có dữ liệu' : 'Tính trên các bài đã nộp'}
                </div>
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
        </section>

        {/* Minimal Study Guide */}
        <section className="section-block" id="guide">
          <div className="section-head">
            <h2 className="section-title">Hướng dẫn nhanh</h2>
          </div>
          <div className="tips-grid">
            <div className="tip-card">
              <h3 className="tip-card-title">1. Chọn đáp án để qua câu</h3>
              <p className="tip-card-body">
                Mỗi câu cần chọn đáp án mới có thể chuyển tiếp. Câu phân vân có thể bấm &quot;Đánh dấu&quot; để qua câu sau và làm lại từ ma trận.
              </p>
            </div>
            <div className="tip-card">
              <h3 className="tip-card-title">2. Check đáp án &amp; Đảo câu</h3>
              <p className="tip-card-body">
                Dùng nút &quot;Đáp án&quot; để kiểm tra từng câu hoặc cả bài, và &quot;Đảo câu&quot; / &quot;Làm lại&quot; để xáo trộn câu hỏi lẫn phương án.
              </p>
            </div>
            <div className="tip-card">
              <h3 className="tip-card-title">3. Kéo thả trên mọi thiết bị</h3>
              <p className="tip-card-body">
                Với câu ghép cặp hoặc phân nhóm, có thể kéo thả trực tiếp hoặc chạm chọn thẻ từ rồi chạm vào ô cần đặt.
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
                  'Bạn có chắc chắn muốn xóa toàn bộ điểm số đã lưu của 6 bài?',
                ],
                actions: [
                  {
                    label: 'Đặt lại ngay',
                    className: 'btn-primary',
                    onClick: () => {
                      clearAllScores(LESSONS.map((l) => l.id));
                      refreshScores();
                      setToastMsg('Đã đặt lại toàn bộ tiến độ.');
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
