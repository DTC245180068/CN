import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LESSONS, getLessonById } from '../data/lessons.js';
import {
  createEmptyAnswer,
  hasAnswer,
  isCorrect,
  loadSavedScore,
  prepareQuizSession,
  saveLessonScore,
} from '../utils/quizEngine.js';
import QuestionCard from './QuestionCard.jsx';
import QuestionMatrix from './QuestionMatrix.jsx';
import { ConfirmModal, ScoreModal } from './QuizModals.jsx';
import Footer from './Footer.jsx';

function triggerHaptic(duration = 10) {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(duration);
    } catch (e) {
      // ignore
    }
  }
}

export default function QuizPage({ lessonId, onNavigate }) {
  const lesson = getLessonById(lessonId) || LESSONS[0];
  const prevLesson = lesson.id > 1 ? getLessonById(lesson.id - 1) : null;
  const nextLesson = lesson.id < LESSONS.length ? getLessonById(lesson.id + 1) : null;

  const [work, setWork] = useState(() => prepareQuizSession(lesson.questions, true));
  const [answers, setAnswers] = useState(() =>
    work.map((q) => createEmptyAnswer(q))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [maxUnlockedIndex, setMaxUnlockedIndex] = useState(0);
  const [markedSet, setMarkedSet] = useState(() => new Set());
  const [revealedSet, setRevealedSet] = useState(() => new Set());
  const [keyVisible, setKeyVisible] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [savedScore, setSavedScore] = useState(() => loadSavedScore(lesson.id));

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pulseAttention, setPulseAttention] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [scoreModalData, setScoreModalData] = useState(null);

  const dropdownRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg, variant = 'warn') => {
    setToast({ msg, variant });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const resetSession = useCallback(
    (targetLesson = lesson, message = null) => {
      const nextWork = prepareQuizSession(targetLesson.questions, true);
      setWork(nextWork);
      setAnswers(nextWork.map((q) => createEmptyAnswer(q)));
      setCurrentIndex(0);
      setMaxUnlockedIndex(0);
      setMarkedSet(new Set());
      setRevealedSet(new Set());
      setKeyVisible(false);
      setIsSubmitted(false);
      setScoreModalData(null);
      setConfirmDialog(null);
      setPulseAttention(false);
      setSavedScore(loadSavedScore(targetLesson.id));
      if (message) showToast(message, 'info');
    },
    [lesson, showToast]
  );

  // Re-initialize when switching lessons
  useEffect(() => {
    document.title = lesson.pageTitle;
    resetSession(lesson);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [lesson.id]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled((window.scrollY || document.documentElement.scrollTop) > 20);
    };
    const onOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onOutsideClick);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onOutsideClick);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const answeredCount = useMemo(
    () => work.reduce((acc, q, idx) => (hasAnswer(q, answers[idx]) ? acc + 1 : acc), 0),
    [work, answers]
  );

  const canAdvanceFrom = useCallback(
    (qi) => {
      if (isSubmitted) return true;
      if (qi < 0 || qi >= work.length) return false;
      if (markedSet.has(qi)) return true;
      return hasAnswer(work[qi], answers[qi]);
    },
    [isSubmitted, work, markedSet, answers]
  );

  const canJumpTo = useCallback(
    (targetIndex) => {
      if (targetIndex < 0 || targetIndex >= work.length) return false;
      if (isSubmitted) return true;
      if (targetIndex <= currentIndex) return true;
      if (targetIndex <= maxUnlockedIndex) return true;
      if (targetIndex === currentIndex + 1 && canAdvanceFrom(currentIndex)) return true;
      return false;
    },
    [work.length, isSubmitted, currentIndex, maxUnlockedIndex, canAdvanceFrom]
  );

  const triggerAttention = () => {
    setPulseAttention(false);
    requestAnimationFrame(() => setPulseAttention(true));
    setTimeout(() => setPulseAttention(false), 1400);
  };

  const attemptNavigate = (targetIndex) => {
    if (targetIndex < 0 || targetIndex >= work.length) return;
    if (!canJumpTo(targetIndex)) {
      triggerHaptic(18);
      triggerAttention();
      showToast(
        "Vui lòng chọn đáp án hoặc bấm 'Đánh dấu' ở câu hiện tại trước khi qua câu tiếp theo!",
        'warn'
      );
      return;
    }
    setMaxUnlockedIndex((prev) => Math.max(prev, targetIndex));
    setCurrentIndex(targetIndex);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookmark = (qi) => {
    triggerHaptic(12);
    setMarkedSet((prev) => {
      const next = new Set(prev);
      if (next.has(qi)) {
        next.delete(qi);
      } else {
        next.add(qi);
        if (!hasAnswer(work[qi], answers[qi]) && !isSubmitted) {
          showToast(
            `Đã đánh dấu câu ${qi + 1} — bạn có thể bấm Câu Tiếp để làm sau.`,
            'info'
          );
        }
      }
      return next;
    });
  };

  const handleToggleReveal = (qi) => {
    triggerHaptic(10);
    setRevealedSet((prev) => {
      const next = new Set(prev);
      if (next.has(qi)) next.delete(qi);
      else next.add(qi);
      return next;
    });
  };

  const handleToggleAllKeys = () => {
    triggerHaptic(12);
    const nextVisible = !keyVisible;
    setKeyVisible(nextVisible);
    if (nextVisible) {
      setRevealedSet(new Set(work.map((_, idx) => idx)));
      showToast('Đã hiện đáp án cho toàn bộ bài này.', 'info');
    } else {
      if (!isSubmitted) {
        setRevealedSet(new Set());
      }
      showToast('Đã ẩn đáp án.', 'info');
    }
  };

  const handleShuffle = () => {
    triggerHaptic(12);
    const hasProgress = !isSubmitted && (answeredCount > 0 || markedSet.size > 0);
    if (hasProgress) {
      setConfirmDialog({
        badge: '🔀',
        title: 'Đảo câu hỏi và đáp án',
        lines: [
          'Đảo lại thứ tự câu hỏi và đáp án sẽ tạo lượt làm bài mới.',
          'Bạn có muốn tiếp tục không?',
        ],
        actions: [
          {
            label: '🔀 Đảo ngay',
            className: 'btn-primary',
            onClick: () =>
              resetSession(lesson, 'Đã đảo ngẫu nhiên thứ tự câu hỏi và đáp án!'),
          },
          { label: 'Hủy', className: 'btn-ghost' },
        ],
      });
    } else {
      resetSession(lesson, 'Đã đảo ngẫu nhiên thứ tự câu hỏi và đáp án!');
    }
  };

  const handleReset = () => {
    triggerHaptic(12);
    resetSession(lesson, 'Đã làm mới bài và đảo câu hỏi + đáp án!');
  };

  const gradeAndSubmit = () => {
    let correct = 0;
    work.forEach((q, qi) => {
      if (isCorrect(q, answers[qi])) correct++;
    });
    const total = work.length;
    const pct = Math.round((correct / total) * 100);
    setIsSubmitted(true);
    setMaxUnlockedIndex(total - 1);
    setRevealedSet(new Set(work.map((_, idx) => idx)));
    saveLessonScore(lesson.id, correct, total, pct);
    setSavedScore(loadSavedScore(lesson.id));
    triggerHaptic(25);
    setScoreModalData({ correct, total, pct });
  };

  const handleSubmitClick = () => {
    if (isSubmitted) {
      gradeAndSubmit();
      return;
    }
    const unansweredIdx = [];
    work.forEach((q, qi) => {
      if (!hasAnswer(q, answers[qi])) unansweredIdx.push(qi);
    });

    if (unansweredIdx.length > 0) {
      const markedUnanswered = unansweredIdx.filter((qi) => markedSet.has(qi));
      const firstTarget =
        markedUnanswered.length > 0 ? markedUnanswered[0] : unansweredIdx[0];
      const lines = [
        `Bạn mới trả lời ${work.length - unansweredIdx.length}/${work.length} câu.`,
      ];
      if (markedUnanswered.length > 0) {
        lines.push(
          `Các câu đang đánh dấu chưa làm: ${markedUnanswered
            .map((i) => `Câu ${i + 1}`)
            .join(', ')}.`
        );
      }
      lines.push('Bạn muốn quay lại làm nốt hay nộp bài luôn?');

      setConfirmDialog({
        badge: '⚠️',
        title: 'Còn câu chưa trả lời',
        lines,
        actions: [
          {
            label: `🔍 Đi tới câu chưa làm (Câu ${firstTarget + 1})`,
            className: 'btn-primary',
            onClick: () => {
              setMaxUnlockedIndex((prev) => Math.max(prev, firstTarget));
              setCurrentIndex(firstTarget);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            },
          },
          {
            label: '✓ Vẫn nộp bài hoàn thành',
            className: 'btn-secondary',
            onClick: gradeAndSubmit,
          },
          { label: 'Đóng', className: 'btn-ghost' },
        ],
      });
      return;
    }

    gradeAndSubmit();
  };

  const handleJumpNextMarked = () => {
    if (markedSet.size === 0) return;
    const sorted = Array.from(markedSet).sort((a, b) => a - b);
    const next = sorted.find((idx) => idx > currentIndex);
    const target = next !== undefined ? next : sorted[0];
    setCurrentIndex(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentQuestion = work[currentIndex];

  return (
    <div className="app-shell">
      {/* Top Navbar */}
      <header className="nav-wrapper">
        <div className="layout-container">
          <nav className={`nav-glass-bar${scrolled ? ' scrolled' : ''}`}>
            <div className="nav-brand-group">
              <a
                href="#/"
                className="logo-link"
                title="Quay về trang chủ"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
              >
                <div className="logo-icon-box">Đ</div>
                <div className="logo-text-col">
                  <span className="logo-main-title">LSĐ - CSVN</span>
                  <span className="logo-sub-title">Lịch Sử Đảng Cộng Sản Việt Nam</span>
                </div>
              </a>
              <div className="nav-lesson-tag-wrap">
                <span className="lesson-tag-pill">{lesson.shortTag}</span>
                <span className="lesson-tag-name">{lesson.shortTitle}</span>
              </div>
            </div>

            <div className={`nav-links-pill${mobileMenuOpen ? ' mobile-open' : ''}`}>
              <a
                href="#/"
                className="nav-item"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigate('/');
                }}
              >
                🏠 Trang chủ
              </a>

              <div className="nav-dropdown-wrap" ref={dropdownRef}>
                <button
                  type="button"
                  className="nav-item nav-dropdown-btn active"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDropdownOpen((o) => !o);
                  }}
                >
                  📚 Chọn bài ôn ▾
                </button>
                <div className={`nav-dropdown-menu${dropdownOpen ? ' open' : ''}`}>
                  {LESSONS.map((l) => (
                    <a
                      key={l.id}
                      href={`#/bai/${l.id}`}
                      className={`dropdown-item${l.id === lesson.id ? ' current' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setDropdownOpen(false);
                        setMobileMenuOpen(false);
                        onNavigate(`/bai/${l.id}`);
                      }}
                    >
                      {l.shortTag}: {l.shortTitle}
                    </a>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className={`nav-item nav-btn-action${keyVisible ? ' active' : ''}`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleToggleAllKeys();
                }}
              >
                👁 Đáp Án
              </button>

              <button
                type="button"
                className="nav-item nav-btn-action"
                title="Đảo thứ tự câu hỏi và đáp án"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleShuffle();
                }}
              >
                🔀 Đảo Câu
              </button>

              <button
                type="button"
                className="nav-item nav-btn-action"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleReset();
                }}
              >
                ↻ Làm Lại
              </button>
            </div>

            <div className="nav-right-actions">
              {savedScore && (
                <div className="meta-saved">
                  ✓ Đã làm: {savedScore.score}/{savedScore.total} ({savedScore.pct}%)
                </div>
              )}
              <button
                type="button"
                className="btn-menu-mobile"
                aria-label="Menu"
                onClick={() => setMobileMenuOpen((o) => !o)}
              >
                ☰
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Main 2-column quiz */}
      <main className="quiz-layout-wrap">
        <section className="quiz-card-col">
          {currentQuestion && (
            <QuestionCard
              question={currentQuestion}
              index={currentIndex}
              total={work.length}
              answer={answers[currentIndex]}
              answeredCount={answeredCount}
              isMarked={markedSet.has(currentIndex)}
              isRevealed={revealedSet.has(currentIndex)}
              isSubmitted={isSubmitted}
              canAdvance={canAdvanceFrom(currentIndex)}
              canJumpTo={canJumpTo}
              pulseAttention={pulseAttention}
              onChangeAnswer={(val) => {
                setAnswers((prev) => {
                  const next = [...prev];
                  next[currentIndex] = val;
                  return next;
                });
              }}
              onToggleBookmark={() => handleToggleBookmark(currentIndex)}
              onToggleReveal={() => handleToggleReveal(currentIndex)}
              onPrev={() => {
                triggerHaptic(8);
                if (currentIndex > 0) {
                  setCurrentIndex(currentIndex - 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              onNext={() => {
                triggerHaptic(8);
                if (currentIndex < work.length - 1) {
                  attemptNavigate(currentIndex + 1);
                } else {
                  if (!canAdvanceFrom(currentIndex)) {
                    triggerAttention();
                    showToast(
                      "Vui lòng chọn đáp án hoặc bấm 'Đánh dấu' câu cuối trước khi nộp bài!",
                      'warn'
                    );
                    return;
                  }
                  handleSubmitClick();
                }
              }}
              onJumpTo={attemptNavigate}
            />
          )}
        </section>

        <QuestionMatrix
          work={work}
          answers={answers}
          currentIndex={currentIndex}
          markedSet={markedSet}
          isSubmitted={isSubmitted}
          answeredCount={answeredCount}
          canJumpTo={canJumpTo}
          onSelectQuestion={(qi) => {
            triggerHaptic(8);
            attemptNavigate(qi);
          }}
          onJumpNextMarked={handleJumpNextMarked}
          onSubmit={() => {
            triggerHaptic(12);
            handleSubmitClick();
          }}
        />
      </main>

      {/* Bottom Lesson Nav */}
      <div className="lesson-bottom-nav">
        <div className="lesson-bottom-inner">
          {prevLesson ? (
            <a
              href={`#/bai/${prevLesson.id}`}
              className="nav-bottom-btn"
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/bai/${prevLesson.id}`);
              }}
            >
              ← {prevLesson.shortTag}: {prevLesson.shortTitle}
            </a>
          ) : (
            <a
              href="#/"
              className="nav-bottom-btn"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
            >
              ← Về trang chủ
            </a>
          )}

          <a
            href="#/"
            className="nav-bottom-btn"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            📚 Danh sách 6 bài
          </a>

          {nextLesson ? (
            <a
              href={`#/bai/${nextLesson.id}`}
              className="nav-bottom-btn nav-bottom-primary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/bai/${nextLesson.id}`);
              }}
            >
              {nextLesson.shortTag}: {nextLesson.shortTitle} →
            </a>
          ) : (
            <a
              href="#/"
              className="nav-bottom-btn nav-bottom-primary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
            >
              Hoàn thành! Về trang chủ →
            </a>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      <div
        className={`quiz-toast${toast ? ` toast-${toast.variant} visible` : ''}`}
        role="status"
        aria-live="polite"
      >
        {toast ? toast.msg : ''}
      </div>

      <ConfirmModal dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
      <ScoreModal
        visible={Boolean(scoreModalData)}
        correct={scoreModalData ? scoreModalData.correct : 0}
        total={scoreModalData ? scoreModalData.total : work.length}
        pct={scoreModalData ? scoreModalData.pct : 0}
        nextLesson={nextLesson}
        onClose={() => setScoreModalData(null)}
        onRetry={() => resetSession(lesson, 'Đã làm mới bài và đảo câu hỏi + đáp án!')}
        onNavigate={onNavigate}
      />

      <Footer />
    </div>
  );
}

